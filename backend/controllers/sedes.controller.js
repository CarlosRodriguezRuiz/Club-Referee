/**
 * @file Controlador de sedes: recibe la petición, llama al modelo y responde.
 * Traduce los errores de PostgreSQL a códigos HTTP.
 */
const { matchedData } = require('express-validator');
const sedesModel = require('../models/sedes.model');

/**
 * Responde al cliente según el error de PostgreSQL.
 * - 23503 (foreign_key_violation): el id_competicion no existe en la tabla competiciones → 400.
 * - 23514 (check_violation): un valor no cumple un CHECK (p. ej. num_campos > 0) → 400.
 *   No debería ocurrir porque los validadores lo comprueban antes; es la segunda red de seguridad.
 * - Cualquier otro error → 500.
 * @param {Error & {code?: string}} error - Error lanzado por pg.
 * @param {import('express').Response} res
 * @returns {import('express').Response}
 */
const handleDbError = (error, res) => {
  if (error.code === '23503') {
    return res.status(400).json({ msg: 'La competición indicada no existe' });
  }
  if (error.code === '23514') {
    return res.status(400).json({ msg: 'Algún dato de la sede no es válido' });
  }
  console.error(error);
  return res.status(500).json({ msg: 'Error en el servidor' });
};

/**
 * GET /api/sedes  ·  GET /api/sedes?competicion=1
 * Lista todas las sedes o, si llega el filtro, solo las de esa competición.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getAllSedes = async (req, res) => {
  try {
    // En Express 5 req.query no se puede modificar: el valor ya convertido a número está en matchedData
    const { competicion } = matchedData(req, { locations: ['query'] });
    const sedes = competicion
      ? await sedesModel.getSedesByCompeticion(competicion)
      : await sedesModel.getAllSedes();
    res.status(200).json(sedes);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/sedes/:id
 * Devuelve una sede o 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getSedeById = async (req, res) => {
  try {
    const sede = await sedesModel.getSedeById(req.params.id);
    if (!sede) {
      return res.status(404).json({ msg: 'Sede no encontrada' });
    }
    res.status(200).json(sede);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * POST /api/sedes
 * Crea una sede con los datos del body.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const createSede = async (req, res) => {
  try {
    const sede = await sedesModel.createSede(req.body);
    res.status(201).json({ msg: 'Sede creada', sede });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * PUT /api/sedes/:id
 * Actualiza todos los campos de una sede o responde 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const updateSede = async (req, res) => {
  try {
    const sede = await sedesModel.updateSede(req.params.id, req.body);
    if (!sede) {
      return res.status(404).json({ msg: 'Sede no encontrada' });
    }
    res.status(200).json({ msg: 'Sede actualizada', sede });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * DELETE /api/sedes/:id
 * Borra una sede o responde 404 si no existe.
 * Por el ON DELETE CASCADE también se borran sus turnos y designaciones.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const deleteSede = async (req, res) => {
  try {
    const sede = await sedesModel.deleteSede(req.params.id);
    if (!sede) {
      return res.status(404).json({ msg: 'Sede no encontrada' });
    }
    res.status(200).json({ msg: 'Sede borrada junto con sus turnos y designaciones', sede });
  } catch (error) {
    handleDbError(error, res);
  }
};

module.exports = {
  getAllSedes,
  getSedeById,
  createSede,
  updateSede,
  deleteSede,
};
