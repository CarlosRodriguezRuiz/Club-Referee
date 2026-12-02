/**
 * @file Modelo de competiciones: ejecuta las consultas SQL de la tabla competiciones.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require('../utils/dbHelper');
const queries = require('./queries');

/**
 * Obtiene todas las competiciones.
 * @async
 * @returns {Promise<Array<Object>>} Lista de competiciones.
 */
const getAllCompeticiones = async () => {
  const result = await executeQuery(queries.getAllCompeticiones);
  return result.rows;
};

/**
 * Obtiene una competición por su id.
 * @async
 * @param {number} id - id_competicion.
 * @returns {Promise<Object|undefined>} La competición, o undefined si no existe.
 */
const getCompeticionById = async (id) => {
  const result = await executeQuery(queries.getCompeticionById, [id]);
  return result.rows[0];
};

/**
 * Crea una competición.
 * @async
 * @param {Object} competicion - Datos de la competición.
 * @param {string} [competicion.nombre]
 * @param {string} [competicion.tipo='liga'] - 'liga' o 'torneo'.
 * @param {string} [competicion.temporada] - '2026' o '2026-2027'.
 * @returns {Promise<Object>} La competición creada.
 */
const createCompeticion = async ({ nombre, tipo, temporada }) => {
  const result = await executeQuery(queries.createCompeticion, [
    nombre || null,
    tipo || 'liga', // "" o undefined → 'liga' (el DEFAULT de la tabla no se aplica si mandamos la columna)
    temporada || null,
  ]);
  return result.rows[0];
};

/**
 * Actualiza todos los campos de una competición.
 * @async
 * @param {number} id - id_competicion.
 * @param {Object} competicion - Datos completos de la competición.
 * @param {string} [competicion.nombre]
 * @param {string} [competicion.tipo='liga']
 * @param {string} [competicion.temporada]
 * @returns {Promise<Object|undefined>} La competición actualizada, o undefined si no existe.
 */
const updateCompeticion = async (id, { nombre, tipo, temporada }) => {
  const result = await executeQuery(queries.updateCompeticion, [
    nombre || null,
    tipo || 'liga',
    temporada || null,
    id,
  ]);
  return result.rows[0];
};

/**
 * Borra una competición. Por el ON DELETE CASCADE se borran también
 * sus sedes, los turnos de esas sedes y las designaciones de esos turnos.
 * @async
 * @param {number} id - id_competicion.
 * @returns {Promise<Object|undefined>} La competición borrada, o undefined si no existía.
 */
const deleteCompeticion = async (id) => {
  const result = await executeQuery(queries.deleteCompeticion, [id]);
  return result.rows[0];
};

module.exports = {
  getAllCompeticiones,
  getCompeticionById,
  createCompeticion,
  updateCompeticion,
  deleteCompeticion,
};
