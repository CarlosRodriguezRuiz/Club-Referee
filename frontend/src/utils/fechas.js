/**
 * Fecha larga en español: "sáb, 6 dic 2026".
 * @param {string} iso - timestamp que devuelve el backend
 */
export const formatearFecha = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

/**
 * Hora "10:00".
 * @param {string} iso
 */
export const formatearHora = (iso) =>
  new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
