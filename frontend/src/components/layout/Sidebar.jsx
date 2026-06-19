import React from 'react';

export default function Sidebar({ vistaActual, setVistaActual, isOpen, toggleSidebar, userRole }) {
  
  const sidebarStyles = `
    .sidebar-menu-item {
      display: flex;
      align-items: center;
      cursor: pointer;
      font-size: 14px;
      text-decoration: none;
      transition: all 0.3s ease;
    }
    .sidebar-menu-item:hover {
      background-color: rgba(59, 130, 246, 0.1) !important;
      color: white !important;
      transform: translateX(6px);
      border-left-color: rgba(59, 130, 246, 0.5) !important;
    }
  `;

  const styles = {
    sidebar: { width: isOpen ? '260px' : '80px', backgroundColor: '#0f172a', color: '#f1f5f9', display: 'flex', flexDirection: 'column', height: '100%', transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)', overflowX: 'hidden', borderRight: '1px solid #1e293b' },
    brand: { padding: '20px', display: 'flex', alignItems: 'center', justifyContent: isOpen ? 'space-between' : 'center', borderBottom: '1px solid #1e293b', height: '35px' },
    brandWrapper: { display: isOpen ? 'flex' : 'none', alignItems: 'center', gap: '10px' },
    brandIcon: { color: '#3b82f6', fontSize: '20px' },
    brandText: { fontSize: '15px', fontWeight: 'bold', whiteSpace: 'nowrap', letterSpacing: '0.5px' },
    toggleBtn: { cursor: 'pointer', fontSize: '18px', color: '#64748b', transition: 'color 0.2s', padding: '5px' },
    menuArea: { padding: '20px 0', overflowY: 'auto', flex: 1 },
    sectionHeader: { fontSize: '11px', color: '#64748b', padding: isOpen ? '15px 25px 10px' : '15px 0 10px', textAlign: isOpen ? 'left' : 'center', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '1.2px' },
    menuItemBase: (active) => ({
      justifyContent: isOpen ? 'flex-start' : 'center', gap: isOpen ? '15px' : '0', padding: isOpen ? '12px 25px' : '15px 0', color: active ? 'white' : '#94a3b8',
      backgroundColor: active ? '#1e293b' : 'transparent', borderLeft: active ? '4px solid #3b82f6' : '4px solid transparent',
    }),
    icon: { width: '20px', textAlign: 'center', fontSize: '16px', color: 'inherit' },
    label: { display: isOpen ? 'block' : 'none', whiteSpace: 'nowrap', fontWeight: '500' }
  };

  const MenuItem = ({ id, label, iconClass }) => (
    <div className="sidebar-menu-item" onClick={() => setVistaActual(id)} style={styles.menuItemBase(vistaActual === id)}>
      <i className={iconClass} style={styles.icon}></i>
      <span style={styles.label}>{label}</span>
    </div>
  );

  return (
    <>
      <style>{sidebarStyles}</style>
      <div style={styles.sidebar}>
        
        <div style={styles.brand}>
          <div style={styles.brandWrapper}>
            <i className="fa-solid fa-shield-halved" style={styles.brandIcon}></i>
            <span style={styles.brandText}>Cooperativa San Pedro</span>
          </div>
          <i className="fa-solid fa-bars-staggered" style={styles.toggleBtn} onClick={toggleSidebar} onMouseOver={(e) => e.target.style.color = 'white'} onMouseOut={(e) => e.target.style.color = '#64748b'} title="Colapsar Menú"></i>
        </div>

        <div style={styles.menuArea}>
          
          <div style={styles.sectionHeader}>{isOpen ? 'PANEL DE CONTROL' : '    '}</div>
          <MenuItem id="inicio" label="Inicio y Resumen" iconClass="fa-solid fa-chart-pie" />

          {/* ==========================================
              ROL 13: ADMINISTRADOR GENERAL
          ========================================== */}
          {userRole === 13 && (
            <>
              <div style={styles.sectionHeader}>{isOpen ? 'GESTIÓN DE IDENTIDADES' : '    '}</div>
              <MenuItem id="usuarios" label="Gestión de Usuarios" iconClass="fa-solid fa-users-gear" />
              <MenuItem id="roles" label="Políticas y Roles" iconClass="fa-solid fa-key" />

              <div style={styles.sectionHeader}>{isOpen ? 'MESA DE DINERO Y CRÉDITOS' : '    '}</div>
              <MenuItem id="registro_socios" label="Registro de Clientes" iconClass="fa-solid fa-id-card" />
              <MenuItem id="solicitud_credito" label="Originación de Créditos" iconClass="fa-solid fa-hand-holding-dollar" />
              <MenuItem id="garantias" label="Avalúos y Garantías" iconClass="fa-solid fa-house-chimney" />
              <MenuItem id="comite_riesgos" label="Comité de Riesgos" iconClass="fa-solid fa-scale-balanced" />
              <MenuItem id="aprobacion_boveda" label="Autorización de Bóveda" iconClass="fa-solid fa-vault" />
              
              <div style={styles.sectionHeader}>{isOpen ? 'ADMINISTRACIÓN' : '    '}</div>
              <MenuItem id="estructura" label="Estructura Organizacional" iconClass="fa-solid fa-sitemap" />
              <MenuItem id="asistencia" label="Control de Asistencia" iconClass="fa-solid fa-fingerprint" />
              <MenuItem id="horarios" label="Gestión de Horarios" iconClass="fa-solid fa-clock" />

              <div style={styles.sectionHeader}>{isOpen ? 'PREVENCIÓN Y AUDITORÍA' : '    '}</div>
              <MenuItem id="casos_soc" label="Gestión de Incidentes" iconClass="fa-solid fa-clipboard-list" />
              <MenuItem id="biometria" label="Biometría Comportamental" iconClass="fa-solid fa-keyboard" />
              <MenuItem id="bitacora" label="Bitácora" iconClass="fa-solid fa-server" />
              <MenuItem id="honeytokens" label="Señuelos (Trampas)" iconClass="fa-solid fa-user-secret" />
              <MenuItem id="nac" label="Control de Red y Dispositivos" iconClass="fa-solid fa-network-wired" />

              <div style={styles.sectionHeader}>{isOpen ? 'CUMPLIMIENTO LEGAL' : '    '}</div>
              <MenuItem id="generador_asfi" label="Generar Reporte Regulatorio" iconClass="fa-solid fa-file-signature" />
              <MenuItem id="historial_asfi" label="Repositorio de Auditorías" iconClass="fa-solid fa-folder-open" />
            </>
          )}

          {/* ==========================================
              ROL 14: ADMINISTRADOR DE TI
          ========================================== */}
          {userRole === 14 && (
            <>
              <div style={styles.sectionHeader}>{isOpen ? 'GESTIÓN DE IDENTIDADES' : '    '}</div>
              <MenuItem id="usuarios" label="Gestión de Usuarios" iconClass="fa-solid fa-users-gear" />
              <MenuItem id="roles" label="Políticas y Roles" iconClass="fa-solid fa-key" />

              <div style={styles.sectionHeader}>{isOpen ? 'INFRAESTRUCTURA' : '    '}</div>
              <MenuItem id="estructura" label="Estructura Organizacional" iconClass="fa-solid fa-sitemap" />
              <MenuItem id="nac" label="Control de Red y Dispositivos" iconClass="fa-solid fa-network-wired" />
            </>
          )}

          {/* ==========================================
              ROL 15: ANALISTA DE SEGURIDAD
          ========================================== */}
          {userRole === 15 && (
            <>
              <div style={styles.sectionHeader}>{isOpen ? 'CIBERSEGURIDAD' : '    '}</div>
              <MenuItem id="casos_soc" label="Gestión de Incidentes" iconClass="fa-solid fa-clipboard-list" />
              <MenuItem id="biometria" label="Biometría Comportamental" iconClass="fa-solid fa-keyboard" />
              <MenuItem id="bitacora" label="Bitácora Forense" iconClass="fa-solid fa-server" />
              <MenuItem id="honeytokens" label="Señuelos (Trampas)" iconClass="fa-solid fa-user-secret" />
              <MenuItem id="nac" label="Control de Red y Dispositivos" iconClass="fa-solid fa-network-wired" />

              <div style={styles.sectionHeader}>{isOpen ? 'CUMPLIMIENTO LEGAL' : '    '}</div>
              <MenuItem id="generador_asfi" label="Generar Reporte Regulatorio" iconClass="fa-solid fa-file-signature" />
              <MenuItem id="historial_asfi" label="Repositorio de Auditorías" iconClass="fa-solid fa-folder-open" />
            </>
          )}

          {/* ==========================================
              ROL 16: PERSONAL OPERATIVO
          ========================================== */}
          {userRole === 16 && (
            <>
              <div style={styles.sectionHeader}>{isOpen ? 'OPERACIONES' : '    '}</div>
              <MenuItem id="registro_socios" label="Registro de Clientes" iconClass="fa-solid fa-id-card" />
              <MenuItem id="solicitud_credito" label="Originación de Créditos" iconClass="fa-solid fa-hand-holding-dollar" />
              <MenuItem id="garantias" label="Avalúos y Garantías" iconClass="fa-solid fa-house-chimney" />
              <MenuItem id="estructura" label="Estructura Organizacional" iconClass="fa-solid fa-sitemap" />
              <MenuItem id="asistencia" label="Control de Asistencia" iconClass="fa-solid fa-fingerprint" />
              <MenuItem id="horarios" label="Horarios" iconClass="fa-solid fa-clock" />
            </>
          )}

        </div>
      </div>
    </>
  );
}