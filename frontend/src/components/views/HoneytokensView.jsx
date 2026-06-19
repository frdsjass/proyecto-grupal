import React, { useState, useEffect } from 'react';
import axios from 'axios';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  title: { fontSize: '24px', color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' },
  subtitle: { color: '#64748b', fontSize: '15px', marginTop: '5px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '30px' },
  statCard: (borderColor) => ({ backgroundColor: 'white', padding: '20px', borderRadius: '8px', borderTop: `4px solid ${borderColor}`, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }),
  statValue: { fontSize: '32px', fontWeight: 'bold', color: '#0f172a', margin: '10px 0 0 0' },
  statLabel: { fontSize: '13px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' },
  card: { backgroundColor: 'white', borderRadius: '10px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', marginBottom: '25px' },
  sectionTitle: { fontSize: '16px', color: '#1e293b', fontWeight: 'bold', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  
  btnDeploy: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', gap: '8px', alignItems: 'center' },
  btnExport: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', gap: '8px', alignItems: 'center', transition: 'all 0.2s' },
  btnCancel: { backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', gap: '8px', alignItems: 'center' },
  btnDelete: { backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginTop: '10px' },
  
  tokenGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' },
  tokenCard: { border: '1px dashed #cbd5e1', padding: '15px', borderRadius: '8px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '10px' },
  iconBox: (color, bg) => ({ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: bg, color: color, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '20px', flexShrink: 0 }),
  tableContainer: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc' },
  td: { padding: '12px 15px', fontSize: '14px', color: '#334155', borderBottom: '1px solid #e2e8f0' },
  rowDanger: { backgroundColor: '#fef2f2', animation: 'pulse 2s infinite' },
  
  badgeWarning: { backgroundColor: '#ffedd5', color: '#c2410c', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #fed7aa' },
  badgeSabotage: { backgroundColor: '#7f1d1d', color: '#fef2f2', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #450a0a' },

  formContainer: { backgroundColor: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '20px' },
  inputGroup: { marginBottom: '15px', display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { display: 'block', fontSize: '13px', color: '#475569', fontWeight: 'bold' },
  input: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' },
  textarea: { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontFamily: 'monospace', height: '120px', boxSizing: 'border-box', backgroundColor: '#1e293b', color: '#10b981' },
  buttonSubmit: { backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', width: '100%' },
  templateButtons: { display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' },
  btnTemplate: (active) => ({ padding: '6px 12px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer', border: '1px solid #cbd5e1', backgroundColor: active ? '#e2e8f0' : 'white', fontWeight: active ? 'bold' : 'normal' }),

  // Estilos del Modal de Exportación
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContentReport: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '500px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  reportSection: { marginTop: '15px', marginBottom: '15px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' },
  checkboxLabel: { fontSize: '13px', color: '#334155', cursor: 'pointer', flex: 1 },
  checkboxWarning: { fontSize: '11px', color: '#f59e0b', fontWeight: 'bold', marginLeft: 'auto' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px', paddingTop: '15px', borderTop: '1px solid #e5e7eb' },
  cancelBtn: { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  saveBtn: { padding: '10px 15px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }
};

const PLANTILLAS = {
  env: { nombre: '.env.production', tipo: 1, ruta: './config_servidor', contenido: "DB_CONNECTION=pgsql\nDB_HOST=192.168.10.45\nDB_PORT=5432\nDB_DATABASE=sanpedro_core_prod\nDB_USERNAME=admin_master\nDB_PASSWORD=Sup3rS3cr3t_2026*\n\nAWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nAWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY\nJWT_SECRET=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" },
  sql: { nombre: 'backup_users_2026.sql', tipo: 3, ruta: './backups_db', contenido: "-- Volcado de tabla core_users (Confidencial)\nINSERT INTO core_users (id, username, email, password_hash, role) VALUES\n(1, 'sysadmin', 'admin@empresa.local', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjIQqiRQYq', 'SUPERADMIN'),\n(2, 'db_backup', 'backup@empresa.local', '$2b$12$L9j/7hFkwz6O1zM2R/q3eO.l9j/7hFkwz6O1zM2R/q3eO', 'SYSTEM');" },
  csv: { nombre: 'aws_tokens.csv', tipo: 2, ruta: './archivos_gerencia', contenido: "id_auth,service,token_bearer,last_login\n1001,aws_s3,AKIAIOSFODNN7EXAMPLE,2026-05-01\n1002,payment_gateway,Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM,2026-05-02" },
  jwt: { nombre: 'private_key.pem', tipo: 1, ruta: './certificados_ssl', contenido: "-----BEGIN RSA PRIVATE KEY-----\nMIIEpAIBAAKCAQEA0z3+2hXJ9N+8xJg4...\n(Clave privada simulada)\n-----END RSA PRIVATE KEY-----" },
  excel: { nombre: 'planillas_sueldos_2026.xlsx', tipo: 2, ruta: './finanzas', contenido: "ID Empleado: 001 | Nombre: Juan | Sueldo: 15000 Bs | CuentaBancaria: 1234567890" },
  word: { nombre: 'contratos_gerencia.docx', tipo: 1, ruta: './legal', contenido: "CONFIDENCIAL: Cláusulas de contratos y llaves de acceso a las bóvedas de la cooperativa..." }
};

export default function HoneytokensView({ data: initialData }) {
  const [senuelos, setSenuelos] = useState(initialData?.honeytokens_desplegados || []);
  const [interacciones, setInteracciones] = useState(initialData?.interacciones_senuelos || []);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [plantillaActiva, setPlantillaActiva] = useState('');
  const [nombreArchivo, setNombreArchivo] = useState('');
  const [tipoSenuelo, setTipoSenuelo] = useState(1);
  const [rutaUbicacion, setRutaUbicacion] = useState('./trampas');
  const [contenidoFalso, setContenidoFalso] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  // === ESTADOS DEL MOTOR DE REPORTES FORENSES ===
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [repBusqueda, setRepBusqueda] = useState('');
  const [repClasificacion, setRepClasificacion] = useState('TODOS');
  const [repFechaDesde, setRepFechaDesde] = useState('');
  const [repFechaHasta, setRepFechaHasta] = useState('');
  const [repErrorMsg, setRepErrorMsg] = useState('');
  
  const [colsExport, setColsExport] = useState({
    id: true,
    fecha: true,
    senuelo: true,
    sesion: true,
    tipo: true 
  });

  const hoy = new Date().toISOString().split('T')[0];
  // ===============================================

  useEffect(() => {
    const intervalo = setInterval(async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/datos/tablas');
        setSenuelos(res.data.honeytokens_desplegados);
        setInteracciones(res.data.interacciones_senuelos.reverse());
      } catch (error) { console.error("Error Polling", error); }
    }, 3000);
    return () => clearInterval(intervalo);
  }, []);

  const aplicarPlantilla = (clave) => {
    const p = PLANTILLAS[clave];
    setPlantillaActiva(clave);
    setNombreArchivo(p.nombre);
    setTipoSenuelo(p.tipo);
    setRutaUbicacion(p.ruta);
    setContenidoFalso(p.contenido);
  };

  const getFileIcon = (nombre) => {
    if (nombre.includes('.xlsx') || nombre.includes('.csv')) return { icon: 'fa-file-excel', color: '#16a34a', bg: '#dcfce7' };
    if (nombre.includes('.docx')) return { icon: 'fa-file-word', color: '#2563eb', bg: '#dbeafe' };
    if (nombre.includes('.pdf')) return { icon: 'fa-file-pdf', color: '#dc2626', bg: '#fee2e2' };
    if (nombre.includes('.sql')) return { icon: 'fa-database', color: '#ea580c', bg: '#ffedd5' };
    if (nombre.includes('.pem') || nombre.includes('.env')) return { icon: 'fa-file-shield', color: '#8b5cf6', bg: '#ede9fe' };
    return { icon: 'fa-file-lines', color: '#475569', bg: '#f1f5f9' };
  };

  const getDetalleSenuelo = (id) => {
    const s = senuelos.find(x => x.id_honeytoken === id);
    return s ? `${s.nombre_archivo_falso}` : 'Señuelo Eliminado';
  };

  const sembrarTrampa = async (e) => {
    e.preventDefault();
    setCargando(true);
    setMensaje('');
    try {
      const payload = { id_tipo_senuelo: parseInt(tipoSenuelo), nombre_archivo_falso: nombreArchivo, ruta_ubicacion: rutaUbicacion, contenido_personalizado: contenidoFalso };
      const response = await axios.post('http://localhost:8000/api/datos/honeytokens', payload);
      setMensaje(`✅ ${response.data.mensaje}`);
      setTimeout(() => { setMostrarFormulario(false); setMensaje(''); setPlantillaActiva(''); }, 2000);
    } catch (error) {
      setMensaje(`❌ Error: ${error.response?.data?.detail || "Fallo de conexión"}`);
    } finally { setCargando(false); }
  };

  const eliminarTrampa = async (id_honeytoken) => {
    if(!window.confirm("¿Seguro que deseas desarmar este señuelo? Se borrará físicamente el archivo.")) return;
    try {
      await axios.delete(`http://localhost:8000/api/datos/honeytokens/${id_honeytoken}`);
    } catch (error) { alert(`Error al eliminar: ${error.response?.data?.detail || error.message}`); }
  };

  // === LÓGICA DEL MOTOR DE REPORTES FORENSES ===
  const handleToggleCol = (col) => {
    setColsExport(prev => ({ ...prev, [col]: !prev[col] }));
  };

  const procesarExportacion = () => {
    // 1. VALIDACIÓN ESTRICTA
    if (repFechaDesde && repFechaDesde > hoy) {
      setRepErrorMsg("Acción denegada: La fecha 'Desde' no puede ser en el futuro.");
      return;
    }
    if (repFechaHasta && repFechaHasta > hoy) {
      setRepErrorMsg("Acción denegada: La fecha 'Hasta' no puede ser en el futuro.");
      return;
    }
    if (repFechaDesde && repFechaHasta && repFechaDesde > repFechaHasta) {
      setRepErrorMsg("Incongruencia: La fecha 'Desde' no puede ser mayor que la fecha 'Hasta'.");
      return;
    }
    setRepErrorMsg("");

    // 2. FILTRADO
    const datosAExportar = interacciones.filter(int => {
      const nombreSenuelo = getDetalleSenuelo(int.id_honeytoken);
      const textoCompleto = `${int.id_interaccion} ${nombreSenuelo} ses-${int.id_sesion} ${int.tipo_ataque}`.toLowerCase();
      const coincideBusqueda = textoCompleto.includes(repBusqueda.toLowerCase());

      const tipoActual = int.tipo_ataque || 'MODIFICACIÓN';
      let coincideClasificacion = true;
      if (repClasificacion === 'SABOTAJE' && !tipoActual.includes('SABOTAJE')) coincideClasificacion = false;
      if (repClasificacion === 'MODIFICACION' && tipoActual.includes('SABOTAJE')) coincideClasificacion = false;

      let coincideFecha = true;
      if (int.fecha_hora_acceso) {
        const fechaAcceso = new Date(int.fecha_hora_acceso).getTime();
        if (repFechaDesde) {
          const fDesde = new Date(repFechaDesde).getTime();
          coincideFecha = coincideFecha && (fechaAcceso >= fDesde);
        }
        if (repFechaHasta) {
          const fHasta = new Date(repFechaHasta).getTime() + 86400000;
          coincideFecha = coincideFecha && (fechaAcceso <= fHasta);
        }
      }
      return coincideBusqueda && coincideClasificacion && coincideFecha;
    });

    // 3. GENERACIÓN CSV
    const separador = ";"; 
    const cabeceras = [];
    
    if (colsExport.id) cabeceras.push("ID ALERTA");
    if (colsExport.fecha) cabeceras.push("FECHA Y HORA DE INTRUSIÓN");
    if (colsExport.senuelo) cabeceras.push("SEÑUELO COMPROMETIDO");
    if (colsExport.sesion) cabeceras.push("SESIÓN DE ORIGEN");
    if (colsExport.tipo) cabeceras.push("CLASIFICACIÓN FORENSE");
    
    const filasCSV = datosAExportar.map(int => {
      const fila = [];
      if (colsExport.id) fila.push(int.id_interaccion);
      if (colsExport.fecha) fila.push(new Date(int.fecha_hora_acceso).toLocaleString('es-BO'));
      if (colsExport.senuelo) fila.push(getDetalleSenuelo(int.id_honeytoken));
      if (colsExport.sesion) fila.push(`SES-${int.id_sesion}`);
      if (colsExport.tipo) fila.push(int.tipo_ataque || 'MODIFICACIÓN');
      return fila.join(separador);
    });

    const contenidoCSV = "\uFEFF" + [cabeceras.join(separador), ...filasCSV].join('\n');
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    const fecha = new Date().toISOString().split('T')[0];
    link.setAttribute("href", url);
    link.setAttribute("download", `Reporte_Forense_ZeroTrust_${fecha}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsExportModalOpen(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}><i className="fa-solid fa-file-shield" style={{ color: '#8b5cf6' }}></i> Deception Tech (Honeytokens)</h1>
          <p style={styles.subtitle}>Despliegue de señuelos dinámicos para detectar intrusiones en el sistema de archivos.</p>
        </div>
      </div>
      <div style={styles.statsGrid}>
        <div style={styles.statCard('#8b5cf6')}>
          <div style={styles.statLabel}>Señuelos Activos en Red</div>
          <p style={styles.statValue}>{senuelos.length}</p>
        </div>
        <div style={styles.statCard('#ef4444')}>
          <div style={styles.statLabel}>Alertas de Intrusión (Live)</div>
          <p style={{ ...styles.statValue, color: '#dc2626' }}>{interacciones.length}</p>
        </div>
      </div>
      
      {/* SECCIÓN 1: ABM DE HONEYTOKENS */}
      <div style={styles.card}>
        <div style={styles.sectionTitle}>
          <span>Trampas Desplegadas Físicamente</span>
          {!mostrarFormulario ? (
            <button type="button" style={styles.btnDeploy} onClick={() => setMostrarFormulario(true)}>
              <i className="fa-solid fa-parachute-box"></i> Desplegar Nuevo Señuelo
            </button>
          ) : (
            <button type="button" style={styles.btnCancel} onClick={() => setMostrarFormulario(false)}>
              <i className="fa-solid fa-xmark"></i> Cancelar
            </button>
          )}
        </div>
        {mostrarFormulario && (
          <div style={styles.formContainer}>
            <div style={{...styles.label, marginBottom: '10px'}}>Sugerencias de Plantillas Realistas:</div>
            <div style={styles.templateButtons}>
              <button type="button" style={styles.btnTemplate(plantillaActiva === 'env')} onClick={() => aplicarPlantilla('env')}>⚙️ Entorno (.env)</button>
              <button type="button" style={styles.btnTemplate(plantillaActiva === 'sql')} onClick={() => aplicarPlantilla('sql')}>🗄️ Backup SQL</button>
              <button type="button" style={styles.btnTemplate(plantillaActiva === 'csv')} onClick={() => aplicarPlantilla('csv')}>📊 AWS Tokens CSV</button>
              <button type="button" style={styles.btnTemplate(plantillaActiva === 'jwt')} onClick={() => aplicarPlantilla('jwt')}>🔑 Llave RSA (.pem)</button>
              <button type="button" style={styles.btnTemplate(plantillaActiva === 'excel')} onClick={() => aplicarPlantilla('excel')}>📗 Excel Planillas</button>
              <button type="button" style={styles.btnTemplate(plantillaActiva === 'word')} onClick={() => aplicarPlantilla('word')}>📘 Word Contratos</button>
            </div>
            <form onSubmit={sembrarTrampa}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Nombre Falso</label>
                  <input type="text" style={styles.input} value={nombreArchivo} onChange={(e) => setNombreArchivo(e.target.value)} required />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Ruta de Despliegue</label>
                  <input type="text" style={styles.input} value={rutaUbicacion} onChange={(e) => setRutaUbicacion(e.target.value)} required />
                </div>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Contenido del Archivo</label>
                <textarea style={styles.textarea} value={contenidoFalso} onChange={(e) => setContenidoFalso(e.target.value)} required></textarea>
              </div>
              <button type="submit" disabled={cargando} style={{...styles.buttonSubmit, opacity: cargando ? 0.7 : 1}}>
                {cargando ? 'Desplegando...' : 'Plantar Señuelo Físico'}
              </button>
            </form>
            {mensaje && <div style={{ marginTop: '10px', fontSize: '14px', fontWeight: 'bold', color: mensaje.includes('✅') ? '#15803d' : '#b91c1c' }}>{mensaje}</div>}
          </div>
        )}
        <div style={styles.tokenGrid}>
          {senuelos.map(s => {
            const ui = getFileIcon(s.nombre_archivo_falso);
            return (
              <div key={s.id_honeytoken} style={styles.tokenCard}>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                  <div style={styles.iconBox(ui.color, ui.bg)}><i className={`fa-solid ${ui.icon}`}></i></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '14px', wordBreak: 'break-all' }}>{s.nombre_archivo_falso}</div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', fontFamily: 'monospace' }}>{s.ruta_ubicacion}</div>
                  </div>
                </div>
                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '10px', textAlign: 'right' }}>
                  <button type="button" style={styles.btnDelete} onClick={() => eliminarTrampa(s.id_honeytoken)}>
                    <i className="fa-solid fa-trash"></i> Desarmar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECCIÓN 2: TABLA DE ALERTAS CON BOTÓN DE REPORTE */}
      <div style={styles.card}>
        <div style={styles.sectionTitle}>
          <span><i className="fa-solid fa-satellite-dish" style={{ color: '#ef4444' }}></i> Radar Analítico Forense (Logs)</span>
          <button 
            onClick={() => { setIsExportModalOpen(true); setRepErrorMsg(''); }} 
            style={styles.btnExport}
          >
            <i className="fa-solid fa-file-export"></i> Reporte Forense
          </button>
        </div>
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Alerta ID</th>
                <th style={styles.th}>Fecha y Hora</th>
                <th style={styles.th}>Señuelo Comprometido</th>
                <th style={styles.th}>Origen (Sesión)</th>
                <th style={styles.th}>Clasificación Forense</th>
              </tr>
            </thead>
            <tbody>
              {interacciones.length > 0 ? interacciones.map(int => (
                <tr key={int.id_interaccion} style={int.tipo_ataque?.includes('SABOTAJE') ? styles.rowDanger : {}}>
                  <td style={{ ...styles.td, fontWeight: 'bold', color: '#991b1b' }}>#{int.id_interaccion}</td>
                  <td style={styles.td}>{new Date(int.fecha_hora_acceso).toLocaleString()}</td>
                  <td style={{ ...styles.td, fontWeight: 'bold', color: '#ea580c' }}>{getDetalleSenuelo(int.id_honeytoken)}</td>
                  <td style={styles.td}><span style={{ fontFamily: 'monospace', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>SES-{int.id_sesion}</span></td>
                  <td style={styles.td}>
                    {int.tipo_ataque?.includes('SABOTAJE') ? (
                       <span style={styles.badgeSabotage}>☠️ {int.tipo_ataque}</span>
                    ) : (
                       <span style={styles.badgeWarning}>⚠️ {int.tipo_ataque || 'MODIFICACIÓN'}</span>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#15803d', fontSize: '14px', backgroundColor: '#f0fdf4' }}>
                    <i className="fa-solid fa-shield-check" style={{ fontSize: '24px', display: 'block', marginBottom: '10px' }}></i>
                    Radar limpio. No hay intrusiones registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOTOR DE REPORTES FORENSES (MODAL) */}
      {isExportModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContentReport}>
            <h2 style={{ margin: 0, color: '#111827', fontSize: '18px' }}>Auditoría Forense de Intrusiones</h2>
            <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '10px' }}>Genere un reporte legal de incidentes registrados en el sistema de señuelos.</p>
            
            {/* SECCIÓN 1: FILTROS DE BÚSQUEDA */}
            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-filter"></i> 1. Filtros del Incidente</h3>
              
              <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Término específico (ID, Sesión o Nombre):</label>
                  <input 
                    type="text" 
                    value={repBusqueda} 
                    onChange={(e) => setRepBusqueda(e.target.value)} 
                    style={styles.input} 
                    placeholder="Ej: SES-2, planillas.xlsx..."
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Alertas Desde:</label>
                    <input type="date" max={hoy} value={repFechaDesde} onChange={(e) => setRepFechaDesde(e.target.value)} style={styles.input} />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Hasta:</label>
                    <input type="date" min={repFechaDesde} max={hoy} value={repFechaHasta} onChange={(e) => setRepFechaHasta(e.target.value)} style={styles.input} />
                  </div>
                </div>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Filtrar por Clasificación:</label>
                  <select value={repClasificacion} onChange={(e) => setRepClasificacion(e.target.value)} style={styles.input}>
                    <option value="TODOS">Todas las alertas</option>
                    <option value="SABOTAJE">Solo Sabotaje / Ataque Crítico</option>
                    <option value="MODIFICACION">Solo Interacciones / Modificaciones</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECCIÓN 2: COLUMNAS */}
            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-table-columns"></i> 2. Datos a Exportar (DLP)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.id} onChange={() => handleToggleCol('id')} /><span style={styles.checkboxLabel}>ID Alerta</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.fecha} onChange={() => handleToggleCol('fecha')} /><span style={styles.checkboxLabel}>Fecha y Hora</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.senuelo} onChange={() => handleToggleCol('senuelo')} /><span style={styles.checkboxLabel}>Señuelo Comprometido</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.sesion} onChange={() => handleToggleCol('sesion')} /><span style={styles.checkboxLabel}>Sesión de Origen <span style={styles.checkboxWarning}>(Trazabilidad)</span></span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.tipo} onChange={() => handleToggleCol('tipo')} /><span style={styles.checkboxLabel}>Clasificación Forense</span></label>
              </div>
            </div>

            {/* MENSAJE DE ERROR VISUAL */}
            {repErrorMsg && (
              <div style={{ marginTop: '15px', color: '#dc2626', fontSize: '13px', fontWeight: 'bold', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '4px', borderLeft: '4px solid #ef4444' }}>
                <i className="fa-solid fa-triangle-exclamation"></i> {repErrorMsg}
              </div>
            )}

            <div style={styles.modalActions}>
              <button type="button" onClick={() => {setIsExportModalOpen(false); setRepErrorMsg('');}} style={styles.cancelBtn}>Cancelar</button>
              <button type="button" onClick={procesarExportacion} style={{ ...styles.saveBtn, backgroundColor: '#10b981' }}>
                <i className="fa-solid fa-download"></i> Descargar Excel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}