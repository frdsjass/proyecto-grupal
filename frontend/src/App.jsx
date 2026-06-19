import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ValidadorPublico from './components/views/ValidadorPublico'; // 

function App() {
  const [usuarioActivo, setUsuarioActivo] = useState(null);
  const [rutaActual, setRutaActual] = useState(window.location.pathname);

  // RESET CSS GLOBAL BÁSICO INLINE
  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.backgroundColor = "#f1f5f9"; // Slate 100 background
    document.body.style.height = "100vh";
    document.documentElement.style.height = "100vh";
  }, []);

  // ENRUTADOR NATIVO: Si alguien entra a localhost:5173/validar, mostramos el portal público
  if (rutaActual === '/validar') {
    return <ValidadorPublico />;
  }

  // SI NO, MOSTRAMOS EL SISTEMA PRIVADO
  return (
    <div style={{ height: '100vh' }}>
      {!usuarioActivo ? (
        <Login onLoginSuccess={(datosUsuario) => setUsuarioActivo(datosUsuario)} />
      ) : (
        <Dashboard usuarioLogueado={usuarioActivo} onLogout={() => setUsuarioActivo(null)} />
      )}
    </div>
  );
}

export default App;