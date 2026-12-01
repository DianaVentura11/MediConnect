// ==========================================
// CONTROLADOR DEL ASISTENTE MEDIBOT
// ==========================================

const { execFile } = require('child_process');
const path = require('path');

const archivoProlog = path.join(
    __dirname,
    '../prolog/MediBot.pl'
);


// ==========================================
// OPCIONES DE SINTOMAS PERMITIDAS
// ==========================================

const sintomasPermitidos = new Set([

    'dolor_pecho',
    'dificultad_respirar',
    'no_puedo_respirar',
    'desmayo',
    'sangrado_abundante',
    'perdida_vision_repentina',

    'dolor_muela',
    'dolor_dientes',
    'encias_inflamadas',

    'sarpullido',
    'problemas_piel',
    'acne',
    'picazon_piel',

    'dolor_ojos',
    'vision_borrosa',

    'dolor_oido',
    'problemas_audicion',
    'congestion_nasal',

    'palpitaciones',

    'dolor_articulaciones',
    'dolor_muscular',
    'dolor_huesos',

    'dolor_estomago',
    'acidez',
    'problemas_digestivos',

    'dolor_cabeza',
    'fiebre',
    'mareo',
    'cansancio',
    'otros_sintomas'

]);


// ==========================================
// OPCIONES DE AYUDA PERMITIDAS
// ==========================================

const opcionesAyuda = new Set([

    'agendar_cita',
    'consultar_especialistas',
    'consultar_citas',
    'consultar_perfil',
    'consultar_historial',
    'regresar_inicio',
    'usar_asistente'

]);


// ==========================================
// EJECUTAR CONSULTAS EN PROLOG
// ==========================================

function ejecutarProlog(consulta) {

    return new Promise((resolve, reject) => {

        execFile(
            'swipl',
            [
                '-q',
                '-s', archivoProlog,
                '-g', consulta,
                '-t', 'halt'
            ],
            {
                timeout: 10000,
                encoding: 'utf8'
            },
            (error, stdout, stderr) => {

                if (error) {
                    reject(error);
                    return;
                }

                if (stderr) {
                    console.warn(stderr);
                }

                resolve(stdout.trim());

            }
        );

    });

}


// ==========================================
// ORIENTACION MEDICA
// ==========================================

const consultarSintomas = async (req, res) => {

    try {

        const { sintomas } = req.body;

        // Validar que se reciban sintomas

        if (
            !Array.isArray(sintomas) ||
            sintomas.length === 0 ||
            sintomas.length > sintomasPermitidos.size
        ) {

            return res.status(400).json({
                mensaje: 'Selecciona sintomas validos.'
            });

        }

        // Validar opciones permitidas

        const validos = sintomas.every(
            sintoma => sintomasPermitidos.has(sintoma)
        );

        if (!validos) {

            return res.status(400).json({
                mensaje: 'Se recibieron sintomas no permitidos.'
            });

        }

        // Convertir los sintomas a una lista de Prolog

        const listaSintomas = sintomas.join(',');

        // Crear consulta

        const consulta = `
            once(medibot(
                [${listaSintomas}],
                Especialista,
                Respuesta
            )),
            writeln(Especialista),
            writeln(Respuesta)
        `;

        // Ejecutar Prolog

        const resultado = await ejecutarProlog(consulta);

        const [especialista, ...lineas] =
            resultado.split(/\r?\n/);

        const respuesta = lineas.join('\n');

        if (!especialista || !respuesta) {
            throw new Error('Respuesta de Prolog incompleta');
        }

        // Enviar respuesta al frontend

        return res.json({

            exito: true,
            especialista: especialista,
            respuesta: respuesta,
            emergencia: especialista === 'urgencias',

            aviso: 'Esta orientacion no sustituye una consulta medica.'

        });

    } catch (error) {

        console.error('Error en MediBot:', error);

        return res.status(500).json({

            exito: false,
            mensaje: 'No fue posible realizar la consulta.'

        });

    }

};


// ==========================================
// AYUDA SOBRE MEDICONNECT
// ==========================================

