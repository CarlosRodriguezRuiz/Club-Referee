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
} = require('../validators/designaciones.validators');

const router = express.Router();

// GET http://localhost:3000/api/designaciones
// GET http://localhost:3000/api/designaciones?turno=1
router.get('/', validateFiltroDesignaciones, designacionesController.getAllDesignaciones);

// GET http://localhost:3000/api/designaciones/1
router.get('/:id', validateId, designacionesController.getDesignacionById);

// POST http://localhost:3000/api/designaciones
router.post('/', validateDesignacion, designacionesController.createDesignacion);

// PUT http://localhost:3000/api/designaciones/1  (turno, árbitro, rol y hora de llegada)
router.put('/:id', validateId, validateDesignacion, designacionesController.updateDesignacion);

// PATCH http://localhost:3000/api/designaciones/1/estado  (solo el estado)
router.patch('/:id/estado', validateId, validateEstado, designacionesController.updateEstadoDesignacion);

// DELETE http://localhost:3000/api/designaciones/1
router.delete('/:id', validateId, designacionesController.deleteDesignacion);

module.exports = router;
