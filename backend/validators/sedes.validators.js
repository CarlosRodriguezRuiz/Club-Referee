/**
 * @file Reglas de validación de sedes con express-validator.
 * Cada export es un array de middlewares que termina en validateFields.
 */
const { body, query } = require('express-validator');
const validateFields = require('../middlewares/validateFields');
const { validateId } = require('./common.validators'); // se reexporta para las rutas

/**
 * Valida el body de una sede (POST y PUT).
 * Obligatorios: nombre e id_competicion. num_campos vale 1 por defecto.
 * Que la competición exista no se comprueba aquí: lo hace la FK de la tabla (error 23503).
 */
const validateSede = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres'),
  body('direccion')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 150 }).withMessage('La dirección no puede superar 150 caracteres'),
  body('municipio')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 60 }).withMessage('El municipio no puede superar 60 caracteres'),
  body('num_campos')
    .optional({ values: 'null' }) // 'falsy' no sirve aquí: se saltaría el 0, que debe dar error
    .isInt({ min: 1 }).withMessage('num_campos debe ser un entero mayor que 0')
    .toInt(),
  body('id_competicion')
    .exists({ values: 'falsy' }).withMessage('La competición es obligatoria')
    .bail()
    .isInt({ min: 1 }).withMessage('id_competicion debe ser un entero positivo')
    .toInt(),
  validateFields,
];

/**
 * Valida el filtro opcional del listado: GET /api/sedes?competicion=1
 * Si no llega, el controlador devuelve todas las sedes.
 */
const validateFiltroSedes = [
  query('competicion')
    .optional()
    .isInt({ min: 1 }).withMessage('competicion debe ser un entero positivo')
    .toInt(),
  validateFields,
];

module.exports = {
  validateId,
  validateSede,
  validateFiltroSedes,
};
