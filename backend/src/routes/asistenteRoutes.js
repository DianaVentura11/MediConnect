// ==========================================
// RUTAS DEL ASISTENTE MEDIBOT
// ==========================================

const express = require('express');

const router = express.Router();

const {

    consultarSintomas,
    consultarAyuda,
    obtenerPreguntas,
    comprobarAlarma,
    evaluarSistemaExperto

} = require('../controllers/asistenteController');

const {

    verificarToken,
    verificarPaciente

} = require('../middleware/auth');


// ==========================================
// ORIENTACION MEDICA BASICA
// ==========================================

router.post(
    '/sintomas',
    verificarToken,
    verificarPaciente,
    consultarSintomas
);


// ==========================================
// AYUDA DE MEDICONNECT
// ==========================================

router.post(
    '/ayuda',
    verificarToken,
    verificarPaciente,
    consultarAyuda
);


// ==========================================
// PREGUNTAS DINAMICAS
// ==========================================

router.post(
    '/preguntas',
    verificarToken,
    verificarPaciente,
    obtenerPreguntas
);


// ==========================================
// COMPROBAR SENALES DE ALARMA
// ==========================================

router.post(
    '/alarma',
    verificarToken,
    verificarPaciente,
    comprobarAlarma
);


// ==========================================
// SISTEMA EXPERTO AVANZADO
// ==========================================

router.post(
    '/evaluar',
    verificarToken,
    verificarPaciente,
    evaluarSistemaExperto
);


module.exports = router;