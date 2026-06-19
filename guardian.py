import os
import time
import hashlib
from datetime import datetime
import psycopg2 

print("⏳ Arrancando Guardián Forense Definitivo (Enlace Directo con SOC)...")
DB_CONFIG = {
    "dbname": "sanpedro_db",
    "user": "postgres",
    "password": "admin123", 
    "host": "localhost",
    "port": "5432"
}

def calcular_huella_digital(ruta_completa, ignorar_hash=False):
    if ignorar_hash: return "IGNORADO_PARA_VELOCIDAD"
    hasher = hashlib.md5()
    try:
        with open(ruta_completa, 'rb') as f:
            buf = f.read()
            hasher.update(buf)
        return hasher.hexdigest()
    except PermissionError:
        return "ARCHIVO_BLOQUEADO_POR_OFFICE"
    except Exception:
        return "ERROR_DE_LECTURA"

def disparar_alerta_soc(conn, cursor, id_ht, tipo_alerta, fecha_ahora):
    """Esta es la función que inyecta la amenaza física directamente al SOC"""
    ip_intruso = "127.0.0.1"
    try:
        # 1. Buscamos un usuario al azar para simular la cuenta vulnerada en esa PC
        cursor.execute("SELECT id_usuario FROM usuarios ORDER BY RANDOM() LIMIT 1")
        usr = cursor.fetchone()
        
        # 2. Creamos la sesión de trazabilidad
        if usr:
            cursor.execute("INSERT INTO sesiones_digitales (id_usuario, ip_origen, fecha_hora_inicio) VALUES (%s, %s, %s) RETURNING id_sesion", (usr[0], ip_intruso, fecha_ahora))
        else:
            cursor.execute("INSERT INTO sesiones_digitales (ip_origen, fecha_hora_inicio) VALUES (%s, %s) RETURNING id_sesion", (ip_intruso, fecha_ahora))
        
        id_sesion = cursor.fetchone()[0]
        
        # 3. Registramos la interacción para el módulo de Analítica/Honeytokens
        cursor.execute("""
            INSERT INTO interacciones_senuelos (id_honeytoken, id_sesion, fecha_hora_acceso, tipo_ataque) 
            VALUES (%s, %s, %s, %s)
        """, (id_ht, id_sesion, fecha_ahora, tipo_alerta))
        
        # 4. Obtenemos nivel de riesgo crítico
        cursor.execute("SELECT id_nivel_riesgo FROM niveles_riesgo LIMIT 1")
        riesgo = cursor.fetchone()
        if not riesgo:
            cursor.execute("INSERT INTO niveles_riesgo (etiqueta, score_minimo) VALUES ('CRÍTICO', 90) RETURNING id_nivel_riesgo")
            id_riesgo = cursor.fetchone()[0]
        else:
            id_riesgo = riesgo[0]
        
        # 5. DISPARAMOS LA ALERTA AL MÓDULO SOC (Score 99 para identificar Honeytoken Físico)
        cursor.execute("""
            INSERT INTO alertas_seguridad (id_sesion, id_nivel_riesgo, score_anomalia_ia, fecha_hora_alerta) 
            VALUES (%s, %s, %s, %s)
        """, (id_sesion, id_riesgo, 99, fecha_ahora))

        # GUARDAMOS LOS CAMBIOS EN LA BD
        conn.commit()
        print("✅ [ENLACE SOC] ¡Amenaza transmitida a la bandeja de incidentes exitosamente!")

    except Exception as e:
        conn.rollback()
        print(f"❌ ERROR REAL EN BD AL TRANSMITIR AL SOC: {str(e)}")

