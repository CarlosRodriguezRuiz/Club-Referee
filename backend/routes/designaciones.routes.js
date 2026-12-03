/**
 * @file Rutas de designaciones, montadas en /api/designaciones desde app.js.
 * Cada ruta valida los datos de entrada antes de llegar al controlador.
 */
const express = require('express');
const designacionesController = require('../controllers/designaciones.controller');
const {
  validateId,
  validateDesignacion,
  validateEstado,
  validateFiltroDesignaciones,
  validateFiltrosDetalle,
} = require('../validators/designaciones.validators');

const router = express.Router();

/**
 * @swagger
 * /api/designaciones:
 *   get:
 *     tags: [Designaciones]
 *     summary: Lista las designaciones (opcionalmente las de un turno)
 *     parameters:
 *       - in: query
 *         name: turno
 *         description: id_turno para filtrar
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Lista de designaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Designacion' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *   post:
 *     tags: [Designaciones]
 *     summary: Designa un árbitro a un turno
 *     description: Se crea en estado 'sin_avisar'. El id_admin se guarda a partir del token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DesignacionInput' }
 *     responses:
 *       201:
 *         description: Designación creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Designación creada' }
 *                 designacion: { $ref: '#/components/schemas/Designacion' }
 *       400:
 *         description: Datos no válidos, o el turno o el árbitro no existen
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       409:
 *         description: El árbitro ya está en ese turno, o ese rol ya está cubierto
 *         content:
 *           application/json:
 *             example: { msg: 'Ese rol ya está cubierto en este turno' }
 */
// GET http://localhost:3000/api/designaciones
// GET http://localhost:3000/api/designaciones?turno=1
router.get('/', validateFiltroDesignaciones, designacionesController.getAllDesignaciones);

/**
 * @swagger
 * /api/designaciones/detalle:
 *   get:
 *     tags: [Designaciones]
 *     summary: Designaciones con datos legibles (vista con JOIN de 5 tablas), filtros y paginación
 *     description: Todos los filtros son opcionales y se pueden combinar.
 *     parameters:
 *       - { in: query, name: fecha, description: 'Día del turno (YYYY-MM-DD)', schema: { type: string, format: date, example: '2026-12-05' } }
 *       - { in: query, name: competicion, description: id_competicion, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: sede, description: id_sede, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: estado, schema: { type: string, enum: [sin_avisar, avisada, confirmada, rechazada] } }
 *       - { in: query, name: arbitro, description: id_arbitro, schema: { type: integer, minimum: 1 } }
 *       - { in: query, name: page, schema: { type: integer, minimum: 1, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, minimum: 1, maximum: 100, default: 10 } }
 *     responses:
 *       200:
 *         description: Página de designaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 page: { type: integer, example: 1 }
 *                 limit: { type: integer, example: 10 }
 *                 total: { type: integer, example: 5 }
 *                 totalPages: { type: integer, example: 1 }
 *                 filtros: { type: object, description: 'Los filtros aplicados', example: { estado: 'avisada' } }
 *                 designaciones:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/DesignacionDetalle' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 */
// GET http://localhost:3000/api/designaciones/detalle?fecha=2026-12-05&estado=sin_avisar&page=1&limit=10
// Vista con JOIN. Tiene que ir ANTES de '/:id': si no, Express tomaría "detalle" como un id → 400.
router.get('/detalle', validateFiltrosDetalle, designacionesController.getDesignacionesDetalle);

/**
 * @swagger
 * /api/designaciones/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/IdPath'
 *   get:
 *     tags: [Designaciones]
 *     summary: Obtiene una designación
 *     responses:
 *       200:
 *         description: La designación
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Designacion' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *   put:
 *     tags: [Designaciones]
 *     summary: Edita turno, árbitro, rol y hora de llegada (el estado no se toca)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DesignacionInput' }
 *     responses:
 *       200:
 *         description: Designación actualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Designación actualizada' }
 *                 designacion: { $ref: '#/components/schemas/Designacion' }
 *       400:
 *         description: Datos no válidos, o el turno o el árbitro no existen
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 *       409:
 *         description: El árbitro ya está en ese turno, o ese rol ya está cubierto
 *   delete:
 *     tags: [Designaciones]
 *     summary: Borra una designación
 *     responses:
 *       200:
 *         description: Designación borrada
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 */
// GET http://localhost:3000/api/designaciones/1
router.get('/:id', validateId, designacionesController.getDesignacionById);

// POST http://localhost:3000/api/designaciones
router.post('/', validateDesignacion, designacionesController.createDesignacion);

// PUT http://localhost:3000/api/designaciones/1  (turno, árbitro, rol y hora de llegada)
router.put('/:id', validateId, validateDesignacion, designacionesController.updateDesignacion);

/**
 * @swagger
 * /api/designaciones/{id}/estado:
 *   patch:
 *     tags: [Designaciones]
 *     summary: Cambia solo el estado de una designación
 *     description: Si es 'rechazada' el motivo es obligatorio; con cualquier otro estado el motivo se borra.
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/EstadoInput' }
 *           examples:
 *             confirmar: { value: { estado: confirmada } }
 *             rechazar: { value: { estado: rechazada, motivo_rechazo: 'Tengo partido como jugador' } }
 *     responses:
 *       200:
 *         description: Estado cambiado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg: { type: string, example: 'Designación marcada como confirmada' }
 *                 designacion: { $ref: '#/components/schemas/Designacion' }
 *       400: { $ref: '#/components/responses/ErrorValidacion' }
 *       401: { $ref: '#/components/responses/NoAutorizado' }
 *       404: { $ref: '#/components/responses/NoEncontrado' }
 */
// PATCH http://localhost:3000/api/designaciones/1/estado  (solo el estado)
router.patch('/:id/estado', validateId, validateEstado, designacionesController.updateEstadoDesignacion);

// DELETE http://localhost:3000/api/designaciones/1
router.delete('/:id', validateId, designacionesController.deleteDesignacion);

module.exports = router;
