/**
 * @file Tests del CRUD de turnos (inicio/fin como timestamp, N:1 con sedes).
 */
const request = require('supertest');
const app = require('../app');
const pool = require('../config/db_pgsql');
const { authHeader, ID_INEXISTENTE } = require('./helpers');

const auth = authHeader();
const creados = [];

afterAll(async () => {
  if (creados.length > 0) {
    await pool.query('DELETE FROM turnos WHERE id_turno = ANY($1)', [creados]);
  }
  await pool.end();
});

// Fechas lejanas para no mezclarse con los turnos reales
const nuevoTurno = (extra = {}) => ({
  inicio: '2030-01-10T10:00',
  fin: '2030-01-10T13:00',
  campo: 'Campo Test',
  n_partidos: 4,
  id_sede: 1,
  ...extra,
});

describe('GET /api/turnos', () => {
  test('ordenados por inicio', async () => {
    const res = await request(app).get('/api/turnos').set(auth);
    expect(res.status).toBe(200);
    const inicios = res.body.map((t) => t.inicio);
    expect(inicios).toEqual([...inicios].sort());
  });

  test('?sede=1 → solo los de la sede 1', async () => {
    const res = await request(app).get('/api/turnos?sede=1').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.every((t) => t.id_sede === 1)).toBe(true);
  });

  test('uno que no existe → 404', async () => {
    const res = await request(app).get(`/api/turnos/${ID_INEXISTENTE}`).set(auth);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/turnos', () => {
  test('válido → 201 y la hora vuelve tal cual (sin pasar a UTC)', async () => {
    const res = await request(app).post('/api/turnos').set(auth).send(nuevoTurno());
    expect(res.status).toBe(201);
    creados.push(res.body.turno.id_turno);
    expect(res.body.turno.inicio).toBe('2030-01-10 10:00:00');
    expect(res.body.turno.fin).toBe('2030-01-10 13:00:00');
  });

  test('turno que cruza la medianoche → 201', async () => {
    const res = await request(app)
      .post('/api/turnos')
      .set(auth)
      .send(nuevoTurno({ inicio: '2030-01-11T22:00', fin: '2030-01-12T02:00' }));
    expect(res.status).toBe(201);
    creados.push(res.body.turno.id_turno);
  });

  test('fin anterior a inicio → 400 en el campo fin', async () => {
    const res = await request(app)
      .post('/api/turnos')
      .set(auth)
      .send(nuevoTurno({ inicio: '2030-01-10T13:00', fin: '2030-01-10T10:00' }));
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.campo)).toEqual(['fin']);
  });

  test('inicio que no es fecha → 400 SOLO en inicio (fin no da error de rebote)', async () => {
    const res = await request(app).post('/api/turnos').set(auth).send(nuevoTurno({ inicio: 'mañana' }));
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.campo)).toEqual(['inicio']);
  });

  test('n_partidos 0 → 400', async () => {
    const res = await request(app).post('/api/turnos').set(auth).send(nuevoTurno({ n_partidos: 0 }));
    expect(res.status).toBe(400);
  });

  test('sede que no existe → 400', async () => {
    const res = await request(app).post('/api/turnos').set(auth).send(nuevoTurno({ id_sede: ID_INEXISTENTE }));
    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('La sede indicada no existe');
  });
});

describe('PUT y DELETE /api/turnos/:id', () => {
  let id;

  beforeAll(async () => {
    const res = await request(app).post('/api/turnos').set(auth).send(nuevoTurno());
    id = res.body.turno.id_turno;
    creados.push(id);
  });

  test('PUT → 200 con los cambios', async () => {
    const res = await request(app)
      .put(`/api/turnos/${id}`)
      .set(auth)
      .send(nuevoTurno({ fin: '2030-01-10T14:30', campo: 'Campo 2' }));
    expect(res.status).toBe(200);
    expect(res.body.turno).toMatchObject({ fin: '2030-01-10 14:30:00', campo: 'Campo 2' });
  });

  test('PUT de uno que no existe → 404', async () => {
    const res = await request(app).put(`/api/turnos/${ID_INEXISTENTE}`).set(auth).send(nuevoTurno());
    expect(res.status).toBe(404);
  });

  test('DELETE → 200 y después 404', async () => {
    expect((await request(app).delete(`/api/turnos/${id}`).set(auth)).status).toBe(200);
    expect((await request(app).get(`/api/turnos/${id}`).set(auth)).status).toBe(404);
  });
});
