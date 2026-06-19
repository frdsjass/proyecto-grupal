import React, { useState } from 'react';

const styles = {
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000, backdropFilter: 'blur(2px)' },
  card: { backgroundColor: 'white', borderRadius: '10px', width: '600px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' },
  header: { backgroundColor: '#1e293b', padding: '30px', color: 'white', display: 'flex', alignItems: 'center', gap: '20px', position: 'relative' },
  avatarPlaceholder: { width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#3b82f6', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '30px', color: 'white', fontWeight: 'bold', border: '4px solid white' },
  nameArea: { flex: 1 },
  fullName: { margin: 0, fontSize: '22px', fontWeight: 'bold' },
  nickname: { margin: '5px 0 0 0', color: '#94a3b8', fontSize: '14px' },
  closeBtnHeader: { position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px', transition: 'color 0.2s' },
  body: { padding: '30px' },
  sectionTitle: { fontSize: '12px', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', letterSpacing: '1px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px', marginBottom: '15px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' },
  infoGroup: { display: 'flex', flexDirection: 'column', gap: '4px' },
  label: { fontSize: '12px', color: '#64748b' },
  valueContainer: { display: 'flex', alignItems: 'center', gap: '10px' },
  value: { fontSize: '15px', color: '#111827', fontWeight: '500' },
  eyeBtn: { background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '14px', padding: '2px 5px' },
  statusBadge: (estado) => {
    if (estado === 'ACTIVO') return { display: 'inline-block', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#d1fae5', color: '#065f46', marginTop: '5px' };
    if (estado === 'BLOQUEADO') return { display: 'inline-block', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#ffedd5', color: '#9a3412', marginTop: '5px' };
    return { display: 'inline-block', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: '#fee2e2', color: '#991b1b', marginTop: '5px' };
  },
  footer: { padding: '15px 30px', backgroundColor: '#f8fafc', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end', gap: '10px' },
  closeBtn: { padding: '10px 20px', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', transition: 'background 0.2s' },
  editBtn: { padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }
};

export default function PerfilUsuarioModal({ usuario, catalogos, onClose, onEdit }) {
  const [mostrarSensible, setMostrarSensible] = useState(false);

  if (!usuario || !catalogos) return null;

  const iniciales = `${usuario.nombres.charAt(0)}${usuario.apellidos.charAt(0)}`.toUpperCase();
  const nombreRol = catalogos.roles?.find(r => r.id_rol === usuario.id_rol)?.nombre_rol || `ID: ${usuario.id_rol}`;
  const nombreDepto = catalogos.departamentos?.find(d => d.id_departamento === usuario.id_departamento)?.nombre || `ID: ${usuario.id_departamento}`;
  const nombreSucursal = catalogos.sucursales?.find(s => s.id_sucursal === usuario.id_sucursal)?.nombre || `ID: ${usuario.id_sucursal}`;

  const partesCI = usuario.carnet_identidad.split(' ');
  const ciOculto = mostrarSensible ? usuario.carnet_identidad : `••••••• ${partesCI[1] || ''}`;

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <div style={styles.header}>
          <button style={styles.closeBtnHeader} onClick={onClose}><i className="fa-solid fa-xmark"></i></button>
          <div style={styles.avatarPlaceholder}>{iniciales}</div>
          <div style={styles.nameArea}>
            <h2 style={styles.fullName}>{usuario.nombres} {usuario.apellidos}</h2>
            <p style={styles.nickname}>@{usuario.nickname || 'sin_usuario'}</p>
          </div>
        </div>

        <div style={styles.body}>
          <div style={styles.sectionTitle}>Información Personal y de Acceso</div>
          <div style={styles.grid}>
            <div style={styles.infoGroup}>
              <span style={styles.label}>Carnet de Identidad</span>
              <div style={styles.valueContainer}>
                <span style={{ ...styles.value, fontFamily: 'monospace', letterSpacing: '1px' }}>{ciOculto}</span>
                <button style={styles.eyeBtn} onClick={() => setMostrarSensible(!mostrarSensible)}>
                  <i className={`fa-solid ${mostrarSensible ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>
            <div style={styles.infoGroup}>
              <span style={styles.label}>Estado del Acceso</span>
              <span style={styles.statusBadge(usuario.estado_cuenta)}>{usuario.estado_cuenta}</span>
            </div>
          </div>

          <div style={styles.sectionTitle}>Estructura Corporativa</div>
          <div style={styles.grid}>
            <div style={styles.infoGroup}>
              <span style={styles.label}>Puesto (Cargo)</span>
              <span style={styles.value}>{usuario.nombre_cargo || 'No especificado'}</span>
            </div>
            <div style={styles.infoGroup}>
              <span style={styles.label}>Nivel de Privilegios (Rol)</span>
              <span style={styles.value}><i className="fa-solid fa-shield-halved" style={{ color: '#2563eb', marginRight: '6px' }}></i>{nombreRol}</span>
            </div>
            <div style={styles.infoGroup}>
              <span style={styles.label}>Sucursal Física</span>
              <span style={styles.value}><i className="fa-solid fa-location-dot" style={{ color: '#64748b', marginRight: '6px' }}></i>{nombreSucursal}</span>
            </div>
            <div style={styles.infoGroup}>
              <span style={styles.label}>Departamento Operativo</span>
              <span style={styles.value}>{nombreDepto}</span>
            </div>
          </div>
        </div>

        <div style={styles.footer}>
          <button onClick={onClose} style={styles.closeBtn}>Cerrar Perfil</button>
          {onEdit && (
            <button onClick={onEdit} style={styles.editBtn}>
              <i className="fa-solid fa-pen"></i> Editar Mis Datos
            </button>
          )}
        </div>
      </div>
    </div>
  );
}