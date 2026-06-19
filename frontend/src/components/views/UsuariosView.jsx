import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PerfilUsuarioModal from './PerfilUsuarioModal';

const styles = {
  container: { padding: '30px' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  title: { fontSize: '24px', color: '#111827', margin: 0 },
  addBtn: { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '14px', transition: 'background-color 0.2s' },
  controlsArea: { display: 'flex', justifyContent: 'space-between', marginBottom: '20px', backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' },
  searchInput: { padding: '10px 15px', borderRadius: '6px', border: '1px solid #d1d5db', width: '300px', outline: 'none', fontSize: '14px' },
  filterGroup: { display: 'flex', gap: '5px' },
  filterBtn: (active) => ({ padding: '8px 15px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', backgroundColor: active ? '#1e293b' : '#f1f5f9', color: active ? 'white' : '#64748b' }),
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' },
  th: { backgroundColor: '#f9fafb', color: '#6b7280', padding: '15px', borderBottom: '1px solid #e5e7eb', textAlign: 'left', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '0.5px' },
  td: { padding: '15px', borderBottom: '1px solid #e5e7eb', color: '#374151', fontSize: '14px' },
  statusBadge: (estado) => {
    if (estado === 'ACTIVO') return { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#d1fae5', color: '#065f46' };
    if (estado === 'BLOQUEADO') return { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#ffedd5', color: '#9a3412' };
    return { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#fee2e2', color: '#991b1b' };
  },
  actionsWrapper: { display: 'flex', gap: '15px', alignItems: 'center' },
  iconBtn: { background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '16px', transition: 'color 0.2s' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '600px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  modalContentReport: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '500px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  
  modalSmall: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', width: '400px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', textAlign: 'center' },
  passwordBox: { backgroundColor: '#f1f5f9', border: '2px dashed #94a3b8', padding: '15px', borderRadius: '8px', fontSize: '24px', fontWeight: 'bold', letterSpacing: '2px', color: '#0f172a', margin: '20px 0' },
  copyBtn: { backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', fontSize: '14px' },
  warningIcon: { fontSize: '48px', color: '#f59e0b', marginBottom: '15px' },
  successIcon: { fontSize: '48px', color: '#10b981', marginBottom: '15px' },

  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '13px', color: '#4b5563', fontWeight: '600' },
  input: (hasError) => ({ padding: '10px', border: `1px solid ${hasError ? '#ef4444' : '#d1d5db'}`, borderRadius: '6px', fontSize: '14px', outline: 'none' }),
  errorText: { color: '#ef4444', fontSize: '11px', marginTop: '-2px', fontWeight: '500' },
  inputWrapper: { display: 'flex', gap: '5px' },
  actionBtn: { backgroundColor: '#e2e8f0', color: '#334155', border: 'none', borderRadius: '6px', padding: '0 15px', cursor: 'pointer', fontWeight: 'bold', transition: 'background 0.2s' },
  actionBtnDark: { backgroundColor: '#1e293b', color: 'white', border: 'none', borderRadius: '6px', padding: '0 15px', cursor: 'pointer', fontWeight: 'bold' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px', paddingTop: '15px', borderTop: '1px solid #e5e7eb' },
  cancelBtn: { padding: '10px 15px', backgroundColor: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  saveBtn: { padding: '10px 15px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  dangerBtn: { padding: '10px 15px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  checkboxRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #f1f5f9' },
  checkboxLabel: { fontSize: '13px', color: '#334155', cursor: 'pointer', flex: 1 },
  checkboxWarning: { fontSize: '11px', color: '#f59e0b', fontWeight: 'bold', marginLeft: 'auto' },
  reportSection: { marginTop: '15px', marginBottom: '15px', padding: '15px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0' }
};

const EXTENSIONES_BOLIVIA = ['LP', 'SC', 'CB', 'OR', 'PT', 'TJ', 'CH', 'BE', 'ND'];

export default function UsuariosView({ data, recargarDatos, usuarioPreAEditar, limpiarEdicionPrevia, usuarioLogueadoId }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [erroresCampos, setErroresCampos] = useState({});
  const [usuarioViendo, setUsuarioViendo] = useState(null);
  
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [repBusqueda, setRepBusqueda] = useState('');
  const [repEstado, setRepEstado] = useState('TODOS');
  const [repFechaDesde, setRepFechaDesde] = useState('');
  const [repFechaHasta, setRepFechaHasta] = useState('');
  const [repErrorMsg, setRepErrorMsg] = useState(''); 
  
  const [usuarioARestaurar, setUsuarioARestaurar] = useState(null);
  const [claveGenerada, setClaveGenerada] = useState(null);
  const [cargandoRestauracion, setCargandoRestauracion] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [colsExport, setColsExport] = useState({
    carnet: false, nombres: true, apellidos: true, nickname: false,
    cargo: true, departamento: true, sucursal: true, rol: true, estado: true, fecha_creacion: true 
  });

  const initialState = {
    id_usuario: null, ci_numero: '', ci_extension: 'LP', nombres: '', apellidos: '', nickname: '', 
    password: '', id_cargo: '', id_departamento: '', id_rol: '', id_sucursal: '', estado_cuenta: 'ACTIVO'
  };
  
  const [formData, setFormData] = useState(initialState);
  
  // ==========================================
  // LÓGICA DE CÁLCULO DE FECHA LOCAL
  // ==========================================
  const getFechaLocalHoy = () => {
    const fecha = new Date();
    // Ajustamos por la zona horaria para que devuelva la fecha local exacta y no la de UTC (Greenwich)
    fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset());
    return fecha.toISOString().split('T')[0];
  };
  const hoy = getFechaLocalHoy();

  // ==========================================
  // LÓGICA DE FILTRADO INTELIGENTE DE DEPTOS Y SUCURSALES
  // ==========================================
  const departamentosActivos = (data?.departamentos || []).filter(d => 
    d.estado !== 'INACTIVO' || (isEditMode && d.id_departamento === parseInt(formData.id_departamento))
  );
  
  const sucursalesActivas = (data?.sucursales || []).filter(s => 
    s.estado !== 'INACTIVO' || (isEditMode && s.id_sucursal === parseInt(formData.id_sucursal))
  );

  const cargosDisponibles = (data.cargos || []).filter(c => c.id_departamento === parseInt(formData.id_departamento));

  useEffect(() => {
    if (usuarioPreAEditar) {
      abrirModalEditar(usuarioPreAEditar);
      limpiarEdicionPrevia();
    }
  }, [usuarioPreAEditar]);

  const generarPassword = () => {
    const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$&*";
    let password = "";
    for (let i = 0; i < 10; i++) {
      password += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    setFormData({ ...formData, password });
    setShowPassword(true);
  };

  const generarNickname = (nombres, apellidos) => {
    if (!nombres || !apellidos) return '';
    const primerNombre = nombres.trim().split(' ')[0].toLowerCase();
    const primerApellido = apellidos.trim().split(' ')[0].toLowerCase();
    return `${primerNombre.charAt(0)}${primerApellido}`.replace(/[^a-z0-9]/g, '');
  };

  const validarCampo = (name, value) => {
    let error = '';
    const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    const regexCINumero = /^[0-9]{5,10}(-[0-9A-Za-z]{1,2})?$/;

    if (name === 'nombres' || name === 'apellidos') {
      if (!soloLetras.test(value) && value.length > 0) error = 'Solo letras y espacios.';
    }
    if (name === 'ci_numero' && value.length > 0) {
      if (!regexCINumero.test(value)) error = 'Formato inválido. (Ej: 1234567)';
    }
    
    setErroresCampos(prev => ({ ...prev, [name]: error }));
    return error === '';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let nuevosDatos = { ...formData, [name]: value };

    if (name === 'id_departamento') nuevosDatos.id_cargo = '';

    if (!isEditMode && (name === 'nombres' || name === 'apellidos')) {
      const nom = name === 'nombres' ? value : formData.nombres;
      const ape = name === 'apellidos' ? value : formData.apellidos;
      nuevosDatos.nickname = generarNickname(nom, ape);
    }

    setFormData(nuevosDatos);
    validarCampo(name, value);
  };

  const abrirModalCrear = () => {
    setFormData(initialState);
    setIsEditMode(false);
    setShowPassword(false);
    setErrorMsg('');
    setErroresCampos({});
    setIsModalOpen(true);
  };

  const abrirModalEditar = (usuario) => {
    const partesCI = usuario.carnet_identidad.split(' ');
    setFormData({
      id_usuario: usuario.id_usuario,
      ci_numero: partesCI[0] || '',
      ci_extension: partesCI[1] || 'LP',
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      nickname: usuario.nickname || '',
      id_cargo: usuario.id_cargo || '',
      password: '', 
      id_departamento: usuario.id_departamento || '',
      id_rol: usuario.id_rol || '',
      id_sucursal: usuario.id_sucursal || '',
      estado_cuenta: usuario.estado_cuenta
    });
    setIsEditMode(true);
    setErrorMsg('');
    setErroresCampos({});
    setIsModalOpen(true);
  };

  const alternarEstadoRapido = async (id) => {
    try {
      await axios.put(`http://127.0.0.1:8000/api/datos/usuarios/${id}/estado`);
      recargarDatos();
    } catch (error) { console.error(error); }
  };

  const ejecutarRestauracion = async () => {
    setCargandoRestauracion(true);
    try {
      const response = await axios.post(`http://127.0.0.1:8000/api/datos/usuarios/${usuarioARestaurar.id_usuario}/restaurar-acceso`);
      setClaveGenerada(response.data.password_temporal);
      recargarDatos();
    } catch (error) {
      console.error(error);
      alert('Error en el servidor al restaurar.');
      setUsuarioARestaurar(null);
    } finally {
      setCargandoRestauracion(false);
    }
  };

  const copiarAlPortapapeles = () => {
    navigator.clipboard.writeText(claveGenerada);
    alert('¡Clave copiada al portapapeles!');
  };

  const cerrarModalRestauracion = () => {
    setUsuarioARestaurar(null);
    setClaveGenerada(null);
  };

  const guardarUsuario = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    
    const errNombres = validarCampo('nombres', formData.nombres);
    const errApellidos = validarCampo('apellidos', formData.apellidos);
    const errCI = validarCampo('ci_numero', formData.ci_numero);
    
    if (!errNombres || !errApellidos || !errCI) {
      setErrorMsg('Corrija los errores marcados en rojo antes de guardar.');
      return;
    }

    const carnetCompleto = `${formData.ci_numero} ${formData.ci_extension}`.trim();

    const payload = {
      carnet_identidad: carnetCompleto,
      nombres: formData.nombres,
      apellidos: formData.apellidos,
      nickname: formData.nickname,
      password: formData.password,
      id_cargo: parseInt(formData.id_cargo),
      id_departamento: parseInt(formData.id_departamento),
      id_rol: parseInt(formData.id_rol),
      id_sucursal: parseInt(formData.id_sucursal),
      estado_cuenta: formData.estado_cuenta
    };

    try {
      if (isEditMode) {
        delete payload.password; 
        await axios.put(`http://127.0.0.1:8000/api/datos/usuarios/${formData.id_usuario}`, payload);
      } else {
        await axios.post('http://127.0.0.1:8000/api/datos/usuarios', payload);
      }
      setIsModalOpen(false);
      recargarDatos();
    } catch (error) {
      setErrorMsg(error.response?.data?.detail || "Error al procesar la solicitud.");
    }
  };

  const usuariosFiltrados = data.usuarios.filter(u => {
    const textoCompleto = `${u.nombres} ${u.apellidos} ${u.carnet_identidad} ${u.nickname}`.toLowerCase();
    const coincideBusqueda = textoCompleto.includes(busqueda.toLowerCase());
    const coincideEstado = filtroEstado === 'TODOS' || u.estado_cuenta === filtroEstado;
    return coincideBusqueda && coincideEstado;
  });

  const procesarExportacion = () => {
    if (repFechaDesde && repFechaDesde > hoy) return setRepErrorMsg("Acción denegada: La fecha 'Desde' no puede ser en el futuro.");
    if (repFechaHasta && repFechaHasta > hoy) return setRepErrorMsg("Acción denegada: La fecha 'Hasta' no puede ser en el futuro.");
    if (repFechaDesde && repFechaHasta && repFechaDesde > repFechaHasta) return setRepErrorMsg("Incongruencia: La fecha 'Desde' no puede ser mayor que la fecha 'Hasta'.");
    
    setRepErrorMsg("");

    const datosAExportar = data.usuarios.filter(u => {
      const textoCompleto = `${u.nombres} ${u.apellidos} ${u.carnet_identidad} ${u.nickname}`.toLowerCase();
      const coincideBusqueda = textoCompleto.includes(repBusqueda.toLowerCase());
      const coincideEstado = repEstado === 'TODOS' || u.estado_cuenta === repEstado;
      
      let coincideFecha = true;
      if (u.fecha_creacion) {
        const fechaUser = new Date(u.fecha_creacion).getTime();
        if (repFechaDesde) coincideFecha = coincideFecha && (fechaUser >= new Date(repFechaDesde).getTime());
        // Sumamos 86400000 (1 día en milisegundos) para incluir todo el día 'Hasta'
        if (repFechaHasta) coincideFecha = coincideFecha && (fechaUser <= new Date(repFechaHasta).getTime() + 86400000);
      }
      return coincideBusqueda && coincideEstado && coincideFecha;
    });

    const separador = ";"; 
    const cabeceras = [];
    
    if (colsExport.carnet) cabeceras.push("CARNET");
    if (colsExport.nombres) cabeceras.push("NOMBRES");
    if (colsExport.apellidos) cabeceras.push("APELLIDOS");
    if (colsExport.nickname) cabeceras.push("LOGIN");
    if (colsExport.cargo) cabeceras.push("CARGO");
    if (colsExport.departamento) cabeceras.push("DEPARTAMENTO");
    if (colsExport.sucursal) cabeceras.push("SUCURSAL");
    if (colsExport.rol) cabeceras.push("ROL");
    if (colsExport.estado) cabeceras.push("ESTADO");
    if (colsExport.fecha_creacion) cabeceras.push("FECHA CREACIÓN");
    
    const filasCSV = datosAExportar.map(u => {
      const nombreDepto = data.departamentos.find(d => d.id_departamento === u.id_departamento)?.nombre || 'N/A';
      const nombreRol = data.roles.find(r => r.id_rol === u.id_rol)?.nombre_rol || 'N/A';
      const nombreSucursal = data.sucursales.find(s => s.id_sucursal === u.id_sucursal)?.nombre || 'N/A';

      const fila = [];
      if (colsExport.carnet) fila.push(u.carnet_identidad);
      if (colsExport.nombres) fila.push(u.nombres.replace(/;/g, ''));
      if (colsExport.apellidos) fila.push(u.apellidos.replace(/;/g, ''));
      if (colsExport.nickname) fila.push(u.nickname);
      if (colsExport.cargo) fila.push((u.nombre_cargo || 'N/A').replace(/;/g, ''));
      if (colsExport.departamento) fila.push(nombreDepto.replace(/;/g, ''));
      if (colsExport.sucursal) fila.push(nombreSucursal.replace(/;/g, ''));
      if (colsExport.rol) fila.push(nombreRol.replace(/;/g, ''));
      if (colsExport.estado) fila.push(u.estado_cuenta);
      if (colsExport.fecha_creacion) fila.push(u.fecha_creacion ? new Date(u.fecha_creacion).toLocaleDateString('es-BO') : 'N/A');
      return fila.join(separador);
    });

    const contenidoCSV = "\uFEFF" + [cabeceras.join(separador), ...filasCSV].join('\n');
    const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    const fecha = new Date().toISOString().split('T')[0];
    link.setAttribute("href", url);
    link.setAttribute("download", `Reporte_Dinamico_IAM_${fecha}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsExportModalOpen(false);
  };

  const handleToggleCol = (col) => setColsExport(prev => ({ ...prev, [col]: !prev[col] }));

  if (!data) return null;

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <h1 style={styles.title}>Gestión de Cuentas de Usuario</h1>
        <div style={{ display: 'flex', gap: '15px' }}>
          <button 
            onClick={() => { setIsExportModalOpen(true); setRepErrorMsg(''); }} 
            style={{ ...styles.addBtn, backgroundColor: '#10b981' }} 
            onMouseOver={(e) => e.target.style.backgroundColor = '#059669'} 
            onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
          >
            <i className="fa-solid fa-file-export"></i> Reporte Combinado
          </button>
          <button style={styles.addBtn} onClick={abrirModalCrear}>
            <i className="fa-solid fa-plus"></i> Nuevo Usuario
          </button>
        </div>
      </div>

      <div style={styles.controlsArea}>
        <input type="text" placeholder="Buscar por nombre, CI o usuario..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={styles.searchInput} />
        <div style={styles.filterGroup}>
          <button style={styles.filterBtn(filtroEstado === 'TODOS')} onClick={() => setFiltroEstado('TODOS')}>Todos</button>
          <button style={styles.filterBtn(filtroEstado === 'ACTIVO')} onClick={() => setFiltroEstado('ACTIVO')}>Activos</button>
          <button style={styles.filterBtn(filtroEstado === 'INACTIVO')} onClick={() => setFiltroEstado('INACTIVO')}>Inactivos</button>
          <button style={styles.filterBtn(filtroEstado === 'BLOQUEADO')} onClick={() => setFiltroEstado('BLOQUEADO')}>Bloqueados</button>
        </div>
      </div>
      
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>CI</th>
            <th style={styles.th}>Nombre Completo</th>
            <th style={styles.th}>Puesto Corporativo</th>
            <th style={styles.th}>Registro</th> 
            <th style={styles.th}>Estado</th>
            <th style={styles.th}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuariosFiltrados.map((u, index) => {
            const esMismaCuenta = parseInt(u.id_usuario) === parseInt(usuarioLogueadoId);
            let btnActionIcon = 'fa-ban';
            let btnActionColor = esMismaCuenta ? '#cbd5e1' : '#ef4444'; 
            let btnActionTitle = esMismaCuenta ? 'No puedes suspender tu propia cuenta' : 'Suspender Acceso';
            
            if (u.estado_cuenta === 'INACTIVO') {
              btnActionIcon = 'fa-circle-check';
              btnActionColor = esMismaCuenta ? '#cbd5e1' : '#10b981'; 
              btnActionTitle = 'Reactivar Acceso';
            } else if (u.estado_cuenta === 'BLOQUEADO') {
              btnActionIcon = 'fa-unlock-keyhole';
              btnActionColor = esMismaCuenta ? '#cbd5e1' : '#f59e0b'; 
              btnActionTitle = 'Desbloquear Cuenta';
            }

            return (
              <tr key={u.id_usuario} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb' }}>
                <td style={styles.td}>{u.carnet_identidad}</td>
                <td style={{ ...styles.td, fontWeight: '500' }}>{u.nombres} {u.apellidos}</td>
                <td style={styles.td}>{u.nombre_cargo || 'No especificado'}</td>
                <td style={styles.td}>{u.fecha_creacion ? new Date(u.fecha_creacion).toLocaleDateString('es-BO') : 'N/A'}</td>
                <td style={styles.td}><span style={styles.statusBadge(u.estado_cuenta)}>{u.estado_cuenta}</span></td>
                <td style={styles.td}>
                  <div style={styles.actionsWrapper}>
                    <button type="button" onClick={() => setUsuarioViendo(u)} style={styles.iconBtn} title="Ver Perfil"><i className="fa-solid fa-address-card"></i></button>
                    <button type="button" onClick={() => abrirModalEditar(u)} style={styles.iconBtn} title="Editar Usuario"><i className="fa-solid fa-pen-to-square"></i></button>
                    
                    <button 
                      type="button" 
                      onClick={() => setUsuarioARestaurar(u)} 
                      style={{...styles.iconBtn, color: esMismaCuenta ? '#cbd5e1' : '#8b5cf6', cursor: esMismaCuenta ? 'not-allowed' : 'pointer'}} 
                      title={esMismaCuenta ? 'No puedes resetear tu propia cuenta' : 'Restaurar Acceso y Contraseña'}
                      disabled={esMismaCuenta}
                    >
                      <i className="fa-solid fa-key"></i>
                    </button>

                    <button 
                      type="button" 
                      onClick={() => alternarEstadoRapido(u.id_usuario)} 
                      style={{...styles.iconBtn, color: btnActionColor, cursor: esMismaCuenta ? 'not-allowed' : 'pointer'}} 
                      title={btnActionTitle}
                      disabled={esMismaCuenta}
                    >
                      <i className={`fa-solid ${btnActionIcon}`}></i>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {usuariosFiltrados.length === 0 && (
            <tr><td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: '#6b7280' }}>No se encontraron usuarios para mostrar.</td></tr>
          )}
        </tbody>
      </table>

      {/* MODAL 1: CONFIRMAR RESTAURACIÓN */}
      {usuarioARestaurar && !claveGenerada && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalSmall}>
            <i className="fa-solid fa-triangle-exclamation" style={styles.warningIcon}></i>
            <h2 style={{ margin: '0 0 10px 0', color: '#0f172a' }}>Atención Requerida</h2>
            <p style={{ color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>
              Estás a punto de restaurar el acceso para <strong>{usuarioARestaurar.nombres} {usuarioARestaurar.apellidos}</strong>.
              Esto levantará cualquier bloqueo de seguridad y reemplazará su contraseña actual.
            </p>
            <div style={{...styles.modalActions, justifyContent: 'center', marginTop: '20px'}}>
              <button onClick={() => setUsuarioARestaurar(null)} style={styles.cancelBtn}>Cancelar</button>
              <button 
                onClick={ejecutarRestauracion} 
                style={styles.dangerBtn}
                disabled={cargandoRestauracion}
              >
                {cargandoRestauracion ? 'Procesando...' : 'Sí, Restaurar Cuenta'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ÉXITO Y CLAVE TEMPORAL */}
      {claveGenerada && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalSmall}>
            <i className="fa-solid fa-circle-check" style={styles.successIcon}></i>
            <h2 style={{ margin: '0 0 10px 0', color: '#0f172a' }}>Acceso Restaurado</h2>
            <p style={{ color: '#475569', fontSize: '14px' }}>
              La cuenta de <strong>{usuarioARestaurar.nickname}</strong> ha sido reactivada. Entregue esta credencial al usuario:
            </p>
            
            <div style={styles.passwordBox}>
              {claveGenerada}
            </div>
            
            <p style={{ color: '#dc2626', fontSize: '12px', fontWeight: 'bold', marginBottom: '20px' }}>
              <i className="fa-solid fa-shield-halved"></i> Cópiela ahora. Por seguridad, no se volverá a mostrar.
            </p>

            <button onClick={copiarAlPortapapeles} style={styles.copyBtn}>
              <i className="fa-solid fa-copy"></i> Copiar al Portapapeles
            </button>
            <button onClick={cerrarModalRestauracion} style={{...styles.cancelBtn, width: '100%', marginTop: '10px'}}>
              Cerrar y Finalizar
            </button>
          </div>
        </div>
      )}

      {/* MOTOR DE REPORTES COMBINADOS (MODAL) */}
      {isExportModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContentReport}>
            <h2 style={{ margin: 0, color: '#111827', fontSize: '18px' }}>Motor de Reportes Dinámicos</h2>
            <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '10px' }}>Genere un reporte combinado según la normativa.</p>
            
            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-filter"></i> 1. Filtros del Reporte Combinado</h3>
              
              <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                <div style={styles.inputGroup}>
                  <label style={{fontSize: '12px', color: '#64748b'}}>Término específico (Nombre, CI, Login):</label>
                  <input 
                    type="text" 
                    value={repBusqueda} 
                    onChange={(e) => setRepBusqueda(e.target.value)} 
                    style={styles.input(false)} 
                    placeholder="Dejar en blanco para exportar todos..."
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={styles.inputGroup}>
                    <label style={{fontSize: '12px', color: '#64748b'}}>Registrados Desde:</label>
                    <input 
                      type="date" 
                      max={hoy} 
                      value={repFechaDesde} 
                      onChange={(e) => setRepFechaDesde(e.target.value)} 
                      style={styles.input(false)} 
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={{fontSize: '12px', color: '#64748b'}}>Hasta:</label>
                    <input 
                      type="date" 
                      min={repFechaDesde} /* ESTO EVITA ELEGIR FECHAS ANTERIORES AL "DESDE" */
                      max={hoy} 
                      value={repFechaHasta} 
                      onChange={(e) => setRepFechaHasta(e.target.value)} 
                      style={styles.input(false)} 
                    />
                  </div>
                </div>
                
                <div style={styles.inputGroup}>
                  <label style={{fontSize: '12px', color: '#64748b'}}>Filtrar por Estado de Cuenta:</label>
                  <select value={repEstado} onChange={(e) => setRepEstado(e.target.value)} style={styles.input(false)}>
                    <option value="TODOS">Todos los estados</option>
                    <option value="ACTIVO">Solo Cuentas Activas</option>
                    <option value="INACTIVO">Solo Cuentas Inactivas</option>
                    <option value="BLOQUEADO">Solo Cuentas Bloqueadas</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={styles.reportSection}>
              <h3 style={{fontSize: '13px', color: '#334155', marginTop: 0, marginBottom: '10px'}}><i className="fa-solid fa-table-columns"></i> 2. Columnas a Exportar (DLP)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.carnet} onChange={() => handleToggleCol('carnet')} /><span style={styles.checkboxLabel}>CI <span style={styles.checkboxWarning}>(Sensible)</span></span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.nickname} onChange={() => handleToggleCol('nickname')} /><span style={styles.checkboxLabel}>Login <span style={styles.checkboxWarning}>(Sensible)</span></span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.nombres} onChange={() => handleToggleCol('nombres')} /><span style={styles.checkboxLabel}>Nombres</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.apellidos} onChange={() => handleToggleCol('apellidos')} /><span style={styles.checkboxLabel}>Apellidos</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.cargo} onChange={() => handleToggleCol('cargo')} /><span style={styles.checkboxLabel}>Cargo</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.departamento} onChange={() => handleToggleCol('departamento')} /><span style={styles.checkboxLabel}>Departamento</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.sucursal} onChange={() => handleToggleCol('sucursal')} /><span style={styles.checkboxLabel}>Sucursal</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.rol} onChange={() => handleToggleCol('rol')} /><span style={styles.checkboxLabel}>Rol de Sistema</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.fecha_creacion} onChange={() => handleToggleCol('fecha_creacion')} /><span style={styles.checkboxLabel}>Fecha Registro</span></label>
                <label style={styles.checkboxRow}><input type="checkbox" checked={colsExport.estado} onChange={() => handleToggleCol('estado')} /><span style={styles.checkboxLabel}>Estado</span></label>
              </div>
            </div>

            {repErrorMsg && (
              <div style={{ marginTop: '15px', color: '#dc2626', fontSize: '13px', fontWeight: 'bold', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '4px', borderLeft: '4px solid #ef4444' }}>
                <i className="fa-solid fa-triangle-exclamation"></i> {repErrorMsg}
              </div>
            )}

            <div style={styles.modalActions}>
              <button type="button" onClick={() => {setIsExportModalOpen(false); setRepErrorMsg('');}} style={styles.cancelBtn}>Cancelar</button>
              <button type="button" onClick={procesarExportacion} style={{ ...styles.saveBtn, backgroundColor: '#10b981' }}>
                <i className="fa-solid fa-download"></i> Descargar Excel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CRUD USUARIOS */}
      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h2 style={{ margin: 0, color: '#111827', fontSize: '20px' }}>{isEditMode ? 'Editar Perfil de Usuario' : 'Registrar Nuevo Usuario'}</h2>
            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>{isEditMode ? 'Modifique los datos.' : 'Complete los campos requeridos.'}</p>
            
            <form onSubmit={guardarUsuario}>
              <div style={styles.formGrid}>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Nombres</label>
                  <input required name="nombres" value={formData.nombres} onChange={handleInputChange} style={styles.input(erroresCampos.nombres)} />
                  {erroresCampos.nombres && <span style={styles.errorText}>{erroresCampos.nombres}</span>}
                </div>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Apellidos</label>
                  <input required name="apellidos" value={formData.apellidos} onChange={handleInputChange} style={styles.input(erroresCampos.apellidos)} />
                  {erroresCampos.apellidos && <span style={styles.errorText}>{erroresCampos.apellidos}</span>}
                </div>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Documento de Identidad (CI)</label>
                  <div style={styles.inputWrapper}>
                    <input required name="ci_numero" placeholder="Ej: 1234567" value={formData.ci_numero} onChange={handleInputChange} style={{...styles.input(erroresCampos.ci_numero), flex: 2}} />
                    <select name="ci_extension" value={formData.ci_extension} onChange={handleInputChange} style={{...styles.input(false), flex: 1, backgroundColor: '#f8fafc'}}>
                      {EXTENSIONES_BOLIVIA.map(ext => <option key={ext} value={ext}>{ext}</option>)}
                    </select>
                  </div>
                  {erroresCampos.ci_numero && <span style={styles.errorText}>{erroresCampos.ci_numero}</span>}
                </div>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Usuario (Login)</label>
                  <input required name="nickname" value={formData.nickname} onChange={handleInputChange} style={styles.input(false)} />
                </div>
                
                {!isEditMode && (
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Contraseña Temporal</label>
                    <div style={styles.inputWrapper}>
                      <input required type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleInputChange} style={{...styles.input(false), flex: 1}} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} style={styles.actionBtn} title="Ver contraseña">
                        <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                      <button type="button" onClick={generarPassword} style={styles.actionBtnDark} title="Generar credencial segura"><i className="fa-solid fa-dice"></i></button>
                    </div>
                  </div>
                )}

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Rol de Sistema</label>
                  <select required name="id_rol" value={formData.id_rol} onChange={handleInputChange} style={styles.input(false)}>
                    <option value="">Seleccione...</option>
                    {data.roles.map(r => <option key={r.id_rol} value={r.id_rol}>{r.nombre_rol}</option>)}
                  </select>
                </div>
                
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Departamento (Área)</label>
                  {/* SE USA LA LISTA FILTRADA DE DEPARTAMENTOS ACTIVOS */}
                  <select required name="id_departamento" value={formData.id_departamento} onChange={handleInputChange} style={styles.input(false)}>
                    <option value="">Seleccione...</option>
                    {departamentosActivos.map(d => <option key={d.id_departamento} value={d.id_departamento}>{d.nombre}</option>)}
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Puesto (Cargo)</label>
                  <select required name="id_cargo" value={formData.id_cargo} onChange={handleInputChange} style={styles.input(false)} disabled={!formData.id_departamento}>
                    <option value="">Seleccione...</option>
                    {cargosDisponibles.map(c => <option key={c.id_cargo} value={c.id_cargo}>{c.nombre_cargo}</option>)}
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Sucursal Física</label>
                  {/* SE USA LA LISTA FILTRADA DE SUCURSALES ACTIVAS */}
                  <select required name="id_sucursal" value={formData.id_sucursal} onChange={handleInputChange} style={styles.input(false)}>
                    <option value="">Seleccione...</option>
                    {sucursalesActivas.map(s => <option key={s.id_sucursal} value={s.id_sucursal}>{s.nombre}</option>)}
                  </select>
                </div>

                {isEditMode && (
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Estado de la Cuenta</label>
                    <select name="estado_cuenta" value={formData.estado_cuenta} onChange={handleInputChange} style={styles.input(false)}>
                      <option value="ACTIVO">ACTIVO (Permitir Acceso)</option>
                      <option value="INACTIVO">INACTIVO (Suspender)</option>
                      <option value="BLOQUEADO">BLOQUEADO (Por Seguridad)</option>
                    </select>
                  </div>
                )}

              </div>

              {errorMsg && <div style={{ marginTop: '15px', color: '#dc2626', fontSize: '13px', fontWeight: 'bold', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '4px' }}>{errorMsg}</div>}

              <div style={styles.modalActions}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={styles.cancelBtn}>Cancelar</button>
                <button type="submit" style={styles.saveBtn}>{isEditMode ? 'Guardar Cambios' : 'Registrar Usuario'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PERFIL LECTURA */}
      {usuarioViendo && (
        <PerfilUsuarioModal 
          usuario={usuarioViendo} 
          catalogos={data}
          onClose={() => setUsuarioViendo(null)} 
        />
      )}
    </div>
  );
}