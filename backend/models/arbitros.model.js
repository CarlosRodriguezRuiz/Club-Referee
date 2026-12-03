/**
 * @file Modelo de árbitros: ejecuta las consultas SQL de la tabla arbitros.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require("../utils/dbHelper");
const queries = require("./queries");

/**
 * Obtiene una página de árbitros.
 * @async
 * @param {number} limit - Número de árbitros por página.
 * @param {number} offset - Cuántos árbitros saltar desde el principio.
 * @returns {Promise<Array<Object>>} Árbitros de esa página.
 */
const getAllArbitros = async (limit, offset) => {
  const result = await executeQuery(queries.getAllArbitros, [limit, offset]);
  return result.rows;
};

/**
 * Cuenta el total de árbitros.
 * @async
 * @returns {Promise<number>} Número total de árbitros.
 */
const countArbitros = async () => {
  const result = await executeQuery(queries.countArbitros);
  return result.rows[0].total;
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
const createArbitro = async ({
  nombre,
  apellidos,
  telefono,
  email,
  municipio,
  tiene_coche = false,
}) => {
  const result = await executeQuery(queries.createArbitro, [
    nombre,
    apellidos,
    telefono,
    email || null, // "" o undefined → NULL (email es UNIQUE y dos NULL no chocan)
    municipio || null,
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
  {
    nombre,
    apellidos,
    telefono,
    email,
    municipio,
    tiene_coche = false,
    activo = true,
  },
) => {
  const result = await executeQuery(queries.updateArbitro, [
    nombre,
    apellidos,
    telefono,
    email || null, // "" o undefined → NULL (email es UNIQUE y dos NULL no chocan)
    municipio || null,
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

/**
 * Vista: designaciones de un árbitro con turno, sede y competición (JOIN de 4 tablas).
 * @async
 * @param {number} id - id_arbitro.
 * @returns {Promise<Array<Object>>} Sus designaciones ordenadas por fecha (vacía si no tiene).
 */
const getDesignacionesDeArbitro = async (id) => {
  const result = await executeQuery(queries.getDesignacionesDeArbitro, [id]);
  return result.rows;
};

module.exports = {
  getAllArbitros,
  countArbitros,
  getArbitroById,
  createArbitro,
  updateArbitro,
  deleteArbitro,
  getDesignacionesDeArbitro,
};
