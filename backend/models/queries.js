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

// ==================== COMPETICIONES ====================

/** Lista todas las competiciones, las más recientes primero. */
const getAllCompeticiones = `
  SELECT id_competicion, nombre, tipo, temporada
  FROM competiciones
  ORDER BY temporada DESC NULLS LAST, nombre;`;

/** Obtiene una competición por su id. $1 = id_competicion */
const getCompeticionById = `
  SELECT id_competicion, nombre, tipo, temporada
  FROM competiciones
  WHERE id_competicion = $1;`;

/** Crea una competición. $1..$3 = nombre, tipo, temporada */
const createCompeticion = `
  INSERT INTO competiciones (nombre, tipo, temporada)
  VALUES ($1, $2, $3)
  RETURNING *;`;

/** Actualiza todos los campos de una competición. $1..$3 = campos, $4 = id_competicion */
const updateCompeticion = `
  UPDATE competiciones
  SET nombre = $1,
      tipo = $2,
      temporada = $3
  WHERE id_competicion = $4
  RETURNING *;`;

/** Borra una competición (y en cascada sus sedes, turnos y designaciones). $1 = id_competicion */
const deleteCompeticion = `
  DELETE FROM competiciones
  WHERE id_competicion = $1
  RETURNING *;`;

// ==================== SEDES ====================

/** Lista todas las sedes ordenadas por municipio y nombre. */
const getAllSedes = `
  SELECT id_sede, nombre, direccion, municipio, num_campos, id_competicion
  FROM sedes
  ORDER BY municipio NULLS LAST, nombre, id_sede;`;

/** Lista las sedes de una competición. $1 = id_competicion */
const getSedesByCompeticion = `
  SELECT id_sede, nombre, direccion, municipio, num_campos, id_competicion
  FROM sedes
  WHERE id_competicion = $1
  ORDER BY municipio NULLS LAST, nombre, id_sede;`;

/** Obtiene una sede por su id. $1 = id_sede */
const getSedeById = `
  SELECT id_sede, nombre, direccion, municipio, num_campos, id_competicion
  FROM sedes
  WHERE id_sede = $1;`;

/** Crea una sede. $1..$5 = nombre, direccion, municipio, num_campos, id_competicion */
const createSede = `
  INSERT INTO sedes (nombre, direccion, municipio, num_campos, id_competicion)
  VALUES ($1, $2, $3, $4, $5)
  RETURNING *;`;

/** Actualiza todos los campos de una sede. $1..$5 = campos, $6 = id_sede */
const updateSede = `
  UPDATE sedes
  SET nombre = $1,
      direccion = $2,
      municipio = $3,
      num_campos = $4,
      id_competicion = $5
  WHERE id_sede = $6
  RETURNING *;`;

/** Borra una sede (y en cascada sus turnos y designaciones). $1 = id_sede */
const deleteSede = `
  DELETE FROM sedes
  WHERE id_sede = $1
  RETURNING *;`;

// ==================== TURNOS ====================

/** Lista todos los turnos, del más próximo al más lejano. */
const getAllTurnos = `
  SELECT id_turno, inicio, fin, campo, n_partidos, id_sede
  FROM turnos
  ORDER BY inicio, id_turno;`;

/** Lista los turnos de una sede. $1 = id_sede */
const getTurnosBySede = `
  SELECT id_turno, inicio, fin, campo, n_partidos, id_sede
  FROM turnos
  WHERE id_sede = $1
  ORDER BY inicio, id_turno;`;

/** Obtiene un turno por su id. $1 = id_turno */
const getTurnoById = `
  SELECT id_turno, inicio, fin, campo, n_partidos, id_sede
  FROM turnos
  WHERE id_turno = $1;`;

/** Crea un turno. $1..$5 = inicio, fin, campo, n_partidos, id_sede */
const createTurno = `
  INSERT INTO turnos (inicio, fin, campo, n_partidos, id_sede)
  VALUES ($1, $2, $3, $4, $5)
  RETURNING id_turno, inicio, fin, campo, n_partidos, id_sede;`;

