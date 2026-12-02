/**
 * @file Reglas de validación de árbitros con express-validator.
 * Cada export es un array de middlewares que termina en validateFields,
 * así en las rutas basta con poner un solo nombre delante del controlador.
 */
const { param, body, query } = require('express-validator');
const validateFields = require('../middlewares/validateFields');
const { telefonoRegex, emailRegex } = require('../utils/regex');

/**
 * Valida que :id sea un entero positivo.
 * Se usa en GET /:id, PUT /:id y DELETE /:id.
 */
const validateId = [
  param('id')
    .isInt({ min: 1 }).withMessage('El id debe ser un número entero positivo')
    .toInt(),
  validateFields,
];

/**
 * Valida el body de un árbitro (POST y PUT).
 * Obligatorios: nombre, apellidos y telefono. El resto es opcional.
 */
const validateArbitro = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 60 }).withMessage('El nombre no puede superar 60 caracteres'),
  body('apellidos')
    .trim()
    .notEmpty().withMessage('Los apellidos son obligatorios')
    .isLength({ max: 30 }).withMessage('Los apellidos no pueden superar 30 caracteres'),
  body('telefono')
    .trim()
    .notEmpty().withMessage('El teléfono es obligatorio')
    .matches(telefonoRegex).withMessage('El teléfono debe tener 9 dígitos y empezar por 6, 7, 8 o 9'),
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 40 }).withMessage('El email no puede superar 40 caracteres')
    .matches(emailRegex).withMessage('El email no tiene un formato válido'),
  body('municipio')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 25 }).withMessage('El municipio no puede superar 25 caracteres'),
  body('tiene_coche')
    .optional()
    .isBoolean({ strict: true }).withMessage('tiene_coche debe ser true o false')
    .toBoolean(true),
  body('activo')
    .optional()
    .isBoolean({ strict: true }).withMessage('activo debe ser true o false')
    .toBoolean(true),
  validateFields,
];

/**
 * Valida los parámetros de paginación del listado.
 * Ambos opcionales: si no llegan, el controlador usa page=1 y limit=10.
 */
const validatePaginacion = [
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
  validateId,
  validateArbitro,
  validatePaginacion,
};