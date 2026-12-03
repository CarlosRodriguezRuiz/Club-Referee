/**
 * @file Tests del CRUD de sedes (relación N:1 con competiciones).
 */
const request = require('supertest');
const app = require('../app');
const pool = require('../config/db_pgsql');
const { authHeader, ID_INEXISTENTE } = require('./helpers');

const auth = authHeader();
const creadas = [];

afterAll(async () => {
  if (creadas.length > 0) {
    await pool.query('DELETE FROM sedes WHERE id_sede = ANY($1)', [creadas]);
  }
  await pool.end();
});

const nuevaSede = (extra = {}) => ({ nombre: 'Sede Test', municipio: 'Madrid', id_competicion: 1, ...extra });

describe('GET /api/sedes', () => {
  test('sin filtro → todas', async () => {
    const res = await request(app).get('/api/sedes').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('?competicion=1 → solo las de la competición 1', async () => {
    const res = await request(app).get('/api/sedes?competicion=1').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.every((s) => s.id_competicion === 1)).toBe(true);
  });

  test('?competicion=abc → 400', async () => {
    const res = await request(app).get('/api/sedes?competicion=abc').set(auth);
    expect(res.status).toBe(400);
  });

  test('una que no existe → 404', async () => {
    const res = await request(app).get(`/api/sedes/${ID_INEXISTENTE}`).set(auth);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/sedes', () => {
  test('válida → 201 con num_campos 1 por defecto y opcionales a null', async () => {
    const res = await request(app).post('/api/sedes').set(auth).send({ nombre: 'Mínima', id_competicion: 1 });
    expect(res.status).toBe(201);
    creadas.push(res.body.sede.id_sede);
    expect(res.body.sede).toMatchObject({ num_campos: 1, direccion: null, municipio: null });
  });

  test('sin nombre ni competición → 400 con los dos campos', async () => {
    const res = await request(app).post('/api/sedes').set(auth).send({});
    expect(res.status).toBe(400);
    const campos = res.body.errors.map((e) => e.campo);
    expect(campos).toEqual(expect.arrayContaining(['nombre', 'id_competicion']));
  });

  test('num_campos 0 → 400 (0 se valida, no se trata como "vacío")', async () => {
    const res = await request(app).post('/api/sedes').set(auth).send(nuevaSede({ num_campos: 0 }));
    expect(res.status).toBe(400);
    expect(res.body.errors[0].campo).toBe('num_campos');
  });

  test('competición que no existe → 400 (error 23503 de la FK)', async () => {
    const res = await request(app).post('/api/sedes').set(auth).send(nuevaSede({ id_competicion: ID_INEXISTENTE }));
    expect(res.status).toBe(400);
    expect(res.body.msg).toBe('La competición indicada no existe');
  });
});

describe('PUT y DELETE /api/sedes/:id', () => {
  let id;

  beforeAll(async () => {
    const res = await request(app).post('/api/sedes').set(auth).send(nuevaSede());
    id = res.body.sede.id_sede;
    creadas.push(id);
  });

  test('PUT → 200 y puede cambiar de competición', async () => {
    const res = await request(app).put(`/api/sedes/${id}`).set(auth).send(nuevaSede({ num_campos: 3, id_competicion: 2 }));
    expect(res.status).toBe(200);
    expect(res.body.sede).toMatchObject({ num_campos: 3, id_competicion: 2 });
  });

  test('PUT de una que no existe → 404', async () => {
    const res = await request(app).put(`/api/sedes/${ID_INEXISTENTE}`).set(auth).send(nuevaSede());
    expect(res.status).toBe(404);
  });

  test('DELETE → 200 y después 404', async () => {
    expect((await request(app).delete(`/api/sedes/${id}`).set(auth)).status).toBe(200);
    expect((await request(app).get(`/api/sedes/${id}`).set(auth)).status).toBe(404);
  });
});
