import pyotp
import qrcode
import base64
import hashlib
import bcrypt
from datetime import datetime
from io import BytesIO
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from passlib.context import CryptContext
from app.config.database import get_db

router = APIRouter(prefix="/auth", tags=["Autenticación"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def registrar_bitacora(db: Session, usuario: str, modulo: str, accion: str, detalle: str):
    try:
        query = text("""
            INSERT INTO bitacora_auditoria (fecha_hora, usuario_nickname, modulo, accion, detalle) 
            VALUES (:fecha, :usuario, :modulo, :accion, :detalle)
        """)
        db.execute(query, {
            "fecha": datetime.now(),
            "usuario": usuario,
            "modulo": modulo,
            "accion": accion,
            "detalle": detalle
        })
        db.commit()
    except Exception as e:
        db.rollback()
        print(f"ERROR AL GUARDAR EN BITÁCORA: {str(e)}") 

class LoginRequest(BaseModel):
    usuario: str
    password: str
    codigo_2fa: str = None
    biometria: dict = None  

@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    query = text("SELECT * FROM usuarios WHERE nickname = :nick")
    usuario_db = db.execute(query, {"nick": req.usuario}).mappings().fetchone()

    if not usuario_db:
        registrar_bitacora(db, req.usuario, "Autenticación", "INTENTO_FALLIDO", "Intento de login con usuario inexistente.")
        raise HTTPException(status_code=403, detail="Credenciales incorrectas")

    if usuario_db['estado_cuenta'] == 'BLOQUEADO':
        registrar_bitacora(db, req.usuario, "Seguridad de Acceso", "LOGIN_RECHAZADO", "Intento de acceso a una cuenta bloqueada.")
        raise HTTPException(status_code=403, detail="bloqueado")
    
    if usuario_db['estado_cuenta'] != 'ACTIVO':
        registrar_bitacora(db, req.usuario, "Seguridad de Acceso", "LOGIN_RECHAZADO", "Intento de acceso a una cuenta inactiva.")
        raise HTTPException(status_code=403, detail="inactivo")

    valida = False
    pass_segura = hashlib.sha256(req.password.encode('utf-8')).hexdigest()
    try:
        if pwd_context.verify(pass_segura, usuario_db['password_hash']): valida = True
    except Exception: pass

    if not valida:
        try:
            if pwd_context.verify(str(req.password)[:72], usuario_db['password_hash']): valida = True
        except Exception: pass

    if not valida:
        if req.password == usuario_db['password_hash']: valida = True

    if not valida:
        intentos_actuales = usuario_db['intentos_fallidos'] + 1
        if intentos_actuales >= 3:
            db.execute(text("UPDATE usuarios SET estado_cuenta = 'BLOQUEADO', intentos_fallidos = :int WHERE id_usuario = :id"),
                       {"int": intentos_actuales, "id": usuario_db['id_usuario']})
            db.commit()
            registrar_bitacora(db, req.usuario, "Seguridad de Acceso", "BLOQUEO_PREVENTIVO", "Cuenta bloqueada automáticamente por exceder 3 intentos fallidos.")
            raise HTTPException(status_code=403, detail="bloqueado")
        else:
            db.execute(text("UPDATE usuarios SET intentos_fallidos = :int WHERE id_usuario = :id"),
                       {"int": intentos_actuales, "id": usuario_db['id_usuario']})
            db.commit()
            registrar_bitacora(db, req.usuario, "Autenticación", "PASSWORD_INCORRECTO", f"Contraseña incorrecta. Intento {intentos_actuales}/3.")
            raise HTTPException(status_code=403, detail="Credenciales incorrectas")

    if usuario_db['intentos_fallidos'] > 0:
        db.execute(text("UPDATE usuarios SET intentos_fallidos = 0 WHERE id_usuario = :id"), {"id": usuario_db['id_usuario']})
        db.commit()

    # =========================================================================
    # AUDITORÍA DE BIOMETRÍA COMPORTAMENTAL Y ALERTAS EN CONTROL DE ACCESOS
    # =========================================================================
    if req.biometria and req.biometria.get('avg_dwell_time', 0) > 0:
        dwell = req.biometria['avg_dwell_time']
        flight = req.biometria['avg_flight_time']
        teclas = req.biometria.get('total_keystrokes', 0)
        
        detalle_bio = f"Patrón de tecleo verificado | Retención: {dwell}ms | Vuelo: {flight}ms | Teclas: {teclas}"
        registrar_bitacora(db, req.usuario, "Biometría Comportamental", "CAPTURA_HUELLA", detalle_bio)
        
        if dwell < 30 or flight > 600:
            alerta = f"Cadencia de tipeo inusual detectada en inicio de sesión (Retención: {dwell}ms, Vuelo: {flight}ms)."
            registrar_bitacora(db, req.usuario, "Seguridad de Acceso", "ANOMALIA_DETECTADA", alerta)
            
            try:
                db.execute(text("""
                    INSERT INTO casos_seguridad (usuario_nickname, modulo_origen, descripcion_alerta, estado)
                    VALUES (:usr, 'Biometría Comportamental', :desc, 'ABIERTO')
                """), {"usr": req.usuario, "desc": alerta})
                db.commit()
            except Exception as e:
                db.rollback()
                print(f"Error al registrar alerta de acceso: {e}")
    # =========================================================================

    secreto = usuario_db['secreto_2fa']

    if not req.codigo_2fa:
        if not secreto:
            nuevo_secreto = pyotp.random_base32()
            db.execute(text("UPDATE usuarios SET secreto_2fa = :sec WHERE id_usuario = :id"), 
                       {"sec": nuevo_secreto, "id": usuario_db['id_usuario']})
            db.commit()
            registrar_bitacora(db, req.usuario, "Seguridad de Acceso", "2FA_GENERADO", "Se vinculó un nuevo dispositivo de autenticación de doble factor.")
            secreto = nuevo_secreto
            totp = pyotp.TOTP(secreto)
            uri = totp.provisioning_uri(name=req.usuario, issuer_name="Coop. San Pedro")
            img = qrcode.make(uri)
            buffered = BytesIO()
            img.save(buffered, format="PNG")
            qr_base64 = base64.b64encode(buffered.getvalue()).decode("utf-8")
            return {"requiere_2fa": True, "es_nuevo": True, "qr_code": qr_base64}
        else:
            return {"requiere_2fa": True, "es_nuevo": False}

    totp = pyotp.TOTP(secreto)
    if not totp.verify(req.codigo_2fa):
        registrar_bitacora(db, req.usuario, "Autenticación", "2FA_FALLIDO", "Código de verificación de doble factor inválido o expirado.")
        raise HTTPException(status_code=403, detail="Código 2FA inválido o expirado")

    registrar_bitacora(db, req.usuario, "Autenticación", "LOGIN_EXITOSO", "El usuario validó sus credenciales e ingresó al sistema.")

    return {
        "id_usuario": usuario_db['id_usuario'], 
        "nickname": usuario_db['nickname'], 
        "id_rol": usuario_db['id_rol']
    }

@router.post("/logout")
def logout(x_user: str = Header(default="Desconocido", alias="x-user"), db: Session = Depends(get_db)):
    # Grabamos el rastro con el usuario exacto enviado por el header de React
    registrar_bitacora(db, x_user, "Autenticación", "LOGOUT", f"El usuario '{x_user}' finalizó su sesión de forma segura.")
    return {"mensaje": "Sesión cerrada correctamente"}

def verify_password(plain_password: str, hashed_password: str):
    if hashed_password.startswith('$2b$'):
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    return plain_password == hashed_password