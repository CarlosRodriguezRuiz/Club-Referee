/**
 * @file Reglas de validación de designaciones con express-validator.
 * Cada export es un array de middlewares que termina en validateFields.
 */
const { body, query } = require('express-validator');
const validateFields = require('../middlewares/validateFields');
const { horaRegex } = require('../utils/regex');
const { validateId } = require('./common.validators'); // se reexporta para las rutas

/** Roles permitidos (los mismos que el CHECK de la tabla). */
const ROLES = ['Árbitro 1', 'Árbitro 2'];

/** Estados permitidos (los mismos que el CHECK de la tabla). */
const ESTADOS = ['sin_avisar', 'avisada', 'confirmada', 'rechazada'];

/**
 * Valida el body de una designación (POST y PUT).
 * Obligatorios: id_turno e id_arbitro. rol vale 'Árbitro 1' por defecto.
 * El estado NO se valida aquí: se cambia con PATCH /:id/estado.
 * Que el turno y el árbitro existan lo comprueban las FK de la tabla (error 23503).
 */
const validateDesignacion = [
  body('id_turno')
    .exists({ values: 'falsy' }).withMessage('El turno es obligatorio')
    .bail()
    .isInt({ min: 1 }).withMessage('id_turno debe ser un entero positivo')
    .toInt(),
  body('id_arbitro')
    .exists({ values: 'falsy' }).withMessage('El árbitro es obligatorio')
    .bail()
    .isInt({ min: 1 }).withMessage('id_arbitro debe ser un entero positivo')
    .toInt(),
  body('rol')
    .optional({ values: 'falsy' })
    .trim()
    .isIn(ROLES).withMessage(`El rol debe ser: ${ROLES.join(' o ')}`),
  body('hora_llegada')
    .optional({ values: 'falsy' })
    .trim()
    .matches(horaRegex).withMessage('hora_llegada debe tener formato HH:MM (ej. 09:30)'),
  validateFields,
];

/**
 * Valida el body de PATCH /:id/estado.
 * Regla de negocio: si se rechaza, el motivo es obligatorio.
 */
const validateEstado = [
  body('estado')
    .exists({ values: 'falsy' }).withMessage('El estado es obligatorio')
    .bail()
    .trim()
    .toLowerCase()
    .isIn(ESTADOS).withMessage(`El estado debe ser: ${ESTADOS.join(', ')}`),
  // Dos cadenas separadas para el mismo campo: .optional() afecta a TODA la cadena aunque
  // se ponga al final, así que si estuviera junto al custom() este no se ejecutaría
  // cuando el motivo no llega (justo el caso que queremos detectar).
  body('motivo_rechazo')
    // Mira otro campo del body, igual que fin/inicio en turnos
    .custom((motivo, { req }) => {
      if (req.body.estado !== 'rechazada') return true; // solo se exige al rechazar (estado ya saneado arriba)
      return typeof motivo === 'string' && motivo.trim() !== '';
    })
    .withMessage('Si la designación se rechaza, el motivo es obligatorio'),
  body('motivo_rechazo')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 255 }).withMessage('El motivo no puede superar 255 caracteres'),
  validateFields,
];

/**
 * Valida el filtro opcional del listado: GET /api/designaciones?turno=1
 * Si no llega, el controlador devuelve todas.
 */
const validateFiltroDesignaciones = [
  query('turno')
    .optional()
    .isInt({ min: 1 }).withMessage('turno debe ser un entero positivo')
    .toInt(),
  validateFields,
];

/**
 * Valida los filtros y la paginación de la vista GET /api/designaciones/detalle.
 * Todo opcional: sin filtros devuelve todas, paginadas (page=1, limit=10 por defecto).
 */
const validateFiltrosDetalle = [
  query('fecha')
    .optional()
    .isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('fecha debe tener formato YYYY-MM-DD (ej. 2026-12-05)'),
  query('competicion')
    .optional()
    .isInt({ min: 1 }).withMessage('competicion debe ser un entero positivo')
    .toInt(),
  query('sede')
    .optional()
    .isInt({ min: 1 }).withMessage('sede debe ser un entero positivo')
    .toInt(),
  query('estado')
    .optional()
    .trim()
    .toLowerCase()
    .isIn(ESTADOS).withMessage(`estado debe ser: ${ESTADOS.join(', ')}`),
  query('arbitro')
    .optional()
    .isInt({ min: 1 }).withMessage('arbitro debe ser un entero positivo')
    .toInt(),
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('page debe ser un entero mayor o igual que 1')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('limit debe ser un entero entre 1 y 100')
    .toInt(),
  validateFields,
];

module.exports = {
  validateFiltrosDetalle,
  validateId,
  validateDesignacion,
  validateEstado,
  validateFiltroDesignaciones,
};
