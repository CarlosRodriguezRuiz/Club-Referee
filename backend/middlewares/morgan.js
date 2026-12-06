/**
 * @file Logger de peticiones HTTP con morgan.
 * Añade el token :body para ver lo que llega en POST y PUT.
 */
const morgan = require('morgan');

// La contraseña nunca se escribe en el log: se sustituye por asteriscos
morgan.token('body', (req) => {
  const body = { ...(req.body || {}) };
  if (body.password) body.password = '***';
  return JSON.stringify(body);
});

module.exports = morgan;
