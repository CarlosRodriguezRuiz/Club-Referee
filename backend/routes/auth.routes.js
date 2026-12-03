/**
 * @file Rutas de autenticación, montadas en /api/auth desde app.js.
 * El login es la única ruta que NO necesita token: es donde se consigue.
 */
const express = require('express');
const authController = require('../controllers/auth.controller');
const { validateLogin } = require('../validators/auth.validators');

const router = express.Router();

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login del administrador
 *     description: Devuelve un token JWT válido 8 horas. Cópialo y pégalo en el botón Authorize.
 *     security: []   # ruta pública: anula el candado global
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Login correcto
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Bienvenido, Rubén' }
 *                 token: { type: string, example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
 *                 admin: { $ref: '#/components/schemas/Admin' }
 *       400:
 *         $ref: '#/components/responses/ErrorValidacion'
 *       401:
 *         description: Email o contraseña incorrectos (mismo mensaje en los dos casos, a propósito)
 *         content:
 *           application/json:
 *             example: { msg: 'Email o contraseña incorrectos' }
 */
// POST http://localhost:3000/api/auth/login   body: { "email": "...", "password": "..." }
router.post('/login', validateLogin, authController.login);

module.exports = router;
