import React, { useState } from 'react';

const styles = {
  container: { padding: '30px', maxWidth: '1100px', margin: '0 auto' },
  headerArea: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' },
  title: { fontSize: '24px', color: '#111827', margin: 0 },
  subtitle: { color: '#64748b', fontSize: '15px', marginTop: '5px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' },
  card: { backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' },
  cardHeader: (color) => ({ backgroundColor: color, padding: '20px', color: 'white', display: 'flex', alignItems: 'center', gap: '15px' }),
  iconBox: { backgroundColor: 'rgba(255,255,255,0.2)', width: '50px', height: '50px', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '24px' },
  roleName: { margin: 0, fontSize: '18px', fontWeight: 'bold' },
  roleId: { margin: 0, fontSize: '12px', opacity: 0.8, marginTop: '2px' },
  cardBody: { padding: '20px', flex: 1 },
  sectionTitle: { fontSize: '12px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '15px' },
  privilegeList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' },
  privilegeItem: { display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '14px', color: '#334155', lineHeight: '1.4' },
  checkIcon: { color: '#10b981', marginTop: '2px' },
  crossIcon: { color: '#ef4444', marginTop: '2px' },
  cardFooter: { padding: '15px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '10px' },
  btnMatriz: { flex: 1, padding: '10px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: 'background 0.2s', fontSize: '13px' },
  btnAudit: { flex: 1, padding: '10px', backgroundColor: '#1e293b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', transition: 'background 0.2s', fontSize: '13px' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(2px)' },
  modalContent: { backgroundColor: 'white', padding: '30px', borderRadius: '8px', width: '750px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  modalTitle: { margin: 0, fontSize: '20px', color: '#111827' },
  closeBtn: { background: 'transparent', border: 'none', fontSize: '20px', color: '#64748b', cursor: 'pointer' },
  alertBox: (isRisk) => ({ padding: '15px', borderRadius: '6px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center', backgroundColor: isRisk ? '#fef2f2' : '#f0fdf4', color: isRisk ? '#991b1b' : '#166534', border: `1px solid ${isRisk ? '#fecaca' : '#bbf7d0'}` }),
  tableContainer: { overflowY: 'auto', flex: 1, border: '1px solid #e2e8f0', borderRadius: '6px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { backgroundColor: '#f8fafc', padding: '12px 15px', textAlign: 'left', fontSize: '12px', color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0 },
  td: { padding: '12px 15px', fontSize: '14px', color: '#334155', borderBottom: '1px solid #e2e8f0' },
  tdCenter: { padding: '12px 15px', fontSize: '16px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' },
  statusBadge: (estado) => ({ padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', backgroundColor: estado === 'ACTIVO' ? '#d1fae5' : estado === 'BLOQUEADO' ? '#ffedd5' : '#fee2e2', color: estado === 'ACTIVO' ? '#065f46' : estado === 'BLOQUEADO' ? '#9a3412' : '#991b1b' })
};

export default function RolesView({ data, usuarios }) {
  const [rolActivo, setRolActivo] = useState(null);
  const [tipoModal, setTipoModal] = useState(null);

  if (!data) return null;

  const enriquecerRol = (rol) => {
    const nombre = rol.nombre_rol.toLowerCase();
    
    if (nombre.includes('general') || nombre.includes('maestro')) {
      return {
        color: '#1e293b', icon: 'fa-user-shield',
        desc: 'Acceso total y sin restricciones a todos los módulos del sistema y configuraciones críticas.',
        permisos: [
          { texto: 'Gestión completa de Usuarios y Roles', activo: true },
          { texto: 'Acceso a Logs y Auditoría', activo: true },
          { texto: 'Modificación de Estructura', activo: true }
        ],
        esCritico: true
      };
    } else if (nombre.includes('ti') || nombre.includes('red')) {
      return {
        color: '#2563eb', icon: 'fa-server',
        desc: 'Encargado de la infraestructura técnica, redes y disponibilidad de los servicios.',
        permisos: [
          { texto: 'Mantenimiento de Servidores y Redes', activo: true },
          { texto: 'Ejecución de Backups y Restauraciones', activo: true },
          { texto: 'Gestión completa de Usuarios', activo: false }
        ],
        esCritico: false
      };
    } else if (nombre.includes('secops') || nombre.includes('seguridad')) {
      return {
        color: '#7c3aed', icon: 'fa-shield-virus',
        desc: 'Monitoreo de amenazas, análisis de vulnerabilidades y auditoría de accesos.',
        permisos: [
          { texto: 'Bloqueo preventivo de cuentas sospechosas', activo: true },
          { texto: 'Acceso de solo lectura a Logs', activo: true },
          { texto: 'Creación/Eliminación de usuarios', activo: false }
        ],
        esCritico: false
      };
    } else {
      return {
        color: '#059669', icon: 'fa-id-badge',
        desc: 'Personal base de la cooperativa. Acceso limitado únicamente a sus herramientas de trabajo.',
        permisos: [
          { texto: 'Operaciones Bancarias Básicas', activo: true },
          { texto: 'Acceso a configuraciones del sistema', activo: false },
          { texto: 'Ver perfiles de otros empleados', activo: false }
        ],
        esCritico: false
      };
    }
  };

  const generarMatrizCRUD = (nombre_rol) => {
    const n = nombre_rol.toLowerCase();
    if (n.includes('general') || n.includes('maestro')) {
      return [
        { mod: 'Cuentas de Usuario', c: true, r: true, u: true, d: true },
        { mod: 'Departamentos (Áreas)', c: true, r: true, u: true, d: true },
        { mod: 'Sucursales Físicas', c: true, r: true, u: true, d: true },
        { mod: 'Roles (Control IAM)', c: false, r: true, u: false, d: false },
        { mod: 'Logs y Auditoría', c: false, r: true, u: false, d: false }
      ];
    } else if (n.includes('secops') || n.includes('seguridad')) {
      return [
        { mod: 'Cuentas de Usuario', c: false, r: true, u: true, d: false },
        { mod: 'Departamentos (Áreas)', c: false, r: true, u: false, d: false },
        { mod: 'Sucursales Físicas', c: false, r: true, u: false, d: false },
        { mod: 'Roles (Control IAM)', c: false, r: true, u: false, d: false },
        { mod: 'Logs y Auditoría', c: false, r: true, u: false, d: false }
      ];
    } else if (n.includes('ti') || n.includes('red')) {
      return [
        { mod: 'Cuentas de Usuario', c: false, r: false, u: false, d: false },
        { mod: 'Departamentos (Áreas)', c: true, r: true, u: true, d: false },
        { mod: 'Sucursales Físicas', c: true, r: true, u: true, d: false },
        { mod: 'Roles (Control IAM)', c: false, r: true, u: false, d: false },
        { mod: 'Logs y Auditoría', c: false, r: false, u: false, d: false }
      ];
    } else {
      return [
        { mod: 'Cuentas de Usuario', c: false, r: false, u: false, d: false },
        { mod: 'Departamentos (Áreas)', c: false, r: false, u: false, d: false },
        { mod: 'Sucursales Físicas', c: false, r: false, u: false, d: false },
        { mod: 'Roles (Control IAM)', c: false, r: false, u: false, d: false },
        { mod: 'Logs y Auditoría', c: false, r: false, u: false, d: false }
      ];
    }
  };

  const abrirModal = (rol, tipo) => {
    setRolActivo(rol);
    setTipoModal(tipo);
  };

  const cerrarModal = () => {
    setRolActivo(null);
    setTipoModal(null);
  };

  const usuariosAsignados = rolActivo && usuarios ? usuarios.filter(u => u.id_rol === rolActivo.id_rol) : [];
  const isRolCritico = rolActivo ? enriquecerRol(rolActivo).esCritico : false;
  const hayRiesgo = isRolCritico && usuariosAsignados.length > 2;

  const renderIconoMatriz = (tienePermiso) => {
    if (tienePermiso) return <i className="fa-solid fa-check" style={{ color: '#10b981' }}></i>;
    return <i className="fa-solid fa-minus" style={{ color: '#cbd5e1' }}></i>;
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <div>
          <h1 style={styles.title}>Matriz de Roles y Privilegios</h1>
          <p style={styles.subtitle}>Gestión de Identidades y Control de Acceso (IAM)</p>
        </div>
      </div>

      <div style={styles.grid}>
        {data.map(rol => {
          const uiInfo = enriquecerRol(rol);
          const cantidadUsuarios = usuarios ? usuarios.filter(u => u.id_rol === rol.id_rol).length : 0;

          return (
            <div key={rol.id_rol} style={styles.card}>
              <div style={styles.cardHeader(uiInfo.color)}>
                <div style={styles.iconBox}>
                  <i className={`fa-solid ${uiInfo.icon}`}></i>
                </div>
                <div>
                  <h3 style={styles.roleName}>{rol.nombre_rol}</h3>
                  <p style={styles.roleId}>Cuentas activas: {cantidadUsuarios}</p>
                </div>
              </div>
              
              <div style={styles.cardBody}>
                <p style={{ fontSize: '14px', color: '#475569', marginBottom: '20px', lineHeight: '1.5' }}>
                  {uiInfo.desc}
                </p>

                <div style={styles.sectionTitle}>Resumen Ejecutivo</div>
                <ul style={styles.privilegeList}>
                  {uiInfo.permisos.map((permiso, idx) => (
                    <li key={idx} style={styles.privilegeItem}>
                      {permiso.activo ? (
                        <i className="fa-solid fa-circle-check" style={styles.checkIcon}></i>
                      ) : (
                        <i className="fa-solid fa-circle-xmark" style={styles.crossIcon}></i>
                      )}
                      <span style={{ textDecoration: permiso.activo ? 'none' : 'line-through', opacity: permiso.activo ? 1 : 0.6 }}>
                        {permiso.texto}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div style={styles.cardFooter}>
                <button 
                  style={styles.btnMatriz} 
                  onClick={() => abrirModal(rol, 'matriz')}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#1d4ed8'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#2563eb'}
                >
                  <i className="fa-solid fa-list-check"></i> Matriz Técnica
                </button>
                <button 
                  style={styles.btnAudit} 
                  onClick={() => abrirModal(rol, 'auditoria')}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#334155'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#1e293b'}
                >
                  <i className="fa-solid fa-users-viewfinder"></i> Auditoría
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {rolActivo && tipoModal === 'auditoria' && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Auditoría de Accesos: {rolActivo.nombre_rol}</h2>
                <span style={{ fontSize: '14px', color: '#64748b' }}>Revisión en tiempo real de identidades asignadas a este nivel.</span>
              </div>
              <button style={styles.closeBtn} onClick={cerrarModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div style={styles.alertBox(hayRiesgo)}>
              <i className={`fa-solid ${hayRiesgo ? 'fa-triangle-exclamation' : 'fa-shield-halved'}`} style={{ fontSize: '24px' }}></i>
              <div>
                <strong style={{ display: 'block', fontSize: '14px' }}>
                  {hayRiesgo ? 'Riesgo Crítico Detectado' : 'Principio de Menor Privilegio: Cumplido'}
                </strong>
                <span style={{ fontSize: '13px' }}>
                  {hayRiesgo 
                    ? `Existen demasiados usuarios (${usuariosAsignados.length}) con privilegios absolutos. Se recomienda revocar accesos inmediatamente.` 
                    : `La asignación de cuentas (${usuariosAsignados.length}) está dentro de los parámetros de seguridad corporativa.`}
                </span>
              </div>
            </div>

            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Carnet</th>
                    <th style={styles.th}>Nombre Completo</th>
                    <th style={styles.th}>Usuario (Login)</th>
                    <th style={styles.th}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosAsignados.length > 0 ? (
                    usuariosAsignados.map(u => (
                      <tr key={u.id_usuario}>
                        <td style={styles.td}>{u.carnet_identidad}</td>
                        <td style={{ ...styles.td, fontWeight: 'bold' }}>{u.nombres} {u.apellidos}</td>
                        <td style={styles.td}>@{u.nickname}</td>
                        <td style={styles.td}><span style={styles.statusBadge(u.estado_cuenta)}>{u.estado_cuenta}</span></td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                        No hay registros de cuentas operando bajo este rol en la base de datos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {rolActivo && tipoModal === 'matriz' && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Matriz Técnica CRUD: {rolActivo.nombre_rol}</h2>
                <span style={{ fontSize: '14px', color: '#64748b' }}>Tabla de permisos efectivos sobre los módulos del sistema.</span>
              </div>
              <button style={styles.closeBtn} onClick={cerrarModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Módulo Administrativo</th>
                    <th style={{...styles.th, textAlign: 'center'}}>Crear (Insert)</th>
                    <th style={{...styles.th, textAlign: 'center'}}>Leer (Select)</th>
                    <th style={{...styles.th, textAlign: 'center'}}>Editar (Update)</th>
                    <th style={{...styles.th, textAlign: 'center'}}>Eliminar (Delete)</th>
                  </tr>
                </thead>
                <tbody>
                  {generarMatrizCRUD(rolActivo.nombre_rol).map((fila, idx) => (
                    <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#f8fafc' }}>
                      <td style={{ ...styles.td, fontWeight: 'bold' }}>{fila.mod}</td>
                      <td style={styles.tdCenter}>{renderIconoMatriz(fila.c)}</td>
                      <td style={styles.tdCenter}>{renderIconoMatriz(fila.r)}</td>
                      <td style={styles.tdCenter}>{renderIconoMatriz(fila.u)}</td>
                      <td style={styles.tdCenter}>{renderIconoMatriz(fila.d)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}