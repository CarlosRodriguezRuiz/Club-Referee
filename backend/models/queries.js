/**
 * @file Consultas SQL de la aplicación.
 * Cada consulta es una constante con marcadores $1, $2... que rellena el modelo.
 */

// ==================== ÁRBITROS ====================

/** Lista una página de árbitros ordenados por apellidos y nombre. $1 = limit, $2 = offset */
const getAllArbitros = `
  SELECT id_arbitro, nombre, apellidos, telefono, email, municipio, tiene_coche, activo
  FROM arbitros
  ORDER BY apellidos, nombre, id_arbitro
  LIMIT $1 OFFSET $2;`;

/** Cuenta el total de árbitros (para calcular el número de páginas). */
const countArbitros = `
  SELECT COUNT(*)::int AS total
  FROM arbitros;`;

/** Obtiene un árbitro por su id. $1 = id_arbitro */
const getArbitroById = `
  SELECT id_arbitro, nombre, apellidos, telefono, email, municipio, tiene_coche, activo
  FROM arbitros
  WHERE id_arbitro = $1;`;

/** Crea un árbitro y devuelve la fila creada. $1..$6 = nombre, apellidos, telefono, email, municipio, tiene_coche */
const createArbitro = `
  INSERT INTO arbitros (nombre, apellidos, telefono, email, municipio, tiene_coche)
  VALUES ($1, $2, $3, $4, $5, $6)
  RETURNING *;`;

/** Actualiza todos los campos de un árbitro. $1..$7 = campos, $8 = id_arbitro */
const updateArbitro = `
  UPDATE arbitros
  SET nombre = $1,
      apellidos = $2,
      telefono = $3,
      email = $4,
      municipio = $5,
      tiene_coche = $6,
      activo = $7
  WHERE id_arbitro = $8
  RETURNING *;`;

/** Borra un árbitro y devuelve la fila borrada. $1 = id_arbitro */
const deleteArbitro = `
  DELETE FROM arbitros
  WHERE id_arbitro = $1
  RETURNING *;`;

module.exports = {
  getAllArbitros,
  countArbitros,
  getArbitroById,
  createArbitro,
  updateArbitro,
  deleteArbitro,
};