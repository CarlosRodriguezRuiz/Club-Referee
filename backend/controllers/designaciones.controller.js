/**
 * @file Controlador de designaciones: recibe la petición, llama al modelo y responde.
 * Traduce los errores de PostgreSQL a códigos HTTP.
 */
const { matchedData } = require('express-validator');
const designacionesModel = require('../models/designaciones.model');

/**
 * Mensajes según la restricción que ha fallado.
 * pg devuelve en error.constraint el nombre de la restricción, así distinguimos
 * dos errores con el mismo código (por ejemplo, los dos 23505).
 */
const MENSAJES_RESTRICCION = {
  // 23505 unique_violation → 409
  designaciones_id_turno_id_arbitro_key: 'Ese árbitro ya está designado en este turno',
  designacion_turno_rol_activa: 'Ese rol ya está cubierto en este turno',
  // 23503 foreign_key_violation → 400
  designaciones_id_turno_fkey: 'El turno indicado no existe',
  designaciones_id_arbitro_fkey: 'El árbitro indicado no existe',
};

/**
 * Responde al cliente según el error de PostgreSQL.
 * - 23505 (unique_violation): árbitro repetido en el turno o rol ya cubierto → 409.
 * - 23503 (foreign_key_violation): el turno o el árbitro no existen → 400.
 * - 23514 (check_violation): rol o estado fuera de los permitidos → 400.
 *   No debería ocurrir porque los validadores lo comprueban antes; es la segunda red de seguridad.
 * - Cualquier otro error → 500.
 * @param {Error & {code?: string, constraint?: string}} error - Error lanzado por pg.
 * @param {import('express').Response} res
 * @returns {import('express').Response}
 */
const handleDbError = (error, res) => {
  const msg = MENSAJES_RESTRICCION[error.constraint];
  if (error.code === '23505') {
    return res.status(409).json({ msg: msg || 'La designación está duplicada' });
  }
  if (error.code === '23503') {
    return res.status(400).json({ msg: msg || 'El turno o el árbitro indicado no existe' });
  }
  if (error.code === '23514') {
    return res.status(400).json({ msg: 'Algún dato de la designación no es válido' });
  }
  console.error(error);
  return res.status(500).json({ msg: 'Error en el servidor' });
};

/**
 * GET /api/designaciones  ·  GET /api/designaciones?turno=1
 * Lista todas las designaciones o, si llega el filtro, solo las de ese turno.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getAllDesignaciones = async (req, res) => {
  try {
    // En Express 5 req.query no se puede modificar: el valor ya convertido a número está en matchedData
    const { turno } = matchedData(req, { locations: ['query'] });
    const designaciones = turno
      ? await designacionesModel.getDesignacionesByTurno(turno)
      : await designacionesModel.getAllDesignaciones();
    res.status(200).json(designaciones);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/designaciones/:id
 * Devuelve una designación o 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getDesignacionById = async (req, res) => {
  try {
    const designacion = await designacionesModel.getDesignacionById(req.params.id);
    if (!designacion) {
      return res.status(404).json({ msg: 'Designación no encontrada' });
    }
    res.status(200).json(designacion);
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * POST /api/designaciones
 * Crea una designación en estado 'sin_avisar'.
 * id_admin sale del token (req.admin, lo pone verifiedToken), NUNCA del body:
 * si viniera del body, cualquiera podría firmar como otro admin.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const createDesignacion = async (req, res) => {
  try {
    const designacion = await designacionesModel.createDesignacion(req.body, req.admin.id_admin);
    res.status(201).json({ msg: 'Designación creada', designacion });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * PUT /api/designaciones/:id
 * Edita turno, árbitro, rol y hora de llegada, o responde 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const updateDesignacion = async (req, res) => {
  try {
    const designacion = await designacionesModel.updateDesignacion(req.params.id, req.body);
    if (!designacion) {
      return res.status(404).json({ msg: 'Designación no encontrada' });
    }
    res.status(200).json({ msg: 'Designación actualizada', designacion });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * PATCH /api/designaciones/:id/estado
 * Cambia solo el estado (y el motivo si se rechaza), o responde 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const updateEstadoDesignacion = async (req, res) => {
  try {
    const designacion = await designacionesModel.updateEstadoDesignacion(req.params.id, req.body);
    if (!designacion) {
      return res.status(404).json({ msg: 'Designación no encontrada' });
    }
    res.status(200).json({ msg: `Designación marcada como ${designacion.estado}`, designacion });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * DELETE /api/designaciones/:id
 * Borra una designación o responde 404 si no existe.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const deleteDesignacion = async (req, res) => {
  try {
    const designacion = await designacionesModel.deleteDesignacion(req.params.id);
    if (!designacion) {
      return res.status(404).json({ msg: 'Designación no encontrada' });
    }
    res.status(200).json({ msg: 'Designación borrada', designacion });
  } catch (error) {
    handleDbError(error, res);
  }
};

/**
 * GET /api/designaciones/detalle?fecha=&competicion=&sede=&estado=&arbitro=&page=&limit=
 * Vista con JOIN: designaciones con turno, sede, competición y árbitro legibles,
 * con filtros opcionales combinables y paginación.
 * @async
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const getDesignacionesDetalle = async (req, res) => {
  try {
    // matchedData: valores ya validados y convertidos (en Express 5 req.query no se modifica)
    const { page = 1, limit = 10, ...filtros } = matchedData(req, { locations: ['query'] });
    const offset = (page - 1) * limit;
    const { total, designaciones } = await designacionesModel.getDesignacionesDetalle(filtros, limit, offset);
    res.status(200).json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      filtros, // devuelve los filtros aplicados: útil para el front y para depurar
      designaciones,
    });
  } catch (error) {
    handleDbError(error, res);
  }
};

module.exports = {
  getDesignacionesDetalle,
  getAllDesignaciones,
  getDesignacionById,
  createDesignacion,
  updateDesignacion,
  updateEstadoDesignacion,
  deleteDesignacion,
};
