
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Usuario = require('./models/Usuario');

async function crearAdministrador() {

    try {

        await mongoose.connect(process.env.MONGODB_URI);

        console.log('Conectado a MongoDB');

        // DATOS DEL ADMINISTRADOR
        const nombre = 'Administrador';
        const correo = 'admin@mediconnect.com';
        const password = 'Admin12345';

        // VERIFICAR SI YA EXISTE
        const existe = await Usuario.findOne({ correo });

        if (existe) {
            console.log('Esta cuenta ya existe.');
            return;
        }

        // CIFRAR CONTRASEÑA
        const passwordCifrada = await bcrypt.hash(password, 10);

        // CREAR ADMINISTRADOR
        const administrador = new Usuario({
            nombre,
            correo,
            password: passwordCifrada,
            rol: 'administrador',
            activo: true
        });

        await administrador.save();

        console.log('¡Administrador creado correctamente!');
        console.log('Correo:', correo);
        console.log('Contraseña:', password);

    } catch (error) {

        console.error('Error al crear administrador:', error);

    } finally {

        await mongoose.disconnect();

    }
}

crearAdministrador();
