import React, { useEffect, useState } from 'react';

const styles = {
  container: { padding: '30px', maxWidth: '1400px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  
  // Banner superior dinámico
  welcomeBanner: (bgGradient) => ({
    background: bgGradient,
    padding: '35px 40px',
    borderRadius: '12px',
    color: 'white',
    marginBottom: '30px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    position: 'relative',
    overflow: 'hidden'
  }),
  bannerTitle: { fontSize: '28px', margin: '0 0 10px 0', fontWeight: '900', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: '12px' },
  bannerSubtitle: { fontSize: '15px', margin: 0, opacity: 0.9 },
  
  gridCards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' },
  kpiCard: { backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '20px', transition: 'transform 0.2s' },
  kpiIcon: (color, bg) => ({ backgroundColor: bg, color: color, width: '55px', height: '55px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '24px' }),
  kpiContent: { flex: 1 },
  kpiTitle: { fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '5px' },
  kpiValue: { fontSize: '28px', fontWeight: '900', color: '#0f172a', margin: 0, lineHeight: '1' },
  
  gridSections: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' },
  sectionCard: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' },
  sectionTitle: { fontSize: '18px', color: '#1e293b', fontWeight: '800', borderBottom: '2px solid #f1f5f9', paddingBottom: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' },
  
  list: { listStyle: 'none', padding: 0, margin: 0 },
  listItem: { padding: '15px 0', borderBottom: '1px solid #f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' },
  badge: (type) => ({ backgroundColor: type === 'CRÍTICO' || type === 'BLOQUEADO' ? '#fee2e2' : (type === 'ACTIVO' ? '#dcfce7' : '#f1f5f9'), color: type === 'CRÍTICO' || type === 'BLOQUEADO' ? '#dc2626' : (type === 'ACTIVO' ? '#15803d' : '#475569'), padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', border: `1px solid ${type === 'CRÍTICO' || type === 'BLOQUEADO' ? '#fecaca' : (type === 'ACTIVO' ? '#bbf7d0' : '#e2e8f0')}` }),

  // Barras de progreso visuales para el Admin
  progressContainer: { width: '100%', backgroundColor: '#f1f5f9', borderRadius: '8px', height: '10px', overflow: 'hidden', marginTop: '8px', marginBottom: '15px' },
  progressBar: (color, width) => ({ height: '100%', backgroundColor: color, width: `${width}%`, borderRadius: '8px', transition: 'width 1s ease-in-out' }),
  progressLabel: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', color: '#475569' }
};

export default function InicioView({ data }) {
  const [userRole, setUserRole] = useState(0);
  const [nickname, setNickname] = useState('');

  useEffect(() => {
    const rolGuardado = localStorage.getItem('id_rol');
    const nickGuardado = localStorage.getItem('nickname');
    if (rolGuardado) setUserRole(parseInt(rolGuardado));
    if (nickGuardado) setNickname(nickGuardado);
  }, []);

  // --- CÁLCULOS GLOBALES (CERO HUMO, 100% REALES) ---
  const usuariosTotales = data?.usuarios?.length || 0;
  const usuariosActivos = data?.usuarios?.filter(u => u.estado_cuenta === 'ACTIVO').length || 0;
  const usuariosBloqueados = data?.usuarios?.filter(u => u.estado_cuenta === 'BLOQUEADO').length || 0;
  const usuariosInactivos = data?.usuarios?.filter(u => u.estado_cuenta === 'INACTIVO').length || 0;
  
  const rolesTotales = data?.roles?.length || 0;
  
  // Obtenemos el nombre EXACTO del rol que inició sesión
  const nombreDelRol = data?.roles?.find(r => r.id_rol === userRole)?.nombre_rol || 'Personal Administrativo';

  const bitacoraGlobal = data?.bitacora || data?.bitacora_auditoria || [];
  
  // Incidentes críticos (Riesgos, intentos fallidos, bloqueos)
  const incidentesCriticos = bitacoraGlobal.filter(b => b.accion === 'ANOMALIA_DETECTADA' || b.accion === 'LOGIN_RECHAZADO' || b.accion === 'BLOQUEO_PREVENTIVO');
  const ultimosIncidentes = [...incidentesCriticos].sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora)).slice(0, 5);
  
  // Accesos recientes (Para auditoría)
  const ultimosAccesos = [...bitacoraGlobal].filter(b => b.accion === 'LOGIN_EXITOSO').sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora)).slice(0, 5);

  // Fecha actual formateada
  const fechaHoy = new Date().toLocaleDateString('es-BO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });


  // ==========================================
  // ROL 13: ADMINISTRADOR GENERAL
  // ==========================================
  if (userRole === 13) {
    return (
      <div style={styles.container}>
        <div style={styles.welcomeBanner('linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)')}>
          <h1 style={styles.bannerTitle}>Panel de {nombreDelRol}</h1>
          <p style={styles.bannerSubtitle}>Bienvenido/a, <strong>@{nickname}</strong>. Resumen global del sistema actualizado al {fechaHoy}.</p>
        </div>

        <div style={styles.gridCards}>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#2563eb', '#eff6ff')}><i className="fa-solid fa-users"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Personal Registrado</div>
              <div style={styles.kpiValue}>{usuariosTotales}</div>
            </div>
          </div>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#059669', '#dcfce7')}><i className="fa-solid fa-shield-check"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Cuentas Activas</div>
              <div style={styles.kpiValue}>{usuariosActivos}</div>
            </div>
          </div>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#8b5cf6', '#f3e8ff')}><i className="fa-solid fa-key"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Políticas y Roles</div>
              <div style={styles.kpiValue}>{rolesTotales}</div>
            </div>
          </div>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#dc2626', '#fef2f2')}><i className="fa-solid fa-triangle-exclamation"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Alertas Críticas</div>
              <div style={styles.kpiValue}>{incidentesCriticos.length}</div>
            </div>
          </div>
        </div>

        <div style={styles.gridSections}>
          {/* SECCIÓN 1: Distribución Visual de Cuentas */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}><i className="fa-solid fa-chart-pie" style={{color: '#2563eb'}}></i> Estado de Cuentas (IAM)</div>
            
            <div style={{marginTop: '25px'}}>
              <div style={styles.progressLabel}><span>Cuentas Activas</span> <span>{usuariosActivos} ({Math.round((usuariosActivos/usuariosTotales)*100 || 0)}%)</span></div>
              <div style={styles.progressContainer}><div style={styles.progressBar('#10b981', (usuariosActivos/usuariosTotales)*100)}></div></div>

              <div style={styles.progressLabel}><span>Cuentas Bloqueadas (Seguridad)</span> <span style={{color: '#dc2626'}}>{usuariosBloqueados} ({Math.round((usuariosBloqueados/usuariosTotales)*100 || 0)}%)</span></div>
              <div style={styles.progressContainer}><div style={styles.progressBar('#ef4444', (usuariosBloqueados/usuariosTotales)*100)}></div></div>

              <div style={styles.progressLabel}><span>Cuentas Inactivas</span> <span>{usuariosInactivos} ({Math.round((usuariosInactivos/usuariosTotales)*100 || 0)}%)</span></div>
              <div style={styles.progressContainer}><div style={styles.progressBar('#94a3b8', (usuariosInactivos/usuariosTotales)*100)}></div></div>
            </div>
          </div>

          {/* SECCIÓN 2: Registro de Actividad Global */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}><i className="fa-solid fa-clock-rotate-left" style={{color: '#8b5cf6'}}></i> Últimos Accesos a la Red</div>
            <ul style={styles.list}>
              {ultimosAccesos.length > 0 ? ultimosAccesos.map((log, i) => (
                <li key={i} style={styles.listItem}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <div style={{width: '35px', height: '35px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#64748b'}}>
                      <i className="fa-solid fa-user"></i>
                    </div>
                    <div>
                      <div style={{fontWeight: 'bold', color: '#0f172a'}}>@{log.usuario_nickname}</div>
                      <div style={{fontSize: '12px', color: '#64748b'}}>Verificación de identidad exitosa</div>
                    </div>
                  </div>
                  <div style={{textAlign: 'right'}}>
                    <div style={{fontSize: '12px', fontWeight: 'bold', color: '#334155'}}>{new Date(log.fecha_hora).toLocaleDateString('es-BO')}</div>
                    <div style={{fontSize: '11px', color: '#94a3b8'}}>{new Date(log.fecha_hora).toLocaleTimeString('es-BO')}</div>
                  </div>
                </li>
              )) : (
                <li style={{padding: '20px', textAlign: 'center', color: '#64748b'}}>No hay registros de acceso recientes.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // ROL 14: ADMINISTRADOR DE TI
  // ==========================================
  if (userRole === 14) {
    return (
      <div style={styles.container}>
        <div style={styles.welcomeBanner('linear-gradient(135deg, #1e293b 0%, #4c1d95 100%)')}>
          <h1 style={styles.bannerTitle}><i className="fa-solid fa-server" style={{color: '#a78bfa'}}></i> Panel de {nombreDelRol}</h1>
          <p style={styles.bannerSubtitle}>Monitorización de Infraestructura, Identidades y Accesos.</p>
        </div>

        <div style={styles.gridCards}>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#8b5cf6', '#f3e8ff')}><i className="fa-solid fa-network-wired"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Estado de Red NAC</div>
              <div style={styles.kpiValue} style={{...styles.kpiValue, fontSize: '22px', color: '#10b981'}}>Operativo</div>
            </div>
          </div>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#0ea5e9', '#e0f2fe')}><i className="fa-solid fa-users-gear"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Cuentas Gestionadas</div>
              <div style={styles.kpiValue}>{usuariosTotales}</div>
            </div>
          </div>
        </div>

        <div style={styles.gridSections}>
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}><i className="fa-solid fa-user-lock" style={{color: '#ef4444'}}></i> Cuentas Bloqueadas Recientemente</div>
            <ul style={styles.list}>
              {data?.usuarios?.filter(u => u.estado_cuenta === 'BLOQUEADO').length > 0 ? 
                data.usuarios.filter(u => u.estado_cuenta === 'BLOQUEADO').map((u, i) => (
                  <li key={i} style={styles.listItem}>
                    <span style={{fontWeight: 'bold', color: '#0f172a'}}>@{u.nickname}</span>
                    <span style={styles.badge('BLOQUEADO')}>REQUIERE REVISIÓN</span>
                  </li>
                ))
              : <li style={{padding: '20px', textAlign: 'center', color: '#64748b'}}>No hay cuentas bloqueadas en la infraestructura.</li>}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // ROL 15: ANALISTA SECOPS
  // ==========================================
  if (userRole === 15) {
    return (
      <div style={styles.container}>
        <div style={styles.welcomeBanner('linear-gradient(135deg, #450a0a 0%, #991b1b 100%)')}>
          <h1 style={styles.bannerTitle}><i className="fa-solid fa-radar" style={{color: '#fca5a5'}}></i> Panel de {nombreDelRol}</h1>
          <p style={styles.bannerSubtitle}>Centro de Operaciones de Seguridad (SOC) - Monitoreo Activo de Amenazas.</p>
        </div>

        <div style={styles.gridCards}>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#dc2626', '#fef2f2')}><i className="fa-solid fa-bug"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Incidentes Críticos</div>
              <div style={styles.kpiValue}>{incidentesCriticos.length}</div>
            </div>
          </div>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#f59e0b', '#fffbeb')}><i className="fa-solid fa-user-secret"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Trampas (Honeytokens)</div>
              <div style={styles.kpiValue}>Activas</div>
            </div>
          </div>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#10b981', '#dcfce7')}><i className="fa-solid fa-file-signature"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Auditorías ASFI</div>
              <div style={styles.kpiValue} style={{...styles.kpiValue, fontSize: '20px', color: '#10b981'}}>En Cumplimiento</div>
            </div>
          </div>
        </div>

        <div style={styles.gridSections}>
          <div style={styles.sectionCard} style={{gridColumn: '1 / -1'}}>
            <div style={styles.sectionTitle}><i className="fa-solid fa-triangle-exclamation" style={{color: '#dc2626'}}></i> Registro de Anomalías Forenses</div>
            <table style={{width: '100%', borderCollapse: 'collapse', marginTop: '10px'}}>
              <thead>
                <tr>
                  <th style={{padding: '12px', textAlign: 'left', fontSize: '12px', color: '#64748b', borderBottom: '2px solid #e2e8f0'}}>FECHA Y HORA</th>
                  <th style={{padding: '12px', textAlign: 'left', fontSize: '12px', color: '#64748b', borderBottom: '2px solid #e2e8f0'}}>ORIGEN</th>
                  <th style={{padding: '12px', textAlign: 'left', fontSize: '12px', color: '#64748b', borderBottom: '2px solid #e2e8f0'}}>CLASIFICACIÓN / DETALLE</th>
                </tr>
              </thead>
              <tbody>
                {ultimosIncidentes.length > 0 ? ultimosIncidentes.map((log, i) => (
                  <tr key={i} style={{borderBottom: '1px solid #f1f5f9'}}>
                    <td style={{padding: '15px 12px', fontSize: '13px', color: '#334155'}}>{new Date(log.fecha_hora).toLocaleString('es-BO')}</td>
                    <td style={{padding: '15px 12px', fontWeight: 'bold', fontSize: '13px', color: '#0f172a'}}>@{log.usuario_nickname}</td>
                    <td style={{padding: '15px 12px', fontSize: '13px'}}>
                      <span style={styles.badge('CRÍTICO')} style={{...styles.badge('CRÍTICO'), marginRight: '10px'}}>{log.accion}</span>
                      <span style={{color: '#64748b'}}>{log.detalle}</span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="3" style={{padding: '30px', textAlign: 'center', color: '#64748b'}}>No se han detectado intrusiones ni anomalías biométricas recientes.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // ROL 16: PERSONAL OPERATIVO
  // ==========================================
  if (userRole === 16) {
    
    // Filtramos solo los logs de este usuario específico
    const misAccesos = bitacoraGlobal.filter(b => b.usuario_nickname === nickname).sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora)).slice(0, 4);

    return (
      <div style={styles.container}>
        <div style={styles.welcomeBanner('linear-gradient(135deg, #064e3b 0%, #059669 100%)')}>
          <h1 style={styles.bannerTitle}><i className="fa-solid fa-briefcase" style={{color: '#6ee7b7'}}></i> Panel de {nombreDelRol}</h1>
          <p style={styles.bannerSubtitle}>Bienvenido/a, <strong>@{nickname}</strong>. Portal de acceso a herramientas operativas.</p>
        </div>

        <div style={styles.gridCards}>
          <div style={styles.kpiCard}>
            <div style={styles.kpiIcon('#10b981', '#dcfce7')}><i className="fa-solid fa-circle-check"></i></div>
            <div style={styles.kpiContent}>
              <div style={styles.kpiTitle}>Estado de Identidad</div>
              <div style={styles.kpiValue} style={{...styles.kpiValue, fontSize: '22px', color: '#10b981'}}>Cuenta Verificada</div>
            </div>
          </div>
        </div>

        <div style={styles.gridSections}>
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}><i className="fa-solid fa-clipboard-user" style={{color: '#059669'}}></i> Mis Últimos Registros en Sistema</div>
            <ul style={styles.list}>
              {misAccesos.length > 0 ? misAccesos.map((log, i) => (
                <li key={i} style={styles.listItem}>
                  <div style={{fontWeight: '500', color: '#334155'}}>{log.accion.replace(/_/g, ' ')}</div>
                  <div style={{fontSize: '12px', color: '#64748b'}}>{new Date(log.fecha_hora).toLocaleString('es-BO')}</div>
                </li>
              )) : (
                <li style={{padding: '15px 0', color: '#64748b'}}>No hay registros recientes.</li>
              )}
            </ul>
          </div>
          
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}><i className="fa-solid fa-bullhorn" style={{color: '#f59e0b'}}></i> Comunicados Oficiales</div>
            <div style={{padding: '20px', backgroundColor: '#fffbeb', borderLeft: '4px solid #f59e0b', borderRadius: '4px', color: '#92400e', fontSize: '14px', lineHeight: '1.6'}}>
              <strong>Directriz de Seguridad (Depto. TI):</strong><br/>
              Le recordamos que toda su actividad, incluyendo tiempos de acceso y cadencia de teclado, está protegida y monitoreada por el sistema biométrico de la cooperativa. Nunca comparta sus credenciales con terceros.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback de carga
  return <div style={{padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '18px'}}><i className="fa-solid fa-circle-notch fa-spin"></i> Preparando panel seguro...</div>;
}