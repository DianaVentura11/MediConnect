
const express = require('express');

const router = express.Router();

const {
    registrarPaciente,
    iniciarSesion,
    obtenerPacientes,
    obtenerEspecialistas,
    cambiarPasswordInicial,
    registrarActividad,
    cerrarSesion
} = require('../controllers/usuarioController');

const {
    verificarToken,
    verificarAdministrador
} = require('../middleware/auth');

// Registrar paciente
router.post('/registro', registrarPaciente);

// Iniciar sesión
router.post('/login', iniciarSesion);

// Consultar pacientes (solo administrador)
router.get(
    '/pacientes',
    verificarToken,
    verificarAdministrador,
    obtenerPacientes
);

// Cambiar contraseña temporal
router.post('/cambiar-password-inicial', cambiarPasswordInicial);

// Consultar especialistas activos
router.get(
    '/especialistas',
    verificarToken,
    obtenerEspecialistas
);

// Comprobar actividad de la sesión
router.post(
    '/actividad',
    verificarToken,
    registrarActividad
);

// Cerrar sesión
router.post(
    '/logout',
    verificarToken,
    cerrarSesion
);

module.exports = router;
