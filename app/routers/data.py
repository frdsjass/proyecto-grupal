import os
import re
import random
import socket
import hashlib
import bcrypt
import string
import secrets
import openpyxl
import docx
import time
import pytz
import json
from sqlalchemy.exc import IntegrityError
from datetime import datetime
from typing import Optional
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from app.config.database import get_db
from datetime import datetime
from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from pydantic import BaseModel
from datetime import date, timedelta
import math

router = APIRouter(prefix="/api/datos", tags=["Dashboard"])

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
        pass

class UsuarioCreate(BaseModel):
    carnet_identidad: str
    nombres: str
    apellidos: str
    nickname: str
    password: str
    id_cargo: int
    id_departamento: int
    id_rol: int
    id_sucursal: int

class UsuarioUpdate(BaseModel):
    carnet_identidad: str
    nombres: str
    apellidos: str
    nickname: str
    id_cargo: int
    id_departamento: int
    id_rol: int
    id_sucursal: int
    estado_cuenta: str

def validar_datos_usuario(nombres: str, apellidos: str, ci: str):
    if not re.match(r'^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$', nombres) or not re.match(r'^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$', apellidos):
        raise HTTPException(status_code=400, detail="Nombres y apellidos solo pueden contener letras.")
    if not re.match(r'^[0-9]{5,10}(-[0-9A-Za-z]{1,2})?(\s[A-Za-z]{2,3})?$', ci):
        raise HTTPException(status_code=400, detail="Formato de Carnet de Identidad invalido.")

@router.get("/tablas")
def obtener_tablas(db: Session = Depends(get_db)):
    departamentos = db.execute(text("SELECT * FROM departamentos")).mappings().all()
    roles = db.execute(text("SELECT * FROM roles_sistema")).mappings().all()
    sucursales = db.execute(text("SELECT * FROM sucursales")).mappings().all()
    cargos = db.execute(text("SELECT * FROM cargos")).mappings().all()
    
    usuarios = db.execute(text("""
        SELECT u.id_usuario, u.carnet_identidad, u.nombres, u.apellidos, u.nickname, 
               u.estado_cuenta, u.id_departamento, u.id_rol, u.id_sucursal, u.id_cargo,
               u.fecha_creacion, c.nombre_cargo
        FROM usuarios u LEFT JOIN cargos c ON u.id_cargo = c.id_cargo ORDER BY u.id_usuario ASC
    """)).mappings().all()
    
    horarios = db.execute(text("SELECT * FROM horarios_laborales ORDER BY id_horario ASC")).mappings().all()
    asignaciones = db.execute(text("SELECT * FROM asignaciones_horario ORDER BY id_asignacion ASC")).mappings().all()
    tipos_senuelos = db.execute(text("SELECT * FROM tipos_senuelos")).mappings().all()
    honeytokens = db.execute(text("SELECT * FROM honeytokens_desplegados")).mappings().all()
    interacciones = db.execute(text("SELECT * FROM interacciones_senuelos")).mappings().all()
    
    bitacora = db.execute(text("SELECT * FROM bitacora_auditoria ORDER BY fecha_hora DESC")).mappings().all()
    dispositivos_biometricos = db.execute(text("SELECT * FROM dispositivos_biometricos")).mappings().all()
    excepciones = db.execute(text("SELECT * FROM excepciones_horario WHERE estado != 'REVOCADA'")).mappings().all()
    
    alertas_seguridad = db.execute(text("SELECT * FROM alertas_seguridad ORDER BY fecha_hora_alerta DESC LIMIT 50")).mappings().all()
    tipos_acciones = db.execute(text("SELECT * FROM tipos_acciones_mitigacion")).mappings().all()
    
    return {
        "departamentos": departamentos, "roles": roles, "sucursales": sucursales,
        "cargos": cargos, "usuarios": usuarios, "horarios_laborales": horarios,
        "asignaciones_horario": asignaciones, "tipos_senuelos": tipos_senuelos,
        "honeytokens_desplegados": honeytokens, "interacciones_senuelos": interacciones,
        "bitacora_auditoria": bitacora,
        "dispositivos_biometricos": dispositivos_biometricos,
        "excepciones_horario": excepciones,
        "alertas_seguridad": alertas_seguridad,
        "tipos_acciones_mitigacion": tipos_acciones
    }

