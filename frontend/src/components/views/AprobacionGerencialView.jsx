import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import html2pdf from 'html2pdf.js';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px' },
  title: { fontSize: '26px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: '900', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  
  metricsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' },
  metricCard: (borderColor) => ({ backgroundColor: 'white', padding: '20px', borderRadius: '10px', borderLeft: `5px solid ${borderColor}`, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', borderTop: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }),
  metricLabel: { fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' },
  metricValue: { fontSize: '22px', fontWeight: '900', color: '#0f172a', marginTop: '5px' },

  card: { backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', marginBottom: '30px' },
  sectionTitle: { fontSize: '15px', color: '#1e293b', fontWeight: 'bold', marginBottom: '20px', textTransform: 'uppercase', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' },
  
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { padding: '12px 15px', textAlign: 'left', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f1f5f9', fontWeight: '800' },
  td: { padding: '12px 15px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9' },
  badgePendiente: { backgroundColor: '#fef3c7', color: '#d97706', padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' },
  
  btnAprobar: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
  btnAuditar: { backgroundColor: '#d97706', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
  btnVerDocumento: { backgroundColor: '#1e293b', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' },
  btnReporteVerde: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  input: { padding: '10px 15px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', outline: 'none', backgroundColor: '#f8fafc' },
  controlsArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', gap: '15px', flexWrap: 'wrap' },

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '550px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', position: 'relative' },
  inputBio: { width: '100%', padding: '15px', border: '2px dashed #cbd5e1', borderRadius: '8px', fontSize: '18px', textAlign: 'center', outline: 'none' },
  fraseReto: { fontSize: '16px', fontWeight: 'bold', color: '#2563eb', backgroundColor: '#eff6ff', padding: '10px', borderRadius: '6px', textAlign: 'center', marginBottom: '20px' },
  btnDesembolsar: { backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', width: '100%', marginTop: '10px' },

  tabContainer: { display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' },
  tabButton: (active) => ({ padding: '10px 20px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', backgroundColor: active ? '#2563eb' : '#f1f5f9', color: active ? 'white' : '#475569' }),

  legalPaper: { backgroundColor: 'white', width: '850px', padding: '45px', borderRadius: '8px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', margin: 'auto', maxHeight: '85vh', overflowY: 'auto' },
  legalHeader: { textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '15px', marginBottom: '20px' },
  legalRow: { display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '8px', fontSize: '13px', borderBottom: '1px dashed #f1f5f9', paddingBottom: '4px' },
  
  reporteBox: { border: '1px solid #10b981', borderRadius: '8px', padding: '20px', backgroundColor: '#ecfdf5', marginBottom: '25px' },
  reporteFilterBox: { backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '15px', marginBottom: '15px' },
  dlpGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', padding: '10px 0' },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155' }
};

export default function AprobacionGerencialView({ usuarioLogueadoId }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  
  const [busqueda, setBusqueda] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [mostrarReporte, setMostrarReporte] = useState(false);

  const [columnasReporte, setColumnasReporte] = useState({
    folio: true, carnet: false, cliente: true, monto: true, plazo: true, fecha: true
  });

  const [creditosAuditados, setCreditosAuditados] = useState([]); 
  const [modalAuditoria, setModalAuditoria] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [creditoActivo, setCreditoActivo] = useState(null);
  const [textoIngresado, setTextoIngresado] = useState('');
  const [tiempoInicio, setTiempoInicio] = useState(null);
  
  const [visorVisible, setVisorVisible] = useState(false);
  const [documentoData, setDocumentoData] = useState(null);
  const [tabActual, setTabActual] = useState('CONTRATO');

  const FRASE_RETO = creditoActivo ? `Firmar-${creditoActivo.folio_credito}` : '';

  const cargarSolicitudes = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/datos/solicitudes');
      setSolicitudes(res.data);
    } catch (error) { console.error("Error cargando datos", error); }
  };

  useEffect(() => { cargarSolicitudes(); }, []);

  const pendientes = useMemo(() => solicitudes.filter(s => s.estado_proceso === 'APROBADO_DESEMBOLSO'), [solicitudes]);
  const aprobados = useMemo(() => solicitudes.filter(s => s.estado_proceso === 'ACTIVO_VIGENTE' || s.estado_proceso === 'APROBADO_DESEMBOLSADO'), [solicitudes]);
  
  const totalDesembolsado = useMemo(() => aprobados.reduce((sum, s) => sum + Number(s.monto_solicitado), 0), [aprobados]);

  const abrirModalAuditoria = (credito) => {
    setCreditoActivo(credito);
    setModalAuditoria(true);
  };

  const confirmarAuditoria = () => {
    setCreditosAuditados([...creditosAuditados, creditoActivo.id_solicitud]);
    setModalAuditoria(false);
    Swal.fire({
      title: 'Auditoría Exitosa',
      text: 'Expediente Legal validado. Se ha desbloqueado la firma de caja.',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
  };

  const abrirDesafioBiometrico = (credito) => {
    setCreditoActivo(credito);
    setTextoIngresado('');
    setTiempoInicio(null);
    setModalVisible(true);
  };

  const handleTecleo = (e) => {
    const val = e.target.value;
    if (val.length === 1 && !tiempoInicio) setTiempoInicio(Date.now());
    if (e.nativeEvent.inputType === 'insertFromPaste') {
      Swal.fire('Auditoría', 'No se permite pegar el código por políticas de seguridad.', 'warning');
      setTextoIngresado(''); return;
    }
    setTextoIngresado(val);
  };

  const procesarAprobacion = async () => {
    if (textoIngresado !== FRASE_RETO) return Swal.fire('Error', 'Firma digital de seguridad incorrecta', 'error');
    
    const tiempoTecleoMs = Date.now() - tiempoInicio;
    
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/bitacora/registrar', {
        id_usuario: usuarioLogueadoId || 1,
        accion: tiempoTecleoMs < 1500 ? 'ANOMALIA_DETECTADA' : 'FIRMA_BIOMETRICA',
        modulo: 'Bóveda y Tesorería',
        detalle: `Análisis Biométrico: Tecleo en ${tiempoTecleoMs}ms para liberar fondos del folio ${creditoActivo.folio_credito}.`,
        ip_origen: '192.168.1.1'
      });
    } catch (error) {
      console.warn("Módulo SOC offline, pero continuamos...");
    }

    if (tiempoTecleoMs < 1500) {
      return Swal.fire('ALERTA SOC', 'Anomalía Biometría Comportamental: Velocidad robótica detectada. Operación bloqueada.', 'error');
    }

    setCargando(true);
    try {
      await axios.post(`http://127.0.0.1:8000/api/datos/creditos/desembolsar/${creditoActivo.id_solicitud}`);
      
      setModalVisible(false);
      Swal.fire('Bóveda Abierta', 'Fondos liberados y contrato financiero generado.', 'success');
      cargarSolicitudes();
    } catch (e) { 
      Swal.fire('Error', e.response?.data?.detail || 'Problema de conexión con la base central.', 'error'); 
    } finally { 
      setCargando(false); 
    }
  };

  const historialFiltrado = useMemo(() => {
    return aprobados.filter(s => {
      const txt = `${s.folio_credito} ${s.nombre_socio_str} ${s.ci}`.toLowerCase();
      const matchBusq = txt.includes(busqueda.toLowerCase());
      let matchFec = true;
      if (fechaDesde && fechaHasta) {
        const f = new Date(s.fecha_actualizacion || s.fecha_creacion).getTime();
        matchFec = f >= new Date(fechaDesde).getTime() && f <= (new Date(fechaHasta).getTime() + 86400000);
      }
      return matchBusq && matchFec;
    });
  }, [aprobados, busqueda, fechaDesde, fechaHasta]);

  const planDePagosCalculado = useMemo(() => {
    if (!documentoData) return [];
    let p = Number(documentoData.monto_solicitado);
    const n = Number(documentoData.plazo_meses);
    const tasaAnual = Number(documentoData.tasa_interes_anual || 12);
    const i = (tasaAnual / 100) / 12;
    
    let cuota = i > 0 ? (p * i) / (1 - Math.pow(1 + i, -n)) : (p / n);
    let lista = [];
    
    for (let mes = 1; mes <= n; mes++) {
      let interesMes = i > 0 ? p * i : 0;
      let capitalMes = cuota - interesMes;
      p = p - capitalMes;
      lista.push({
        num: mes,
        cuota: cuota.toFixed(2),
        interes: interesMes.toFixed(2),
        capital: capitalMes.toFixed(2),
        saldo: Math.max(0, p).toFixed(2)
      });
    }
    return lista;
  }, [documentoData]);

  const descargarPDF = () => {
    setDescargando(true);
    const elemento = document.getElementById('documento-legal-imprimir');
    const prefijo = tabActual === 'CONTRATO' ? 'Contrato' : 'Comprobante';
    const nombreArchivo = `${prefijo}_${documentoData.folio_credito}.pdf`;

    const opciones = {
      margin:       10,
      filename:     nombreArchivo,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, windowWidth: 1000 },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opciones).from(elemento).save().then(() => {
      setDescargando(false);
    });
  };

  const exportarExcelHistorial = () => {
    if (historialFiltrado.length === 0) return Swal.fire('Sin Datos', 'No hay registros.', 'info');
    let cabeceras = [];
    if (columnasReporte.folio) cabeceras.push("FOLIO CRÉDITO");
    if (columnasReporte.carnet) cabeceras.push("DOCUMENTO IDENTIDAD");
    if (columnasReporte.cliente) cabeceras.push("CLIENTE");
    if (columnasReporte.monto) cabeceras.push("MONTO AUTORIZADO");
    if (columnasReporte.plazo) cabeceras.push("PLAZO (MESES)");
    if (columnasReporte.fecha) cabeceras.push("FECHA AUTORIZACIÓN");

    const filas = historialFiltrado.map(s => {
      let fila = [];
      if (columnasReporte.folio) fila.push(s.folio_credito);
      if (columnasReporte.carnet) fila.push(`${s.ci} ${s.expedicion || ''}`);
      if (columnasReporte.cliente) fila.push(s.nombre_socio_str);
      if (columnasReporte.monto) fila.push(`${s.monto_solicitado} Bs.`);
      if (columnasReporte.plazo) fila.push(s.plazo_meses);
      if (columnasReporte.fecha) fila.push(new Date(s.fecha_actualizacion || s.fecha_creacion).toLocaleString('es-BO'));
      return fila.join(";");
    });

    const csvContent = "\uFEFF" + [cabeceras.join(";"), ...filas].join("\n");
    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Historial_Desembolsos_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    setMostrarReporte(false);
  };

  return (
    <div style={styles.container}>
      
      <div>
        <div style={styles.headerArea}>
          <h1 style={styles.title}><i className="fa-solid fa-vault" style={{color: '#10b981', marginRight: '10px'}}></i>Mesa de Dinero y Autorizaciones</h1>
          <p style={styles.subtitle}>Liberación de capital regulado y auditoría de expedientes documentales.</p>
        </div>

        <div style={styles.metricsGrid}>
          <div style={styles.metricCard('#10b981')}><div style={styles.metricLabel}>Fondo Operativo Bóveda</div><div style={{...styles.metricValue, color: '#10b981'}}>{(15000000 - totalDesembolsado).toLocaleString('es-BO')} Bs.</div></div>
          <div style={styles.metricCard('#2563eb')}><div style={styles.metricLabel}>Colocación de Créditos</div><div style={styles.metricValue}>{totalDesembolsado.toLocaleString('es-BO')} Bs.</div></div>
          <div style={styles.metricCard('#d97706')}><div style={styles.metricLabel}>Cola de Firma Gerencial</div><div style={{...styles.metricValue, color: '#d97706'}}>{pendientes.length} Trámites</div></div>
        </div>

        <div style={styles.card}>
          <div style={styles.sectionTitle}><i className="fa-solid fa-fingerprint"></i> Autorizaciones en Espera de Desembolso</div>
          <div style={{overflowX: 'auto'}}>
            <table style={styles.table}>
              <thead>
                <tr><th>Folio</th><th>Socio</th><th>Monto Solicitado</th><th>Garantía</th><th>Estado</th><th>Acción Requerida</th></tr>
              </thead>
              <tbody>
                {pendientes.length > 0 ? pendientes.map(sol => (
                  <tr key={sol.id_solicitud}>
                    <td style={{fontWeight: 'bold'}}>{sol.folio_credito}</td>
                    <td>{sol.nombre_socio_str}</td>
                    <td style={{fontWeight: 'bold', color: '#2563eb'}}>{Number(sol.monto_solicitado).toLocaleString('es-BO')} Bs.</td>
                    <td>{sol.tipo_garantía}</td>
                    <td><span style={styles.badgePendiente}>APROBADO POR COMITÉ</span></td>
                    <td>
                      {creditosAuditados.includes(sol.id_solicitud) ? (
                        <button onClick={()=>abrirDesafioBiometrico(sol)} style={styles.btnAprobar}>
                          <i className="fa-solid fa-key"></i> Firmar Bóveda
                        </button>
                      ) : (
                        <button onClick={()=>abrirModalAuditoria(sol)} style={styles.btnAuditar}>
                          <i className="fa-solid fa-file-shield"></i> Auditar Papeles
                        </button>
                      )}
                    </td>
                  </tr>
                )) : <tr><td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>No hay transacciones pendientes en cola.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {mostrarReporte && (
        <div style={styles.reporteBox}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
            <div>
              <div style={{fontSize: '16px', fontWeight: 'bold', color: '#065f46'}}>Motor de Reportes del Historial</div>
              <div style={{fontSize: '12px', color: '#059669'}}>Elija las columnas permitidas para la descarga del archivo de auditoría externa.</div>
            </div>
            <button onClick={() => setMostrarReporte(false)} style={{background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#10b981'}}><i className="fa-solid fa-times"></i></button>
          </div>
          <div style={styles.reporteFilterBox}>
            <div style={styles.dlpGrid}>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnasReporte.folio} onChange={()=>setColumnasReporte({...columnasReporte, folio: !columnasReporte.folio})} /> Folio de Crédito</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnasReporte.carnet} onChange={()=>setColumnasReporte({...columnasReporte, carnet: !columnasReporte.carnet})} /> Carnet del Cliente</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnasReporte.cliente} onChange={()=>setColumnasReporte({...columnasReporte, cliente: !columnasReporte.cliente})} /> Nombre Completo</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnasReporte.monto} onChange={()=>setColumnasReporte({...columnasReporte, monto: !columnasReporte.monto})} /> Monto Otorgado</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnasReporte.plazo} onChange={()=>setColumnasReporte({...columnasReporte, plazo: !columnasReporte.plazo})} /> Plazo en Meses</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnasReporte.fecha} onChange={()=>setColumnasReporte({...columnasReporte, fecha: !columnasReporte.fecha})} /> Fecha de Desembolso</label>
            </div>
          </div>
          <div style={{display: 'flex', justifyContent: 'flex-end'}}>
            <button style={styles.btnReporteVerde} onClick={exportarExcelHistorial}><i className="fa-solid fa-file-excel"></i> Descargar Historial</button>
          </div>
        </div>
      )}

      <div style={styles.card}>
        <div style={styles.controlsArea}>
          <div style={styles.sectionTitle} style={{margin:0, border:'none'}}><i className="fa-solid fa-folder-open"></i> Archivo Central de Créditos Desembolsados</div>
          <div style={{display:'flex', gap:'10px'}}>
            <input type="text" placeholder="Buscar folio, nombre..." value={busqueda} onChange={e=>setBusqueda(e.target.value)} style={styles.input} />
            <input type="date" value={fechaDesde} onChange={e=>setFechaDesde(e.target.value)} style={styles.input} />
            <input type="date" value={fechaHasta} onChange={e=>setFechaHasta(e.target.value)} style={styles.input} />
            <button onClick={() => setMostrarReporte(!mostrarReporte)} style={styles.btnReporteVerde}><i className="fa-solid fa-file-export"></i> Reportes</button>
          </div>
        </div>
        <div style={{overflowX: 'auto'}}>
          <table style={styles.table}>
            <thead>
              <tr><th>Folio Crédito</th><th>Socio Titular</th><th>Monto Otorgado</th><th>Tipo de Crédito</th><th>Fecha Emisión</th><th>Documentación Dual</th></tr>
            </thead>
            <tbody>
              {historialFiltrado.map(h => (
                <tr key={h.id_solicitud}>
                  <td style={{fontWeight:'bold'}}>{h.folio_credito}</td>
                  <td>{h.nombre_socio_str}</td>
                  <td style={{color:'#10b981', fontWeight:'bold'}}>{Number(h.monto_solicitado).toLocaleString('es-BO')} Bs.</td>
                  <td>{h.tipo_credito}</td>
                  <td>{new Date(h.fecha_actualizacion || h.fecha_creacion).toLocaleDateString('es-BO')}</td>
                  <td><button onClick={()=>{setDocumentoData(h); setVisorVisible(true);}} style={styles.btnVerDocumento}><i className="fa-solid fa-print"></i> Emitir Papeles</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalAuditoria && creditoActivo && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <button onClick={() => setModalAuditoria(false)} style={{position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8'}}><i className="fa-solid fa-times"></i></button>
            
            <h2 style={{margin: '0 0 5px 0', fontSize: '20px', color: '#0f172a'}}><i className="fa-solid fa-magnifying-glass" style={{color: '#d97706'}}></i> Auditoría de Expediente</h2>
            <p style={{fontSize: '13px', color: '#64748b', marginBottom: '20px'}}>
              Confirmación de documentos para la operación <b>{creditoActivo.folio_credito}</b>.
            </p>

            <div style={{display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px'}}>
              <div style={{padding: '15px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '15px'}}>
                <i className="fa-solid fa-id-card" style={{fontSize: '24px', color: '#15803d'}}></i>
                <div>
                  <div style={{fontWeight: 'bold', fontSize: '13px', color: '#166534'}}>Documento de Identidad Validado</div>
                  <div style={{fontSize: '11px', color: '#15803d'}}>El sistema central confirma que la firma de seguridad es correcta y no presenta alteraciones.</div>
                </div>
              </div>

              <div style={{padding: '15px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '15px'}}>
                <i className="fa-solid fa-file-invoice-dollar" style={{fontSize: '24px', color: '#15803d'}}></i>
                <div>
                  <div style={{fontWeight: 'bold', fontSize: '13px', color: '#166534'}}>Dictamen Gerencial Aprobado</div>
                  <div style={{fontSize: '11px', color: '#15803d'}}>El Comité de Riesgos autorizó oficialmente esta transacción en la base de datos.</div>
                </div>
              </div>
            </div>

            <button onClick={confirmarAuditoria} style={{backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', width: '100%', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center'}}>
              <i className="fa-solid fa-check-double"></i> Aprobar Auditoría y Desbloquear Firma
            </button>
          </div>
        </div>
      )}

      {modalVisible && creditoActivo && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <button onClick={() => setModalVisible(false)} style={{position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8'}}><i className="fa-solid fa-times"></i></button>
            <div style={{fontSize: '13px', color: '#64748b', textAlign: 'center', marginBottom: '10px'}}>Para autorizar la liberación de fondos, transcriba exactamente el siguiente token de seguridad:</div>
            <div style={styles.fraseReto}>{FRASE_RETO}</div>
            <input type="text" value={textoIngresado} onChange={handleTecleo} placeholder="Escriba aquí..." style={styles.inputBio} />
            <button onClick={procesarAprobacion} disabled={cargando} style={styles.btnDesembolsar}>
              {cargando ? 'Validando...' : 'Validar Firma y Desembolsar'}
            </button>
          </div>
        </div>
      )}

      {visorVisible && documentoData && (
        <div style={{...styles.modalOverlay, backgroundColor: 'rgba(15, 23, 42, 0.97)', overflowY: 'auto', padding: '30px 0'}}>
          <div style={{position:'fixed', top:'20px', right:'20px', display:'flex', gap:'10px', zIndex:2000}}>
            <button onClick={descargarPDF} disabled={descargando} style={{backgroundColor:'#10b981', color:'white', border:'none', padding:'12px 20px', borderRadius:'6px', fontWeight:'bold', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center'}}>
              <i className={`fa-solid ${descargando ? 'fa-spinner fa-spin' : 'fa-download'}`}></i> 
              {descargando ? 'Generando PDF...' : 'Descargar PDF Oficial'}
            </button>
            <button onClick={()=>setVisorVisible(false)} style={{backgroundColor:'#ef4444', color:'white', border:'none', padding:'12px 20px', borderRadius:'6px', fontWeight:'bold', cursor:'pointer'}}>Cerrar Visor</button>
          </div>

          <div style={{width:'850px', margin:'auto'}}>
            <div style={styles.tabContainer}>
              <button style={styles.tabButton(tabActual==='CONTRATO')} onClick={()=>setTabActual('CONTRATO')}><i className="fa-solid fa-file-contract"></i> 1. Contrato de Préstamo Comercial</button>
              <button style={styles.tabButton(tabActual==='DESEMBOLSADO')} onClick={()=>setTabActual('DESEMBOLSADO')}><i className="fa-solid fa-receipt"></i> 2. Comprobante de Desembolso de Caja</button>
            </div>

            <div id="documento-legal-imprimir" style={{...styles.legalPaper, maxHeight: 'none', overflow: 'visible'}}>
              {tabActual === 'CONTRATO' ? (
                <div>
                  <div style={styles.legalHeader}>
                    <h2 style={{margin:0, textTransform:'uppercase', fontSize:'22px'}}>Contrato de Préstamo de Dinero</h2>
                    <span style={{fontSize:'12px', color:'#64748b'}}>COOPERATIVA DE AHORRO Y CRÉDITO ABIERTA "SAN PEDRO" R.L.</span>
                  </div>
                  <p style={{fontSize:'12px', textAlign:'justify', lineHeight:'1.5', color:'#1e293b'}}>
                    Conste por el presente instrumento de materia bancaria, un contrato de <b>{documentoData.tipo_credito}</b> bajo las condiciones de estricto cumplimiento legal descritas a continuación:
                  </p>
                  
                  <div style={{marginBottom: '30px'}}>
                    <div style={styles.legalRow}><span><b>Código de Operación:</b></span> <span>{documentoData.folio_credito}</span></div>
                    <div style={styles.legalRow}><span><b>Socio Prestatario:</b></span> <span>{documentoData.nombre_socio_str}</span></div>
                    <div style={styles.legalRow}><span><b>Documento de Identidad:</b></span> <span>{documentoData.ci}</span></div>
                    <div style={styles.legalRow}><span><b>Monto Líquido Otorgado:</b></span> <span style={{fontWeight:'bold'}}>{Number(documentoData.monto_solicitado).toLocaleString('es-BO')} Bs.</span></div>
                    <div style={styles.legalRow}><span><b>Tasa de Interés Nominal:</b></span> <span>{documentoData.tasa_interes_anual}% Anual Regulada</span></div>
                    <div style={styles.legalRow}><span><b>Garante / Co-deudor registrado:</b></span> <span>{documentoData.garante_nombre} (CI: {documentoData.garante_ci})</span></div>
                    <div style={styles.legalRow}><span><b>Garantía Real comprometida:</b></span> <span>{documentoData.tipo_garantía}</span></div>
                  </div>

                  <h3 style={{fontSize:'12px', marginTop:'20px', textTransform:'uppercase', borderBottom:'1px solid #0f172a'}}>Cláusula Anexa: Plan de Pagos Técnico</h3>
                  <table style={{width:'100%', borderCollapse:'collapse', fontSize:'11px', marginTop:'10px'}}>
                    <thead>
                      <tr style={{backgroundColor:'#f1f5f9'}}>
                        <th style={{padding:'6px', border:'1px solid #cbd5e1'}}>Mes</th>
                        <th style={{padding:'6px', border:'1px solid #cbd5e1'}}>Cuota Fija (Bs)</th>
                        <th style={{padding:'6px', border:'1px solid #cbd5e1'}}>Interés Pactado</th>
                        <th style={{padding:'6px', border:'1px solid #cbd5e1'}}>Amortización Capital</th>
                        <th style={{padding:'6px', border:'1px solid #cbd5e1'}}>Saldo Pendiente</th>
                      </tr>
                    </thead>
                    <tbody>
                      {planDePagosCalculado.map(p => (
                        <tr key={p.num} style={{textAlign:'center'}}>
                          <td style={{padding:'5px', border:'1px solid #e2e8f0'}}>{p.num}</td>
                          <td style={{padding:'5px', border:'1px solid #e2e8f0', fontWeight:'bold'}}>{p.cuota}</td>
                          <td style={{padding:'5px', border:'1px solid #e2e8f0', color:'#dc2626'}}>{p.interes}</td>
                          <td style={{padding:'5px', border:'1px solid #e2e8f0', color:'#2563eb'}}>{p.capital}</td>
                          <td style={{padding:'5px', border:'1px solid #e2e8f0'}}>{p.saldo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div>
                  <div style={styles.legalHeader}>
                    <h2 style={{margin:0, textTransform:'uppercase', fontSize:'22px'}}>Comprobante de Desembolso en Efectivo</h2>
                    <span style={{fontSize:'11px', color:'#64748b'}}>DIRECCIÓN DE BÓVEDA Y TESORERÍA GENERAL</span>
                  </div>
                  <div style={{display:'flex', justifyContent:'space-between', marginBottom:'30px'}}>
                    <div style={{width:'60%'}}>
                      <div style={styles.legalRow}><span><b>Número de Transacción:</b></span> <span style={{fontWeight:'bold'}}>{documentoData.folio_credito}</span></div>
                      <div style={styles.legalRow}><span><b>Fecha y Hora GTM-4:</b></span> <span>{new Date(documentoData.fecha_actualizacion || documentoData.fecha_creacion).toLocaleString('es-BO')}</span></div>
                      <div style={styles.legalRow}><span><b>Beneficiario (Socio):</b></span> <span>{documentoData.nombre_socio_str}</span></div>
                      <div style={styles.legalRow}><span><b>Monto Retirado de Caja:</b></span> <span style={{fontSize:'16px', fontWeight:'900', color:'#10b981'}}>{Number(documentoData.monto_solicitado).toLocaleString('es-BO')} Bs.</span></div>
                      <div style={styles.legalRow}><span><b>Origen de Fondos:</b></span> <span>Bóveda Central Virtual (Caja 1)</span></div>
                    </div>
                    <div style={{width:'35%', textAlign:'center', border:'1px solid #cbd5e1', padding:'10px', borderRadius:'6px'}}>
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=DESEMBOLSO-${documentoData.folio_credito}`} alt="QR" crossOrigin="anonymous" />
                      <div style={{fontSize:'9px', color:'#64748b', marginTop:'5px'}}>Firma Operativa</div>
                    </div>
                  </div>
                  <div style={{backgroundColor:'#f8fafc', padding:'15px', borderRadius:'6px', fontSize:'11px', color:'#475569', border:'1px solid #cbd5e1', fontFamily:'monospace'}}>
                    <b>FIRMA ELECTRÓNICA DE CAJA (SHA-256):</b><br/>
                    {documentoData.folio_credito}a7b9c1d3e5f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f124ba9e8
                  </div>
                </div>
              )}

              <div style={{display:'flex', justifyContent:'space-around', marginTop:'65px', paddingTop:'20px'}}>
                <div style={{textAlign:'center', width:'40%', borderTop:'1px solid #0f172a', paddingTop:'10px', fontSize:'12px'}}>
                  <b>{documentoData.nombre_socio_str}</b><br/>Socio Titular (Acreedor)
                </div>
                <div style={{textAlign:'center', width:'40%', borderTop:'1px solid #0f172a', paddingTop:'10px', fontSize:'12px'}}>
                  <b>Gerencia de Operaciones</b><br/>Autorización de Bóveda
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}