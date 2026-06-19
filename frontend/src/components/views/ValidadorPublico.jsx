import React, { useState, useEffect } from 'react';
import axios from 'axios';

const styles = {
  layout: { minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 20px', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  brand: { display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' },
  brandIcon: { fontSize: '36px', color: '#3b82f6' },
  brandText: { fontSize: '24px', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.5px', margin: 0 },
  
  card: { backgroundColor: 'white', padding: '40px', borderRadius: '12px', width: '100%', maxWidth: '650px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0' },
  
  header: { textAlign: 'center', marginBottom: '30px' },
  title: { fontSize: '22px', color: '#1e293b', margin: '0 0 10px 0', fontWeight: '800' },
  subtitle: { fontSize: '14px', color: '#64748b', margin: 0, lineHeight: '1.5' },

  searchArea: { display: 'flex', gap: '10px', marginBottom: '30px' },
  input: { flex: 1, padding: '15px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '14px', fontFamily: 'monospace', outline: 'none', transition: 'border-color 0.2s' },
  btn: { backgroundColor: '#0f172a', color: 'white', border: 'none', padding: '0 25px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', transition: 'background-color 0.2s' },

  // Caja de Resultados
  resultBox: (valido) => ({ backgroundColor: valido ? '#f0fdf4' : '#fef2f2', border: `2px solid ${valido ? '#22c55e' : '#ef4444'}`, borderRadius: '10px', padding: '25px', marginTop: '20px', position: 'relative', overflow: 'hidden' }),
  statusBadge: (valido) => ({ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: valido ? '#22c55e' : '#ef4444', color: 'white', padding: '8px 15px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold', marginBottom: '20px' }),
  
  gridDetail: { display: 'grid', gridTemplateColumns: '130px 1fr', gap: '12px', fontSize: '14px', color: '#334155', borderTop: '1px solid #e2e8f0', paddingTop: '20px' },
  detailLabel: { fontWeight: 'bold', color: '#64748b' },
  hashText: { fontFamily: 'monospace', color: '#3b82f6', wordBreak: 'break-all', backgroundColor: '#e0f2fe', padding: '5px 10px', borderRadius: '4px', fontSize: '12px' }
};

export default function ValidadorPublico() {
  const [hash, setHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);

  // Truco Senior: Si el validador recibe el hash por la URL (ej. ?hash=123...), lo lee automático
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hashUrl = params.get('hash');
    if (hashUrl) {
      setHash(hashUrl);
      validarHash(hashUrl);
    }
  }, []);

  const validarHash = async (hashAValidar = hash) => {
    if (!hashAValidar.trim()) return;
    setLoading(true);
    setResultado(null);

    try {
      // Usamos el endpoint que ya creaste en data.py
      const res = await axios.get(`http://127.0.0.1:8000/api/datos/reportes/asfi_forense/validar/${hashAValidar}`);
      // Simulamos 1.5s de red para que el auditor vea que está consultando
      setTimeout(() => {
        setResultado(res.data);
        setLoading(false);
      }, 1500);
    } catch (error) {
      setResultado({ valido: false, mensaje: 'Error de conexión con el servidor central.' });
      setLoading(false);
    }
  };

  return (
    <div style={styles.layout}>
      <div style={styles.brand}>
        <i className="fa-solid fa-shield-halved" style={styles.brandIcon}></i>
        <h1 style={styles.brandText}>Cooperativa San Pedro</h1>
      </div>

      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Portal Público de Validación ASFI</h2>
          <p style={styles.subtitle}>Verifique la autenticidad, integridad e inmutabilidad de los dictámenes forenses emitidos por nuestro sistema SOC.</p>
        </div>

        <div style={styles.searchArea}>
          <input 
            type="text" 
            placeholder="Ingrese el Código Folio o Sello SHA-256..." 
            value={hash} 
            onChange={(e) => setHash(e.target.value)}
            style={styles.input}
            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
          <button onClick={() => validarHash(hash)} disabled={loading} style={{...styles.btn, opacity: loading ? 0.7 : 1}}>
            {loading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-magnifying-glass"></i>}
            Verificar
          </button>
        </div>

        {resultado && !loading && (
          <div style={styles.resultBox(resultado.valido)}>
            <div style={styles.statusBadge(resultado.valido)}>
              <i className={`fa-solid ${resultado.valido ? 'fa-check-double' : 'fa-triangle-exclamation'}`}></i>
              {resultado.valido ? 'CERTIFICADO ÍNTEGRO Y VÁLIDO' : 'CERTIFICADO INVÁLIDO / REVOCADO'}
            </div>
            
            <p style={{margin: '0 0 20px 0', fontSize: '15px', color: '#1e293b', fontWeight: '500', lineHeight: '1.6'}}>
              {resultado.mensaje}
            </p>

            {resultado.datos && (
              <div style={styles.gridDetail}>
                <div style={styles.detailLabel}>Folio de Rastreo:</div>
                <div style={{fontWeight: '900', color: '#0f172a'}}>{resultado.datos.folio}</div>
                
                <div style={styles.detailLabel}>Fecha de Emisión:</div>
                <div>{new Date(resultado.datos.fecha_emision).toLocaleString('es-BO', { dateStyle: 'full', timeStyle: 'medium' })}</div>
                
                <div style={styles.detailLabel}>Rango Evaluado:</div>
                <div>{resultado.datos.periodo_evaluado}</div>

                <div style={styles.detailLabel}>Oficial Emisor:</div>
                <div>@{resultado.datos.oficial_solicitante}</div>

                <div style={styles.detailLabel}>Sello SHA-256:</div>
                <div style={styles.hashText}>{resultado.datos.firma_hash}</div>
              </div>
            )}
          </div>
        )}
      </div>
      
      <p style={{marginTop: '30px', fontSize: '12px', color: '#94a3b8'}}>
        Este portal consulta directamente el Libro Mayor criptográfico de la institución. <br/>
        Cualquier alteración al documento original invalidará instantáneamente la firma digital.
      </p>
    </div>
  );
}