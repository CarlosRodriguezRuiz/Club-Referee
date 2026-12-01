-- =====================================================================
-- Club Referee · Fase 1 · Modelo relacional (PostgreSQL)
-- Entidades: admins, arbitros, competiciones, sedes, turnos, designaciones
-- =====================================================================

DROP TABLE IF EXISTS designaciones;
DROP TABLE IF EXISTS turnos;
DROP TABLE IF EXISTS sedes;
DROP TABLE IF EXISTS competiciones;
DROP TABLE IF EXISTS arbitros;
DROP TABLE IF EXISTS admins;

CREATE TABLE admins (
  id_admin serial NOT NULL PRIMARY KEY,
  nombre varchar(60) NOT NULL,
  email varchar(100) NOT NULL UNIQUE,
  password varchar(255) NOT NULL            -- hash de bcrypt, nunca en claro
);

CREATE TABLE arbitros (
  id_arbitro serial NOT NULL PRIMARY KEY,
  nombre varchar(60) NOT NULL,
  apellidos varchar(60) NOT NULL,
  telefono varchar(15) NOT NULL UNIQUE,
  email varchar(100) UNIQUE,
  municipio varchar(60),
  tiene_coche boolean DEFAULT false,
  activo boolean DEFAULT true
);

CREATE TABLE competiciones (
  id_competicion serial NOT NULL PRIMARY KEY,
  nombre varchar(100),                      -- opcional
  tipo varchar(10) NOT NULL DEFAULT 'liga' CHECK (tipo IN ('liga', 'torneo')),
  temporada varchar(9)                      -- ej. 2026-2027
);

-- 1:N  una competición tiene muchas sedes; cada sede es de una competición
CREATE TABLE sedes (
  id_sede serial NOT NULL PRIMARY KEY,
  nombre varchar(100) NOT NULL,
  direccion varchar(150),
  municipio varchar(60),
  num_campos int DEFAULT 1 CHECK (num_campos > 0),
  id_competicion int NOT NULL,
  FOREIGN KEY (id_competicion) REFERENCES competiciones(id_competicion) ON DELETE CASCADE
);

-- 1:N  una sede tiene muchos turnos
-- inicio y fin llevan fecha y hora, así un turno puede cruzar la medianoche o durar 24 h
CREATE TABLE turnos (
  id_turno serial NOT NULL PRIMARY KEY,
  inicio timestamp NOT NULL,
  fin timestamp NOT NULL,
  campo varchar(30),
  n_partidos int CHECK (n_partidos > 0),
  id_sede int NOT NULL,
  FOREIGN KEY (id_sede) REFERENCES sedes(id_sede) ON DELETE CASCADE,
  CHECK (fin > inicio)
);

-- Une turno y árbitro (designa) y guarda quién la creó (crea)
CREATE TABLE designaciones (
  id_designacion serial NOT NULL PRIMARY KEY,
  id_turno int NOT NULL,
  id_arbitro int NOT NULL,
  id_admin int,
  rol varchar(20) NOT NULL DEFAULT 'Árbitro 1' CHECK (rol IN ('Árbitro 1', 'Árbitro 2')),
  estado varchar(15) NOT NULL DEFAULT 'sin_avisar'
    CHECK (estado IN ('sin_avisar', 'avisada', 'confirmada', 'rechazada')),
  fecha_creacion timestamp DEFAULT CURRENT_TIMESTAMP,
  fecha_respuesta timestamp,
  motivo_rechazo text,
  hora_llegada time,
  UNIQUE (id_turno, id_arbitro),            -- un árbitro no puede estar dos veces en el mismo turno
  FOREIGN KEY (id_turno) REFERENCES turnos(id_turno) ON DELETE CASCADE,
  FOREIGN KEY (id_arbitro) REFERENCES arbitros(id_arbitro) ON DELETE RESTRICT,
  FOREIGN KEY (id_admin) REFERENCES admins(id_admin) ON DELETE SET NULL
);

-- En un turno no puede haber dos designaciones activas con el mismo rol.
-- Las rechazadas no cuentan, así se puede designar a otro sin perder el historial.
CREATE UNIQUE INDEX designacion_turno_rol_activa
  ON designaciones (id_turno, rol)
  WHERE estado <> 'rechazada';

-- =====================================================================
-- Datos de ejemplo
-- =====================================================================

