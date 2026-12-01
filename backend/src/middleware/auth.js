
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// ==========================================
// TIEMPO PARA CONSIDERAR UNA SESIÓN ABANDONADA
// ==========================================

const TIEMPO_SESION = 90 * 1000;


// ==========================================
// VERIFICAR TOKEN Y SESIÓN ACTIVA
// ==========================================

const verificarToken = async (req, res, next) => {

    try {

        const encabezado = req.headers.authorization;

        if (!encabezado || !encabezado.startsWith('Bearer ')) {

            return res.status(401).json({
                mensaje: 'No tienes autorización. Inicia sesión.'
            });

        }

        const token = encabezado.split(' ')[1];

        // VERIFICAR TOKEN
        const datos = jwt.verify(token, process.env.JWT_SECRET);

        // VERIFICAR QUE EL TOKEN TENGA IDENTIFICADOR DE SESIÓN
        if (!datos.id || !datos.sessionId) {

            return res.status(401).json({
                mensaje: 'La sesión no es válida.'
            });

        }

        // BUSCAR USUARIO Y COMPROBAR SU SESIÓN
        const usuario = await Usuario.findOne({
            _id: datos.id,
            sessionId: datos.sessionId,
            activo: true
        });

        if (!usuario) {

            return res.status(401).json({
                mensaje: 'Tu sesión se cerró porque se inició otra sesión.'
            });

        }

        // ==========================================
        // COMPROBAR ACTIVIDAD DE LA SESIÓN
        // ==========================================

        const ahora = Date.now();

        const ultimaActividad = usuario.ultimaActividad
            ? new Date(usuario.ultimaActividad).getTime()
            : 0;

        if (
            !ultimaActividad ||
            ahora - ultimaActividad >= TIEMPO_SESION
        ) {

            // INVALIDAR SOLAMENTE ESTA SESIÓN
            await Usuario.updateOne(
                {
                    _id: datos.id,
                    sessionId: datos.sessionId
                },
                {
                    $set: {
                        sessionId: null,
                        ultimaActividad: null
                    }
                }
            );

            return res.status(401).json({
                mensaje: 'Tu sesión expiró. Inicia sesión nuevamente.'
            });

        }

        // ==========================================
        // ACTUALIZAR ACTIVIDAD
        // ==========================================

        await Usuario.updateOne(
            {
                _id: datos.id,
                sessionId: datos.sessionId
            },
            {
                $set: {
                    ultimaActividad: new Date()
                }
            }
        );

        // GUARDAR DATOS DEL USUARIO EN LA PETICIÓN
        req.usuario = datos;

        next();

    } catch (error) {

        console.error('Error al verificar sesión:', error);

        return res.status(401).json({
            mensaje: 'Token inválido o expirado. Inicia sesión nuevamente.'
        });

    }

};


// ==========================================
// VERIFICAR PACIENTE
// ==========================================

const verificarPaciente = (req, res, next) => {

    if (!req.usuario || req.usuario.rol !== 'paciente') {

        return res.status(403).json({
            mensaje: 'Esta sección es exclusiva para pacientes.'
        });

    }

    next();

};


// ==========================================
// VERIFICAR ADMINISTRADOR
// ==========================================

const verificarAdministrador = (req, res, next) => {

    if (!req.usuario || req.usuario.rol !== 'administrador') {

        return res.status(403).json({
            mensaje: 'No tienes permisos para realizar esta acción.'
        });

    }

    next();

};

// ==========================================
// VERIFICAR ESPECIALISTA
// ==========================================

const verificarEspecialista = (req, res, next) => {

    if (!req.usuario || req.usuario.rol !== 'especialista') {

        return res.status(403).json({
            mensaje: 'Esta sección es exclusiva para especialistas.'
        });

    }

    next();

};
// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {
    verificarToken,
    verificarPaciente,
    verificarAdministrador,
    verificarEspecialista
};
