
const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// ==========================================
// TIEMPO PARA CONSIDERAR UNA SESIÓN ABANDONADA
// ==========================================

const TIEMPO_SESION = 90 * 1000;


// ==========================================
// VALIDAR SEGURIDAD DE CONTRASEÑA
// ==========================================

const validarPassword = (password) => {

    const tieneLongitud = password.length >= 8;
    const tieneMayuscula = /[A-Z]/.test(password);
    const tieneNumero = /[0-9]/.test(password);
    const tieneEspecial = /[^A-Za-z0-9\s]/.test(password);

    return tieneLongitud && tieneMayuscula && tieneNumero && tieneEspecial;
};


// ==========================================
// REGISTRAR PACIENTE
// ==========================================

const registrarPaciente = async (req, res) => {

    try {

        const { nombre, correo, password } = req.body;

        if (!nombre || !correo || !password) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios.'
            });
        }

        if (!validarPassword(password)) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial.'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const usuarioExiste = await Usuario.findOne({
            correo: correoNormalizado
        });

        if (usuarioExiste) {
            return res.status(400).json({
                mensaje: 'Este correo ya está registrado.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const nuevoPaciente = new Usuario({
            nombre,
            correo: correoNormalizado,
            password: passwordHash,
            rol: 'paciente'
        });

        await nuevoPaciente.save();

        res.status(201).json({

            mensaje: 'Paciente registrado correctamente.',

            paciente: {
                id: nuevoPaciente._id,
                nombre: nuevoPaciente.nombre,
                correo: nuevoPaciente.correo,
                rol: nuevoPaciente.rol
            }

        });

    } catch (error) {

        console.error('Error al registrar paciente:', error);

        res.status(500).json({
            mensaje: 'Error al registrar paciente.',
            error: error.message
        });

    }

};


// ==========================================
// INICIAR SESIÓN
// ==========================================

const iniciarSesion = async (req, res) => {

    try {

        const { correo, password, forzarNuevaSesion } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                mensaje: 'Ingresa tu correo y contraseña.'
            });
        }

        const usuario = await Usuario.findOne({
            correo: correo.trim().toLowerCase()
        });

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        if (!usuario.activo) {
            return res.status(403).json({
                mensaje: 'Tu cuenta se encuentra desactivada.'
            });
        }

        const passwordCorrecta = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordCorrecta) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        if (usuario.cambiarPassword) {
            return res.status(200).json({
                mensaje: 'Debes cambiar tu contraseña para continuar.',
                requiereCambioPassword: true,
                correo: usuario.correo
            });
        }

        // COMPROBAR SI ESTA CUENTA TIENE UNA SESIÓN ACTIVA

        const limiteActividad = new Date(Date.now() - TIEMPO_SESION);

        const sesionActiva =
            usuario.sessionId &&
            usuario.ultimaActividad &&
            new Date(usuario.ultimaActividad) > limiteActividad;

        // SI EXISTE UNA SESIÓN, PREGUNTAR ANTES DE REEMPLAZARLA

        if (sesionActiva && forzarNuevaSesion !== true) {

            return res.status(409).json({
                sesionActiva: true,
                mensaje: 'Ya existe una sesión activa. ¿Deseas cerrar la anterior y continuar?'
            });

        }

        // GENERAR IDENTIFICADOR ÚNICO PARA ESTA SESIÓN

        const sessionId = crypto.randomUUID();

        usuario.sessionId = sessionId;
        usuario.ultimaActividad = new Date();

        await usuario.save();

        // GENERAR TOKEN

        const token = jwt.sign(
            {
                id: usuario._id,
                rol: usuario.rol,
                sessionId
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        res.status(200).json({

            mensaje: 'Inicio de sesión exitoso.',
            token,

            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            }

        });

    } catch (error) {

        console.error('Error al iniciar sesión:', error);

        res.status(500).json({
            mensaje: 'Error al iniciar sesión.',
            error: error.message
        });

    }

};


// ==========================================
// CAMBIAR CONTRASEÑA INICIAL
// ==========================================

