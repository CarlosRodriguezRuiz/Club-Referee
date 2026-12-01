/**
 * @file Conexión a PostgreSQL mediante un Pool de `pg`.
 * Los datos de conexión se leen del fichero .env.
 */
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : false, // BBDD local (false) o en la nube (true)
});

module.exports = pool;
