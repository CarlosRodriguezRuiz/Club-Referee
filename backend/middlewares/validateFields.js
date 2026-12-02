/**
 * @file Middleware que comprueba el resultado de los validadores de express-validator.
 * Se coloca en la ruta después de las reglas y antes del controlador.
 */
const { validationResult } = require('express-validator');

/**
 * Si alguna regla ha fallado, responde 400 con la lista de errores.
 * Si todo es correcto, pasa al siguiente middleware (el controlador).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const validateFields = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      msg: 'Datos no válidos',
      errors: errors.array().map(({ path, msg }) => ({ campo: path, msg })),
    });
  }
  next();
};

module.exports = validateFields;