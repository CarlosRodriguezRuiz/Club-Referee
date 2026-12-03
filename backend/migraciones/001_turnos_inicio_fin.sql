-- =====================================================================
-- Migración 001 · Ajustar turnos y designaciones al modelo actual
-- Lleva una base de datos creada con la versión antigua de queries.sql
-- a la versión actual, SIN perder datos.
-- Se ejecuta una sola vez y dentro de una transacción:
-- si cualquier sentencia falla, no se aplica nada.
-- =====================================================================
BEGIN;

-- 1) TURNOS: fecha + hora_inicio + hora_fin  →  inicio + fin (timestamp)
--    Si la hora de fin es menor o igual que la de inicio, el turno acaba al día siguiente.
ALTER TABLE turnos ADD COLUMN inicio timestamp;
ALTER TABLE turnos ADD COLUMN fin timestamp;

UPDATE turnos
SET inicio = fecha + hora_inicio,
    fin    = fecha + hora_fin
             + CASE WHEN hora_fin <= hora_inicio THEN INTERVAL '1 day' ELSE INTERVAL '0' END;

ALTER TABLE turnos ALTER COLUMN inicio SET NOT NULL;
ALTER TABLE turnos ALTER COLUMN fin SET NOT NULL;
ALTER TABLE turnos ADD CONSTRAINT turnos_fin_check CHECK (fin > inicio);

ALTER TABLE turnos DROP COLUMN fecha;
ALTER TABLE turnos DROP COLUMN hora_inicio;
ALTER TABLE turnos DROP COLUMN hora_fin;

-- 2) DESIGNACIONES: estados nuevos ('pendiente' → 'sin_avisar')
ALTER TABLE designaciones DROP CONSTRAINT designaciones_estado_check;
UPDATE designaciones SET estado = 'sin_avisar' WHERE estado = 'pendiente';
ALTER TABLE designaciones ALTER COLUMN estado SET DEFAULT 'sin_avisar';
ALTER TABLE designaciones ADD CONSTRAINT designaciones_estado_check
  CHECK (estado IN ('sin_avisar', 'avisada', 'confirmada', 'rechazada'));

-- 3) DESIGNACIONES: roles nuevos ('Árbitro' → 'Árbitro 1')
UPDATE designaciones SET rol = 'Árbitro 1' WHERE rol NOT IN ('Árbitro 1', 'Árbitro 2');
ALTER TABLE designaciones ALTER COLUMN rol SET DEFAULT 'Árbitro 1';
ALTER TABLE designaciones ADD CONSTRAINT designaciones_rol_check
  CHECK (rol IN ('Árbitro 1', 'Árbitro 2'));

-- 4) Índice parcial: un solo rol activo por turno
CREATE UNIQUE INDEX designacion_turno_rol_activa
  ON designaciones (id_turno, rol)
  WHERE estado <> 'rechazada';

COMMIT;
