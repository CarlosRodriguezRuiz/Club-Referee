/**
 * @file Tests del login y del middleware verifiedToken.
 * Usa la contraseña real del admin (ADMIN_PASSWORD del .env, la misma que guardó el seeder).
 */
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const pool = require('../config/db_pgsql');

const EMAIL = 'ruben@clubreferee.es';
const PASSWORD = process.env.ADMIN_PASSWORD;

afterAll(() => pool.end()); // cierra la conexión o Jest no termina

describe('POST /api/auth/login', () => {
  test('login correcto → 200 con token y sin la contraseña', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: EMAIL, password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.admin).toEqual({ id_admin: 1, nombre: 'Rubén', email: EMAIL });

    const payload = jwt.decode(res.body.token); // decode NO comprueba la firma: solo lee
    expect(payload.password).toBeUndefined();
    expect(payload.exp - payload.iat).toBe(8 * 60 * 60); // caduca a las 8 horas
  });

  test('el email no distingue mayúsculas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: EMAIL.toUpperCase(), password: PASSWORD });
    expect(res.status).toBe(200);
  });

  test('contraseña mala y email inexistente dan el MISMO 401', async () => {
    const malaPassword = await request(app).post('/api/auth/login').send({ email: EMAIL, password: 'no-es-esta' });
    const noExiste = await request(app).post('/api/auth/login').send({ email: 'nadie@mail.com', password: PASSWORD });

    expect(malaPassword.status).toBe(401);
    expect(noExiste.status).toBe(401);
    expect(malaPassword.body).toEqual(noExiste.body); // no se puede saber qué emails existen
  });

  test('body vacío → 400 con los dos campos', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    const campos = res.body.errors.map((e) => e.campo);
    expect(campos).toEqual(expect.arrayContaining(['email', 'password']));
  });
});

describe('verifiedToken (rutas protegidas)', () => {
  const firmar = (payload, opciones) => jwt.sign(payload, process.env.ULTRA_SECRET_KEY, opciones);

  test('rutas públicas: /api responde sin token', async () => {
    const res = await request(app).get('/api');
    expect(res.status).toBe(200);
  });

  test('sin cabecera Authorization → 401', async () => {
    const res = await request(app).get('/api/arbitros');
    expect(res.status).toBe(401);
    expect(res.body.msg).toMatch(/falta el token/);
  });

  test('sin la palabra Bearer → 401', async () => {
    const token = firmar({ id_admin: 1 }, { expiresIn: '5m' });
    const res = await request(app).get('/api/arbitros').set('Authorization', token);
    expect(res.status).toBe(401);
  });

  test('token firmado con otra clave → 401 "Token no válido"', async () => {
    const falso = jwt.sign({ id_admin: 1 }, 'otra-clave-cualquiera');
    const res = await request(app).get('/api/arbitros').set('Authorization', `Bearer ${falso}`);
    expect(res.status).toBe(401);
    expect(res.body.msg).toBe('Token no válido');
  });

  test('token caducado → 401 "La sesión ha caducado"', async () => {
    const haceUnRato = Math.floor(Date.now() / 1000) - 60;
    const caducado = firmar({ id_admin: 1, exp: haceUnRato });
    const res = await request(app).get('/api/arbitros').set('Authorization', `Bearer ${caducado}`);
    expect(res.status).toBe(401);
    expect(res.body.msg).toMatch(/caducado/);
  });

  test('token válido → deja pasar (200)', async () => {
    const token = firmar({ id_admin: 1 }, { expiresIn: '5m' });
    const res = await request(app).get('/api/arbitros').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  test.each(['/api/competiciones', '/api/sedes', '/api/turnos', '/api/designaciones'])(
    '%s también está protegida',
    async (url) => {
      const res = await request(app).get(url);
      expect(res.status).toBe(401);
    },
  );
});
