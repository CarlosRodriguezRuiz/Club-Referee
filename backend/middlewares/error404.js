/**
 * Middleware para las rutas que no existen.
 * Se coloca al final de app.js, después de todas las rutas.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
const error404 = (req, res) => {
  res.status(404).json({ msg: 'Ruta no encontrada' });
};

module.exports = error404;
