from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.config.database import get_db

router = APIRouter(prefix="/api/analitica", tags=["Analitica SecOps"])

@router.get("/riesgos")
def obtener_analitica_riesgos(db: Session = Depends(get_db)):
    try:
        query_usuarios = text("SELECT id_usuario, nickname, id_rol, estado_cuenta FROM usuarios")
        usuarios = db.execute(query_usuarios).mappings().fetchall()
    except Exception as e:
        print(f"🔴 ERROR LEYENDO USUARIOS: {e}")
        return []
    
    resultado = []
    
    for u in usuarios:
        historial_unificado = []
        score_total = 0
        
        # 1. HISTORIAL NORMAL (Blindado)
        try:
            query_normal = text("""
                SELECT evento, score_impacto, fecha_hora 
                FROM historial_riesgos 
                WHERE id_usuario = :id_usu AND fecha_hora >= CURRENT_TIMESTAMP - INTERVAL '7 days'
            """)
            normales = db.execute(query_normal, {"id_usu": u['id_usuario']}).mappings().fetchall()
            
            for n in normales:
                historial_unificado.append({
                    "fecha": str(n['fecha_hora'])[:16], # Corta a "YYYY-MM-DD HH:MM"
                    "evento": n['evento'],
                    "impacto": n['score_impacto']
                })
                score_total += n['score_impacto']
        except Exception as e:
            db.rollback()
            
        # 2. HONEYTOKENS EXCLUSIVO PARA TU USUARIO (ID 2)
        if u['id_usuario'] == 2:
            try:
                # OJO: Si tu tabla se llama de otra forma, cámbialo aquí abajo.
                honey_query = text("SELECT * FROM interacciones_senuelos")
                honey_records = db.execute(honey_query).mappings().fetchall()
                
                for hr in honey_records:
                    valores = list(hr.values())
                    # Validamos que tenga las columnas que me mostraste
                    if len(valores) >= 5:
                        # Columna 3 (índice 2) es el origen que se guarda como '1'
                        origen_id = str(valores[2]) 
                        
                        if origen_id == '1' or origen_id == 'SES-1':
                            # Columna 4 (índice 3) es la fecha y Columna 5 (índice 4) el tipo de ataque
                            fecha_raw = str(valores[3])[:16]
                            clasificacion = str(valores[4])
                            
                            historial_unificado.append({
                                "fecha": fecha_raw,
                                "evento": f"Trampa Detonada: {clasificacion}",
                                "impacto": 50
                            })
                            score_total += 50
            except Exception as e:
                db.rollback()
                print(f"⚠️ Error conectando Honeytokens: {e}")

        # 3. ORDENAR TODO SIN QUE CRASHEE (Ordenado por texto descendente)
        historial_unificado.sort(key=lambda x: x['fecha'], reverse=True)
        
        resultado.append({
            "id_usuario": u['id_usuario'],
            "nickname": u['nickname'],
            "rol": u['id_rol'],
            "estado_cuenta": u['estado_cuenta'],
            "score_total": score_total,
            "historial": historial_unificado
        })
        
    resultado.sort(key=lambda x: x['score_total'], reverse=True)
    return resultado


@router.post("/suspender/{id_usuario}")
def suspender_cuenta(id_usuario: int, db: Session = Depends(get_db)):
    query = text("UPDATE usuarios SET estado_cuenta = 'BLOQUEADO' WHERE id_usuario = :id")
    resultado = db.execute(query, {"id": id_usuario})
    db.commit()
    
    if resultado.rowcount == 0:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
        
    return {"mensaje": "Cuenta bloqueada exitosamente"}