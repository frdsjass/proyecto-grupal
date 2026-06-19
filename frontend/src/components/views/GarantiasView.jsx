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
  tabButton: (active) => ({ padding: '10px 20px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', backgroundColor: active ? '#8b5cf6' : '#f1f5f9', color: active ? 'white' : '#475569', transition: 'all 0.2s' }),
  searchBox: { display: 'flex', alignItems: 'center', gap: '10px' },
  inputSearch: { padding: '10px 15px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', outline: 'none', width: '250px', backgroundColor: '#f8fafc' },
  btnExport: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' },

  card: { backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0', marginBottom: '20px' },
  sectionTitle: { fontSize: '16px', color: '#1e293b', fontWeight: 'bold', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' },
  
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { padding: '12px 15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800' },
  td: { padding: '15px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },
  badge: (color, bg) => ({ backgroundColor: bg, color: color, padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: `1px solid ${color}40`, display: 'inline-block' }),
  btnSelect: { backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px', transition: 'background 0.2s' },
  
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '12px', color: '#475569', fontWeight: 'bold', textTransform: 'uppercase' },
  input: { padding: '12px 15px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc' },
  textarea: { padding: '12px 15px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', minHeight: '80px', resize: 'vertical' },
  
  panelSeleccionado: { backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', padding: '20px', borderRadius: '8px', marginBottom: '20px', borderLeft: '4px solid #8b5cf6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  infoDato: { fontSize: '13px', color: '#334155', marginBottom: '5px' },
  btnSubmit: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', width: '100%', marginTop: '15px', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' },

  // ESTILOS NUEVOS PARA EL MODAL BIOMÉTRICO
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '550px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', position: 'relative' },
  inputBio: { width: '100%', padding: '15px', border: '2px dashed #cbd5e1', borderRadius: '8px', fontSize: '18px', textAlign: 'center', outline: 'none' },
  fraseReto: { fontSize: '16px', fontWeight: 'bold', color: '#2563eb', backgroundColor: '#eff6ff', padding: '10px', borderRadius: '6px', textAlign: 'center', marginBottom: '20px' },
  btnAprobarBio: { backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', width: '100%', marginTop: '10px' },
  closeBtn: { position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8' }
};

export default function GarantiasView({ usuarioLogueadoId }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [tabActual, setTabActual] = useState('PENDIENTES');
  const [busqueda, setBusqueda] = useState('');
  
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [tipoBien, setTipoBien] = useState('INMUEBLE');
  const [descripcion, setDescripcion] = useState('');
  const [valorTasado, setValorTasado] = useState('');
  const [procesando, setProcesando] = useState(false);

  // RETO BIOMÉTRICO
  const [modalFirma, setModalFirma] = useState(false);
  const [textoIngresado, setTextoIngresado] = useState('');
  const [tiempoInicio, setTiempoInicio] = useState(null);
  const FRASE_RETO = solicitudSeleccionada ? `Tasar-${solicitudSeleccionada.folio_credito}` : '';

  const cargarSolicitudes = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/datos/solicitudes');
      setSolicitudes(res.data);
    } catch (error) { console.error("Error cargando solicitudes", error); }
  };

  useEffect(() => { cargarSolicitudes(); }, []);

  // FILTROS BLINDADOS ANTIBALAS (|| '')
  const solicitudesPendientes = solicitudes.filter(s => {
    const estado = (s.estado_proceso || '').trim().toUpperCase();
    return estado === 'ESPERANDO_GARANTIA' || estado === 'PENDIENTE';
  });

  const historialEvaluadas = solicitudes.filter(s => {
    const estado = (s.estado_proceso || '').trim().toUpperCase();
    return ['EVALUACION_COMITE', 'APROBADO_DESEMBOLSO', 'ACTIVO_VIGENTE', 'RECHAZADO_COMITE'].includes(estado);
  });

  const volumenPendiente = solicitudesPendientes.reduce((acc, curr) => acc + Number(curr.monto_solicitado), 0);
  
  const datosFiltrados = useMemo(() => {
    const listaBase = tabActual === 'PENDIENTES' ? solicitudesPendientes : historialEvaluadas;
    if (!busqueda) return listaBase;
    
    return listaBase.filter(s => 
      (s.folio_credito && s.folio_credito.toLowerCase().includes(busqueda.toLowerCase())) || 
      (s.nombre_socio_str && s.nombre_socio_str.toLowerCase().includes(busqueda.toLowerCase()))
    );
  }, [tabActual, busqueda, solicitudesPendientes, historialEvaluadas]);

  const seleccionarSolicitud = (solicitud) => {
    setSolicitudSeleccionada(solicitud);
    setTipoBien('INMUEBLE');
    setDescripcion('');
    setValorTasado('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // PASO 1: Validar Formulario y abrir Modal
  const intentarRegistrar = (e) => {
    e.preventDefault();
    if (!valorTasado || valorTasado <= 0) return Swal.fire('Error', 'El valor tasado debe ser mayor a 0', 'error');
    if (!descripcion.trim()) return Swal.fire('Error', 'Debe incluir la descripción legal del bien', 'error');
    
    setTextoIngresado('');
    setTiempoInicio(null);
    setModalFirma(true);
  };

  // PASO 2: Medir el tecleo
  const handleTecleo = (e) => {
    const val = e.target.value;
    if (val.length === 1 && !tiempoInicio) setTiempoInicio(Date.now());
    if (e.nativeEvent.inputType === 'insertFromPaste') {
      Swal.fire('Auditoría', 'No se permite pegar el código.', 'warning');
      setTextoIngresado(''); return;
    }
    setTextoIngresado(val);
  };

  // PASO 3: Validar y Procesar
  const registrarAvaluoFinal = async () => {
    if (textoIngresado !== FRASE_RETO) return Swal.fire('Error', 'Firma digital incorrecta', 'error');
    
    const tiempoTecleoMs = Date.now() - tiempoInicio;
    
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/bitacora/registrar', {
        id_usuario: usuarioLogueadoId || 1,
        accion: tiempoTecleoMs < 1000 ? 'ANOMALIA_DETECTADA' : 'FIRMA_BIOMETRICA',
        modulo: 'Avalúos y Garantías',
        detalle: `Análisis Biométrico: Peritaje tasado en ${tiempoTecleoMs}ms para el folio ${solicitudSeleccionada.folio_credito}.`,
        ip_origen: '192.168.1.1'
      });
    } catch (error) { console.warn("No bitácora"); }

    if (tiempoTecleoMs < 1000) {
      return Swal.fire('ALERTA DE SEGURIDAD', 'Anomalía Biometría Comportamental: Velocidad robótica detectada. Operación bloqueada.', 'error');
    }

    setProcesando(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/creditos/garantias', {
        id_solicitud: solicitudSeleccionada.id_solicitud,
        id_perito: usuarioLogueadoId || 1,
        tipo_bien: tipoBien,
        descripcion_legal: descripcion,
        valor_tasado_oficial: parseFloat(valorTasado)
      });

      Swal.fire('¡Garantía Registrada!', 'El expediente ha sido tasado y derivado.', 'success');
      setModalFirma(false);
      setSolicitudSeleccionada(null);
      cargarSolicitudes(); 
    } catch (error) {
      Swal.fire('Error', error.response?.data?.detail || 'Hubo un error al registrar la garantía', 'error');
    } finally {
      setProcesando(false);
    }
  };

  const descargarReporte = () => {
    if (datosFiltrados.length === 0) return Swal.fire('Aviso', 'No hay datos para exportar.', 'info');
    const cabeceras = ["FOLIO", "CLIENTE", "MONTO CRÉDITO", "TIPO GARANTÍA", "ESTADO"];
    const filas = datosFiltrados.map(s => [
      s.folio_credito, s.nombre_socio_str || 'Sin Nombre', s.monto_solicitado, s.tipo_garantía, s.estado_proceso
    ].join(";"));
    
    const csvContent = "\uFEFF" + [cabeceras.join(";"), ...filas].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Reporte_Avalúos_${tabActual}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}><i className="fa-solid fa-house-chimney" style={{color: '#8b5cf6', marginRight: '10px'}}></i>Dirección de Avalúos y Garantías</h1>
          <p style={styles.subtitle}>Módulo técnico de tasación patrimonial para respaldo de créditos corporativos.</p>
        </div>
      </div>

      <div style={styles.metricsGrid}>
        <div style={styles.metricCard('#8b5cf6')}>
          <div style={styles.metricLabel}>Bandeja de Entrada</div>
          <div style={{...styles.metricValue, color: '#8b5cf6'}}>{solicitudesPendientes.length} Expedientes</div>
        </div>
        <div style={styles.metricCard('#f59e0b')}>
          <div style={styles.metricLabel}>Volumen de Capital a Respaldar</div>
          <div style={styles.metricValue}>{volumenPendiente.toLocaleString('es-BO')} Bs.</div>
        </div>
        <div style={styles.metricCard('#10b981')}>
          <div style={styles.metricLabel}>Historial de Tasaciones</div>
          <div style={{...styles.metricValue, color: '#10b981'}}>{historialEvaluadas.length} Concluidos</div>
        </div>
      </div>

      {solicitudSeleccionada && (
        <div style={styles.card}>
          <div style={styles.sectionTitle}><i className="fa-solid fa-file-signature"></i> Formulario de Peritaje Oficial</div>
          
          <div style={styles.panelSeleccionado}>
            <div>
              <div style={{fontWeight: '900', color: '#0f172a', marginBottom: '10px', fontSize: '16px'}}>Expediente: {solicitudSeleccionada.folio_credito}</div>
              <div style={styles.infoDato}><strong>Cliente:</strong> {solicitudSeleccionada.nombre_socio_str}</div>
              <div style={styles.infoDato}><strong>Motivo Préstamo:</strong> {solicitudSeleccionada.motivo_prestamo}</div>
            </div>
            <div style={{textAlign: 'right', backgroundColor: '#e0e7ff', padding: '15px', borderRadius: '8px', border: '1px dashed #818cf8'}}>
              <div style={{fontSize: '11px', color: '#4338ca', fontWeight: 'bold', textTransform: 'uppercase'}}>Monto a Respaldar</div>
              <div style={{fontSize: '22px', fontWeight: '900', color: '#3730a3'}}>{Number(solicitudSeleccionada.monto_solicitado).toLocaleString('es-BO')} Bs.</div>
            </div>
          </div>

          <form onSubmit={intentarRegistrar}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Naturaleza del Bien Patrimonial</label>
                <select style={styles.input} value={tipoBien} onChange={e => setTipoBien(e.target.value)}>
                  <option value="INMUEBLE">Bien Inmueble (Casa / Edificio)</option>
                  <option value="TERRENO">Terreno Urbano / Rural</option>
                  <option value="VEHICULO">Vehículo Automotor</option>
                  <option value="MAQUINARIA">Maquinaria Industrial / Pesada</option>
                </select>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Valor Comercial Tasado Oficialmente (Bs)</label>
                <input type="number" step="0.01" style={styles.input} placeholder="Ej: 850000.00" value={valorTasado} onChange={e => setValorTasado(e.target.value)} required />
              </div>
            </div>
            
            <div style={{...styles.inputGroup, marginTop: '20px'}}>
              <label style={styles.label}>Descripción Legal y Datos de Registro</label>
              <textarea style={styles.textarea} placeholder="Ingrese el número de Folio Real, ubicación exacta..." value={descripcion} onChange={e => setDescripcion(e.target.value)} required />
            </div>

            <button type="submit" disabled={procesando} style={{...styles.btnSubmit, opacity: procesando ? 0.7 : 1}}>
              <i className={`fa-solid ${procesando ? 'fa-circle-notch fa-spin' : 'fa-stamp'}`}></i> {procesando ? 'Certificando...' : 'Sellar Peritaje y Derivar al Comité'}
            </button>
            <button type="button" onClick={() => setSolicitudSeleccionada(null)} style={{...styles.btnSubmit, backgroundColor: '#64748b', marginTop: '10px'}}>Cancelar Evaluación</button>
          </form>
        </div>
      )}

      <div style={styles.controlsArea}>
        <div style={styles.tabContainer}>
          <button style={styles.tabButton(tabActual === 'PENDIENTES')} onClick={() => setTabActual('PENDIENTES')}>
            <i className="fa-solid fa-inbox"></i> Bandeja Pendiente
          </button>
          <button style={styles.tabButton(tabActual === 'HISTORIAL')} onClick={() => setTabActual('HISTORIAL')}>
            <i className="fa-solid fa-clock-rotate-left"></i> Historial Despachado
          </button>
        </div>
        <div style={styles.searchBox}>
          <input type="text" placeholder="Buscar por folio o cliente..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={styles.inputSearch} />
          <button onClick={descargarReporte} style={styles.btnExport} title="Exportar a CSV">
            <i className="fa-solid fa-file-csv"></i> Exportar
          </button>
        </div>
      </div>

      <div style={styles.card}>
        <div style={{overflowX: 'auto'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Folio de Crédito</th>
                <th style={styles.th}>Socio / Cliente</th>
                <th style={styles.th}>Capital Requerido</th>
                <th style={styles.th}>Garantía Ofrecida</th>
                <th style={styles.th}>Estado del Trámite</th>
                {tabActual === 'PENDIENTES' && <th style={styles.th}>Acción Operativa</th>}
              </tr>
            </thead>
            <tbody>
              {datosFiltrados.length > 0 ? datosFiltrados.map(sol => (
                <tr key={sol.id_solicitud}>
                  <td style={{...styles.td, fontWeight: 'bold'}}>{sol.folio_credito}</td>
                  <td style={styles.td}>{sol.nombre_socio_str || 'No registrado'}</td>
                  <td style={{...styles.td, color: '#16a34a', fontWeight: 'bold'}}>{Number(sol.monto_solicitado).toLocaleString('es-BO')} Bs.</td>
                  <td style={styles.td}>{sol.tipo_garantía}</td>
                  <td style={styles.td}>
                    {tabActual === 'PENDIENTES' 
                      ? <span style={styles.badge('#d97706', '#fef3c7')}>Requiere Tasación</span>
                      : <span style={styles.badge('#10b981', '#dcfce7')}><i className="fa-solid fa-check"></i> Evaluado</span>
                    }
                  </td>
                  {tabActual === 'PENDIENTES' && (
                    <td style={styles.td}>
                      <button onClick={() => seleccionarSolicitud(sol)} style={styles.btnSelect}>
                        <i className="fa-solid fa-magnifying-glass"></i> Evaluar
                      </button>
                    </td>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan={tabActual === 'PENDIENTES' ? "6" : "5"} style={{textAlign: 'center', padding: '40px', color: '#64748b'}}>
                    <i className="fa-solid fa-folder-open" style={{fontSize: '30px', color: '#cbd5e1', marginBottom: '10px', display: 'block'}}></i>
                    No se encontraron expedientes en esta bandeja.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL BIOMÉTRICO (YA NO SE PONE BLANCO) */}
      {modalFirma && solicitudSeleccionada && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <button onClick={() => setModalFirma(false)} style={styles.closeBtn}><i className="fa-solid fa-times"></i></button>
            <div style={{fontSize: '13px', color: '#64748b', textAlign: 'center', marginBottom: '10px'}}>
              Para sellar oficialmente el peritaje patrimonial, transcriba el siguiente token:
            </div>
            <div style={styles.fraseReto}>{FRASE_RETO}</div>
            <input type="text" value={textoIngresado} onChange={handleTecleo} placeholder="Escriba aquí..." style={styles.inputBio} />
            <button onClick={registrarAvaluoFinal} disabled={procesando} style={styles.btnAprobarBio}>
              {procesando ? 'Procesando...' : 'Sellar Peritaje y Derivar'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}