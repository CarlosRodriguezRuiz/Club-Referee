/**
 * @file Controlador de autenticación: login del admin con bcrypt y JWT.
 */
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const adminsModel = require('../models/admins.model');

/** Cuánto dura el token. Pasado este tiempo, el admin tiene que volver a hacer login. */
const DURACION_TOKEN = '8h'; // una jornada de trabajo

/**
 * POST /api/auth/login
 * Comprueba email y contraseña y, si son correctos, devuelve un token JWT firmado.
 *
 * Seguridad:
 * - Mismo mensaje (401) si el email no existe o si la contraseña está mal:
 *   así no se puede averiguar qué emails están registrados.
 * - La contraseña se compara con bcrypt.compare: el hash nunca se "descifra".
 * - El token solo lleva datos no sensibles (se pueden leer); la firma impide modificarlos.
 * - El hash de la contraseña nunca se incluye en la respuesta.
 * @async
 * @param {import('express').Request} req - body: { email, password }
 * @param {import('express').Response} res
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await adminsModel.getAdminByEmail(email);
    // Si no hay admin, ni siquiera se compara: false. Si lo hay, bcrypt decide.
    const passwordCorrecta = admin ? await bcrypt.compare(password, admin.password) : false;

    if (!passwordCorrecta) {
      return res.status(401).json({ msg: 'Email o contraseña incorrectos' });
    }

    // Payload: lo justo para saber quién es en cada petición
    const payload = { id_admin: admin.id_admin, nombre: admin.nombre, email: admin.email };
    const token = jwt.sign(payload, process.env.ULTRA_SECRET_KEY, { expiresIn: DURACION_TOKEN });

    res.status(200).json({
      msg: `Bienvenido, ${admin.nombre}`,
      token,
      admin: payload, // para que el front muestre el nombre sin decodificar el token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: 'Error en el servidor' });
  }
};

module.exports = {
  login,
};
