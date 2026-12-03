/**
 * @file Controlador de competiciones: recibe la petición, llama al modelo y responde.
 * Traduce los errores de PostgreSQL a códigos HTTP.
 */
const competicionesModel = require('../models/competiciones.model');

/**
 * Responde al cliente según el error de PostgreSQL.
 * - 23514 (check_violation): un valor no cumple un CHECK de la tabla (p. ej. tipo) → 400.
 *   No debería ocurrir porque los validadores lo comprueban antes; es la segunda red de seguridad.
 * - Cualquier otro error → 500.
 * @param {Error & {code?: string}} error - Error lanzado por pg.
 * @param {import('express').Response} res
 * @returns {import('express').Response}
 */
const handleDbError = (error, res) => {
  if (error.code === '23514') {
    return res.status(400).json({ msg: 'Algún dato de la competición no es válido' });
  }
  console.error(error);
  return res.status(500).json({ msg: 'Error en el servidor' });
};

/**
 * GET /api/competiciones
 * Lista todas las competiciones.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getAllCompeticiones = async (req, res) => {
  try {
    const competiciones = await competicionesModel.getAllCompeticiones();
    res.status(200).json(competiciones);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/competiciones/:id
 * Devuelve una competición o 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getCompeticionById = async (req, res) => {
  try {
    const competicion = await competicionesModel.getCompeticionById(req.params.id);
    if (!competicion) {
      return res.status(404).json({ msg: 'Competición no encontrada' });
    }
    res.status(200).json(competicion);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * POST /api/competiciones
 * Crea una competición con los datos del body.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const createCompeticion = async (req, res) => {
  try {
    const competicion = await competicionesModel.createCompeticion(req.body);
    res.status(201).json({ msg: 'Competición creada', competicion });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * PUT /api/competiciones/:id
 * Actualiza todos los campos de una competición o responde 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const updateCompeticion = async (req, res) => {
  try {
    const competicion = await competicionesModel.updateCompeticion(req.params.id, req.body);
    if (!competicion) {
      return res.status(404).json({ msg: 'Competición no encontrada' });
    }
    res.status(200).json({ msg: 'Competición actualizada', competicion });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * DELETE /api/competiciones/:id
 * Borra una competición o responde 404 si no existe.
 * Por el ON DELETE CASCADE también se borran sus sedes, turnos y designaciones.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const deleteCompeticion = async (req, res) => {
  try {
    const competicion = await competicionesModel.deleteCompeticion(req.params.id);
    if (!competicion) {
      return res.status(404).json({ msg: 'Competición no encontrada' });
    }
    res.status(200).json({
      msg: 'Competición borrada junto con sus sedes, turnos y designaciones',
      competicion,
    });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/competiciones/:id/sedes
 * Vista con JOIN: la competición con todas sus sedes, o 404 si no existe.
 * Si existe pero no tiene sedes, responde 200 con sedes: [].
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getCompeticionConSedes = async (req, res) => {
  try {
    const competicion = await competicionesModel.getCompeticionConSedes(req.params.id);
    if (!competicion) {
      return res.status(404).json({ msg: 'Competición no encontrada' });
    }
    res.status(200).json(competicion);
  } catch (error) {
    handleDbError(error, res);
  }
};

module.exports = {
  getCompeticionConSedes,
  getAllCompeticiones,
  getCompeticionById,
  createCompeticion,
  updateCompeticion,
  deleteCompeticion,
};
