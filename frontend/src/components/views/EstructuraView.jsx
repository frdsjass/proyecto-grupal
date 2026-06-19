import React, { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  title: { fontSize: '24px', color: '#111827', margin: 0 },
  subtitle: { color: '#64748b', fontSize: '15px', marginTop: '5px' },
  addBtn: { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px', transition: 'background-color 0.2s' },
  
  gridContainer: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' },
  section: { backgroundColor: 'white', borderRadius: '10px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '2px solid #f1f5f9', paddingBottom: '15px', marginBottom: '20px' },
  sectionTitle: { margin: 0, fontSize: '18px', color: '#1e293b' },
  
  cardList: { display: 'flex', flexDirection: 'column', gap: '15px' },
  card: (riskBg, riskBorder, isInactive) => ({ 
    padding: '20px', borderRadius: '8px', backgroundColor: isInactive ? '#f8fafc' : riskBg, 
    border: `1px solid ${isInactive ? '#cbd5e1' : riskBorder}`, display: 'flex', flexDirection: 'column', 
    gap: '10px', transition: 'transform 0.2s', opacity: isInactive ? 0.7 : 1, cursor: 'default' 
  }),
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitleRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  cardTitle: { margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#0f172a' },
  cardSubtitle: { fontSize: '12px', color: '#64748b', marginTop: '4px' },
  badge: (bg, color) => ({ padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', backgroundColor: bg, color: color, display: 'flex', alignItems: 'center', gap: '5px' }),
  
  editIcon: { color: '#94a3b8', cursor: 'pointer', fontSize: '14px', transition: 'color 0.2s' },
  
  statsRow: { display: 'flex', gap: '15px', marginTop: '10px', fontSize: '13px', color: '#475569', alignItems: 'center' },
  statItem: { display: 'flex', alignItems: 'center', gap: '6px' },
  
  actionBtn: (isActive) => ({
    marginLeft: 'auto', padding: '6px 12px', backgroundColor: isActive ? '#fee2e2' : '#dcfce7',
    color: isActive ? '#b91c1c' : '#15803d', border: 'none', borderRadius: '4px', fontSize: '11px',
    fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px'
  }),

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '450px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  modalContentReport: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '500px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' },
  label: { fontSize: '13px', color: '#4b5563', fontWeight: '600' },
  input: { padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' },
  cancelBtn: { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  saveBtn: { padding: '10px 15px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' },
  checkboxLabel: { fontSize: '13px', color: '#334155', cursor: 'pointer', flex: 1 },
  reportSection: { marginTop: '15px', marginBottom: '15px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }
};

export default function EstructuraView({ data, recargarDatos }) {
  const [modalMode, setModalMode] = useState(null);
  const [formData, setFormData] = useState({ id: null, nombre: '', direccion: '' });
  const [loading, setLoading] = useState(false);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [repBusqueda, setRepBusqueda] = useState('');
  const [repEstado, setRepEstado] = useState('TODOS');
  const [repTipo, setRepTipo] = useState('AMBOS'); 
  const [colsExport, setColsExport] = useState({
    tipo: true, nombre: true, direccion: true, estado: true, total_usuarios: true, riesgo: true
  });

  if (!data) return null;

  const opcionesSugeridas = [];
  if (repTipo === 'AMBOS' || repTipo === 'SUCURSAL') {
    data.sucursales.forEach(s => opcionesSugeridas.push(s.nombre));
  }
  if (repTipo === 'AMBOS' || repTipo === 'DEPARTAMENTO') {
    data.departamentos.forEach(d => opcionesSugeridas.push(d.nombre));
  }

  const evaluarRiesgo = (id, tipo, estadoPropio) => {
    if (estadoPropio === 'INACTIVO') {
      return { 
        total: 0, activos: 0, bloqueados: 0, 
        ui: { nivel: 'INHABILITADO', color: '#475569', bgBadge: '#e2e8f0', bgCard: '#f8fafc', border: '#cbd5e1', icon: 'fa-ban' } 
      };
    }

    const usuariosAsignados = data.usuarios.filter(u => 
      tipo === 'sucursal' ? u.id_sucursal === id : u.id_departamento === id
    );
    
    const total = usuariosAsignados.length;
    const activos = usuariosAsignados.filter(u => u.estado_cuenta === 'ACTIVO').length;
    const inactivos = usuariosAsignados.filter(u => u.estado_cuenta === 'INACTIVO').length;
    const bloqueados = usuariosAsignados.filter(u => u.estado_cuenta === 'BLOQUEADO').length;

    let ui = { nivel: 'SIN DATOS', color: '#64748b', bgBadge: '#f1f5f9', bgCard: '#f8fafc', border: '#e2e8f0', icon: 'fa-circle-minus' };

    if (total > 0) {
      if (bloqueados >= 2 || (bloqueados === 1 && total <= 3)) {
        ui = { nivel: 'RIESGO ALTO', color: '#b91c1c', bgBadge: '#fee2e2', bgCard: '#fef2f2', border: '#fecaca', icon: 'fa-fire' };
      } else if (bloqueados === 1 || inactivos >= 2) {
        ui = { nivel: 'RIESGO MEDIO', color: '#b45309', bgBadge: '#fef3c7', bgCard: '#fffbeb', border: '#fde68a', icon: 'fa-triangle-exclamation' };
      } else {
        ui = { nivel: 'SEGURO', color: '#15803d', bgBadge: '#dcfce7', bgCard: '#f0fdf4', border: '#bbf7d0', icon: 'fa-shield-check' };
      }
    }

    return { total, activos, bloqueados, ui };
  };

  const abrirModal = (modo, item = null) => {
    if (item) {
      setFormData({
        id: modo.includes('sucursal') ? item.id_sucursal : item.id_departamento,
        nombre: item.nombre,
        direccion: item.direccion || ''
      });
    } else {
      setFormData({ id: null, nombre: '', direccion: '' });
    }
    setModalMode(modo);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // --- EXPRESIONES REGULARES DE VALIDACIÓN ---
    const regexSoloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    const regexLetrasYNumeros = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/;
    // Permite letras, números, espacios y caracteres comunes de direcciones (# . , - / °)
    const regexDireccion = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s#.,\-\/°]+$/;

    // 1. Validación de Nombre Mínimo
    if (formData.nombre.trim().length < 3) {
      return Swal.fire({ icon: 'error', title: 'Nombre muy corto', text: 'El nombre debe tener al menos 3 caracteres.' });
    }

    // 2. Validación de Caracteres en el Nombre según el tipo (Sucursal vs Departamento)
    if (modalMode.includes('sucursal')) {
      if (!regexSoloLetras.test(formData.nombre)) {
        return Swal.fire({ 
          icon: 'error', 
          title: 'Caracteres Inválidos', 
          text: 'El nombre de la sucursal solo puede contener letras y espacios. No introduzcas números ni símbolos.' 
        });
      }
    } else if (modalMode.includes('depto')) {
      if (!regexLetrasYNumeros.test(formData.nombre)) {
        return Swal.fire({ 
          icon: 'error', 
          title: 'Caracteres Inválidos', 
          text: 'El nombre del departamento solo puede contener letras y números. No uses símbolos raros (@, !, $, etc.).' 
        });
      }
    }

    // 3. Validación de Dirección (Solo si es sucursal)
    if (modalMode.includes('sucursal')) {
      if (formData.direccion.trim().length < 5) {
        return Swal.fire({ icon: 'error', title: 'Dirección inválida', text: 'Ingresa una dirección física válida (mínimo 5 caracteres).' });
      }
      if (!regexDireccion.test(formData.direccion)) {
        return Swal.fire({ 
          icon: 'error', 
          title: 'Símbolos no permitidos', 
          text: 'La dirección contiene símbolos inválidos. Usa solo letras, números y puntuación básica (#, ., -, /, °).' 
        });
      }
    }

    setLoading(true);
    try {
      const isSucursal = modalMode.includes('sucursal');
      const isEdit = modalMode.includes('editar');
      const endpoint = isSucursal ? '/api/datos/sucursales' : '/api/datos/departamentos';
      const payload = isSucursal ? { nombre: formData.nombre, direccion: formData.direccion } : { nombre: formData.nombre };
      
      if (isEdit) {
        await axios.put(`http://127.0.0.1:8000${endpoint}/${formData.id}`, payload);
        Swal.fire('Actualizado', 'Los datos se guardaron correctamente.', 'success');
      } else {
        await axios.post(`http://127.0.0.1:8000${endpoint}`, payload);
        Swal.fire('Registrado', 'La nueva entidad fue creada con éxito.', 'success');
      }
      
      recargarDatos();
      setModalMode(null);
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'Hubo un problema de conexión con el servidor.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleEstado = async (id, tipo, estadoActual, totalUsuarios) => {
    if (estadoActual === 'ACTIVO' && totalUsuarios > 0) {
      return Swal.fire({ icon: 'error', title: 'Acción Denegada', text: `No puedes inhabilitar esta área porque aún tiene ${totalUsuarios} usuario(s) asignado(s). Transfiérelos primero.`});
    }

    const accionTxt = estadoActual === 'ACTIVO' ? 'inhabilitar' : 'activar';
    const result = await Swal.fire({
      title: `¿Confirmar acción?`, text: `¿Estás seguro de que deseas ${accionTxt} este registro?`, icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#3085d6', cancelButtonColor: '#d33', confirmButtonText: `Sí, ${accionTxt}`, cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        const endpoint = tipo === 'sucursal' ? `/api/datos/sucursales/${id}/estado` : `/api/datos/departamentos/${id}/estado`;
        await axios.put(`http://127.0.0.1:8000${endpoint}`);
        Swal.fire('Realizado', `El estado ha sido actualizado.`, 'success');
        recargarDatos();
      } catch (error) {
        console.error(error);
        Swal.fire('Error', 'No se pudo actualizar el estado.', 'error');
      }
    }
  };

  const handleToggleCol = (col) => setColsExport(prev => ({ ...prev, [col]: !prev[col] }));

  const procesarExportacion = () => {
    const listaCompleta = [
      ...data.sucursales.map(s => ({ ...s, tipoEntidad: 'SUCURSAL', id_real: s.id_sucursal })),
      ...data.departamentos.map(d => ({ ...d, tipoEntidad: 'DEPARTAMENTO', id_real: d.id_departamento, direccion: 'N/A' }))
    ];

    const datosAExportar = listaCompleta.filter(item => {
      const coincideBusqueda = item.nombre.toLowerCase().includes(repBusqueda.toLowerCase());
      const estadoItem = item.estado || 'ACTIVO';
      const coincideEstado = repEstado === 'TODOS' || estadoItem === repEstado;
      const coincideTipo = repTipo === 'AMBOS' || item.tipoEntidad === repTipo;
      
      return coincideBusqueda && coincideEstado && coincideTipo;
    });

    if (datosAExportar.length === 0) {
      return Swal.fire('Sin Datos', 'No hay registros que coincidan con estos filtros.', 'info');
    }

    const separador = ";"; 
    const cabeceras = [];
    if (colsExport.tipo) cabeceras.push("TIPO DE ÁREA");
    if (colsExport.nombre) cabeceras.push("NOMBRE OFICIAL");
    if (colsExport.direccion) cabeceras.push("DIRECCIÓN FÍSICA");
    if (colsExport.estado) cabeceras.push("ESTADO ACTUAL");
    if (colsExport.total_usuarios) cabeceras.push("USUARIOS ASIGNADOS");
    if (colsExport.riesgo) cabeceras.push("NIVEL DE RIESGO");
    
    const filasCSV = datosAExportar.map(item => {
      const fila = [];
      const estadoItem = item.estado || 'ACTIVO';
      const analisis = evaluarRiesgo(item.id_real, item.tipoEntidad.toLowerCase(), estadoItem);

      if (colsExport.tipo) fila.push(item.tipoEntidad);
      if (colsExport.nombre) fila.push(item.nombre.replace(/;/g, ''));
      if (colsExport.direccion) fila.push((item.direccion || 'N/A').replace(/;/g, ''));
      if (colsExport.estado) fila.push(estadoItem);
      if (colsExport.total_usuarios) fila.push(analisis.total);
      if (colsExport.riesgo) fila.push(analisis.ui.nivel);
      
      return fila.join(separador);
    });

    const contenidoCSV = "\uFEFF" + [cabeceras.join(separador), ...filasCSV].join('\n');
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    const fecha = new Date().toISOString().split('T')[0];
    link.setAttribute("href", url);
    link.setAttribute("download", `Reporte_Estructura_Organizacional_${fecha}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsExportModalOpen(false);
    Swal.fire('Exportado', 'El reporte se ha descargado exitosamente.', 'success');
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}>Estructura Organizacional</h1>
          <p style={styles.subtitle}>Mapa de calor corporativo y telemetría de riesgos por área.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => setIsExportModalOpen(true)} 
            style={{ ...styles.addBtn, backgroundColor: '#10b981' }} 
          >
            <i className="fa-solid fa-file-export"></i> Reporte
          </button>

          <button style={{...styles.addBtn, backgroundColor: '#475569'}} onClick={() => abrirModal('nuevo_depto')}>
            <i className="fa-solid fa-folder-plus"></i> Nuevo Departamento
          </button>
          <button style={styles.addBtn} onClick={() => abrirModal('nueva_sucursal')}>
            <i className="fa-solid fa-building-circle-check"></i> Nueva Sucursal
          </button>
        </div>
      </div>

      <div style={styles.gridContainer}>
        {/* COLUMNA SUCURSALES */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <i className="fa-solid fa-location-dot" style={{ fontSize: '20px', color: '#2563eb' }}></i>
            <h2 style={styles.sectionTitle}>Red de Sucursales</h2>
          </div>
          <div style={styles.cardList}>
            {data.sucursales.map(sucursal => {
              const estado = sucursal.estado || 'ACTIVO';
              const isInactive = estado === 'INACTIVO';
              const analisis = evaluarRiesgo(sucursal.id_sucursal, 'sucursal', estado);
              
              return (
                <div key={sucursal.id_sucursal} style={styles.card(analisis.ui.bgCard, analisis.ui.border, isInactive)}>
                  <div style={styles.cardTop}>
                    <div>
                      <div style={styles.cardTitleRow}>
                        <h3 style={styles.cardTitle}>{sucursal.nombre}</h3>
                        {!isInactive && (
                          <i className="fa-solid fa-pen" style={styles.editIcon} title="Editar" onClick={() => abrirModal('editar_sucursal', sucursal)}></i>
                        )}
                      </div>
                      {sucursal.direccion && <div style={styles.cardSubtitle}><i className="fa-solid fa-map-pin"></i> {sucursal.direccion}</div>}
                    </div>
                    <span style={styles.badge(analisis.ui.bgBadge, analisis.ui.color)}>
                      <i className={`fa-solid ${analisis.ui.icon}`}></i> {analisis.ui.nivel}
                    </span>
                  </div>
                  <div style={styles.statsRow}>
                    {!isInactive && (
                      <>
                        <div style={styles.statItem}><i className="fa-solid fa-users"></i> {analisis.total} Usuarios</div>
                        <div style={{...styles.statItem, color: '#15803d', fontWeight: 'bold'}}><i className="fa-solid fa-user-check"></i> {analisis.activos} Activos</div>
                      </>
                    )}
                    <button onClick={() => toggleEstado(sucursal.id_sucursal, 'sucursal', estado, analisis.total)} style={styles.actionBtn(estado === 'ACTIVO')}>
                      <i className={`fa-solid ${estado === 'ACTIVO' ? 'fa-power-off' : 'fa-check'}`}></i>
                      {estado === 'ACTIVO' ? 'Inhabilitar' : 'Activar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COLUMNA DEPARTAMENTOS */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <i className="fa-solid fa-network-wired" style={{ fontSize: '20px', color: '#7c3aed' }}></i>
            <h2 style={styles.sectionTitle}>Departamentos</h2>
          </div>
          <div style={styles.cardList}>
            {data.departamentos.map(depto => {
              const estado = depto.estado || 'ACTIVO';
              const isInactive = estado === 'INACTIVO';
              const analisis = evaluarRiesgo(depto.id_departamento, 'departamento', estado);
              
              return (
                <div key={depto.id_departamento} style={styles.card(analisis.ui.bgCard, analisis.ui.border, isInactive)}>
                  <div style={styles.cardTop}>
                    <div style={styles.cardTitleRow}>
                      <h3 style={styles.cardTitle}>{depto.nombre}</h3>
                      {!isInactive && (
                        <i className="fa-solid fa-pen" style={styles.editIcon} title="Editar" onClick={() => abrirModal('editar_depto', depto)}></i>
                      )}
                    </div>
                    <span style={styles.badge(analisis.ui.bgBadge, analisis.ui.color)}>
                      <i className={`fa-solid ${analisis.ui.icon}`}></i> {analisis.ui.nivel}
                    </span>
                  </div>
                  <div style={styles.statsRow}>
                    {!isInactive && (
                      <>
                        <div style={styles.statItem}><i className="fa-solid fa-users"></i> {analisis.total} Usuarios</div>
                        <div style={{...styles.statItem, color: '#15803d', fontWeight: 'bold'}}><i className="fa-solid fa-user-check"></i> {analisis.activos} Activos</div>
                      </>
                    )}
                    <button onClick={() => toggleEstado(depto.id_departamento, 'departamento', estado, analisis.total)} style={styles.actionBtn(estado === 'ACTIVO')}>
                      <i className={`fa-solid ${estado === 'ACTIVO' ? 'fa-power-off' : 'fa-check'}`}></i>
                      {estado === 'ACTIVO' ? 'Inhabilitar' : 'Activar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MODAL MULTIUSO (CRUD) */}
      {modalMode && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={{ margin: 0, color: '#111827', fontSize: '20px', marginBottom: '5px' }}>
              {modalMode.includes('editar') ? 'Editar' : 'Registrar'} {modalMode.includes('sucursal') ? 'Sucursal' : 'Departamento'}
            </h2>
            <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '20px' }}>
              {modalMode.includes('editar') ? 'Modifique los datos seleccionados.' : 'Ingrese los datos oficiales para añadir a la topología.'}
            </p>
            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Nombre de la entidad</label>
                <input required type="text" placeholder="Ej: Agencia Obrajes" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} style={styles.input} />
              </div>

              {modalMode.includes('sucursal') && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Dirección Física</label>
                  <input required type="text" placeholder="Ej: Av. Hernando Siles #123" value={formData.direccion} onChange={(e) => setFormData({ ...formData, direccion: e.target.value })} style={styles.input} />
                </div>
              )}

              <div style={styles.modalActions}>
                <button type="button" onClick={() => setModalMode(null)} style={styles.cancelBtn}>Cancelar</button>
                <button type="submit" disabled={loading} style={{...styles.saveBtn, opacity: loading ? 0.7 : 1}}>{loading ? 'Guardando...' : 'Confirmar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE REPORTES */}
      {isExportModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContentReport}>
            <h2 style={{ margin: 0, color: '#111827', fontSize: '18px' }}>Reporte de Áreas y Riesgos</h2>
            <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '10px' }}>Genere un reporte unificado de la estructura de la cooperativa.</p>
            
            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-filter"></i> 1. Filtros del Reporte Combinado</h3>
              
              <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={styles.formGroup}>
                    <label style={{fontSize: '12px', color: '#64748b'}}>Tipo de Entidad:</label>
                    <select value={repTipo} onChange={(e) => setRepTipo(e.target.value)} style={styles.input}>
                      <option value="AMBOS">Todos (Sucursales y Deptos)</option>
                      <option value="SUCURSAL">Solo Sucursales</option>
                      <option value="DEPARTAMENTO">Solo Departamentos</option>
                    </select>
                  </div>
                  <div style={styles.formGroup}>
                    <label style={{fontSize: '12px', color: '#64748b'}}>Estado:</label>
                    <select value={repEstado} onChange={(e) => setRepEstado(e.target.value)} style={styles.input}>
                      <option value="TODOS">Todos los estados</option>
                      <option value="ACTIVO">Habilitados</option>
                      <option value="INACTIVO">Inhabilitados</option>
                    </select>
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={{fontSize: '12px', color: '#64748b'}}>Término específico (Sugerido por Tipo):</label>
                  
                  <datalist id="opciones-entidades">
                    {opcionesSugeridas.map((opcion, index) => (
                      <option key={index} value={opcion} />
                    ))}
                  </datalist>

                  <input 
                    type="text" 
                    list="opciones-entidades"
                    value={repBusqueda} 
                    onChange={(e) => setRepBusqueda(e.target.value)} 
                    style={styles.input} 
                    placeholder="Escribe o selecciona de la lista..." 
                  />
                </div>
              </div>
            </div>

            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-table-columns"></i> 2. Columnas a Exportar (DLP)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.tipo} onChange={() => handleToggleCol('tipo')} /><span style={styles.checkboxLabel}>Tipo de Área</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.nombre} onChange={() => handleToggleCol('nombre')} /><span style={styles.checkboxLabel}>Nombre Oficial</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.direccion} onChange={() => handleToggleCol('direccion')} /><span style={styles.checkboxLabel}>Dirección Física</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.estado} onChange={() => handleToggleCol('estado')} /><span style={styles.checkboxLabel}>Estado Actual</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.total_usuarios} onChange={() => handleToggleCol('total_usuarios')} /><span style={styles.checkboxLabel}>Usuarios Asignados</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.riesgo} onChange={() => handleToggleCol('riesgo')} /><span style={styles.checkboxLabel}>Nivel de Riesgo</span></label>
              </div>
            </div>

            <div style={styles.modalActions}>
              <button type="button" onClick={() => setIsExportModalOpen(false)} style={styles.cancelBtn}>Cancelar</button>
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