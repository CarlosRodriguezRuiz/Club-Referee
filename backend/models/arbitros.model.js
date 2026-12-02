/**
 * @file Modelo de árbitros: ejecuta las consultas SQL de la tabla arbitros.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require('../utils/dbHelper');
const queries = require('./queries');

/**
 * Obtiene todos los árbitros.
 * @async
 * @returns {Promise<Array<Object>>} Lista de árbitros.
 */
const getAllArbitros = async () => {
  const result = await executeQuery(queries.getAllArbitros);
  return result.rows;
};

/**
 * Obtiene un árbitro por su id.
 * @async
 * @param {number} id - id_arbitro.
 * @returns {Promise<Object|undefined>} El árbitro, o undefined si no existe.
 */
const getArbitroById = async (id) => {
  const result = await executeQuery(queries.getArbitroById, [id]);
  return result.rows[0];
};

/**
 * Crea un árbitro.
 * @async
 * @param {Object} arbitro - Datos del árbitro.
 * @param {string} arbitro.nombre
 * @param {string} arbitro.apellidos
 * @param {string} arbitro.telefono
 * @param {string} [arbitro.email]
 * @param {string} [arbitro.municipio]
 * @param {boolean} [arbitro.tiene_coche=false]
 * @returns {Promise<Object>} El árbitro creado.
 */
const createArbitro = async ({ nombre, apellidos, telefono, email, municipio, tiene_coche = false }) => {
  const result = await executeQuery(queries.createArbitro, [
    nombre,
    apellidos,
    telefono,
    email,
    municipio,
    tiene_coche,
  ]);
  return result.rows[0];
};

/**
 * Actualiza todos los campos de un árbitro.
 * @async
 * @param {number} id - id_arbitro.
 * @param {Object} arbitro - Datos completos del árbitro.
 * @param {string} arbitro.nombre
 * @param {string} arbitro.apellidos
 * @param {string} arbitro.telefono
 * @param {string} [arbitro.email]
 * @param {string} [arbitro.municipio]
 * @param {boolean} [arbitro.tiene_coche=false]
 * @param {boolean} [arbitro.activo=true]
 * @returns {Promise<Object|undefined>} El árbitro actualizado, o undefined si no existe.
 */
const updateArbitro = async (
  id,
  { nombre, apellidos, telefono, email, municipio, tiene_coche = false, activo = true }
) => {
  const result = await executeQuery(queries.updateArbitro, [
    nombre,
    apellidos,
    telefono,
    email,
    municipio,
    tiene_coche,
    activo,
    id,
  ]);
  return result.rows[0];
};

/**
 * Borra un árbitro.
 * @async
 * @param {number} id - id_arbitro.
 * @returns {Promise<Object|undefined>} El árbitro borrado, o undefined si no existía.
 */
const deleteArbitro = async (id) => {
  const result = await executeQuery(queries.deleteArbitro, [id]);
  return result.rows[0];
};

module.exports = {
  getAllArbitros,
  getArbitroById,
  createArbitro,
  updateArbitro,
  deleteArbitro,
};