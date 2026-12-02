/**
 * @file Modelo de sedes: ejecuta las consultas SQL de la tabla sedes.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require('../utils/dbHelper');
const queries = require('./queries');

/**
 * Obtiene todas las sedes.
 * @async
 * @returns {Promise<Array<Object>>} Lista de sedes.
 */
const getAllSedes = async () => {
  const result = await executeQuery(queries.getAllSedes);
  return result.rows;
};

/**
 * Obtiene las sedes de una competición.
 * @async
 * @param {number} idCompeticion - id_competicion.
 * @returns {Promise<Array<Object>>} Lista de sedes (vacía si no tiene o no existe).
 */
const getSedesByCompeticion = async (idCompeticion) => {
  const result = await executeQuery(queries.getSedesByCompeticion, [idCompeticion]);
  return result.rows;
};

/**
 * Obtiene una sede por su id.
 * @async
 * @param {number} id - id_sede.
 * @returns {Promise<Object|undefined>} La sede, o undefined si no existe.
 */
const getSedeById = async (id) => {
  const result = await executeQuery(queries.getSedeById, [id]);
  return result.rows[0];
};

/**
 * Crea una sede.
 * @async
 * @param {Object} sede - Datos de la sede.
 * @param {string} sede.nombre
 * @param {string} [sede.direccion]
 * @param {string} [sede.municipio]
 * @param {number} [sede.num_campos=1]
 * @param {number} sede.id_competicion - Competición a la que pertenece.
 * @returns {Promise<Object>} La sede creada.
 */
const createSede = async ({ nombre, direccion, municipio, num_campos, id_competicion }) => {
  const result = await executeQuery(queries.createSede, [
    nombre,
    direccion || null,
    municipio || null,
    num_campos ?? 1, // null o undefined → 1 (el DEFAULT de la tabla no se aplica si mandamos la columna)
    id_competicion,
  ]);
  return result.rows[0];
};

/**
 * Actualiza todos los campos de una sede.
 * @async
 * @param {number} id - id_sede.
 * @param {Object} sede - Datos completos de la sede.
 * @param {string} sede.nombre
 * @param {string} [sede.direccion]
 * @param {string} [sede.municipio]
 * @param {number} [sede.num_campos=1]
 * @param {number} sede.id_competicion
 * @returns {Promise<Object|undefined>} La sede actualizada, o undefined si no existe.
 */
const updateSede = async (id, { nombre, direccion, municipio, num_campos, id_competicion }) => {
  const result = await executeQuery(queries.updateSede, [
    nombre,
    direccion || null,
    municipio || null,
    num_campos ?? 1,
    id_competicion,
    id,
  ]);
  return result.rows[0];
};

/**
 * Borra una sede. Por el ON DELETE CASCADE se borran también
 * sus turnos y las designaciones de esos turnos.
 * @async
 * @param {number} id - id_sede.
 * @returns {Promise<Object|undefined>} La sede borrada, o undefined si no existía.
 */
const deleteSede = async (id) => {
  const result = await executeQuery(queries.deleteSede, [id]);
  return result.rows[0];
};

module.exports = {
  getAllSedes,
  getSedesByCompeticion,
  getSedeById,
  createSede,
  updateSede,
  deleteSede,
};