const consultarAyuda = async (req, res) => {

    try {

        const { opcion } = req.body;

        // Validar opcion seleccionada

        if (!opcionesAyuda.has(opcion)) {

            return res.status(400).json({
                mensaje: 'Selecciona una opcion valida.'
            });

        }

        // Crear consulta para Prolog

        const consulta = `
            once(ayuda(${opcion}, Respuesta)),
            writeln(Respuesta)
        `;

        // Ejecutar consulta

        const respuesta = await ejecutarProlog(consulta);

        return res.json({

            exito: true,
            respuesta: respuesta

        });

    } catch (error) {

        console.error('Error en ayuda MediBot:', error);

        return res.status(500).json({

            exito: false,
            mensaje: 'No fue posible consultar la ayuda.'

        });

    }

};

// ==========================================
// SISTEMA EXPERTO AVANZADO
// ==========================================

const duracionesPermitidas = new Set([
    'hoy',
    'varios_dias',
    'semanas'
]);

const intensidadesPermitidas = new Set([
    'leve',
    'moderada',
    'intensa'
]);

const evolucionesPermitidas = new Set([
    'mejorando',
    'sin_cambios',
    'empeorando'
]);

const respuestasPermitidas = new Set([
    'si',
    'no',
    'no_seguro'
]);


// ==========================================
// VALIDAR SINTOMAS
// ==========================================

function validarSintomasExperto(sintomas) {

    return (

        Array.isArray(sintomas) &&

        sintomas.length > 0 &&

        sintomas.length <= sintomasPermitidos.size &&

        sintomas.every(
            sintoma => sintomasPermitidos.has(sintoma)
        )

    );

}


// ==========================================
// EJECUTAR PROLOG Y RECIBIR JSON
// ==========================================

async function ejecutarPrologJSON(consulta) {

    const resultado = await ejecutarProlog(consulta);

    return JSON.parse(resultado);

}


// ==========================================
// OBTENER PREGUNTAS DESDE PROLOG
// ==========================================

async function obtenerPreguntasProlog(sintomas) {

    const lista = [...new Set(sintomas)].join(',');

    const resultado = await ejecutarPrologJSON(
        `preguntas_json([${lista}])`
    );

    return resultado.preguntas;

}


// ==========================================
// VALIDAR RESPUESTAS ADICIONALES
// ==========================================

function validarRespuestasExperto(
    respuestas,
    preguntas,
    completas = true
) {

    if (!Array.isArray(respuestas)) {
        return false;
    }

    if (respuestas.length > preguntas.length) {
        return false;
    }

    if (
        completas &&
        respuestas.length !== preguntas.length
    ) {
        return false;
    }

    const idsPermitidos = new Set(
        preguntas.map(pregunta => pregunta.id)
    );

    const idsRecibidos = new Set();

    for (const respuesta of respuestas) {

        if (
            !respuesta ||
            typeof respuesta !== 'object'
        ) {
            return false;
        }

        if (
            !idsPermitidos.has(respuesta.id) ||
            !respuestasPermitidas.has(respuesta.valor)
        ) {
            return false;
        }

        if (idsRecibidos.has(respuesta.id)) {
            return false;
        }

        idsRecibidos.add(respuesta.id);

    }

    return true;

}


// ==========================================
// CONVERTIR RESPUESTAS A FORMATO PROLOG
// ==========================================

function convertirRespuestasProlog(respuestas) {

    return respuestas.map(respuesta =>

        `respuesta(${respuesta.id},${respuesta.valor})`

    ).join(',');

}


// ==========================================
// CONTROLADOR DE PREGUNTAS DINAMICAS
// ==========================================

const obtenerPreguntas = async (req, res) => {

    try {

        const { sintomas } = req.body;

        if (!validarSintomasExperto(sintomas)) {

            return res.status(400).json({
                exito: false,
                mensaje: 'Selecciona sintomas validos.'
            });

        }

        const preguntas =
            await obtenerPreguntasProlog(sintomas);

        return res.json({

            exito: true,
            preguntas

        });

    } catch (error) {

        console.error(
            'Error al obtener preguntas:',
            error
        );

        return res.status(500).json({

            exito: false,
            mensaje: 'No fue posible obtener las preguntas.'

        });

    }

};


// ==========================================
// COMPROBAR SENALES DE ALARMA
// ==========================================

