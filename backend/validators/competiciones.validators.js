/**
 * @file Reglas de validación de competiciones con express-validator.
 * Cada export es un array de middlewares que termina en validateFields.
 */
const { body } = require('express-validator');
const validateFields = require('../middlewares/validateFields');
const { temporadaRegex } = require('../utils/regex');
const { validateId } = require('./common.validators'); // se reexporta para las rutas

/** Tipos de competición permitidos (los mismos que el CHECK de la tabla). */
const TIPOS_COMPETICION = ['liga', 'torneo'];

/**
 * Valida el body de una competición (POST y PUT).
 * Todos los campos son opcionales: tipo toma 'liga' por defecto.
 */
const validateCompeticion = [
  body('nombre')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres'),
  body('tipo')
    .optional({ values: 'falsy' })
    .trim()
    .toLowerCase()
    .isIn(TIPOS_COMPETICION).withMessage(`El tipo debe ser: ${TIPOS_COMPETICION.join(' o ')}`),
  body('temporada')
    .optional({ values: 'falsy' })
    .trim()
    .matches(temporadaRegex).withMessage('La temporada debe ser un año (2026) o dos seguidos (2026-2027)')
    .bail()
    .custom((temporada) => {
      if (!temporada.includes('-')) return true; // un solo año: no hay nada más que comprobar
      const [inicio, fin] = temporada.split('-').map(Number);
      return fin === inicio + 1;
    }).withMessage('El segundo año de la temporada debe ser el siguiente al primero (ej. 2026-2027)'),
  validateFields,
];

module.exports = {
  validateId,
  validateCompeticion,
};
