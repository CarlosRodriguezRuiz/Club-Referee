/**
 * @file Logger de peticiones HTTP con morgan.
 * Añade el token :body para ver lo que llega en POST y PUT.
 */
const morgan = require('morgan');

morgan.token('body', (req) => JSON.stringify(req.body || {}));

module.exports = morgan;
