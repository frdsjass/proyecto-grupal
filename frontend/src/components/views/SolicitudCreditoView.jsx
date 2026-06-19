import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios'; 
import Swal from 'sweetalert2';

const styles = {
  container: { padding: '30px', maxWidth: '1200px', margin: '0 auto', fontFamily: '"Segoe UI", Roboto, sans-serif' },
  headerArea: { marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px' },
  title: { fontSize: '26px', color: '#0f172a', margin: '0 0 5px 0', fontWeight: '900', letterSpacing: '-0.5px' },
  subtitle: { color: '#64748b', fontSize: '14px', margin: 0 },
  card: { backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0', marginBottom: '30px' },
  sectionTitle: { fontSize: '14px', color: '#1e293b', fontWeight: 'bold', marginBottom: '15px', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px', marginBottom: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' },
  input: { padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', outline: 'none', backgroundColor: '#f8fafc', color: '#0f172a' },
  select: { padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', outline: 'none', backgroundColor: '#f8fafc', color: '#0f172a', cursor: 'pointer' },
  btnSubmit: { backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center' },
  btnSubmitDisabled: { backgroundColor: '#cbd5e1', color: '#64748b', border: 'none', padding: '12px 25px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'not-allowed' },
  infoBox: { backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', padding: '15px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { padding: '10px 12px', textAlign: 'left', fontSize: '11px', color: '#64748b', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f1f5f9', fontWeight: '800' },
  td: { padding: '10px 12px', fontSize: '13px', color: '#334155', borderBottom: '1px solid #f1f5f9' },
  badgePendiente: { backgroundColor: '#fef3c7', color: '#d97706', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' },
  badgeRiesgo: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' },
  badgeAprobado: { backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' }
};

export default function SolicitudCreditoView({ usuarioLogueadoId }) {
  const [cargando, setCargando] = useState(false);
  const [socios, setSocios] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  
  const [formData, setFormData] = useState({
    id_socio: '', monto_solicitado: '', plazo_meses: '', motivo_prestamo: '',
    tipo_credito: 'Crédito de Consumo', tasa_interes_anual: '14.00', 
    tipo_garantía: 'Garantía Personal (Fianza)', garante_nombre: '', garante_ci: ''
  });

  const cargarDatos = async () => {
    try {
      const resSocios = await axios.get('http://127.0.0.1:8000/api/datos/socios');
      setSocios(resSocios.data);
      const resSol = await axios.get('http://127.0.0.1:8000/api/datos/solicitudes');
      setSolicitudes(resSol.data);
    } catch (error) { 
      console.error("Error cargando datos en créditos", error); 
    }
  };

  useEffect(() => { cargarDatos(); }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const cuotaCalculada = useMemo(() => {
    const p = Number(formData.monto_solicitado);
    const n = Number(formData.plazo_meses);
    const i = (Number(formData.tasa_interes_anual) / 100) / 12;
    if (!p || !n || n <= 0) return 0;
    if (i === 0) return (p / n).toFixed(2);
    return ((p * i) / (1 - Math.pow(1 + i, -n))).toFixed(2);
  }, [formData.monto_solicitado, formData.plazo_meses, formData.tasa_interes_anual]);

  const formIncompleto = !formData.id_socio || !formData.monto_solicitado || !formData.plazo_meses || !formData.motivo_prestamo;

  const enviarSolicitud = async (e) => {
    e.preventDefault();
    setCargando(true);
    
    // LÓGICA INTELIGENTE DE GARANTÍAS (El atajo del flujo)
    let estadoInicial = 'ESPERANDO_GARANTIA'; // Por defecto va al perito si es casa/auto
    if (formData.tipo_garantía === 'Garantía Personal (Fianza)' || formData.tipo_garantía === 'A Sola Firma (Sin Garantía)') {
        estadoInicial = 'EVALUACION_COMITE'; // Se salta al perito y va directo al gerente
    }

    try {
      const payload = { 
        ...formData, 
        monto_solicitado: Number(formData.monto_solicitado),
        plazo_meses: Number(formData.plazo_meses),
        tasa_interes_anual: Number(formData.tasa_interes_anual),
        id_operario: usuarioLogueadoId,
        garante_nombre: formData.garante_nombre || 'Sin Garante',
        garante_ci: formData.garante_ci || '0',
        estado_proceso: estadoInicial // Enviamos el estado que calculamos arriba
      };
      await axios.post('http://127.0.0.1:8000/api/datos/solicitudes', payload);
      Swal.fire('Procesado', 'La solicitud se guardó y derivó correctamente.', 'success');
      setFormData({ id_socio: '', monto_solicitado: '', plazo_meses: '', motivo_prestamo: '', tipo_credito: 'Crédito de Consumo', tasa_interes_anual: '14.00', tipo_garantía: 'Garantía Personal (Fianza)', garante_nombre: '', garante_ci: '' });
      cargarDatos();
    } catch (error) {
      if (error.response?.status === 406) {
        Swal.fire('Retenido por Riesgo', error.response.data.detail, 'warning');
        cargarDatos();
      } else {
        Swal.fire('Error', 'No se pudo comunicar con el servidor.', 'error');
      }
    } finally { setCargando(false); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerArea}>
        <h1 style={styles.title}><i className="fa-solid fa-hand-holding-dollar" style={{color: '#2563eb', marginRight: '10px'}}></i>Originación de Créditos Bancarios</h1>
        <p style={styles.subtitle}>Registro estructurado de solicitudes de financiamiento con evaluación automática de riesgo financiero.</p>
      </div>

      <form onSubmit={enviarSolicitud} style={styles.card}>
        <div style={styles.sectionTitle}><i className="fa-solid fa-calculator"></i> 1. Condiciones Financieras de la Operación</div>
        <div style={styles.formGrid}>
          <div style={{...styles.inputGroup, gridColumn: 'span 2'}}>
            <label style={styles.label}>Socio Solicitante *</label>
            <select name="id_socio" value={formData.id_socio} onChange={handleChange} style={styles.select}>
              <option value="">-- Seleccionar de la lista general --</option>
              {socios.map(s => (
                <option key={s.id_socio} value={s.id_socio} disabled={s.estado_legal !== 'LIMPIO'}>
                  {s.ci} - {s.nombres} {s.apellidos} {s.estado_legal !== 'LIMPIO' ? '(INHABILITADO POR SEGURIDAD)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Tipo de Crédito Bancario</label>
            <select name="tipo_credito" value={formData.tipo_credito} onChange={handleChange} style={styles.select}>
              <option value="Crédito de Consumo">Crédito de Consumo</option>
              <option value="Crédito de Vivienda Social">Crédito de Vivienda Social</option>
              <option value="Microcrédito Productivo">Microcrédito Productivo</option>
              <option value="Crédito Vehicular Comercial">Crédito Vehicular Comercial</option>
            </select>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Monto Financiado (Bs) *</label>
            <input type="number" name="monto_solicitado" value={formData.monto_solicitado} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Plazo de Pago (Meses) *</label>
            <input type="number" name="plazo_meses" value={formData.plazo_meses} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Tasa de Interés Regulada Anual</label>
            <select name="tasa_interes_anual" value={formData.tasa_interes_anual} onChange={handleChange} style={styles.select}>
              <option value="5.50">Vivienda Social (5.5%)</option>
              <option value="11.50">Productivo ASFI (11.5%)</option>
              <option value="14.00">Consumo General (14.0%)</option>
              <option value="18.00">Microcrédito Comercial (18.0%)</option>
            </select>
          </div>
        </div>

        <div style={styles.sectionTitle}><i className="fa-solid fa-shield"></i> 2. Garantías e Información Suplementaria</div>
        <div style={styles.formGrid}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Tipo de Garantía Exigida</label>
            <select name="tipo_garantía" value={formData.tipo_garantía} onChange={handleChange} style={styles.select}>
              <option value="Garantía Personal (Fianza)">Garantía Personal (Fianza)</option>
              <option value="Garantía Hipotecaria de Inmueble">Garantía Hipotecaria de Inmueble</option>
              <option value="Garantía Prendaria (Vehículo)">Garantía Prendaria (Vehículo)</option>
              <option value="A Sola Firma (Sin Garantía)">A Sola Firma (Sin Garantía)</option>
            </select>
          </div>
          <div style={{...styles.inputGroup, gridColumn: 'span 2'}}>
            <label style={styles.label}>Nombre Completo del Garante / Co-deudor</label>
            <input type="text" name="garante_nombre" value={formData.garante_nombre} onChange={handleChange} placeholder="Dejar vacío si es a sola firma" style={styles.input} />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>C.I. del Garante</label>
            <input type="text" name="garante_ci" value={formData.garante_ci} onChange={handleChange} style={styles.input} />
          </div>
          <div style={{...styles.inputGroup, gridColumn: 'span 2'}}>
            <label style={styles.label}>Destino / Motivo Justificado del Gasto *</label>
            <input type="text" name="motivo_prestamo" value={formData.motivo_prestamo} onChange={handleChange} style={styles.input} required />
          </div>
        </div>

        <div style={styles.infoBox}>
          <div>
            <div style={styles.label}>Cálculo Financiero Automatizado (Simulación)</div>
            <div style={{fontSize: '13px', color: '#64748b'}}>Cuota Mensual Fija Neta (Amortización + Interés Francés):</div>
          </div>
          <div style={{fontSize: '20px', fontWeight: '900', color: '#1e293b'}}>{Number(cuotaCalculada).toLocaleString('es-BO')} Bs/mes</div>
        </div>

        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: '20px'}}>
          <button type="submit" disabled={cargando || formIncompleto} style={formIncompleto ? styles.btnSubmitDisabled : styles.btnSubmit}>
            <i className={`fa-solid ${cargando ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i> Evaluar y Enviar Trámite
          </button>
        </div>
      </form>

      <div style={styles.card}>
        <div style={styles.sectionTitle} style={{margin: 0, border: 'none'}}><i className="fa-solid fa-list-check"></i> Historial de Operaciones en Trámite</div>
        <div style={{overflowX: 'auto', marginTop: '15px'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Folio Operación</th>
                <th style={styles.th}>Socio Acreedor</th>
                <th style={styles.th}>Tipo Crédito</th>
                <th style={styles.th}>Capital (Bs)</th>
                <th style={styles.th}>Interés Anual</th>
                <th style={styles.th}>Estado Trámite</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map(sol => (
                <tr key={sol.id_solicitud}>
                  <td style={{...styles.td, fontWeight: 'bold'}}>{sol.folio_credito}</td>
                  <td style={styles.td}>{sol.nombre_socio_str}</td>
                  <td style={styles.td}>{sol.tipo_credito}</td>
                  <td style={{...styles.td, fontWeight: 'bold'}}>{Number(sol.monto_solicitado).toLocaleString('es-BO')} Bs.</td>
                  <td style={styles.td}>{sol.tasa_interes_anual}%</td>
                  <td style={styles.td}>
                    <span style={sol.estado_proceso === 'PENDIENTE' ? styles.badgePendiente : sol.estado_proceso === 'RIESGO_FINANCIERO' ? styles.badgeRiesgo : styles.badgeAprobado}>
                      {sol.estado_proceso.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}