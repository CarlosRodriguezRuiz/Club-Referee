/**
 * @file Rutas de competiciones, montadas en /api/competiciones desde app.js.
 * Cada ruta valida los datos de entrada antes de llegar al controlador.
 */
const express = require('express');
const competicionesController = require('../controllers/competiciones.controller');
const {
  validateId,
  validateCompeticion,
} = require('../validators/competiciones.validators');

const router = express.Router();

/**
 * @swagger
 * /api/competiciones:
 *   get:
 *     tags: [Competiciones]
 *     summary: Lista todas las competiciones
 *     responses:
 *       200:
 *         description: Lista de competiciones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Competicion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *   post:
 *     tags: [Competiciones]
 *     summary: Crea una competición
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CompeticionInput' }
 *     responses:
 *       201:
 *         description: Competición creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Competición creada' }
 *                 competicion: { $ref: '#/components/schemas/Competicion' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 */
// GET http://localhost:3000/api/competiciones
router.get('/', competicionesController.getAllCompeticiones);

/**
 * @swagger
 * /api/competiciones/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/IdPath'
 *   get:
 *     tags: [Competiciones]
 *     summary: Obtiene una competición
 *     responses:
 *       200:
 *         description: La competición
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Competicion' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   put:
 *     tags: [Competiciones]
 *     summary: Actualiza una competición
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CompeticionInput' }
 *     responses:
 *       200:
 *         description: Competición actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Competición actualizada' }
 *                 competicion: { $ref: '#/components/schemas/Competicion' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   delete:
 *     tags: [Competiciones]
 *     summary: Borra una competición
 *     description: ⚠ Borra en CASCADA sus sedes, turnos y designaciones.
 *     responses:
 *       200:
 *         description: Competición borrada junto con sus sedes, turnos y designaciones
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 */
// GET http://localhost:3000/api/competiciones/1
router.get('/:id', validateId, competicionesController.getCompeticionById);

/**
 * @swagger
 * /api/competiciones/{id}/sedes:
 *   get:
 *     tags: [Competiciones]
 *     summary: Competición con sus sedes (vista con LEFT JOIN)
 *     description: Si la competición no tiene sedes, devuelve sedes vacío y total_sedes 0 (no 404).
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       200:
 *         description: Competición y sus sedes
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Competicion'
 *                 - type: object
 *                   properties:
 *                     total_sedes: { type: integer, example: 2 }
 *                     sedes:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id_sede: { type: integer }
 *                           nombre: { type: string }
 *                           direccion: { type: string }
 *                           municipio: { type: string }
 *                           num_campos: { type: integer }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 */
// GET http://localhost:3000/api/competiciones/1/sedes  (vista con JOIN)
router.get('/:id/sedes', validateId, competicionesController.getCompeticionConSedes);

// POST http://localhost:3000/api/competiciones
router.post('/', validateCompeticion, competicionesController.createCompeticion);

// PUT http://localhost:3000/api/competiciones/1
router.put('/:id', validateId, validateCompeticion, competicionesController.updateCompeticion);

// DELETE http://localhost:3000/api/competiciones/1  (borra en cascada sedes, turnos y designaciones)
router.delete('/:id', validateId, competicionesController.deleteCompeticion);

module.exports = router;
