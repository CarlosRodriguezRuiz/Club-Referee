/**
 * @file Rutas de sedes, montadas en /api/sedes desde app.js.
 * Cada ruta valida los datos de entrada antes de llegar al controlador.
 */
const express = require('express');
const sedesController = require('../controllers/sedes.controller');
const {
  validateId,
  validateSede,
  validateFiltroSedes,
} = require('../validators/sedes.validators');

const router = express.Router();

/**
 * @swagger
 * /api/sedes:
 *   get:
 *     tags: [Sedes]
 *     summary: Lista las sedes (opcionalmente las de una competición)
 *     parameters:
 *       - in: query
 *         name: competicion
 *         description: id_competicion para filtrar
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Lista de sedes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Sede' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *   post:
 *     tags: [Sedes]
 *     summary: Crea una sede
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SedeInput' }
 *     responses:
 *       201:
 *         description: Sede creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Sede creada' }
 *                 sede: { $ref: '#/components/schemas/Sede' }
 *       400:
 *         description: Datos no válidos o la competición indicada no existe
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 */
// GET http://localhost:3000/api/sedes
// GET http://localhost:3000/api/sedes?competicion=1
router.get('/', validateFiltroSedes, sedesController.getAllSedes);

/**
 * @swagger
 * /api/sedes/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/IdPath'
 *   get:
 *     tags: [Sedes]
 *     summary: Obtiene una sede
 *     responses:
 *       200:
 *         description: La sede
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Sede' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   put:
 *     tags: [Sedes]
 *     summary: Actualiza una sede
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SedeInput' }
 *     responses:
 *       200:
 *         description: Sede actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Sede actualizada' }
 *                 sede: { $ref: '#/components/schemas/Sede' }
 *       400:
 *         description: Datos no válidos o la competición indicada no existe
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   delete:
 *     tags: [Sedes]
 *     summary: Borra una sede
 *     description: ⚠ Borra en CASCADA sus turnos y designaciones.
 *     responses:
 *       200:
 *         description: Sede borrada junto con sus turnos y designaciones
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 */
// GET http://localhost:3000/api/sedes/1
router.get('/:id', validateId, sedesController.getSedeById);

// POST http://localhost:3000/api/sedes
router.post('/', validateSede, sedesController.createSede);

// PUT http://localhost:3000/api/sedes/1
router.put('/:id', validateId, validateSede, sedesController.updateSede);

// DELETE http://localhost:3000/api/sedes/1  (borra en cascada turnos y designaciones)
router.delete('/:id', validateId, sedesController.deleteSede);

module.exports = router;