def iniciar_radar():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        print("✅ Conectado a PostgreSQL. Radar de Sistema de Archivos Activado.")
    except Exception as e:
        print(f"❌ Error crítico de conexión BD: {e}")
        return

    print("\n🛡️ ESCUCHANDO APERTURAS Y SABOTAJES DE SEÑUELOS...\n")
    estado_archivos = {}  

    while True:
        try:
            cursor.execute("SELECT id_honeytoken, nombre_archivo_falso, ruta_ubicacion FROM honeytokens_desplegados")
            senuelos_db = cursor.fetchall()
            senuelos_actuales = []

            for ht in senuelos_db:
                id_ht, nombre, ruta = ht
                ruta_completa = os.path.join(ruta, nombre)
                senuelos_actuales.append(id_ht)
                
                # AÑADIDO: rtf y txt para que el guardián los ignore en el hash y no rompa archivos
                es_office = nombre.lower().endswith((".xlsx", ".docx", ".rtf", ".txt"))

                # =========================================================
                # 1. DEFENSA ANTI-SABOTAJE (Borrados)
                if not os.path.exists(ruta_completa):
                    if id_ht in estado_archivos:
                        fecha_ahora = datetime.now()
                        print(f"\n☠️ [SABOTAJE DETECTADO] Archivo eliminado: '{nombre}'")
                        
                        # AQUÍ LLAMAMOS AL SOC
                        disparar_alerta_soc(conn, cursor, id_ht, "SABOTAJE (ELIMINACIÓN)", fecha_ahora)
                        
                        os.makedirs(ruta, exist_ok=True)
                        
                        # Recreación segura sin corromper
                        with open(ruta_completa, "w", encoding="utf-8") as f:
                            if nombre.lower().endswith(".rtf"):
                                f.write("{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Arial;}} \\f0\\fs24 ALERTA: INTENTO DE BORRADO DETECTADO.}")
                            else:
                                f.write("ALERTA CRÍTICA: INTENTO DE BORRADO DETECTADO.")
                        
                        estado_archivos[id_ht] = {
                            "ruta": ruta_completa,
                            "mtime": os.path.getmtime(ruta_completa),
                            "hash": calcular_huella_digital(ruta_completa, es_office),
                            "cooldown": time.time() + 3  
                        }
                    continue

                # =========================================================
                # 2. DEFENSA FORENSE (Fisgones y Bloc de Notas)
                cooldown_actual = estado_archivos.get(id_ht, {}).get("cooldown", 0)
                if time.time() < cooldown_actual:
                    continue

                mtime_actual = os.path.getmtime(ruta_completa)
                hash_actual = calcular_huella_digital(ruta_completa, es_office)
                
                if id_ht in estado_archivos:
                    mtime_guardado = estado_archivos[id_ht]["mtime"]
                    hash_guardado = estado_archivos[id_ht]["hash"]
                    
                    if mtime_actual != mtime_guardado or (not es_office and hash_actual != hash_guardado and hash_actual != "ARCHIVO_BLOQUEADO_POR_OFFICE"):
                        tipo_alerta = "LECTURA/MODIFICACIÓN"
                        if hash_actual == "ARCHIVO_BLOQUEADO_POR_OFFICE":
                            tipo_alerta = "APERTURA EN CURSO (OFFICE)"

                        fecha_ahora = datetime.now()
                        print(f"\n🚨 [INTRUSIÓN] Apertura no autorizada en: '{nombre}'")
                        
                        # AQUÍ LLAMAMOS AL SOC
                        disparar_alerta_soc(conn, cursor, id_ht, tipo_alerta, fecha_ahora)
                        
                        estado_archivos[id_ht] = {
                            "ruta": ruta_completa,
                            "mtime": mtime_actual,
                            "hash": hash_actual,
                            "cooldown": time.time() + 2
                        }
                else:
                    estado_archivos[id_ht] = {
                        "ruta": ruta_completa,
                        "mtime": mtime_actual,
                        "hash": hash_actual,
                        "cooldown": 0
                    }

            # Limpieza de memoria para señuelos que desarmas desde la web
            ids_a_borrar = [id_ht for id_ht in estado_archivos if id_ht not in senuelos_actuales]
            for id_ht in ids_a_borrar:
                del estado_archivos[id_ht]

        except Exception as e:
            conn.rollback()
            print(f"\n❌ ERROR EN BUCLE PRINCIPAL: {str(e)}")
            
        time.sleep(1)

if __name__ == "__main__":
    iniciar_radar()