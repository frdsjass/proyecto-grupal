import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px' },
  title: { fontSize: '26px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: '900', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  
  card: { backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', marginBottom: '30px' },
  sectionTitle: { fontSize: '15px', color: '#1e293b', fontWeight: 'bold', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' },
  
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '4px', position: 'relative', paddingBottom: '18px' },
  label: { fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' },
  input: { padding: '10px 15px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', outline: 'none', backgroundColor: '#f8fafc', transition: 'border-color 0.2s', color: '#0f172a' },
  inputError: { border: '1px solid #ef4444', backgroundColor: '#fef2f2' },
  errorText: { color: '#ef4444', fontSize: '10px', fontWeight: 'bold', position: 'absolute', bottom: '0', left: '0' },
  
  btnSubmit: { backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '14px 28px', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', boxShadow: '0 4px 6px rgba(37, 99, 235, 0.3)', width: '250px', transition: 'all 0.2s' },
  btnSubmitDisabled: { backgroundColor: '#cbd5e1', color: '#64748b', border: 'none', padding: '14px 28px', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: 'not-allowed', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', width: '250px' },
  
  controlsArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', gap: '15px', flexWrap: 'wrap' },
  btnReportesVerde: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)' },
  
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { padding: '12px 15px', textAlign: 'left', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f1f5f9', fontWeight: '800' },
  td: { padding: '12px 15px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },
  badgeLimpio: { backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #bbf7d0' },
  badgeBloqueado: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #fecaca' },
  badgeIncompleto: { backgroundColor: '#fef3c7', color: '#d97706', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #fde68a' },
  badgeInhabilitado: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #fecaca' },
  badgeLitigio: { backgroundColor: '#1e1b4b', color: '#ffffff', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #312e81' },
  
  btnPerfil: { backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold', marginRight: '5px' },
  btnAdjuntar: { backgroundColor: '#d97706', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold', marginRight: '5px' },
  btnVerSello: { backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold', marginRight: '5px' },
  btnAccion: (color) => ({ backgroundColor: color, color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }),

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '550px', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', maxHeight: '90vh', overflowY: 'auto' },
  perfilHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px' },
  dataRow: { display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #e2e8f0', padding: '10px 0', fontSize: '13px' },
  dataLabel: { color: '#64748b', fontWeight: 'bold' },
  dataValue: { color: '#0f172a', fontWeight: '500' },
  btnOjito: { background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', marginLeft: '10px', fontSize: '14px' },
  
  btnSellar: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', width: '100%', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', marginTop: '10px' },

  reporteBox: { border: '1px solid #10b981', borderRadius: '8px', padding: '20px', backgroundColor: '#ecfdf5', marginBottom: '20px' },
  reporteFilterBox: { backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '20px', marginBottom: '15px' },
  reporteTitle: { fontSize: '14px', fontWeight: 'bold', color: '#0f172a', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' },
  dlpGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', padding: '10px 0' },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155' }
};

export default function RegistroSociosView({ usuarioLogueadoId }) {
  const [cargando, setCargando] = useState(false);
  const [socios, setSocios] = useState([]);
  
  const [formData, setFormData] = useState({
    ci: '', expedicion: 'LP', nombres: '', apellidos: '',
    fecha_nacimiento: '', estado_civil: 'SOLTERO(A)',
    profesion: '', ingreso_mensual: '', direccion: '', telefono: ''
  });
  const [errores, setErrores] = useState({});

  const [busqueda, setBusqueda] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');

  const [mostrarReportes, setMostrarReportes] = useState(false);
  const [socioSeleccionado, setSocioSeleccionado] = useState(null);
  const [verSensible, setVerSensible] = useState(false);

  // ESTADOS ÚNICOS DEL EXPEDIENTE DIGITAL
  const [modalExpediente, setModalExpediente] = useState(false);
  const [docCI, setDocCI] = useState('');
  const [docIngresos, setDocIngresos] = useState('');

  const [repBusqueda, setRepBusqueda] = useState('');
  const [repDesde, setRepDesde] = useState('');
  const [repHasta, setRepHasta] = useState('');
  const [repEstado, setRepEstado] = useState('Todos los estados');
  
  const [columnas, setColumnas] = useState({
    ci: false, nombres: true, apellidos: true, profesion: true,
    estado_civil: true, ingreso: false, fecha: true, estado: true
  });

  const cargarSocios = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/datos/socios');
      setSocios(res.data);
    } catch (error) { console.error("Error cargando socios", error); }
  };

  useEffect(() => { cargarSocios(); }, []);

  const validarCampo = (name, value) => {
    let errorMsg = '';
    const regexSoloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    const regexSoloNumeros = /^[0-9]+$/;

    if (name === 'ci') {
      if (!regexSoloNumeros.test(value)) errorMsg = 'Solo números.';
      else if (value.length < 5 || value.length > 10) errorMsg = 'Debe tener entre 5 y 10 dígitos.';
    }
    if (name === 'nombres' || name === 'apellidos') {
      if (!regexSoloLetras.test(value) && value !== '') errorMsg = 'Solo se permiten letras.';
    }
    if (name === 'telefono') {
      if (!regexSoloNumeros.test(value)) errorMsg = 'Solo números.';
      else if (value.length < 7 || value.length > 8) errorMsg = 'Debe tener 7 u 8 dígitos.';
    }
    if (name === 'ingreso_mensual') {
      if (!regexSoloNumeros.test(value)) errorMsg = 'Solo enteros.';
      else if (Number(value) < 100) errorMsg = 'El mínimo es 100 Bs.';
    }
    if (name === 'fecha_nacimiento' && value) {
      const fechaNac = new Date(value);
      const hoy = new Date();
      let edad = hoy.getFullYear() - fechaNac.getFullYear();
      const mes = hoy.getMonth() - fechaNac.getMonth();
      if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNac.getDate())) edad--;
      
      if (edad < 18) errorMsg = `Menor de edad (${edad} años).`;
      if (edad > 75) errorMsg = `Supera límite (75 años).`;
    }

    setErrores(prev => ({ ...prev, [name]: errorMsg }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    validarCampo(name, value);
  };

  const formTieneErrores = Object.values(errores).some(err => err !== '') || 
                           !formData.ci || !formData.nombres || !formData.apellidos || !formData.fecha_nacimiento;

  const registrarSocio = async (e) => {
    e.preventDefault();
    if (formTieneErrores) return Swal.fire('Incompleto', 'Corrija los campos en rojo.', 'warning');

    setCargando(true);
    try {
      const payload = { ...formData, id_operario: usuarioLogueadoId };
      await axios.post('http://127.0.0.1:8000/api/datos/socios', payload);
      
      Swal.fire('¡Cliente Registrado!', 'Perfil creado. Es obligatorio adjuntar su expediente legal.', 'success');
      setFormData({ ci: '', expedicion: 'LP', nombres: '', apellidos: '', fecha_nacimiento: '', estado_civil: 'SOLTERO(A)', profesion: '', ingreso_mensual: '', direccion: '', telefono: '' });
      cargarSocios();
    } catch (error) {
      const status = error.response?.status;
      const mensaje = error.response?.data?.detail;

      if (status === 403) {
        Swal.fire({
          title: 'ALERTA DE SEGURIDAD',
          html: `<b>CI Bloqueado:</b> ${formData.ci}<br/><br/><b>Motivo:</b> ${mensaje}<br/><br/><i>Se ha notificado al departamento de auditoría.</i>`,
          icon: 'error',
          confirmButtonColor: '#dc2626'
        });
      } else {
        Swal.fire('Error', mensaje || 'Error en el servidor.', 'error');
      }
    } finally {
      setCargando(false);
    }
  };

  const cambiarEstadoSocio = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === 'LIMPIO' ? 'INHABILITADO' : 'LIMPIO';
    try {
      await axios.put(`http://127.0.0.1:8000/api/datos/socios/${id}/estado`, { estado: nuevoEstado });
      Swal.fire('Actualizado', `Estado legal actualizado a ${nuevoEstado}.`, 'success');
      cargarSocios();
    } catch (error) {
      Swal.fire('Error', 'No se pudo cambiar el estado.', 'error');
    }
  };

  const abrirGestorExpediente = (socio) => {
    setSocioSeleccionado(socio);
    setDocCI('');
    setDocIngresos('');
    setModalExpediente(true);
  };

  const sellarExpediente = async () => {
    if (!docCI || !docIngresos) {
      return Swal.fire('Faltan Documentos', 'Debe registrar ambos documentos para cumplir la normativa.', 'warning');
    }

    setCargando(true);
    try {
      const res = await axios.put(`http://127.0.0.1:8000/api/datos/socios/${socioSeleccionado.id_socio}/kyc`, {
        doc_ci_nombre: docCI,
        doc_ingresos_nombre: docIngresos
      });
      
      setModalExpediente(false);
      setSocioSeleccionado(null);
      Swal.fire({
        title: 'Expediente Aprobado',
        html: `Los documentos han sido guardados con firma de seguridad.<br><br><b>Código de Verificación CI:</b> <span style="font-size:10px; color:gray;">${res.data.sellos.ci_hash}</span>`,
        icon: 'success',
        confirmButtonColor: '#0f172a'
      });
      cargarSocios();
    } catch (error) {
      Swal.fire('Error de Sistema', 'No se pudo guardar el expediente digital.', 'error');
    } finally {
      setCargando(false);
    }
  };

  const sociosFiltrados = useMemo(() => {
    return socios.filter(s => {
      const texto = `${s.nombres} ${s.apellidos} ${s.ci}`.toLowerCase();
      const coincideBusq = texto.includes(busqueda.toLowerCase());
      
      let coincideFec = true;
      if (fechaDesde && fechaHasta) {
        const fReg = new Date(s.fecha_registro).getTime();
        const fIni = new Date(fechaDesde).getTime();
        const fFin = new Date(fechaHasta).getTime() + 86400000;
        coincideFec = fReg >= fIni && fReg <= fFin;
      }
      return coincideBusq && coincideFec;
    });
  }, [socios, busqueda, fechaDesde, fechaHasta]);

  const toggleColumna = (col) => setColumnas({...columnas, [col]: !columnas[col]});

  // Resuelve el estilo de badge correcto según el estado legal del socio.
  // Distingue los 3 estados oficiales del sistema: LIMPIO, INHABILITADO, EN_LITIGIO.
  const getBadgeEstilo = (estado) => {
    if (estado === 'LIMPIO') return styles.badgeLimpio;
    if (estado === 'EN_LITIGIO') return styles.badgeLitigio;
    return styles.badgeBloqueado; // INHABILITADO u otros
  };

  const exportarReporte = () => {
    const filtradosReporte = socios.filter(s => {
      const texto = `${s.nombres} ${s.apellidos} ${s.ci}`.toLowerCase();
      const coincideBusq = texto.includes(repBusqueda.toLowerCase());
      const coincideEst = repEstado === 'Todos los estados' || s.estado_legal === repEstado;
      
      let coincideFec = true;
      if (repDesde && repHasta) {
        const fReg = new Date(s.fecha_registro).getTime();
        const fIni = new Date(repDesde).getTime();
        const fFin = new Date(repHasta).getTime() + 86400000;
        coincideFec = fReg >= fIni && fReg <= fFin;
      }
      return coincideBusq && coincideEst && coincideFec;
    });

    if (filtradosReporte.length === 0) return Swal.fire('Vacío', 'No hay registros que coincidan con estos filtros.', 'info');

    let cabeceras = [];
    if(columnas.ci) cabeceras.push("CI (SENSIBLE)");
    if(columnas.nombres) cabeceras.push("NOMBRES");
    if(columnas.apellidos) cabeceras.push("APELLIDOS");
    if(columnas.profesion) cabeceras.push("PROFESION");
    if(columnas.estado_civil) cabeceras.push("ESTADO CIVIL");
    if(columnas.ingreso) cabeceras.push("INGRESO MENSUAL");
    if(columnas.fecha) cabeceras.push("FECHA REGISTRO");
    if(columnas.estado) cabeceras.push("ESTADO LEGAL");

    const filas = filtradosReporte.map(s => {
      let fila = [];
      if(columnas.ci) fila.push(`${s.ci} ${s.expedicion}`);
      if(columnas.nombres) fila.push(s.nombres);
      if(columnas.apellidos) fila.push(s.apellidos);
      if(columnas.profesion) fila.push(s.profesion);
      if(columnas.estado_civil) fila.push(s.estado_civil);
      if(columnas.ingreso) fila.push(s.ingreso_mensual);
      if(columnas.fecha) fila.push(new Date(s.fecha_registro).toLocaleDateString('es-BO'));
      if(columnas.estado) fila.push(s.estado_legal);
      return fila.join(";"); 
    });

    const csvContent = "\uFEFF" + [cabeceras.join(";"), ...filas].join("\n");
    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Reporte_Clientes_${new Date().getTime()}.csv`;
    link.click();
  };

  const abrirPerfil = (socio) => {
    setSocioSeleccionado(socio);
    setVerSensible(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}><i className="fa-solid fa-users" style={{color: '#2563eb', marginRight: '10px'}}></i>Gestión de Clientes</h1>
          <p style={styles.subtitle}>Formulario de admisión y padrón general de socios de la cooperativa.</p>
        </div>
      </div>

      <form onSubmit={registrarSocio} style={styles.card}>
        <div style={styles.sectionTitle}><i className="fa-solid fa-user-plus"></i> Ingresar Nuevo Cliente</div>
        
        <div style={styles.formGrid}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Cédula de Identidad *</label>
            <input type="text" name="ci" value={formData.ci} onChange={handleChange} style={{...styles.input, ...(errores.ci ? styles.inputError : {})}} />
            {errores.ci && <span style={styles.errorText}>{errores.ci}</span>}
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Expedición *</label>
            <select name="expedicion" value={formData.expedicion} onChange={handleChange} style={styles.input}>
              <option value="LP">La Paz (LP)</option><option value="CB">Cochabamba (CB)</option><option value="SC">Santa Cruz (SC)</option>
              <option value="OR">Oruro (OR)</option><option value="PT">Potosí (PT)</option><option value="TJ">Tarija (TJ)</option>
              <option value="CH">Chuquisaca (CH)</option><option value="BE">Beni (BE)</option><option value="PD">Pando (PD)</option>
            </select>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Nombres *</label>
            <input type="text" name="nombres" value={formData.nombres} onChange={handleChange} style={{...styles.input, ...(errores.nombres ? styles.inputError : {})}} />
            {errores.nombres && <span style={styles.errorText}>{errores.nombres}</span>}
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Apellidos *</label>
            <input type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} style={{...styles.input, ...(errores.apellidos ? styles.inputError : {})}} />
            {errores.apellidos && <span style={styles.errorText}>{errores.apellidos}</span>}
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Fecha de Nacimiento *</label>
            <input type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento} onChange={handleChange} style={{...styles.input, ...(errores.fecha_nacimiento ? styles.inputError : {})}} />
            {errores.fecha_nacimiento && <span style={styles.errorText}>{errores.fecha_nacimiento}</span>}
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Estado Civil</label>
            <select name="estado_civil" value={formData.estado_civil} onChange={handleChange} style={styles.input}>
              <option value="SOLTERO(A)">Soltero(a)</option><option value="CASADO(A)">Casado(a)</option>
              <option value="DIVORCIADO(A)">Divorciado(a)</option><option value="VIUDO(A)">Viudo(a)</option>
            </select>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Profesión *</label>
            <input type="text" name="profesion" value={formData.profesion} onChange={handleChange} style={styles.input} />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Ingreso Mensual (Bs) *</label>
            <input type="text" name="ingreso_mensual" value={formData.ingreso_mensual} onChange={handleChange} style={{...styles.input, ...(errores.ingreso_mensual ? styles.inputError : {})}} />
            {errores.ingreso_mensual && <span style={styles.errorText}>{errores.ingreso_mensual}</span>}
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Teléfono / Celular *</label>
            <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} style={{...styles.input, ...(errores.telefono ? styles.inputError : {})}} />
            {errores.telefono && <span style={styles.errorText}>{errores.telefono}</span>}
          </div>
          <div style={{...styles.inputGroup, gridColumn: 'span 2'}}>
            <label style={styles.label}>Dirección Domiciliaria *</label>
            <input type="text" name="direccion" value={formData.direccion} onChange={handleChange} style={styles.input} />
          </div>
        </div>

        <div style={{display: 'flex', justifyContent: 'flex-end'}}>
          <button type="submit" disabled={cargando || formTieneErrores} style={formTieneErrores ? styles.btnSubmitDisabled : styles.btnSubmit}>
            <i className={`fa-solid ${cargando ? 'fa-spinner fa-spin' : 'fa-plus'}`}></i> 
            {cargando ? 'Validando...' : 'Registrar Cliente'}
          </button>
        </div>
      </form>

      {mostrarReportes && (
        <div style={styles.reporteBox}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
            <div>
              <div style={{fontSize: '18px', fontWeight: 'bold', color: '#065f46'}}>Motor de Reportes Dinámicos</div>
              <div style={{fontSize: '13px', color: '#059669'}}>Genere un reporte combinado según la normativa de auditoría.</div>
            </div>
            <button onClick={() => setMostrarReportes(false)} style={{background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#10b981'}}><i className="fa-solid fa-times"></i></button>
          </div>
          
          <div style={styles.reporteFilterBox}>
            <div style={styles.reporteTitle}><i className="fa-solid fa-filter"></i> 1. Filtros del Reporte Combinado</div>
            <div style={{...styles.formGrid, marginBottom: 0}}>
              <div style={{display: 'flex', flexDirection: 'column', gap: '5px', gridColumn: 'span 2'}}>
                <label style={styles.label}>Término específico (Nombre, CI):</label>
                <input type="text" value={repBusqueda} onChange={e=>setRepBusqueda(e.target.value)} placeholder="Dejar en blanco para exportar todos..." style={styles.input} />
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '5px'}}>
                <label style={styles.label}>Registrados Desde:</label>
                <input type="date" value={repDesde} onChange={e=>setRepDesde(e.target.value)} style={styles.input} />
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '5px'}}>
                <label style={styles.label}>Hasta:</label>
                <input type="date" value={repHasta} onChange={e=>setRepHasta(e.target.value)} style={styles.input} />
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '5px', gridColumn: 'span 2'}}>
                <label style={styles.label}>Filtrar por Estado Legal:</label>
                <select value={repEstado} onChange={e=>setRepEstado(e.target.value)} style={styles.input}>
                  <option value="Todos los estados">Todos los estados</option>
                  <option value="LIMPIO">Solo clientes LIMPIOS</option>
                  <option value="INHABILITADO">Solo INHABILITADOS (manual)</option>
                  <option value="EN_LITIGIO">Solo EN LITIGIO (fraude confirmado)</option>
                </select>
              </div>
            </div>
          </div>

          <div style={styles.reporteFilterBox}>
            <div style={styles.reporteTitle}><i className="fa-solid fa-table-columns"></i> 2. Columnas a Exportar</div>
            <div style={styles.dlpGrid}>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.ci} onChange={()=>toggleColumna('ci')} /> CI <span style={{color: '#f59e0b', fontWeight: 'bold'}}>(Sensible)</span></label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.nombres} onChange={()=>toggleColumna('nombres')} /> Nombres</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.apellidos} onChange={()=>toggleColumna('apellidos')} /> Apellidos</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.profesion} onChange={()=>toggleColumna('profesion')} /> Profesión / Ocupación</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.estado_civil} onChange={()=>toggleColumna('estado_civil')} /> Estado Civil</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.ingreso} onChange={()=>toggleColumna('ingreso')} /> Ingreso Mensual <span style={{color: '#f59e0b', fontWeight: 'bold'}}>(Sensible)</span></label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.fecha} onChange={()=>toggleColumna('fecha')} /> Fecha de Registro</label>
              <label style={styles.checkboxRow}><input type="checkbox" checked={columnas.estado} onChange={()=>toggleColumna('estado')} /> Estado Legal</label>
            </div>
          </div>
          <div style={{display: 'flex', justifyContent: 'flex-end'}}>
            <button style={styles.btnReportesVerde} onClick={exportarReporte}><i className="fa-solid fa-file-excel"></i> Descargar Excel</button>
          </div>
        </div>
      )}

      <div style={styles.card}>
        <div style={styles.controlsArea}>
          <div style={styles.sectionTitle} style={{margin: 0, border: 'none'}}><i className="fa-solid fa-list"></i> Padrón de Clientes</div>
          
          <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
            <input type="text" placeholder="Buscar socio..." value={busqueda} onChange={e=>setBusqueda(e.target.value)} style={styles.input} />
            <input type="date" value={fechaDesde} onChange={e=>setFechaDesde(e.target.value)} style={styles.input} title="Desde" />
            <input type="date" value={fechaHasta} onChange={e=>setFechaHasta(e.target.value)} style={styles.input} title="Hasta" />
            <button onClick={() => setMostrarReportes(!mostrarReportes)} style={styles.btnReportesVerde}>
              <i className="fa-solid fa-file-export"></i> Reportes
            </button>
          </div>
        </div>

        <div style={{overflowX: 'auto'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Nombre del Cliente</th>
                <th style={styles.th}>Estado Legal</th>
                <th style={styles.th}>Expediente Documental</th>
                <th style={styles.th}>Acciones de Sistema</th>
              </tr>
            </thead>
            <tbody>
              {sociosFiltrados.length > 0 ? sociosFiltrados.map(s => (
                <tr key={s.id_socio}>
                  <td style={{...styles.td, fontWeight: 'bold'}}>{s.nombres} {s.apellidos}</td>
                  <td style={styles.td}>
                    <span style={getBadgeEstilo(s.estado_legal)}>{s.estado_legal.replace(/_/g, ' ')}</span>
                  </td>
                  <td style={styles.td}>
                    {s.estado_kyc === 'COMPLETO_VALIDADO' ? (
                      <span style={styles.badgeCompleto}>COMPLETO Y SELLADO</span>
                    ) : (
                      <span style={styles.badgeIncompleto}>FALTAN DOCUMENTOS</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <div style={{display: 'flex', alignItems: 'center'}}>
                      <button onClick={() => abrirPerfil(s)} style={styles.btnPerfil}><i className="fa-solid fa-id-badge"></i> Perfil</button>
                      
                      {s.estado_kyc === 'COMPLETO_VALIDADO' ? (
                        <button style={styles.btnVerSello} onClick={() => Swal.fire('Auditoría de Integridad', `<b>Código Único (CI):</b><br><span style="font-size:11px;">${s.kyc_hash_ci}</span>`, 'info')}>
                          <i className="fa-solid fa-file-shield"></i> Ver Firma
                        </button>
                      ) : (
                        <button style={styles.btnAdjuntar} onClick={() => abrirGestorExpediente(s)}>
                          <i className="fa-solid fa-file-arrow-up"></i> Adjuntar Papeles
                        </button>
                      )}

                      {s.estado_legal === 'EN_LITIGIO' ? (
                        <button style={styles.btnAccion('#94a3b8')} disabled title="Caso en litigio: requiere resolución desde el panel de Ciberseguridad">
                          <i className="fa-solid fa-lock"></i> En Litigio
                        </button>
                      ) : (
                        <button onClick={() => cambiarEstadoSocio(s.id_socio, s.estado_legal)} style={styles.btnAccion(s.estado_legal === 'LIMPIO' ? '#dc2626' : '#10b981')}>
                          {s.estado_legal === 'LIMPIO' ? 'Inhabilitar' : 'Habilitar'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="4" style={{textAlign: 'center', padding: '20px', color: '#64748b'}}>No se encontraron registros.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL PARA SUBIR DOCUMENTACIÓN LEGAL (VERSIÓN PROFESIONAL FILE UPLOAD) */}
      {modalExpediente && socioSeleccionado && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <button onClick={() => setModalExpediente(false)} style={{position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8'}}><i className="fa-solid fa-times"></i></button>
            
            <h2 style={{margin: '0 0 5px 0', fontSize: '20px', color: '#0f172a'}}><i className="fa-solid fa-folder-open" style={{color: '#d97706'}}></i> Expediente Legal</h2>
            <p style={{fontSize: '13px', color: '#64748b', marginBottom: '20px'}}>
              Cliente: <b>{socioSeleccionado.nombres} {socioSeleccionado.apellidos}</b>
            </p>

            <div style={{border: '2px dashed #cbd5e1', padding: '20px', borderRadius: '8px', backgroundColor: '#f8fafc', marginBottom: '15px', textAlign: 'center', position: 'relative'}}>
              <div style={{fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginBottom: '5px'}}><i className="fa-solid fa-id-card"></i> 1. Documento de Identidad (Anverso y Reverso)</div>
              
              {docCI ? (
                <div style={{backgroundColor: '#dcfce7', padding: '10px', borderRadius: '6px', color: '#15803d', fontWeight: 'bold', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span><i className="fa-solid fa-file-pdf"></i> {docCI}</span>
                  <button onClick={() => setDocCI('')} style={{background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer'}}><i className="fa-solid fa-trash"></i></button>
                </div>
              ) : (
                <>
                  <div style={{fontSize: '11px', color: '#64748b', marginBottom: '15px'}}>Formatos permitidos: PDF, JPG, PNG (Max. 5MB)</div>
                  <label style={{backgroundColor: '#2563eb', color: 'white', padding: '8px 20px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', display: 'inline-block'}}>
                    <i className="fa-solid fa-upload"></i> Seleccionar Archivo
                    <input type="file" style={{display: 'none'}} accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => {
                      if(e.target.files[0]) setDocCI(e.target.files[0].name);
                    }} />
                  </label>
                </>
              )}
            </div>

            <div style={{border: '2px dashed #cbd5e1', padding: '20px', borderRadius: '8px', backgroundColor: '#f8fafc', marginBottom: '15px', textAlign: 'center', position: 'relative'}}>
              <div style={{fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginBottom: '5px'}}><i className="fa-solid fa-file-invoice-dollar"></i> 2. Respaldo de Ingresos / Papeleta de Pago</div>
              
              {docIngresos ? (
                <div style={{backgroundColor: '#dcfce7', padding: '10px', borderRadius: '6px', color: '#15803d', fontWeight: 'bold', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span><i className="fa-solid fa-file-pdf"></i> {docIngresos}</span>
                  <button onClick={() => setDocIngresos('')} style={{background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer'}}><i className="fa-solid fa-trash"></i></button>
                </div>
              ) : (
                <>
                  <div style={{fontSize: '11px', color: '#64748b', marginBottom: '15px'}}>Formatos permitidos: PDF, JPG, PNG (Max. 5MB)</div>
                  <label style={{backgroundColor: '#2563eb', color: 'white', padding: '8px 20px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', display: 'inline-block'}}>
                    <i className="fa-solid fa-upload"></i> Seleccionar Archivo
                    <input type="file" style={{display: 'none'}} accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => {
                      if(e.target.files[0]) setDocIngresos(e.target.files[0].name);
                    }} />
                  </label>
                </>
              )}
            </div>

            <div style={{backgroundColor: '#eff6ff', padding: '15px', borderRadius: '6px', border: '1px solid #bfdbfe', fontSize: '12px', color: '#1e40af'}}>
              <i className="fa-solid fa-circle-info"></i> Al procesar, el sistema emitirá una Firma Digital para blindar la integridad del expediente ante futuras auditorías.
            </div>

            <button onClick={sellarExpediente} disabled={cargando || !docCI || !docIngresos} style={(!docCI || !docIngresos) ? {...styles.btnSellar, backgroundColor: '#cbd5e1', cursor: 'not-allowed'} : styles.btnSellar}>
              {cargando ? <><i className="fa-solid fa-spinner fa-spin"></i> Procesando Validación...</> : <><i className="fa-solid fa-check-double"></i> Aprobar y Sellar Expediente</>}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE PERFIL */}
      {socioSeleccionado && !modalExpediente && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.perfilHeader}>
              <div>
                <h2 style={{margin: '0 0 5px 0', fontSize: '20px', color: '#0f172a'}}><i className="fa-solid fa-user-tie" style={{color: '#3b82f6'}}></i> Perfil del Cliente</h2>
                <div style={{fontSize: '12px', color: '#64748b'}}>ID de Sistema: #{socioSeleccionado.id_socio}</div>
              </div>
              <button onClick={() => setSocioSeleccionado(null)} style={{background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#ef4444'}}><i className="fa-solid fa-times"></i></button>
            </div>

            <div style={styles.dataRow}>
              <span style={styles.dataLabel}>Nombres y Apellidos:</span>
              <span style={styles.dataValue}>{socioSeleccionado.nombres} {socioSeleccionado.apellidos}</span>
            </div>
            
            <div style={styles.dataRow}>
              <span style={styles.dataLabel}>Documento de Identidad:</span>
              <div style={{display: 'flex', alignItems: 'center'}}>
                <span style={styles.dataValue}>{verSensible ? `${socioSeleccionado.ci} ${socioSeleccionado.expedicion}` : '••••••••'}</span>
                <button onClick={() => setVerSensible(!verSensible)} style={styles.btnOjito} title="Revelar dato sensible">
                  <i className={`fa-solid ${verSensible ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>

            <div style={styles.dataRow}>
              <span style={styles.dataLabel}>Ingreso Mensual (BOB):</span>
              <div style={{display: 'flex', alignItems: 'center'}}>
                <span style={{...styles.dataValue, color: verSensible ? '#059669' : '#0f172a'}}>
                  {verSensible ? Number(socioSeleccionado.ingreso_mensual).toLocaleString('es-BO') : '••••••••'}
                </span>
                <button onClick={() => setVerSensible(!verSensible)} style={styles.btnOjito} title="Revelar dato sensible">
                  <i className={`fa-solid ${verSensible ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>

            <div style={styles.dataRow}>
              <span style={styles.dataLabel}>Fecha de Nacimiento:</span>
              <span style={styles.dataValue}>{new Date(socioSeleccionado.fecha_nacimiento).toLocaleDateString('es-BO')}</span>
            </div>

            <div style={styles.dataRow}>
              <span style={styles.dataLabel}>Profesión:</span>
              <span style={styles.dataValue}>{socioSeleccionado.profesion}</span>
            </div>

            <div style={styles.dataRow}>
              <span style={styles.dataLabel}>Teléfono / Celular:</span>
              <span style={styles.dataValue}>{socioSeleccionado.telefono}</span>
            </div>

            <div style={{marginTop: '20px', padding: '15px', backgroundColor: socioSeleccionado.estado_legal === 'LIMPIO' ? '#f0fdf4' : socioSeleccionado.estado_legal === 'EN_LITIGIO' ? '#1e1b4b' : '#fef2f2', borderRadius: '8px', border: `1px solid ${socioSeleccionado.estado_legal === 'LIMPIO' ? '#bbf7d0' : socioSeleccionado.estado_legal === 'EN_LITIGIO' ? '#312e81' : '#fecaca'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{fontSize: '12px', fontWeight: 'bold', color: socioSeleccionado.estado_legal === 'EN_LITIGIO' ? '#ffffff' : '#475569'}}>ESTADO LEGAL:</span>
              <span style={getBadgeEstilo(socioSeleccionado.estado_legal)}>{socioSeleccionado.estado_legal.replace(/_/g, ' ')}</span>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}