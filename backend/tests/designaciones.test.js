/**
 * @file Tests de designaciones: CRUD, reglas de negocio (UNIQUE y rol activo),
 * cambio de estado, id_admin desde el token y la vista /detalle.
 *
 * Se crea un turno propio en beforeAll: así los turnos reales no se tocan y,
 * al borrarlo en afterAll, sus designaciones se borran solas (ON DELETE CASCADE).
 */
const request = require('supertest');
const app = require('../app');
const pool = require('../config/db_pgsql');
const { authHeader, ID_INEXISTENTE } = require('./helpers');

const auth = authHeader();
let idTurno;

beforeAll(async () => {
  const res = await request(app)
    .post('/api/turnos')
    .set(auth)
    .send({ inicio: '2030-02-01T10:00', fin: '2030-02-01T13:00', campo: 'Campo Test', id_sede: 1 });
  idTurno = res.body.turno.id_turno;
});

afterAll(async () => {
  await pool.query('DELETE FROM turnos WHERE id_turno = $1', [idTurno]); // CASCADE → sus designaciones
  await pool.end();
});

/** POST de una designación en el turno de pruebas. */
const designar = (body) =>
  request(app).post('/api/designaciones').set(auth).send({ id_turno: idTurno, ...body });

describe('Crear designaciones (POST)', () => {
  let primera;

  test('válida → 201 en estado sin_avisar y rol "Árbitro 1" por defecto', async () => {
    const res = await designar({ id_arbitro: 2, hora_llegada: '09:30' });
    expect(res.status).toBe(201);
    primera = res.body.designacion;
    expect(primera).toMatchObject({ estado: 'sin_avisar', rol: 'Árbitro 1', hora_llegada: '09:30:00' });
  });

  test('id_admin sale del token aunque el body mande otro', async () => {
    const res = await designar({ id_arbitro: 3, rol: 'Árbitro 2', id_admin: 99 });
    expect(res.status).toBe(201);
    expect(res.body.designacion.id_admin).toBe(1);
  });

  test('mismo árbitro en el mismo turno → 409', async () => {
    const res = await designar({ id_arbitro: 2, rol: 'Árbitro 2' });
    expect(res.status).toBe(409);
    expect(res.body.msg).toBe('Ese árbitro ya está designado en este turno');
  });

  test('rol ya cubierto → 409 (índice único parcial)', async () => {
    const res = await designar({ id_arbitro: 4, rol: 'Árbitro 1' });
    expect(res.status).toBe(409);
    expect(res.body.msg).toBe('Ese rol ya está cubierto en este turno');
  });

  test('rol no permitido u hora mal escrita → 400', async () => {
    const res = await designar({ id_arbitro: 4, rol: 'Linier', hora_llegada: '25:00' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.campo)).toEqual(expect.arrayContaining(['rol', 'hora_llegada']));
  });

  test('turno o árbitro que no existen → 400', async () => {
    const sinTurno = await request(app)
      .post('/api/designaciones')
      .set(auth)
      .send({ id_turno: ID_INEXISTENTE, id_arbitro: 4, rol: 'Árbitro 1' });
    expect(sinTurno.status).toBe(400);
    expect(sinTurno.body.msg).toBe('El turno indicado no existe');
  });

  describe('Cambio de estado (PATCH /:id/estado)', () => {
    test('rechazada sin motivo → 400', async () => {
      const res = await request(app).patch(`/api/designaciones/${primera.id_designacion}/estado`).set(auth).send({ estado: 'rechazada' });
      expect(res.status).toBe(400);
      expect(res.body.errors[0].campo).toBe('motivo_rechazo');
    });

    test('estado no permitido → 400', async () => {
      const res = await request(app).patch(`/api/designaciones/${primera.id_designacion}/estado`).set(auth).send({ estado: 'perdida' });
      expect(res.status).toBe(400);
    });

    test('rechazada con motivo → 200 y guarda el motivo', async () => {
      const res = await request(app)
        .patch(`/api/designaciones/${primera.id_designacion}/estado`)
        .set(auth)
        .send({ estado: 'RECHAZADA', motivo_rechazo: 'Lesionado' });
      expect(res.status).toBe(200);
      expect(res.body.designacion).toMatchObject({ estado: 'rechazada', motivo_rechazo: 'Lesionado' });
    });

    test('al rechazar, el rol queda libre para otro árbitro', async () => {
      const res = await designar({ id_arbitro: 4, rol: 'Árbitro 1' });
      expect(res.status).toBe(201);
    });

    test('una rechazada no ocupa rol: se puede mover a un rol ya cubierto', async () => {
      // 'Árbitro 2' lo tiene el árbitro 3, pero el índice parcial ignora las rechazadas
      const res = await request(app)
        .put(`/api/designaciones/${primera.id_designacion}`)
        .set(auth)
        .send({ id_turno: idTurno, id_arbitro: 2, rol: 'Árbitro 2' });
      expect(res.status).toBe(200);
    });

    test('reactivarla con el rol ocupado → 409', async () => {
      const res = await request(app).patch(`/api/designaciones/${primera.id_designacion}/estado`).set(auth).send({ estado: 'avisada' });
      expect(res.status).toBe(409);
      expect(res.body.msg).toBe('Ese rol ya está cubierto en este turno');
    });

    test('DELETE → 200', async () => {
      const res = await request(app).delete(`/api/designaciones/${primera.id_designacion}`).set(auth);
      expect(res.status).toBe(200);
    });
  });
});

