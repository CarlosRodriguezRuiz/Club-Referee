/**
 * @file Rutas de árbitros, montadas en /api/arbitros desde app.js.
 * Cada ruta valida los datos de entrada antes de llegar al controlador.
 * Los bloques @swagger los lee config/swagger.js para generar /api-docs.
 */
const express = require('express');
const arbitrosController = require('../controllers/arbitros.controller');
const {
  validateId,
  validateArbitro,
  validatePaginacion,
} = require('../validators/arbitros.validators');

const router = express.Router();

/**
 * @swagger
 * /api/arbitros:
 *   get:
 *     tags: [Árbitros]
 *     summary: Lista los árbitros con paginación
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer, minimum: 1, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, minimum: 1, maximum: 100, default: 10 } }
 *     responses:
 *       200:
 *         description: Página de árbitros
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 page: { type: integer, example: 1 }
 *                 limit: { type: integer, example: 10 }
 *                 total: { type: integer, example: 4 }
 *                 totalPages: { type: integer, example: 1 }
 *                 arbitros:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Arbitro' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *   post:
 *     tags: [Árbitros]
 *     summary: Crea un árbitro
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ArbitroInput' }
 *     responses:
 *       201:
 *         description: Árbitro creado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Árbitro creado' }
 *                 arbitro: { $ref: '#/components/schemas/Arbitro' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       409:
 *         description: Ya existe un árbitro con ese teléfono o email
 *         content:
 *           application/json:
 *             example: { msg: 'Ya existe un árbitro con ese teléfono o email' }
 */
// GET http://localhost:3000/api/arbitros?page=1&limit=10
router.get('/', validatePaginacion, arbitrosController.getAllArbitros);

/**
 * @swagger
 * /api/arbitros/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/IdPath'
 *   get:
 *     tags: [Árbitros]
 *     summary: Obtiene un árbitro
 *     responses:
 *       200:
 *         description: El árbitro
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Arbitro' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   put:
 *     tags: [Árbitros]
 *     summary: Actualiza un árbitro (todos los datos)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ArbitroInput' }
 *     responses:
 *       200:
 *         description: Árbitro actualizado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Árbitro actualizado' }
 *                 arbitro: { $ref: '#/components/schemas/Arbitro' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *       409:
 *         description: Teléfono o email repetido
 *   delete:
 *     tags: [Árbitros]
 *     summary: Borra un árbitro
 *     description: Si tiene designaciones no se borra (409); en ese caso hay que marcarlo como inactivo.
 *     responses:
 *       200:
 *         description: Árbitro borrado
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *       409:
 *         description: Tiene designaciones
 *         content:
 *           application/json:
 *             example: { msg: 'No se puede borrar: el árbitro tiene designaciones. Márcalo como inactivo' }
 */
// GET http://localhost:3000/api/arbitros/2
router.get('/:id', validateId, arbitrosController.getArbitroById);

/**
 * @swagger
 * /api/arbitros/{id}/designaciones:
 *   get:
 *     tags: [Árbitros]
 *     summary: Agenda del árbitro (vista con JOIN)
 *     description: Sus designaciones con turno, sede y competición, ordenadas por fecha. Sin designaciones → lista vacía, no 404.
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       200:
 *         description: Árbitro y sus designaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 arbitro: { $ref: '#/components/schemas/Arbitro' }
 *                 total: { type: integer, example: 2 }
 *                 designaciones:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id_designacion: { type: integer }
 *                       rol: { type: string }
 *                       estado: { type: string }
 *                       motivo_rechazo: { type: string, nullable: true }
 *                       hora_llegada: { type: string, nullable: true }
 *                       id_turno: { type: integer }
 *                       inicio: { type: string }
 *                       fin: { type: string }
 *                       campo: { type: string }
 *                       id_sede: { type: integer }
 *                       sede: { type: string }
 *                       municipio: { type: string }
 *                       direccion: { type: string }
 *                       id_competicion: { type: integer }
 *                       competicion: { type: string, nullable: true }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 */
// GET http://localhost:3000/api/arbitros/2/designaciones  (vista con JOIN)
router.get('/:id/designaciones', validateId, arbitrosController.getDesignacionesDeArbitro);

// POST http://localhost:3000/api/arbitros
router.post('/', validateArbitro, arbitrosController.createArbitro);

// PUT http://localhost:3000/api/arbitros/5
router.put('/:id', validateId, validateArbitro, arbitrosController.updateArbitro);

// DELETE http://localhost:3000/api/arbitros/5
router.delete('/:id', validateId, arbitrosController.deleteArbitro);

module.exports = router;
