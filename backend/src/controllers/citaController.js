
const Cita = require('../models/cita');
const Usuario = require('../models/Usuario');
const mongoose = require('mongoose');
const Horario = require('../models/Horario');
const { enviarCorreoCitaAprobada } = require('./correoController');

// REGISTRAR UNA CITA
const registrarCita = async (req, res) => {
    try {
        const { especialista, fecha, hora, motivo } = req.body;

        // Verificar datos
        if (!especialista || !fecha || !hora) {
            return res.status(400).json({
                mensaje: 'Selecciona un especialista, fecha y hora'
            });
        }

        // Verificar que el ID del especialista sea válido
        if (!mongoose.Types.ObjectId.isValid(especialista)) {
            return res.status(400).json({
                mensaje: 'El especialista seleccionado no es válido'
            });
        }

        // Buscar especialista
        const usuarioEspecialista = await Usuario.findOne({
            _id: especialista,
            rol: 'especialista',
            activo: true
        });

        if (!usuarioEspecialista) {
            return res.status(404).json({
                mensaje: 'El especialista no existe o no está disponible'
            });
        }

        // Validar fecha
        const fechaCita = new Date(`${fecha}T12:00:00`);

        if (isNaN(fechaCita.getTime())) {
            return res.status(400).json({
                mensaje: 'La fecha no es válida'
            });
        }

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        if (fechaCita < hoy) {
            return res.status(400).json({
                mensaje: 'No puedes agendar una cita en una fecha pasada'
            });
        }

        // Validar formato de hora
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
            return res.status(400).json({
                mensaje: 'El horario no es válido'
            });
        }
        // Obtener el día de la semana de la cita
const [anio, mes, dia] = fecha.split('-').map(Number);
const diaSeleccionado = new Date(anio, mes - 1, dia, 12);

const dias = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miercoles',
    'Jueves',
    'Viernes',
    'Sabado'
];

const diaSemana = dias[diaSeleccionado.getDay()];

// Buscar el horario registrado del especialista
const horario = await Horario.findOne({
    especialista,
    diaSemana,
    activo: true
});

if (!horario) {
    return res.status(400).json({
        mensaje: 'El especialista no trabaja ese día.'
    });
}

// Comprobar que la hora esté dentro del horario
const convertirMinutos = (valor) => {
    const [h, m] = valor.split(':').map(Number);
    return h * 60 + m;
};

const minutosCita = convertirMinutos(hora);
const inicio = convertirMinutos(horario.horaInicio);
const fin = convertirMinutos(horario.horaFin);
const duracion = horario.duracionConsulta || 30;

if (
    minutosCita < inicio ||
    minutosCita + duracion > fin ||
    (minutosCita - inicio) % duracion !== 0
) {
    return res.status(400).json({
        mensaje: 'La hora seleccionada no está disponible en el horario del especialista.'
    });
}

        // Verificar que no exista otra cita en ese horario
        const citaExistente = await Cita.findOne({
            especialista,
            fecha: fechaCita,
            hora,
            estado: { $ne: 'cancelada' }
        });

        if (citaExistente) {
            return res.status(400).json({
                mensaje: 'Este horario ya está ocupado'
            });
        }

        // Crear cita
        const nuevaCita = new Cita({
            paciente: req.usuario.id,
            especialista,
            fecha: fechaCita,
            hora,
            tipo: 'presencial',
            motivo: motivo || '',
            estado: 'pendiente'
        });

        await nuevaCita.save();

        res.status(201).json({
            mensaje: 'Cita registrada correctamente',
            cita: nuevaCita
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar la cita',
            error: error.message
        });
    }
};


// CONSULTAR LAS CITAS DEL PACIENTE
const obtenerMisCitas = async (req, res) => {
    try {
        const citas = await Cita.find({
            paciente: req.usuario.id
        })
        .populate('especialista', 'nombre correo')
        .sort({ fecha: 1, hora: 1 });

        res.status(200).json({
            mensaje: 'Citas obtenidas correctamente',
            citas
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar las citas',
            error: error.message
        });
    }
};


// CANCELAR UNA CITA
const cancelarCita = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensaje: 'El ID de la cita no es válido'
            });
        }

        // Buscar solamente una cita del paciente autenticado
        const cita = await Cita.findOne({
            _id: id,
            paciente: req.usuario.id
        });

        if (!cita) {
            return res.status(404).json({
                mensaje: 'No se encontró esta cita'
            });
        }

        if (cita.estado === 'cancelada') {
            return res.status(400).json({
                mensaje: 'Esta cita ya está cancelada'
            });
        }

        cita.estado = 'cancelada';

        await cita.save();

        res.status(200).json({
            mensaje: 'Cita cancelada correctamente',
            cita
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al cancelar la cita',
            error: error.message
        });
    }
};

 // ======================================
 // CONSULTAR TODAS LAS CITAS (ADMINISTRADOR)
 // ======================================

const obtenerTodasLasCitas = async (req, res) => {
    try {

        const citas = await Cita.find()
            .populate('paciente', 'nombre correo')
            .populate('especialista', 'nombre correo especialidad')
            .sort({ fecha: -1, hora: 1 });

        res.status(200).json({
            mensaje: 'Citas obtenidas correctamente',
            citas
        });

    } catch (error) {

        console.error('Error al consultar las citas:', error);

        res.status(500).json({
            mensaje: 'Error al consultar todas las citas'
        });

    }
};


