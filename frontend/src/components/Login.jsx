import React, { useState } from 'react';
import axios from 'axios';
import { useKeystrokeTracker } from './useKeystrokeTracker';
const styles = {
  wrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: '"Segoe UI", Roboto, sans-serif', backgroundColor: '#0f172a' },
  card: { backgroundColor: '#ffffff', padding: '50px', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', textAlign: 'center', width: '380px' },
  logo: { color: '#1e293b', fontSize: '24px', fontWeight: '800', marginBottom: '5px' },
  subTitle: { color: '#64748b', fontSize: '13px', marginBottom: '30px' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  inputGroup: { display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0 12px', backgroundColor: '#f8fafc' },
  inputIcon: { color: '#64748b', fontSize: '15px' },
  input: { flex: 1, padding: '12px', border: 'none', outline: 'none', fontSize: '15px', backgroundColor: 'transparent', color: '#0f172a' },
  codeInput: { flex: 1, padding: '15px', border: 'none', outline: 'none', fontSize: '22px', textAlign: 'center', letterSpacing: '8px', fontWeight: 'bold', backgroundColor: 'transparent', color: '#0f172a' },
  button: { padding: '14px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', transition: 'background 0.2s', marginTop: '10px' },
  error: { marginTop: '20px', fontWeight: '600', color: '#ef4444', fontSize: '13px', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', padding: '12px', borderRadius: '6px' },
  qrContainer: { backgroundColor: '#f1f5f9', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px dashed #cbd5e1' },
  qrImage: { width: '160px', height: '160px', margin: '0 auto', display: 'block', borderRadius: '5px' },
  qrText: { fontSize: '12px', color: '#475569', marginTop: '10px', fontWeight: '500' }
};

export default function Login({ onLoginSuccess }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [codigo2fa, setCodigo2fa] = useState('');
  
  const [step, setStep] = useState(1); 
  const [qrBase64, setQrBase64] = useState(null);
  const [mensaje, setMensaje] = useState('');

  // --- INICIALIZAMOS EL ESPÍA ---
  const { onKeyDown, onKeyUp, getMetrics, resetTracker } = useKeystrokeTracker();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMensaje('');
    
    try {
      const payload = { usuario, password };
      
      // SOLO en el Paso 1 capturamos y enviamos la huella
      if (step === 1) {
        payload.biometria = getMetrics();
      } else {
        // En el Paso 2 mandamos el código 2FA
        payload.codigo_2fa = codigo2fa;
      }

      console.log("Payload enviado:", payload);

      const response = await axios.post('http://127.0.0.1:8000/auth/login', payload);

      if (response.data.requiere_2fa) {
        setStep(2);
        resetTracker(); // <-- Limpiamos el tracker al pasar al paso 2
        if (response.data.es_nuevo) setQrBase64(response.data.qr_code);
      } else {
        localStorage.setItem('id_rol', response.data.id_rol);
        localStorage.setItem('nickname', response.data.nickname);
        localStorage.setItem('id_usuario', response.data.id_usuario);
        
        resetTracker(); // Limpiamos la memoria del espía tras el éxito total
        onLoginSuccess(response.data);
      }
    } catch (error) {
      const serverDetail = error.response?.data?.detail || "";
      
      if (step === 2) {
        setMensaje('❌ Código de verificación incorrecto.');
        setCodigo2fa('');
      } else {
        if (serverDetail.includes("bloqueado")) {
          setMensaje("❌ Demasiados intentos, su cuenta fue suspendida temporalmente.");
        } else if (serverDetail.includes("inactivo")) {
          setMensaje("❌ Su cuenta se encuentra inactiva. Contacte a la administración.");
        } else {
          setMensaje("❌ Usuario o contraseña incorrectos.");
        }
        resetTracker(); // Limpiamos al espía si el login fracasó por credenciales
      }
    }
  };

  const cancelar2FA = () => {
    setStep(1);
    setCodigo2fa('');
    setQrBase64(null);
    setMensaje('');
    resetTracker();
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.logo}><i className="fa-solid fa-shield-halved" style={{color: '#2563eb'}}></i> Cooperativa San Pedro</div>
        <div style={styles.subTitle}>Panel de acceso administrativo</div>
        
        <form onSubmit={handleLogin} style={styles.form}>
          {step === 1 && (
            <>
              <div style={styles.inputGroup}>
                <i className="fa-solid fa-user" style={styles.inputIcon}></i>
                <input 
                  type="text" 
                  placeholder="ID de Usuario" 
                  value={usuario} 
                  onChange={(e) => setUsuario(e.target.value)} 
                  onKeyDown={onKeyDown} // <-- El espía escucha
                  onKeyUp={onKeyUp}     // <-- El espía escucha
                  style={styles.input} 
                  required 
                />
              </div>
              <div style={styles.inputGroup}>
                <i className="fa-solid fa-lock" style={styles.inputIcon}></i>
                <input 
                  type="password" 
                  placeholder="Contraseña de Acceso" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  onKeyDown={onKeyDown} // <-- El espía escucha
                  onKeyUp={onKeyUp}     // <-- El espía escucha
                  style={styles.input} 
                  required 
                />
              </div>
              <button type="submit" style={styles.button}>
                Verificar Identidad <i className="fa-solid fa-arrow-right"></i>
              </button>
            </>
          )}

          {step === 2 && (
            <>
              {qrBase64 && (
                <div style={styles.qrContainer}>
                  <img src={`data:image/png;base64,${qrBase64}`} alt="QR Code 2FA" style={styles.qrImage} />
                  <div style={styles.qrText}>Escanea el código con tu app de autenticación.</div>
                </div>
              )}
              
              <div style={styles.inputGroup}>
                <input 
                  type="text" 
                  placeholder="000000" 
                  maxLength="6" 
                  autoComplete="off"
                  value={codigo2fa} 
                  onChange={(e) => setCodigo2fa(e.target.value.replace(/\D/g, ''))} 
                  style={styles.codeInput} 
                  required 
                  autoFocus
                />
              </div>
              
              <button type="submit" style={{...styles.button, backgroundColor: '#10b981'}}>
                <i className="fa-solid fa-check-double"></i> Validar Acceso
              </button>
              
              <button type="button" onClick={cancelar2FA} style={{...styles.button, backgroundColor: 'transparent', color: '#64748b', marginTop: '0', padding: '5px'}}>
                Cancelar
              </button>
            </>
          )}
        </form>

        {mensaje && <div style={styles.error}>{mensaje}</div>}
      </div>
    </div>
  );
}