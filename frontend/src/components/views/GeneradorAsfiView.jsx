import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1000px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { marginBottom: '25px' },
  title: { fontSize: '26px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: '900', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  card: { backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0', marginBottom: '20px' },
  sectionTitle: { fontSize: '16px', color: '#1e293b', fontWeight: 'bold', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' },
  
  switchContainer: { display: 'flex', backgroundColor: '#f1f5f9', borderRadius: '8px', padding: '5px', marginBottom: '25px' },
  switchBtn: (active, color) => ({ flex: 1, padding: '12px', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.3s', backgroundColor: active ? color : 'transparent', color: active ? 'white' : '#64748b', boxShadow: active ? '0 2px 4px rgba(0,0,0,0.1)' : 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }),

  guideBox: { backgroundColor: '#eff6ff', border: '1px dashed #93c5fd', padding: '15px', borderRadius: '8px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  guideText: { fontSize: '13px', color: '#1e3a8a', margin: 0, fontWeight: '500' },
  quickBtn: { backgroundColor: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '5px 10px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer', fontWeight: 'bold', marginLeft: '5px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '25px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '12px', color: '#475569', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { padding: '12px 15px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc' },
  generateBtn: { backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '15px 30px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '10px', alignItems: 'center', fontSize: '15px', width: '100%', justifyContent: 'center', transition: 'background-color 0.2s', marginTop: '20px' },
  
  previewContainer: { border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden', marginTop: '15px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px', textAlign: 'left', fontSize: '11px', color: '#475569', textTransform: 'uppercase', backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' },
  td: { padding: '12px', fontSize: '12px', color: '#334155', borderBottom: '1px solid #f1f5f9' },
  badge: (severidad) => ({ 
    backgroundColor: severidad === 'CRÍTICO' ? '#fee2e2' : (severidad === 'ALTO' ? '#ffedd5' : '#fef9c3'), 
    color: severidad === 'CRÍTICO' ? '#dc2626' : (severidad === 'ALTO' ? '#ea580c' : '#ca8a04'), 
    padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', display: 'inline-block' 
  }),
  previewHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  previewStats: { fontSize: '13px', color: '#64748b', fontWeight: '600' }
};

export default function GeneradorAsfiView({ setVistaActual, data }) {
  const hoyDate = new Date();
  const yyyy = hoyDate.getFullYear();
  const mm = String(hoyDate.getMonth() + 1).padStart(2, '0');
  const dd = String(hoyDate.getDate()).padStart(2, '0');
  
  const fechaHoy = `${yyyy}-${mm}-${dd}`;
  const fechaPrimerDiaMes = `${yyyy}-${mm}-01`;

  const [tipoReporte, setTipoReporte] = useState('SISTEMAS'); 
  const [fechaDesde, setFechaDesde] = useState(fechaPrimerDiaMes);
  const [fechaHasta, setFechaHasta] = useState(fechaHoy);
  const [severidad, setSeveridad] = useState('TODOS');
  const [cargando, setCargando] = useState(false);
  const [rangoBD, setRangoBD] = useState({ min: null, max: null });

  // NUEVO: Estado para guardar los créditos reales
  const [solicitudes, setSolicitudes] = useState([]);

  useEffect(() => {
    const fetchRango = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/datos/reportes/asfi_forense/rango');
        setRangoBD(res.data);
      } catch (e) { console.error("Error al obtener rango", e); }
    };
    
    // NUEVO: Descargamos la tabla de créditos con los nombres correctos
    const fetchCreditos = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/datos/solicitudes');
        setSolicitudes(res.data);
      } catch (e) { console.error("Error al obtener solicitudes", e); }
    };

    fetchRango();
    fetchCreditos();
  }, []);

  const datosPreview = useMemo(() => {
    if (tipoReporte === 'SISTEMAS') {
      if (!data || !data.bitacora_auditoria) return [];
      const mapeoSeveridad = {
        'ANOMALIA_DETECTADA': 'CRÍTICO', 'BLOQUEO_PREVENTIVO': 'CRÍTICO',
        'LOGIN_RECHAZADO': 'ALTO', 'INTENTO_FALLIDO': 'ALTO', 'ACCESO_DENEGADO': 'ALTO',
        'PASSWORD_INCORRECTO': 'MEDIO', '2FA_FALLIDO': 'MEDIO'
      };

      let filtrados = data.bitacora_auditoria.filter(log => {
        if (!mapeoSeveridad[log.accion]) return false;
        const fechaLog = log.fecha_hora ? String(log.fecha_hora).substring(0, 10) : '';
        if (fechaDesde && fechaLog < fechaDesde) return false;
        if (fechaHasta && fechaLog > fechaHasta) return false;
        const sevLog = mapeoSeveridad[log.accion];
        if (severidad === 'ALTOS_CRITICOS' && sevLog === 'MEDIO') return false;
        if (severidad === 'CRITICOS' && (sevLog === 'MEDIO' || sevLog === 'ALTO')) return false;
        return true;
      });
      return filtrados.map(log => ({ ...log, severidad: mapeoSeveridad[log.accion] })).sort((a,b) => new Date(b.fecha_hora) - new Date(a.fecha_hora));
    
    } else {
      // USAMOS LA NUEVA VARIABLE `solicitudes` EN LUGAR DE `data.solicitudes_credito`
      if (!solicitudes) return [];
      let filtradosCreditos = solicitudes.filter(sol => {
        const estado = sol.estado_proceso?.trim().toUpperCase().replace(' ', '_');
        
        if (estado !== 'ACTIVO_VIGENTE' && estado !== 'APROBADO_DESEMBOLSADO') return false;

        const fechaCruda = sol.fecha_actualizacion || sol.fecha_creacion;
        const fechaDesembolso = fechaCruda ? String(fechaCruda).substring(0, 10) : '';
        
        if (fechaDesde && fechaDesembolso < fechaDesde) return false;
        if (fechaHasta && fechaDesembolso > fechaHasta) return false;
        return true;
      });
      return filtradosCreditos.sort((a,b) => new Date(b.fecha_actualizacion) - new Date(a.fecha_actualizacion));
    }
  }, [data, solicitudes, fechaDesde, fechaHasta, severidad, tipoReporte]);

  const generarCertificado = async () => {
    if (fechaDesde && fechaHasta && fechaDesde > fechaHasta) return Swal.fire('Error', 'La fecha inicial no puede ser posterior a la final.', 'warning');
    
    const confirm = await Swal.fire({
      title: '¿Generar Borrador Oficial?',
      html: `Está a punto de consolidar <b>${datosPreview.length} registros</b> en el reporte.<br/><br/>Este documento quedará en estado <b>Pendiente de Aprobación</b> hasta que la Gerencia valide la firma.`,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#0f172a',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: '<i class="fa-solid fa-paper-plane"></i> Enviar a Gerencia',
      cancelButtonText: 'Cancelar'
    });

    if (!confirm.isConfirmed) return;

    setCargando(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/reportes/asfi_forense', null, { 
        params: { 
          fecha_desde: fechaDesde, 
          fecha_hasta: fechaHasta, 
          nivel_severidad: severidad,
          tipo_reporte: tipoReporte 
        } 
      });
      await Swal.fire('Borrador Enviado', 'El reporte ha sido generado y está en espera de la aprobación gerencial.', 'success');
      setVistaActual('historial_asfi');
    } catch (error) {
      const status = error.response?.status;
      const mensaje = error.response?.data?.detail;
      if (status === 409) Swal.fire({ title: 'Reporte Existente', text: mensaje, icon: 'warning', confirmButtonText: 'Ir al Repositorio' }).then((res) => { if(res.isConfirmed) setVistaActual('historial_asfi') });
      else if (status === 404) Swal.fire('Sin Registros', mensaje, 'warning');
      else Swal.fire('Error', mensaje || 'Fallo al generar el reporte.', 'error');
    } finally { setCargando(false); }
  };

  const aplicarTodoElHistorial = () => {
    if(rangoBD.min) setFechaDesde(rangoBD.min);
    if(rangoBD.max) setFechaHasta(fechaHoy); 
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <h1 style={styles.title}><i className="fa-solid fa-file-invoice" style={{color: '#8b5cf6', marginRight: '10px'}}></i>Generador de Reportes (ASFI)</h1>
        <p style={styles.subtitle}>Consolide operaciones y genere borradores para auditoría de cumplimiento regulatorio.</p>
      </div>

      <div style={styles.switchContainer}>
        <button 
          style={styles.switchBtn(tipoReporte === 'SISTEMAS', '#475569')} 
          onClick={() => setTipoReporte('SISTEMAS')}
        >
          <i className="fa-solid fa-server"></i> Incidentes del Sistema
        </button>
        <button 
          style={styles.switchBtn(tipoReporte === 'CREDITICIO', '#10b981')} 
          onClick={() => setTipoReporte('CREDITICIO')}
        >
          <i className="fa-solid fa-hand-holding-dollar"></i> Reporte Financiero (Desembolsos)
        </button>
      </div>

      <div style={styles.card}>
        <div style={styles.sectionTitle}><i className="fa-solid fa-filter"></i> 1. Parámetros de Extracción</div>
        <div style={styles.guideBox}>
          <p style={styles.guideText}><i className="fa-solid fa-circle-info" style={{marginRight: '8px'}}></i>Por defecto, el sistema extrae los datos del mes en curso hasta el día de hoy.</p>
          <button type="button" onClick={aplicarTodoElHistorial} style={styles.quickBtn} disabled={!rangoBD.min}>Llenar todo el historial histórico</button>
        </div>
        <div style={styles.formGrid}>
          <div style={styles.inputGroup}><label style={styles.label}>Fecha Inicial</label><input type="date" value={fechaDesde} max={fechaHoy} onChange={e=>setFechaDesde(e.target.value)} style={styles.input} /></div>
          <div style={styles.inputGroup}><label style={styles.label}>Fecha Final</label><input type="date" value={fechaHasta} min={fechaDesde} max={fechaHoy} onChange={e=>setFechaHasta(e.target.value)} style={styles.input} /></div>
          
          {tipoReporte === 'SISTEMAS' && (
            <div style={styles.inputGroup}><label style={styles.label}>Nivel de Riesgo</label>
              <select value={severidad} onChange={e=>setSeveridad(e.target.value)} style={styles.input}>
                <option value="TODOS">Todos los Eventos (Medio a Crítico)</option>
                <option value="ALTOS_CRITICOS">Solo Altos y Críticos</option>
                <option value="CRITICOS">Exclusivamente Críticos</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.previewHeader}>
          <div style={{...styles.sectionTitle, marginBottom: 0}}><i className="fa-solid fa-eye" style={{color: '#2563eb'}}></i> 2. Vista Previa de Evidencia</div>
          <div style={styles.previewStats}>Se empaquetarán <b>{datosPreview.length}</b> registros.</div>
        </div>
        
        <div style={styles.previewContainer}>
          <div style={{maxHeight: '300px', overflowY: 'auto'}}>
            <table style={styles.table}>
              <thead style={{position: 'sticky', top: 0, zIndex: 1}}>
                <tr>
                  <th style={styles.th}>Fecha y Hora</th>
                  {tipoReporte === 'SISTEMAS' ? (
                    <>
                      <th style={styles.th}>Acción Registrada</th>
                      <th style={styles.th}>Nivel de Riesgo</th>
                      <th style={styles.th}>Detalle Técnico</th>
                    </>
                  ) : (
                    <>
                      <th style={styles.th}>Folio Operación</th>
                      <th style={styles.th}>Cliente Asignado</th>
                      <th style={styles.th}>Monto Desembolsado</th>
                    </>
                  )}
                </tr>
              </thead>
              
              <tbody>
                {datosPreview.length > 0 ? datosPreview.map((item, i) => (
                  <tr key={i}>
                    {tipoReporte === 'SISTEMAS' ? (
                      <>
                        <td style={styles.td}>{new Date(item.fecha_hora).toLocaleString('es-BO')}</td>
                        <td style={{...styles.td, fontWeight: 'bold'}}>{item.accion}</td>
                        <td style={styles.td}><span style={styles.badge(item.severidad)}>{item.severidad}</span></td>
                        <td style={{...styles.td, color: '#64748b'}}>{item.detalle}</td>
                      </>
                    ) : (
                      <>
                        <td style={styles.td}>{new Date(item.fecha_actualizacion || item.fecha_creacion).toLocaleString('es-BO')}</td>
                        <td style={{...styles.td, fontWeight: 'bold'}}>{item.folio_credito}</td>
                        <td style={styles.td}>{item.nombre_socio_str}</td>
                        <td style={{...styles.td, color: '#10b981', fontWeight: 'bold'}}>{Number(item.monto_solicitado).toLocaleString('es-BO')} Bs.</td>
                      </>
                    )}
                  </tr>
                )) : (
                  <tr><td colSpan="4" style={{textAlign: 'center', padding: '30px', color: '#64748b', fontWeight: '500'}}>No se encontraron registros que coincidan con los parámetros seleccionados.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <button onClick={generarCertificado} disabled={cargando || datosPreview.length === 0} style={{...styles.generateBtn, opacity: (cargando || datosPreview.length === 0) ? 0.7 : 1}}>
          <i className={`fa-solid ${cargando ? 'fa-circle-notch fa-spin' : 'fa-paper-plane'}`}></i> {cargando ? 'Consolidando Documento...' : 'Solicitar Aprobación de Gerencia'}
        </button>
      </div>
    </div>
  );
}