const cambiarEstadoCita = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensaje: 'El ID de la cita no es válido.'
            });
        }

        if (!['confirmada', 'cancelada'].includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado seleccionado no es válido.'
            });
        }

        const cita = await Cita.findById(id);

        if (!cita) {
            return res.status(404).json({
                mensaje: 'No se encontró la cita.'
            });
        }

        if (cita.estado === 'cancelada') {
            return res.status(400).json({
                mensaje: 'Esta cita ya está cancelada.'
            });
        }

        if (cita.estado === 'confirmada' && estado === 'confirmada') {
            return res.status(400).json({
                mensaje: 'Esta cita ya está confirmada.'
            });
        }

        cita.estado = estado;
        await cita.save();

        let correoEnviado = false;

        // Enviar correo solamente cuando se confirma la cita
        if (estado === 'confirmada') {
            try {
                await cita.populate('paciente', 'nombre correo');
                await cita.populate('especialista', 'nombre correo');

                await enviarCorreoCitaAprobada(cita);
                correoEnviado = true;

                console.log('Correo de aprobación enviado correctamente.');

            } catch (errorCorreo) {
                console.error('Error al enviar el correo:', errorCorreo);
            }
        }

        res.status(200).json({
            mensaje: estado === 'confirmada'
                ? correoEnviado
                    ? 'La cita fue confirmada y se envió el correo al paciente.'
                    : 'La cita fue confirmada, pero no se pudo enviar el correo.'
                : 'La cita ha sido cancelada correctamente.',
            correoEnviado,
            cita
        });

    } catch (error) {
        console.error('Error al cambiar el estado:', error);

        res.status(500).json({
            mensaje: 'Error al actualizar el estado de la cita.'
        });
    }
};// Obtener las horas disponibles de un especialista en una fecha
const obtenerHorariosDisponibles = async (req, res) => {
    try {
        const { especialista, fecha } = req.query;

        if (!especialista || !fecha) {
            return res.status(400).json({
                mensaje: 'Selecciona un especialista y una fecha.'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(especialista)) {
            return res.status(400).json({
                mensaje: 'Especialista no válido.'
            });
        }

        const usuario = await Usuario.findOne({
            _id: especialista,
            rol: 'especialista',
            activo: true
        });

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'No se encontró el especialista.'
            });
        }

        // Obtener el día de la semana
        const [anio, mes, dia] = fecha.split('-').map(Number);
        const fechaSeleccionada = new Date(anio, mes - 1, dia, 12);

        const dias = [
            'Domingo',
            'Lunes',
            'Martes',
            'Miercoles',
            'Jueves',
            'Viernes',
            'Sabado'
        ];

        const diaSemana = dias[fechaSeleccionada.getDay()];

        // Buscar el horario del especialista para ese día
        const horario = await Horario.findOne({
            especialista,
            diaSemana,
            activo: true
        });

        if (!horario) {
            return res.json({ horas: [] });
        }

        // Generar las horas según la duración de la consulta
        const horas = [];

        const convertirMinutos = (hora) => {
            const [h, m] = hora.split(':').map(Number);
            return h * 60 + m;
        };

        const inicio = convertirMinutos(horario.horaInicio);
        const fin = convertirMinutos(horario.horaFin);
        const duracion = horario.duracionConsulta || 30;

        for (let minutos = inicio; minutos + duracion <= fin; minutos += duracion) {
            const hora = `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;
            horas.push(hora);
        }

        // Consultar citas que ya están ocupadas
        const fechaCita = new Date(`${fecha}T12:00:00`);

        const citasOcupadas = await Cita.find({
            especialista,
            fecha: fechaCita,
            estado: { $ne: 'cancelada' }
        }).select('hora');

        const ocupadas = citasOcupadas.map(cita => cita.hora);

        const disponibles = horas.filter(hora => !ocupadas.includes(hora));

        res.json({ horas: disponibles });

    } catch (error) {
        console.error('Error al consultar horarios:', error);

        res.status(500).json({
            mensaje: 'Error al consultar los horarios disponibles.'
        });
    }
};

// ==========================================
// CONSULTAR LAS CITAS DEL ESPECIALISTA
// ==========================================

const obtenerMisCitasEspecialista = async (req, res) => {

    try {

        const citas = await Cita.find({
            especialista: req.usuario.id
        })
        .populate('paciente', 'nombre correo')
        .sort({ fecha: 1, hora: 1 });

        res.status(200).json({
            mensaje: 'Citas del especialista obtenidas correctamente.',
            citas
        });

    } catch (error) {

        console.error('Error al consultar las citas del especialista:', error);

        res.status(500).json({
            mensaje: 'Error al consultar tus citas.',
            error: error.message
        });

    }

};

module.exports = {
    registrarCita,
    obtenerMisCitas,
    cancelarCita,
    obtenerTodasLasCitas,
    cambiarEstadoCita,
    obtenerHorariosDisponibles,
    obtenerMisCitasEspecialista
};