const comprobarAlarma = async (req, res) => {

    try {

        const {
            sintomas,
            respuestas = []
        } = req.body;

        if (!validarSintomasExperto(sintomas)) {

            return res.status(400).json({

                exito: false,
                mensaje: 'Sintomas no validos.'

            });

        }

        const preguntas =
            await obtenerPreguntasProlog(sintomas);

        if (
            !validarRespuestasExperto(
                respuestas,
                preguntas,
                false
            )
        ) {

            return res.status(400).json({

                exito: false,
                mensaje: 'Respuestas no validas.'

            });

        }

        const listaSintomas =
            [...new Set(sintomas)].join(',');

        const listaRespuestas =
            convertirRespuestasProlog(respuestas);

        const consulta = `
            alarma_json(
                [${listaSintomas}],
                [${listaRespuestas}]
            )
        `;

        const resultado =
            await ejecutarPrologJSON(consulta);

        return res.json(resultado);

    } catch (error) {

        console.error(
            'Error al comprobar alarma:',
            error
        );

        return res.status(500).json({

            exito: false,
            mensaje: 'No fue posible comprobar las alarmas.'

        });

    }

};


// ==========================================
// EVALUACION DEL SISTEMA EXPERTO
// ==========================================

const evaluarSistemaExperto = async (req, res) => {

    try {

        const {

            sintomas,
            duracion,
            intensidad,
            evolucion,
            respuestas = []

        } = req.body;


        // VALIDAR SINTOMAS

        if (!validarSintomasExperto(sintomas)) {

            return res.status(400).json({

                exito: false,
                mensaje: 'Selecciona sintomas validos.'

            });

        }


        // VALIDAR RESPUESTAS ADICIONALES

        const preguntas =
            await obtenerPreguntasProlog(sintomas);

        if (
            !validarRespuestasExperto(
                respuestas,
                preguntas,
                false
            )
        ) {

            return res.status(400).json({

                exito: false,
                mensaje: 'Respuestas adicionales incorrectas.'

            });

        }


        // CONVERTIR DATOS A PROLOG

        const listaSintomas =
            [...new Set(sintomas)].join(',');

        const listaRespuestas =
            convertirRespuestasProlog(respuestas);


        // PRIORIZAR EMERGENCIAS

        const alarma = await ejecutarPrologJSON(`
            alarma_json(
                [${listaSintomas}],
                [${listaRespuestas}]
            )
        `);

        if (alarma.emergencia) {

            return res.json({

                exito: true,
                especialista: 'urgencias',
                prioridad: 'inmediata',
                explicacion: alarma.respuesta,
                emergencia: true

            });

        }


        // VALIDAR DURACION, INTENSIDAD Y EVOLUCION

        if (

            !duracionesPermitidas.has(duracion) ||

            !intensidadesPermitidas.has(intensidad) ||

            !evolucionesPermitidas.has(evolucion)

        ) {

            return res.status(400).json({

                exito: false,
                mensaje: 'Completa las opciones de evaluacion.'

            });

        }


        // COMPROBAR QUE NO FALTEN RESPUESTAS

        if (
            !validarRespuestasExperto(
                respuestas,
                preguntas,
                true
            )
        ) {

            return res.status(400).json({

                exito: false,
                mensaje: 'Faltan preguntas por responder.'

            });

        }


        // CREAR CONSULTA DEL SISTEMA EXPERTO

        const consulta = `

            evaluacion_json(
                [${listaSintomas}],
                ${duracion},
                ${intensidad},
                ${evolucion},
                [${listaRespuestas}]
            )

        `;


        // EJECUTAR MOTOR DE INFERENCIA

        const resultado =
            await ejecutarPrologJSON(consulta);


        // DEVOLVER RESULTADO AL FRONTEND

        return res.json(resultado);

    } catch (error) {

        console.error(
            'Error en sistema experto:',
            error
        );

        return res.status(500).json({

            exito: false,
            mensaje: 'No fue posible realizar la evaluacion.'

        });

    }

};

// ==========================================
// EXPORTAR CONTROLADORES
// ==========================================

// ==========================================
// EXPORTAR CONTROLADORES
// ==========================================

module.exports = {

    consultarSintomas,

    consultarAyuda,

    obtenerPreguntas,

    comprobarAlarma,

    evaluarSistemaExperto

};