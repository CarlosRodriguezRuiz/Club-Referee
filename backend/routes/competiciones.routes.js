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

// GET http://localhost:3000/api/competiciones
router.get('/', competicionesController.getAllCompeticiones);

// GET http://localhost:3000/api/competiciones/1
router.get('/:id', validateId, competicionesController.getCompeticionById);

// GET http://localhost:3000/api/competiciones/1/sedes  (vista con JOIN)
router.get('/:id/sedes', validateId, competicionesController.getCompeticionConSedes);

// POST http://localhost:3000/api/competiciones
router.post('/', validateCompeticion, competicionesController.createCompeticion);

// PUT http://localhost:3000/api/competiciones/1
router.put('/:id', validateId, validateCompeticion, competicionesController.updateCompeticion);

// DELETE http://localhost:3000/api/competiciones/1  (borra en cascada sedes, turnos y designaciones)
router.delete('/:id', validateId, competicionesController.deleteCompeticion);

module.exports = router;