-- La contraseña real se inserta con su hash desde el seeder (bcrypt). Aquí va un marcador.
INSERT INTO admins (nombre, email, password) VALUES
('Rubén', 'ruben@clubreferee.es', 'HASH_GENERADO_POR_EL_SEEDER');

INSERT INTO arbitros (nombre, apellidos, telefono, email, municipio, tiene_coche) VALUES
('Andrea', 'Martín', '600111222', 'andrea@mail.com', 'Moralzarzal', true),
('Sergio', 'Nieto', '600222333', 'sergio@mail.com', 'Alcalá de Henares', true),
('Lucía', 'Herrero', '600333444', 'lucia@mail.com', 'Azuqueca de Henares', false),
('Daniel', 'Ortega', '600444555', 'daniel@mail.com', 'Madrid', true);

INSERT INTO competiciones (nombre, tipo, temporada) VALUES
('Liga Moralzarzal', 'liga', '2026-2027'),
('Liga Corredor del Henares', 'liga', '2026-2027'),
(NULL, 'torneo', '2026-2027');           -- competición sin nombre

INSERT INTO sedes (nombre, direccion, municipio, num_campos, id_competicion) VALUES
('Polideportivo Municipal Santa Ana', 'C/ Santa Ana, 3', 'El Escorial', 2, 1),
('Complejo Deportivo Los Rosales', 'Av. de los Rosales, 10', 'Moralzarzal', 1, 1),
('Ciudad Deportiva Los Pinos', 'Av. de los Deportes, 12', 'Azuqueca de Henares', 4, 2),
('Polideportivo Norte', 'C/ Río Tajo, 3', 'Alcalá de Henares', 2, 3);

INSERT INTO turnos (inicio, fin, campo, n_partidos, id_sede) VALUES
('2026-12-05 10:00', '2026-12-05 13:00', 'Campo 1', 4, 1),
('2026-12-05 14:45', '2026-12-05 18:45', 'Campo único', 6, 2),
('2026-12-06 09:00', '2026-12-06 13:00', 'Campo 2', 5, 3),
('2026-12-12 22:00', '2026-12-13 02:00', 'Pista central', 6, 4),   -- cruza la medianoche
('2026-12-19 10:00', '2026-12-20 10:00', 'Campo 1', 20, 3);        -- 24 h

-- Turno 3: Sergio rechaza el puesto de Árbitro 1 y Lucía lo ocupa (lo permite el índice parcial)
INSERT INTO designaciones (id_turno, id_arbitro, id_admin, rol, estado) VALUES
(1, 1, 1, 'Árbitro 1', 'confirmada'),
(1, 4, 1, 'Árbitro 2', 'avisada'),
(2, 1, 1, 'Árbitro 1', 'sin_avisar'),
(3, 2, 1, 'Árbitro 1', 'rechazada'),
(3, 3, 1, 'Árbitro 1', 'avisada');

-- =====================================================================
-- Consultas de las vistas (con JOIN)
-- =====================================================================

-- Vista: competiciones con sus sedes
SELECT c.id_competicion, COALESCE(c.nombre, 'Sin nombre') AS competicion, s.id_sede, s.nombre AS sede, s.municipio
FROM competiciones AS c
LEFT JOIN sedes AS s ON s.id_competicion = c.id_competicion
ORDER BY c.id_competicion, s.nombre;

-- Vista: designaciones (con filtros opcionales por fecha, competición y estado)
SELECT d.id_designacion, t.inicio, t.fin, t.campo,
       s.nombre AS sede, COALESCE(c.nombre, 'Sin nombre') AS competicion,
       a.nombre || ' ' || a.apellidos AS arbitro, d.rol, d.estado
FROM designaciones AS d
INNER JOIN turnos AS t ON t.id_turno = d.id_turno
INNER JOIN sedes AS s ON s.id_sede = t.id_sede
INNER JOIN competiciones AS c ON c.id_competicion = s.id_competicion
INNER JOIN arbitros AS a ON a.id_arbitro = d.id_arbitro
-- WHERE t.inicio::date = $1 AND c.id_competicion = $2 AND d.estado = $3
ORDER BY t.inicio
LIMIT 10 OFFSET 0;                         -- paginación

-- Vista: designaciones de un árbitro
SELECT d.id_designacion, t.inicio, t.fin, s.nombre AS sede, d.rol, d.estado
FROM designaciones AS d
INNER JOIN turnos AS t ON t.id_turno = d.id_turno
INNER JOIN sedes AS s ON s.id_sede = t.id_sede
WHERE d.id_arbitro = 1
ORDER BY t.inicio;