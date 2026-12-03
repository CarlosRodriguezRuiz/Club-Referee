/**
 * @file Seeder del admin: crea (o actualiza) el admin inicial con la contraseña hasheada con bcrypt.
 * Los datos salen del .env (ADMIN_NOMBRE, ADMIN_EMAIL, ADMIN_PASSWORD): la contraseña
 * nunca se escribe en el código ni se sube a GitHub.
 *
 * Uso (desde la carpeta backend):  npm run seed
 */
require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const pool = require('../config/db_pgsql');
const { executeQuery } = require('../utils/dbHelper');
const queries = require('../models/queries');

/** Coste de bcrypt: 10 rondas ≈ 50 ms por hash. Más alto = más seguro pero más lento. */
const SALT_ROUNDS = 10;

/**
 * Lee los datos del .env, hashea la contraseña y guarda el admin.
 * @async
 * @returns {Promise<void>}
 */
const seedAdmin = async () => {
  const { ADMIN_NOMBRE, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  // Comprobaciones antes de tocar la base de datos
  if (!ADMIN_NOMBRE || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Faltan ADMIN_NOMBRE, ADMIN_EMAIL o ADMIN_PASSWORD en el .env');
  }
  if (ADMIN_PASSWORD.length < 8) {
    throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres');
  }

  // bcrypt genera la sal y la guarda dentro del propio hash
  const hash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);

  const result = await executeQuery(queries.upsertAdmin, [ADMIN_NOMBRE, ADMIN_EMAIL.toLowerCase(), hash]);
  const admin = result.rows[0];

  // Nunca se muestra la contraseña ni el hash: solo quién se ha guardado
  console.log(`✅ Admin guardado: id ${admin.id_admin} · ${admin.nombre} · ${admin.email}`);
};

seedAdmin()
  .catch((error) => {
    console.error('❌ Error en el seeder:', error.message);
    process.exitCode = 1; // termina con código de error, sin cortar el finally
  })
  .finally(() => pool.end()); // cierra el pool: si no, el script se quedaría colgado
