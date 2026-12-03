/**
 * @file Reglas de validación del login con express-validator.
 */
const { body } = require('express-validator');
const validateFields = require('../middlewares/validateFields');
const { emailRegex } = require('../utils/regex');

/**
 * Valida el body de POST /api/auth/login.
 * Solo comprueba el formato: si el email existe y la contraseña es correcta lo decide el controlador.
 */
const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('El email es obligatorio')
    .bail()
    .toLowerCase() // el seeder guarda el email en minúsculas: así "Ruben@..." también entra
    .matches(emailRegex).withMessage('El email no tiene un formato válido'),
  body('password')
    // Sin trim: un espacio puede ser parte de la contraseña
    .notEmpty().withMessage('La contraseña es obligatoria'),
  validateFields,
];

module.exports = {
  validateLogin,
};
