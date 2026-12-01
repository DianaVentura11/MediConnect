
const express = require('express');
const router = express.Router();
const { obtenerTodasLasCitas } = require('../controllers/citaController');
const { cambiarEstadoCita } = require('../controllers/citaController');
const {
    crearUsuario,
    obtenerUsuarios,
    actualizarUsuario,
    eliminarUsuario,
    obtenerHorariosEspecialistas,
    agregarHorario,
    actualizarHorario,
    eliminarHorario
} = require('../controllers/adminController');

const {
    verificarToken,
    verificarAdministrador
} = require('../middleware/auth');

// REGISTRAR ESPECIALISTA
router.post(
    '/especialistas',
    verificarToken,
    verificarAdministrador,
    crearUsuario
);

// CONSULTAR PACIENTES O ESPECIALISTAS
router.get('/usuarios', verificarToken, verificarAdministrador, obtenerUsuarios);

// ACTUALIZAR USUARIO
router.put('/usuarios/:id', verificarToken, verificarAdministrador, actualizarUsuario);

// ELIMINAR USUARIO
router.delete('/usuarios/:id', verificarToken, verificarAdministrador, eliminarUsuario);
//rolesdel admin de que cancear citas y eos
router.get('/citas', verificarToken, verificarAdministrador, obtenerTodasLasCitas);
router.put('/citas/:id/estado', verificarToken, verificarAdministrador, cambiarEstadoCita);
// ======================================
// GESTIÓN DE HORARIOS
// ======================================

// Consultar horarios de todos los especialistas
router.get(
    '/horarios',
    verificarToken,
    verificarAdministrador,
    obtenerHorariosEspecialistas
);

// Agregar horario a un especialista
router.post(
    '/especialistas/:id/horarios',
    verificarToken,
    verificarAdministrador,
    agregarHorario
);

// Editar horario
router.put(
    '/horarios/:id',
    verificarToken,
    verificarAdministrador,
    actualizarHorario
);

// Eliminar horario
router.delete(
    '/horarios/:id',
    verificarToken,
    verificarAdministrador,
    eliminarHorario
);
module.exports = router;
