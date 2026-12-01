
const express = require('express');
const router = express.Router();

const { generarComprobante } = require('../controllers/pdfController');

const {
    verificarToken,
    verificarPaciente
} = require('../middleware/auth');

// Descargar comprobante de una cita
router.get(
    '/cita/:id',
    verificarToken,
    verificarPaciente,
    generarComprobante
);

module.exports = router;