/** Actualiza todos los campos de un turno. $1..$5 = campos, $6 = id_turno */
const updateTurno = `
  UPDATE turnos
  SET inicio = $1,
      fin = $2,
      campo = $3,
      n_partidos = $4,
      id_sede = $5
  WHERE id_turno = $6
  RETURNING id_turno, inicio, fin, campo, n_partidos, id_sede;`;

/** Borra un turno (y en cascada sus designaciones). $1 = id_turno */
const deleteTurno = `
  DELETE FROM turnos
  WHERE id_turno = $1
  RETURNING id_turno, inicio, fin, campo, n_partidos, id_sede;`;

// ==================== DESIGNACIONES ====================
// CRUD sencillo con ids. La vista con nombres de árbitro, sede, etc. (JOIN) va aparte.

/** Lista todas las designaciones, agrupadas por turno y rol. */
const getAllDesignaciones = `
  SELECT id_designacion, id_turno, id_arbitro, id_admin, rol, estado,
         fecha_creacion, fecha_respuesta, motivo_rechazo, hora_llegada
  FROM designaciones
  ORDER BY id_turno, rol, id_designacion;`;

/** Lista las designaciones de un turno. $1 = id_turno */
const getDesignacionesByTurno = `
  SELECT id_designacion, id_turno, id_arbitro, id_admin, rol, estado,
         fecha_creacion, fecha_respuesta, motivo_rechazo, hora_llegada
  FROM designaciones
  WHERE id_turno = $1
  ORDER BY rol, id_designacion;`;

/** Obtiene una designación por su id. $1 = id_designacion */
const getDesignacionById = `
  SELECT id_designacion, id_turno, id_arbitro, id_admin, rol, estado,
         fecha_creacion, fecha_respuesta, motivo_rechazo, hora_llegada
  FROM designaciones
  WHERE id_designacion = $1;`;

/**
 * Crea una designación. El estado empieza en 'sin_avisar' (DEFAULT) y fecha_creacion se pone sola.
 * $1..$5 = id_turno, id_arbitro, id_admin, rol, hora_llegada
 */
const createDesignacion = `
  INSERT INTO designaciones (id_turno, id_arbitro, id_admin, rol, hora_llegada)
  VALUES ($1, $2, $3, $4, $5)
  RETURNING *;`;

/**
 * Edita los datos de una designación (no el estado: eso va por PATCH).
 * $1..$4 = id_turno, id_arbitro, rol, hora_llegada · $5 = id_designacion
 */
const updateDesignacion = `
  UPDATE designaciones
  SET id_turno = $1,
      id_arbitro = $2,
      rol = $3,
      hora_llegada = $4
  WHERE id_designacion = $5
  RETURNING *;`;

/** Cambia solo el estado (y el motivo si se rechaza). $1 = estado, $2 = motivo_rechazo, $3 = id_designacion */
const updateEstadoDesignacion = `
  UPDATE designaciones
  SET estado = $1,
      motivo_rechazo = $2
  WHERE id_designacion = $3
  RETURNING *;`;

/** Borra una designación. $1 = id_designacion */
const deleteDesignacion = `
  DELETE FROM designaciones
  WHERE id_designacion = $1
  RETURNING *;`;

// ==================== ADMINS ====================

/**
 * Crea el admin o, si ya existe un admin con ese email, le actualiza nombre y contraseña.
 * ON CONFLICT (email) aprovecha el UNIQUE del email: así el seeder se puede ejecutar
 * varias veces sin duplicar al admin (es idempotente).
 * EXCLUDED es la fila que se intentaba insertar.
 * $1 = nombre, $2 = email, $3 = hash de la contraseña
 */
const upsertAdmin = `
  INSERT INTO admins (nombre, email, password)
  VALUES ($1, $2, $3)
  ON CONFLICT (email)
  DO UPDATE SET nombre = EXCLUDED.nombre, password = EXCLUDED.password
  RETURNING id_admin, nombre, email;`;

