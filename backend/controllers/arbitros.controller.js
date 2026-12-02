/**
 * @file Controlador de árbitros: recibe la petición, llama al modelo y responde.
 * Traduce los errores de PostgreSQL a códigos HTTP.
 */
const arbitrosModel = require('../models/arbitros.model');

/**
 * Responde al cliente según el error de PostgreSQL.
 * - 23505 (unique_violation): teléfono o email repetido → 409.
 * - 23503 (foreign_key_violation): el árbitro tiene designaciones → 409.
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
 * GET /api/arbitros
 * Lista todos los árbitros.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getAllArbitros = async (req, res) => {
  try {
    const arbitros = await arbitrosModel.getAllArbitros();
    res.status(200).json(arbitros);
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

module.exports = {
  getAllArbitros,
  getArbitroById,
  createArbitro,
  updateArbitro,
  deleteArbitro,
};