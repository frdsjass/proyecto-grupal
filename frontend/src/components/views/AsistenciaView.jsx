import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1400px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  titleGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  title: { fontSize: '26px', color: '#0f172a', margin: 0, fontWeight: '800', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  
  controlsArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' },
  searchInput: { padding: '10px 15px', borderRadius: '6px', border: '1px solid #d1d5db', outline: 'none', fontSize: '14px' },
  
  btnGroup: { display: 'flex', gap: '10px' },
  addBtn: { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px', transition: 'background-color 0.2s' },
  exportBtn: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px' },
  hardwareBtn: { backgroundColor: '#475569', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px' },
  
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' },
  th: { backgroundColor: '#f8fafc', color: '#334155', padding: '15px', borderBottom: '2px solid #e2e8f0', textAlign: 'left', textTransform: 'uppercase', fontSize: '12px', fontWeight: 'bold' },
  td: { padding: '15px', borderBottom: '1px solid #f1f5f9', color: '#1e293b', fontSize: '13px', verticalAlign: 'middle' },
  
  badge: (isEntrada) => ({
    padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block',
    backgroundColor: isEntrada ? '#dcfce7' : '#fef3c7',
    color: isEntrada ? '#065f46' : '#92400e',
    border: `1px solid ${isEntrada ? '#bbf7d0' : '#fde68a'}`
  }),

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '600px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' },
  modalContentLarge: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '800px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr', gap: '15px', marginTop: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', color: '#475569', fontWeight: '600' },
  input: { padding: '10px 15px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', outline: 'none', backgroundColor: '#f8fafc', width: '100%', boxSizing: 'border-box' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px', paddingTop: '15px', borderTop: '1px solid #e2e8f0' },
  cancelBtn: { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  
  dropdownList: { position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', maxHeight: '150px', overflowY: 'auto', zIndex: 10, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' },
  dropdownItem: { padding: '10px 15px', cursor: 'pointer', fontSize: '14px', borderBottom: '1px solid #f1f5f9' },
  
  scheduleCard: { backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
};

const DIAS_SEMANA = ['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'];

const REGLAS = {
  VENTANA_MARCADO_MIN: 30, 
  TOLERANCIA_RETRASO_MIN: 10 
};

export default function AsistenciaView({ data, recargarDatos }) {
  const [asistencias, setAsistencias] = useState([]);
  const [biometricos, setBiometricos] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [busqueda, setBusqueda] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  
  const [horaActual, setHoraActual] = useState(new Date());

  const [formData, setFormData] = useState({ id_empleado: '', id_dispositivo: '', es_entrada: 'true' });
  const [searchEmpleado, setSearchEmpleado] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [horarioAsignado, setHorarioAsignado] = useState(null);
  const [puedeMarcar, setPuedeMarcar] = useState(false);
  const [mensajeBloqueo, setMensajeBloqueo] = useState('');

  const [deviceData, setDeviceData] = useState({ id_dispositivo: null, marca_modelo: '', ip_dispositivo: '', id_sucursal: '' });

  // NUEVOS ESTADOS DEL REPORTE PROFESIONAL
  const [repSearchEmpleado, setRepSearchEmpleado] = useState(''); 
  const [repEmpleadoId, setRepEmpleadoId] = useState(''); // ID real seleccionado
  const [showRepEmpleadoDropdown, setShowRepEmpleadoDropdown] = useState(false);

  const [repFechaDesde, setRepFechaDesde] = useState('');
  const [repFechaHasta, setRepFechaHasta] = useState('');
  const [repTipo, setRepTipo] = useState('TODOS'); 
  const [repSucursal, setRepSucursal] = useState(''); // Filtro de Sucursal
  const [repDispositivo, setRepDispositivo] = useState(''); 
  const [showRepDispositivoDropdown, setShowRepDispositivoDropdown] = useState(false); 

  const hoy = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const timer = setInterval(() => setHoraActual(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const cargarDatosMaestros = async () => {
    setLoading(true);
    try {
      const [resAsist, resBiom] = await Promise.all([
        axios.get('http://127.0.0.1:8000/api/datos/asistencias'),
        axios.get('http://127.0.0.1:8000/api/datos/biometricos')
      ]);
      setAsistencias(resAsist.data);
      setBiometricos(resBiom.data);
    } catch (e) {
      console.error(e);
      Swal.fire('Error', 'No se pudo conectar con el servidor central.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargarDatosMaestros(); }, []);

  useEffect(() => {
    if (!formData.id_empleado || !data) return;
    const empId = parseInt(formData.id_empleado);
    const dayName = DIAS_SEMANA[horaActual.getDay()];
    const dateString = horaActual.toLocaleDateString('en-CA'); 
    
    const excepcion = data.excepciones_horario?.find(e => e.id_empleado === empId && e.fecha_excepcion === dateString);
    let entradaPermitida = null;
    let salidaPermitida = null;
    let tipo = '';

    if (excepcion) {
      entradaPermitida = excepcion.hora_entrada;
      salidaPermitida = excepcion.hora_salida;
      tipo = 'Excepción Extraordinaria';
    } else {
      const asignacion = data.asignaciones_horario?.find(a => a.id_empleado === empId && a.dia_semana === dayName);
      if (asignacion) {
        const horario = data.horarios_laborales?.find(h => h.id_horario === asignacion.id_horario);
        if (horario) {
          entradaPermitida = horario.hora_entrada;
          salidaPermitida = horario.hora_salida;
          tipo = 'Horario Regular';
        }
      }
    }

    if (!entradaPermitida) {
      setHorarioAsignado(null);
      setPuedeMarcar(false);
      setMensajeBloqueo('El empleado no tiene turno ni excepciones asignadas para hoy.');
      return;
    }

    setHorarioAsignado({ entrada: entradaPermitida, salida: salidaPermitida, tipo });

    const minutosActuales = (horaActual.getHours() * 60) + horaActual.getMinutes();
    const validarMargen = (horaStr) => {
      const [h, m] = horaStr.split(':').map(Number);
      const minutosTeoricos = (h * 60) + m;
      return minutosActuales >= (minutosTeoricos - REGLAS.VENTANA_MARCADO_MIN) && 
             minutosActuales <= (minutosTeoricos + REGLAS.VENTANA_MARCADO_MIN);
    };

    const evaluandoEntrada = formData.es_entrada === 'true';
    const enTiempo = validarMargen(evaluandoEntrada ? entradaPermitida : salidaPermitida);

    if (enTiempo) {
      setPuedeMarcar(true);
      setMensajeBloqueo('');
    } else {
      setPuedeMarcar(false);
      setMensajeBloqueo(`Fuera de rango. Solo puede marcar ${evaluandoEntrada ? 'ENTRADA' : 'SALIDA'} cerca de las ${evaluandoEntrada ? entradaPermitida : salidaPermitida}.`);
    }
  }, [formData.id_empleado, formData.es_entrada, horaActual, data]);

  const abrirModalCrear = () => {
    setFormData({ id_empleado: '', id_dispositivo: '', es_entrada: 'true' });
    setSearchEmpleado('');
    setHorarioAsignado(null);
    setPuedeMarcar(false);
    setIsModalOpen(true);
  };

  const handleGuardarAsistencia = async (e) => {
    e.preventDefault();
    if (!puedeMarcar) return Swal.fire('Acceso Denegado', mensajeBloqueo, 'warning');

    const idDisp = parseInt(formData.id_dispositivo);
    if (!idDisp || isNaN(idDisp)) return Swal.fire('Atención', 'Seleccione un dispositivo biométrico válido.', 'warning');

    const localISOTime = new Date().toLocaleString("sv-SE", { timeZone: "America/La_Paz" }).replace('T', ' ');

    const payload = {
      id_empleado: parseInt(formData.id_empleado),
      id_dispositivo: idDisp,
      fecha_hora_marcado: localISOTime,
      es_entrada: formData.es_entrada === 'true'
    };

    try {
      await axios.post('http://127.0.0.1:8000/api/datos/asistencias', payload);
      Swal.fire('Registrado', 'La biometría ha sido registrada en el sistema.', 'success');
      setIsModalOpen(false);
      cargarDatosMaestros();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.detail || 'No se pudo guardar la transacción.', 'error');
    }
  };

  const handleEliminarAsistencia = async (id) => {
    const res = await Swal.fire({ title: '¿Purgar marcado?', text: "Se eliminará el registro biométrico.", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33' });
    if (res.isConfirmed) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/datos/asistencias/${id}`);
        cargarDatosMaestros();
        Swal.fire('Purgado', 'Marcado eliminado.', 'success');
      } catch (e) { console.error(e); }
    }
  };

  const handleGuardarDispositivo = async (e) => {
    e.preventDefault();
    const ipRegex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (!ipRegex.test(deviceData.ip_dispositivo)) {
        return Swal.fire('Error de Sintaxis', 'La Dirección IP no tiene un formato válido (Ej: 192.168.1.50).', 'error');
    }

    try {
      if (deviceData.id_dispositivo) {
        await axios.put(`http://127.0.0.1:8000/api/datos/biometricos/${deviceData.id_dispositivo}`, deviceData);
        Swal.fire('Actualizado', 'Datos del reloj modificados.', 'success');
      } else {
        await axios.post('http://127.0.0.1:8000/api/datos/biometricos', deviceData);
        Swal.fire('Registrado', 'Reloj enlazado a la red.', 'success');
      }
      setDeviceData({ id_dispositivo: null, marca_modelo: '', ip_dispositivo: '', id_sucursal: '' });
      cargarDatosMaestros();
      if(recargarDatos) recargarDatos(); 
    } catch (error) {
      Swal.fire('Error', error.response?.data?.detail || 'Fallo de conexión.', 'error');
    }
  };

  const handleEditarDispositivo = (disp) => {
    setDeviceData({ id_dispositivo: disp.id_dispositivo, marca_modelo: disp.marca_modelo, ip_dispositivo: disp.ip_dispositivo, id_sucursal: disp.id_sucursal });
  };

  const handleEliminarDispositivo = async (id) => {
    const res = await Swal.fire({ title: '¿Desvincular Hardware?', text: "El reloj será borrado de la red.", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33' });
    if (res.isConfirmed) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/datos/biometricos/${id}`);
        cargarDatosMaestros();
        if(recargarDatos) recargarDatos();
        Swal.fire('Eliminado', 'Hardware desvinculado con éxito.', 'success');
      } catch (error) {
        Swal.fire('Restricción', error.response?.data?.detail || 'No se pudo eliminar.', 'error');
      }
    }
  };

  // MEDIDOR EN VIVO DE REGISTROS POR EMPLEADO PARA EL REPORTE
  const registrosEmpleadoSel = useMemo(() => {
    if (!repEmpleadoId) return 0;
    return asistencias.filter(a => a.id_usuario === repEmpleadoId).length;
  }, [asistencias, repEmpleadoId]);

  // 🚀 REPORTE DLP SUPER MEJORADO CON LOS NUEVOS FILTROS
  const generarSúperReporte = () => {
    if (repFechaDesde && repFechaHasta && repFechaDesde > repFechaHasta) {
        return Swal.fire('Incongruencia', 'La fecha "Desde" no puede ser mayor que la fecha "Hasta".', 'warning');
    }
    if (repFechaDesde > hoy || repFechaHasta > hoy) {
        return Swal.fire('Error Temporal', 'No puedes generar reportes con fechas en el futuro.', 'error');
    }

    const dataReporte = asistencias.filter(a => {
      const fechaLog = new Date(a.fecha_hora_marcado).getTime();
      let matchFecha = true;
      if (repFechaDesde) matchFecha = matchFecha && (fechaLog >= new Date(`${repFechaDesde}T00:00:00`).getTime());
      if (repFechaHasta) matchFecha = matchFecha && (fechaLog <= new Date(`${repFechaHasta}T23:59:59`).getTime());
      
      let matchEmpleado = true;
      if (repEmpleadoId) {
        // Si seleccionó uno de la lista, filtramos exacto por ID
        matchEmpleado = a.id_usuario === repEmpleadoId;
      } else if (repSearchEmpleado.trim() !== '') {
        // Si solo escribió texto libre, filtramos con includes (inmune a caracteres especiales)
        const busqEmp = repSearchEmpleado.toLowerCase().trim();
        matchEmpleado = `${a.nombres} ${a.apellidos} ${a.carnet_identidad}`.toLowerCase().includes(busqEmp);
      }

      let matchSucursal = true;
      if (repSucursal !== '') {
        matchSucursal = a.sucursal_nombre === repSucursal;
      }

      let matchTipo = true;
      if (repTipo === 'ENTRADA') matchTipo = a.es_entrada === true;
      if (repTipo === 'SALIDA') matchTipo = a.es_entrada === false;

      let matchDispositivo = true;
      if (repDispositivo.trim() !== '') {
        // Búsqueda pura de texto para evitar el bug de los paréntesis en Regex
        const busqDisp = repDispositivo.toLowerCase().trim();
        matchDispositivo = a.marca_modelo.toLowerCase().includes(busqDisp) || a.ip_dispositivo.toLowerCase().includes(busqDisp);
      }

      return matchFecha && matchEmpleado && matchSucursal && matchTipo && matchDispositivo;
    });

    if (dataReporte.length === 0) return Swal.fire('Reporte Vacío', 'No hay registros que coincidan con estos filtros.', 'info');

    const separador = ";";
    const cabeceras = ["EMPLEADO", "DOCUMENTO", "SUCURSAL FÍSICA", "DISPOSITIVO DE ORIGEN", "TIPO MARCADO", "FECHA", "HORA REAL", "HORA TEÓRICA", "POLÍTICA APLICADA", "ESTADO DE CUMPLIMIENTO"];
    
    const filas = dataReporte.map(a => {
      const fechaLog = new Date(a.fecha_hora_marcado);
      const nombreDia = DIAS_SEMANA[fechaLog.getDay()];
      const dateString = fechaLog.toLocaleDateString('en-CA'); 
      
      let horaTeorica = "SIN ASIGNACIÓN";
      let politica = "NINGUNA";
      let estadoCumplimiento = "NO EVALUABLE ⚪";

      const excepcion = data?.excepciones_horario?.find(e => e.id_empleado === a.id_usuario && e.fecha_excepcion === dateString);
      
      if (excepcion) {
        horaTeorica = a.es_entrada ? excepcion.hora_entrada : excepcion.hora_salida;
        politica = "EXCEPCIÓN EXTRAORDINARIA";
      } else {
        const asignacion = data?.asignaciones_horario?.find(asig => asig.id_empleado === a.id_usuario && asig.dia_semana === nombreDia);
        if (asignacion) {
          const horario = data?.horarios_laborales?.find(h => h.id_horario === asignacion.id_horario);
          if (horario) {
            horaTeorica = a.es_entrada ? horario.hora_entrada : horario.hora_salida;
            politica = "HORARIO REGULAR";
          }
        }
      }

      if (horaTeorica !== "SIN ASIGNACIÓN") {
        const horaRealMinutos = (fechaLog.getHours() * 60) + fechaLog.getMinutes();
        const [hT, mT] = horaTeorica.split(':').map(Number);
        const horaTeoricaMinutos = (hT * 60) + mT;

        if (a.es_entrada) {
          if (horaRealMinutos <= horaTeoricaMinutos + REGLAS.TOLERANCIA_RETRASO_MIN) { 
            estadoCumplimiento = "A TIEMPO 🟢";
          } else {
            const retraso = horaRealMinutos - horaTeoricaMinutos;
            estadoCumplimiento = `RETRASO (${retraso} min) 🔴`;
          }
        } else {
          if (horaRealMinutos >= horaTeoricaMinutos) {
            estadoCumplimiento = "CUMPLIDO 🟢";
          } else {
            const abandono = horaTeoricaMinutos - horaRealMinutos;
            estadoCumplimiento = `SALIDA ANTICIPADA (${abandono} min) 🔴`;
          }
        }
      }

      return [
        `${a.nombres} ${a.apellidos}`, a.carnet_identidad, a.sucursal_nombre, a.marca_modelo,
        a.es_entrada ? 'ENTRADA' : 'SALIDA', fechaLog.toLocaleDateString('es-BO'),
        fechaLog.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
        horaTeorica, politica, estadoCumplimiento
      ].join(separador);
    });

    const csvContent = "\uFEFF" + [cabeceras.join(separador), ...filas].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Auditoria_Biometrica_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsReportModalOpen(false);
    Swal.fire('Reporte Generado', `Se auditaron ${dataReporte.length} transacciones exitosamente.`, 'success');
  };

  const asistenciasFiltradas = useMemo(() => {
    return asistencias.filter(a => {
      if (!busqueda.trim()) return true;
      const regex = new RegExp(busqueda.trim(), 'i');
      return regex.test(`${a.nombres} ${a.apellidos} ${a.carnet_identidad} ${a.sucursal_nombre}`);
    });
  }, [asistencias, busqueda]);

  const empleadosFiltrados = useMemo(() => {
    if (!data?.usuarios) return [];
    return data.usuarios.filter(u => `${u.nombres} ${u.apellidos}`.toLowerCase().includes(searchEmpleado.toLowerCase()));
  }, [data?.usuarios, searchEmpleado]);

  // Filtros del modal Reportes
  const empleadosReporteFiltrados = useMemo(() => {
    if (!data?.usuarios || !repSearchEmpleado) return [];
    return data.usuarios.filter(u => `${u.nombres} ${u.apellidos} ${u.carnet_identidad}`.toLowerCase().includes(repSearchEmpleado.toLowerCase()));
  }, [data?.usuarios, repSearchEmpleado]);

  const dispositivosReporteFiltrados = useMemo(() => {
    if (!biometricos) return [];
    return biometricos.filter(d => 
        d.marca_modelo.toLowerCase().includes(repDispositivo.toLowerCase()) || 
        d.ip_dispositivo.includes(repDispositivo)
    );
  }, [biometricos, repDispositivo]);

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div style={styles.titleGroup}>
          <h1 style={styles.title}><i className="fa-solid fa-fingerprint" style={{color: '#2563eb', marginRight: '10px'}}></i>Control de Asistencia Biométrica</h1>
          <p style={styles.subtitle}>Panel maestro en tiempo real de telemetría y configuración de dispositivos.</p>
        </div>
        
        <div style={styles.btnGroup}>
          <button style={styles.hardwareBtn} onClick={() => setIsDeviceModalOpen(true)}>
            <i className="fa-solid fa-server"></i> Hardware Biométrico
          </button>
          <button style={{...styles.addBtn, backgroundColor: '#1e293b'}} onClick={cargarDatosMaestros} disabled={loading}>
            <i className={`fa-solid fa-arrow-rotate-right ${loading ? 'fa-spin' : ''}`}></i> Sincronizar Relojes
          </button>
          <button style={styles.exportBtn} onClick={() => {
              // Limpiamos los filtros al abrir el modal
              setRepSearchEmpleado(''); setRepEmpleadoId(''); setRepFechaDesde(''); setRepFechaHasta(''); 
              setRepTipo('TODOS'); setRepSucursal(''); setRepDispositivo('');
              setIsReportModalOpen(true);
          }}>
            <i className="fa-solid fa-file-excel"></i> Reportes
          </button>
          <button style={styles.addBtn} onClick={abrirModalCrear}>
            <i className="fa-solid fa-hand-pointer"></i> Marcado Manual
          </button>
        </div>
      </div>

      <div style={styles.controlsArea}>
        <input type="text" placeholder="Buscar huellas por empleado, carnet, dispositivo..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{...styles.searchInput, width: '100%'}} />
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Empleado Detectado</th>
            <th style={styles.th}>Marca de Tiempo Exacta</th>
            <th style={styles.th}>Tipo</th>
            <th style={styles.th}>Dispositivo (Origen)</th>
            <th style={styles.th}>Ubicación Física</th>
            <th style={styles.th}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {asistenciasFiltradas.length > 0 ? asistenciasFiltradas.map(a => {
            const date = new Date(a.fecha_hora_marcado);
            return (
              <tr key={a.id_asistencia} style={{transition: 'background 0.2s'}} onMouseOver={e=>e.currentTarget.style.backgroundColor='#f8fafc'} onMouseOut={e=>e.currentTarget.style.backgroundColor='white'}>
                <td style={styles.td}>
                  <div style={{fontWeight: 'bold', color: '#0f172a'}}>{a.nombres} {a.apellidos}</div>
                  <div style={{fontSize: '11px', color: '#64748b'}}>CI: {a.carnet_identidad} | @{a.nickname}</div>
                </td>
                <td style={styles.td}>
                  <div style={{fontWeight: '600', color: '#334155'}}>{date.toLocaleTimeString('es-BO', {hour: '2-digit', minute: '2-digit', second: '2-digit'})}</div>
                  <div style={{fontSize: '12px', color: '#64748b'}}>{date.toLocaleDateString('es-BO')}</div>
                </td>
                <td style={styles.td}>
                  <span style={styles.badge(a.es_entrada)}>{a.es_entrada ? 'ENTRADA' : 'SALIDA'}</span>
                </td>
                <td style={styles.td}>
                  <div style={{fontSize: '13px', color: '#1e293b'}}><i className="fa-solid fa-microchip" style={{color: '#94a3b8'}}></i> {a.marca_modelo}</div>
                  <div style={{fontSize: '11px', color: '#64748b', fontFamily: 'monospace'}}>IP: {a.ip_dispositivo}</div>
                </td>
                <td style={styles.td}><i className="fa-solid fa-location-dot" style={{color: '#ef4444'}}></i> {a.sucursal_nombre}</td>
                <td style={styles.td}>
                  <button onClick={() => handleEliminarAsistencia(a.id_asistencia)} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444'}} title="Purgar Falso Positivo"><i className="fa-solid fa-trash"></i></button>
                </td>
              </tr>
            );
          }) : (
            <tr><td colSpan="6" style={{padding: '30px', textAlign: 'center', color: '#64748b'}}>No se encontraron resultados para los filtros aplicados.</td></tr>
          )}
        </tbody>
      </table>

      {/* MODAL GESTIÓN DE HARDWARE BIOMÉTRICO (ABM) */}
      {isDeviceModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContentLarge}>
            <h2 style={{margin: '0 0 5px 0', color: '#0f172a'}}><i className="fa-solid fa-server"></i> Gestión de Hardware Biométrico</h2>
            <p style={{fontSize: '13px', color: '#64748b', marginBottom: '20px'}}>Registre, actualice o desvincule los relojes físicos instalados en las sucursales.</p>

            <form onSubmit={handleGuardarDispositivo} style={{backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '20px'}}>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px'}}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Marca / Modelo</label>
                  <input required type="text" placeholder="Ej. ZKTeco F22" value={deviceData.marca_modelo} onChange={e=>setDeviceData({...deviceData, marca_modelo: e.target.value})} style={styles.input} />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Dirección IP (IPv4)</label>
                  <input required type="text" placeholder="Ej. 192.168.1.50" value={deviceData.ip_dispositivo} onChange={e=>setDeviceData({...deviceData, ip_dispositivo: e.target.value})} style={styles.input} />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Sucursal Física</label>
                  <select required value={deviceData.id_sucursal} onChange={e=>setDeviceData({...deviceData, id_sucursal: e.target.value})} style={styles.input}>
                    <option value="">-- Seleccionar --</option>
                    {data?.sucursales?.map(s => <option key={s.id_sucursal} value={s.id_sucursal}>{s.nombre}</option>)}
                  </select>
                </div>
              </div>
              <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: '15px', gap: '10px'}}>
                {deviceData.id_dispositivo && (
                  <button type="button" onClick={() => setDeviceData({id_dispositivo: null, marca_modelo: '', ip_dispositivo: '', id_sucursal: ''})} style={styles.cancelBtn}>Cancelar Edición</button>
                )}
                <button type="submit" style={{...styles.addBtn, padding: '8px 15px'}}>
                  <i className="fa-solid fa-save"></i> {deviceData.id_dispositivo ? 'Actualizar Hardware' : 'Enlazar Hardware'}
                </button>
              </div>
            </form>

            <table style={{...styles.table, boxShadow: 'none', border: '1px solid #e2e8f0'}}>
              <thead>
                <tr>
                  <th style={{...styles.th, padding: '10px'}}>Marca / Modelo</th>
                  <th style={{...styles.th, padding: '10px'}}>IP Asignada</th>
                  <th style={{...styles.th, padding: '10px'}}>Ubicación</th>
                  <th style={{...styles.th, padding: '10px', textAlign: 'center'}}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {biometricos.map(b => (
                  <tr key={b.id_dispositivo}>
                    <td style={{...styles.td, padding: '10px', fontWeight: 'bold'}}>{b.marca_modelo}</td>
                    <td style={{...styles.td, padding: '10px', fontFamily: 'monospace', color: '#2563eb'}}>{b.ip_dispositivo}</td>
                    <td style={{...styles.td, padding: '10px'}}>{b.sucursal_nombre}</td>
                    <td style={{...styles.td, padding: '10px', textAlign: 'center'}}>
                      <button type="button" onClick={() => handleEditarDispositivo(b)} style={{background: 'none', border: 'none', color: '#f59e0b', cursor: 'pointer', marginRight: '10px'}} title="Editar"><i className="fa-solid fa-pen-to-square"></i></button>
                      <button type="button" onClick={() => handleEliminarDispositivo(b.id_dispositivo)} style={{background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer'}} title="Eliminar"><i className="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{...styles.modalActions, marginTop: '20px'}}>
              <button type="button" onClick={() => setIsDeviceModalOpen(false)} style={styles.cancelBtn}>Cerrar Panel</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MARCADOR MANUAL EN TIEMPO REAL */}
      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
              <h2 style={{margin: 0, color: '#0f172a'}}>Consola de Autenticación</h2>
              <div style={{fontSize: '20px', fontWeight: 'bold', color: '#2563eb', fontFamily: 'monospace', backgroundColor: '#eff6ff', padding: '5px 15px', borderRadius: '6px'}}>
                {horaActual.toLocaleTimeString('es-BO')}
              </div>
            </div>
            
            <form onSubmit={handleGuardarAsistencia}>
              <div style={styles.formGrid}>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Buscar y Seleccionar Empleado</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="text" 
                      placeholder="Escriba el nombre..." 
                      value={searchEmpleado}
                      onChange={(e) => { setSearchEmpleado(e.target.value); setShowDropdown(true); }}
                      onFocus={() => setShowDropdown(true)}
                      style={styles.input}
                    />
                    {showDropdown && empleadosFiltrados.length > 0 && (
                      <div style={styles.dropdownList}>
                        {empleadosFiltrados.map(u => (
                          <div 
                            key={u.id_usuario} 
                            style={styles.dropdownItem}
                            onMouseOver={(e) => e.target.style.backgroundColor = '#f8fafc'}
                            onMouseOut={(e) => e.target.style.backgroundColor = 'white'}
                            onClick={() => {
                              setFormData({...formData, id_empleado: u.id_usuario});
                              setSearchEmpleado(`${u.nombres} ${u.apellidos}`);
                              setShowDropdown(false);
                            }}
                          >
                            {u.nombres} {u.apellidos} <span style={{color: '#94a3b8', fontSize: '11px'}}>({u.carnet_identidad})</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {formData.id_empleado && (
                  <div style={styles.scheduleCard}>
                    {horarioAsignado ? (
                      <div style={{width: '100%'}}>
                        <div style={{fontSize: '12px', fontWeight: 'bold', color: '#475569', marginBottom: '5px'}}>
                          <i className="fa-solid fa-calendar-check" style={{color: '#10b981'}}></i> Política Aplicada: {horarioAsignado.tipo}
                        </div>
                        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold'}}>
                          <span style={{color: '#2563eb'}}>Ingreso: {horarioAsignado.entrada}</span>
                          <span style={{color: '#ef4444'}}>Salida: {horarioAsignado.salida}</span>
                        </div>
                        {!puedeMarcar && (
                          <div style={{marginTop: '10px', fontSize: '12px', color: '#dc2626', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px'}}>
                            <i className="fa-solid fa-lock"></i> {mensajeBloqueo}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div style={{color: '#dc2626', fontSize: '13px', fontWeight: 'bold'}}><i className="fa-solid fa-ban"></i> {mensajeBloqueo}</div>
                    )}
                  </div>
                )}

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Hardware Biométrico de Origen</label>
                  <select required value={formData.id_dispositivo} onChange={e=>setFormData({...formData, id_dispositivo: e.target.value})} style={styles.input}>
                    <option value="">-- Seleccione Lector Físico --</option>
                    {biometricos.map(d => <option key={d.id_dispositivo} value={d.id_dispositivo}>{d.marca_modelo} ({d.ip_dispositivo})</option>)}
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Tipo de Marcado</label>
                  <select value={formData.es_entrada} onChange={e=>setFormData({...formData, es_entrada: e.target.value})} style={styles.input}>
                    <option value="true">ENTRADA (Check-In)</option>
                    <option value="false">SALIDA (Check-Out)</option>
                  </select>
                </div>

              </div>
              <div style={styles.modalActions}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={styles.cancelBtn}>Cancelar</button>
                <button 
                  type="submit" 
                  disabled={!puedeMarcar}
                  style={{
                    ...styles.cancelBtn, 
                    backgroundColor: puedeMarcar ? '#10b981' : '#94a3b8', 
                    color: 'white',
                    cursor: puedeMarcar ? 'pointer' : 'not-allowed'
                  }}
                >
                  <i className="fa-solid fa-fingerprint"></i> Autorizar Accesos
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL REPORTE POTENTE (DLP) - FILTROS MEJORADOS AL MÁXIMO */}
      {isReportModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={{margin: '0 0 5px 0', color: '#0f172a'}}><i className="fa-solid fa-file-excel" style={{color: '#10b981'}}></i> Generador de Reportes</h2>
            <p style={{fontSize: '13px', color: '#64748b', marginBottom: '20px', lineHeight: '1.5'}}>
              Configure los parámetros exactos para generar la auditoría cruzada en formato Excel.
            </p>
            
            <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
              
              {/* NUEVO FILTRO AUTOCOMPLETABLE DE EMPLEADO CON CONTADOR DE REGISTROS */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Filtrar por Empleado Específico (Opcional):</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Escriba para buscar o deje en blanco para exportar todos..." 
                    value={repSearchEmpleado}
                    onChange={(e) => { 
                        setRepSearchEmpleado(e.target.value); 
                        setRepEmpleadoId(''); // Si escribe, borramos la selección exacta
                        setShowRepEmpleadoDropdown(true); 
                    }}
                    onFocus={() => setShowRepEmpleadoDropdown(true)}
                    style={styles.input}
                  />
                  {showRepEmpleadoDropdown && repSearchEmpleado && empleadosReporteFiltrados.length > 0 && (
                    <div style={styles.dropdownList}>
                      {empleadosReporteFiltrados.map(u => (
                        <div 
                          key={u.id_usuario} 
                          style={styles.dropdownItem}
                          onMouseOver={(e) => e.target.style.backgroundColor = '#f8fafc'}
                          onMouseOut={(e) => e.target.style.backgroundColor = 'white'}
                          onClick={() => {
                            setRepEmpleadoId(u.id_usuario); // Guardamos el ID exacto
                            setRepSearchEmpleado(`${u.nombres} ${u.apellidos}`);
                            setShowRepEmpleadoDropdown(false);
                          }}
                        >
                          {u.nombres} {u.apellidos} <span style={{color: '#94a3b8', fontSize: '11px'}}>({u.carnet_identidad})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* MEDIDOR EN VIVO DE REGISTROS */}
                {repEmpleadoId && (
                  <div style={{fontSize: '11px', fontWeight: 'bold', color: registrosEmpleadoSel > 0 ? '#10b981' : '#ef4444', marginTop: '2px'}}>
                      {registrosEmpleadoSel > 0 ? `✅ Este empleado tiene ${registrosEmpleadoSel} transacciones en la red.` : `❌ Este empleado no tiene registros. El Excel saldrá vacío.`}
                  </div>
                )}
              </div>

              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px'}}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Periodo Desde:</label>
                  <input type="date" value={repFechaDesde} max={hoy} onChange={e=>setRepFechaDesde(e.target.value)} style={styles.input} />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Periodo Hasta:</label>
                  <input type="date" value={repFechaHasta} min={repFechaDesde} max={hoy} onChange={e=>setRepFechaHasta(e.target.value)} style={styles.input} />
                </div>
              </div>

              {/* FILTRO DE SUCURSAL Y TIPO */}
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px'}}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Sucursal Física:</label>
                  <select value={repSucursal} onChange={e=>setRepSucursal(e.target.value)} style={styles.input}>
                    <option value="">-- Todas las Sucursales --</option>
                    {data?.sucursales?.map(s => <option key={s.id_sucursal} value={s.nombre}>{s.nombre}</option>)}
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Tipo de Marcado:</label>
                  <select value={repTipo} onChange={e=>setRepTipo(e.target.value)} style={styles.input}>
                    <option value="TODOS">Ambos (Entrada y Salida)</option>
                    <option value="ENTRADA">Solo Entradas</option>
                    <option value="SALIDA">Solo Salidas</option>
                  </select>
                </div>
              </div>

              {/* AUTOCOMPLETE MEJORADO PARA DISPOSITIVOS EN EL REPORTE */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Dispositivo Biométrico de Origen (Hardware):</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Todos los equipos o busque uno en la red..." 
                    value={repDispositivo}
                    onChange={(e) => { 
                      setRepDispositivo(e.target.value); 
                      setShowRepDispositivoDropdown(true); 
                    }}
                    onFocus={() => setShowRepDispositivoDropdown(true)}
                    style={styles.input}
                  />
                  {showRepDispositivoDropdown && (repDispositivo || dispositivosReporteFiltrados.length > 0) && (
                    <div style={styles.dropdownList}>
                      {dispositivosReporteFiltrados.map(d => (
                        <div 
                          key={d.id_dispositivo} 
                          style={styles.dropdownItem}
                          onMouseOver={(e) => e.target.style.backgroundColor = '#f8fafc'}
                          onMouseOut={(e) => e.target.style.backgroundColor = 'white'}
                          onClick={() => {
                            setRepDispositivo(d.marca_modelo);
                            setShowRepDispositivoDropdown(false);
                          }}
                        >
                          {d.marca_modelo} <span style={{color: '#94a3b8', fontSize: '11px'}}>({d.ip_dispositivo})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>

            <div style={styles.modalActions}>
              <button type="button" onClick={() => setIsReportModalOpen(false)} style={styles.cancelBtn}>Cancelar</button>
              <button onClick={generarSúperReporte} style={{...styles.cancelBtn, backgroundColor: '#10b981', color: 'white'}}>
                <i className="fa-solid fa-download"></i> Compilar y Descargar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}