/**
 * Busca un admin por email para el login. Es la ÚNICA consulta que devuelve el hash
 * de la contraseña: el controlador lo usa para comparar y nunca lo envía al cliente.
 * $1 = email
 */
const getAdminByEmail = `
  SELECT id_admin, nombre, email, password
  FROM admins
  WHERE email = $1;`;

// ==================== VISTAS CON JOIN ====================

/**
 * Vista 1: una competición con todas sus sedes. $1 = id_competicion
 * LEFT JOIN para que la competición salga aunque no tenga sedes
 * (en ese caso las columnas de la sede vienen a null).
 * Devuelve una fila por sede; el modelo las agrupa en { competicion, sedes: [...] }.
 */
const getCompeticionConSedes = `
  SELECT c.id_competicion, c.nombre, c.tipo, c.temporada,
         s.id_sede, s.nombre AS sede, s.direccion, s.municipio, s.num_campos
  FROM competiciones c
  LEFT JOIN sedes s ON s.id_competicion = c.id_competicion
  WHERE c.id_competicion = $1
  ORDER BY s.municipio NULLS LAST, s.nombre;`;

/**
 * Vista 2: designaciones con todos sus datos legibles (5 tablas).
 * Se divide en dos trozos porque el WHERE se construye en el modelo según
 * los filtros que lleguen, y el mismo FROM + WHERE sirve para el COUNT.
 */
const SELECT_DESIGNACIONES_DETALLE = `
  SELECT d.id_designacion, d.rol, d.estado, d.motivo_rechazo, d.hora_llegada,
         t.id_turno, t.inicio, t.fin, t.campo,
         s.id_sede, s.nombre AS sede, s.municipio,
         c.id_competicion, c.nombre AS competicion,
         a.id_arbitro, a.nombre || ' ' || a.apellidos AS arbitro, a.telefono`;

const FROM_DESIGNACIONES_DETALLE = `
  FROM designaciones d
  JOIN turnos t        ON t.id_turno = d.id_turno
  JOIN sedes s         ON s.id_sede = t.id_sede
  JOIN competiciones c ON c.id_competicion = s.id_competicion
  JOIN arbitros a      ON a.id_arbitro = d.id_arbitro`;

/**
 * Vista 3: la agenda de un árbitro (sus designaciones con turno, sede y competición).
 * $1 = id_arbitro
 */
const getDesignacionesDeArbitro = `
  SELECT d.id_designacion, d.rol, d.estado, d.motivo_rechazo, d.hora_llegada,
         t.id_turno, t.inicio, t.fin, t.campo,
         s.id_sede, s.nombre AS sede, s.municipio, s.direccion,
         c.id_competicion, c.nombre AS competicion
  FROM designaciones d
  JOIN turnos t        ON t.id_turno = d.id_turno
  JOIN sedes s         ON s.id_sede = t.id_sede
  JOIN competiciones c ON c.id_competicion = s.id_competicion
  WHERE d.id_arbitro = $1
  ORDER BY t.inicio;`;

module.exports = {
  // Árbitros
  getAllArbitros,
  countArbitros,
  getArbitroById,
  createArbitro,
  updateArbitro,
  deleteArbitro,
  // Competiciones
  getAllCompeticiones,
  getCompeticionById,
  createCompeticion,
  updateCompeticion,
  deleteCompeticion,
  // Sedes
  getAllSedes,
  getSedesByCompeticion,
  getSedeById,
  createSede,
  updateSede,
  deleteSede,
  // Turnos
  getAllTurnos,
  getTurnosBySede,
  getTurnoById,
  createTurno,
  updateTurno,
  deleteTurno,
  // Designaciones
  getAllDesignaciones,
  getDesignacionesByTurno,
  getDesignacionById,
  createDesignacion,
  updateDesignacion,
  updateEstadoDesignacion,
  deleteDesignacion,
  // Admins
  upsertAdmin,
  getAdminByEmail,
  // Vistas con JOIN
  getCompeticionConSedes,
  SELECT_DESIGNACIONES_DETALLE,
  FROM_DESIGNACIONES_DETALLE,
  getDesignacionesDeArbitro,
};