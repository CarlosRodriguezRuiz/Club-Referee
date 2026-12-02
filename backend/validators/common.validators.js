/**
 * @file Reglas de validación compartidas por todos los recursos.
 */
const { param } = require('express-validator');
const validateFields = require('../middlewares/validateFields');

/**
 * Valida que :id sea un entero positivo.
 * Se usa en GET /:id, PUT /:id y DELETE /:id de cualquier recurso.
 */
const validateId = [
  param('id')
    .isInt({ min: 1 }).withMessage('El id debe ser un número entero positivo')
    .toInt(),
  validateFields,
];

module.exports = {
  validateId,
};
