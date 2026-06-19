import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' },
  title: { fontSize: '24px', color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' },
  subtitle: { color: '#64748b', fontSize: '15px', marginTop: '5px' },
  
  // KPIs
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '25px' },
  kpiCard: { backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px' },
  kpiIconBox: (color, bg) => ({ backgroundColor: bg, color: color, width: '50px', height: '50px', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '20px' }),
  kpiValue: { fontSize: '24px', fontWeight: 'bold', color: '#0f172a', margin: '0 0 5px 0' },
  kpiLabel: { fontSize: '13px', color: '#64748b', margin: 0, fontWeight: '500' },
  pulseRed: { animation: 'threatPulse 2s infinite', border: '1px solid #fca5a5' },
  
  alertBox: { backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '15px 20px', marginBottom: '25px', display: 'flex', gap: '15px', position: 'relative' },
  alertIcon: { color: '#2563eb', fontSize: '24px', marginTop: '3px' },
  alertTitle: { color: '#1e3a8a', fontSize: '14px', fontWeight: 'bold', margin: '0 0 5px 0' },
  alertText: { color: '#3b82f6', fontSize: '13px', margin: 0, lineHeight: '1.5' },
  closeAlertBtn: { position: 'absolute', top: '15px', right: '15px', cursor: 'pointer', color: '#93c5fd', border: 'none', background: 'transparent', fontSize: '16px' },

  card: { backgroundColor: 'white', borderRadius: '10px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', marginBottom: '25px' },
  sectionTitle: { fontSize: '16px', color: '#1e293b', fontWeight: 'bold', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  
  // Controles
  controlsArea: { display: 'flex', gap: '10px', alignItems: 'center' },
  searchInput: { padding: '8px 15px', borderRadius: '6px', border: '1px solid #d1d5db', width: '300px', outline: 'none', fontSize: '13px' },
  
  btnScan: { backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', gap: '8px', alignItems: 'center', transition: 'all 0.2s' },
  btnExport: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', gap: '8px', alignItems: 'center', transition: 'all 0.2s' },
  
  // Acciones
  btnApprove: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' },
  btnBlock: { backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', marginLeft: '8px' },
  btnOutline: { backgroundColor: 'transparent', border: '1px solid #cbd5e1', color: '#475569', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold', marginLeft: '8px' },
  btnDelete: { backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginLeft: '8px' },
  btnPurge: { backgroundColor: '#991b1b', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginLeft: '8px', fontWeight: 'bold' },

  // Bulk Actions
  btnBulkApprove: { backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', gap: '5px', alignItems: 'center' },
  btnBulkBlock: { backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', gap: '5px', alignItems: 'center' },

  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc' },
  td: { padding: '12px 15px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #e2e8f0', verticalAlign: 'middle' },
  
  badgeNew: { backgroundColor: '#fef08a', color: '#854d0e', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' },
  badgeApproved: { backgroundColor: '#dcfce7', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' },
  badgeBlocked: { backgroundColor: '#fee2e2', color: '#991b1b', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' },
  badgeArchived: { backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' },
  
  radarBox: { backgroundColor: '#0f172a', borderRadius: '8px', padding: '20px', color: '#22d3ee', fontFamily: 'monospace', marginBottom: '20px' },

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContentReport: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '500px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  reportSection: { marginTop: '15px', marginBottom: '15px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  input: (hasError) => ({ padding: '10px', border: `1px solid ${hasError ? '#ef4444' : '#d1d5db'}`, borderRadius: '6px', fontSize: '14px', outline: 'none' }),
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' },
  checkboxLabel: { fontSize: '13px', color: '#334155', cursor: 'pointer', flex: 1 },
  checkboxWarning: { fontSize: '11px', color: '#f59e0b', fontWeight: 'bold', marginLeft: 'auto' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px', paddingTop: '15px', borderTop: '1px solid #e5e7eb' },
  cancelBtn: { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  saveBtn: { padding: '10px 15px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }
};

export default function NacView() {
  const [dispositivosBD, setDispositivosBD] = useState([]);
  const [detectados, setDetectados] = useState([]);
  const [escaneando, setEscaneando] = useState(false);
  const [mostrarAlerta, setMostrarAlerta] = useState(true);
  
  const [busquedaDirectorio, setBusquedaDirectorio] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('ACTIVOS'); 

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [repBusqueda, setRepBusqueda] = useState('');
  const [repEstado, setRepEstado] = useState('TODOS');
  const [repVlan, setRepVlan] = useState('TODAS');
  const [repFechaDesde, setRepFechaDesde] = useState('');
  const [repFechaHasta, setRepFechaHasta] = useState('');
  const [repErrorMsg, setRepErrorMsg] = useState('');
  
  const [colsExport, setColsExport] = useState({
    mac: true, fabricante: true, ip: true, hostname: true, estado: true, vlan: true, fecha: true 
  });

  const hoy = new Date().toISOString().split('T')[0];

  const totalAprobados = String(dispositivosBD.filter(d => d.estado_acceso === 'APROBADO').length || 0);
  const totalBloqueados = String(dispositivosBD.filter(d => d.estado_acceso === 'BLOQUEADO').length || 0);
  const totalArchivados = String(dispositivosBD.filter(d => d.estado_acceso === 'RETIRADO').length || 0);
  const nuevosIntrusos = String(detectados.filter(d => d.es_nuevo).length || 0);

  const cargarDispositivos = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/datos/nac/dispositivos');
      setDispositivosBD(res.data);
    } catch (error) { console.error("Error al cargar", error); }
  };

  useEffect(() => { cargarDispositivos(); }, []);

  const escanearRed = async () => {
    setEscaneando(true);
    setDetectados([]);
    try {
      const res = await axios.get('http://localhost:8000/api/datos/nac/escanear');
      const nuevosDispositivos = res.data.dispositivos;
      
      if (nuevosDispositivos.length === 0) {
        setEscaneando(false);
        return;
      }

      nuevosDispositivos.forEach((disp, index) => {
        setTimeout(() => {
          setDetectados(prev => [...prev, disp]);
          if (index === nuevosDispositivos.length - 1) setEscaneando(false);
        }, (index + 1) * 600);
      });
      
    } catch (error) { setEscaneando(false); }
  };

  // 1. AHORA ATRAPAMOS EL ERROR REAL DEL BACKEND CON ESTA FUNCIÓN
  const tomarAccion = async (mac, ip, host, accion, vlan = 'SIN ASIGNAR') => {
    try {
      await axios.post('http://localhost:8000/api/datos/nac/dispositivos', { 
        mac_address: mac, ip_address: ip, hostname: host, accion: accion, segmentacion_vlan: vlan
      });
      setDetectados(detectados.filter(d => d.mac_address !== mac));
      cargarDispositivos();
      
      // Notificación amigable que no interrumpe el flujo
      Swal.fire({
        toast: true, position: 'top-end', showConfirmButton: false, timer: 2000,
        icon: 'success', title: `Red configurada (${vlan})`
      });
    } catch (error) { 
      // Mostramos qué falló realmente en FastAPI
      const msjError = error.response?.data?.detail || "Error de conexión con el backend.";
      Swal.fire('Error de Asignación', msjError, 'error'); 
    }
  };

  const tomarAccionLote = async (accion) => {
    const intrusos = detectados.filter(d => d.es_nuevo);
    if(intrusos.length === 0) return;
    
    const vlanPorDefecto = accion === 'APROBAR' ? 'VLAN 20 (Invitados)' : 'SIN ASIGNAR';
    
    try {
      const promesas = intrusos.map(d => 
        axios.post('http://localhost:8000/api/datos/nac/dispositivos', { 
          mac_address: d.mac_address, ip_address: d.ip_address, hostname: d.hostname, accion: accion, segmentacion_vlan: vlanPorDefecto 
        })
      );
      await Promise.all(promesas);
      
      setDetectados(detectados.filter(d => !d.es_nuevo));
      cargarDispositivos();
      Swal.fire('Lote Procesado', `Equipos gestionados. Segmento asignado: ${vlanPorDefecto}`, 'success');
    } catch (error) {
      const msjError = error.response?.data?.detail || "Fallo de red.";
      Swal.fire('Error', msjError, 'error');
    }
  };

  const archivarDispositivo = async (mac, ip, host) => {
    const res = await Swal.fire({
      title: '¿Archivar este dispositivo?',
      text: "El equipo será retirado de la red, pero mantendremos su historial forense.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, archivar'
    });

    if (res.isConfirmed) {
      try {
        await tomarAccion(mac, ip, host, 'RETIRAR', 'SIN ASIGNAR');
        Swal.fire('Archivado', 'El equipo fue enviado al historial forense.', 'success');
      } catch (error) { 
        Swal.fire('Error', 'No se pudo contactar al router.', 'error'); 
      }
    }
  };

  const purgarDispositivo = async (id) => {
    const res = await Swal.fire({
      title: '⚠️ PELIGRO: ¿Purgar Físicamente?',
      text: "Se perderá TODA la trazabilidad de esta MAC Address. Esta acción es irreversible.",
      icon: 'error',
      showCancelButton: true,
      confirmButtonColor: '#991b1b',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Destruir Registro'
    });

    if (res.isConfirmed) {
      try {
        await axios.delete(`http://localhost:8000/api/datos/nac/dispositivos/${id}`);
        cargarDispositivos();
        Swal.fire('Purgado', 'El registro fue destruido físicamente.', 'success');
      } catch (error) { 
        Swal.fire('Error', 'No se pudo purgar el dispositivo.', 'error'); 
      }
    }
  };

  const directorioFiltrado = dispositivosBD.filter(d => {
    let coincideEstado = false;
    if (filtroEstado === 'TODOS') coincideEstado = true;
    else if (filtroEstado === 'ACTIVOS' && d.estado_acceso === 'APROBADO') coincideEstado = true;
    else if (filtroEstado === 'BLOQUEADOS' && d.estado_acceso === 'BLOQUEADO') coincideEstado = true;
    else if (filtroEstado === 'RETIRADOS' && d.estado_acceso === 'RETIRADO') coincideEstado = true;

    if (!coincideEstado) return false;

    const term = busquedaDirectorio.toLowerCase();
    return d.mac_address.toLowerCase().includes(term) ||
           d.ip_address.toLowerCase().includes(term) ||
           d.hostname.toLowerCase().includes(term) ||
           d.fabricante.toLowerCase().includes(term);
  });

  const handleToggleCol = (col) => { setColsExport(prev => ({ ...prev, [col]: !prev[col] })); };

  const procesarExportacion = () => {
    if (repFechaDesde && repFechaDesde > hoy) { setRepErrorMsg("Acción denegada: La fecha 'Desde' no puede ser en el futuro."); return; }
    if (repFechaHasta && repFechaHasta > hoy) { setRepErrorMsg("Acción denegada: La fecha 'Hasta' no puede ser en el futuro."); return; }
    if (repFechaDesde && repFechaHasta && repFechaDesde > repFechaHasta) { setRepErrorMsg("Incongruencia: La fecha 'Desde' no puede ser mayor que la fecha 'Hasta'."); return; }
    setRepErrorMsg("");

    const datosAExportar = dispositivosBD.filter(d => {
      const textoCompleto = `${d.mac_address} ${d.fabricante} ${d.ip_address} ${d.hostname}`.toLowerCase();
      const coincideBusqueda = textoCompleto.includes(repBusqueda.toLowerCase());
      const coincideEstado = repEstado === 'TODOS' || d.estado_acceso === repEstado;
      const coincideVlan = repVlan === 'TODAS' || d.segmentacion_vlan === repVlan;
      
      let coincideFecha = true;
      if (d.fecha_deteccion) {
        const fechaDetect = new Date(d.fecha_deteccion).getTime();
        if (repFechaDesde) coincideFecha = coincideFecha && (fechaDetect >= new Date(repFechaDesde).getTime());
        if (repFechaHasta) coincideFecha = coincideFecha && (fechaDetect <= new Date(repFechaHasta).getTime() + 86400000);
      }
      return coincideBusqueda && coincideEstado && coincideVlan && coincideFecha;
    });

    const separador = ";"; 
    const cabeceras = [];
    if (colsExport.mac) cabeceras.push("MAC ADDRESS");
    if (colsExport.fabricante) cabeceras.push("FABRICANTE");
    if (colsExport.ip) cabeceras.push("IP ADDRESS");
    if (colsExport.hostname) cabeceras.push("HOSTNAME");
    if (colsExport.fecha) cabeceras.push("FECHA DETECCIÓN");
    if (colsExport.estado) cabeceras.push("ESTADO DE RED");
    if (colsExport.vlan) cabeceras.push("VLAN ASIGNADA");
    
    const filasCSV = datosAExportar.map(d => {
      const fila = [];
      if (colsExport.mac) fila.push(d.mac_address);
      if (colsExport.fabricante) fila.push(d.fabricante);
      if (colsExport.ip) fila.push(d.ip_address);
      if (colsExport.hostname) fila.push(d.hostname);
      if (colsExport.fecha) fila.push(d.fecha_deteccion ? new Date(d.fecha_deteccion).toLocaleString('es-BO') : 'N/A');
      if (colsExport.estado) fila.push(d.estado_acceso);
      if (colsExport.vlan) fila.push(d.segmentacion_vlan || 'SIN ASIGNAR');
      return fila.join(separador);
    });

    const contenidoCSV = "\uFEFF" + [cabeceras.join(separador), ...filasCSV].join('\n');
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Reporte_NAC_Endpoints_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportModalOpen(false);
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes threatPulse {
            0% { background-color: white; }
            50% { background-color: #fef2f2; }
            100% { background-color: white; }
          }
          .threat-row {
            animation: threatPulse 2s infinite;
            border-left: 4px solid #ef4444;
          }
        `}
      </style>

      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}><i className="fa-solid fa-network-wired" style={{ color: '#3b82f6' }}></i> Control de Acceso a la Red (NAC)</h1>
          <p style={styles.subtitle}>Módulo Zero Trust: Detección y autorización de Endpoints.</p>
        </div>
        <button onClick={() => { setIsExportModalOpen(true); setRepErrorMsg(''); }} style={styles.btnExport}>
          <i className="fa-solid fa-file-export"></i> Reporte de Hardware
        </button>
      </div>

      {mostrarAlerta && (
        <div style={styles.alertBox}>
          <div style={styles.alertIcon}><i className="fa-solid fa-circle-info"></i></div>
          <div>
            <h3 style={styles.alertTitle}>Simulación de Arquitectura Empresarial</h3>
            <p style={styles.alertText}>
              Este módulo es una <b>Prueba de Concepto (PoC)</b>. En una entidad financiera real, el software no escanea la red directamente; se conecta mediante el protocolo <b>802.1X</b> a las tablas ARP de los Routers o Switches (ej. Cisco ISE). Cuando un empleado conecta un cable de red, el router envía la Dirección MAC a este sistema para verificar si el equipo corporativo está autorizado (Lista Blanca) o si debe ser bloqueado.
            </p>
          </div>
          <button style={styles.closeAlertBtn} onClick={() => setMostrarAlerta(false)}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
      )}

      {/* DASHBOARD DE TELEMETRÍA (KPIs) */}
      <div style={styles.kpiGrid}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiIconBox('#3b82f6', '#eff6ff')}><i className="fa-solid fa-server"></i></div>
          <div><p style={styles.kpiValue}>{dispositivosBD.length || 0}</p><p style={styles.kpiLabel}>Total Histórico</p></div>
        </div>
        <div style={styles.kpiCard}>
          <div style={styles.kpiIconBox('#10b981', '#dcfce7')}><i className="fa-solid fa-shield-check"></i></div>
          <div><p style={styles.kpiValue}>{totalAprobados}</p><p style={styles.kpiLabel}>En Lista Blanca</p></div>
        </div>
        <div style={styles.kpiCard}>
          <div style={styles.kpiIconBox('#475569', '#f1f5f9')}><i className="fa-solid fa-box-archive"></i></div>
          <div><p style={styles.kpiValue}>{totalArchivados}</p><p style={styles.kpiLabel}>Equipos Retirados</p></div>
        </div>
        <div style={{...styles.kpiCard, ...(Number(nuevosIntrusos) > 0 ? styles.pulseRed : {})}}>
          <div style={styles.kpiIconBox(Number(nuevosIntrusos) > 0 ? '#ef4444' : '#f59e0b', Number(nuevosIntrusos) > 0 ? '#fee2e2' : '#fef3c7')}><i className="fa-solid fa-radar"></i></div>
          <div><p style={styles.kpiValue}>{nuevosIntrusos}</p><p style={styles.kpiLabel}>Nuevas Detecciones</p></div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>
          <span>Radar de Descubrimiento (Live)</span>
          
          <div style={styles.controlsArea}>
            {detectados.filter(d => d.es_nuevo).length > 0 && !escaneando && (
              <>
                <button style={styles.btnBulkApprove} onClick={() => tomarAccionLote('APROBAR')}>
                  <i className="fa-solid fa-check-double"></i> Aprobar Desconocidos
                </button>
                <button style={styles.btnBulkBlock} onClick={() => tomarAccionLote('BLOQUEAR')}>
                  <i className="fa-solid fa-ban"></i> Bloquear Desconocidos
                </button>
              </>
            )}
            <button style={{...styles.btnScan, opacity: escaneando ? 0.7 : 1}} onClick={escanearRed} disabled={escaneando}>
              <i className={`fa-solid ${escaneando ? 'fa-spinner fa-spin' : 'fa-satellite-dish'}`}></i> 
              {escaneando ? 'Barriendo Subred (192.168.10.x)...' : 'Escanear Red Local'}
            </button>
          </div>
        </div>

        {escaneando && (
          <div style={styles.radarBox}>
            <p>&gt; Inicializando protocolo 802.1X...</p>
            <p>&gt; Leyendo caché ARP del enrutador principal...</p>
            <p className="animate-pulse" style={{ animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>
              &gt; Analizando respuestas de capa física (Fabricantes MAC)...
            </p>
          </div>
        )}

        {detectados.length > 0 && (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Dirección MAC</th>
                <th style={styles.th}>Hardware</th>
                <th style={styles.th}>Hostname / IP</th>
                <th style={styles.th}>Estado Detectado</th>
                <th style={styles.th}>Acción Inmediata</th>
              </tr>
            </thead>
            <tbody>
              {detectados.map((disp, idx) => (
                <tr key={idx} className={disp.es_nuevo ? 'threat-row' : ''} style={{ transition: 'all 0.3s ease' }}>
                  <td style={{...styles.td, fontFamily: 'monospace', fontWeight: 'bold'}}>{disp.mac_address}</td>
                  <td style={{...styles.td, color: '#64748b', fontSize: '11px', textTransform: 'uppercase'}}><i className="fa-solid fa-microchip"></i> {disp.fabricante}</td>
                  <td style={styles.td}><b>{disp.hostname}</b><br/><span style={{fontSize: '11px', color: '#64748b'}}>{disp.ip_address}</span></td>
                  
                  <td style={styles.td}>
                    {disp.es_nuevo ? 
                      <span style={styles.badgeNew}>⚠️ INTRUSO DESCONOCIDO</span> : 
                      <span style={{...styles.badgeNew, backgroundColor: '#e2e8f0', color: '#475569'}}>
                        {disp.estado_deteccion === 'APROBADO' ? '✅ YA APROBADO' : (disp.estado_deteccion === 'BLOQUEADO' ? '🚫 YA BLOQUEADO' : '⚪ RETIRADO')}
                      </span>
                    }
                  </td>
                  
                  <td style={styles.td}>
                    {disp.es_nuevo ? (
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <select 
                          onChange={(e) => {
                            if(e.target.value !== "") {
                              tomarAccion(disp.mac_address, disp.ip_address, disp.hostname, 'APROBAR', e.target.value);
                            }
                          }}
                          style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #10b981', backgroundColor: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 'bold', outline: 'none', cursor: 'pointer' }}
                        >
                          <option value="">Aprobar y Asignar VLAN...</option>
                          <option value="VLAN 10 (Corporativa)">VLAN 10 - Corporativa (Acceso Total)</option>
                          <option value="VLAN 20 (Invitados)">VLAN 20 - Invitados (Aislada)</option>
                          <option value="VLAN 99 (Cuarentena)">VLAN 99 - Cuarentena (Solo Parches)</option>
                        </select>
                        
                        <button style={styles.btnBlock} onClick={() => tomarAccion(disp.mac_address, disp.ip_address, disp.hostname, 'BLOQUEAR')}>
                          <i className="fa-solid fa-ban"></i> Drop Port
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic', fontWeight: '500' }}>
                        Gestionar en directorio <i className="fa-solid fa-arrow-down"></i>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}>
          <span>Directorio de Dispositivos de Red</span>
          <div style={{display: 'flex', gap: '10px'}}>
            <select 
              value={filtroEstado} 
              onChange={(e) => setFiltroEstado(e.target.value)} 
              style={{...styles.searchInput, width: '150px'}}
            >
              <option value="ACTIVOS">🟢 Activos</option>
              <option value="BLOQUEADOS">🔴 Bloqueados</option>
              <option value="RETIRADOS">⚪ Retirados (Historial)</option>
              <option value="TODOS">🌐 Ver Todos</option>
            </select>
            <input 
              type="text" 
              placeholder="Buscar por MAC, IP o Host..." 
              value={busquedaDirectorio} 
              onChange={(e) => setBusquedaDirectorio(e.target.value)} 
              style={styles.searchInput} 
            />
          </div>
        </div>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>MAC Address</th>
              <th style={styles.th}>Fabricante</th>
              <th style={styles.th}>Última IP / Host</th>
              {/* 4. AQUÍ AGREGAMOS LA CABECERA DE LA FECHA */}
              <th style={styles.th}>Detección</th>
              <th style={styles.th}>Permiso de Red</th>
              <th style={styles.th}>Segmento (VLAN)</th>
              <th style={styles.th}>Gestión</th>
            </tr>
          </thead>
          <tbody>
            {directorioFiltrado.length > 0 ? directorioFiltrado.map(dbDisp => (
              <tr key={dbDisp.id_dispositivo}>
                <td style={{...styles.td, fontFamily: 'monospace'}}>{dbDisp.mac_address}</td>
                <td style={{...styles.td, fontSize: '12px'}}>{dbDisp.fabricante}</td>
                <td style={styles.td}>
                  <div style={{fontWeight: 'bold'}}>{dbDisp.hostname}</div>
                  <div style={{fontSize: '11px', color: '#64748b'}}>{dbDisp.ip_address}</div>
                </td>
                
                {/* 4. AQUÍ RENDERIZAMOS LA FECHA CON FORMATO PROFESIONAL DE LA PAZ */}
                <td style={styles.td}>
                  <div style={{fontWeight: '600', color: '#334155'}}>
                    {dbDisp.fecha_deteccion ? new Date(dbDisp.fecha_deteccion).toLocaleTimeString('es-BO', {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                  </div>
                  <div style={{fontSize: '11px', color: '#64748b'}}>
                    {dbDisp.fecha_deteccion ? new Date(dbDisp.fecha_deteccion).toLocaleDateString('es-BO') : 'Sin registro'}
                  </div>
                </td>

                <td style={styles.td}>
                  {dbDisp.estado_acceso === 'APROBADO' ? 
                    <span style={styles.badgeApproved}><i className="fa-solid fa-shield-check"></i> APROBADO</span> : 
                   (dbDisp.estado_acceso === 'BLOQUEADO' ? 
                    <span style={styles.badgeBlocked}><i className="fa-solid fa-shield-xmark"></i> BLOQUEADO</span> :
                    <span style={styles.badgeArchived}><i className="fa-solid fa-box-archive"></i> RETIRADO</span>)
                  }
                </td>
                
                {/* 2. CELDA DE SEGMENTO EDITABLE */}
                <td style={styles.td}>
                  {dbDisp.estado_acceso === 'APROBADO' ? (
                    <select 
                      value={dbDisp.segmentacion_vlan || 'SIN ASIGNAR'}
                      onChange={(e) => tomarAccion(dbDisp.mac_address, dbDisp.ip_address, dbDisp.hostname, 'APROBAR', e.target.value)}
                      style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11px', outline: 'none', cursor: 'pointer', backgroundColor: '#f8fafc', fontWeight: 'bold', color: '#475569' }}
                    >
                      <option value="SIN ASIGNAR">Sin Asignar</option>
                      <option value="VLAN 10 (Corporativa)">VLAN 10 (Corporativa)</option>
                      <option value="VLAN 20 (Invitados)">VLAN 20 (Invitados)</option>
                      <option value="VLAN 99 (Cuarentena)">VLAN 99 (Cuarentena)</option>
                    </select>
                  ) : (
                    <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>
                      {dbDisp.segmentacion_vlan || 'SIN ASIGNAR'}
                    </span>
                  )}
                </td>

                <td style={styles.td}>
                  {dbDisp.estado_acceso !== 'RETIRADO' ? (
                    <>
                      {/* 3. BOTÓN ALTERNAR PASANDO LA VLAN ACTUAL */}
                      <button 
                        style={styles.btnOutline} 
                        onClick={() => tomarAccion(dbDisp.mac_address, dbDisp.ip_address, dbDisp.hostname, dbDisp.estado_acceso === 'APROBADO' ? 'BLOQUEAR' : 'APROBAR', dbDisp.segmentacion_vlan)}
                      >
                        <i className="fa-solid fa-rotate"></i> Alternar
                      </button>
                      <button style={styles.btnDelete} onClick={() => archivarDispositivo(dbDisp.mac_address, dbDisp.ip_address, dbDisp.hostname)} title="Archivar (Borrado Lógico)">
                        <i className="fa-solid fa-box-archive"></i>
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        style={styles.btnOutline} 
                        onClick={() => tomarAccion(dbDisp.mac_address, dbDisp.ip_address, dbDisp.hostname, 'APROBAR', 'VLAN 20 (Invitados)')}
                      >
                        <i className="fa-solid fa-trash-can-arrow-up"></i> Restaurar
                      </button>
                      <button style={styles.btnPurge} onClick={() => purgarDispositivo(dbDisp.id_dispositivo)} title="Destruir Registro Físicamente">
                        <i className="fa-solid fa-fire"></i> Purga
                      </button>
                    </>
                  )}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                  No se encontraron dispositivos en esta vista.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isExportModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContentReport}>
            <h2 style={{ margin: 0, color: '#111827', fontSize: '18px' }}>Auditoría de Endpoints (NAC)</h2>
            <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '10px' }}>Exporte el registro de hardware que ha interactuado con la red.</p>
            
            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-filter"></i> 1. Filtros de Detección</h3>
              
              <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                <div style={styles.inputGroup}>
                  <label style={{fontSize: '12px', color: '#64748b'}}>Término específico (MAC, Fabricante, Hostname o IP):</label>
                  <input type="text" value={repBusqueda} onChange={(e) => setRepBusqueda(e.target.value)} style={styles.input(false)} placeholder="Ej: Cisco, 192.168.10.5..." />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={styles.inputGroup}>
                    <label style={{fontSize: '12px', color: '#64748b'}}>Detectados Desde:</label>
                    <input type="date" max={hoy} value={repFechaDesde} onChange={(e) => setRepFechaDesde(e.target.value)} style={styles.input(false)} />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={{fontSize: '12px', color: '#64748b'}}>Hasta:</label>
                    <input type="date" min={repFechaDesde} max={hoy} value={repFechaHasta} onChange={(e) => setRepFechaHasta(e.target.value)} style={styles.input(false)} />
                  </div>
                </div>
                
                <div style={styles.inputGroup}>
                  <label style={{fontSize: '12px', color: '#64748b'}}>Filtrar por Estado de Vida:</label>
                  <select value={repEstado} onChange={(e) => setRepEstado(e.target.value)} style={styles.input(false)}>
                    <option value="TODOS">Todos los equipos</option>
                    <option value="APROBADO">🟢 Aprobados (Activos en Red)</option>
                    <option value="BLOQUEADO">🔴 Bloqueados (Intrusos)</option>
                    <option value="RETIRADO">⚪ Retirados (Archivados)</option>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={{fontSize: '12px', color: '#64748b'}}>Filtrar por Segmento (VLAN):</label>
                  <select value={repVlan} onChange={(e) => setRepVlan(e.target.value)} style={styles.input(false)}>
                    <option value="TODAS">Cualquier Segmento</option>
                    <option value="VLAN 10 (Corporativa)">Solo VLAN 10 (Corporativa)</option>
                    <option value="VLAN 20 (Invitados)">Solo VLAN 20 (Invitados)</option>
                    <option value="VLAN 99 (Cuarentena)">Solo VLAN 99 (Cuarentena)</option>
                    <option value="SIN ASIGNAR">Sin Asignar</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-table-columns"></i> 2. Datos a Exportar</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.mac} onChange={() => handleToggleCol('mac')} /><span style={styles.checkboxLabel}>MAC Address <span style={styles.checkboxWarning}>(Crítico)</span></span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.fabricante} onChange={() => handleToggleCol('fabricante')} /><span style={styles.checkboxLabel}>Fabricante OUI</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.ip} onChange={() => handleToggleCol('ip')} /><span style={styles.checkboxLabel}>IP Asignada</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.hostname} onChange={() => handleToggleCol('hostname')} /><span style={styles.checkboxLabel}>Hostname</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.fecha} onChange={() => handleToggleCol('fecha')} /><span style={styles.checkboxLabel}>Fecha Detección</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.estado} onChange={() => handleToggleCol('estado')} /><span style={styles.checkboxLabel}>Estado Vida</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.vlan} onChange={() => handleToggleCol('vlan')} /><span style={styles.checkboxLabel}>VLAN Asignada</span></label>
              </div>
            </div>

            {repErrorMsg && (
              <div style={{ marginTop: '15px', color: '#dc2626', fontSize: '13px', fontWeight: 'bold', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '4px', borderLeft: '4px solid #ef4444' }}>
                <i className="fa-solid fa-triangle-exclamation"></i> {repErrorMsg}
              </div>
            )}

            <div style={styles.modalActions}>
              <button type="button" onClick={() => {setIsExportModalOpen(false); setRepErrorMsg('');}} style={styles.cancelBtn}>Cancelar</button>
              <button type="button" onClick={procesarExportacion} style={{ ...styles.saveBtn, backgroundColor: '#10b981' }}>
                <i className="fa-solid fa-download"></i> Descargar Excel NAC
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}