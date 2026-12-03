/**
 * @file Modelo de designaciones: ejecuta las consultas SQL de la tabla designaciones.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require('../utils/dbHelper');
const queries = require('./queries');

/**
 * Obtiene todas las designaciones.
 * @async
 * @returns {Promise<Array<Object>>} Lista de designaciones.
 */
const getAllDesignaciones = async () => {
  const result = await executeQuery(queries.getAllDesignaciones);
  return result.rows;
};

/**
 * Obtiene las designaciones de un turno.
 * @async
 * @param {number} idTurno - id_turno.
 * @returns {Promise<Array<Object>>} Lista de designaciones (vacía si no tiene o no existe).
 */
const getDesignacionesByTurno = async (idTurno) => {
  const result = await executeQuery(queries.getDesignacionesByTurno, [idTurno]);
  return result.rows;
};

/**
 * Obtiene una designación por su id.
 * @async
 * @param {number} id - id_designacion.
 * @returns {Promise<Object|undefined>} La designación, o undefined si no existe.
 */
const getDesignacionById = async (id) => {
  const result = await executeQuery(queries.getDesignacionById, [id]);
  return result.rows[0];
};

/**
 * Crea una designación en estado 'sin_avisar'.
 * @async
 * @param {Object} designacion - Datos de la designación.
 * @param {number} designacion.id_turno
 * @param {number} designacion.id_arbitro
 * @param {string} [designacion.rol='Árbitro 1'] - 'Árbitro 1' o 'Árbitro 2'.
 * @param {string} [designacion.hora_llegada] - "HH:MM".
 * @param {number|null} [idAdmin=null] - Admin que la crea. Cuando haya login saldrá del token.
 * @returns {Promise<Object>} La designación creada.
 */
const createDesignacion = async ({ id_turno, id_arbitro, rol, hora_llegada }, idAdmin = null) => {
  const result = await executeQuery(queries.createDesignacion, [
    id_turno,
    id_arbitro,
    idAdmin,
    rol || 'Árbitro 1', // "" o undefined → 'Árbitro 1' (el DEFAULT no se aplica si mandamos la columna)
    hora_llegada || null,
  ]);
  return result.rows[0];
};

/**
 * Edita turno, árbitro, rol y hora de llegada de una designación (el estado no se toca).
 * @async
 * @param {number} id - id_designacion.
 * @param {Object} designacion - Datos completos.
 * @param {number} designacion.id_turno
 * @param {number} designacion.id_arbitro
 * @param {string} [designacion.rol='Árbitro 1']
 * @param {string} [designacion.hora_llegada]
 * @returns {Promise<Object|undefined>} La designación actualizada, o undefined si no existe.
 */
const updateDesignacion = async (id, { id_turno, id_arbitro, rol, hora_llegada }) => {
  const result = await executeQuery(queries.updateDesignacion, [
    id_turno,
    id_arbitro,
    rol || 'Árbitro 1',
    hora_llegada || null,
    id,
  ]);
  return result.rows[0];
};

/**
 * Cambia el estado de una designación.
 * El motivo solo se guarda si se rechaza; con cualquier otro estado se borra.
 * @async
 * @param {number} id - id_designacion.
 * @param {Object} datos
 * @param {string} datos.estado - 'sin_avisar', 'avisada', 'confirmada' o 'rechazada'.
 * @param {string} [datos.motivo_rechazo] - Obligatorio si estado es 'rechazada'.
 * @returns {Promise<Object|undefined>} La designación actualizada, o undefined si no existe.
 */
const updateEstadoDesignacion = async (id, { estado, motivo_rechazo }) => {
  const motivo = estado === 'rechazada' ? motivo_rechazo : null;
  const result = await executeQuery(queries.updateEstadoDesignacion, [estado, motivo, id]);
  return result.rows[0];
};

/**
 * Borra una designación.
 * @async
 * @param {number} id - id_designacion.
 * @returns {Promise<Object|undefined>} La designación borrada, o undefined si no existía.
 */
const deleteDesignacion = async (id) => {
  const result = await executeQuery(queries.deleteDesignacion, [id]);
  return result.rows[0];
};

module.exports = {
  getAllDesignaciones,
  getDesignacionesByTurno,
  getDesignacionById,
  createDesignacion,
  updateDesignacion,
  updateEstadoDesignacion,
  deleteDesignacion,
};
