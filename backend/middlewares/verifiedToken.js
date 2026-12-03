/**
 * @file Middleware de autenticación: deja pasar solo peticiones con un token JWT válido.
 * Se pone delante de las rutas protegidas, igual que los validadores:
 *   router.delete('/:id', verifiedToken, validateId, controller.deleteX)
 */
const jwt = require('jsonwebtoken');

/**
 * Comprueba el token del header Authorization ("Bearer <token>").
 * - Sin token o con formato incorrecto → 401.
 * - Token caducado → 401 (el front debe mandar al usuario al login).
 * - Token falso, modificado o firmado con otra clave → 401.
 * - Token válido → guarda el payload en req.admin y llama a next().
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const verifiedToken = (req, res, next) => {
  // 1. Leer el header. Express pone los nombres de los headers en minúsculas.
  const authHeader = req.headers.authorization; // "Bearer eyJhbGciOi..."

  // 2. Separar las dos partes: "Bearer" y el token
  const [tipo, token] = authHeader?.split(' ') ?? [];
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ msg: 'Acceso denegado: falta el token (Authorization: Bearer <token>)' });
  }

  try {
    // 3. Verificar la firma y la caducidad. Si algo falla, lanza un error.
    const payload = jwt.verify(token, process.env.ULTRA_SECRET_KEY);

    // 4. Pasar los datos del admin a los siguientes middlewares y al controlador
    req.admin = payload; // { id_admin, nombre, email, iat, exp }
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ msg: 'La sesión ha caducado: vuelve a iniciar sesión' });
    }
    return res.status(401).json({ msg: 'Token no válido' }); // JsonWebTokenError: firma mala, token corrupto...
  }
};

module.exports = verifiedToken;
