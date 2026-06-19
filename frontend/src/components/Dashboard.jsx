import React, { useState, useEffect } from 'react';
import axios from 'axios';

import Sidebar from './layout/Sidebar';
import Header from './layout/Header';
// Vistas
import InicioView from './views/InicioView'; 
import UsuariosView from './views/UsuariosView';
import RolesView from './views/RolesView';
import EstructuraView from './views/EstructuraView'; 
import PerfilUsuarioModal from './views/PerfilUsuarioModal';
import NacView from './views/NacView'; 
import HorariosView from './views/HorariosView';
import HoneytokensView from './views/HoneytokensView';
import BitacoraView from './views/BitacoraView'; 
import AsistenciaView from './views/AsistenciaView';

// MÓDULOS DE SEGURIDAD Y RESPUESTA
import BiometriaView from './views/BiometriaView';
import CasosSocView from './views/CasosSocView';

// MÓDULOS LEGALES
import GeneradorAsfiView from './views/GeneradorAsfiView';
import HistorialAsfiView from './views/HistorialAsfiView';

// MÓDULOS DEL CORE BANCARIO Y MEGA-FLUJO
import RegistroSociosView from './views/RegistroSociosView';
import SolicitudCreditoView from './views/SolicitudCreditoView';
import GarantiasView from './views/GarantiasView'; 
import ComiteRiesgosView from './views/ComiteRiesgosView';
import AprobacionGerencialView from './views/AprobacionGerencialView'; 

const styles = {
  layout: { display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  mainContainer: { flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f1f5f9', overflow: 'hidden' },
  contentArea: { flex: 1, overflowY: 'auto', position: 'relative' } 
};

export default function Dashboard({ usuarioLogueado, onLogout }) {
  const [datos, setDatos] = useState(null);
  const [vistaActual, setVistaActual] = useState('inicio'); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showPerfilAdmin, setShowPerfilAdmin] = useState(false);
  const [usuarioParaEditar, setUsuarioParaEditar] = useState(null);
  const [actualizando, setActualizando] = useState(false); 

  const cargarDatos = async () => {
    setActualizando(true);
    try {
      const respuesta = await axios.get('http://127.0.0.1:8000/api/datos/tablas');
      setDatos(respuesta.data);
    } catch (error) {
      console.error("Error al cargar la base de datos:", error);
    } finally {
      setTimeout(() => setActualizando(false), 600);
    }
  };

  useEffect(() => {
    const interceptor = axios.interceptors.request.use(config => {
      if (usuarioLogueado && usuarioLogueado.nickname) {
        config.headers['x-user'] = usuarioLogueado.nickname;
      }
      return config;
    });

    cargarDatos();

    return () => {
      axios.interceptors.request.eject(interceptor);
    };
  }, [usuarioLogueado]);

  const handleLogout = async () => {
    try {
      await axios.post('http://127.0.0.1:8000/auth/logout');
    } catch (error) {
      console.error("Error al registrar la salida", error);
    }
    onLogout();
  };

  if (!datos) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f1f5f9' }}><h2>Inicializando conexión segura...</h2></div>;

  const adminDataCompleta = datos.usuarios.find(u => u.nickname === usuarioLogueado.nickname);

  return (
    <div style={styles.layout}>
      <Sidebar 
        vistaActual={vistaActual} 
        setVistaActual={setVistaActual} 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
        userRole={adminDataCompleta ? adminDataCompleta.id_rol : 0} 
      />
      
      <div style={styles.mainContainer}>
        <Header nickname={usuarioLogueado.nickname} onLogout={handleLogout} onProfileClick={() => setShowPerfilAdmin(true)} />
        
        <div style={styles.contentArea}>
          {vistaActual === 'inicio' && <InicioView data={datos} />}
          {vistaActual === 'usuarios' && (
            <UsuariosView 
              data={datos} 
              recargarDatos={cargarDatos} 
              usuarioPreAEditar={usuarioParaEditar} 
              limpiarEdicionPrevia={() => setUsuarioParaEditar(null)} 
              usuarioLogueadoId={adminDataCompleta ? adminDataCompleta.id_usuario : null}
            />
          )}
          {vistaActual === 'roles' && <RolesView data={datos.roles} usuarios={datos.usuarios} />}
          {vistaActual === 'estructura' && <EstructuraView data={datos} recargarDatos={cargarDatos} />}
          {vistaActual === 'horarios' && <HorariosView data={datos} recargarDatos={cargarDatos} />}
          {vistaActual === 'honeytokens' && <HoneytokensView data={datos} />}
          {vistaActual === 'nac' && <NacView />}

          {vistaActual === 'casos_soc' && (
            <CasosSocView usuarioLogueadoId={adminDataCompleta ? adminDataCompleta.id_usuario : null} />
          )}

          {vistaActual === 'biometria' && (
            <BiometriaView data={datos} />
          )}
          
          {vistaActual === 'asistencia' && (
            <AsistenciaView data={datos} recargarDatos={cargarDatos} />
          )}

          {vistaActual === 'bitacora' && (
            <BitacoraView 
              data={datos} 
              recargarBitacora={cargarDatos} 
              actualizando={actualizando} 
            />
          )}

          {vistaActual === 'generador_asfi' && (
            <GeneradorAsfiView 
              setVistaActual={setVistaActual} 
              data={datos} 
            />
          )}
          
          {vistaActual === 'historial_asfi' && (
            <HistorialAsfiView 
              idRolUsuario={adminDataCompleta ? adminDataCompleta.id_rol : null}
            />
          )}

          {/* MÓDULOS DEL CORE BANCARIO */}
          {vistaActual === 'registro_socios' && (
            <RegistroSociosView 
              usuarioLogueadoId={adminDataCompleta ? adminDataCompleta.id_usuario : null}
            />
          )}

          {vistaActual === 'solicitud_credito' && (
            <SolicitudCreditoView 
              usuarioLogueadoId={adminDataCompleta ? adminDataCompleta.id_usuario : null}
            />
          )}

          {/* NUEVAS VISTAS DEL MEGA-FLUJO */}
          {vistaActual === 'garantias' && (
            <GarantiasView 
              data={datos} 
              recargarDatos={cargarDatos} 
              usuarioLogueadoId={adminDataCompleta ? adminDataCompleta.id_usuario : null}
            />
          )}

          {vistaActual === 'comite_riesgos' && (
            <ComiteRiesgosView 
              data={datos} 
              recargarDatos={cargarDatos} 
              usuarioLogueadoId={adminDataCompleta ? adminDataCompleta.id_usuario : null}
            />
          )}

          {vistaActual === 'aprobacion_boveda' && (
            <AprobacionGerencialView 
              usuarioLogueadoId={adminDataCompleta ? adminDataCompleta.id_usuario : null}
            />
          )}

        </div>
      </div>

      {showPerfilAdmin && adminDataCompleta && (
        <PerfilUsuarioModal 
          usuario={adminDataCompleta} 
          catalogos={datos} 
          onClose={() => setShowPerfilAdmin(false)} 
          onEdit={() => {
            setShowPerfilAdmin(false);
            setVistaActual('usuarios');
            setUsuarioParaEditar(adminDataCompleta);
          }}
        />
      )}
    </div>
  );
}