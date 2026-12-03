/**
 * @file Tests del CRUD de árbitros y de su vista con JOIN (/:id/designaciones).
 * Cada test que crea un árbitro guarda su id y afterAll lo borra.
 */
const request = require('supertest');
const app = require('../app');
const pool = require('../config/db_pgsql');
const { authHeader, telefonoAleatorio, ID_INEXISTENTE } = require('./helpers');

const auth = authHeader();
const creados = []; // ids a borrar al final

afterAll(async () => {
  if (creados.length > 0) {
    await pool.query('DELETE FROM arbitros WHERE id_arbitro = ANY($1)', [creados]);
  }
  await pool.end();
});

/** Datos válidos de un árbitro nuevo (teléfono distinto cada vez). */
const nuevoArbitro = (extra = {}) => ({
  nombre: 'Test',
  apellidos: 'Jest',
  telefono: telefonoAleatorio(),
  municipio: 'Madrid',
  tiene_coche: true,
  ...extra,
});

describe('GET /api/arbitros', () => {
  test('devuelve la página con page, limit, total, totalPages y arbitros', async () => {
    const res = await request(app).get('/api/arbitros?page=1&limit=2').set(auth);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ page: 1, limit: 2 });
    expect(res.body.arbitros.length).toBeLessThanOrEqual(2);
    expect(res.body.totalPages).toBe(Math.ceil(res.body.total / 2));
  });

  test('limit fuera de rango → 400', async () => {
    const res = await request(app).get('/api/arbitros?limit=500').set(auth);
    expect(res.status).toBe(400);
    expect(res.body.errors[0].campo).toBe('limit');
  });
});

describe('GET /api/arbitros/:id', () => {
  test('existe → 200', async () => {
    const res = await request(app).get('/api/arbitros/1').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.id_arbitro).toBe(1);
  });

  test('id no numérico → 400', async () => {
    const res = await request(app).get('/api/arbitros/abc').set(auth);
    expect(res.status).toBe(400);
  });

  test('no existe → 404', async () => {
    const res = await request(app).get(`/api/arbitros/${ID_INEXISTENTE}`).set(auth);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/arbitros', () => {
  test('datos válidos → 201 y valores por defecto', async () => {
    const res = await request(app).post('/api/arbitros').set(auth).send(nuevoArbitro());

    expect(res.status).toBe(201);
    creados.push(res.body.arbitro.id_arbitro);
    expect(res.body.arbitro).toMatchObject({ nombre: 'Test', tiene_coche: true, activo: true, email: null });
  });

  test('faltan los obligatorios → 400 con nombre, apellidos y telefono', async () => {
    const res = await request(app).post('/api/arbitros').set(auth).send({});
    expect(res.status).toBe(400);
    const campos = res.body.errors.map((e) => e.campo);
    expect(campos).toEqual(expect.arrayContaining(['nombre', 'apellidos', 'telefono']));
  });

  test('teléfono con formato malo → 400', async () => {
    const res = await request(app).post('/api/arbitros').set(auth).send(nuevoArbitro({ telefono: '12345' }));
    expect(res.status).toBe(400);
  });

  test('teléfono repetido → 409', async () => {
    const res = await request(app).post('/api/arbitros').set(auth).send(nuevoArbitro({ telefono: '600111222' }));
    expect(res.status).toBe(409);
  });
});

describe('PUT y DELETE /api/arbitros/:id', () => {
  let id;

  beforeAll(async () => {
    const res = await request(app).post('/api/arbitros').set(auth).send(nuevoArbitro());
    id = res.body.arbitro.id_arbitro;
    creados.push(id);
  });

  test('PUT válido → 200 con los cambios', async () => {
    const res = await request(app)
      .put(`/api/arbitros/${id}`)
      .set(auth)
      .send(nuevoArbitro({ nombre: 'Cambiado', activo: false }));
    expect(res.status).toBe(200);
    expect(res.body.arbitro).toMatchObject({ nombre: 'Cambiado', activo: false });
  });

  test('PUT de uno que no existe → 404', async () => {
    const res = await request(app).put(`/api/arbitros/${ID_INEXISTENTE}`).set(auth).send(nuevoArbitro());
    expect(res.status).toBe(404);
  });

  test('DELETE → 200 y después ya no existe', async () => {
    const res = await request(app).delete(`/api/arbitros/${id}`).set(auth);
    expect(res.status).toBe(200);

    const despues = await request(app).get(`/api/arbitros/${id}`).set(auth);
    expect(despues.status).toBe(404);
  });

  test('DELETE de un árbitro con designaciones → 409 (ON DELETE RESTRICT)', async () => {
    const res = await request(app).delete('/api/arbitros/1').set(auth);
    expect(res.status).toBe(409);
    expect(res.body.msg).toMatch(/inactivo/);
  });
});

describe('GET /api/arbitros/:id/designaciones (vista con JOIN)', () => {
  test('devuelve el árbitro, el total y sus designaciones con sede y competición', async () => {
    const res = await request(app).get('/api/arbitros/1/designaciones').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.arbitro.id_arbitro).toBe(1);
    expect(res.body.total).toBe(res.body.designaciones.length);
    expect(res.body.designaciones[0]).toHaveProperty('sede');
    expect(res.body.designaciones[0]).toHaveProperty('competicion');
  });

  test('árbitro sin designaciones → 200 con lista vacía (no 404)', async () => {
    const nuevo = await request(app).post('/api/arbitros').set(auth).send(nuevoArbitro());
    creados.push(nuevo.body.arbitro.id_arbitro);

    const res = await request(app).get(`/api/arbitros/${nuevo.body.arbitro.id_arbitro}/designaciones`).set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 0, designaciones: [] });
  });

  test('árbitro que no existe → 404', async () => {
    const res = await request(app).get(`/api/arbitros/${ID_INEXISTENTE}/designaciones`).set(auth);
    expect(res.status).toBe(404);
  });
});
