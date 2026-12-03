/**
 * @file Rutas de turnos, montadas en /api/turnos desde app.js.
 * Cada ruta valida los datos de entrada antes de llegar al controlador.
 */
const express = require('express');
const turnosController = require('../controllers/turnos.controller');
const {
  validateId,
  validateTurno,
  validateFiltroTurnos,
} = require('../validators/turnos.validators');

const router = express.Router();

/**
 * @swagger
 * /api/turnos:
 *   get:
 *     tags: [Turnos]
 *     summary: Lista los turnos ordenados por inicio (opcionalmente los de una sede)
 *     parameters:
 *       - in: query
 *         name: sede
 *         description: id_sede para filtrar
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Lista de turnos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Turno' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *   post:
 *     tags: [Turnos]
 *     summary: Crea un turno
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TurnoInput' }
 *     responses:
 *       201:
 *         description: Turno creado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Turno creado' }
 *                 turno: { $ref: '#/components/schemas/Turno' }
 *       400:
 *         description: Datos no válidos (p.ej. fin anterior a inicio) o la sede indicada no existe
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 */
// GET http://localhost:3000/api/turnos
// GET http://localhost:3000/api/turnos?sede=1
router.get('/', validateFiltroTurnos, turnosController.getAllTurnos);

/**
 * @swagger
 * /api/turnos/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/IdPath'
 *   get:
 *     tags: [Turnos]
 *     summary: Obtiene un turno
 *     responses:
 *       200:
 *         description: El turno
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Turno' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   put:
 *     tags: [Turnos]
 *     summary: Actualiza un turno
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TurnoInput' }
 *     responses:
 *       200:
 *         description: Turno actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Turno actualizado' }
 *                 turno: { $ref: '#/components/schemas/Turno' }
 *       400:
 *         description: Datos no válidos o la sede indicada no existe
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   delete:
 *     tags: [Turnos]
 *     summary: Borra un turno
 *     description: ⚠ Borra en CASCADA sus designaciones.
 *     responses:
 *       200:
 *         description: Turno borrado junto con sus designaciones
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 */
// GET http://localhost:3000/api/turnos/1
router.get('/:id', validateId, turnosController.getTurnoById);

// POST http://localhost:3000/api/turnos
router.post('/', validateTurno, turnosController.createTurno);

// PUT http://localhost:3000/api/turnos/1
router.put('/:id', validateId, validateTurno, turnosController.updateTurno);

// DELETE http://localhost:3000/api/turnos/1  (borra en cascada sus designaciones)
router.delete('/:id', validateId, turnosController.deleteTurno);

module.exports = router;
