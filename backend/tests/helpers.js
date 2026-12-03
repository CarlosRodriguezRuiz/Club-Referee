/**
 * @file Utilidades compartidas por los tests.
 *
 * Los tests usan la MISMA base de datos que el desarrollo: cada test crea sus propios
 * datos y los borra al final (afterAll), así la BD queda como estaba.
 */
require('dotenv').config({ quiet: true });
const jwt = require('jsonwebtoken');

/**
 * Cabecera Authorization con un token válido del admin 1 (Rubén).
 * Se firma aquí con la misma clave que usa el servidor, así los tests de los CRUD
 * no dependen de la contraseña del .env (el login de verdad se prueba en auth.test.js).
 * @returns {{ Authorization: string }}
 */
const authHeader = () => {
  const token = jwt.sign(
    { id_admin: 1, nombre: 'Rubén', email: 'ruben@clubreferee.es' },
    process.env.ULTRA_SECRET_KEY,
    { expiresIn: '5m' },
  );
  return { Authorization: `Bearer ${token}` };
};

/**
 * Teléfono aleatorio válido (9 dígitos, empieza por 6) para no chocar con el UNIQUE.
 * @returns {string}
 */
const telefonoAleatorio = () => `6${String(Math.floor(Math.random() * 1e8)).padStart(8, '0')}`;

/** Un id que seguro que no existe. */
const ID_INEXISTENTE = 999999;

module.exports = { authHeader, telefonoAleatorio, ID_INEXISTENTE };
