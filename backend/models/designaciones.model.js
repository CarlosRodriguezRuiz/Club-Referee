/**
 * @file Modelo de designaciones: ejecuta las consultas SQL de la tabla designaciones.
 * Solo habla con la base de datos; los códigos HTTP y los errores los gestiona el controlador.
 */
const { executeQuery } = require('../utils/dbHelper');
const queries = require('./queries');

/**
 * Obtiene todas las designaciones.
 * @async
 * @returns {Promise<Array<Object>>} Lista de designaciones.
 */
const getAllDesignaciones = async () => {
  const result = await executeQuery(queries.getAllDesignaciones);
  return result.rows;
};

/**
 * Obtiene las designaciones de un turno.
 * @async
 * @param {number} idTurno - id_turno.
 * @returns {Promise<Array<Object>>} Lista de designaciones (vacía si no tiene o no existe).
 */
const getDesignacionesByTurno = async (idTurno) => {
  const result = await executeQuery(queries.getDesignacionesByTurno, [idTurno]);
  return result.rows;
};

/**
 * Obtiene una designación por su id.
 * @async
 * @param {number} id - id_designacion.
 * @returns {Promise<Object|undefined>} La designación, o undefined si no existe.
 */
const getDesignacionById = async (id) => {
  const result = await executeQuery(queries.getDesignacionById, [id]);
  return result.rows[0];
};

/**
 * Crea una designación en estado 'sin_avisar'.
 * @async
 * @param {Object} designacion - Datos de la designación.
 * @param {number} designacion.id_turno
 * @param {number} designacion.id_arbitro
 * @param {string} [designacion.rol='Árbitro 1'] - 'Árbitro 1' o 'Árbitro 2'.
 * @param {string} [designacion.hora_llegada] - "HH:MM".
 * @param {number|null} [idAdmin=null] - Admin que la crea. Cuando haya login saldrá del token.
 * @returns {Promise<Object>} La designación creada.
 */
const createDesignacion = async ({ id_turno, id_arbitro, rol, hora_llegada }, idAdmin = null) => {
  const result = await executeQuery(queries.createDesignacion, [
    id_turno,
    id_arbitro,
    idAdmin,
    rol || 'Árbitro 1', // "" o undefined → 'Árbitro 1' (el DEFAULT no se aplica si mandamos la columna)
    hora_llegada || null,
  ]);
  return result.rows[0];
};

/**
 * Edita turno, árbitro, rol y hora de llegada de una designación (el estado no se toca).
 * @async
 * @param {number} id - id_designacion.
 * @param {Object} designacion - Datos completos.
 * @param {number} designacion.id_turno
 * @param {number} designacion.id_arbitro
 * @param {string} [designacion.rol='Árbitro 1']
 * @param {string} [designacion.hora_llegada]
 * @returns {Promise<Object|undefined>} La designación actualizada, o undefined si no existe.
 */
const updateDesignacion = async (id, { id_turno, id_arbitro, rol, hora_llegada }) => {
  const result = await executeQuery(queries.updateDesignacion, [
    id_turno,
    id_arbitro,
    rol || 'Árbitro 1',
    hora_llegada || null,
    id,
  ]);
  return result.rows[0];
};

/**
 * Cambia el estado de una designación.
 * El motivo solo se guarda si se rechaza; con cualquier otro estado se borra.
 * @async
 * @param {number} id - id_designacion.
 * @param {Object} datos
 * @param {string} datos.estado - 'sin_avisar', 'avisada', 'confirmada' o 'rechazada'.
 * @param {string} [datos.motivo_rechazo] - Obligatorio si estado es 'rechazada'.
 * @returns {Promise<Object|undefined>} La designación actualizada, o undefined si no existe.
 */
const updateEstadoDesignacion = async (id, { estado, motivo_rechazo }) => {
  const motivo = estado === 'rechazada' ? motivo_rechazo : null;
  const result = await executeQuery(queries.updateEstadoDesignacion, [estado, motivo, id]);
  return result.rows[0];
};

/**
 * Borra una designación.
 * @async
 * @param {number} id - id_designacion.
 * @returns {Promise<Object|undefined>} La designación borrada, o undefined si no existía.
 */
const deleteDesignacion = async (id) => {
  const result = await executeQuery(queries.deleteDesignacion, [id]);
  return result.rows[0];
};

/**
 * Vista: designaciones con datos legibles (JOIN de 5 tablas), filtros opcionales y paginación.
 * El WHERE se construye según los filtros que lleguen. Los valores NUNCA se meten en el texto
 * del SQL: cada filtro añade un marcador $n y su valor va al array (evita la inyección SQL).
 * @async
 * @param {Object} filtros - Todos opcionales.
 * @param {string} [filtros.fecha] - "2026-12-05": turnos que empiezan ese día.
 * @param {number} [filtros.competicion] - id_competicion.
 * @param {number} [filtros.sede] - id_sede.
 * @param {string} [filtros.estado] - 'sin_avisar', 'avisada', 'confirmada' o 'rechazada'.
 * @param {number} [filtros.arbitro] - id_arbitro.
 * @param {number} limit - Filas por página.
 * @param {number} offset - Filas que se saltan.
 * @returns {Promise<{total: number, designaciones: Array<Object>}>}
 */
const getDesignacionesDetalle = async (filtros, limit, offset) => {
  const condiciones = [];
  const valores = [];

  // Cada filtro: guardo el valor y uso su posición en el array como número del marcador
  const añadir = (condicion, valor) => {
    valores.push(valor);
    condiciones.push(condicion.replace('?', `$${valores.length}`));
  };

  if (filtros.fecha) añadir('t.inicio::date = ?', filtros.fecha); // ::date quita la hora
  if (filtros.competicion) añadir('c.id_competicion = ?', filtros.competicion);
  if (filtros.sede) añadir('s.id_sede = ?', filtros.sede);
  if (filtros.estado) añadir('d.estado = ?', filtros.estado);
  if (filtros.arbitro) añadir('a.id_arbitro = ?', filtros.arbitro);

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

  // El COUNT lleva el MISMO FROM y WHERE: si no, totalPages no cuadraría con los filtros
  const sqlTotal = `SELECT COUNT(*)::int AS total ${queries.FROM_DESIGNACIONES_DETALLE} ${where};`;
  const sqlDatos = `${queries.SELECT_DESIGNACIONES_DETALLE} ${queries.FROM_DESIGNACIONES_DETALLE} ${where}
    ORDER BY t.inicio, d.rol, d.id_designacion
    LIMIT $${valores.length + 1} OFFSET $${valores.length + 2};`;

  const [resTotal, resDatos] = await Promise.all([
    executeQuery(sqlTotal, valores),
    executeQuery(sqlDatos, [...valores, limit, offset]),
  ]);

  return { total: resTotal.rows[0].total, designaciones: resDatos.rows };
};

module.exports = {
  getDesignacionesDetalle,
  getAllDesignaciones,
  getDesignacionesByTurno,
  getDesignacionById,
  createDesignacion,
  updateDesignacion,
  updateEstadoDesignacion,
  deleteDesignacion,
};
