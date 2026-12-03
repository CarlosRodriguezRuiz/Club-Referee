/**
 * @file Controlador de turnos: recibe la petición, llama al modelo y responde.
 * Traduce los errores de PostgreSQL a códigos HTTP.
 */
const { matchedData } = require('express-validator');
const turnosModel = require('../models/turnos.model');

/**
 * Responde al cliente según el error de PostgreSQL.
 * - 23503 (foreign_key_violation): el id_sede no existe en la tabla sedes → 400.
 * - 23514 (check_violation): no cumple un CHECK (fin > inicio, n_partidos > 0) → 400.
 * - 22007 / 22008 (fecha con formato o valor imposible) → 400.
 *   Los dos últimos no deberían ocurrir porque los validadores lo comprueban antes;
 *   son la segunda red de seguridad.
 * - Cualquier otro error → 500.
 * @param {Error & {code?: string}} error - Error lanzado por pg.
 * @param {import('express').Response} res
 * @returns {import('express').Response}
 */
const handleDbError = (error, res) => {
  if (error.code === '23503') {
    return res.status(400).json({ msg: 'La sede indicada no existe' });
  }
  if (['23514', '22007', '22008'].includes(error.code)) {
    return res.status(400).json({ msg: 'Algún dato del turno no es válido' });
  }
  console.error(error);
  return res.status(500).json({ msg: 'Error en el servidor' });
};

/**
 * GET /api/turnos  ·  GET /api/turnos?sede=1
 * Lista todos los turnos o, si llega el filtro, solo los de esa sede.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getAllTurnos = async (req, res) => {
  try {
    // En Express 5 req.query no se puede modificar: el valor ya convertido a número está en matchedData
    const { sede } = matchedData(req, { locations: ['query'] });
    const turnos = sede
      ? await turnosModel.getTurnosBySede(sede)
      : await turnosModel.getAllTurnos();
    res.status(200).json(turnos);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/turnos/:id
 * Devuelve un turno o 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getTurnoById = async (req, res) => {
  try {
    const turno = await turnosModel.getTurnoById(req.params.id);
    if (!turno) {
      return res.status(404).json({ msg: 'Turno no encontrado' });
    }
    res.status(200).json(turno);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * POST /api/turnos
 * Crea un turno con los datos del body.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const createTurno = async (req, res) => {
  try {
    const turno = await turnosModel.createTurno(req.body);
    res.status(201).json({ msg: 'Turno creado', turno });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * PUT /api/turnos/:id
 * Actualiza todos los campos de un turno o responde 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const updateTurno = async (req, res) => {
  try {
    const turno = await turnosModel.updateTurno(req.params.id, req.body);
    if (!turno) {
      return res.status(404).json({ msg: 'Turno no encontrado' });
    }
    res.status(200).json({ msg: 'Turno actualizado', turno });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * DELETE /api/turnos/:id
 * Borra un turno o responde 404 si no existe.
 * Por el ON DELETE CASCADE también se borran sus designaciones.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const deleteTurno = async (req, res) => {
  try {
    const turno = await turnosModel.deleteTurno(req.params.id);
    if (!turno) {
      return res.status(404).json({ msg: 'Turno no encontrado' });
    }
    res.status(200).json({ msg: 'Turno borrado junto con sus designaciones', turno });
  } catch (error) {
    handleDbError(error, res);
  }
};

module.exports = {
  getAllTurnos,
  getTurnoById,
  createTurno,
  updateTurno,
  deleteTurno,
};
