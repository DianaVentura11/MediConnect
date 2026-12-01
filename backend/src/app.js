
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const conectarDB = require('./config/database');

const usuarioRoutes = require('./routes/usuarioRoutes');
const citaRoutes = require('./routes/citaRoutes');
const adminRoutes = require('./routes/adminRoutes');
const pdfRoutes = require('./routes/pdfRoutes');
const asistenteRoutes = require('./routes/asistenteRoutes');

const app = express();

// Configuraciones
app.use(cors());
app.use(express.json());
app.use('/api/pdf', pdfRoutes);

// Conectar el frontend
const rutaFrontend = path.join(__dirname, '../../frontend');

app.use(express.static(rutaFrontend));

// Rutas de la API
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/citas', citaRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/asistente', asistenteRoutes);
// Página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(rutaFrontend, 'html', 'index.html'));
});

// Puerto
const PORT = process.env.PORT || 3000;

// Iniciar servidor
const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor MediConnect funcionando en el puerto ${PORT}`);
    });
};

iniciarServidor();
