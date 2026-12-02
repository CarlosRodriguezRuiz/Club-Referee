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

// GET http://localhost:3000/api/sedes
// GET http://localhost:3000/api/sedes?competicion=1
router.get('/', validateFiltroSedes, sedesController.getAllSedes);

// GET http://localhost:3000/api/sedes/1
router.get('/:id', validateId, sedesController.getSedeById);

// POST http://localhost:3000/api/sedes
router.post('/', validateSede, sedesController.createSede);

// PUT http://localhost:3000/api/sedes/1
router.put('/:id', validateId, validateSede, sedesController.updateSede);

// DELETE http://localhost:3000/api/sedes/1  (borra en cascada turnos y designaciones)
router.delete('/:id', validateId, sedesController.deleteSede);

module.exports = router;
