import React, { useState, useMemo } from 'react';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1400px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  titleGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  title: { fontSize: '26px', color: '#0f172a', margin: 0, fontWeight: '800', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  
  exportBtn: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '10px', alignItems: 'center', fontSize: '14px', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)' },
  
  filterPanel: { backgroundColor: '#ffffff', borderRadius: '10px', padding: '20px', marginBottom: '25px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' },
  filterHeader: { fontSize: '13px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' },
  filterGrid: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '15px', alignItems: 'end' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', color: '#475569', fontWeight: '600' },
  input: { padding: '10px 15px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', backgroundColor: '#f8fafc', transition: 'border-color 0.2s' },
  clearBtn: { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', transition: 'all 0.2s' },

  tableWrapper: { backgroundColor: '#ffffff', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  th: { backgroundColor: '#f8fafc', color: '#334155', padding: '15px 20px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid #e2e8f0', fontWeight: 'bold' },
  td: { padding: '15px 20px', borderBottom: '1px solid #f1f5f9', color: '#1e293b', fontSize: '13px', verticalAlign: 'top' },
  tdCode: { fontFamily: 'monospace', color: '#2563eb', fontWeight: '600', backgroundColor: '#eff6ff', padding: '4px 8px', borderRadius: '4px', letterSpacing: '0.5px' },
  
  // MOTOR DE ETIQUETAS MEJORADO (Abarca Bóveda, Expedientes y SOC)
  badge: (accion) => {
    const act = accion.toUpperCase();
    let bg = '#f1f5f9', color = '#475569', border = '#cbd5e1'; 
    
    if (act.includes('CREAR') || act.includes('EXITOSO') || act.includes('APROBAR') || act.includes('DESEMBOLSAR') || act.includes('SELLAR') || act.includes('RESOLVER')) {
      bg = '#dcfce7'; color = '#065f46'; border = '#bbf7d0'; 
    } else if (act.includes('ELIMINAR') || act.includes('BLOQUEO') || act.includes('RECHAZADO') || act.includes('REVOCAR') || act.includes('FALLIDO') || act.includes('FRAUDE') || act.includes('INHABILITAR')) {
      bg = '#fee2e2'; color = '#991b1b'; border = '#fecaca'; 
    } else if (act.includes('EDITAR') || act.includes('ESTADO') || act.includes('ASIGNAR') || act.includes('AUDITAR') || act.includes('INVESTIGAR')) {
      bg = '#fef3c7'; color = '#92400e'; border = '#fde68a'; 
    } else if (act.includes('DESPLEGAR') || act.includes('ESCANEO') || act.includes('EXPORTAR')) {
      bg = '#e0e7ff'; color = '#1e40af'; border = '#bfdbfe'; 
    }

    return { padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', backgroundColor: bg, color: color, border: `1px solid ${border}`, display: 'inline-block', whiteSpace: 'nowrap' };
  },

  paginationWrapper: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0' },
  pageInfo: { fontSize: '13px', color: '#64748b' },
  pageControls: { display: 'flex', gap: '5px' },
  pageBtn: (active, disabled) => ({ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: active ? '#2563eb' : '#ffffff', color: active ? 'white' : disabled ? '#94a3b8' : '#334155', cursor: disabled ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '13px', transition: 'all 0.2s' }),

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '500px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' },
  checkboxGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' },
  checkboxLabel: { fontSize: '13px', color: '#334155', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }
};

export default function BitacoraView({ data, recargarBitacora, actualizando }) { 
  const [globalSearch, setGlobalSearch] = useState('');
  const [filterModulo, setFilterModulo] = useState('TODOS');
  const [filterAccionTipo, setFilterAccionTipo] = useState('TODAS');
  
  const getFechaLocalHoy = () => {
    const fecha = new Date();
    fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset());
    return fecha.toISOString().split('T')[0];
  };
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportCols, setExportCols] = useState({
    fecha: true, usuario: true, modulo: true, accion: true, detalle: true
  });

  if (!data || !data.bitacora_auditoria) {
    return <div style={{padding: '30px', textAlign: 'center', color: '#64748b'}}>Cargando telemetría del sistema...</div>;
  }

  const modulosUnicos = [...new Set(data.bitacora_auditoria.map(log => log.modulo))].sort();

  const logsFiltrados = useMemo(() => {
    return data.bitacora_auditoria.filter(log => {
      let matchSearch = true;
      if (globalSearch.trim() !== '') {
        const searchRegex = new RegExp(globalSearch.trim(), 'i');
        const textoUnificado = `${log.usuario_nickname} ${log.detalle} ${log.accion} ${log.modulo}`;
        matchSearch = searchRegex.test(textoUnificado);
      }

      const matchModulo = filterModulo === 'TODOS' || log.modulo === filterModulo;

      let matchAccion = true;
      const accionStr = log.accion.toUpperCase();
      if (filterAccionTipo === 'CREACIONES') matchAccion = accionStr.includes('CREAR') || accionStr.includes('DESPLEGAR') || accionStr.includes('SELLAR');
      if (filterAccionTipo === 'ELIMINACIONES') matchAccion = accionStr.includes('ELIMINAR') || accionStr.includes('REVOCAR') || accionStr.includes('INHABILITAR');
      if (filterAccionTipo === 'MODIFICACIONES') matchAccion = accionStr.includes('EDITAR') || accionStr.includes('ESTADO') || accionStr.includes('AUDITAR') || accionStr.includes('ASIGNAR');
      if (filterAccionTipo === 'SEGURIDAD') matchAccion = accionStr.includes('LOGIN') || accionStr.includes('BLOQUEO') || accionStr.includes('FRAUDE') || accionStr.includes('RESOLVER');

      let matchFecha = true;
      if (log.fecha_hora) {
        const logDate = new Date(log.fecha_hora).getTime();
        if (dateFrom) matchFecha = matchFecha && (logDate >= new Date(dateFrom).getTime());
        if (dateTo) matchFecha = matchFecha && (logDate <= new Date(dateTo).getTime() + 86400000);
      }

      return matchSearch && matchModulo && matchAccion && matchFecha;
    });
  }, [data.bitacora_auditoria, globalSearch, filterModulo, filterAccionTipo, dateFrom, dateTo]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = logsFiltrados.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(logsFiltrados.length / itemsPerPage);

  const cambiarPagina = (pageNumber) => setCurrentPage(pageNumber);

  const limpiarFiltros = () => {
    setGlobalSearch('');
    setFilterModulo('TODOS');
    setFilterAccionTipo('TODAS');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };

  React.useEffect(() => {
    setCurrentPage(1);
  }, [globalSearch, filterModulo, filterAccionTipo, dateFrom, dateTo]);

  const handleToggleExportCol = (col) => setExportCols(prev => ({ ...prev, [col]: !prev[col] }));

  const exportarAuditoria = () => {
    if (logsFiltrados.length === 0) {
      return Swal.fire('Reporte Vacío', 'No hay registros que coincidan con los filtros actuales.', 'info');
    }

    const separador = ";";
    const cabeceras = [];
    if (exportCols.fecha) cabeceras.push("FECHA Y HORA");
    if (exportCols.usuario) cabeceras.push("EJECUTOR (USUARIO)");
    if (exportCols.modulo) cabeceras.push("MÓDULO AFECTADO");
    if (exportCols.accion) cabeceras.push("ACCIÓN TÉCNICA");
    if (exportCols.detalle) cabeceras.push("DETALLE DE AUDITORÍA");

    const filasCSV = logsFiltrados.map(log => {
      const fila = [];
      const fechaLocal = new Date(log.fecha_hora).toLocaleString('es-BO', { 
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute:'2-digit', second:'2-digit' 
      });

      if (exportCols.fecha) fila.push(fechaLocal);
      if (exportCols.usuario) fila.push(log.usuario_nickname);
      if (exportCols.modulo) fila.push(log.modulo);
      if (exportCols.accion) fila.push(log.accion);
      if (exportCols.detalle) fila.push(log.detalle.replace(/;/g, ','));
      
      return fila.join(separador);
    });

    const contenidoCSV = "\uFEFF" + [cabeceras.join(separador), ...filasCSV].join('\n');
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    const fechaReporte = getFechaLocalHoy();
    
    link.setAttribute("href", url);
    link.setAttribute("download", `Auditoria_Sistema_${fechaReporte}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsExportModalOpen(false);
    Swal.fire({
      icon: 'success', title: 'Extracción Completada', 
      text: `Se han exportado ${logsFiltrados.length} registros de auditoría.`,
      confirmButtonColor: '#10b981'
    });
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div style={styles.titleGroup}>
          <h1 style={styles.title}><i className="fa-solid fa-server" style={{color: '#2563eb', marginRight: '10px'}}></i>Registro de Eventos</h1>
          <p style={styles.subtitle}>Bitácora de auditoría. Todo evento en el sistema queda registrado de forma inmutable.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button 
            onClick={recargarBitacora}
            disabled={actualizando}
            style={{
              backgroundColor: '#1e293b', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: actualizando ? 'not-allowed' : 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(30, 41, 59, 0.2)'
            }}
          >
            <i className={`fa-solid fa-arrow-rotate-right ${actualizando ? 'fa-spin' : ''}`} style={{ fontSize: '14px' }}></i>
            {actualizando ? 'Sincronizando...' : 'Actualizar Datos'}
          </button>

          <button style={styles.exportBtn} onClick={() => setIsExportModalOpen(true)}>
            <i className="fa-solid fa-file-csv" style={{fontSize: '18px'}}></i> Extraer Reporte
          </button>
        </div>
      </div>

      <div style={styles.filterPanel}>
        <div style={styles.filterHeader}>
          <i className="fa-solid fa-filter"></i> Motor de Búsqueda y Correlación
        </div>
        
        <div style={styles.filterGrid}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Búsqueda (Usuario, Detalle, ID)</label>
            <input type="text" placeholder="Ej: Admin, Eliminado..." value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} style={styles.input} />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Filtrar por Módulo</label>
            <select value={filterModulo} onChange={(e) => setFilterModulo(e.target.value)} style={styles.input}>
              <option value="TODOS">Todos los Módulos</option>
              {modulosUnicos.map(mod => <option key={mod} value={mod}>{mod}</option>)}
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Tipo de Acción</label>
            <select value={filterAccionTipo} onChange={(e) => setFilterAccionTipo(e.target.value)} style={styles.input}>
              <option value="TODAS">Cualquier Acción</option>
              <option value="SEGURIDAD">Eventos de Seguridad (Login/Bloqueos)</option>
              <option value="CREACIONES">Nuevos Registros (Crear/Sellar)</option>
              <option value="MODIFICACIONES">Actualizaciones (Editar/Auditar)</option>
              <option value="ELIMINACIONES">Bajas (Eliminar/Inhabilitar)</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Rango: Desde</label>
            <input type="date" max={getFechaLocalHoy()} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={styles.input} />
          </div>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>Rango: Hasta</label>
            <input type="date" min={dateFrom} max={getFechaLocalHoy()} value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={styles.input} />
          </div>
        </div>

        <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={limpiarFiltros} style={styles.clearBtn}>
            <i className="fa-solid fa-eraser"></i> Limpiar Filtros
          </button>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{...styles.th, width: '15%'}}>Fecha y Hora</th>
              <th style={{...styles.th, width: '15%'}}>Ejecutor</th>
              <th style={{...styles.th, width: '20%'}}>Módulo / Acción</th>
              <th style={{...styles.th, width: '50%'}}>Detalle Técnico</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length > 0 ? (
              currentItems.map((log) => {
                const d = new Date(log.fecha_hora);
                const fechaFormat = d.toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' });
                const horaFormat = d.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

                return (
                  <tr key={log.id_bitacora} style={{ transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 'bold', color: '#0f172a' }}>{fechaFormat}</div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{horaFormat}</div>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.tdCode} title="ID de Sesión del Usuario">
                        <i className="fa-solid fa-user-shield"></i> {log.usuario_nickname}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '5px', fontWeight: 'bold', textTransform: 'uppercase' }}>{log.modulo}</div>
                      <div style={styles.badge(log.accion)}>{log.accion}</div>
                    </td>
                    <td style={{...styles.td, lineHeight: '1.5', color: '#334155'}}>
                      {log.detalle}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                  <i className="fa-solid fa-ghost" style={{ fontSize: '32px', display: 'block', marginBottom: '10px', color: '#cbd5e1' }}></i>
                  No se encontraron eventos que coincidan con los filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {totalPages > 0 && (
          <div style={styles.paginationWrapper}>
            <div style={styles.pageInfo}>
              Mostrando registros <b>{indexOfFirstItem + 1}</b> a <b>{Math.min(indexOfLastItem, logsFiltrados.length)}</b> de un total de <b>{logsFiltrados.length}</b> eventos correlacionados.
            </div>
            <div style={styles.pageControls}>
              <button style={styles.pageBtn(false, currentPage === 1)} onClick={() => cambiarPagina(currentPage - 1)} disabled={currentPage === 1}>
                <i className="fa-solid fa-chevron-left"></i> Anterior
              </button>
              
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                  return (
                    <button key={pageNum} style={styles.pageBtn(currentPage === pageNum, false)} onClick={() => cambiarPagina(pageNum)}>
                      {pageNum}
                    </button>
                  );
                } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                  return <span key={pageNum} style={{ padding: '8px', color: '#94a3b8' }}>...</span>;
                }
                return null;
              })}

              <button style={styles.pageBtn(false, currentPage === totalPages)} onClick={() => cambiarPagina(currentPage + 1)} disabled={currentPage === totalPages}>
                Siguiente <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          </div>
        )}
      </div>

      {isExportModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '20px' }}>
              <i className="fa-solid fa-file-export" style={{ color: '#10b981', marginRight: '8px' }}></i>
              Exportación de Auditoría
            </h2>
            <p style={{ color: '#475569', fontSize: '13px', marginBottom: '20px', lineHeight: '1.5' }}>
              El sistema generará un archivo CSV en formato UTF-8 (Compatible con Excel) aplicando los <b>{logsFiltrados.length}</b> registros que coinciden con sus filtros actuales de búsqueda.
            </p>
            
            <div style={{ marginBottom: '15px' }}>
              <h3 style={{ fontSize: '13px', color: '#0f172a', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Seleccione los campos a extraer:</h3>
              <div style={styles.checkboxGrid}>
                <label style={styles.checkboxLabel}><input type="checkbox" checked={exportCols.fecha} onChange={() => handleToggleExportCol('fecha')} /> Marca de Tiempo</label>
                <label style={styles.checkboxLabel}><input type="checkbox" checked={exportCols.usuario} onChange={() => handleToggleExportCol('usuario')} /> Ejecutor (Usuario)</label>
                <label style={styles.checkboxLabel}><input type="checkbox" checked={exportCols.modulo} onChange={() => handleToggleExportCol('modulo')} /> Módulo Afectado</label>
                <label style={styles.checkboxLabel}><input type="checkbox" checked={exportCols.accion} onChange={() => handleToggleExportCol('accion')} /> Acción Técnica</label>
                <label style={styles.checkboxLabel}><input type="checkbox" checked={exportCols.detalle} onChange={() => handleToggleExportCol('detalle')} /> Detalle de Auditoría</label>
              </div>
            </div>

            <div style={styles.modalActions}>
              <button style={styles.clearBtn} onClick={() => setIsExportModalOpen(false)}>Cancelar</button>
              <button style={styles.exportBtn} onClick={exportarAuditoria}>
                <i className="fa-solid fa-download"></i> Descargar Datos
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}