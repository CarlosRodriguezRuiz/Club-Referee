/**
 * @file Modelo de turnos: ejecuta las consultas SQL de la tabla turnos.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require('../utils/dbHelper');
const queries = require('./queries');

/**
 * Obtiene todos los turnos ordenados por fecha de inicio.
 * @async
 * @returns {Promise<Array<Object>>} Lista de turnos.
 */
const getAllTurnos = async () => {
  const result = await executeQuery(queries.getAllTurnos);
  return result.rows;
};

/**
 * Obtiene los turnos de una sede.
 * @async
 * @param {number} idSede - id_sede.
 * @returns {Promise<Array<Object>>} Lista de turnos (vacía si no tiene o no existe).
 */
const getTurnosBySede = async (idSede) => {
  const result = await executeQuery(queries.getTurnosBySede, [idSede]);
  return result.rows;
};

/**
 * Obtiene un turno por su id.
 * @async
 * @param {number} id - id_turno.
 * @returns {Promise<Object|undefined>} El turno, o undefined si no existe.
 */
const getTurnoById = async (id) => {
  const result = await executeQuery(queries.getTurnoById, [id]);
  return result.rows[0];
};

/**
 * Crea un turno.
 * @async
 * @param {Object} turno - Datos del turno.
 * @param {string} turno.inicio - Fecha y hora de inicio ("2026-12-13T09:00").
 * @param {string} turno.fin - Fecha y hora de fin, posterior al inicio.
 * @param {string} [turno.campo]
 * @param {number} [turno.n_partidos]
 * @param {number} turno.id_sede - Sede a la que pertenece.
 * @returns {Promise<Object>} El turno creado.
 */
const createTurno = async ({ inicio, fin, campo, n_partidos, id_sede }) => {
  const result = await executeQuery(queries.createTurno, [
    inicio,
    fin,
    campo || null,
    n_partidos ?? null, // la columna no tiene DEFAULT: si no llega, se queda sin dato
    id_sede,
  ]);
  return result.rows[0];
};

/**
 * Actualiza todos los campos de un turno.
 * @async
 * @param {number} id - id_turno.
 * @param {Object} turno - Datos completos del turno.
 * @param {string} turno.inicio
 * @param {string} turno.fin
 * @param {string} [turno.campo]
 * @param {number} [turno.n_partidos]
 * @param {number} turno.id_sede
 * @returns {Promise<Object|undefined>} El turno actualizado, o undefined si no existe.
 */
const updateTurno = async (id, { inicio, fin, campo, n_partidos, id_sede }) => {
  const result = await executeQuery(queries.updateTurno, [
    inicio,
    fin,
    campo || null,
    n_partidos ?? null,
    id_sede,
    id,
  ]);
  return result.rows[0];
};

/**
 * Borra un turno. Por el ON DELETE CASCADE se borran también sus designaciones.
 * @async
 * @param {number} id - id_turno.
 * @returns {Promise<Object|undefined>} El turno borrado, o undefined si no existía.
 */
const deleteTurno = async (id) => {
  const result = await executeQuery(queries.deleteTurno, [id]);
  return result.rows[0];
};

module.exports = {
  getAllTurnos,
  getTurnosBySede,
  getTurnoById,
  createTurno,
  updateTurno,
  deleteTurno,
};