describe('Leer, editar y borrar', () => {
  test('GET ?turno= → solo las del turno', async () => {
    const res = await request(app).get(`/api/designaciones?turno=${idTurno}`).set(auth);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((d) => d.id_turno === idTurno)).toBe(true);
  });

  test('confirmar una designación borra cualquier motivo anterior', async () => {
    const [d] = (await request(app).get(`/api/designaciones?turno=${idTurno}`).set(auth)).body;
    const res = await request(app).patch(`/api/designaciones/${d.id_designacion}/estado`).set(auth).send({ estado: 'confirmada', motivo_rechazo: 'no debería guardarse' });
    expect(res.status).toBe(200);
    expect(res.body.designacion).toMatchObject({ estado: 'confirmada', motivo_rechazo: null });
  });

  test('PUT cambia la hora de llegada sin tocar el estado', async () => {
    const [d] = (await request(app).get(`/api/designaciones?turno=${idTurno}`).set(auth)).body;
    const res = await request(app)
      .put(`/api/designaciones/${d.id_designacion}`)
      .set(auth)
      .send({ id_turno: idTurno, id_arbitro: d.id_arbitro, rol: d.rol, hora_llegada: '08:45' });
    expect(res.status).toBe(200);
    expect(res.body.designacion).toMatchObject({ hora_llegada: '08:45:00', estado: d.estado });
  });

  test('GET, PATCH y DELETE de una que no existe → 404', async () => {
    const url = `/api/designaciones/${ID_INEXISTENTE}`;
    expect((await request(app).get(url).set(auth)).status).toBe(404);
    expect((await request(app).patch(`${url}/estado`).set(auth).send({ estado: 'avisada' })).status).toBe(404);
    expect((await request(app).delete(url).set(auth)).status).toBe(404);
  });
});

describe('GET /api/designaciones/detalle (vista con JOIN, filtros y paginación)', () => {
  test('sin filtros → página con datos legibles', async () => {
    const res = await request(app).get('/api/designaciones/detalle').set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ page: 1, limit: 10 });
    expect(res.body.designaciones[0]).toEqual(
      expect.objectContaining({ sede: expect.any(String), arbitro: expect.any(String) }),
    );
  });

  test('filtro por fecha → solo turnos de ese día', async () => {
    const res = await request(app).get('/api/designaciones/detalle?fecha=2030-02-01').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.designaciones.every((d) => d.inicio.startsWith('2030-02-01'))).toBe(true);
  });

  test('filtros combinados (fecha + estado)', async () => {
    const res = await request(app).get('/api/designaciones/detalle?fecha=2030-02-01&estado=confirmada').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.designaciones.every((d) => d.estado === 'confirmada')).toBe(true);
    expect(res.body.filtros).toEqual({ fecha: '2030-02-01', estado: 'confirmada' });
  });

  test('paginación: limit=1 → totalPages = total', async () => {
    const res = await request(app).get('/api/designaciones/detalle?limit=1&page=2').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.designaciones.length).toBe(1);
    expect(res.body.totalPages).toBe(res.body.total);
  });

  test('fecha imposible (2030-02-30) → 400', async () => {
    const res = await request(app).get('/api/designaciones/detalle?fecha=2030-02-30').set(auth);
    expect(res.status).toBe(400);
  });

  test('"detalle" no se confunde con un :id (la ruta va antes)', async () => {
    const res = await request(app).get('/api/designaciones/detalle').set(auth);
    expect(res.status).not.toBe(400);
  });
});
