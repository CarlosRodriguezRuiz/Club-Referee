/**
 * @file Función auxiliar para ejecutar consultas SQL contra PostgreSQL.
 * Centraliza el patrón connect → query → release para no repetirlo en cada modelo.
 */
const pool = require('../config/db_pgsql');

/**
 * Ejecuta una consulta SQL parametrizada usando un cliente del pool.
 * El cliente se libera siempre en el finally, haya error o no.
 * Si la consulta falla, el error sube hasta el controlador, que es quien lo gestiona.
 * @async
 * @param {string} query - Consulta SQL con marcadores $1, $2...
 * @param {Array} [params=[]] - Valores que sustituyen a los marcadores.
 * @returns {Promise<import('pg').QueryResult>} Resultado de pg (las filas están en .rows).
 */
const executeQuery = async (query, params = []) => {
  const client = await pool.connect();
  try {
    const result = await client.query(query, params);
    return result;
  } finally {
    client.release();
  }
};

module.exports = { executeQuery };