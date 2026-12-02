/**
 * @file Rutas de árbitros, montadas en /api/arbitros desde app.js.
 */
const express = require('express');
const arbitrosController = require('../controllers/arbitros.controller');

const router = express.Router();

// GET http://localhost:3000/api/arbitros
router.get('/', arbitrosController.getAllArbitros);

// GET http://localhost:3000/api/arbitros/2
router.get('/:id', arbitrosController.getArbitroById);

// POST http://localhost:3000/api/arbitros
router.post('/', arbitrosController.createArbitro);

// PUT http://localhost:3000/api/arbitros/5
router.put('/:id', arbitrosController.updateArbitro);

// DELETE http://localhost:3000/api/arbitros/5
router.delete('/:id', arbitrosController.deleteArbitro);

module.exports = router;