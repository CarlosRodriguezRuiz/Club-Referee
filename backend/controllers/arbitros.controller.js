/**
 * @file Controlador de árbitros: recibe la petición, llama al modelo y responde.
 * Traduce los errores de PostgreSQL a códigos HTTP.
 */
const { matchedData } = require('express-validator');
const arbitrosModel = require('../models/arbitros.model');

/**
 * Responde al cliente según el error de PostgreSQL.
 * - 23505 (unique_violation): teléfono o email repetido → 409.
 * - 23001 (restrict_violation) / 23503 (foreign_key_violation): el árbitro tiene designaciones → 409.
 * - Cualquier otro error → 500.
 * @param {Error & {code?: string}} error - Error lanzado por pg.
 * @param {import('express').Response} res
 * @returns {import('express').Response}
 */
const handleDbError = (error, res) => {
  if (error.code === '23505') {
    return res.status(409).json({ msg: 'Ya existe un árbitro con ese teléfono o email' });
  }
  if (error.code === '23001' || error.code === '23503') {
    return res.status(409).json({
      msg: 'No se puede borrar: el árbitro tiene designaciones. Márcalo como inactivo',
    });
  }
  console.error(error);
  return res.status(500).json({ msg: 'Error en el servidor' });
};

/**
 * GET /api/arbitros?page=1&limit=10
 * Lista los árbitros paginados. Si no llegan page o limit, usa 1 y 10.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getAllArbitros = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = matchedData(req, { locations: ['query'] });
    const offset = (page - 1) * limit;

    const [arbitros, total] = await Promise.all([
      arbitrosModel.getAllArbitros(limit, offset),
      arbitrosModel.countArbitros(),
    ]);

    res.status(200).json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      arbitros,
    });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/arbitros/:id
 * Devuelve un árbitro o 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getArbitroById = async (req, res) => {
  try {
    const arbitro = await arbitrosModel.getArbitroById(req.params.id);
    if (!arbitro) {
      return res.status(404).json({ msg: 'Árbitro no encontrado' });
    }
    res.status(200).json(arbitro);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * POST /api/arbitros
 * Crea un árbitro con los datos del body.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const createArbitro = async (req, res) => {
  try {
    const arbitro = await arbitrosModel.createArbitro(req.body);
    res.status(201).json({ msg: 'Árbitro creado', arbitro });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * PUT /api/arbitros/:id
 * Actualiza todos los campos de un árbitro o responde 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const updateArbitro = async (req, res) => {
  try {
    const arbitro = await arbitrosModel.updateArbitro(req.params.id, req.body);
    if (!arbitro) {
      return res.status(404).json({ msg: 'Árbitro no encontrado' });
    }
    res.status(200).json({ msg: 'Árbitro actualizado', arbitro });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * DELETE /api/arbitros/:id
 * Borra un árbitro, o responde 404 si no existe o 409 si tiene designaciones.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const deleteArbitro = async (req, res) => {
  try {
    const arbitro = await arbitrosModel.deleteArbitro(req.params.id);
    if (!arbitro) {
      return res.status(404).json({ msg: 'Árbitro no encontrado' });
    }
    res.status(200).json({ msg: 'Árbitro borrado', arbitro });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/arbitros/:id/designaciones
 * Vista con JOIN: la "agenda" de un árbitro.
 * - El árbitro no existe → 404.
 * - Existe pero no tiene designaciones → 200 con designaciones: [].
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getDesignacionesDeArbitro = async (req, res) => {
  try {
    // Las dos consultas no dependen una de otra: se lanzan a la vez
    const [arbitro, designaciones] = await Promise.all([
      arbitrosModel.getArbitroById(req.params.id),
      arbitrosModel.getDesignacionesDeArbitro(req.params.id),
    ]);
    if (!arbitro) {
      return res.status(404).json({ msg: 'Árbitro no encontrado' });
    }
    res.status(200).json({ arbitro, total: designaciones.length, designaciones });
  } catch (error) {
    handleDbError(error, res);
  }
};

module.exports = {
  getAllArbitros,
  getArbitroById,
  createArbitro,
  updateArbitro,
  deleteArbitro,
  getDesignacionesDeArbitro,
};