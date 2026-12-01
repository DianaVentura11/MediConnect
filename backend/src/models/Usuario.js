const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true
    },
    especialidad: {
    type: String,
    trim: true,
    default: null
    },

    correo: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },

    password: {
        type: String,
        required: true
    },

    rol: {
        type: String,
        enum: ['paciente', 'especialista', 'administrador'],
        required: true
    },

    activo: {
        type: Boolean,
        default: true
    },
    cambiarPassword: {
    type: Boolean,
    default: false
},
    // CONTROL DE SESIÓN
    sessionId: {
        type: String,
        default: null
    },

    ultimaActividad: {
        type: Date,
        default: null
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('Usuario', usuarioSchema);