@router.post("/usuarios")
def crear_usuario(usuario: UsuarioCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    validar_datos_usuario(usuario.nombres, usuario.apellidos, usuario.carnet_identidad)
    try:
        existe = db.execute(text("SELECT id_usuario FROM usuarios WHERE carnet_identidad = :ci OR nickname = :nick"), 
                            {"ci": usuario.carnet_identidad, "nick": usuario.nickname}).fetchone()
        if existe: 
            raise HTTPException(status_code=400, detail="El Carnet o el Usuario ya estan registrados.")
        
        password_plana = usuario.password[:70]
        password_bytes = password_plana.encode('utf-8')
        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(password_bytes, salt).decode('utf-8')
        
        query = text("""
            INSERT INTO usuarios (carnet_identidad, nombres, apellidos, nickname, password_hash, id_cargo, id_departamento, id_rol, id_sucursal, estado_cuenta)
            VALUES (:ci, :nom, :ape, :nick, :pass, :cargo, :depto, :rol, :suc, 'ACTIVO')
        """)
        db.execute(query, {
            "ci": usuario.carnet_identidad, "nom": usuario.nombres, "ape": usuario.apellidos,
            "nick": usuario.nickname, "pass": hashed_password, "cargo": usuario.id_cargo,
            "depto": usuario.id_departamento, "rol": usuario.id_rol, "suc": usuario.id_sucursal
        })
        db.commit()
        registrar_bitacora(db, x_user, "Gestión de Usuarios", "CREAR_USUARIO", f"Se registró el nuevo usuario: {usuario.nickname} con CI {usuario.carnet_identidad}")
        return {"mensaje": "Usuario creado exitosamente"}
    except HTTPException as he: 
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/usuarios/{id_usuario}")
def actualizar_usuario(id_usuario: int, usuario: UsuarioUpdate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    validar_datos_usuario(usuario.nombres, usuario.apellidos, usuario.carnet_identidad)
    try:
        existe = db.execute(text("""
            SELECT id_usuario FROM usuarios WHERE (carnet_identidad = :ci OR nickname = :nick) AND id_usuario != :id
        """), {"ci": usuario.carnet_identidad, "nick": usuario.nickname, "id": id_usuario}).fetchone()
        if existe: raise HTTPException(status_code=400, detail="El Carnet o Usuario ya pertenece a otra cuenta.")
        query = text("""
            UPDATE usuarios SET carnet_identidad = :ci, nombres = :nom, apellidos = :ape, nickname = :nick, 
                id_cargo = :cargo, id_departamento = :depto, id_rol = :rol, id_sucursal = :suc, estado_cuenta = :estado
            WHERE id_usuario = :id
        """)
        db.execute(query, {
            "ci": usuario.carnet_identidad, "nom": usuario.nombres, "ape": usuario.apellidos,
            "nick": usuario.nickname, "cargo": usuario.id_cargo, "depto": usuario.id_departamento, 
            "rol": usuario.id_rol, "suc": usuario.id_sucursal, "estado": usuario.estado_cuenta, "id": id_usuario
        })
        db.commit()
        registrar_bitacora(db, x_user, "Gestión de Usuarios", "EDITAR_USUARIO", f"Se actualizaron los datos corporativos del usuario ID: {id_usuario} ({usuario.nickname})")
        return {"mensaje": "Usuario actualizado"}
    except HTTPException as he: raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/usuarios/{id_usuario}/estado")
def cambiar_estado_usuario(id_usuario: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        usuario = db.execute(text("SELECT estado_cuenta, nickname FROM usuarios WHERE id_usuario = :id"), {"id": id_usuario}).fetchone()
        nuevo_estado = 'INACTIVO' if usuario.estado_cuenta == 'ACTIVO' else 'ACTIVO'
        db.execute(text("UPDATE usuarios SET estado_cuenta = :estado WHERE id_usuario = :id"), {"estado": nuevo_estado, "id": id_usuario})
        db.commit()
        registrar_bitacora(db, x_user, "Gestión de Usuarios", "CAMBIO_ESTADO", f"El estado de la cuenta '{usuario.nickname}' se modificó a {nuevo_estado}")
        return {"mensaje": f"Estado actualizado a {nuevo_estado}"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

class DepartamentoBase(BaseModel): nombre: str

@router.post("/departamentos")
def crear_departamento(depto: DepartamentoBase, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("INSERT INTO departamentos (nombre) VALUES (:nombre)"), {"nombre": depto.nombre})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "CREAR_DEPTO", f"Se creó el departamento: {depto.nombre}")
        return {"mensaje": "Departamento creado exitosamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al crear el departamento.")

@router.put("/departamentos/{id_depto}")
def actualizar_departamento(id_depto: int, depto: DepartamentoBase, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("UPDATE departamentos SET nombre = :nombre WHERE id_departamento = :id"), {"nombre": depto.nombre, "id": id_depto})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "EDITAR_DEPTO", f"Se modificó el departamento ID {id_depto} al nombre: {depto.nombre}")
        return {"mensaje": "Departamento actualizado"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al actualizar el departamento.")

@router.put("/departamentos/{id_depto}/estado")
def cambiar_estado_departamento(id_depto: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        depto = db.execute(text("SELECT estado, nombre FROM departamentos WHERE id_departamento = :id"), {"id": id_depto}).fetchone()
        nuevo_estado = 'INACTIVO' if depto.estado == 'ACTIVO' else 'ACTIVO'
        db.execute(text("UPDATE departamentos SET estado = :estado WHERE id_departamento = :id"), {"estado": nuevo_estado, "id": id_depto})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "ESTADO_DEPTO", f"El departamento '{depto.nombre}' cambió su estado a {nuevo_estado}")
        return {"mensaje": f"Estado actualizado a {nuevo_estado}"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al actualizar el estado.")

@router.delete("/departamentos/{id_depto}")
def eliminar_departamento(id_depto: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("DELETE FROM departamentos WHERE id_departamento = :id"), {"id": id_depto})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "ELIMINAR_DEPTO", f"Se eliminó permanentemente el departamento ID {id_depto}")
        return {"mensaje": "Departamento eliminado"}
    except Exception as e:
        db.rollback()
        if "23503" in str(e) or "violates foreign key" in str(e):
            raise HTTPException(status_code=400, detail="Operacion denegada: Existen registros dependientes.")
        raise HTTPException(status_code=500, detail="Error interno del servidor.")

class SucursalBase(BaseModel): nombre: str; direccion: str = "Sin dirección"

@router.post("/sucursales")
def crear_sucursal(suc: SucursalBase, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("INSERT INTO sucursales (nombre, direccion) VALUES (:nombre, :dir)"), {"nombre": suc.nombre, "dir": suc.direccion})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "CREAR_SUCURSAL", f"Se registró la nueva sucursal: {suc.nombre}")
        return {"mensaje": "Sucursal creada exitosamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al crear la sucursal.")

@router.put("/sucursales/{id_suc}")
def actualizar_sucursal(id_suc: int, suc: SucursalBase, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("UPDATE sucursales SET nombre = :nombre, direccion = :dir WHERE id_sucursal = :id"), {"nombre": suc.nombre, "dir": suc.direccion, "id": id_suc})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "EDITAR_SUCURSAL", f"Se actualizaron los datos de la sucursal: {suc.nombre}")
        return {"mensaje": "Sucursal actualizada"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al actualizar la sucursal.")

@router.put("/sucursales/{id_suc}/estado")
def cambiar_estado_sucursal(id_suc: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        suc = db.execute(text("SELECT estado, nombre FROM sucursales WHERE id_sucursal = :id"), {"id": id_suc}).fetchone()
        nuevo_estado = 'INACTIVO' if suc.estado == 'ACTIVO' else 'ACTIVO'
        db.execute(text("UPDATE sucursales SET estado = :estado WHERE id_sucursal = :id"), {"estado": nuevo_estado, "id": id_suc})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "ESTADO_SUCURSAL", f"La sucursal '{suc.nombre}' cambió su estado a {nuevo_estado}")
        return {"mensaje": f"Estado actualizado a {nuevo_estado}"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al actualizar el estado.")

@router.delete("/sucursales/{id_suc}")
def eliminar_sucursal(id_suc: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("DELETE FROM sucursales WHERE id_sucursal = :id"), {"id": id_suc})
        db.commit()
        registrar_bitacora(db, x_user, "Estructura Organizacional", "ELIMINAR_SUCURSAL", f"Se borró físicamente la sucursal con ID {id_suc}")
        return {"mensaje": "Sucursal eliminada"}
    except Exception as e:
        db.rollback()
        if "23503" in str(e) or "violates foreign key" in str(e):
            raise HTTPException(status_code=400, detail="Operacion denegada: Existen registros dependientes.")
        raise HTTPException(status_code=500, detail="Error interno.")

class HorarioCreate(BaseModel): hora_entrada: str; hora_salida: str

@router.post("/horarios")
def crear_horario(horario: HorarioCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    existe = db.execute(text("SELECT id_horario FROM horarios_laborales WHERE hora_entrada = :ent AND hora_salida = :sal"), {"ent": horario.hora_entrada, "sal": horario.hora_salida}).fetchone()
    if existe: raise HTTPException(status_code=400, detail="Esta ventana operativa ya existe.")
    try:
        db.execute(text("INSERT INTO horarios_laborales (hora_entrada, hora_salida) VALUES (:ent, :sal)"), {"ent": horario.hora_entrada, "sal": horario.hora_salida})
        db.commit()
        registrar_bitacora(db, x_user, "Políticas de Acceso", "CREAR_HORARIO", f"Se creó un nuevo bloque de horario: {horario.hora_entrada} a {horario.hora_salida}")
        return {"mensaje": "Ventana operativa creada exitosamente"}
    except HTTPException as he: raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al crear el horario.")

@router.put("/horarios/{id_horario}")
def actualizar_horario(id_horario: int, horario: HorarioCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    existe = db.execute(text("SELECT id_horario FROM horarios_laborales WHERE hora_entrada = :ent AND hora_salida = :sal AND id_horario != :id"), {"ent": horario.hora_entrada, "sal": horario.hora_salida, "id": id_horario}).fetchone()
    if existe: raise HTTPException(status_code=400, detail="Ya existe otra ventana operativa.")
    try:
        db.execute(text("UPDATE horarios_laborales SET hora_entrada = :ent, hora_salida = :sal WHERE id_horario = :id"), {"ent": horario.hora_entrada, "sal": horario.hora_salida, "id": id_horario})
        db.commit()
        registrar_bitacora(db, x_user, "Políticas de Acceso", "EDITAR_HORARIO", f"Se modificó el bloque de horario ID {id_horario}")
        return {"mensaje": "Ventana operativa actualizada"}
    except HTTPException as he: raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al actualizar el horario.")

@router.delete("/horarios/{id_horario}")
def eliminar_horario(id_horario: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("DELETE FROM horarios_laborales WHERE id_horario = :id"), {"id": id_horario})
        db.commit()
        registrar_bitacora(db, x_user, "Políticas de Acceso", "ELIMINAR_HORARIO", f"Bloque de horario ID {id_horario} eliminado.")
        return {"mensaje": "Ventana operativa eliminada"}
    except Exception as e:
        db.rollback()
        if "23503" in str(e) or "violates foreign key" in str(e):
            raise HTTPException(status_code=400, detail="Operacion denegada: Hay personal asignado.")
        raise HTTPException(status_code=500, detail="Error interno.")

class AsignacionCreate(BaseModel): id_empleado: int; id_horario: int; dias_semana: List[str]

@router.post("/asignaciones")
def crear_asignacion(asig: AsignacionCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    if not asig.dias_semana: raise HTTPException(status_code=400, detail="Debe seleccionar al menos un dia.")
    try:
        for dia in asig.dias_semana:
            existe = db.execute(text("SELECT id_asignacion FROM asignaciones_horario WHERE id_empleado = :emp AND dia_semana = :dia"), {"emp": asig.id_empleado, "dia": dia}).fetchone()
            if existe:
                db.execute(text("UPDATE asignaciones_horario SET id_horario = :hor WHERE id_asignacion = :id"), {"hor": asig.id_horario, "id": existe.id_asignacion})
            else:
                db.execute(text("INSERT INTO asignaciones_horario (id_empleado, id_horario, dia_semana) VALUES (:emp, :hor, :dia)"), {"emp": asig.id_empleado, "hor": asig.id_horario, "dia": dia})
        db.commit()
        registrar_bitacora(db, x_user, "Políticas de Acceso", "ASIGNAR_PERMISO", f"Se asignaron políticas de horario al empleado ID {asig.id_empleado}")
        return {"mensaje": "Politicas de acceso asignadas exitosamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al asignar la politica.")

@router.delete("/asignaciones/{id_asignacion}")
def eliminar_asignacion(id_asignacion: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("DELETE FROM asignaciones_horario WHERE id_asignacion = :id"), {"id": id_asignacion})
        db.commit()
        registrar_bitacora(db, x_user, "Políticas de Acceso", "REVOCAR_PERMISO", f"Se revocó una regla de horario ID {id_asignacion}")
        return {"mensaje": "Asignacion eliminada"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al eliminar la asignacion.")

class HoneytokenCreate(BaseModel):
    id_tipo_senuelo: int
    nombre_archivo_falso: str
    ruta_ubicacion: str
    contenido_personalizado: str = None

@router.post("/honeytokens")
def desplegar_honeytoken(ht: HoneytokenCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # 1. Validación de catálogo
        tipo_existe = db.execute(text("SELECT id_tipo_senuelo FROM tipos_senuelos WHERE id_tipo_senuelo = :id"), {"id": ht.id_tipo_senuelo}).fetchone()
        if not tipo_existe:
            raise HTTPException(status_code=400, detail="El tipo de señuelo no existe en el catálogo.")

        # 2. Preparar ruta y archivo
        os.makedirs(ht.ruta_ubicacion, exist_ok=True)
        ruta_completa = os.path.join(ht.ruta_ubicacion, ht.nombre_archivo_falso)
        texto_interno = ht.contenido_personalizado or "CONFIDENCIAL: Información clasificada de la organización."

        # 3. Creación INTELIGENTE del señuelo según la extensión
        extension = os.path.splitext(ht.nombre_archivo_falso)[1].lower()

        if extension == ".docx":
            # Generar un documento de Word REAL
            doc = docx.Document()
            doc.add_heading('Documento Confidencial', 0)
            doc.add_paragraph(texto_interno)
            doc.save(ruta_completa)
            
        elif extension == ".xlsx":
            # Generar un libro de Excel REAL
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Datos Sensibles"
            ws['A1'] = "ID"
            ws['B1'] = "INFORMACIÓN SECRETA"
            ws['A2'] = "1"
            ws['B2'] = texto_interno
            wb.save(ruta_completa)
            
        elif extension == ".txt":
            # Generar texto plano
            with open(ruta_completa, "w", encoding="utf-8") as f:
                f.write(texto_interno)
                
        else:
            # Fallback a RTF para otras extensiones (.rtf, .doc antiguo)
            contenido_rtf = "{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Arial;}} \\f0\\fs24 " + texto_interno + "}"
            with open(ruta_completa, "w", encoding="utf-8") as f:
                f.write(contenido_rtf)

        # 4. Guardar en base de datos
        db.execute(text("""
            INSERT INTO honeytokens_desplegados (id_tipo_senuelo, nombre_archivo_falso, ruta_ubicacion) 
            VALUES (:tipo, :nom, :ruta)
        """), {"tipo": ht.id_tipo_senuelo, "nom": ht.nombre_archivo_falso, "ruta": ht.ruta_ubicacion})
        db.commit()
        
        registrar_bitacora(db, x_user, "Señuelos (Honeytokens)", "DESPLEGAR_TRAMPA", f"Se inyectó el señuelo '{ht.nombre_archivo_falso}'")
        return {"mensaje": "Señuelo desplegado correctamente"}
    
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error fatal al desplegar: {str(e)}")
    
@router.delete("/honeytokens/{id_honeytoken}")
def eliminar_honeytoken(id_honeytoken: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        ht = db.execute(text("SELECT nombre_archivo_falso, ruta_ubicacion FROM honeytokens_desplegados WHERE id_honeytoken = :id"), {"id": id_honeytoken}).fetchone()
        if not ht: raise HTTPException(status_code=404, detail="Señuelo no encontrado.")
        
        ruta_completa = os.path.join(ht.ruta_ubicacion, ht.nombre_archivo_falso)
        
        # 1. Borramos el señuelo de la BD (NO borramos interacciones, así preservamos la auditoría)
        db.execute(text("DELETE FROM honeytokens_desplegados WHERE id_honeytoken = :id"), {"id": id_honeytoken})
        db.commit()
        
        # 2. Le damos 1.5 segundos al Guardián para que saque el archivo de su memoria y deje de protegerlo
        time.sleep(1.5)
        
        # 3. Ahora sí, borramos el archivo físico. El Guardián ya no gritará "Sabotaje"
        if os.path.exists(ruta_completa):
            os.remove(ruta_completa)
            
        registrar_bitacora(db, x_user, "Señuelos (Honeytokens)", "DESARMAR_TRAMPA", f"Se eliminó permanentemente el señuelo '{ht.nombre_archivo_falso}' del sistema.")
        return {"mensaje": "Señuelo desarmado físicamente. Alertas forenses preservadas intactas."}
    except HTTPException as he: raise he
    except Exception as e: 
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    

@router.post("/honeytokens/interactuar")
def registrar_interaccion_honeytoken(id_honeytoken: int, ip_atacante: str, id_usuario: int, db: Session = Depends(get_db)):
    try:
        # Limpiamos la IP
        ip_pura = ip_atacante.split('(')[0].strip()

        # 1. Registrar sesión del atacante
        query_sesion = text("INSERT INTO sesiones_digitales (id_usuario, ip_origen, fecha_hora_inicio) VALUES (:usr, :ip, :fecha) RETURNING id_sesion")
        id_sesion = db.execute(query_sesion, {"usr": id_usuario, "ip": ip_pura, "fecha": datetime.now()}).fetchone()[0]
        
        # 2. Registrar en la tabla de interacciones (Para tu vista de Deception Tech)
        query_interaccion = text("""
            INSERT INTO interacciones_senuelos (id_honeytoken, id_sesion, fecha_hora_acceso, tipo_ataque)
            VALUES (:idh, :ses, :fecha, 'SABOTAJE / ACCESO NO AUTORIZADO')
        """)
        db.execute(query_interaccion, {"idh": id_honeytoken, "ses": id_sesion, "fecha": datetime.now()})

        # 3. Obtener datos reales para la auditoría (CON MAPPINGS PARA EVITAR ERRORES)
        info = db.execute(text("""
            SELECT h.nombre_archivo_falso, u.nickname 
            FROM honeytokens_desplegados h, usuarios u 
            WHERE h.id_honeytoken = :idh AND u.id_usuario = :idu
        """), {"idh": id_honeytoken, "idu": id_usuario}).mappings().fetchone()

        nombre_archivo = info['nombre_archivo_falso'] if info else "Archivo Falso"
        nickname = info['nickname'] if info else "Desconocido"

        # 4. DISPARO AL SOC (Gestión de Incidentes) - Cero humo, 100% técnico
        descripcion = f"Violación de Perímetro: Intrusión detectada en el archivo señuelo '{nombre_archivo}'. Origen IP: {ip_pura}"
        
        db.execute(text("""
            INSERT INTO casos_seguridad (usuario_nickname, modulo_origen, descripcion_alerta, estado)
            VALUES (:nick, 'Señuelos (Honeytokens)', :desc, 'ABIERTO')
        """), {"nick": nickname, "desc": descripcion})

        db.commit()
        return {"mensaje": "Intrusión registrada con éxito."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    
# ==========================================
# MÓDULO DE CONTROL DE ACCESO A LA RED (NAC)
# ==========================================

class DispositivoNacIn(BaseModel):
    mac_address: str
    ip_address: str
    hostname: str
    accion: str
    segmentacion_vlan: Optional[str] = "SIN ASIGNAR"

@router.get("/nac/escanear")
def generar_mac_aleatoria():
    import random
    return "%02x:%02x:%02x:%02x:%02x:%02x" % (
        random.randint(0, 255), random.randint(0, 255), random.randint(0, 255),
        random.randint(0, 255), random.randint(0, 255), random.randint(0, 255)
    )

def obtener_fabricante(mac):
    fabricantes = ["Cisco Systems", "Dell Inc.", "HP Enterprise", "Apple Inc.", "Intel Corp.", "Lenovo Group"]
    indice = int(mac.split(':')[0], 16) % len(fabricantes)
    return fabricantes[indice]
def escanear_red_local(db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    dispositivos_db = db.execute(text("SELECT mac_address, ip_address, hostname, estado_acceso FROM dispositivos_red")).mappings().all()
    dispositivos_encontrados = []
    cantidad_detectada = random.randint(3, 5)
    macs_en_este_escaneo = set()
    
    for i in range(cantidad_detectada):
        if dispositivos_db and random.choice([True, False]):
            disp_conocido = random.choice(dispositivos_db)
            mac = disp_conocido['mac_address']
            ip = disp_conocido['ip_address']
            host = disp_conocido['hostname']
            estado_real = disp_conocido['estado_acceso']
            es_nuevo = False
        else:
            mac = generar_mac_aleatoria()
            ip = f"192.168.10.{random.randint(20, 200)}"
            host = f"DESKTOP-{random.randint(1000, 9999)}"
            estado_real = "NUEVO_DETECTADO"
            es_nuevo = True
            
        if mac not in macs_en_este_escaneo:
            dispositivos_encontrados.append({
                "mac_address": mac, "ip_address": ip, "hostname": host,
                "fabricante": obtener_fabricante(mac), "estado_deteccion": estado_real, "es_nuevo": es_nuevo
            })
            macs_en_este_escaneo.add(mac)
        
    registrar_bitacora(db, x_user, "Control de Red (NAC)", "ESCANEO_ARP", f"El radar detectó {len(dispositivos_encontrados)} dispositivos en la red local.")
    return {"mensaje": "Escaneo completado", "dispositivos": dispositivos_encontrados}

@router.get("/nac/dispositivos")
def obtener_dispositivos(db: Session = Depends(get_db)):
    dispositivos = db.execute(text("SELECT * FROM dispositivos_red ORDER BY fecha_deteccion DESC")).mappings().all()
    resultados = [dict(d, fabricante=obtener_fabricante(d['mac_address'])) for d in dispositivos]
    return resultados

@router.post("/nac/dispositivos")
def gestionar_dispositivo(datos: DispositivoNacIn, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # Zona horaria de Bolivia para trazabilidad exacta
        tz_bo = pytz.timezone('America/La_Paz')
        fecha_ahora = datetime.now(tz_bo).strftime('%Y-%m-%d %H:%M:%S')

        # Convertimos la 'accion' en el estado real de la BD
        estado_final = "APROBADO"
        if datos.accion == "BLOQUEAR": estado_final = "BLOQUEAR"
        if datos.accion == "RETIRAR": estado_final = "RETIRADO"

        # Buscamos si la MAC ya existe
        existe = db.execute(text("SELECT id_dispositivo FROM dispositivos_red WHERE mac_address = :mac"), {"mac": datos.mac_address}).fetchone()

        if existe:
            # Si existe, actualizamos su estado y VLAN (Mantenemos su fecha de primera detección intacta)
            db.execute(text("""
                UPDATE dispositivos_red 
                SET estado_acceso = :estado, ip_address = :ip, hostname = :host, segmentacion_vlan = :vlan
                WHERE mac_address = :mac
            """), {
                "estado": estado_final, "ip": datos.ip_address, "host": datos.hostname, 
                "vlan": datos.segmentacion_vlan, "mac": datos.mac_address
            })
        else:
            # Si es totalmente nuevo, lo insertamos con la fecha actual
            db.execute(text("""
                INSERT INTO dispositivos_red (mac_address, fabricante, ip_address, hostname, estado_acceso, segmentacion_vlan, fecha_deteccion) 
                VALUES (:mac, :fab, :ip, :host, :estado, :vlan, :fecha)
            """), {
                "mac": datos.mac_address, "fab": obtener_fabricante(datos.mac_address), "ip": datos.ip_address, "host": datos.hostname, 
                "estado": estado_final, "vlan": datos.segmentacion_vlan, "fecha": fecha_ahora
            })
            
        db.commit()
        registrar_bitacora(db, x_user, "Control de Red (NAC)", "GESTION_DISPOSITIVO", f"Se gestionó el equipo MAC {datos.mac_address} ({datos.hostname}) con el estado {estado_final}.")
        return {"mensaje": "Gestión de endpoint procesada correctamente."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/nac/dispositivos/{id_dispositivo}")
def purgar_dispositivo_fisicamente(id_dispositivo: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # ESTO ES UN BORRADO FÍSICO REAL (PURGA)
        resultado = db.execute(text("DELETE FROM dispositivos_red WHERE id_dispositivo = :id"), {"id": id_dispositivo})
        db.commit()
        
        if resultado.rowcount == 0:
            raise HTTPException(status_code=404, detail="Dispositivo no encontrado en la base de datos.")
            
        registrar_bitacora(db, x_user, "Control de Red (NAC)", "PURGAR_DISPOSITIVO", f"Se eliminó físicamente el registro de la MAC con ID {id_dispositivo}")
        return {"mensaje": "Hardware purgado físicamente de la base de datos."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

class ExcepcionCreate(BaseModel):
    id_empleado: int; fecha_excepcion: str; hora_entrada: str; hora_salida: str; motivo: str

@router.get("/excepciones")
def obtener_excepciones(db: Session = Depends(get_db)):
    query = text("""
        SELECT e.*, u.nombres, u.apellidos, c.nombre_cargo 
        FROM excepciones_horario e
        INNER JOIN usuarios u ON e.id_empleado = u.id_usuario
        LEFT JOIN cargos c ON u.id_cargo = c.id_cargo
        ORDER BY e.fecha_excepcion DESC
    """)
    excepciones = db.execute(query).mappings().all()
    return excepciones

@router.post("/excepciones")
def crear_excepcion(exc: ExcepcionCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        query = text("""
            INSERT INTO excepciones_horario (id_empleado, fecha_excepcion, hora_entrada, hora_salida, motivo) 
            VALUES (:emp, :fecha, :ent, :sal, :motivo)
        """)
        db.execute(query, {
            "emp": exc.id_empleado, "fecha": exc.fecha_excepcion, 
            "ent": exc.hora_entrada, "sal": exc.hora_salida, "motivo": exc.motivo
        })
        db.commit()
        registrar_bitacora(db, x_user, "Excepciones", "CONCEDER_PERMISO", f"Permiso extraordinario para usuario ID {exc.id_empleado} el día {exc.fecha_excepcion}.")
        return {"mensaje": "Permiso extraordinario concedido exitosamente."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al crear la excepción.")

@router.delete("/excepciones/{id_excepcion}")
def revocar_excepcion(id_excepcion: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("UPDATE excepciones_horario SET estado = 'REVOCADA' WHERE id_excepcion = :id"), {"id": id_excepcion})
        db.commit()
        registrar_bitacora(db, x_user, "Excepciones", "REVOCAR_PERMISO", f"Se revocó la excepción ID {id_excepcion}")
        return {"mensaje": "Permiso revocado."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Error al revocar la excepción.")
    
def generar_password_fuerte(longitud=12):
    alfabeto = string.ascii_letters + string.digits + "!@#$%&*"
    while True:
        password = ''.join(secrets.choice(alfabeto) for i in range(longitud))
        if (any(c.islower() for c in password) and any(c.isupper() for c in password) 
            and any(c.isdigit() for c in password) and any(c in "!@#$%&*" for c in password)):
            return password

@router.post("/usuarios/{id_usuario}/restaurar-acceso")
def restaurar_cuenta(id_usuario: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    nueva_clave_cruda = generar_password_fuerte(16)
    password_bytes = nueva_clave_cruda.encode('utf-8')
    nuevo_hash = bcrypt.hashpw(password_bytes, bcrypt.gensalt()).decode('utf-8')
    
    query = text("""
        UPDATE usuarios 
        SET password_hash = :hash, estado_cuenta = 'ACTIVO', intentos_fallidos = 0 
        WHERE id_usuario = :id
    """)
    res = db.execute(query, {"hash": nuevo_hash, "id": id_usuario})
    db.commit()
    
    if res.rowcount == 0:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
        
    registrar_bitacora(db, x_user, "Seguridad", "RESETEO_PASSWORD", f"Se forzó el restablecimiento de credenciales y desbloqueo para el usuario ID {id_usuario}.")
        
    return {
        "mensaje": "Cuenta restaurada y desbloqueada.",
        "password_temporal": nueva_clave_cruda
    }

# ==========================================
# MÓDULO AUDITORÍA BIOMÉTRICA Y ASISTENCIA FÍSICA
# ==========================================
class AsistenciaCreate(BaseModel):
    id_empleado: int
    id_dispositivo: int
    fecha_hora_marcado: str
    es_entrada: bool

class AsistenciaUpdate(BaseModel):
    fecha_hora_marcado: str
    es_entrada: bool

@router.get("/asistencias")
def obtener_asistencias(db: Session = Depends(get_db)):
    query = text("""
        SELECT a.id_asistencia, a.fecha_hora_marcado, a.es_entrada,
               u.id_usuario, u.nombres, u.apellidos, u.carnet_identidad, u.nickname,
               d.marca_modelo, d.ip_dispositivo,
               s.nombre AS sucursal_nombre
        FROM asistencia_fisica a
        INNER JOIN usuarios u ON a.id_empleado = u.id_usuario
        INNER JOIN dispositivos_biometricos d ON a.id_dispositivo = d.id_dispositivo
        INNER JOIN sucursales s ON d.id_sucursal = s.id_sucursal
        ORDER BY a.fecha_hora_marcado DESC
    """)
    return db.execute(query).mappings().all()

@router.post("/asistencias")
def registrar_asistencia_manual(asist: AsistenciaCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        if not asist.id_empleado or not asist.id_dispositivo:
            raise HTTPException(status_code=400, detail="Faltan datos obligatorios (empleado o dispositivo).")

        query = text("""
            INSERT INTO asistencia_fisica (id_empleado, id_dispositivo, fecha_hora_marcado, es_entrada) 
            VALUES (:emp, :disp, :fecha, :entrada)
        """)
        db.execute(query, {
            "emp": int(asist.id_empleado), 
            "disp": int(asist.id_dispositivo), 
            "fecha": asist.fecha_hora_marcado, 
            "entrada": asist.es_entrada
        })
        db.commit()
        tipo = "ENTRADA" if asist.es_entrada else "SALIDA"
        registrar_bitacora(db, x_user, "Control de Asistencia", "MARCADO_MANUAL", f"Se registró {tipo} para el empleado ID {asist.id_empleado}.")
        return {"mensaje": "Marcado registrado exitosamente."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/asistencias/{id_asistencia}")
def editar_asistencia(id_asistencia: int, asist: AsistenciaUpdate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        query = text("""
            UPDATE asistencia_fisica 
            SET fecha_hora_marcado = :fecha, es_entrada = :entrada 
            WHERE id_asistencia = :id
        """)
        db.execute(query, {"fecha": asist.fecha_hora_marcado, "entrada": asist.es_entrada, "id": id_asistencia})
        db.commit()
        registrar_bitacora(db, x_user, "Control de Asistencia", "CORRECCION_MARCADO", f"Se corrigió el registro de asistencia ID {id_asistencia}.")
        return {"mensaje": "Registro de asistencia actualizado."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/asistencias/{id_asistencia}")
def eliminar_asistencia(id_asistencia: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("DELETE FROM asistencia_fisica WHERE id_asistencia = :id"), {"id": id_asistencia})
        db.commit()
        registrar_bitacora(db, x_user, "Control de Asistencia", "ELIMINAR_MARCADO", f"Se eliminó el registro de asistencia ID {id_asistencia}.")
        return {"mensaje": "Marcado eliminado del sistema."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    
    # ==========================================
# GESTIÓN DE HARDWARE BIOMÉTRICO (ABM)
# ==========================================
class BiometricoCreate(BaseModel):
    marca_modelo: str
    ip_dispositivo: str
    id_sucursal: int

@router.get("/biometricos")
def obtener_biometricos(db: Session = Depends(get_db)):
    query = text("""
        SELECT d.id_dispositivo, d.marca_modelo, d.ip_dispositivo, 
               s.nombre AS sucursal_nombre, s.id_sucursal
        FROM dispositivos_biometricos d
        JOIN sucursales s ON d.id_sucursal = s.id_sucursal
        ORDER BY d.id_dispositivo ASC
    """)
    return db.execute(query).mappings().all()

@router.post("/biometricos")
def crear_biometrico(disp: BiometricoCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # Verificar si la IP ya está en uso por otro reloj
        existe = db.execute(text("SELECT id_dispositivo FROM dispositivos_biometricos WHERE ip_dispositivo = :ip"), {"ip": disp.ip_dispositivo}).fetchone()
        if existe:
            raise HTTPException(status_code=400, detail="Esta Dirección IP ya está asignada a otro reloj biométrico.")

        db.execute(text("""
            INSERT INTO dispositivos_biometricos (marca_modelo, ip_dispositivo, id_sucursal) 
            VALUES (:marca, :ip, :suc)
        """), {"marca": disp.marca_modelo, "ip": disp.ip_dispositivo, "suc": disp.id_sucursal})
        db.commit()
        
        registrar_bitacora(db, x_user, "Hardware Biomético", "ALTA_RELOJ", f"Se instaló un nuevo reloj {disp.marca_modelo} en la red.")
        return {"mensaje": "Reloj biométrico registrado exitosamente."}
    except HTTPException as he:
        raise he
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/biometricos/{id_dispositivo}")
def actualizar_biometrico(id_dispositivo: int, disp: BiometricoCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("""
            UPDATE dispositivos_biometricos 
            SET marca_modelo = :marca, ip_dispositivo = :ip, id_sucursal = :suc 
            WHERE id_dispositivo = :id
        """), {"marca": disp.marca_modelo, "ip": disp.ip_dispositivo, "suc": disp.id_sucursal, "id": id_dispositivo})
        db.commit()
        
        registrar_bitacora(db, x_user, "Hardware Biomético", "MODIFICACION_RELOJ", f"Se actualizaron los datos del reloj ID {id_dispositivo}.")
        return {"mensaje": "Dispositivo actualizado."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/biometricos/{id_dispositivo}")
def eliminar_biometrico(id_dispositivo: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("DELETE FROM dispositivos_biometricos WHERE id_dispositivo = :id"), {"id": id_dispositivo})
        db.commit()
        
        registrar_bitacora(db, x_user, "Hardware Biomético", "BAJA_RELOJ", f"Se desvinculó el reloj ID {id_dispositivo} de la red.")
        return {"mensaje": "Reloj biométrico eliminado del sistema."}
    except Exception as e:
        db.rollback()
        if "23503" in str(e) or "violates foreign key" in str(e):
            raise HTTPException(status_code=400, detail="No puedes borrar este reloj porque tiene registros de asistencia vinculados.")
        raise HTTPException(status_code=500, detail=str(e))

# ==========================================
# MÓDULO SOC: RESPUESTA A INCIDENTES Y CORRELACIÓN REAL
# ==========================================
class MitigacionCreate(BaseModel):
    id_alerta: int
    id_tipo_accion: int
    fue_exitoso: bool

@router.get("/mitigaciones/pendientes")
def obtener_alertas_pendientes(db: Session = Depends(get_db)):
    query = text("""
        SELECT als.id_alerta, als.fecha_hora_alerta, als.score_anomalia_ia,
               sd.ip_origen, COALESCE(u.nickname, 'DESCONOCIDO') AS atacante
        FROM alertas_seguridad als
        LEFT JOIN sesiones_digitales sd ON als.id_sesion = sd.id_sesion
        LEFT JOIN usuarios u ON sd.id_usuario = u.id_usuario
        ORDER BY als.fecha_hora_alerta DESC
    """)
    return db.execute(query).mappings().all()

@router.get("/mitigaciones/historial")
def obtener_historial_mitigaciones(db: Session = Depends(get_db)):
    query = text("""
        SELECT am.id_accion, am.fecha_hora_ejecucion, am.fue_exitoso,
               als.id_alerta, als.score_anomalia_ia,
               tam.comando_ejecucion, sd.ip_origen,
               COALESCE(u.nickname, 'DESCONOCIDO') AS atacante_identificado
        FROM acciones_mitigacion am
        INNER JOIN alertas_seguridad als ON am.id_alerta = als.id_alerta
        INNER JOIN tipos_acciones_mitigacion tam ON am.id_tipo_accion = tam.id_tipo_accion
        LEFT JOIN sesiones_digitales sd ON als.id_sesion = sd.id_sesion
        LEFT JOIN usuarios u ON sd.id_usuario = u.id_usuario
        ORDER BY am.fecha_hora_ejecucion DESC
    """)
    return db.execute(query).mappings().all()

@router.post("/mitigaciones")
def registrar_mitigacion(mit: MitigacionCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        query = text("""
            INSERT INTO acciones_mitigacion (id_alerta, id_tipo_accion, fecha_hora_ejecucion, fue_exitoso) 
            VALUES (:alerta, :tipo, :fecha, :exito)
        """)
        db.execute(query, {"alerta": mit.id_alerta, "tipo": mit.id_tipo_accion, "fecha": datetime.now(), "exito": mit.fue_exitoso})
        
        if mit.fue_exitoso and mit.id_tipo_accion == 1:
            user_query = text("""
                SELECT sd.id_usuario, u.nickname FROM alertas_seguridad als
                JOIN sesiones_digitales sd ON als.id_sesion = sd.id_sesion
                JOIN usuarios u ON sd.id_usuario = u.id_usuario
                WHERE als.id_alerta = :alerta
            """)
            user = db.execute(user_query, {"alerta": mit.id_alerta}).fetchone()
            if user:
                db.execute(text("UPDATE usuarios SET estado_cuenta = 'BLOQUEADO' WHERE id_usuario = :id"), {"id": user.id_usuario})
                registrar_bitacora(db, x_user, "Seguridad Crítica", "BLOQUEO_IAM", f"Cuenta '{user.nickname}' inhabilitada por mitigación en SOC.")

        db.commit()
        return {"mensaje": "Contramedida ejecutada con éxito."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/mitigaciones/{id_accion}")
def eliminar_mitigacion(id_accion: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("DELETE FROM acciones_mitigacion WHERE id_accion = :id"), {"id": id_accion})
        db.commit()
        registrar_bitacora(db, x_user, "Mitigación", "REVOCAR_FALSO_POSITIVO", f"Se revocó la contramedida ID {id_accion}.")
        return {"mensaje": "Registro purgado."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/mitigaciones/simular")
def simular_ataques_ia(db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("""
            INSERT INTO tipos_acciones_mitigacion (id_tipo_accion, comando_ejecucion)
            VALUES (1, 'Bloquear Cuenta de Usuario (IAM)')
            ON CONFLICT (id_tipo_accion) DO UPDATE SET comando_ejecucion = EXCLUDED.comando_ejecucion
        """))
        
        riesgo = db.execute(text("SELECT id_nivel_riesgo FROM niveles_riesgo LIMIT 1")).fetchone()
        if not riesgo:
            db.execute(text("INSERT INTO niveles_riesgo (etiqueta, score_minimo) VALUES ('CRÍTICO', 90)"))
            riesgo = db.execute(text("SELECT id_nivel_riesgo FROM niveles_riesgo LIMIT 1")).fetchone()
        id_riesgo = riesgo.id_nivel_riesgo
        
        usuario_azar = db.execute(text("SELECT id_usuario FROM usuarios ORDER BY RANDOM() LIMIT 1")).fetchone()
        ip_falsa = f"192.168.{random.randint(1,20)}.{random.randint(2, 250)}"
        
        if usuario_azar:
            query_sesion = text("INSERT INTO sesiones_digitales (id_usuario, ip_origen, fecha_hora_inicio) VALUES (:usr, :ip, :fecha) RETURNING id_sesion")
            id_sesion = db.execute(query_sesion, {"usr": usuario_azar.id_usuario, "ip": ip_falsa, "fecha": datetime.now()}).fetchone()[0]
        else:
            query_sesion = text("INSERT INTO sesiones_digitales (ip_origen, fecha_hora_inicio) VALUES (:ip, :fecha) RETURNING id_sesion")
            id_sesion = db.execute(query_sesion, {"ip": ip_falsa, "fecha": datetime.now()}).fetchone()[0]
            
        score_falso = random.randint(88, 99)
        query_alerta = text("""
            INSERT INTO alertas_seguridad (id_sesion, id_nivel_riesgo, score_anomalia_ia, fecha_hora_alerta)
            VALUES (:ses, :riesgo, :score, :fecha) RETURNING id_alerta
        """)
        id_alerta = db.execute(query_alerta, {"ses": id_sesion, "riesgo": id_riesgo, "score": score_falso, "fecha": datetime.now()}).fetchone()[0]
        db.commit()
        
        origen = "Honeytokens" if score_falso < 92 else ("Biometría" if score_falso < 96 else "Logs de Red")
        registrar_bitacora(db, "Motor_IA", "SOC", "ALERTA_DETECTADA", f"Sensor de {origen} detectó anomalía. Score: {score_falso}%")
        
        return {"id_alerta": id_alerta, "score": score_falso, "ip": ip_falsa, "origen": origen}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error BD: {str(e)}")

# ==========================================
# GENERADOR INTELIGENTE (SEEDER)
# ==========================================
@router.post("/asistencias/generar-demo")
def generar_demo_asistencias_inteligente(db: Session = Depends(get_db)):
    try:
        # Buscamos un reloj biométrico válido
        dispositivo = db.execute(text("SELECT id_dispositivo FROM dispositivos_biometricos LIMIT 1")).fetchone()
        if not dispositivo:
            raise HTTPException(status_code=400, detail="Crea al menos 1 dispositivo biométrico primero.")

        tz_bo = pytz.timezone('America/La_Paz')
        hoy = datetime.now(tz_bo)
        registros_creados = 0
        
        # Mapeo de días de la semana formateado para tu ENUM de Postgres  
        dias_map = {0: 'LUNES', 1: 'MARTES', 2: 'MIERCOLES', 3: 'JUEVES', 4: 'VIERNES', 5: 'SABADO', 6: 'DOMINGO'}

        # Viajamos 5 días al pasado
        for i in range(1, 6): 
            fecha_simulada = hoy - timedelta(days=i)
            dia_str_python = dias_map[fecha_simulada.weekday()]
            fecha_solo = fecha_simulada.strftime('%Y-%m-%d')

            query_turnos = text("""
                SELECT a.id_empleado, h.hora_entrada, h.hora_salida
                FROM asignaciones_horario a
                JOIN horarios_laborales h ON a.id_horario = h.id_horario
                JOIN usuarios u ON a.id_empleado = u.id_usuario
                WHERE a.dia_semana = :dia AND u.estado_cuenta = 'ACTIVO'
            """)
            turnos_del_dia = db.execute(query_turnos, {"dia": dia_str_python}).fetchall()

            for turno in turnos_del_dia:
                h_ent_str = str(turno.hora_entrada)[:5]
                h_sal_str = str(turno.hora_salida)[:5]
                
                t_ent = datetime.strptime(h_ent_str, '%H:%M')
                t_sal = datetime.strptime(h_sal_str, '%H:%M')
                
                # Simulador Entradas
                if random.random() < 0.75:
                    variacion_ent = random.randint(-20, -1)
                else:
                    variacion_ent = random.randint(5, 35)
                
                hora_marcado_ent = (t_ent + timedelta(minutes=variacion_ent)).strftime('%H:%M:%S')
                
                # Simulador Salidas
                if random.random() < 0.90:
                    variacion_sal = random.randint(0, 45)
                else:
                    variacion_sal = random.randint(-15, -1)
                
                hora_marcado_sal = (t_sal + timedelta(minutes=variacion_sal)).strftime('%H:%M:%S')

                # Insertar Entrada
                db.execute(text("""
                    INSERT INTO asistencia_fisica (id_empleado, id_dispositivo, fecha_hora_marcado, es_entrada) 
                    VALUES (:emp, :disp, :fecha, TRUE)
                """), {"emp": turno.id_empleado, "disp": dispositivo.id_dispositivo, "fecha": f"{fecha_solo} {hora_marcado_ent}"})

                # Insertar Salida
                db.execute(text("""
                    INSERT INTO asistencia_fisica (id_empleado, id_dispositivo, fecha_hora_marcado, es_entrada) 
                    VALUES (:emp, :disp, :fecha, FALSE)
                """), {"emp": turno.id_empleado, "disp": dispositivo.id_dispositivo, "fecha": f"{fecha_solo} {hora_marcado_sal}"})
                
                registros_creados += 2

        db.commit()
        return {"mensaje": f"¡Secreto de Estado! Se generaron {registros_creados} registros sincronizados perfectamente con los horarios."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    
# Modelo Pydantic para recibir los datos
class BiometriaCreate(BaseModel):
    id_usuario: int
    nombre_usuario: str
    wpm: int
    errores_borrado: int
    clics_mouse: int

# 1. Endpoint para GUARDAR la métrica
@router.post("/biometria")
def registrar_biometria(bio: BiometriaCreate, db: Session = Depends(get_db)):
    try:
        db.execute(text("""
            INSERT INTO biometria_comportamental (id_usuario, nombre_usuario, wpm, errores_borrado, clics_mouse)
            VALUES (:id_usr, :nom, :wpm, :err, :clics)
        """), {
            "id_usr": bio.id_usuario,
            "nom": bio.nombre_usuario,
            "wpm": bio.wpm,
            "err": bio.errores_borrado,
            "clics": bio.clics_mouse
        })
        db.commit()
        return {"mensaje": "Perfil biométrico registrado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# 2. Endpoint para LISTAR las métricas
@router.get("/biometria")
def obtener_biometrias(db: Session = Depends(get_db)):
    resultados = db.execute(text("SELECT * FROM biometria_comportamental ORDER BY fecha_registro DESC")).fetchall()
    return [dict(r._mapping) for r in resultados]
# ==========================================
# MÓDULO DE CUMPLIMIENTO ASFI (AUDITORÍA)   
# ==========================================

# 1. CREAR Y SELLAR UN NUEVO REPORTE (POST)
@router.post("/reportes/asfi_forense")
def generar_y_sellar_reporte(
    fecha_desde: str = None, 
    fecha_hasta: str = None, 
    nivel_severidad: str = "TODOS",
    tipo_reporte: str = "SISTEMAS", # <-- NUEVO PARÁMETRO DUAL
    db: Session = Depends(get_db), 
    x_user: str = Header(default="Sistema")
):
    try:
        eventos = []
        periodo = ""

        # =========================================================
        # RAMA 1: REPORTE DE CIBERSEGURIDAD E INCIDENTES
        # =========================================================
        if tipo_reporte == 'SISTEMAS':
            # 1. SEÑUELOS
            query_senuelos = db.execute(text("""
                SELECT 'INTRUSIÓN (HONEYTOKEN)' as tipo_evento, fecha_hora_acceso as fecha, 
                       'SES-' || id_sesion as origen, tipo_ataque as detalle, 'CRÍTICO' as severidad
                FROM interacciones_senuelos
            """)).fetchall()
            
            # 2. BIOMETRÍA
            query_biometria = db.execute(text("""
                SELECT 'ANOMALÍA BIOMÉTRICA' as tipo_evento, fecha_registro as fecha, 
                       nombre_usuario as origen, 'Varianza alta detectada' as detalle, 'ALTO' as severidad
                FROM biometria_comportamental
                WHERE errores_borrado > 10
            """)).fetchall()

            # 3. CONTROL DE RED 
            query_nac = db.execute(text("""
                SELECT 'CONTROL DE RED (NAC)' as tipo_evento, fecha_deteccion as fecha, 
                       'MAC: ' || mac_address || ' / IP: ' || ip_address as origen, 
                       'Conexión bloqueada o inactiva' as detalle, 'MEDIO' as severidad
                FROM dispositivos_red
                WHERE estado_acceso IN ('BLOQUEADO', 'RETIRADO')
            """)).fetchall()

            # 4. BITÁCORA IAM 
            query_iam = db.execute(text("""
                SELECT 'ALERTA IAM (ACCESO)' as tipo_evento, fecha_hora as fecha, 
                       'Usuario: ' || usuario_nickname as origen, accion || ' - ' || detalle as detalle, 'ALTO' as severidad
                FROM bitacora_auditoria
                WHERE accion ILIKE '%fallido%'
            """)).fetchall()

            # 5. ALERTAS DE INTELIGENCIA ARTIFICIAL 
            query_alertas = db.execute(text("""
                SELECT 'DETECCIÓN DE ANOMALÍA' as tipo_evento, fecha_hora as fecha, 
                       usuario_nickname as origen, detalle as detalle, 'CRÍTICO' as severidad
                FROM bitacora_auditoria
                WHERE accion = 'ANOMALIA_DETECTADA' OR accion = 'ALERTA_DETECTADA'
            """)).fetchall()

            # CONSOLIDAR TODA LA EVIDENCIA
            eventos = [dict(row._mapping) for row in query_senuelos] + \
                      [dict(row._mapping) for row in query_biometria] + \
                      [dict(row._mapping) for row in query_nac] + \
                      [dict(row._mapping) for row in query_iam] + \
                      [dict(row._mapping) for row in query_alertas]
                
            # FILTROS DE FECHAS
            if fecha_desde: eventos = [e for e in eventos if str(e['fecha'])[:10] >= fecha_desde]
            if fecha_hasta: eventos = [e for e in eventos if str(e['fecha'])[:10] <= fecha_hasta]
            
            # FILTRO DE SEVERIDAD
            if nivel_severidad == "CRITICOS":
                eventos = [e for e in eventos if e['severidad'] == 'CRÍTICO']
            elif nivel_severidad == "ALTOS_CRITICOS":
                eventos = [e for e in eventos if e['severidad'] in ['ALTO', 'CRÍTICO']]

            periodo = f"Desde {fecha_desde or 'Inicio'} hasta {fecha_hasta or 'Hoy'} | Nivel: {nivel_severidad}"

        # =========================================================
        # RAMA 2: REPORTE FINANCIERO (DESEMBOLSOS DE CRÉDITOS)
        # =========================================================
        elif tipo_reporte == 'CREDITICIO':
            query_creditos = db.execute(text("""
                SELECT 
                    s.folio_credito, 
                    c.nombres || ' ' || c.apellidos as nombre_socio_str,
                    s.monto_solicitado,
                    COALESCE(s.fecha_actualizacion, s.fecha_creacion) as fecha
                FROM solicitudes_credito s
                LEFT JOIN socios c ON s.id_socio = c.id_socio
                WHERE s.estado_proceso IN ('ACTIVO_VIGENTE', 'APROBADO_DESEMBOLSADO')
            """)).fetchall()

            eventos = [dict(row._mapping) for row in query_creditos]

            # FILTROS DE FECHAS (Solo aplican fechas para este reporte)
            if fecha_desde: eventos = [e for e in eventos if str(e['fecha'])[:10] >= fecha_desde]
            if fecha_hasta: eventos = [e for e in eventos if str(e['fecha'])[:10] <= fecha_hasta]
            
            periodo = f"Desde {fecha_desde or 'Inicio'} hasta {fecha_hasta or 'Hoy'} | Tipo: Financiero Regulado"

        # =========================================================
        # PROCESO COMÚN DE SELLADO CRIPTOGRÁFICO
        # =========================================================
        if len(eventos) == 0:
            raise HTTPException(status_code=404, detail="No se encontraron registros que coincidan con los filtros seleccionados.")
            
        eventos.sort(key=lambda x: str(x['fecha']), reverse=True)

        import json
        import hashlib
        from sqlalchemy.exc import IntegrityError
        
        # Generar Hash inmutable
        payload_str = json.dumps(eventos, default=str, sort_keys=True)
        firma_hash = hashlib.sha256(payload_str.encode('utf-8')).hexdigest()
        
        fecha_actual = datetime.now()
        folio_unico = f"ASFI-{fecha_actual.strftime('%Y%m%d')}-{firma_hash[:4].upper()}"

        # GUARDAR EN EL REPOSITORIO (Nace como borrador Pendiente)
        db.execute(text("""
            INSERT INTO certificados_asfi (folio, oficial_solicitante, firma_hash, periodo_evaluado, evidencia_raw, estado)
            VALUES (:fol, :oficial, :hash, :periodo, :evidencia, 'Pendiente')
        """), {
            "fol": folio_unico,
            "oficial": x_user,
            "hash": firma_hash,
            "periodo": periodo,
            "evidencia": json.dumps(eventos, default=str) 
        })
        db.commit()
        
        # RASTRO DE AUDITORÍA
        registrar_bitacora(db, x_user, "Auditoría Legal", "CREAR_BORRADOR_ASFI", f"El usuario generó el borrador {folio_unico} ({tipo_reporte}) y solicitó aprobación gerencial.")

        return {"mensaje": "Borrador generado exitosamente", "folio": folio_unico, "hash": firma_hash}

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Ya existe un reporte exacto con esta misma evidencia. Revise el Repositorio de Auditorías.")
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al procesar auditoría: {str(e)}")
# =======================================================
# NUEVO ENDPOINT: APROBACIÓN GERENCIAL DEL REPORTE
# =======================================================
@router.put("/reportes/asfi_forense/aprobar/{folio}")
def aprobar_certificado(folio: str, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("UPDATE certificados_asfi SET estado = 'Íntegro' WHERE folio = :fol AND estado = 'Pendiente'"), {"fol": folio})
        db.commit()
        registrar_bitacora(db, x_user, "Auditoría Legal", "APROBAR_REPORTE", f"Gerencia aprobó y selló definitivamente el reporte ASFI con folio {folio}.")
        return {"mensaje": f"Reporte {folio} aprobado con éxito."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# 2. OBTENER LÍMITES DE FECHAS (GET)
@router.get("/reportes/asfi_forense/rango")
def obtener_rango_fechas(db: Session = Depends(get_db)):
    try:
        query = db.execute(text("""
            SELECT 
                LEAST(
                    (SELECT MIN(fecha_hora_acceso) FROM interacciones_senuelos),
                    (SELECT MIN(fecha_registro) FROM biometria_comportamental WHERE errores_borrado > 10)
                ) as min_fecha,
                GREATEST(
                    (SELECT MAX(fecha_hora_acceso) FROM interacciones_senuelos),
                    (SELECT MAX(fecha_registro) FROM biometria_comportamental WHERE errores_borrado > 10)
                ) as max_fecha
        """)).fetchone()
        return {
            "min": str(query.min_fecha)[:10] if query and query.min_fecha else None, 
            "max": str(query.max_fecha)[:10] if query and query.max_fecha else None
        }
    except Exception: return {"min": None, "max": None}

# 3. LISTAR EL HISTORIAL EN LA TABLA (GET)
@router.get("/reportes/asfi_forense")
def listar_certificados(db: Session = Depends(get_db)):
    try:
        resultados = db.execute(text("""
            SELECT id_certificado, folio, oficial_solicitante, fecha_emision, 
                   firma_hash, estado, periodo_evaluado
            FROM certificados_asfi
            ORDER BY fecha_emision DESC
        """)).fetchall()
        return [dict(r._mapping) for r in resultados]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 4. VALIDAR / OBTENER UN REPORTE (GET)
@router.get("/reportes/asfi_forense/validar/{hash_o_folio}")
def validar_certificado(hash_o_folio: str, db: Session = Depends(get_db)):
    try:
        resultado = db.execute(text("""
            SELECT folio, oficial_solicitante, fecha_emision, firma_hash, estado, periodo_evaluado, evidencia_raw
            FROM certificados_asfi
            WHERE firma_hash = :param OR folio = :param
        """), {"param": hash_o_folio}).fetchone()

        if not resultado: return {"valido": False, "mensaje": "Documento no encontrado en los registros de la institución."}
        cert = dict(resultado._mapping)
        if cert['estado'] != 'Íntegro': return {"valido": False, "mensaje": "El documento existe pero ha sido ANULADO por el administrador.", "datos": cert}
        return {"valido": True, "mensaje": "El sello de seguridad es auténtico y el documento es válido.", "datos": cert}
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

# 5. REVOCAR REPORTE (PUT)
@router.put("/reportes/asfi_forense/revocar/{folio}")
def revocar_certificado(folio: str, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("UPDATE certificados_asfi SET estado = 'Revocado' WHERE folio = :fol"), {"fol": folio})
        db.commit()
        registrar_bitacora(db, x_user, "Auditoría Legal", "REVOCAR_REPORTE", f"Se anuló el reporte de auditoría folio {folio}.")
        return {"mensaje": f"Reporte {folio} anulado con éxito."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    # =========================================================================
# MÓDULO SOC: GESTIÓN DE CASOS DE SEGURIDAD (TICKETING)
# =========================================================================
from pydantic import BaseModel

class CasoUpdate(BaseModel):
    estado: str
    observaciones: str

@router.get("/casos_seguridad")
def obtener_casos(db: Session = Depends(get_db)):
    query = text("SELECT * FROM casos_seguridad ORDER BY fecha_creacion DESC")
    resultados = db.execute(query).mappings().all()
    return [dict(r) for r in resultados]

@router.put("/casos_seguridad/{id_caso}")
def actualizar_caso(id_caso: int, caso: CasoUpdate, db: Session = Depends(get_db)):
    try:
        query = text("""
            UPDATE casos_seguridad 
            SET estado = :est, observaciones_analista = :obs, fecha_cierre = CURRENT_TIMESTAMP
            WHERE id_caso = :id
        """)
        db.execute(query, {"est": caso.estado, "obs": caso.observaciones, "id": id_caso})
        db.commit()
        return {"mensaje": "Caso SOC actualizado correctamente"}
    except Exception as e:
        db.rollback()
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=str(e))
    # =========================================================================
# MÓDULO 3: GESTIÓN DE SOCIOS, KYC Y APERTURA DE CUENTAS
# =========================================================================
from pydantic import BaseModel
from datetime import date
import random

class SocioCreate(BaseModel):
    ci: str
    expedicion: str
    nombres: str
    apellidos: str
    fecha_nacimiento: date
    estado_civil: str
    profesion: str
    ingreso_mensual: float
    direccion: str
    telefono: str
    id_operario: int

class EstadoSocioUpdate(BaseModel):
    estado: str

@router.get("/socios")
def obtener_socios(db: Session = Depends(get_db)):
    query = text("SELECT * FROM socios ORDER BY fecha_registro DESC")
    resultados = db.execute(query).mappings().all()
    return [dict(r) for r in resultados]

@router.post("/socios")
def registrar_socio(socio: SocioCreate, db: Session = Depends(get_db)):
    try:
        # 1. VERIFICACIÓN EN LA LISTA NEGRA (UIF/ASFI)
        query_lista_negra = text("SELECT * FROM lista_negra_asfi WHERE ci_sospechoso = :ci")
        sospechoso = db.execute(query_lista_negra, {"ci": socio.ci}).mappings().fetchone()

        estado_legal = 'LIMPIO'
        
        if sospechoso:
            estado_legal = 'BLOQUEADO_LISTA_NEGRA'
            
            # --- AUTO-TICKETING AL SOC POR INTENTO DE FRAUDE ---
            alerta_fraude = f"Intento de registro de cliente en Lista Negra. CI: {socio.ci} - Motivo: {sospechoso['motivo_bloqueo']}"
            db.execute(text("""
                INSERT INTO casos_seguridad (usuario_nickname, modulo_origen, descripcion_alerta, estado)
                VALUES ('Sistema Automático', 'Módulo KYC (Apertura Cuentas)', :desc, 'ABIERTO')
            """), {"desc": alerta_fraude})
            db.commit()
            
            # Detenemos el proceso y mandamos el error 403 al Frontend
            from fastapi import HTTPException
            raise HTTPException(
                status_code=403, 
                detail=sospechoso['motivo_bloqueo']
            )

        # 2. INSERCIÓN DEL SOCIO SI ESTÁ LIMPIO
        query_insert = text("""
            INSERT INTO socios (
                ci, expedicion, nombres, apellidos, fecha_nacimiento, 
                estado_civil, profesion, ingreso_mensual, direccion, 
                telefono, estado_legal, id_operario_registro
            ) VALUES (
                :ci, :exp, :nom, :ape, :fec, 
                :est_civ, :prof, :ing, :dir, 
                :tel, :est_leg, :id_op
            ) RETURNING id_socio
        """)
        
        resultado_insert = db.execute(query_insert, {
            "ci": socio.ci, "exp": socio.expedicion, "nom": socio.nombres, "ape": socio.apellidos,
            "fec": socio.fecha_nacimiento, "est_civ": socio.estado_civil, "prof": socio.profesion,
            "ing": socio.ingreso_mensual, "dir": socio.direccion, "tel": socio.telefono,
            "est_leg": estado_legal, "id_op": socio.id_operario
        })
        
        nuevo_id_socio = resultado_insert.scalar()

        # 3. APERTURA AUTOMÁTICA DE CUENTA DE AHORROS
        numero_cuenta_generado = f"CA-{random.randint(10000000, 99999999)}-2026"
        
        db.execute(text("""
            INSERT INTO cuentas_ahorro (numero_cuenta, id_socio) 
            VALUES (:num, :id_socio)
        """), {"num": numero_cuenta_generado, "id_socio": nuevo_id_socio})
        
        db.commit()
        return {"mensaje": "Socio registrado y cuenta creada", "numero_cuenta": numero_cuenta_generado}

    except HTTPException:
        raise # Dejamos pasar el error 403 de la lista negra
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error en base de datos: {str(e)}")

@router.put("/socios/{id_socio}/estado")
def actualizar_estado_socio(id_socio: int, payload: EstadoSocioUpdate, db: Session = Depends(get_db)):
    try:
        db.execute(text("UPDATE socios SET estado_legal = :est WHERE id_socio = :id"), 
                   {"est": payload.estado, "id": id_socio})
        db.commit()
        return {"mensaje": "Estado actualizado correctamente"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    # =========================================================================
# MÓDULO 4: ORIGINACIÓN DE CRÉDITOS Y ANÁLISIS DE RIESGO FINANCIERO
# =========================================================================
from pydantic import BaseModel
import random

class SolicitudCreditoCreate(BaseModel):
    id_socio: int
    monto_solicitado: float
    plazo_meses: int
    motivo_prestamo: str
    id_operario: int

@router.get("/solicitudes")
def obtener_solicitudes(db: Session = Depends(get_db)):
    # Hacemos un JOIN con la tabla socios para llevarle al Front el nombre real del cliente
    query = text("""
        SELECT sc.*, s.nombres || ' ' || s.apellidos AS nombre_socio_str, s.ci
        FROM solicitudes_credito sc
        JOIN socios s ON sc.id_socio = s.id_socio
        ORDER BY sc.fecha_creacion DESC
    """)
    resultados = db.execute(query).mappings().all()
    return [dict(r) for r in resultados]

@router.post("/solicitudes")
def crear_solicitud(solicitud: SolicitudCreditoCreate, db: Session = Depends(get_db)):
    try:
        # 1. Obtener los datos del socio para saber cuánto gana
        query_socio = text("SELECT ingreso_mensual, nombres, apellidos FROM socios WHERE id_socio = :id")
        socio = db.execute(query_socio, {"id": solicitud.id_socio}).mappings().fetchone()
        
        if not socio:
            raise HTTPException(status_code=404, detail="Socio no encontrado")
            
        ingreso = float(socio['ingreso_mensual'])
        
        # 2. EL NÚCLEO DE LA DEFENSA: La Regla del 40%
        cuota_estimada = solicitud.monto_solicitado / solicitud.plazo_meses
        limite_endeudamiento = ingreso * 0.40 # Solo puede destinar el 40% de su sueldo a deudas
        
        estado_credito = 'PENDIENTE'
        es_riesgo = False
        mensaje_alerta = ""
        
        # Si la cuota supera su límite, el motor automático detiene la aprobación
        if cuota_estimada > limite_endeudamiento:
            estado_credito = 'RIESGO_FINANCIERO'
            es_riesgo = True
            mensaje_alerta = f"Capacidad de pago excedida. La cuota ({cuota_estimada:.2f} Bs) supera el límite del 40% de su ingreso ({limite_endeudamiento:.2f} Bs permitidos)."

        # 3. Generar un Folio Único para el trámite
        folio = f"CRED-2026-{random.randint(1000,9999)}-{solicitud.id_socio}"

        # 4. Guardar la solicitud en la Base de Datos
        query_insert = text("""
            INSERT INTO solicitudes_credito (
                folio_credito, id_socio, id_operario, monto_solicitado, 
                plazo_meses, motivo_prestamo, estado_proceso
            ) VALUES (
                :fol, :id_soc, :id_op, :monto, 
                :plazo, :motivo, :estado
            ) RETURNING id_solicitud
        """)
        
        db.execute(query_insert, {
            "fol": folio, "id_soc": solicitud.id_socio, "id_op": solicitud.id_operario,
            "monto": solicitud.monto_solicitado, "plazo": solicitud.plazo_meses,
            "motivo": solicitud.motivo_prestamo, "estado": estado_credito
        })
        
        # 5. Si es de alto riesgo, generamos el Ticket Automático en el SOC
        if es_riesgo:
            alerta_soc = f"Riesgo Crediticio en {folio} para {socio['nombres']} {socio['apellidos']}. {mensaje_alerta}"
            db.execute(text("""
                INSERT INTO casos_seguridad (usuario_nickname, modulo_origen, descripcion_alerta, estado)
                VALUES ('Motor Crediticio (IA Básica)', 'Originación de Créditos', :desc, 'ABIERTO')
            """), {"desc": alerta_soc})
            
            db.commit()
            
            # Respondemos con el código 406 para que el Frontend detone la alerta amarilla de riesgo
            from fastapi import HTTPException
            raise HTTPException(status_code=406, detail=mensaje_alerta)

        db.commit()
        return {"mensaje": "Solicitud creada con éxito", "folio": folio}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# =========================================================================
# MÓDULO 5: APROBACIÓN GERENCIAL Y BIOMETRÍA DE TECLADO
# =========================================================================

class AprobacionBiometrica(BaseModel):
    id_gerente: int
    tiempo_tecleo_ms: int

@router.put("/solicitudes/{id_solicitud}/aprobar")
def aprobar_desembolso(id_solicitud: int, payload: AprobacionBiometrica, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # 1. DOBLE VALIDACIÓN DE SEGURIDAD (Capa Backend)
        if payload.tiempo_tecleo_ms < 1000:
            registrar_bitacora(db, x_user, "Autorización de Bóveda", "BLOQUEO_SEGURIDAD", f"Intento de firma robótica o macro detectada al aprobar solicitud {id_solicitud}.")
            raise HTTPException(
                status_code=403, 
                detail="ALERTA: Se ha detectado velocidad de tecleo no humana en la firma de autorización. Sesión bloqueada."
            )

        # 2. El tecleo es humano y válido. Procedemos a aprobar el crédito.
        query_update = text("""
            UPDATE solicitudes_credito 
            SET estado_proceso = 'APROBADO_DESEMBOLSADO', 
                fecha_actualizacion = CURRENT_TIMESTAMP 
            WHERE id_solicitud = :id
            RETURNING folio_credito
        """)
        
        resultado = db.execute(query_update, {"id": id_solicitud}).fetchone()
        db.commit()

        # RASTRO DE AUDITORÍA
        folio = resultado[0] if resultado else str(id_solicitud)
        registrar_bitacora(db, x_user, "Autorización de Bóveda", "DESEMBOLSAR", f"El gerente autorizó la liberación de fondos para el folio {folio} mediante firma biométrica.")

        return {
            "mensaje": "Firma biométrica validada correctamente. Fondos liberados.", 
            "tiempo_ms": payload.tiempo_tecleo_ms
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
        # =========================================================================
# MÓDULO 4: ORIGINACIÓN DE CRÉDITOS Y ANÁLISIS DE RIESGO FINANCIERO
# =========================================================================
from pydantic import BaseModel
import random

class SolicitudCreditoCreate(BaseModel):
    id_socio: int
    monto_solicitado: float
    plazo_meses: int
    motivo_prestamo: str
    id_operario: int
    tipo_credito: str
    tasa_interes_anual: float
    tipo_garantía: str
    garante_nombre: str
    garante_ci: str

@router.get("/solicitudes")
def obtener_solicitudes(db: Session = Depends(get_db)):
    query = text("""
        SELECT sc.*, s.nombres || ' ' || s.apellidos AS nombre_socio_str, s.ci
        FROM solicitudes_credito sc
        JOIN socios s ON sc.id_socio = s.id_socio
        ORDER BY sc.fecha_creacion DESC
    """)
    resultados = db.execute(query).mappings().all()
    return [dict(r) for r in resultados]

@router.post("/solicitudes")
def crear_solicitud(solicitud: SolicitudCreditoCreate, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        query_socio = text("SELECT ingreso_mensual, nombres, apellidos FROM socios WHERE id_socio = :id")
        socio = db.execute(query_socio, {"id": solicitud.id_socio}).mappings().fetchone()
        
        if not socio:
            raise HTTPException(status_code=404, detail="Socio no encontrado")
            
        ingreso = float(socio['ingreso_mensual'])
        
        # CÁLCULO FINANCIERO REAL
        monto = solicitud.monto_solicitado
        tasa_mensual = (solicitud.tasa_interes_anual / 100) / 12
        plazo = solicitud.plazo_meses
        
        if tasa_mensual > 0:
            cuota_estimada = (monto * tasa_mensual) / (1 - (1 + tasa_mensual)**(-plazo))
        else:
            cuota_estimada = monto / plazo

        limite_endeudamiento = ingreso * 0.40
        estado_credito = 'PENDIENTE'
        es_riesgo = False
        mensaje_alerta = ""
        
        if cuota_estimada > limite_endeudamiento:
            estado_credito = 'RIESGO_FINANCIERO'
            es_riesgo = True
            mensaje_alerta = f"Riesgo de Impago. La cuota calculada con intereses ({cuota_estimada:.2f} Bs) supera el 40% del sueldo neto ({limite_endeudamiento:.2f} Bs permitidos)."

        folio = f"CRED-2026-{random.randint(1000,9999)}-{solicitud.id_socio}"

        query_insert = text("""
            INSERT INTO solicitudes_credito (
                folio_credito, id_socio, id_operario, monto_solicitado, 
                plazo_meses, motivo_prestamo, estado_proceso,
                tipo_credito, tasa_interes_anual, tipo_garantía,
                garante_nombre, garante_ci
            ) VALUES (
                :fol, :id_soc, :id_op, :monto, 
                :plazo, :motivo, :estado,
                :tipo_c, :tasa, :tipo_g,
                :gar_nom, :gar_ci
            )
        """)
        
        db.execute(query_insert, {
            "fol": folio, "id_soc": solicitud.id_socio, "id_op": solicitud.id_operario,
            "monto": monto, "plazo": plazo, "motivo": solicitud.motivo_prestamo, "estado": estado_credito,
            "tipo_c": solicitud.tipo_credito, "tasa": solicitud.tasa_interes_anual, "tipo_g": solicitud.tipo_garantía,
            "gar_nom": solicitud.garante_nombre, "gar_ci": solicitud.garante_ci
        })
        
        if es_riesgo:
            alerta_soc = f"Control Financiero: Riesgo crediticio detectado en {folio}. {mensaje_alerta}"
            db.execute(text("""
                INSERT INTO casos_seguridad (usuario_nickname, modulo_origen, descripcion_alerta, estado)
                VALUES ('Motor de Riesgo Automatizado', 'Originación de Créditos', :desc, 'ABIERTO')
            """), {"desc": alerta_soc})
            
            # RASTRO DE AUDITORÍA (RIESGO)
            registrar_bitacora(db, x_user, "Originación de Créditos", "RECHAZADO_RIESGO", f"Crédito retenido automáticamente para {socio['nombres']} {socio['apellidos']} por superar límite de endeudamiento.")
            db.commit()
            
            from fastapi import HTTPException
            raise HTTPException(status_code=406, detail=mensaje_alerta)

        # RASTRO DE AUDITORÍA (EXITOSO)
        registrar_bitacora(db, x_user, "Originación de Créditos", "CREAR_SOLICITUD", f"Se generó el folio de crédito {folio} por {monto} Bs para {socio['nombres']} {socio['apellidos']}.")
        
        db.commit()
        return {"mensaje": "Solicitud guardada", "folio": folio}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    # =========================================================================
# MÓDULO 6: CENTRO DE OPERACIONES DE SEGURIDAD (SOC) Y TICKETING
# =========================================================================
from pydantic import BaseModel

class TomarCasoBase(BaseModel):
    id_analista: int

class CerrarCasoBase(BaseModel):
    tipo_cierre: str
    nota_forense: str

@router.get("/casos_soc")
def obtener_casos_soc(db: Session = Depends(get_db)):
    # Hacemos un JOIN para traer el nombre real del analista asignado
    query = text("""
        SELECT c.*, 
               u.nombres || ' ' || u.apellidos AS analista_asignado
        FROM casos_seguridad c
        LEFT JOIN usuarios u ON c.id_analista = u.id_usuario
        ORDER BY 
            CASE c.estado 
                WHEN 'ABIERTO' THEN 1 
                WHEN 'EN_PROCESO' THEN 2 
                WHEN 'CERRADO_RESUELTO' THEN 3 
                ELSE 4 
            END,
            c.fecha_alerta DESC
    """)
    resultados = db.execute(query).mappings().all()
    return [dict(r) for r in resultados]

@router.put("/casos_soc/{id_caso}/tomar")
def tomar_caso_soc(id_caso: int, payload: TomarCasoBase, db: Session = Depends(get_db)):
    try:
        # El claim (asignación) bloquea el caso para que nadie más lo tome
        query = text("""
            UPDATE casos_seguridad 
            SET estado = 'EN_PROCESO', id_analista = :id_analista 
            WHERE id_caso = :id_caso AND estado = 'ABIERTO'
            RETURNING id_caso
        """)
        resultado = db.execute(query, {"id_analista": payload.id_analista, "id_caso": id_caso}).fetchone()
        
        if not resultado:
            raise HTTPException(status_code=400, detail="El caso ya fue tomado por otro analista o no existe.")
            
        db.commit()
        return {"mensaje": "Caso asignado exitosamente"}
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/casos_soc/{id_caso}/cerrar")
def cerrar_caso_soc(id_caso: int, payload: CerrarCasoBase, db: Session = Depends(get_db)):
    try:
        # 1. Recuperar los datos del incidente antes de cerrarlo para saber a quién castigar
        query_caso = text("SELECT modulo_origen, descripcion_alerta FROM casos_seguridad WHERE id_caso = :id")
        caso_actual = db.execute(query_caso, {"id": id_caso}).mappings().fetchone()

        if not caso_actual:
            raise HTTPException(status_code=404, detail="El caso no existe.")

        # 2. Cierre y sellado forense inmutable
        query_cierre = text("""
            UPDATE casos_seguridad 
            SET estado = 'CERRADO_RESUELTO', 
                tipo_cierre = :tipo_cierre, 
                nota_forense = :nota_forense,
                fecha_cierre = CURRENT_TIMESTAMP
            WHERE id_caso = :id_caso AND estado = 'EN_PROCESO'
            RETURNING id_caso
        """)
        db.execute(query_cierre, {
            "tipo_cierre": payload.tipo_cierre, 
            "nota_forense": payload.nota_forense, 
            "id_caso": id_caso
        })

        mensaje_accion = "La bitácora ha sido sellada y archivada permanentemente."

        # =========================================================================
        # 🔥 EL "KILL SWITCH" (MITIGACIÓN ACTIVA AUTOMÁTICA) 🔥
        # =========================================================================
        if payload.tipo_cierre == 'FRAUDE_CONFIRMADO':
            modulo = caso_actual['modulo_origen']
            descripcion = caso_actual['descripcion_alerta']

            if modulo == 'Originación de Créditos':
                # Castigo: Rechazamos automáticamente todos los créditos que estén retenidos por riesgo
                db.execute(text("UPDATE solicitudes_credito SET estado_proceso = 'RECHAZADO_POR_FRAUDE' WHERE estado_proceso = 'RIESGO_FINANCIERO'"))
                mensaje_accion = "Fraude confirmado. Kill Switch ejecutado: Solicitud de crédito sospechosa RECHAZADA y anulada de la base de datos."
            
            elif modulo == 'Autorización de Bóveda':
                # Castigo: Si se detecta macro/robot en bóveda, asumimos secuestro de sesión del Gerente y lo bloqueamos
                db.execute(text("UPDATE usuarios SET estado = 'INACTIVO' WHERE id_rol = 13"))
                mensaje_accion = "Fraude confirmado. Kill Switch ejecutado: Cuenta Gerencial comprometida CONGELADA temporalmente."
            
            elif modulo == 'Registro de Clientes':
                # Castigo: Mandamos al cliente a la lista negra real
                db.execute(text("UPDATE socios SET estado_legal = 'LISTA_NEGRA_UIF' WHERE estado_legal = 'LIMPIO'"))
                mensaje_accion = "Fraude confirmado. Kill Switch ejecutado: CI bloqueado y añadido a la base de datos de infractores."
                # =========================================================================
        # 🔥 EL "KILL SWITCH" (MITIGACIÓN ACTIVA AUTOMÁTICA) 🔥
        # =========================================================================
        if payload.tipo_cierre == 'FRAUDE_CONFIRMADO':
            modulo = caso_actual['modulo_origen']
            descripcion = caso_actual['descripcion_alerta']

            if modulo == 'Originación de Créditos':
                db.execute(text("UPDATE solicitudes_credito SET estado_proceso = 'RECHAZADO_POR_FRAUDE' WHERE estado_proceso = 'RIESGO_FINANCIERO'"))
                mensaje_accion = "Fraude confirmado. Kill Switch ejecutado: Solicitud de crédito sospechosa RECHAZADA y anulada de la base de datos."
            
            elif modulo == 'Autorización de Bóveda':
                db.execute(text("UPDATE usuarios SET estado = 'INACTIVO' WHERE id_rol = 13"))
                mensaje_accion = "Fraude confirmado. Kill Switch ejecutado: Cuenta Gerencial comprometida CONGELADA temporalmente."
            
            elif modulo == 'Registro de Clientes':
                db.execute(text("UPDATE socios SET estado_legal = 'LISTA_NEGRA_UIF' WHERE estado_legal = 'LIMPIO'"))
                mensaje_accion = "Fraude confirmado. Kill Switch ejecutado: CI bloqueado y añadido a la base de datos de infractores."

            # AGREGAMOS ESTE NUEVO BLOQUE PARA LOS SEÑUELOS
            elif modulo == 'Señuelos (Honeytokens)':
                # Atrapamos al nickname exacto que disparó la trampa y le apagamos la cuenta
                atacante = caso_actual['usuario_nickname']
                db.execute(text("UPDATE usuarios SET estado_cuenta = 'INACTIVO' WHERE nickname = :nick"), {"nick": atacante})
                mensaje_accion = f"Intrusión confirmada. Kill Switch ejecutado: La cuenta corporativa de '{atacante}' ha sido INHABILITADA fulminantemente."

        db.commit()
        
        # Devolvemos el mensaje dinámico para que el frontend lo muestre
        return {"mensaje": mensaje_accion}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    # =========================================================================
# ENDPOINT PARA LLENAR EL DESPLEGABLE DE SOCIOS (CLIENTES)
# =========================================================================
@router.get("/socios")
def obtener_socios_para_creditos(db: Session = Depends(get_db)):
    try:
        # Traemos solo los datos necesarios para llenar el select (dropdown)
        query = text("""
            SELECT id_socio, nombres, apellidos, ci, estado_legal 
            FROM socios 
            ORDER BY nombres ASC
        """)
        resultados = db.execute(query).mappings().all()
        return [dict(r) for r in resultados]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) 
    # =========================================================================
# GESTIÓN DE EXPEDIENTES DIGITALES (KYC) Y SELLADO CRIPTOGRÁFICO
# =========================================================================
class ExpedienteKYC(BaseModel):
    doc_ci_nombre: str
    doc_ingresos_nombre: str
    # En un entorno de producción real, aquí viajarían los archivos binarios o Base64.
    # Para la arquitectura de la tesis, simularemos el payload y sellaremos la cadena.

@router.put("/socios/{id_socio}/kyc")
def subir_expediente_kyc(id_socio: int, payload: ExpedienteKYC, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # 1. Verificamos que el socio exista
        query_socio = text("SELECT ci, nombres, apellidos FROM socios WHERE id_socio = :id")
        socio = db.execute(query_socio, {"id": id_socio}).mappings().fetchone()
        
        if not socio:
            raise HTTPException(status_code=404, detail="Cliente no encontrado")

        # 2. Generación del Sello Criptográfico SHA-256
        timestamp_actual = datetime.now().isoformat()
        
        cadena_ci = f"{socio['ci']}-{payload.doc_ci_nombre}-{timestamp_actual}"
        hash_ci = hashlib.sha256(cadena_ci.encode('utf-8')).hexdigest()
        
        cadena_ingresos = f"{socio['ci']}-{payload.doc_ingresos_nombre}-{timestamp_actual}"
        hash_ingresos = hashlib.sha256(cadena_ingresos.encode('utf-8')).hexdigest()

        # 3. Guardamos el expediente
        query_update = text("""
            UPDATE socios 
            SET kyc_doc_ci = :doc_ci, 
                kyc_hash_ci = :hash_ci,
                kyc_doc_ingresos = :doc_ing, 
                kyc_hash_ingresos = :hash_ing,
                estado_kyc = 'COMPLETO_VALIDADO'
            WHERE id_socio = :id
            RETURNING id_socio
        """)
        
        db.execute(query_update, {
            "doc_ci": payload.doc_ci_nombre, "hash_ci": hash_ci,
            "doc_ing": payload.doc_ingresos_nombre, "hash_ing": hash_ingresos,
            "id": id_socio
        })
        
        # RASTRO DE AUDITORÍA
        registrar_bitacora(db, x_user, "Registro de Clientes", "SELLAR_EXPEDIENTE", f"Se aplicó firma de seguridad SHA-256 a la documentación del cliente {socio['nombres']} {socio['apellidos']} (CI: {socio['ci']}).")

        db.commit()
        return {
            "mensaje": "Expediente KYC sellado criptográficamente",
            "sellos": {
                "ci_hash": hash_ci,
                "ingresos_hash": hash_ingresos
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# =========================================================================
# MÓDULO DE CRÉDITOS CORPORATIVOS Y GARANTÍAS (MEGA-FLUJO)
# =========================================================================

# 1. ESQUEMAS DE ENTRADA (Pydantic)
class GarantiaRequest(BaseModel):
    id_solicitud: int
    id_perito: int
    tipo_bien: str
    descripcion_legal: str
    valor_tasado_oficial: float

class ComiteRequest(BaseModel):
    id_solicitud: int
    id_gerente: int
    decision: str
    justificacion_tecnica: str
    nivel_riesgo_asignado: str

# 2. REGISTRO DE GARANTÍA (El Perito)
@router.post("/creditos/garantias")
def registrar_garantia(req: GarantiaRequest, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # Insertamos la garantía física
        db.execute(text("""
            INSERT INTO garantias_reales (id_solicitud, id_perito, tipo_bien, descripcion_legal, valor_tasado_oficial)
            VALUES (:sol, :per, :tipo, :desc, :val)
        """), {
            "sol": req.id_solicitud, "per": req.id_perito, "tipo": req.tipo_bien, 
            "desc": req.descripcion_legal, "val": req.valor_tasado_oficial
        })
        
        # Actualizamos el estado de la solicitud para que pase al Comité
        db.execute(text("""
            UPDATE solicitudes_credito 
            SET estado_proceso = 'EVALUACION_COMITE' 
            WHERE id_solicitud = :sol
        """), {"sol": req.id_solicitud})
        
        db.commit()
        registrar_bitacora(db, x_user, "Avalúos y Garantías", "GARANTIA_REGISTRADA", f"Se registró garantía ({req.tipo_bien}) por {req.valor_tasado_oficial} Bs para la solicitud #{req.id_solicitud}.")
        return {"mensaje": "Garantía registrada. La solicitud pasó a evaluación del Comité."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# 3. DICTAMEN DEL COMITÉ DE RIESGOS (El Gerente/Boss)
@router.post("/creditos/comite")
def registrar_dictamen_comite(req: ComiteRequest, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        db.execute(text("""
            INSERT INTO dictamenes_comite (id_solicitud, id_gerente, decision, justificacion_tecnica, nivel_riesgo_asignado)
            VALUES (:sol, :ger, :dec, :just, :riesgo)
        """), {
            "sol": req.id_solicitud, "ger": req.id_gerente, "dec": req.decision,
            "just": req.justificacion_tecnica, "riesgo": req.nivel_riesgo_asignado
        })
        
        nuevo_estado = 'APROBADO_DESEMBOLSO' if req.decision == 'APROBADO' else 'RECHAZADO_COMITE'
        
        db.execute(text("""
            UPDATE solicitudes_credito 
            SET estado_proceso = :est 
            WHERE id_solicitud = :sol
        """), {"est": nuevo_estado, "sol": req.id_solicitud})
        
        db.commit()
        registrar_bitacora(db, x_user, "Comité de Riesgos", f"DICTAMEN_{req.decision}", f"El comité evaluó la solicitud #{req.id_solicitud} con riesgo {req.nivel_riesgo_asignado}.")
        return {"mensaje": f"Dictamen registrado. Estado de solicitud: {nuevo_estado}"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# 4. DESEMBOLSO Y GENERADOR MATEMÁTICO DEL PLAN DE PAGOS (La Bóveda)
@router.post("/creditos/desembolsar/{id_solicitud}")
def desembolsar_credito(id_solicitud: int, db: Session = Depends(get_db), x_user: str = Header(default="Sistema")):
    try:
        # Obtenemos los datos duros del crédito para calcular
        credito = db.execute(text("SELECT monto_solicitado, plazo_meses, tasa_interes_anual FROM solicitudes_credito WHERE id_solicitud = :sol AND estado_proceso = 'APROBADO_DESEMBOLSO'"), {"sol": id_solicitud}).fetchone()
        
        if not credito:
            raise HTTPException(status_code=400, detail="La solicitud no está lista para desembolso o no existe.")

        capital = float(credito.monto_solicitado)
        meses = int(credito.plazo_meses)
        tasa_mensual = float(credito.tasa_interes_anual) / 100 / 12

        # Algoritmo de Amortización Francesa (Cuota Fija)
        if tasa_mensual > 0:
            cuota_fija = capital * (tasa_mensual * math.pow(1 + tasa_mensual, meses)) / (math.pow(1 + tasa_mensual, meses) - 1)
        else:
            cuota_fija = capital / meses

        saldo_restante = capital
        fecha_actual = date.today()

        # Generación de la tabla de cronograma
        for mes in range(1, meses + 1):
            interes_mes = saldo_restante * tasa_mensual
            capital_mes = cuota_fija - interes_mes
            saldo_restante -= capital_mes
            
            # Cálculo de la fecha de vencimiento (sumando un mes aprox)
            mes_vencimiento = (fecha_actual.month + mes - 1) % 12 + 1
            anio_vencimiento = fecha_actual.year + (fecha_actual.month + mes - 1) // 12
            fecha_vencimiento = date(anio_vencimiento, mes_vencimiento, fecha_actual.day if fecha_actual.day <= 28 else 28)

            db.execute(text("""
                INSERT INTO cronograma_pagos (id_solicitud, numero_cuota, fecha_vencimiento, capital_amortizado, interes_generado, cuota_total)
                VALUES (:sol, :num, :fec, :cap, :int, :tot)
            """), {
                "sol": id_solicitud, "num": mes, "fec": fecha_vencimiento,
                "cap": round(capital_mes, 2), "int": round(interes_mes, 2), "tot": round(cuota_fija, 2)
            })

        # Marcamos el crédito como activo
        db.execute(text("UPDATE solicitudes_credito SET estado_proceso = 'ACTIVO_VIGENTE' WHERE id_solicitud = :sol"), {"sol": id_solicitud})
        db.commit()
        
        registrar_bitacora(db, x_user, "Bóveda y Cartera", "DESEMBOLSO_REALIZADO", f"Se desembolsaron {capital} Bs y se generó el cronograma de {meses} cuotas para la solicitud #{id_solicitud}.")
        return {"mensaje": "Dinero desembolsado y Cronograma de Pagos generado exitosamente."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    

    # =========================================================================
# RUTAS DE AUDITORÍA Y SEGURIDAD (SOC)
# =========================================================================
class BitacoraManualRequest(BaseModel):
    id_usuario: int
    accion: str
    modulo: str
    detalle: str
    ip_origen: str = "127.0.0.1"

@router.post("/bitacora/registrar")
def registrar_evento_bitacora(req: BitacoraManualRequest, db: Session = Depends(get_db)):
    try:
        db.execute(text("""
            INSERT INTO bitacora_auditoria (id_usuario, accion, modulo, detalle, ip_origen)
            VALUES (:usr, :acc, :mod, :det, :ip)
        """), {
            "usr": req.id_usuario, 
            "acc": req.accion, 
            "mod": req.modulo, 
            "det": req.detalle, 
            "ip": req.ip_origen
        })
        db.commit()
        return {"mensaje": "Evento forense registrado exitosamente."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# =========================================================================
# RUTAS DE CASTIGO (KILL SWITCH DIRECTO)
# =========================================================================
@router.put("/socios/inhabilitar_por_folio/{folio}")
def inhabilitar_socio_por_folio(folio: str, db: Session = Depends(get_db)):
    try:
        print(f"--- ATENCIÓN: EJECUTANDO KILL SWITCH PARA EL FOLIO {folio} ---")
        
        # 1. Usamos IN por si el cliente tiene historial de múltiples créditos
        db.execute(text("""
            UPDATE socios 
            SET estado_legal = 'EN_LITIGIO'
            WHERE id_socio IN (
                SELECT id_socio FROM solicitudes_credito WHERE folio_credito = :folio
            )
        """), {"folio": folio})
        
        # 2. Matamos el crédito fraudulento
        db.execute(text("""
            UPDATE solicitudes_credito
            SET estado_proceso = 'RECHAZADO_COMITE'
            WHERE folio_credito = :folio
        """), {"folio": folio})
        
        db.commit()
        print("--- KILL SWITCH EJECUTADO CON ÉXITO ---")
        return {"mensaje": "El socio fue inhabilitado y el crédito destruido."}
    except Exception as e:
        db.rollback()
        print(f"--- ERROR FATAL EN KILL SWITCH: {str(e)} ---")
        raise HTTPException(status_code=500, detail=str(e))
    
    