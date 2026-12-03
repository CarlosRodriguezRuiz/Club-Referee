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

// GET http://localhost:3000/api/turnos
// GET http://localhost:3000/api/turnos?sede=1
router.get('/', validateFiltroTurnos, turnosController.getAllTurnos);

// GET http://localhost:3000/api/turnos/1
router.get('/:id', validateId, turnosController.getTurnoById);

// POST http://localhost:3000/api/turnos
router.post('/', validateTurno, turnosController.createTurno);

// PUT http://localhost:3000/api/turnos/1
router.put('/:id', validateId, validateTurno, turnosController.updateTurno);

// DELETE http://localhost:3000/api/turnos/1  (borra en cascada sus designaciones)
router.delete('/:id', validateId, turnosController.deleteTurno);

module.exports = router;
