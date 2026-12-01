
const Usuario = require('../models/Usuario');
const Cita = require('../models/cita');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Horario = require('../models/Horario');
const transporter = require('../config/email');
const crypto = require('crypto');
// CREAR PACIENTE O ESPECIALISTA

const crearUsuario = async (req, res) => {
    try {
        const { nombre, correo, especialidad, horarios } = req.body;

        // Validar datos
        if (!nombre || !correo || !especialidad || !horarios || !horarios.length) {
            return res.status(400).json({
                mensaje: 'Completa todos los datos del especialista y sus horarios.'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        // Verificar correo
        const existe = await Usuario.findOne({
            correo: correoNormalizado
        });

        if (existe) {
            return res.status(400).json({
                mensaje: 'Este correo ya está registrado.'
            });
        }

        // Validar horarios
        const diasValidos = [
            'Lunes', 'Martes', 'Miercoles', 'Jueves',
            'Viernes', 'Sabado', 'Domingo'
        ];

        for (const horario of horarios) {
            if (
                !diasValidos.includes(horario.diaSemana) ||
                !horario.horaInicio ||
                !horario.horaFin ||
                !/^\d{2}:\d{2}$/.test(horario.horaInicio) ||
                !/^\d{2}:\d{2}$/.test(horario.horaFin) ||
                horario.horaInicio >= horario.horaFin
            ) {
                return res.status(400).json({
                    mensaje: 'Revisa los días y horarios de atención.'
                });
            }
        }

        // Generar contraseña temporal
        const passwordTemporal = crypto.randomBytes(6).toString('hex');

        // Cifrar contraseña
        const passwordCifrada = await bcrypt.hash(passwordTemporal, 10);

        // Crear especialista
        const nuevoEspecialista = new Usuario({
            nombre: nombre.trim(),
            correo: correoNormalizado,
            especialidad: especialidad.trim(),
            password: passwordCifrada,
            rol: 'especialista',
            cambiarPassword: true
        });

        await nuevoEspecialista.save();

        try {
            // Guardar horarios
            const nuevosHorarios = horarios.map(horario => ({
                especialista: nuevoEspecialista._id,
                diaSemana: horario.diaSemana,
                horaInicio: horario.horaInicio,
                horaFin: horario.horaFin,
                duracionConsulta: Number(horario.duracionConsulta) || 30
            }));

            await Horario.insertMany(nuevosHorarios);

            // Enviar correo
            await transporter.sendMail({
                from: `"MediConnect" <${process.env.SMTP_USER}>`,
                to: correoNormalizado,
                subject: 'Bienvenido a MediConnect - Datos de acceso',
                html: `
                    <h2>¡Bienvenido a MediConnect!</h2>
                    <p>Hola ${nombre.trim()}, tu cuenta de especialista ha sido creada.</p>
                    <p><strong>Correo:</strong> ${correoNormalizado}</p>
                    <p><strong>Contraseña temporal:</strong> ${passwordTemporal}</p>
                    <p>Al iniciar sesión por primera vez, deberás cambiar tu contraseña.</p>
                    <p>¡Gracias por formar parte de MediConnect!</p>
                `
            });

        } catch (error) {
            // Revertir registros si falla el proceso
            await Horario.deleteMany({
                especialista: nuevoEspecialista._id
            });

            await Usuario.findByIdAndDelete(nuevoEspecialista._id);

            throw error;
        }

        res.status(201).json({
            mensaje: 'Especialista registrado y correo enviado correctamente.',
            especialista: {
                id: nuevoEspecialista._id,
                nombre: nuevoEspecialista.nombre,
                correo: nuevoEspecialista.correo,
                especialidad: nuevoEspecialista.especialidad
            }
        });

    } catch (error) {
        console.error('Error al registrar especialista:', error);

        res.status(500).json({
            mensaje: 'Error al registrar al especialista.'
        });
    }
};


// CONSULTAR PACIENTES Y ESPECIALISTAS
const obtenerUsuarios = async (req, res) => {
    try {
        const { rol } = req.query;

        if (!['paciente', 'especialista'].includes(rol)) {
            return res.status(400).json({
                mensaje: 'Debes indicar un rol válido.'
            });
        }

        const usuarios = await Usuario.find({ rol })
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({
            usuarios
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al consultar los usuarios.'
        });
    }
};


// ACTUALIZAR USUARIO
const actualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, correo, password, activo } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensaje: 'ID de usuario no válido.'
            });
        }

        const usuario = await Usuario.findById(id);

        if (!usuario || !['paciente', 'especialista'].includes(usuario.rol)) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado.'
            });
        }

        if (nombre !== undefined) {
            if (!nombre.trim()) {
                return res.status(400).json({
                    mensaje: 'El nombre no puede estar vacío.'
                });
            }

            usuario.nombre = nombre.trim();
        }

        if (correo !== undefined) {
            const correoNormalizado = correo.trim().toLowerCase();

            const correoExiste = await Usuario.findOne({
                correo: correoNormalizado,
                _id: { $ne: id }
            });

            if (correoExiste) {
                return res.status(400).json({
                    mensaje: 'Ese correo ya está registrado.'
                });
            }

            usuario.correo = correoNormalizado;
        }

        if (password !== undefined && password !== '') {
            if (password.length < 8) {
                return res.status(400).json({
                    mensaje: 'La contraseña debe tener al menos 8 caracteres.'
                });
            }

            usuario.password = await bcrypt.hash(password, 10);
        }

        if (activo !== undefined) {
            usuario.activo = activo;
        }

        await usuario.save();

        res.json({
            mensaje: 'Usuario actualizado correctamente.',
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol,
                activo: usuario.activo
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al actualizar el usuario.'
        });
    }
};


