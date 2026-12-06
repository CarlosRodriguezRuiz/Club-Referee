/**
 * Saca un mensaje legible de un error de axios.
 * - Si el backend respondió, usa su "msg" (p. ej. 409 "Ya existe un árbitro con ese teléfono").
 * - Si no hubo respuesta, el servidor está apagado o no hay red.
 * @param {any} err - error capturado en el catch
 * @returns {string}
 */
export const mensajeError = (err) => err.response?.data?.msg || 'No se pudo conectar con el servidor';

/**
 * Convierte los errores 400 de express-validator en un objeto { campo: mensaje },
 * para pintar cada error debajo de su input.
 * @param {any} err
 * @returns {Record<string, string>} vacío si no es un error de validación
 */
export const erroresPorCampo = (err) => {
  const lista = err.response?.data?.errors || [];
  const errores = {};
  lista.forEach(({ campo, msg }) => {
    if (!errores[campo]) errores[campo] = msg; // nos quedamos con el primero de cada campo
  });
  return errores;
};
