/**
 * @file Modelo de admins: ejecuta las consultas SQL de la tabla admins.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require('../utils/dbHelper');
const queries = require('./queries');

/**
 * Busca un admin por su email (para el login).
 * Devuelve también el hash de la contraseña: solo para compararlo, nunca para enviarlo.
 * @async
 * @param {string} email - Email del admin, en minúsculas.
 * @returns {Promise<{id_admin: number, nombre: string, email: string, password: string}|undefined>}
 *   El admin, o undefined si no existe.
 */
const getAdminByEmail = async (email) => {
  const result = await executeQuery(queries.getAdminByEmail, [email]);
  return result.rows[0];
};

module.exports = {
  getAdminByEmail,
};
