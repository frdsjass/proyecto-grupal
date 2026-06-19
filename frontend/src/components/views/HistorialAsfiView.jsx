import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import html2pdf from 'html2pdf.js';

const styles = {
  container: { padding: '30px', maxWidth: '1300px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  title: { fontSize: '26px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: '900', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  card: { backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' },
  sectionTitle: { fontSize: '16px', color: '#1e293b', fontWeight: 'bold', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { padding: '15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800' },
  td: { padding: '15px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle', wordBreak: 'break-word' },
  
  badge: (estado) => {
    let bg = '#fef2f2', col = '#b91c1c', border = '#fecaca'; 
    if (estado === 'Válido') { bg = '#dcfce7'; col = '#15803d'; border = '#bbf7d0'; }
    if (estado === 'Pendiente') { bg = '#fef3c7'; col = '#d97706'; border = '#fde68a'; }
    return { backgroundColor: bg, color: col, padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: `1px solid ${border}`, display: 'inline-block' };
  },

  actionBtn: (color, bg) => ({ backgroundColor: bg, color: color, border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'inline-flex', gap: '5px', alignItems: 'center', marginRight: '8px' }),
  
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', zIndex: 1000, overflowY: 'auto', padding: '40px 20px' },
  modalCenter: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100, backdropFilter: 'blur(4px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '550px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', position: 'relative' },
  inputBio: { width: '100%', padding: '15px', border: '2px dashed #cbd5e1', borderRadius: '8px', fontSize: '18px', textAlign: 'center', outline: 'none' },
  fraseReto: { fontSize: '16px', fontWeight: 'bold', color: '#2563eb', backgroundColor: '#eff6ff', padding: '10px', borderRadius: '6px', textAlign: 'center', marginBottom: '20px' },
  btnDesembolsar: { backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', width: '100%', marginTop: '10px' },
  
  closeBtn: { position: 'fixed', top: '20px', right: '30px', background: '#ef4444', border: 'none', color: 'white', width: '40px', height: '40px', borderRadius: '50%', fontSize: '20px', cursor: 'pointer', zIndex: 1001, boxShadow: '0 4px 6px rgba(0,0,0,0.3)' },
  
  legalDocument: { backgroundColor: 'white', padding: '50px 60px', width: '210mm', minHeight: '297mm', margin: '0 auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', borderRadius: '4px', position: 'relative' },
  docHeader: { display: 'flex', justifyContent: 'space-between', borderBottom: '4px double #0f172a', paddingBottom: '25px', marginBottom: '25px' },
  docTitle: { fontSize: '22px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase', margin: '0 0 5px 0', letterSpacing: '1px' },
  docSubtitle: { fontSize: '12px', color: '#475569', textTransform: 'uppercase', letterSpacing: '2px', margin: 0, fontWeight: 'bold' },
  hashBox: { backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', padding: '15px', borderRadius: '6px', fontFamily: 'monospace', fontSize: '11px', color: '#0f172a', width: '100%', wordBreak: 'break-all', marginBottom: '25px', borderLeft: '5px solid #10b981', display: 'flex', alignItems: 'center', gap: '15px' },
  
  btnPdf: { backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', display: 'inline-flex', alignItems: 'center', gap: '8px' },
  btnCsv: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', display: 'inline-flex', alignItems: 'center', gap: '8px', marginLeft: '15px' },
  controlsArea: { textAlign: 'center', marginBottom: '20px', backgroundColor: '#1e293b', padding: '15px', borderRadius: '8px', position: 'sticky', top: 0, zIndex: 10 }
};

export default function HistorialAsfiView({ idRolUsuario }) {
  const [historial, setHistorial] = useState([]);
  const [reporteLegalVisor, setReporteLegalVisor] = useState(null);
  const [generandoPDF, setGenerandoPDF] = useState(false);

  // ESTADOS BIOMÉTRICOS ASFI
  const [modalFirma, setModalFirma] = useState(false);
  const [reporteAprobar, setReporteAprobar] = useState(null);
  const [textoIngresado, setTextoIngresado] = useState('');
  const [tiempoInicio, setTiempoInicio] = useState(null);
  const [procesandoFirma, setProcesandoFirma] = useState(false);

  const DOMINIO_PUBLICO = "https://soc-sanpedro.com/validar?hash=";

  const cargarHistorial = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/datos/reportes/asfi_forense');
      const dataLimpia = res.data.map(h => ({
        ...h,
        estado: h.estado === 'Íntegro' ? 'Válido' : (h.estado === 'Pendiente' ? 'Pendiente' : 'Anulado')
      }));
      setHistorial(dataLimpia);
    } catch (error) { console.error("Error", error); }
  };

  useEffect(() => { cargarHistorial(); }, []);

  const abrirPDF = async (hash) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/datos/reportes/asfi_forense/validar/${hash}`);
      const certData = res.data.datos;
      const evidenciaArray = typeof certData.evidencia_raw === 'string' ? JSON.parse(certData.evidencia_raw) : certData.evidencia_raw;
      setReporteLegalVisor({ ...certData, evidencia_forense: evidenciaArray });
    } catch (error) { Swal.fire('Error', 'No se pudo recuperar el documento.', 'error'); }
  };

  const irAlValidador = (hash) => {
    const url = `${window.location.origin}/validar?hash=${hash}`;
    window.open(url, '_blank');
  };

  const revocarCertificado = async (folio) => {
    const confirm = await Swal.fire({ title: '¿Anular Reporte?', text: 'El reporte será marcado como anulado permanentemente.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33' });
    if (confirm.isConfirmed) {
      try {
        await axios.put(`http://127.0.0.1:8000/api/datos/reportes/asfi_forense/revocar/${folio}`);
        Swal.fire('Anulado', 'Reporte anulado con éxito.', 'success');
        cargarHistorial();
      } catch (error) { Swal.fire('Error', 'Fallo al anular.', 'error'); }
    }
  };

  // --- LÓGICA BIOMÉTRICA DE APROBACIÓN ---
  const abrirDesafioFirma = (cert) => {
    setReporteAprobar(cert);
    setTextoIngresado('');
    setTiempoInicio(null);
    setModalFirma(true);
  };

  const FRASE_RETO = reporteAprobar ? `Certificar-${reporteAprobar.folio}` : '';

  const handleTecleo = (e) => {
    const val = e.target.value;
    if (val.length === 1 && !tiempoInicio) setTiempoInicio(Date.now());
    if (e.nativeEvent.inputType === 'insertFromPaste') {
      Swal.fire('Auditoría', 'No se permite pegar el código por políticas de seguridad.', 'warning');
      setTextoIngresado(''); return;
    }
    setTextoIngresado(val);
  };

  const procesarFirma = async () => {
    if (textoIngresado !== FRASE_RETO) return Swal.fire('Error', 'Firma digital incorrecta', 'error');
    const tiempoTecleoMs = Date.now() - tiempoInicio;
    
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/bitacora/registrar', {
        id_usuario: idRolUsuario || 1,
        accion: tiempoTecleoMs < 1500 ? 'ANOMALIA_DETECTADA' : 'FIRMA_BIOMETRICA',
        modulo: 'Cumplimiento ASFI',
        detalle: `Autorización de Reporte Regulatorio ASFI (Folio: ${reporteAprobar.folio}). Biometría: ${tiempoTecleoMs}ms.`,
        ip_origen: '192.168.1.1'
      });
    } catch (error) { console.warn("No se pudo conectar a la bitácora."); }

    if (tiempoTecleoMs < 1500) {
      return Swal.fire('ALERTA SOC', 'Anomalía Geométrica detectada. Operación bloqueada.', 'error');
    }

    setProcesandoFirma(true);
    try {
      await axios.put(`http://127.0.0.1:8000/api/datos/reportes/asfi_forense/aprobar/${reporteAprobar.folio}`);
      Swal.fire('Aprobado', 'El reporte ha sido autorizado exitosamente por Administración.', 'success');
      setModalFirma(false);
      cargarHistorial();
    } catch (error) { 
      Swal.fire('Error', 'Fallo de conexión al intentar aprobar.', 'error'); 
    } finally { 
      setProcesandoFirma(false); 
    }
  };

  // --- PDF DUAL Y PROFESIONAL ---
  const isCrediticio = reporteLegalVisor && reporteLegalVisor.evidencia_forense.length > 0 && reporteLegalVisor.evidencia_forense[0].folio_credito !== undefined;

  const descargarPDFReal = () => {
    setGenerandoPDF(true);
    const elemento = document.getElementById('documento-para-pdf');
    
    const opciones = {
      margin:       0, 
      filename:     `ASFI_${reporteLegalVisor.folio}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true, windowWidth: 1000 }, 
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opciones).from(elemento).save().then(() => {
      setGenerandoPDF(false);
    });
  };

  const descargarCSV = () => {
    if (!reporteLegalVisor || reporteLegalVisor.evidencia_forense.length === 0) return;
    const separador = ";";
    
    const cabeceras = isCrediticio 
      ? ["FECHA DE DESEMBOLSO", "FOLIO DE OPERACIÓN", "CLIENTE ASIGNADO", "CAPITAL DESEMBOLSADO"]
      : ["FECHA Y HORA", "TIPO DE EVENTO", "ORIGEN/USUARIO", "DETALLE TÉCNICO", "SEVERIDAD"];

    const filas = reporteLegalVisor.evidencia_forense.map(ev => {
      if (isCrediticio) {
        return [
          new Date(ev.fecha_actualizacion || ev.fecha_creacion).toLocaleString('es-BO'),
          ev.folio_credito, ev.nombre_socio_str, `${ev.monto_solicitado} Bs.`
        ].join(separador);
      } else {
        return [
          new Date(ev.fecha_hora || ev.fecha).toLocaleString('es-BO'),
          ev.accion || ev.tipo_evento, "192.168.1.1", ev.detalle || ev.origen, ev.severidad
        ].join(separador);
      }
    });

    const metaInfo = [
      `FOLIO:;${reporteLegalVisor.folio}`,
      `EMISIÓN:;${new Date(reporteLegalVisor.fecha_emision).toLocaleString('es-BO')}`,
      `HASH SHA-256:;${reporteLegalVisor.firma_hash}`,
      `ESTADO:;${reporteLegalVisor.estado}`, "",
      cabeceras.join(separador)
    ];

    const csvContent = "\uFEFF" + [...metaInfo, ...filas].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Dataset_${reporteLegalVisor.folio}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <div style={styles.container}>
        <div style={styles.headerArea}>
          <div>
            <h1 style={styles.title}><i className="fa-solid fa-folder-open" style={{color: '#8b5cf6', marginRight: '10px'}}></i>Repositorio de Auditorías</h1>
            <p style={styles.subtitle}>Historial auditable de reportes de seguridad y validaciones gerenciales.</p>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.sectionTitle}><i className="fa-solid fa-list-check"></i> Reportes Emitidos y en Revisión</div>
          <div style={{overflowX: 'auto'}}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Folio</th>
                  <th style={styles.th}>Emisión</th>
                  <th style={styles.th}>Rango Evaluado</th>
                  <th style={styles.th}>Firma Digital</th>
                  <th style={styles.th}>Estado</th>
                  <th style={styles.th}>Acciones de Control</th>
                </tr>
              </thead>
              <tbody>
                {historial.length > 0 ? historial.map(cert => (
                  <tr key={cert.id_certificado} style={{backgroundColor: cert.estado === 'Anulado' ? '#fef2f2' : (cert.estado === 'Pendiente' ? '#fdf8e8' : 'transparent')}}>
                    <td style={{...styles.td, fontWeight: '900', color: '#0f172a'}}>{cert.folio}</td>
                    <td style={styles.td}>
                      <div style={{fontWeight: 'bold', color: '#334155'}}>{new Date(cert.fecha_emision).toLocaleDateString('es-BO')}</div>
                      <div style={{fontSize: '11px', color: '#64748b'}}>@{cert.oficial_solicitante}</div>
                    </td>
                    <td style={{...styles.td, fontSize: '11px'}}>{cert.periodo_evaluado}</td>
                    <td style={{...styles.td, fontFamily: 'monospace', color: '#2563eb', fontSize: '11px'}}>
                      {cert.estado === 'Pendiente' ? 'En espera de sellado...' : `${cert.firma_hash.substring(0, 15)}...`}
                    </td>
                    <td style={styles.td}><span style={styles.badge(cert.estado)}>{cert.estado}</span></td>
                    <td style={styles.td}>
                      
                      {cert.estado === 'Pendiente' && (
                        <>
                          {Number(idRolUsuario) === 13 ? (
                            <>
                              <button onClick={() => abrirDesafioFirma(cert)} style={styles.actionBtn('white', '#2563eb')} title="Aprobar Reporte">
                                <i className="fa-solid fa-signature"></i> Aprobar
                              </button>
                              <button onClick={() => revocarCertificado(cert.folio)} style={styles.actionBtn('#dc2626', '#fee2e2')} title="Rechazar Borrador">
                                <i className="fa-solid fa-trash"></i>
                              </button>
                            </>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic' }}>
                              <i className="fa-solid fa-hourglass-half"></i> Pendiente por Administración
                            </span>
                          )}
                        </>
                      )}

                      {cert.estado !== 'Pendiente' && (
                        <button onClick={() => abrirPDF(cert.firma_hash)} style={styles.actionBtn('#1e293b', '#f1f5f9')}><i className="fa-solid fa-file-pdf"></i> Ver</button>
                      )}
                      
                      {cert.estado === 'Válido' && (
                        <>
                          <button onClick={() => irAlValidador(cert.firma_hash)} style={styles.actionBtn('#16a34a', '#dcfce7')}><i className="fa-solid fa-globe"></i> Validar</button>
                          {Number(idRolUsuario) === 13 && (
                            <button onClick={() => revocarCertificado(cert.folio)} style={styles.actionBtn('#dc2626', '#fee2e2')} title="Anular"><i className="fa-solid fa-ban"></i></button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                )) : (<tr><td colSpan="6" style={{padding: '30px', textAlign: 'center', color: '#64748b'}}>No se han emitido reportes ni borradores.</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalFirma && reporteAprobar && (
        <div style={styles.modalCenter}>
          <div style={styles.modalContent}>
            <button onClick={() => setModalFirma(false)} style={styles.closeBtn}><i className="fa-solid fa-times"></i></button>
            <div style={{fontSize: '13px', color: '#64748b', textAlign: 'center', marginBottom: '10px'}}>
              Para sellar el documento ASFI, transcriba exactamente el siguiente token de seguridad:
            </div>
            <div style={styles.fraseReto}>{FRASE_RETO}</div>
            <input type="text" value={textoIngresado} onChange={handleTecleo} placeholder="Escriba aquí..." style={styles.inputBio} />
            <button onClick={procesarFirma} disabled={procesandoFirma} style={styles.btnDesembolsar}>
              {procesandoFirma ? 'Validando...' : 'Sellar y Autorizar Reporte Regulatorio'}
            </button>
          </div>
        </div>
      )}

      {reporteLegalVisor && (
        <div style={styles.modalOverlay}>
          <button onClick={() => setReporteLegalVisor(null)} style={styles.closeBtn}><i className="fa-solid fa-times"></i></button>
          
          <div>
            <div style={styles.controlsArea}>
              <button onClick={descargarPDFReal} disabled={generandoPDF} style={{...styles.btnPdf, opacity: generandoPDF ? 0.7 : 1}}>
                <i className={`fa-solid ${generandoPDF ? 'fa-circle-notch fa-spin' : 'fa-file-pdf'}`}></i> 
                {generandoPDF ? 'Procesando Documento...' : 'Descargar PDF Oficial'}
              </button>
              <button onClick={descargarCSV} style={styles.btnCsv}>
                <i className="fa-solid fa-file-csv"></i> Descargar Dataset (.csv)
              </button>
            </div>
            
            <div id="documento-para-pdf" style={styles.legalDocument}>
              
              <div style={styles.docHeader}>
                <div>
                  <div style={{fontSize: '11px', color: '#64748b', fontWeight: 'bold', marginBottom: '10px'}}>
                    AUTORIDAD DE SUPERVISIÓN DEL SISTEMA FINANCIERO (ASFI)
                  </div>
                  <h2 style={styles.docTitle}>
                    {isCrediticio ? 'Reporte Operativo de Desembolsos' : 'Reporte de Auditoría de Ciberseguridad'}
                  </h2>
                  <p style={styles.docSubtitle}>Cooperativa de Ahorro y Crédito San Pedro R.L.</p>
                  
                  {reporteLegalVisor.estado !== 'Íntegro' && (
                    <h3 style={{color: '#dc2626', border: '2px solid #dc2626', display: 'inline-block', padding: '5px 10px', marginTop: '10px'}}>
                      DOCUMENTO ANULADO
                    </h3>
                  )}
                </div>
                <div style={{textAlign: 'right', display: 'flex', gap: '20px', alignItems: 'flex-start'}}>
                  <div style={{textAlign: 'right'}}>
                    <div style={{fontSize: '10px', color: '#64748b', textTransform: 'uppercase'}}>CÓDIGO ÚNICO DE REPORTE</div>
                    <div style={{fontWeight: '900', fontSize: '16px', color: '#0f172a', marginBottom: '5px'}}>{reporteLegalVisor.folio}</div>
                    <div style={{fontSize: '11px', color: '#475569'}}><b>Fecha de Emisión:</b><br/>{new Date(reporteLegalVisor.fecha_emision).toLocaleString('es-BO')}</div>
                  </div>
                  <div style={{ padding: '2px', backgroundColor: 'white', border: '2px solid #0f172a' }}>
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${DOMINIO_PUBLICO}${reporteLegalVisor.firma_hash}`} 
                      alt="QR Validación" 
                      style={{ width: '80px', height: '80px', display: 'block' }} 
                      crossOrigin="anonymous" 
                    />
                  </div>
                </div>
              </div>
              
              <div style={styles.hashBox}>
                <i className="fa-solid fa-lock" style={{color: '#10b981', fontSize: '24px'}}></i> 
                <div>
                  <strong style={{color: '#10b981', display: 'block', fontSize: '12px'}}>SELLO CRIPTOGRÁFICO DE INTEGRIDAD (SHA-256)</strong>
                  <span style={{fontSize: '13px'}}>{reporteLegalVisor.firma_hash}</span>
                </div>
              </div>
              
              <div style={{fontSize: '12px', lineHeight: '1.8', color: '#1e293b', marginBottom: '25px', textAlign: 'justify'}}>
                <strong>DECLARACIÓN JURADA:</strong> Mediante el presente documento, la Gerencia General y el Oficial de Cumplimiento de la Cooperativa San Pedro certifican que la información detallada a continuación es copia fiel e inmutable de los registros del Core Bancario, correspondientes al periodo <b>{reporteLegalVisor.periodo_evaluado}</b>. El acceso y generación de esta información ha sido validado mediante controles de biometría comportamental.
              </div>
              
              <table style={{...styles.table, border: '1px solid #cbd5e1', tableLayout: 'fixed', marginBottom: '40px'}}>
                <thead>
                  <tr>
                    {isCrediticio ? (
                      <>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '22%'}}>Fecha de Aprobación</th>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '25%'}}>Folio de Crédito</th>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '33%'}}>Socio Titular / Acreedor</th>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '20%'}}>Capital Autorizado</th>
                      </>
                    ) : (
                      <>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '20%'}}>Fecha y Hora</th>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '25%'}}>Evento Registrado</th>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '40%'}}>Origen / Detalle Forense</th>
                        <th style={{...styles.th, borderBottom: '2px solid #0f172a', width: '15%'}}>Nivel de Riesgo</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {reporteLegalVisor.evidencia_forense.length > 0 ? reporteLegalVisor.evidencia_forense.map((ev, i) => (
                    <tr key={i}>
                      {isCrediticio ? (
                        <>
                          <td style={{...styles.td, fontSize: '11px', borderBottom: '1px solid #e2e8f0'}}>{new Date(ev.fecha_actualizacion || ev.fecha_creacion).toLocaleString('es-BO')}</td>
                          <td style={{...styles.td, fontWeight: 'bold', fontSize: '11px', borderBottom: '1px solid #e2e8f0'}}>{ev.folio_credito}</td>
                          <td style={{...styles.td, fontSize: '11px', borderBottom: '1px solid #e2e8f0'}}>{ev.nombre_socio_str}</td>
                          <td style={{...styles.td, color: '#10b981', fontWeight: 'bold', fontSize: '12px', borderBottom: '1px solid #e2e8f0'}}>{Number(ev.monto_solicitado).toLocaleString('es-BO')} Bs.</td>
                        </>
                      ) : (
                        <>
                          <td style={{...styles.td, fontSize: '10px', borderBottom: '1px solid #e2e8f0'}}>{new Date(ev.fecha_hora || ev.fecha).toLocaleString('es-BO')}</td>
                          <td style={{...styles.td, fontWeight: 'bold', fontSize: '10px', borderBottom: '1px solid #e2e8f0'}}>{ev.accion || ev.tipo_evento}</td>
                          <td style={{...styles.td, fontSize: '10px', borderBottom: '1px solid #e2e8f0'}}>{ev.detalle || ev.origen}</td>
                          <td style={{...styles.td, color: ev.severidad === 'CRÍTICO' ? '#dc2626' : (ev.severidad === 'ALTO' ? '#ea580c' : '#ca8a04'), fontWeight: 'bold', fontSize: '10px', borderBottom: '1px solid #e2e8f0'}}>{ev.severidad}</td>
                        </>
                      )}
                    </tr>
                  )) : (<tr><td colSpan="4" style={{textAlign: 'center', padding: '20px', fontWeight: 'bold'}}>No se registraron datos en este periodo.</td></tr>)}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '80px', paddingTop: '20px' }}>
                <div style={{ textAlign: 'center', width: '30%', borderTop: '1px solid #0f172a', paddingTop: '10px' }}>
                  <b style={{fontSize: '12px', color: '#0f172a'}}>Oficial de Cumplimiento</b><br/>
                  <span style={{fontSize: '11px', color: '#64748b'}}>Sello y Firma Autorizada</span>
                </div>
                <div style={{ textAlign: 'center', width: '30%', borderTop: '1px solid #0f172a', paddingTop: '10px' }}>
                  <b style={{fontSize: '12px', color: '#0f172a'}}>Gerencia General</b><br/>
                  <span style={{fontSize: '11px', color: '#64748b'}}>Sello y Firma Autorizada</span>
                </div>
                <div style={{ textAlign: 'center', width: '30%', borderTop: '1px solid #0f172a', paddingTop: '10px' }}>
                  <b style={{fontSize: '12px', color: '#0f172a'}}>Auditor Externo (ASFI)</b><br/>
                  <span style={{fontSize: '11px', color: '#64748b'}}>Firma de Recepción</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}