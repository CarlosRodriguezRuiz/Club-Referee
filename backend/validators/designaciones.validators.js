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

module.exports = {
  validateId,
  validateDesignacion,
  validateEstado,
  validateFiltroDesignaciones,
};
