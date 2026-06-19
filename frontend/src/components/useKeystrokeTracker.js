import { useRef } from 'react';

export const useKeystrokeTracker = () => {
  // Usamos useRef para que React no vuelva a renderizar la pantalla con cada teclazo
  const keystrokes = useRef([]);
  const activeKeys = useRef({});
  const lastKeyUpTime = useRef(null);

  const onKeyDown = (e) => {
    const timestamp = Date.now();
    
    // Si el usuario deja apretada la tecla, el navegador dispara muchos eventos. Los ignoramos.
    if (e.repeat) return; 

    activeKeys.current[e.key] = timestamp;

    // Calculamos el "Tiempo de Vuelo" (Flight Time)
    let flightTime = 0;
    if (lastKeyUpTime.current) {
      flightTime = timestamp - lastKeyUpTime.current;
    }

    keystrokes.current.push({ key: e.key, type: 'down', timestamp, flightTime });
  };

  const onKeyUp = (e) => {
    const timestamp = Date.now();
    lastKeyUpTime.current = timestamp;

    // Calculamos el "Tiempo de Retención" (Dwell Time)
    const downTime = activeKeys.current[e.key];
    let dwellTime = 0;
    if (downTime) {
      dwellTime = timestamp - downTime;
      delete activeKeys.current[e.key]; // Limpiamos la tecla
    }

    keystrokes.current.push({ key: e.key, type: 'up', timestamp, dwellTime });
  };

  // Función maestra que el Login llamará al presionar "Ingresar"
  const getMetrics = () => {
    const dwells = keystrokes.current.filter(k => k.dwellTime).map(k => k.dwellTime);
    const flights = keystrokes.current.filter(k => k.flightTime).map(k => k.flightTime);

    const avgDwell = dwells.length ? dwells.reduce((a, b) => a + b, 0) / dwells.length : 0;
    const avgFlight = flights.length ? flights.reduce((a, b) => a + b, 0) / flights.length : 0;

    return {
      avg_dwell_time: Math.round(avgDwell),   // Ej: 120ms
      avg_flight_time: Math.round(avgFlight), // Ej: 250ms
      total_keystrokes: dwells.length
    };
  };

  const resetTracker = () => {
    keystrokes.current = [];
    activeKeys.current = {};
    lastKeyUpTime.current = null;
  };

  return { onKeyDown, onKeyUp, getMetrics, resetTracker };
};