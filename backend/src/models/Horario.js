
const mongoose = require('mongoose');

const horarioSchema = new mongoose.Schema({

    especialista: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },

    diaSemana: {
        type: String,
        enum: [
            'Lunes',
            'Martes',
            'Miercoles',
            'Jueves',
            'Viernes',
            'Sabado',
            'Domingo'
        ],
        required: true
    },

    horaInicio: {
        type: String,
        required: true
    },

    horaFin: {
        type: String,
        required: true
    },

    duracionConsulta: {
        type: Number,
        default: 30
    },

    activo: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Horario', horarioSchema);
