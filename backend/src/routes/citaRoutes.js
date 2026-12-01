

const express = require('express');

const router = express.Router();

const {
    registrarCita,
    obtenerMisCitas,
    obtenerMisCitasEspecialista,
    cancelarCita,
    obtenerHorariosDisponibles
} = require('../controllers/citaController');

const {
    verificarToken,
    verificarPaciente,
    verificarEspecialista
} = require('../middleware/auth');

// ==========================================
// RUTAS PARA PACIENTES
// ==========================================

// Registrar una cita
router.post('/', verificarToken, verificarPaciente, registrarCita);

// Consultar mis citas
router.get('/mis-citas', verificarToken, verificarPaciente, obtenerMisCitas);

// Cancelar una cita
router.put('/:id/cancelar', verificarToken, verificarPaciente, cancelarCita);

// Consultar horarios disponibles
router.get('/horarios-disponibles', verificarToken, verificarPaciente, obtenerHorariosDisponibles);


// ==========================================
// RUTAS PARA ESPECIALISTAS
// ==========================================

// Consultar únicamente mis propias citas
router.get(
    '/mis-citas-especialista',
    verificarToken,
    verificarEspecialista,
    obtenerMisCitasEspecialista
);

module.exports = router;