const cambiarPasswordInicial = async (req, res) => {

    try {

        const { correo, passwordActual, nuevaPassword } = req.body;

        if (!correo || !passwordActual || !nuevaPassword) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos.'
            });
        }

        if (!validarPassword(nuevaPassword)) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial.'
            });
        }

        const usuario = await Usuario.findOne({
            correo: correo.trim().toLowerCase()
        });

        if (!usuario || usuario.rol !== 'especialista') {
            return res.status(404).json({
                mensaje: 'No se encontró la cuenta.'
            });
        }

        if (!usuario.activo) {
            return res.status(403).json({
                mensaje: 'Tu cuenta está desactivada.'
            });
        }

        if (!usuario.cambiarPassword) {
            return res.status(400).json({
                mensaje: 'Tu contraseña ya fue actualizada.'
            });
        }

        const passwordCorrecta = await bcrypt.compare(
            passwordActual,
            usuario.password
        );

        if (!passwordCorrecta) {
            return res.status(401).json({
                mensaje: 'La contraseña temporal es incorrecta.'
            });
        }

        if (passwordActual === nuevaPassword) {
            return res.status(400).json({
                mensaje: 'Debes elegir una contraseña diferente.'
            });
        }

        usuario.password = await bcrypt.hash(nuevaPassword, 10);
        usuario.cambiarPassword = false;

        await usuario.save();

        res.json({
            mensaje: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.'
        });

    } catch (error) {

        console.error('Error al cambiar contraseña:', error);

        res.status(500).json({
            mensaje: 'Error al cambiar la contraseña.'
        });

    }

};


// ==========================================
// CONSULTAR TODOS LOS PACIENTES
// ==========================================

const obtenerPacientes = async (req, res) => {

    try {

        const pacientes = await Usuario.find({
            rol: 'paciente'
        })
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({

            mensaje: 'Pacientes obtenidos correctamente',
            pacientes

        });

    } catch (error) {

        console.error('Error al consultar pacientes:', error);

        res.status(500).json({
            mensaje: 'Error al consultar los pacientes'
        });

    }

};


// ==========================================
// CONSULTAR ESPECIALISTAS
// ==========================================

const obtenerEspecialistas = async (req, res) => {

    try {

        const especialistas = await Usuario.find({
            rol: 'especialista',
            activo: true
        })
            .select('nombre correo especialidad')
            .sort({ nombre: 1 });

        res.json({
            especialistas
        });

    } catch (error) {

        console.error('Error al consultar especialistas:', error);

        res.status(500).json({
            mensaje: 'Error al consultar los especialistas.'
        });

    }

};


// ==========================================
// COMPROBAR ACTIVIDAD DE LA SESIÓN
// ==========================================

const registrarActividad = async (req, res) => {

    try {

        // ACTUALIZAR ÚNICAMENTE LA SESIÓN QUE ENVÍA LA PETICIÓN

        const usuario = await Usuario.findOneAndUpdate(
            {
                _id: req.usuario.id,
                sessionId: req.usuario.sessionId
            },
            {
                ultimaActividad: new Date()
            },
            {
                new: true
            }
        );

        if (!usuario) {
            return res.status(401).json({
                sesionReemplazada: true,
                mensaje: 'Tu sesión ya no está activa.'
            });
        }

        res.status(200).json({
            mensaje: 'Sesión activa.'
        });

    } catch (error) {

        console.error('Error al comprobar actividad:', error);

        res.status(500).json({
            mensaje: 'No se pudo comprobar la actividad.'
        });

    }

};


// ==========================================
// CERRAR SESIÓN
// ==========================================

const cerrarSesion = async (req, res) => {

    try {

        // INVALIDAR SOLAMENTE LA SESIÓN QUE SOLICITA EL CIERRE

        const usuario = await Usuario.findOneAndUpdate(
            {
                _id: req.usuario.id,
                sessionId: req.usuario.sessionId
            },
            {
                sessionId: null,
                ultimaActividad: null
            },
            {
                new: true
            }
        );

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Esta sesión ya no se encuentra activa.'
            });
        }

        res.status(200).json({
            mensaje: 'Sesión cerrada correctamente.'
        });

    } catch (error) {

        console.error('Error al cerrar sesión:', error);

        res.status(500).json({
            mensaje: 'No se pudo cerrar la sesión.'
        });

    }

};


// ==========================================
// EXPORTAR FUNCIONES
// ==========================================

module.exports = {

    registrarPaciente,
    iniciarSesion,
    obtenerPacientes,
    obtenerEspecialistas,
    cambiarPasswordInicial,
    registrarActividad,
    cerrarSesion

};
