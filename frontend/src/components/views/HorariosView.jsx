import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  title: { fontSize: '24px', color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' },
  subtitle: { color: '#64748b', fontSize: '15px', marginTop: '5px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '25px', marginBottom: '25px' },
  
  card: { backgroundColor: 'white', borderRadius: '10px', padding: '25px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0' },
  sectionTitle: { fontSize: '16px', color: '#1e293b', fontWeight: 'bold', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  
  btnNuevo: { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', gap: '5px', alignItems: 'center' },
  btnWarning: { backgroundColor: '#f59e0b', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' },
  btnExport: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', gap: '8px', alignItems: 'center', transition: 'all 0.2s' },
  
  horarioList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  horarioItem: { padding: '15px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', borderLeft: '4px solid #3b82f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  horaText: { fontSize: '18px', fontWeight: 'bold', color: '#0f172a', display: 'block', marginTop: '5px' },
  
  tableContainer: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc' },
  td: { padding: '12px 15px', fontSize: '14px', color: '#334155', borderBottom: '1px solid #e2e8f0' },
  
  badge: (tipo) => ({
    padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', margin: '2px', display: 'inline-block',
    backgroundColor: tipo === 'SABADO' || tipo === 'DOMINGO' ? '#fef3c7' : '#dbeafe',
    color: tipo === 'SABADO' || tipo === 'DOMINGO' ? '#b45309' : '#1e40af',
    border: tipo === 'SABADO' || tipo === 'DOMINGO' ? '1px solid #fde68a' : '1px solid #bfdbfe'
  }),
  badgeActive: { backgroundColor: '#dcfce7', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' },
  badgeRevoked: { backgroundColor: '#fee2e2', color: '#991b1b', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', textDecoration: 'line-through' },

  actionBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', margin: '0 5px', color: '#64748b' },
  
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '450px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', maxHeight: '90vh', overflowY: 'auto' },
  modalContentReport: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '500px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' },
  label: { fontSize: '13px', color: '#4b5563', fontWeight: '600' },
  input: { padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' },
  select: { padding: '10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none', backgroundColor: 'white' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' },
  cancelBtn: { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  saveBtn: { padding: '10px 15px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },

  reportSection: { marginTop: '15px', marginBottom: '15px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' },
  checkboxLabel: { fontSize: '13px', color: '#334155', cursor: 'pointer', flex: 1 },
  checkboxWarning: { fontSize: '11px', color: '#f59e0b', fontWeight: 'bold', marginLeft: 'auto' },
  infoBox: { backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', padding: '10px', borderRadius: '6px', fontSize: '12px', color: '#1e3a8a', marginTop: '-5px', marginBottom: '15px' }
};

const formatTimeAMPM = (timeString) => {
  if (!timeString) return "";
  const [hourStr, minuteStr] = timeString.split(':');
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour.toString().padStart(2, '0')}:${minuteStr} ${ampm}`;
};

export default function HorariosView({ data, recargarDatos }) {
  const horarios = data?.horarios_laborales || [];
  const asignaciones = data?.asignaciones_horario || [];
  const usuarios = data?.usuarios || [];
  
  const [listaExcepciones, setListaExcepciones] = useState([]);

  // Estados de Modales
  const [modalTurno, setModalTurno] = useState(false);
  const [modalAsignacion, setModalAsignacion] = useState(false);
  const [modalExcepcion, setModalExcepcion] = useState(false);
  
  const [busquedaEmpleadoLive, setBusquedaEmpleadoLive] = useState('');

  // ESTADOS: MOTOR DE REPORTES
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [repTipoData, setRepTipoData] = useState('ORDINARIOS'); 
  const [repBusqueda, setRepBusqueda] = useState('');
  const [repFechaDesde, setRepFechaDesde] = useState('');
  const [repFechaHasta, setRepFechaHasta] = useState('');
  const [repErrorMsg, setRepErrorMsg] = useState('');
  const [colsExport, setColsExport] = useState({
    empleado: true,
    dias_fecha: true,
    rango_hora: true,
    estado_motivo: true
  });

  const [loading, setLoading] = useState(false);
  const [formTurno, setFormTurno] = useState({ id_horario: null, hora_entrada: '', hora_salida: '' });
  
  // MODIFICADO: Agregamos "nombre_busqueda" a los formularios para el buscador manual
  const [formAsignacion, setFormAsignacion] = useState({ id_empleado: '', nombre_busqueda: '', id_horario: '', dias_semana: [] });
  const [formExcepcion, setFormExcepcion] = useState({ id_empleado: '', nombre_busqueda: '', fecha_excepcion: '', hora_entrada: '', hora_salida: '', motivo: '' });
  
  const [editandoAsignacion, setEditandoAsignacion] = useState(false);
  
  const diasDisponibles = ["LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO", "DOMINGO"];

  const cargarExcepciones = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/datos/excepciones');
      setListaExcepciones(res.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { cargarExcepciones(); }, [data]);

  const hoy = new Date();
  const fechaHoyStr = hoy.toISOString().split('T')[0];
  const limiteMax = new Date();
  limiteMax.setDate(limiteMax.getDate() + 14);
  const fechaLimiteStr = limiteMax.toISOString().split('T')[0];

  const getNombreUsuario = (id) => {
    const u = usuarios.find(x => x.id_usuario === parseInt(id));
    return u ? `${u.nombres} ${u.apellidos}` : 'Usuario Desconocido';
  };

  const getDetalleHorario = (id) => {
    const h = horarios.find(x => x.id_horario === parseInt(id));
    return h ? `${formatTimeAMPM(h.hora_entrada)} a ${formatTimeAMPM(h.hora_salida)}` : 'No Definido';
  };

  const agruparAsignaciones = () => {
    const agrupadas = {};
    asignaciones.forEach(asig => {
      const clave = `${asig.id_empleado}-${asig.id_horario}`;
      if (!agrupadas[clave]) {
        agrupadas[clave] = { id_empleado: asig.id_empleado, id_horario: asig.id_horario, dias: [asig.dia_semana], ids_registros: [asig.id_asignacion] };
      } else {
        agrupadas[clave].dias.push(asig.dia_semana);
        agrupadas[clave].ids_registros.push(asig.id_asignacion);
      }
    });
    return Object.values(agrupadas);
  };

  const asignacionesAgrupadas = agruparAsignaciones();

  const getContextoEmpleado = (id_empleado) => {
    if (!id_empleado) return null;
    const asigsEmpleado = asignacionesAgrupadas.filter(g => parseInt(g.id_empleado) === parseInt(id_empleado));
    if (asigsEmpleado.length === 0) return "El empleado no tiene horarios de acceso actualmente.";
    
    let mensaje = "Horarios actuales del empleado:\n";
    asigsEmpleado.forEach(g => {
        mensaje += `• ${getDetalleHorario(g.id_horario)} (${g.dias.join(', ')})\n`;
    });
    return mensaje;
  };

  const asignacionesFiltradas = asignacionesAgrupadas.filter(grupo => {
    if (busquedaEmpleadoLive === '') return true; 
    const nombreCompleto = getNombreUsuario(grupo.id_empleado).toLowerCase();
    return nombreCompleto.includes(busquedaEmpleadoLive.toLowerCase());
  });

  const abrirModalTurno = (turno = null) => {
    setFormTurno(turno ? { id_horario: turno.id_horario, hora_entrada: turno.hora_entrada, hora_salida: turno.hora_salida } : { id_horario: null, hora_entrada: '', hora_salida: '' });
    setModalTurno(true);
  };

  const handleGuardarTurno = async (e) => {
    e.preventDefault();
    if (formTurno.hora_entrada >= formTurno.hora_salida) {
      Swal.fire({ icon: 'warning', title: 'Horario inválido', text: 'La hora de salida debe ser mayor a la hora de entrada.' }); return;
    }
    setLoading(true);
    try {
      if (formTurno.id_horario) await axios.put(`http://127.0.0.1:8000/api/datos/horarios/${formTurno.id_horario}`, formTurno);
      else await axios.post('http://127.0.0.1:8000/api/datos/horarios', formTurno);
      recargarDatos(); setModalTurno(false);
      Swal.fire({ icon: 'success', title: '¡Guardado!', timer: 2000, showConfirmButton: false });
    } catch (error) { Swal.fire({ icon: 'error', title: 'No se pudo guardar', text: error.response?.data?.detail }); } 
    finally { setLoading(false); }
  };

  const eliminarTurno = async (id) => {
    const res = await Swal.fire({ icon: 'warning', title: '¿Eliminar?', text: 'Se perderán las asignaciones asociadas.', showCancelButton: true });
    if (res.isConfirmed) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/datos/horarios/${id}`);
        recargarDatos(); Swal.fire({ icon: 'success', title: 'Eliminado', timer: 2000, showConfirmButton: false });
      } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: error.response?.data?.detail }); }
    }
  };

  const handleEditAsignacion = (empId, horId, dias) => { 
    setFormAsignacion({ id_empleado: empId, nombre_busqueda: getNombreUsuario(empId), id_horario: horId, dias_semana: dias }); 
    setEditandoAsignacion(true); 
    setModalAsignacion(true); 
  };
  
  const cerrarModalAsignacion = () => { 
    setModalAsignacion(false); 
    setEditandoAsignacion(false); 
    setFormAsignacion({ id_empleado: '', nombre_busqueda: '', id_horario: '', dias_semana: [] }); 
  };

  const handleCrearAsignacion = async (e) => {
    e.preventDefault();
    if (!formAsignacion.id_empleado) { Swal.fire({ icon: 'warning', title: 'Empleado no válido', text: 'Por favor seleccione un empleado de la lista.' }); return; }
    if (formAsignacion.dias_semana.length === 0) { Swal.fire({ icon: 'warning', title: 'Faltan días' }); return; }
    setLoading(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/asignaciones', formAsignacion);
      recargarDatos(); cerrarModalAsignacion();
      Swal.fire({ icon: 'success', title: 'Horario Asignado', timer: 2000, showConfirmButton: false });
    } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: error.response?.data?.detail }); }
    finally { setLoading(false); }
  };

  const eliminarAsignacionBloque = async (ids) => {
    const res = await Swal.fire({ icon: 'warning', title: '¿Revocar acceso?', showCancelButton: true });
    if (res.isConfirmed) {
      try {
        await Promise.all(ids.map(id => axios.delete(`http://127.0.0.1:8000/api/datos/asignaciones/${id}`)));
        recargarDatos(); Swal.fire({ icon: 'success', title: 'Revocado', timer: 2000, showConfirmButton: false });
      } catch (error) { Swal.fire({ icon: 'error', title: 'Error' }); }
    }
  };

  const abrirModalExcepcion = () => {
    setFormExcepcion({ id_empleado: '', nombre_busqueda: '', fecha_excepcion: '', hora_entrada: '', hora_salida: '', motivo: '' });
    setModalExcepcion(true);
  };

  const handleCrearExcepcion = async (e) => {
    e.preventDefault();
    if (!formExcepcion.id_empleado) { Swal.fire({ icon: 'warning', title: 'Empleado no válido', text: 'Por favor seleccione un empleado de la lista.'}); return; }
    if (formExcepcion.hora_entrada >= formExcepcion.hora_salida) { Swal.fire({ icon: 'warning', title: 'Horario Inválido', text: 'La hora de cierre debe ser posterior a la de apertura.'}); return; }
    if (formExcepcion.fecha_excepcion < fechaHoyStr || formExcepcion.fecha_excepcion > fechaLimiteStr) { Swal.fire({ icon: 'error', title: 'Fechas incorrectas', text: 'La fecha límite permitida es de 14 días a futuro.'}); return; }

    setLoading(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/datos/excepciones', formExcepcion);
      cargarExcepciones(); setModalExcepcion(false);
      Swal.fire({ icon: 'success', title: 'Permiso Generado', timer: 2500, showConfirmButton: false });
    } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: "No se pudo generar el permiso." }); } 
    finally { setLoading(false); }
  };

  const revocarExcepcion = async (id) => {
    const res = await Swal.fire({ icon: 'warning', title: '¿Revocar Permiso Especial?', showCancelButton: true });
    if (res.isConfirmed) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/datos/excepciones/${id}`);
        cargarExcepciones(); Swal.fire({ icon: 'success', title: 'Revocado', timer: 2000, showConfirmButton: false });
      } catch (error) { Swal.fire({ icon: 'error', title: 'Error' }); }
    }
  };

  const handleToggleCol = (col) => setColsExport(prev => ({ ...prev, [col]: !prev[col] }));

  const procesarExportacion = () => {
    if (repTipoData === 'EXCEPCIONES') {
      if (repFechaDesde && repFechaHasta && repFechaDesde > repFechaHasta) {
        setRepErrorMsg("La fecha 'Desde' no puede ser mayor que 'Hasta'.");
        return;
      }
    }
    setRepErrorMsg("");
    
    const separador = ";"; 
    const cabeceras = [];
    const filasCSV = [];

    if (repTipoData === 'ORDINARIOS') {
      if (colsExport.empleado) cabeceras.push("EMPLEADO");
      if (colsExport.dias_fecha) cabeceras.push("DÍAS DE ACCESO PERMITIDO");
      if (colsExport.rango_hora) cabeceras.push("VENTANA OPERATIVA");
      
      asignacionesAgrupadas.forEach(grupo => {
        const nombreEmpleado = getNombreUsuario(grupo.id_empleado);
        if (repBusqueda && !nombreEmpleado.toLowerCase().includes(repBusqueda.toLowerCase())) return;

        const fila = [];
        if (colsExport.empleado) fila.push(nombreEmpleado);
        if (colsExport.dias_fecha) fila.push(grupo.dias.join(', '));
        if (colsExport.rango_hora) fila.push(getDetalleHorario(grupo.id_horario));
        filasCSV.push(fila.join(separador));
      });
    } else {
      if (colsExport.empleado) cabeceras.push("EMPLEADO BENEFICIADO");
      if (colsExport.dias_fecha) cabeceras.push("FECHA DEL PERMISO");
      if (colsExport.rango_hora) cabeceras.push("VENTANA EXCEPCIONAL");
      if (colsExport.estado_motivo) cabeceras.push("ESTADO Y MOTIVO");

      listaExcepciones.forEach(exc => {
        const nombreEmpleado = `${exc.nombres} ${exc.apellidos}`;
        if (repBusqueda && !nombreEmpleado.toLowerCase().includes(repBusqueda.toLowerCase())) return;
        
        if (repFechaDesde && exc.fecha_excepcion < repFechaDesde) return;
        if (repFechaHasta && exc.fecha_excepcion > repFechaHasta) return;

        const fila = [];
        if (colsExport.empleado) fila.push(nombreEmpleado);
        if (colsExport.dias_fecha) fila.push(new Date(exc.fecha_excepcion).toLocaleDateString('es-BO'));
        if (colsExport.rango_hora) fila.push(`${formatTimeAMPM(exc.hora_entrada)} a ${formatTimeAMPM(exc.hora_salida)}`);
        if (colsExport.estado_motivo) fila.push(`[${exc.estado}] ${exc.motivo}`);
        filasCSV.push(fila.join(separador));
      });
    }

    const contenidoCSV = "\uFEFF" + [cabeceras.join(separador), ...filasCSV].join('\n');
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Reporte_Horarios_Personal_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    setIsExportModalOpen(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}><i className="fa-solid fa-clock" style={{ color: '#2563eb' }}></i> Gestión de Horarios y Accesos</h1>
          <p style={styles.subtitle}>Control y restricción de los horarios permitidos para el ingreso al sistema.</p>
        </div>
        <button onClick={() => { setIsExportModalOpen(true); setRepErrorMsg(''); }} style={styles.btnExport}>
          <i className="fa-solid fa-file-export"></i> Reporte de Horarios
        </button>
      </div>

      <div style={styles.grid}>
        {/* TARJETA 1: TURNOS */}
        <div style={styles.card}>
          <div style={styles.sectionTitle}>
            <span>Ventanas Operativas</span>
            <button style={styles.btnNuevo} onClick={() => abrirModalTurno()}>
              <i className="fa-solid fa-plus"></i> Nuevo
            </button>
          </div>
          <div style={styles.horarioList}>
            {horarios.length > 0 ? horarios.map(h => (
              <div key={h.id_horario} style={styles.horarioItem}>
                <div>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', letterSpacing: '0.5px' }}>BLOQUE OPERATIVO</span>
                  <span style={styles.horaText}>
                    <i className="fa-regular fa-sun" style={{ color: '#f59e0b', marginRight: '8px' }}></i>
                    {formatTimeAMPM(h.hora_entrada)} a {formatTimeAMPM(h.hora_salida)}
                  </span>
                </div>
                <div>
                  <button style={styles.actionBtn} onClick={() => abrirModalTurno(h)} title="Editar"><i className="fa-solid fa-pen"></i></button>
                  <button style={{ ...styles.actionBtn, color: '#ef4444' }} onClick={() => eliminarTurno(h.id_horario)} title="Eliminar"><i className="fa-solid fa-trash"></i></button>
                </div>
              </div>
            )) : (<div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '14px' }}>No hay horarios.</div>)}
          </div>
        </div>

        {/* TARJETA 2: ASIGNACIONES DE LA SEMANA */}
        <div style={styles.card}>
          <div style={styles.sectionTitle}>
            <span>Personal Asignado y Días de Acceso Ordinario</span>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text"
                placeholder="Buscar empleado..."
                style={{...styles.input, padding: '6px 10px', height: 'auto', fontSize: '12px', width: '180px'}} 
                value={busquedaEmpleadoLive} 
                onChange={(e) => setBusquedaEmpleadoLive(e.target.value)}
              />
              <button style={styles.btnNuevo} onClick={() => { setEditandoAsignacion(false); setModalAsignacion(true); }}>
                <i className="fa-solid fa-user-clock"></i> Asignar
              </button>
            </div>
          </div>

          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Empleado</th>
                  <th style={styles.th}>Días Permitidos</th>
                  <th style={styles.th}>Rango Horario</th>
                  <th style={styles.th}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {asignacionesFiltradas.length > 0 ? asignacionesFiltradas.map((grupo, index) => (
                  <tr key={index}>
                    <td style={{ ...styles.td, fontWeight: 'bold' }}>{getNombreUsuario(grupo.id_empleado)}</td>
                    <td style={styles.td}>{grupo.dias.map(dia => <span key={dia} style={styles.badge(dia)}>{dia}</span>)}</td>
                    <td style={styles.td}><i className="fa-regular fa-clock" style={{ color: '#64748b', marginRight: '5px' }}></i> {getDetalleHorario(grupo.id_horario)}</td>
                    <td style={styles.td}>
                      <button style={{ ...styles.actionBtn, color: '#2563eb' }} onClick={() => handleEditAsignacion(grupo.id_empleado, grupo.id_horario, grupo.dias)}><i className="fa-solid fa-pen-to-square"></i></button>
                      <button style={{ ...styles.actionBtn, color: '#ef4444' }} onClick={() => eliminarAsignacionBloque(grupo.ids_registros)}><i className="fa-solid fa-circle-minus"></i></button>
                    </td>
                  </tr>
                )) : (<tr><td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8', fontSize: '14px' }}>No se encontraron políticas para esta búsqueda.</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* TARJETA 3: EXCEPCIONES TEMPORALES */}
      <div style={{...styles.card, borderTop: '4px solid #f59e0b'}}>
        <div style={styles.sectionTitle}>
          <span><i className="fa-solid fa-key" style={{color: '#f59e0b'}}></i> Permisos Especiales (Excepciones)</span>
          <button style={styles.btnWarning} onClick={abrirModalExcepcion}>
            <i className="fa-solid fa-unlock-keyhole"></i> Generar Permiso Excepcional
          </button>
        </div>
        <p style={{fontSize: '13px', color: '#64748b', marginBottom: '20px'}}>
          Las excepciones permiten que un usuario específico acceda al sistema fuera de su horario y días habituales. Por seguridad, no se pueden generar permisos con más de 14 días de antelación.
        </p>

        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Empleado Beneficiado</th>
                <th style={styles.th}>Fecha Específica</th>
                <th style={styles.th}>Ventana Autorizada</th>
                <th style={styles.th}>Motivo</th>
                <th style={styles.th}>Estado</th>
                <th style={styles.th}>Gestión</th>
              </tr>
            </thead>
            <tbody>
              {listaExcepciones.length > 0 ? listaExcepciones.map(exc => (
                <tr key={exc.id_excepcion}>
                  <td style={{...styles.td, fontWeight: 'bold'}}>{exc.nombres} {exc.apellidos}</td>
                  <td style={styles.td}>
                    {new Date(exc.fecha_excepcion).toLocaleDateString('es-BO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </td>
                  <td style={styles.td}><i className="fa-solid fa-stopwatch" style={{color: '#f59e0b'}}></i> {formatTimeAMPM(exc.hora_entrada)} - {formatTimeAMPM(exc.hora_salida)}</td>
                  <td style={{...styles.td, fontStyle: 'italic', fontSize: '12px'}}>{exc.motivo}</td>
                  <td style={styles.td}>
                    {exc.estado === 'ACTIVA' 
                      ? <span style={styles.badgeActive}>PERMISO ACTIVO</span> 
                      : <span style={styles.badgeRevoked}>REVOCADO</span>
                    }
                  </td>
                  <td style={styles.td}>
                    {exc.estado === 'ACTIVA' && (
                      <button style={{ ...styles.actionBtn, color: '#ef4444' }} onClick={() => revocarExcepcion(exc.id_excepcion)} title="Revocar de inmediato">
                        <i className="fa-solid fa-ban"></i>
                      </button>
                    )}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8', fontSize: '14px' }}>No hay permisos excepcionales en el registro.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================= ZONA DE MODALES ============================= */}

      {/* DATALIST INVISIBLE (Base de datos del buscador manual) */}
      <datalist id="lista-empleados">
        {usuarios.map(u => <option key={u.id_usuario} value={`${u.nombres} ${u.apellidos}`} />)}
      </datalist>

      {/* MODAL 1: REPORTES */}
      {isExportModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContentReport}>
            <h2 style={{ margin: 0, color: '#111827', fontSize: '18px' }}>Auditoría de Horarios</h2>
            <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '10px' }}>Exporte el detalle de los rangos operacionales del personal.</p>
            
            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-filter"></i> 1. Tipo de Reporte</h3>
              <select value={repTipoData} onChange={(e) => setRepTipoData(e.target.value)} style={{...styles.select, width: '100%', marginBottom: '10px'}}>
                <option value="ORDINARIOS">Reporte de Accesos Base (Lunes a Domingo)</option>
                <option value="EXCEPCIONES">Reporte de Excepciones Temporales</option>
              </select>

              <div style={styles.formGroup}>
                <label style={styles.label}>Buscar Empleado específico:</label>
                <input type="text" value={repBusqueda} onChange={(e) => setRepBusqueda(e.target.value)} style={styles.input} placeholder="Dejar en blanco para exportar todos..." />
              </div>

              {repTipoData === 'EXCEPCIONES' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Permisos Desde:</label>
                    <input type="date" value={repFechaDesde} onChange={(e) => setRepFechaDesde(e.target.value)} style={styles.input} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Hasta:</label>
                    <input type="date" value={repFechaHasta} onChange={(e) => setRepFechaHasta(e.target.value)} style={styles.input} />
                  </div>
                </div>
              )}
            </div>

            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-table-columns"></i> 2. Datos a Exportar</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '5px' }}>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.empleado} onChange={() => handleToggleCol('empleado')} /><span style={styles.checkboxLabel}>Nombre del Empleado</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.dias_fecha} onChange={() => handleToggleCol('dias_fecha')} /><span style={styles.checkboxLabel}>{repTipoData === 'ORDINARIOS' ? 'Días Permitidos' : 'Fecha Específica Autorizada'}</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.rango_hora} onChange={() => handleToggleCol('rango_hora')} /><span style={styles.checkboxLabel}>Ventana Operativa (Hora entrada / salida)</span></label>
                {repTipoData === 'EXCEPCIONES' && (
                  <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.estado_motivo} onChange={() => handleToggleCol('estado_motivo')} /><span style={styles.checkboxLabel}>Motivo del permiso y Estado</span></label>
                )}
              </div>
            </div>

            {repErrorMsg && (
              <div style={{ marginTop: '15px', color: '#dc2626', fontSize: '13px', fontWeight: 'bold', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '4px', borderLeft: '4px solid #ef4444' }}>
                <i className="fa-solid fa-triangle-exclamation"></i> {repErrorMsg}
              </div>
            )}

            <div style={styles.modalActions}>
              <button type="button" onClick={() => setIsExportModalOpen(false)} style={styles.cancelBtn}>Cancelar</button>
              <button type="button" onClick={procesarExportacion} style={{ ...styles.saveBtn, backgroundColor: '#10b981' }}>
                <i className="fa-solid fa-download"></i> Generar Excel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: TURNOS */}
      {modalTurno && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={{ margin: '0 0 15px 0', fontSize: '20px' }}>{formTurno.id_horario ? 'Editar' : 'Definir'} Ventana Operativa</h2>
            <form onSubmit={handleGuardarTurno}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Hora de Entrada</label>
                <input type="time" required style={styles.input} value={formTurno.hora_entrada} onChange={(e) => setFormTurno({...formTurno, hora_entrada: e.target.value})} />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Hora Límite de Salida</label>
                <input type="time" required style={styles.input} value={formTurno.hora_salida} onChange={(e) => setFormTurno({...formTurno, hora_salida: e.target.value})} />
              </div>
              <div style={styles.modalActions}>
                <button type="button" onClick={() => setModalTurno(false)} style={styles.cancelBtn}>Cancelar</button>
                <button type="submit" style={styles.saveBtn} disabled={loading}>{loading ? 'Guardando...' : 'Guardar Turno'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ASIGNACIONES CON BUSCADOR MANUAL */}
      {modalAsignacion && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={{ margin: '0 0 15px 0', fontSize: '20px' }}>{editandoAsignacion ? 'Editar Horario' : 'Asignar Horario'}</h2>
            <form onSubmit={handleCrearAsignacion}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Buscar Empleado</label>
                <input
                  list="lista-empleados"
                  required
                  placeholder="Escriba para buscar o seleccione..."
                  style={{ ...styles.input, backgroundColor: editandoAsignacion ? '#f8fafc' : 'white' }}
                  value={formAsignacion.nombre_busqueda}
                  onChange={(e) => {
                    const val = e.target.value;
                    const u = usuarios.find(x => `${x.nombres} ${x.apellidos}` === val);
                    setFormAsignacion({...formAsignacion, nombre_busqueda: val, id_empleado: u ? u.id_usuario : ''});
                  }}
                  disabled={editandoAsignacion}
                />
              </div>
              
              {formAsignacion.id_empleado && (
                <div style={styles.infoBox}>
                  <i className="fa-solid fa-circle-info" style={{marginRight: '5px'}}></i>
                  <span style={{whiteSpace: 'pre-line'}}>{getContextoEmpleado(formAsignacion.id_empleado)}</span>
                </div>
              )}

              <div style={styles.formGroup}>
                <label style={styles.label}>Turno Autorizado</label>
                <select required style={styles.select} value={formAsignacion.id_horario} onChange={(e) => setFormAsignacion({...formAsignacion, id_horario: e.target.value})}>
                  <option value="">-- Elija un turno --</option>
                  {horarios.map(h => <option key={h.id_horario} value={h.id_horario}>{formatTimeAMPM(h.hora_entrada)} a {formatTimeAMPM(h.hora_salida)}</option>)}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Días Permitidos</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {diasDisponibles.map(dia => (
                    <label key={dia} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', padding: '6px 10px', borderRadius: '4px', border: formAsignacion.dias_semana.includes(dia) ? '1px solid #bfdbfe' : '1px solid #e2e8f0', backgroundColor: formAsignacion.dias_semana.includes(dia) ? '#dbeafe' : '#f1f5f9', cursor: 'pointer' }}>
                      <input type="checkbox" checked={formAsignacion.dias_semana.includes(dia)} onChange={() => setFormAsignacion(prev => ({...prev, dias_semana: prev.dias_semana.includes(dia) ? prev.dias_semana.filter(d => d !== dia) : [...prev.dias_semana, dia]}))} style={{ display: 'none' }} />
                      {dia.substring(0, 3)}
                    </label>
                  ))}
                </div>
              </div>
              <div style={styles.modalActions}>
                <button type="button" onClick={cerrarModalAsignacion} style={styles.cancelBtn}>Cancelar</button>
                <button type="submit" style={styles.saveBtn} disabled={loading}>{loading ? 'Guardando...' : 'Aplicar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: EXCEPCIÓN CON BUSCADOR MANUAL */}
      {modalExcepcion && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={{ margin: '0', fontSize: '20px', color: '#b45309' }}><i className="fa-solid fa-key"></i> Generar Permiso</h2>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>El usuario tendrá acceso completo dentro de este rango, ignorando su horario normal.</p>
            
            <form onSubmit={handleCrearExcepcion}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Buscar Empleado Autorizado</label>
                <input
                  list="lista-empleados"
                  required
                  placeholder="Escriba para buscar..."
                  style={styles.input}
                  value={formExcepcion.nombre_busqueda}
                  onChange={(e) => {
                    const val = e.target.value;
                    const u = usuarios.find(x => `${x.nombres} ${x.apellidos}` === val);
                    setFormExcepcion({...formExcepcion, nombre_busqueda: val, id_empleado: u ? u.id_usuario : ''});
                  }}
                />
              </div>
              
              {formExcepcion.id_empleado && (
                <div style={styles.infoBox}>
                  <i className="fa-solid fa-circle-info" style={{marginRight: '5px'}}></i>
                  <span style={{whiteSpace: 'pre-line'}}>{getContextoEmpleado(formExcepcion.id_empleado)}</span>
                </div>
              )}

              <div style={styles.formGroup}>
                <label style={styles.label}>Fecha del Permiso Especial</label>
                <input 
                  type="date" 
                  required 
                  style={styles.input} 
                  value={formExcepcion.fecha_excepcion} 
                  min={fechaHoyStr}
                  max={fechaLimiteStr}
                  onChange={(e) => setFormExcepcion({...formExcepcion, fecha_excepcion: e.target.value})} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Desde las</label>
                  <input type="time" required style={styles.input} value={formExcepcion.hora_entrada} onChange={(e) => setFormExcepcion({...formExcepcion, hora_entrada: e.target.value})} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Hasta las</label>
                  <input type="time" required style={styles.input} value={formExcepcion.hora_salida} onChange={(e) => setFormExcepcion({...formExcepcion, hora_salida: e.target.value})} />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Motivo del permiso</label>
                <textarea 
                  required 
                  maxLength={150}
                  placeholder="Ej: Trabajos de inventario anual."
                  style={{...styles.input, resize: 'none', height: '60px'}} 
                  value={formExcepcion.motivo} 
                  onChange={(e) => setFormExcepcion({...formExcepcion, motivo: e.target.value})}
                ></textarea>
              </div>

              <div style={styles.modalActions}>
                <button type="button" onClick={() => setModalExcepcion(false)} style={styles.cancelBtn}>Cancelar</button>
                <button type="submit" style={{...styles.saveBtn, backgroundColor: '#f59e0b'}} disabled={loading}>
                  {loading ? 'Generando...' : 'Crear Permiso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}