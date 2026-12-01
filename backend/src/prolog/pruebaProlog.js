// ==========================================
// PRUEBA DE CONEXION NODE.JS CON SWI-PROLOG
// ==========================================

const { execFile } = require('child_process');
const path = require('path');

// Ubicacion del archivo Prolog
const archivoProlog = path.join(__dirname, 'MediBot.pl');

// Consulta de prueba
const consulta = `
    medibot([dolor_muela], Especialista, Respuesta),
    writeln(Especialista),
    writeln(Respuesta)
`;

// Ejecutar SWI-Prolog
execFile(
    'swipl',
    [
        '-q',
        '-s', archivoProlog,
        '-g', consulta,
        '-t', 'halt'
    ],
    { timeout: 10000 },
    (error, stdout, stderr) => {

        if (error) {
            console.error('Error al ejecutar Prolog:', error.message);
            return;
        }

        if (stderr) {
            console.warn('Aviso de Prolog:', stderr);
        }

        console.log('Conexion con Prolog exitosa');
        console.log('Respuesta de MediBot:');
        console.log(stdout.trim());

    }
);