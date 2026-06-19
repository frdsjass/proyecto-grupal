import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1400px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  titleGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  title: { fontSize: '26px', color: '#0f172a', margin: 0, fontWeight: '900', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  
  gridCards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '25px' },
  indicadorCard: { backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px' },
  indicadorIcon: (color, bg) => ({ backgroundColor: bg, color: color, width: '45px', height: '45px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '20px' }),
  indicadorTitle: { fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px' },
  indicadorValue: { fontSize: '24px', fontWeight: '900', color: '#0f172a', margin: 0, lineHeight: '1' },

  card: { backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' },
  controlsArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '15px', flexWrap: 'wrap' },
  filterGroup: { display: 'flex', gap: '10px', alignItems: 'center' },
  input: { padding: '10px 15px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#f8fafc', minWidth: '220px' },
  select: { padding: '10px 15px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#f8fafc', fontWeight: 'bold', color: '#334155' },
  exportBtn: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px' },

  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800' },
  td: { padding: '15px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },
  
  badge: (estado) => {
    const tipos = {
      'ABIERTO': { bg: '#fee2e2', color: '#dc2626', border: '#fecaca' },
      'EN_PROCESO': { bg: '#fef9c3', color: '#ca8a04', border: '#fef08a' },
      'CERRADO_RESUELTO': { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' }
    };
    const t = tipos[estado] || tipos['ABIERTO'];
    return { backgroundColor: t.bg, color: t.color, padding: '5px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: `1px solid ${t.border}`, display: 'inline-block' };
  },

  actionBtn: { backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', gap: '6px', alignItems: 'center' },
  actionBtnVerde: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', gap: '6px', alignItems: 'center' },
  actionBtnGris: { backgroundColor: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', gap: '6px', alignItems: 'center' },

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(3px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '650px', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' },
  textarea: { width: '100%', height: '120px', padding: '15px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', resize: 'none', outline: 'none', boxSizing: 'border-box', backgroundColor: '#f8fafc', marginBottom: '15px' },
  modalBtnGroup: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '15px' },
  
  infoPanel: { padding: '15px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }
};

export default function CasosSocView({ usuarioLogueadoId = 1 }) { 
  const [casos, setCasos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  
  // ESTADOS DEL MODAL
  const [casoSeleccionado, setCasoSeleccionado] = useState(null);
  const [tipoCierre, setTipoCierre] = useState('');
  const [notaForense, setNotaForense] = useState('');
  const [modoLectura, setModoLectura] = useState(false);

  const cargarCasos = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/datos/casos_soc');
      // Limpieza visual al vuelo del nombre del motor para la exposición
      const datosMaquillados = res.data.map(c => {
        let origenLimpio = c.usuario_nickname;
        if (origenLimpio === 'Motor Crediticio (IA Básica)') origenLimpio = 'Motor de Reglas Crediticias (Core)';
        return { ...c, usuario_nickname: origenLimpio };
      });
      setCasos(datosMaquillados);
    } catch (e) {
      console.error("No se pudieron cargar los incidentes.", e);
    }
  };

  useEffect(() => { cargarCasos(); }, []);

  // FILTRADO DINÁMICO
  const casosFiltrados = useMemo(() => {
    return casos.filter(c => {
      const txt = `${c.codigo_ticket} ${c.usuario_nickname} ${c.descripcion_alerta}`.toLowerCase();
      const coincideTexto = txt.includes(busqueda.toLowerCase());
      const coincideEstado = filtroEstado === 'TODOS' || c.estado === filtroEstado;
      return coincideTexto && coincideEstado;
    });
  }, [casos, busqueda, filtroEstado]);

  const abiertos = casos.filter(c => c.estado === 'ABIERTO').length;
  const enProceso = casos.filter(c => c.estado === 'EN_PROCESO').length;
  const resueltos = casos.filter(c => c.estado === 'CERRADO_RESUELTO').length;

  const tomarCaso = async (caso) => {
    try {
      await axios.put(`http://127.0.0.1:8000/api/datos/casos_soc/${caso.id_caso}/tomar`, {
        id_analista: usuarioLogueadoId
      });
      Swal.fire({
        title: 'Asignación Exitosa',
        text: `El incidente ${caso.codigo_ticket} ahora está bajo tu responsabilidad.`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
      cargarCasos();
    } catch (error) {
      Swal.fire('Error', 'Este incidente ya fue tomado por otro analista.', 'error');
    }
  };

  const abrirInvestigacion = (caso, esLectura = false) => {
    setCasoSeleccionado(caso);
    setModoLectura(esLectura);
    setTipoCierre(caso.tipo_cierre || 'FALSO_POSITIVO');
    setNotaForense(caso.nota_forense || '');
  };

  const guardarDictamen = async () => {
    if (!notaForense.trim()) {
      return Swal.fire('Auditoría Requerida', 'La nota de investigación es obligatoria por normativas legales.', 'warning');
    }

    try {
      // 1. Cerramos el ticket normalmente en el panel SOC
      const respuesta = await axios.put(`http://127.0.0.1:8000/api/datos/casos_soc/${casoSeleccionado.id_caso}/cerrar`, {
        tipo_cierre: tipoCierre,
        nota_forense: notaForense
      });
      
      // 2. DISPARO DEL KILL SWITCH DIRECTO SI EL GERENTE CONFIRMA FRAUDE
      if (tipoCierre === 'FRAUDE_CONFIRMADO') {
         // Buscamos el código exacto del crédito en la alerta
         const matchFolio = casoSeleccionado.descripcion_alerta.match(/CRED-\d{4}-\d+-\d+/);
         const folioExtraido = matchFolio ? matchFolio[0] : null;

         if (folioExtraido) {
             try {
                 // Mandamos la orden directa a Python para congelar la cuenta global del socio
                 await axios.put(`http://127.0.0.1:8000/api/datos/socios/inhabilitar_por_folio/${folioExtraido}`);
                 Swal.fire('¡Kill Switch Activado!', `El perfil global del socio dueño del crédito ${folioExtraido} ha sido bloqueado de forma permanente.`, 'success');
             } catch (e) {
                 console.error("Fallo al inhabilitar", e);
                 Swal.fire('Error de Afectación', `El ticket se archivó, pero no se pudo actualizar el estado del socio en la base de datos principal.`, 'error');
             }
         }
      } else {
          Swal.fire({
            title: 'Incidente Resuelto', 
            text: respuesta.data.mensaje, 
            icon: 'success',
            confirmButtonColor: '#0f172a'
          });
      }
      
      setCasoSeleccionado(null);
      cargarCasos();
    } catch (e) {
      Swal.fire('Error', 'No se pudo archivar el incidente.', 'error');
    }
  };

  const generarReporteGubernamental = () => {
    const csvContent = "\uFEFF" + `REPORTE OFICIAL DE OPERACIONES SOSPECHOSAS\nCódigo de Operación: ${casoSeleccionado.codigo_ticket}\nFecha de Detección: ${new Date(casoSeleccionado.fecha_alerta).toLocaleString()}\nDescripción del Peligro: ${casoSeleccionado.descripcion_alerta}\nDictamen Final de Auditoría: ${notaForense}\nEstado de Resolución: Fraude Confirmado`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Reporte_Gubernamental_${casoSeleccionado.codigo_ticket}.csv`;
    link.click();
  };

  const exportarHistorialGeneral = () => {
    if (casosFiltrados.length === 0) return Swal.fire('Vació', 'No hay incidentes para exportar', 'info');
    
    const cabeceras = ["CÓDIGO TICKET", "FECHA ALERTA", "ORIGEN DEL PROBLEMA", "DESCRIPCIÓN", "ESTADO ACTUAL", "RESOLUCIÓN"];
    const filas = casosFiltrados.map(c => [
      c.codigo_ticket, new Date(c.fecha_alerta).toLocaleString('es-BO'), c.modulo_origen, 
      c.descripcion_alerta.replace(/;/g, ','), c.estado, (c.tipo_cierre || 'Pendiente')
    ].join(";"));

    const csvContent = "\uFEFF" + [cabeceras.join(";"), ...filas].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Historial_Seguridad_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div style={styles.titleGroup}>
          <h1 style={styles.title}><i className="fa-solid fa-shield-virus" style={{color: '#ef4444', marginRight: '10px'}}></i>Centro de Gestión de Incidentes de Ciberseguridad</h1>
          <p style={styles.subtitle}>Supervisión, asignación y resolución forense de alertas automáticas del sistema bancario.</p>
        </div>
      </div>

      <div style={styles.gridCards}>
        <div style={styles.indicadorCard}>
          <div style={styles.indicadorIcon('#dc2626', '#fef2f2')}><i className="fa-solid fa-triangle-exclamation"></i></div>
          <div>
            <div style={styles.indicadorTitle}>Alertas sin Atender</div>
            <div style={styles.indicadorValue}>{abiertos}</div>
          </div>
        </div>
        <div style={styles.indicadorCard}>
          <div style={styles.indicadorIcon('#ca8a04', '#fef9c3')}><i className="fa-solid fa-user-shield"></i></div>
          <div>
            <div style={styles.indicadorTitle}>En Investigación Activa</div>
            <div style={styles.indicadorValue}>{enProceso}</div>
          </div>
        </div>
        <div style={styles.indicadorCard}>
          <div style={styles.indicadorIcon('#15803d', '#dcfce7')}><i className="fa-solid fa-check-double"></i></div>
          <div>
            <div style={styles.indicadorTitle}>Casos Auditados y Cerrados</div>
            <div style={styles.indicadorValue}>{resueltos}</div>
          </div>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.controlsArea}>
          <div style={styles.filterGroup}>
            <input type="text" placeholder="Buscar por código o detalle..." value={busqueda} onChange={e=>setBusqueda(e.target.value)} style={styles.input} />
            <select value={filtroEstado} onChange={e=>setFiltroEstado(e.target.value)} style={styles.select}>
              <option value="TODOS">Todos los Estados Operativos</option>
              <option value="ABIERTO">Nuevos Incidentes (Sin asignar)</option>
              <option value="EN_PROCESO">Investigaciones en Curso</option>
              <option value="CERRADO_RESUELTO">Historial Archivo Central</option>
            </select>
          </div>
          <button onClick={exportarHistorialGeneral} style={styles.exportBtn}><i className="fa-solid fa-file-export"></i> Descargar Historial Completo</button>
        </div>

        <div style={{overflowX: 'auto'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Código Ticket</th>
                <th style={styles.th}>Fecha de Registro</th>
                <th style={styles.th}>Origen / Módulo</th>
                <th style={styles.th}>Descripción de la Amenaza</th>
                <th style={styles.th}>Estado Operativo</th>
                <th style={styles.th}>Acción Requerida</th>
              </tr>
            </thead>
            <tbody>
              {casosFiltrados.length > 0 ? casosFiltrados.map(c => (
                <tr key={c.id_caso} style={{backgroundColor: c.estado === 'ABIERTO' ? '#fef2f2' : 'transparent'}}>
                  <td style={{...styles.td, fontWeight: '900', color: '#1e293b'}}>{c.codigo_ticket}</td>
                  <td style={styles.td}>{new Date(c.fecha_alerta).toLocaleString('es-BO')}</td>
                  <td style={styles.td}>
                    <div style={{fontWeight: 'bold', color: '#0f172a'}}>{c.usuario_nickname}</div>
                    <div style={{fontSize: '11px', color: '#64748b'}}>{c.modulo_origen}</div>
                  </td>
                  <td style={{...styles.td, color: c.estado === 'ABIERTO' ? '#dc2626' : '#475569', fontWeight: c.estado === 'ABIERTO' ? 'bold' : 'normal', width: '30%'}}>
                    {c.descripcion_alerta}
                  </td>
                  <td style={styles.td}>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
                      <span style={styles.badge(c.estado)}>{c.estado.replace(/_/g, ' ')}</span>
                      {c.analista_asignado && <span style={{fontSize: '10px', color: '#64748b'}}>Por: {c.analista_asignado}</span>}
                    </div>
                  </td>
                  <td style={styles.td}>
                    {c.estado === 'ABIERTO' && (
                      <button onClick={() => tomarCaso(c)} style={styles.actionBtnVerde}>
                        <i className="fa-solid fa-hand-paper"></i> Asignarme Caso
                      </button>
                    )}
                    {c.estado === 'EN_PROCESO' && (
                      <button onClick={() => abrirInvestigacion(c, false)} style={styles.actionBtn}>
                        <i className="fa-solid fa-microscope"></i> Investigar
                      </button>
                    )}
                    {c.estado === 'CERRADO_RESUELTO' && (
                      <button onClick={() => abrirInvestigacion(c, true)} style={styles.actionBtn}>
                        <i className="fa-solid fa-eye"></i> Ver Dictamen
                      </button>
                    )}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="6" style={{textAlign: 'center', padding: '30px', color: '#64748b'}}>No se encontraron incidentes en el registro.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {casoSeleccionado && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px'}}>
               <h2 style={{margin: 0, fontSize: '20px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px'}}>
                 <i className="fa-solid fa-file-shield" style={{color: '#3b82f6'}}></i> Expediente {casoSeleccionado.codigo_ticket}
               </h2>
               {modoLectura && <span style={{backgroundColor: '#e2e8f0', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold'}}>Módulo de Lectura</span>}
            </div>
            <p style={{fontSize: '13px', color: '#64748b', marginBottom: '20px'}}>Documentación legal de auditoría y resolución del incidente.</p>

            <div style={styles.infoPanel}>
              <div><span style={{fontSize: '11px', fontWeight: 'bold', color: '#64748b'}}>MÓDULO DE ORIGEN:</span> <span style={{fontSize: '13px', fontWeight: 'bold'}}>{casoSeleccionado.modulo_origen}</span></div>
              <div><span style={{fontSize: '11px', fontWeight: 'bold', color: '#dc2626'}}>ALERTA REGISTRADA:</span> <span style={{fontSize: '13px', color: '#7f1d1d'}}>{casoSeleccionado.descripcion_alerta}</span></div>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px'}}>
              <label style={{fontSize: '12px', fontWeight: 'bold', color: '#475569'}}>CLASIFICACIÓN Y RESOLUCIÓN FINAL</label>
              <select 
                value={tipoCierre} 
                onChange={e=>setTipoCierre(e.target.value)} 
                style={styles.select}
                disabled={modoLectura}
              >
                <option value="FALSO_POSITIVO">Error Humano Leve / Falso Positivo</option>
                <option value="EXCEPCION_APROBADA">Excepción de Riesgo Aprobada por Gerencia</option>
                <option value="FRAUDE_CONFIRMADO">Ataque o Fraude Confirmado (Peligro Alto)</option>
              </select>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontSize: '12px', fontWeight: 'bold', color: '#475569'}}>NOTA DE INVESTIGACIÓN (OBLIGATORIO PARA AUDITORÍA)</label>
              <textarea 
                value={notaForense} 
                onChange={e=>setNotaForense(e.target.value)} 
                placeholder="Describa qué provocó la alerta, qué revisión se hizo y por qué se toma esta decisión final..." 
                style={styles.textarea}
                disabled={modoLectura}
              ></textarea>
            </div>

            <div style={styles.modalBtnGroup}>
              <button onClick={() => setCasoSeleccionado(null)} style={{padding: '10px 15px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', backgroundColor: '#f1f5f9', color: '#475569'}}>
                {modoLectura ? 'Cerrar Vista' : 'Cancelar'}
              </button>
              
              {!modoLectura && (
                <button onClick={guardarDictamen} style={{padding: '10px 20px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', backgroundColor: '#0f172a', color: 'white'}}>
                  <i className="fa-solid fa-lock"></i> Sellar y Archivar Caso
                </button>
              )}

              {(tipoCierre === 'FRAUDE_CONFIRMADO' && !modoLectura) && (
                <button onClick={generarReporteGubernamental} style={{padding: '10px 20px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', backgroundColor: '#dc2626', color: 'white'}}>
                  <i className="fa-solid fa-file-invoice"></i> Generar Reporte Oficial
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}