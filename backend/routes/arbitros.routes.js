/**
 * @file Rutas de árbitros, montadas en /api/arbitros desde app.js.
 * Cada ruta valida los datos de entrada antes de llegar al controlador.
 */
const express = require('express');
const arbitrosController = require('../controllers/arbitros.controller');
const {
  validateId,
  validateArbitro,
  validatePaginacion,
} = require('../validators/arbitros.validators');

const router = express.Router();

// GET http://localhost:3000/api/arbitros?page=1&limit=10
router.get('/', validatePaginacion, arbitrosController.getAllArbitros);

// GET http://localhost:3000/api/arbitros/2
router.get('/:id', validateId, arbitrosController.getArbitroById);

// GET http://localhost:3000/api/arbitros/2/designaciones  (vista con JOIN)
router.get('/:id/designaciones', validateId, arbitrosController.getDesignacionesDeArbitro);

// POST http://localhost:3000/api/arbitros
router.post('/', validateArbitro, arbitrosController.createArbitro);

// PUT http://localhost:3000/api/arbitros/5
router.put('/:id', validateId, validateArbitro, arbitrosController.updateArbitro);

// DELETE http://localhost:3000/api/arbitros/5
router.delete('/:id', validateId, arbitrosController.deleteArbitro);

module.exports = router;