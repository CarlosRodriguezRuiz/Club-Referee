/**
 * @file Conexión a PostgreSQL mediante un Pool de `pg`.
 * Los datos de conexión se leen del fichero .env.
 */
const { Pool, types } = require('pg');
require('dotenv').config({ quiet: true });

// Las columnas timestamp (código 1114) se devuelven como texto tal cual están en la BD
// ("2026-12-05 10:00:00"). Sin esto, pg las convierte a Date y al pasarlas a JSON
// salen en UTC (09:00Z), una o dos horas menos que la hora real del turno.
types.setTypeParser(1114, (valor) => valor);

const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : false, // BBDD local (false) o en la nube (true)
});

module.exports = pool;