// ELIMINAR USUARIO
const eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensaje: 'ID de usuario no válido.'
            });
        }

        const usuario = await Usuario.findById(id);

        if (!usuario || !['paciente', 'especialista'].includes(usuario.rol)) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado.'
            });
        }

        // No eliminar cuentas que tengan citas relacionadas
        const tieneCitas = await Cita.exists({
            $or: [
                { paciente: id },
                { especialista: id }
            ]
        });

        if (tieneCitas) {
            return res.status(409).json({
                mensaje: 'No se puede eliminar esta cuenta porque tiene citas relacionadas. Puedes desactivarla.'
            });
        }

        await Usuario.findByIdAndDelete(id);

        res.json({
            mensaje: 'Usuario eliminado correctamente.'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al eliminar el usuario.'
        });
    }
};
// ======================================
// CONSULTAR HORARIOS DE CADA ESPECIALISTA
// ======================================

const obtenerHorariosEspecialistas = async (req, res) => {
    try {
        const listaEspecialistas = await Usuario.find({
            rol: 'especialista'
        }).select('_id nombre especialidad');

        const horarios = await Horario.find({
            activo: true
        }).sort({ diaSemana: 1, horaInicio: 1 });

        const resultado = listaEspecialistas.map(especialista => ({
            _id: especialista._id,
            nombre: especialista.nombre,
            especialidad: especialista.especialidad,
            horarios: horarios.filter(horario =>
                horario.especialista.toString() === especialista._id.toString()
            )
        }));

        res.json({ especialistas: resultado });

    } catch (error) {
        console.error('Error al consultar horarios:', error);
        res.status(500).json({
            mensaje: 'Error al consultar los horarios.'
        });
    }
};


// ======================================
// AGREGAR HORARIO A UN ESPECIALISTA
// ======================================

