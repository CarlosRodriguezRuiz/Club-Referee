/**
 * @file Reglas de validación de turnos con express-validator.
 * Cada export es un array de middlewares que termina en validateFields.
 */
const { body, query } = require('express-validator');
const validateFields = require('../middlewares/validateFields');
const { validateId } = require('./common.validators'); // se reexporta para las rutas

/**
 * Valida el body de un turno (POST y PUT).
 * Obligatorios: inicio, fin e id_sede. Formato de fecha: "2026-12-13T09:00".
 * Las fechas se dejan como texto (no se convierten a Date) para no cambiar la hora por la zona horaria.
 * Que la sede exista no se comprueba aquí: lo hace la FK de la tabla (error 23503).
 */
const validateTurno = [
  body('inicio')
    .exists({ values: 'falsy' }).withMessage('La fecha y hora de inicio es obligatoria')
    .bail()
    .isISO8601({ strict: true }).withMessage('inicio debe ser una fecha válida (ej. 2026-12-13T09:00)'),
  body('fin')
    .exists({ values: 'falsy' }).withMessage('La fecha y hora de fin es obligatoria')
    .bail()
    .isISO8601({ strict: true }).withMessage('fin debe ser una fecha válida (ej. 2026-12-13T14:00)')
    .bail()
    // Compara dos campos: el segundo parámetro del custom da acceso a req (y a todo el body)
    .custom((fin, { req }) => {
      const inicio = new Date(req.body.inicio);
      if (Number.isNaN(inicio.getTime())) return true; // inicio no válido: ese error ya lo da su regla
      return new Date(fin) > inicio;
    })
    .withMessage('El fin del turno debe ser posterior al inicio'),
  body('campo')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 30 }).withMessage('El campo no puede superar 30 caracteres'),
  body('n_partidos')
    .optional({ values: 'null' }) // 'falsy' no sirve: se saltaría el 0, que debe dar error
    .isInt({ min: 1 }).withMessage('n_partidos debe ser un entero mayor que 0')
    .toInt(),
  body('id_sede')
    .exists({ values: 'falsy' }).withMessage('La sede es obligatoria')
    .bail()
    .isInt({ min: 1 }).withMessage('id_sede debe ser un entero positivo')
    .toInt(),
  validateFields,
];

/**
 * Valida el filtro opcional del listado: GET /api/turnos?sede=1
 * Si no llega, el controlador devuelve todos los turnos.
 */
const validateFiltroTurnos = [
  query('sede')
    .optional()
    .isInt({ min: 1 }).withMessage('sede debe ser un entero positivo')
    .toInt(),
  validateFields,
];

module.exports = {
  validateId,
  validateTurno,
  validateFiltroTurnos,
};
