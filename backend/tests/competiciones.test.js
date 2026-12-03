/**
 * @file Tests del CRUD de competiciones y de su vista con LEFT JOIN (/:id/sedes).
 */
const request = require('supertest');
const app = require('../app');
const pool = require('../config/db_pgsql');
const { authHeader, ID_INEXISTENTE } = require('./helpers');

const auth = authHeader();
const creadas = [];

afterAll(async () => {
  if (creadas.length > 0) {
    await pool.query('DELETE FROM competiciones WHERE id_competicion = ANY($1)', [creadas]);
  }
  await pool.end();
});

describe('GET /api/competiciones', () => {
  test('lista → 200 con un array', async () => {
    const res = await request(app).get('/api/competiciones').set(auth);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('una que no existe → 404', async () => {
    const res = await request(app).get(`/api/competiciones/${ID_INEXISTENTE}`).set(auth);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/competiciones', () => {
  test('body vacío → 201 con tipo "liga" por defecto (todo es opcional)', async () => {
    const res = await request(app).post('/api/competiciones').set(auth).send({});
    expect(res.status).toBe(201);
    creadas.push(res.body.competicion.id_competicion);
    expect(res.body.competicion).toMatchObject({ nombre: null, tipo: 'liga' });
  });

  test('tipo en mayúsculas se guarda en minúsculas', async () => {
    const res = await request(app)
      .post('/api/competiciones')
      .set(auth)
      .send({ nombre: 'Torneo Test', tipo: 'TORNEO', temporada: '2027-2028' });
    expect(res.status).toBe(201);
    creadas.push(res.body.competicion.id_competicion);
    expect(res.body.competicion.tipo).toBe('torneo');
  });

  test('tipo no permitido → 400', async () => {
    const res = await request(app).post('/api/competiciones').set(auth).send({ tipo: 'copa' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].campo).toBe('tipo');
  });

  test.each(['26-27', '2026-2028', '2026/2027'])('temporada "%s" → 400', async (temporada) => {
    const res = await request(app).post('/api/competiciones').set(auth).send({ temporada });
    expect(res.status).toBe(400);
  });
});

describe('PUT y DELETE /api/competiciones/:id', () => {
  let id;

  beforeAll(async () => {
    const res = await request(app).post('/api/competiciones').set(auth).send({ nombre: 'Para editar' });
    id = res.body.competicion.id_competicion;
    creadas.push(id);
  });

  test('PUT → 200 con los cambios', async () => {
    const res = await request(app).put(`/api/competiciones/${id}`).set(auth).send({ nombre: 'Editada', temporada: '2026' });
    expect(res.status).toBe(200);
    expect(res.body.competicion).toMatchObject({ nombre: 'Editada', temporada: '2026' });
  });

  test('PUT de una que no existe → 404', async () => {
    const res = await request(app).put(`/api/competiciones/${ID_INEXISTENTE}`).set(auth).send({});
    expect(res.status).toBe(404);
  });

  test('DELETE → 200 y DELETE otra vez → 404', async () => {
    const res = await request(app).delete(`/api/competiciones/${id}`).set(auth);
    expect(res.status).toBe(200);

    const otraVez = await request(app).delete(`/api/competiciones/${id}`).set(auth);
    expect(otraVez.status).toBe(404);
  });
});

describe('GET /api/competiciones/:id/sedes (vista con LEFT JOIN)', () => {
  test('competición con sedes → total_sedes coincide con el array', async () => {
    const res = await request(app).get('/api/competiciones/1/sedes').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.id_competicion).toBe(1);
    expect(res.body.total_sedes).toBe(res.body.sedes.length);
    expect(res.body.total_sedes).toBeGreaterThan(0);
  });

  test('competición SIN sedes → 200 con sedes vacío (gracias al LEFT JOIN)', async () => {
    const nueva = await request(app).post('/api/competiciones').set(auth).send({ nombre: 'Sin sedes' });
    creadas.push(nueva.body.competicion.id_competicion);

    const res = await request(app).get(`/api/competiciones/${nueva.body.competicion.id_competicion}/sedes`).set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ nombre: 'Sin sedes', total_sedes: 0, sedes: [] });
  });

  test('competición que no existe → 404', async () => {
    const res = await request(app).get(`/api/competiciones/${ID_INEXISTENTE}/sedes`).set(auth);
    expect(res.status).toBe(404);
  });
});