const agregarHorario = async (req, res) => {
    try {
        const { id } = req.params;
        const { diaSemana, horaInicio, horaFin, duracionConsulta } = req.body;

        const especialista = await Usuario.findOne({
            _id: id,
            rol: 'especialista'
        });

        if (!especialista) {
            return res.status(404).json({
                mensaje: 'No se encontró al especialista.'
            });
        }

        const diasValidos = [
            'Lunes', 'Martes', 'Miercoles', 'Jueves',
            'Viernes', 'Sabado', 'Domingo'
        ];

        if (
            !diasValidos.includes(diaSemana) ||
            !horaInicio ||
            !horaFin ||
            !/^\d{2}:\d{2}$/.test(horaInicio) ||
            !/^\d{2}:\d{2}$/.test(horaFin) ||
            horaInicio >= horaFin
        ) {
            return res.status(400).json({
                mensaje: 'Revisa los datos del horario.'
            });
        }

        const existeDia = await Horario.findOne({
            especialista: id,
            diaSemana,
            activo: true
        });

        if (existeDia) {
            return res.status(400).json({
                mensaje: 'Este especialista ya tiene un horario registrado para ese día.'
            });
        }

        const nuevoHorario = await Horario.create({
            especialista: id,
            diaSemana,
            horaInicio,
            horaFin,
            duracionConsulta: Number(duracionConsulta) || 30
        });

        res.status(201).json({
            mensaje: 'Horario agregado correctamente.',
            horario: nuevoHorario
        });

    } catch (error) {
        console.error('Error al agregar horario:', error);
        res.status(500).json({
            mensaje: 'Error al agregar el horario.'
        });
    }
};


// ======================================
// EDITAR HORARIO
// ======================================

const actualizarHorario = async (req, res) => {
    try {
        const { id } = req.params;
        const { diaSemana, horaInicio, horaFin, duracionConsulta } = req.body;

        const horario = await Horario.findById(id);

        if (!horario) {
            return res.status(404).json({
                mensaje: 'Horario no encontrado.'
            });
        }

        const diasValidos = [
            'Lunes', 'Martes', 'Miercoles', 'Jueves',
            'Viernes', 'Sabado', 'Domingo'
        ];

        if (
            !diasValidos.includes(diaSemana) ||
            !horaInicio ||
            !horaFin ||
            !/^\d{2}:\d{2}$/.test(horaInicio) ||
            !/^\d{2}:\d{2}$/.test(horaFin) ||
            horaInicio >= horaFin
        ) {
            return res.status(400).json({
                mensaje: 'Revisa los datos del horario.'
            });
        }

        const existeDia = await Horario.findOne({
            especialista: horario.especialista,
            diaSemana,
            activo: true,
            _id: { $ne: id }
        });

        if (existeDia) {
            return res.status(400).json({
                mensaje: 'Ya existe otro horario para ese día.'
            });
        }

        horario.diaSemana = diaSemana;
        horario.horaInicio = horaInicio;
        horario.horaFin = horaFin;
        horario.duracionConsulta = Number(duracionConsulta) || 30;

        await horario.save();

        res.json({
            mensaje: 'Horario actualizado correctamente.',
            horario
        });

    } catch (error) {
        console.error('Error al actualizar horario:', error);
        res.status(500).json({
            mensaje: 'Error al actualizar el horario.'
        });
    }
};


// ======================================
// ELIMINAR HORARIO
// ======================================

const eliminarHorario = async (req, res) => {
    try {
        const { id } = req.params;

        const horario = await Horario.findById(id);

        if (!horario) {
            return res.status(404).json({
                mensaje: 'Horario no encontrado.'
            });
        }

        await Horario.findByIdAndDelete(id);

        res.json({
            mensaje: 'Horario eliminado correctamente.'
        });

    } catch (error) {
        console.error('Error al eliminar horario:', error);
        res.status(500).json({
            mensaje: 'Error al eliminar el horario.'
        });
    }
};

module.exports = {
    crearUsuario,
    obtenerUsuarios,
    actualizarUsuario,
    eliminarUsuario,
    obtenerHorariosEspecialistas,
    agregarHorario,
    actualizarHorario,
    eliminarHorario
};