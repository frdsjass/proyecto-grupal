import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' },
  title: { fontSize: '26px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: '900', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  
  metricsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '25px' },
  metricCard: (color) => ({ backgroundColor: 'white', padding: '20px', borderRadius: '10px', borderLeft: `5px solid ${color}`, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', borderTop: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }),
  metricLabel: { fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' },
  metricValue: { fontSize: '24px', fontWeight: '900', color: '#0f172a', marginTop: '5px' },

  controlsArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '15px 25px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', marginBottom: '20px' },
  tabContainer: { display: 'flex', gap: '10px' },
  tabButton: (active) => ({ padding: '10px 20px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', backgroundColor: active ? '#0f172a' : '#f1f5f9', color: active ? 'white' : '#475569', transition: 'all 0.2s' }),
  searchBox: { display: 'flex', alignItems: 'center', gap: '10px' },
  inputSearch: { padding: '10px 15px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', outline: 'none', width: '250px', backgroundColor: '#f8fafc' },
  btnExport: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' },

  card: { backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0', marginBottom: '20px' },
  sectionTitle: { fontSize: '16px', color: '#1e293b', fontWeight: 'bold', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' },
  
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { padding: '12px 15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800' },
  td: { padding: '15px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },
  badge: (color, bg) => ({ backgroundColor: bg, color: color, padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: `1px solid ${color}40`, display: 'inline-block' }),
  btnSelect: { backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px', transition: 'background 0.2s' },
  
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '12px', color: '#475569', fontWeight: 'bold', textTransform: 'uppercase' },
  select: { padding: '12px 15px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', fontWeight: 'bold' },
  textarea: { padding: '12px 15px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', minHeight: '100px', resize: 'vertical' },
  
  panelSeleccionado: { backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', padding: '20px', borderRadius: '8px', marginBottom: '20px', borderLeft: '4px solid #10b981', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  infoDato: { fontSize: '13px', color: '#334155', marginBottom: '5px' },
  
  btnAprobar: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', flex: 1, display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' },
  btnRechazar: { backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', flex: 1, display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' },
  botonesContainer: { display: 'flex', gap: '15px', marginTop: '20px' }
};

export default function ComiteRiesgosView({ usuarioLogueadoId }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [tabActual, setTabActual] = useState('PENDIENTES');
  const [busqueda, setBusqueda] = useState('');

  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [nivelRiesgo, setNivelRiesgo] = useState('MEDIO');
  const [justificacion, setJustificacion] = useState('');
  const [procesando, setProcesando] = useState(false);

  // OBTENEMOS LOS DATOS COMPLETOS
  const cargarSolicitudes = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/datos/solicitudes');
      setSolicitudes(res.data);
    } catch (error) { console.error("Error cargando solicitudes", error); }
  };

  useEffect(() => { cargarSolicitudes(); }, []);

  // BANDEJA DE ENTRADA: Avalúos terminados O Alertas de Riesgo Financiero
  const solicitudesEnComite = solicitudes.filter(s => {
    const estado = s.estado_proceso?.trim().toUpperCase().replace(' ', '_');
    return estado === 'EVALUACION_COMITE' || estado === 'RIESGO_FINANCIERO';
  });

  const historialDictamenes = solicitudes.filter(s => {
    const estado = s.estado_proceso?.trim().toUpperCase();
    return ['APROBADO_DESEMBOLSO', 'ACTIVO_VIGENTE', 'RECHAZADO_COMITE'].includes(estado);
  });

  const montoEnRiesgo = solicitudesEnComite.reduce((acc, curr) => acc + Number(curr.monto_solicitado), 0);
  const aprobadosCount = historialDictamenes.filter(s => ['APROBADO_DESEMBOLSO', 'ACTIVO_VIGENTE'].includes(s.estado_proceso?.trim().toUpperCase())).length;

  const datosFiltrados = useMemo(() => {
    const listaBase = tabActual === 'PENDIENTES' ? solicitudesEnComite : historialDictamenes;
    if (!busqueda) return listaBase;
    
    return listaBase.filter(s => 
      (s.folio_credito && s.folio_credito.toLowerCase().includes(busqueda.toLowerCase())) || 
      (s.nombre_socio_str && s.nombre_socio_str.toLowerCase().includes(busqueda.toLowerCase()))
    );
  }, [tabActual, busqueda, solicitudesEnComite, historialDictamenes]);

  const seleccionarSolicitud = (solicitud) => {
    setSolicitudSeleccionada(solicitud);
    setNivelRiesgo('MEDIO');
    setJustificacion('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const emitirDictamen = async (decisionFinal) => {
    if (!justificacion.trim()) return Swal.fire('Error', 'Debe justificar técnicamente la decisión del comité.', 'error');

    const accionTexto = decisionFinal === 'APROBADO' ? 'APROBAR el desembolso' : 'RECHAZAR el crédito';
    const colorBoton = decisionFinal === 'APROBADO' ? '#10b981' : '#dc2626';

    const confirm = await Swal.fire({
      title: '¿Confirmar Dictamen Gerencial?',
      html: `Está a punto de <b>${accionTexto}</b> para el folio ${solicitudSeleccionada.folio_credito}.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: colorBoton,
      confirmButtonText: `Sí, ${decisionFinal}`
    });

    if (!confirm.isConfirmed) return;

    setProcesando(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/creditos/comite', {
        id_solicitud: solicitudSeleccionada.id_solicitud,
        id_gerente: usuarioLogueadoId || 1,
        decision: decisionFinal,
        justificacion_tecnica: justificacion,
        nivel_riesgo_asignado: nivelRiesgo
      });

      Swal.fire('¡Dictamen Registrado!', `Resolución financiera sellada. Nuevo estado: ${decisionFinal}.`, 'success');
      setSolicitudSeleccionada(null);
      cargarSolicitudes(); // Recargamos datos locales
    } catch (error) {
      Swal.fire('Error', error.response?.data?.detail || 'Hubo un error al registrar el dictamen', 'error');
    } finally {
      setProcesando(false);
    }
  };

  const descargarReporte = () => {
    if (datosFiltrados.length === 0) return Swal.fire('Aviso', 'No hay datos para exportar.', 'info');
    const cabeceras = ["FOLIO CRÉDITO", "CLIENTE TITULAR", "CAPITAL SOLICITADO", "RESOLUCIÓN ACTUAL"];
    const filas = datosFiltrados.map(s => [
      s.folio_credito, s.nombre_socio_str || 'Sin Nombre', s.monto_solicitado, s.estado_proceso
    ].join(";"));
    
    const csvContent = "\uFEFF" + [cabeceras.join(";"), ...filas].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Directorio_Riesgos_${tabActual}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const esRiesgoCritico = (estado) => {
    return estado?.trim().toUpperCase().replace(' ', '_') === 'RIESGO_FINANCIERO';
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}><i className="fa-solid fa-scale-balanced" style={{color: '#0f172a', marginRight: '10px'}}></i>Comité de Riesgos y Dictamen</h1>
          <p style={styles.subtitle}>Módulo de alta gerencia para la mitigación y aprobación de operaciones financieras.</p>
        </div>
      </div>

      <div style={styles.metricsGrid}>
        <div style={styles.metricCard('#0f172a')}>
          <div style={styles.metricLabel}>Sesiones en Espera</div>
          <div style={{...styles.metricValue, color: '#0f172a'}}>{solicitudesEnComite.length} Casos</div>
        </div>
        <div style={styles.metricCard('#dc2626')}>
          <div style={styles.metricLabel}>Capital Total en Riesgo a Evaluar</div>
          <div style={{...styles.metricValue, color: '#dc2626'}}>{montoEnRiesgo.toLocaleString('es-BO')} Bs.</div>
        </div>
        <div style={styles.metricCard('#10b981')}>
          <div style={styles.metricLabel}>Historial Aprobados</div>
          <div style={{...styles.metricValue, color: '#10b981'}}>{aprobadosCount} Operaciones</div>
        </div>
      </div>

      {solicitudSeleccionada && (
        <div style={styles.card}>
          <div style={styles.sectionTitle}><i className="fa-solid fa-gavel"></i> Emitir Resolución Financiera Vinculante</div>
          
          <div style={styles.panelSeleccionado}>
            <div>
              <div style={{fontWeight: '900', color: '#0f172a', marginBottom: '10px', fontSize: '16px'}}>Expediente: {solicitudSeleccionada.folio_credito}</div>
              <div style={styles.infoDato}><strong>Titular:</strong> {solicitudSeleccionada.nombre_socio_str}</div>
              <div style={styles.infoDato}><strong>Destino:</strong> {solicitudSeleccionada.motivo_prestamo} ({solicitudSeleccionada.plazo_meses} meses)</div>
              
              {esRiesgoCritico(solicitudSeleccionada.estado_proceso) ? (
                <div style={{...styles.infoDato, marginTop: '8px', color: '#dc2626', fontWeight: 'bold'}}>
                  <i className="fa-solid fa-triangle-exclamation"></i> ALERTA: Operación con alto Riesgo Financiero. Requiere evaluación gerencial exhaustiva.
                </div>
              ) : (
                <div style={{...styles.infoDato, marginTop: '8px', color: '#16a34a', fontWeight: 'bold'}}>
                  <i className="fa-solid fa-shield-check"></i> Garantía Validada por Perito Evaluador.
                </div>
              )}
            </div>
            <div style={{textAlign: 'right', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0'}}>
              <div style={{fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase'}}>Capital Solicitado</div>
              <div style={{fontSize: '24px', fontWeight: '900', color: '#0f172a'}}>{Number(solicitudSeleccionada.monto_solicitado).toLocaleString('es-BO')} Bs.</div>
            </div>
          </div>

          <div style={styles.formGrid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Nivel de Riesgo Asignado por el Comité</label>
              <select style={{...styles.select, color: nivelRiesgo === 'ALTO' ? '#dc2626' : (nivelRiesgo === 'BAJO' ? '#16a34a' : '#d97706')}} value={nivelRiesgo} onChange={e => setNivelRiesgo(e.target.value)}>
                <option value="BAJO">Riesgo BAJO (Operación Altamente Viable)</option>
                <option value="MEDIO">Riesgo MEDIO (Viable con Mitigaciones Normales)</option>
                <option value="ALTO">Riesgo ALTO (Operación Crítica - Requiere Monitoreo)</option>
              </select>
            </div>
          </div>
          
          <div style={{...styles.inputGroup, marginTop: '20px'}}>
            <label style={styles.label}>Justificación Técnica y Fundamentos del Dictamen</label>
            <textarea style={styles.textarea} placeholder="Detalle actas, capacidad de pago y motivos financieros..." value={justificacion} onChange={e => setJustificacion(e.target.value)} />
          </div>

          <div style={styles.botonesContainer}>
            <button type="button" onClick={() => emitirDictamen('APROBADO')} disabled={procesando} style={{...styles.btnAprobar, opacity: procesando ? 0.7 : 1}}>
              <i className="fa-solid fa-thumbs-up"></i> Autorizar y Pasar a Bóveda
            </button>
            <button type="button" onClick={() => emitirDictamen('RECHAZADO')} disabled={procesando} style={{...styles.btnRechazar, opacity: procesando ? 0.7 : 1}}>
              <i className="fa-solid fa-hand"></i> Rechazar Operación
            </button>
          </div>
          <button type="button" onClick={() => setSolicitudSeleccionada(null)} style={{...styles.btnRechazar, backgroundColor: '#64748b', marginTop: '15px', width: '100%'}}>Posponer Evaluación</button>
        </div>
      )}

      <div style={styles.controlsArea}>
        <div style={styles.tabContainer}>
          <button style={styles.tabButton(tabActual === 'PENDIENTES')} onClick={() => setTabActual('PENDIENTES')}><i className="fa-solid fa-inbox"></i> Casos a Evaluar</button>
          <button style={styles.tabButton(tabActual === 'HISTORIAL')} onClick={() => setTabActual('HISTORIAL')}><i className="fa-solid fa-folder-closed"></i> Archivo de Resoluciones</button>
        </div>
        <div style={styles.searchBox}>
          <input type="text" placeholder="Buscar folio o cliente..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={styles.inputSearch} />
          <button onClick={descargarReporte} style={styles.btnExport}><i className="fa-solid fa-file-excel"></i> Descargar Datos</button>
        </div>
      </div>

      <div style={styles.card}>
        <div style={{overflowX: 'auto'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Folio Operación</th>
                <th style={styles.th}>Socio / Cliente</th>
                <th style={styles.th}>Monto Requerido</th>
                <th style={styles.th}>Situación Actual</th>
                {tabActual === 'PENDIENTES' && <th style={styles.th}>Mesa de Trabajo</th>}
              </tr>
            </thead>
            <tbody>
              {datosFiltrados.length > 0 ? datosFiltrados.map(sol => (
                <tr key={sol.id_solicitud}>
                  <td style={{...styles.td, fontWeight: 'bold'}}>{sol.folio_credito}</td>
                  <td style={styles.td}>{sol.nombre_socio_str || 'Sin nombre'}</td>
                  <td style={{...styles.td, color: '#16a34a', fontWeight: 'bold'}}>{Number(sol.monto_solicitado).toLocaleString('es-BO')} Bs.</td>
                  <td style={styles.td}>
                    {sol.estado_proceso?.trim().toUpperCase() === 'EVALUACION_COMITE' && <span style={styles.badge('#d97706', '#fef3c7')}>En Espera de Veredicto</span>}
                    {esRiesgoCritico(sol.estado_proceso) && <span style={styles.badge('#dc2626', '#fef2f2')}><i className="fa-solid fa-triangle-exclamation"></i> Riesgo Financiero Detectado</span>}
                    {sol.estado_proceso?.trim().toUpperCase() === 'RECHAZADO_COMITE' && <span style={styles.badge('#dc2626', '#fef2f2')}>Rechazado (Riesgo Alto)</span>}
                    {(sol.estado_proceso?.trim().toUpperCase() === 'APROBADO_DESEMBOLSO' || sol.estado_proceso?.trim().toUpperCase() === 'ACTIVO_VIGENTE') && <span style={styles.badge('#10b981', '#dcfce7')}><i className="fa-solid fa-check-double"></i> Aprobado</span>}
                  </td>
                  {tabActual === 'PENDIENTES' && (
                    <td style={styles.td}>
                      <button onClick={() => seleccionarSolicitud(sol)} style={styles.btnSelect}>
                        <i className="fa-solid fa-folder-tree"></i> Abrir Expediente
                      </button>
                    </td>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan={tabActual === 'PENDIENTES' ? "5" : "4"} style={{textAlign: 'center', padding: '40px', color: '#64748b'}}>
                    <i className="fa-solid fa-scale-unbalanced" style={{fontSize: '30px', color: '#cbd5e1', marginBottom: '10px', display: 'block'}}></i>
                    No se encontraron expedientes en este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}