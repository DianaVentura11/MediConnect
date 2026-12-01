// ==========================================
// MEDIBOT - SISTEMA EXPERTO MEDICONNECT
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    const mensajes = document.getElementById('medibotMensajes');
    const opciones = document.getElementById('medibotOpciones');
    const reiniciar = document.getElementById('medibotReiniciar');

    if (!mensajes || !opciones || !reiniciar) return;

    const API = '/api/asistente';

    let sintomasSeleccionados = new Map();

    let preguntasDinamicas = [];
    let respuestasAdicionales = [];

    let indicePregunta = 0;

    let duracion = '';
    let intensidad = '';
    let evolucion = '';

    let versionConversacion = 0;
    let consultaActiva = null;


    // ==========================================
    // SINTOMAS DE EMERGENCIA
    // ==========================================

    const emergencias = [

        ['dolor_pecho', 'Dolor de pecho'],
        ['dificultad_respirar', 'Dificultad para respirar'],
        ['no_puedo_respirar', 'No puedo respirar'],
        ['desmayo', 'Desmayo'],
        ['sangrado_abundante', 'Sangrado abundante'],
        ['perdida_vision_repentina', 'Pérdida repentina de visión']

    ];


    // ==========================================
    // PREGUNTAS CON POSIBLES SENALES DE ALARMA
    // ==========================================

    const preguntasAlarma = new Set([

        'cefalea_repentina_intensa',
        'inflamacion_labios_lengua',
        'dolor_abdominal_intenso',
        'perdida_vision_repentina',
        'dolor_pecho_respiracion',
        'articulacion_caliente_fiebre'

    ]);


    // ==========================================
    // CATEGORIAS DE SINTOMAS
    // ==========================================

    const categorias = {

        'Cabeza y malestar general': [

            ['dolor_cabeza', 'Dolor de cabeza'],
            ['fiebre', 'Fiebre'],
            ['mareo', 'Mareo'],
            ['cansancio', 'Cansancio']

        ],

        'Boca y dientes': [

            ['dolor_muela', 'Dolor de muela'],
            ['dolor_dientes', 'Dolor de dientes'],
            ['encias_inflamadas', 'Encías inflamadas']

        ],

        'Piel': [

            ['sarpullido', 'Sarpullido'],
            ['problemas_piel', 'Problemas de piel'],
            ['acne', 'Acné'],
            ['picazon_piel', 'Picazón en la piel']

        ],

        'Ojos y visión': [

            ['dolor_ojos', 'Dolor de ojos'],
            ['vision_borrosa', 'Visión borrosa']

        ],

        'Oídos y nariz': [

            ['dolor_oido', 'Dolor de oído'],
            ['problemas_audicion', 'Problemas de audición'],
            ['congestion_nasal', 'Congestión nasal']

        ],

        'Huesos y músculos': [

            ['dolor_articulaciones', 'Dolor de articulaciones'],
            ['dolor_muscular', 'Dolor muscular'],
            ['dolor_huesos', 'Dolor de huesos']

        ],

        'Estómago y digestión': [

            ['dolor_estomago', 'Dolor de estómago'],
            ['acidez', 'Acidez'],
            ['problemas_digestivos', 'Problemas digestivos']

        ],

        'Corazón': [

            ['palpitaciones', 'Palpitaciones']

        ],

        'Otros síntomas': [

            ['otros_sintomas', 'Otros síntomas']

        ]

    };


    // ==========================================
    // NOMBRES DE ESPECIALISTAS
    // ==========================================

    const especialistas = {

        odontologo: 'Odontólogo',
        dermatologo: 'Dermatólogo',
        oftalmologo: 'Oftalmólogo',
        otorrinolaringologo: 'Otorrinolaringólogo',
        cardiologo: 'Cardiólogo',
        traumatologo: 'Traumatólogo',
        gastroenterologo: 'Gastroenterólogo',
        medico_general: 'Médico general',
        urgencias: 'Servicio de urgencias'

    };


    // ==========================================
    // NOMBRES DE PRIORIDADES
    // ==========================================

    const prioridades = {

        inmediata: 'Atención inmediata',
        pronta: 'Valoración médica pronta',
        consulta_medica: 'Consulta médica'

    };


    // ==========================================
    // OPCIONES DE AYUDA
    // ==========================================

    const opcionesAyuda = [

        ['agendar_cita', '¿Cómo agendar una cita?'],

        ['consultar_especialistas',
            '¿Cómo consultar especialistas?'],

        ['consultar_citas',
            '¿Cómo consultar mis citas?'],

        ['consultar_perfil',
            '¿Cómo consultar mi perfil?'],

        ['consultar_historial',
            '¿Cómo consultar mi historial?'],

        ['regresar_inicio',
            '¿Cómo regresar al inicio?'],

        ['usar_asistente',
            '¿Cómo utilizar MediBot?']

    ];


    // ==========================================
    // AGREGAR MENSAJES
    // ==========================================

    function agregarMensaje(texto, tipo = 'bot') {

        const mensaje = document.createElement('div');

        mensaje.className = `medibot-mensaje ${tipo}`;

        mensaje.textContent = texto;

        mensajes.appendChild(mensaje);

        mensajes.scrollTop = mensajes.scrollHeight;

    }


    // ==========================================
    // LIMPIAR OPCIONES
    // ==========================================

    function limpiarOpciones() {

        opciones.replaceChildren();

    }


    // ==========================================
    // CREAR BOTONES
    // ==========================================

    function crearBoton(texto, accion, clase = '') {

        const boton = document.createElement('button');

        boton.type = 'button';

        boton.className = `medibot-boton ${clase}`;

        boton.textContent = texto;

        boton.addEventListener('click', accion);

        opciones.appendChild(boton);

        return boton;

    }


    // ==========================================
    // LIMPIAR MEMORIA DE TRABAJO
    // ==========================================

    function limpiarMemoria() {

        sintomasSeleccionados.clear();

        preguntasDinamicas = [];

        respuestasAdicionales = [];

        indicePregunta = 0;

        duracion = '';

        intensidad = '';

        evolucion = '';

    }


    // ==========================================
    // REINICIAR CONVERSACION
    // ==========================================

    function iniciarConversacion() {

        versionConversacion++;

        if (consultaActiva) {

            consultaActiva.abort();

            consultaActiva = null;

        }

        mensajes.replaceChildren();

        limpiarOpciones();

        limpiarMemoria();

        agregarMensaje(
            '¡Hola! Soy MediBot, tu asistente virtual de MediConnect.'
        );

        agregarMensaje(
            'Soy un sistema experto que utiliza reglas para proporcionar orientación preliminar.'
        );

        agregarMensaje(
            '¿En qué puedo ayudarte hoy?'
        );

        menuPrincipal();

    }


    // ==========================================
    // MENU PRINCIPAL
    // ==========================================

    function menuPrincipal() {

        limpiarOpciones();

        crearBoton('Tengo síntomas', () => {

            agregarMensaje('Tengo síntomas', 'usuario');

            limpiarMemoria();

            preguntarEmergencias();

        });


        crearBoton('¿Cómo utilizar MediConnect?', () => {

            agregarMensaje(
                '¿Cómo utilizar MediConnect?',
                'usuario'
            );

            mostrarAyuda();

        });

    }


    // ==========================================
    // MOSTRAR ADVERTENCIA DE EMERGENCIA
    // ==========================================

    function mostrarEmergencia(texto) {

        limpiarOpciones();

        agregarMensaje(
            'POSIBLE EMERGENCIA',
            'bot emergencia'
        );

        agregarMensaje(
            texto ||
            'Busca atención médica inmediata. En México puedes llamar al 911.',
            'bot emergencia'
        );

        agregarMensaje(
            'No esperes a completar el cuestionario ni a agendar una cita.'
        );

        crearBoton(
            'Volver al menú principal',
            iniciarConversacion
        );

    }


    // ==========================================
    // PREGUNTAR POR EMERGENCIAS INICIALES
    // ==========================================

    function preguntarEmergencias() {

        limpiarOpciones();

        agregarMensaje(
            'Antes de continuar, ¿presentas alguno de estos síntomas?'
        );

        emergencias.forEach(([id, nombre]) => {

            crearBoton(nombre, () => {

                agregarMensaje(nombre, 'usuario');

                mostrarEmergencia(
                    'El síntoma seleccionado puede requerir atención médica inmediata. Busca ayuda médica o llama al 911.'
                );

            });

        });


        crearBoton(
            'Ninguno de los anteriores',
            () => {

                agregarMensaje(
                    'Ninguno de los anteriores',
                    'usuario'
                );

                mostrarCategorias();

            },
            'principal'
        );


        crearBoton('No estoy seguro', () => {

            agregarMensaje(
                'No estoy seguro',
                'usuario'
            );

            mostrarEmergencia(
                'Si sospechas que presentas una señal de alarma, busca atención médica inmediata.'
            );

        });


        crearBoton(
            'Volver al menú',
            iniciarConversacion
        );

    }


    // ==========================================
    // MOSTRAR CATEGORIAS
    // ==========================================

    function mostrarCategorias() {

        limpiarOpciones();

        agregarMensaje(
            'Selecciona la categoría relacionada con tus molestias.'
        );

        Object.keys(categorias).forEach(categoria => {

            crearBoton(categoria, () => {

                agregarMensaje(
                    categoria,
                    'usuario'
                );

                mostrarSintomas(categoria);

            });

        });


        if (sintomasSeleccionados.size > 0) {

            crearBoton(

                `Continuar evaluación (${sintomasSeleccionados.size})`,

                confirmarSintomas,

                'principal'

            );

        }


        crearBoton(
            'Volver al menú',
            iniciarConversacion
        );

    }


    // ==========================================
    // MOSTRAR SINTOMAS
    // ==========================================

    function mostrarSintomas(categoria) {

        limpiarOpciones();

        agregarMensaje(
            '¿Qué síntomas presentas? Puedes seleccionar uno o varios.'
        );

        categorias[categoria].forEach(([id, nombre]) => {

            const boton = crearBoton(nombre, () => {

                if (sintomasSeleccionados.has(id)) {

                    sintomasSeleccionados.delete(id);

                } else {

                    sintomasSeleccionados.set(id, nombre);

                }

                actualizarSeleccion();

                actualizarContador();

            });


            function actualizarSeleccion() {

                const seleccionado =
                    sintomasSeleccionados.has(id);

                boton.classList.toggle(
                    'seleccionado',
                    seleccionado
                );

                boton.setAttribute(
                    'aria-pressed',
                    String(seleccionado)
                );

            }

            actualizarSeleccion();

        });


        const botonConsultar = crearBoton(

            'Continuar evaluación',

            confirmarSintomas,

            'principal'

        );


        function actualizarContador() {

            botonConsultar.textContent =

                `Continuar evaluación (${sintomasSeleccionados.size})`;

            botonConsultar.disabled =

                sintomasSeleccionados.size === 0;

        }

        actualizarContador();


        crearBoton(
            'Agregar síntomas de otra categoría',
            mostrarCategorias
        );


        crearBoton(
            'Volver al menú',
            iniciarConversacion
        );

    }


    // ==========================================
    // COMUNICACION CON NODE.JS
    // ==========================================

    async function realizarConsulta(ruta, datos) {

        const token = sessionStorage.getItem('token');

        if (!token) {

            throw new Error(
                'Tu sesión ha finalizado. Inicia sesión nuevamente.'
            );

        }

        const controlador = new AbortController();

        consultaActiva = controlador;

        try {

            const respuesta = await fetch(`${API}/${ruta}`, {

                method: 'POST',

                headers: {

                    'Content-Type': 'application/json',

                    'Authorization': `Bearer ${token}`

                },

                body: JSON.stringify(datos),

                signal: controlador.signal

            });

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.exito) {

                throw new Error(

                    resultado.mensaje ||

                    'No fue posible realizar la consulta.'

                );

            }

            return resultado;

        } finally {

            if (consultaActiva === controlador) {

                consultaActiva = null;

            }

        }

    }


    // ==========================================
    // CONTROLAR ERRORES
    // ==========================================

    function manejarError(error, version) {

        if (

            error.name === 'AbortError' ||

            version !== versionConversacion

        ) return;


        agregarMensaje(
            'No fue posible completar la evaluación.'
        );

        agregarMensaje(error.message);

        agregarMensaje(
            'Si tus síntomas son preocupantes, busca atención médica sin esperar al asistente.'
        );

        botonesFinales();

    }


    // ==========================================
    // CONFIRMAR SINTOMAS
    // ==========================================

    async function confirmarSintomas() {

        if (sintomasSeleccionados.size === 0) return;

        const version = versionConversacion;

        limpiarOpciones();

        preguntasDinamicas = [];

        respuestasAdicionales = [];

        indicePregunta = 0;

        const sintomas = Array.from(
            sintomasSeleccionados.keys()
        );

        const nombres = Array.from(
            sintomasSeleccionados.values()
        );

        agregarMensaje(

            'Mis síntomas son: ' + nombres.join(', '),

            'usuario'

        );

        agregarMensaje(
            'Voy a consultar mi base de conocimientos...'
        );


        try {

            // Obtener preguntas directamente de Prolog

            const resultado = await realizarConsulta(

                'preguntas',

                { sintomas }

            );

            if (version !== versionConversacion) return;

            if (!Array.isArray(resultado.preguntas)) {

                throw new Error(
                    'El servidor devolvió preguntas incorrectas.'
                );

            }

            preguntasDinamicas = resultado.preguntas;

            if (preguntasDinamicas.length > 0) {

                agregarMensaje(
                    'Necesito realizar algunas preguntas adicionales.'
                );

                mostrarPreguntaDinamica();

            } else {

                preguntarDuracion();

            }

        } catch (error) {

            manejarError(error, version);

        }

    }


    // ==========================================
    // MOSTRAR PREGUNTAS GENERADAS POR PROLOG
    // ==========================================

    function mostrarPreguntaDinamica() {

        limpiarOpciones();

        if (indicePregunta >= preguntasDinamicas.length) {

            preguntarDuracion();

            return;

        }

        const pregunta =
            preguntasDinamicas[indicePregunta];

        agregarMensaje(

            `Pregunta ${indicePregunta + 1} de ${preguntasDinamicas.length}`

        );

        agregarMensaje(pregunta.texto);


        crearBoton('Sí', () => {

            responderPregunta(pregunta, 'si', 'Sí');

        });


        crearBoton('No', () => {

            responderPregunta(pregunta, 'no', 'No');

        });


        crearBoton('No estoy seguro', () => {

            responderPregunta(

                pregunta,

                'no_seguro',

                'No estoy seguro'

            );

        });

    }


    // ==========================================
    // REGISTRAR RESPUESTA Y COMPROBAR ALARMAS
    // ==========================================

    async function responderPregunta(
        pregunta,
        valor,
        texto
    ) {

        const version = versionConversacion;

        limpiarOpciones();

        agregarMensaje(texto, 'usuario');

        respuestasAdicionales.push({

            id: pregunta.id,

            valor: valor

        });


        // Aviso inmediato mientras Prolog evalua

        const posibleAlarma =

            preguntasAlarma.has(pregunta.id) &&

            (valor === 'si' || valor === 'no_seguro');


        if (posibleAlarma) {

            agregarMensaje(

                'Posible señal de alarma. Busca atención médica inmediata sin esperar el resultado del asistente.',

                'bot emergencia'

            );

        }


        try {

            const resultado = await realizarConsulta(

                'alarma',

                {

                    sintomas: Array.from(
                        sintomasSeleccionados.keys()
                    ),

                    respuestas: respuestasAdicionales

                }

            );

            if (version !== versionConversacion) return;


            // Si Prolog detecta una emergencia,
            // se interrumpe el cuestionario.

            if (resultado.emergencia || posibleAlarma) {

                mostrarEmergencia(resultado.respuesta);

                return;

            }


            indicePregunta++;

            mostrarPreguntaDinamica();

        } catch (error) {

            if (

                error.name === 'AbortError' ||

                version !== versionConversacion

            ) return;


            if (posibleAlarma) {

                mostrarEmergencia();

                return;

            }

            manejarError(error, version);

        }

    }


    // ==========================================
    // PREGUNTAR DURACION
    // ==========================================

    function preguntarDuracion() {

        limpiarOpciones();

        agregarMensaje(
            '¿Desde cuándo presentas estas molestias?'
        );

        const respuestas = [

            ['hoy', 'Desde hoy'],

            ['varios_dias', 'Desde hace varios días'],

            ['semanas', 'Desde hace semanas']

        ];

        respuestas.forEach(([valor, texto]) => {

            crearBoton(texto, () => {

                duracion = valor;

                agregarMensaje(texto, 'usuario');

                preguntarIntensidad();

            });

        });

    }


    // ==========================================
    // PREGUNTAR INTENSIDAD
    // ==========================================

    function preguntarIntensidad() {

        limpiarOpciones();

        agregarMensaje(
            '¿Cuál es la intensidad de tus molestias?'
        );

        const respuestas = [

            ['leve', 'Leve'],

            ['moderada', 'Moderada'],

            ['intensa', 'Intensa']

        ];

        respuestas.forEach(([valor, texto]) => {

            crearBoton(texto, () => {

                intensidad = valor;

                agregarMensaje(texto, 'usuario');

                preguntarEvolucion();

            });

        });

    }


    // ==========================================
    // PREGUNTAR EVOLUCION
    // ==========================================

    function preguntarEvolucion() {

        limpiarOpciones();

        agregarMensaje(
            '¿Cómo han evolucionado tus síntomas?'
        );

        const respuestas = [

            ['mejorando', 'Han mejorado'],

            ['sin_cambios', 'Siguen igual'],

            ['empeorando', 'Han empeorado']

        ];

        respuestas.forEach(([valor, texto]) => {

            crearBoton(texto, () => {

                evolucion = valor;

                agregarMensaje(texto, 'usuario');

                evaluarSistemaExperto();

            });

        });

    }


    // ==========================================
    // EJECUTAR MOTOR DE INFERENCIA
    // ==========================================

    async function evaluarSistemaExperto() {

        const version = versionConversacion;

        limpiarOpciones();

        agregarMensaje(
            'Estoy evaluando tus respuestas mediante las reglas de mi base de conocimientos...'
        );

        try {

            const resultado = await realizarConsulta(

                'evaluar',

                {

                    sintomas: Array.from(
                        sintomasSeleccionados.keys()
                    ),

                    duracion,

                    intensidad,

                    evolucion,

                    respuestas: respuestasAdicionales

                }

            );

            if (version !== versionConversacion) return;


            if (

                resultado.emergencia ||

                resultado.prioridad === 'inmediata'

            ) {

                mostrarEmergencia(
                    resultado.explicacion
                );

                return;

            }

            mostrarResultado(resultado);

        } catch (error) {

            manejarError(error, version);

        }

    }


    // ==========================================
    // MOSTRAR RESULTADO DEL SISTEMA EXPERTO
    // ==========================================

    function mostrarResultado(resultado) {

        limpiarOpciones();

        agregarMensaje(
            'He finalizado la evaluación de tus respuestas.'
        );

        const tarjeta = document.createElement('div');

        tarjeta.className = 'medibot-resultado';


        const titulo = document.createElement('h3');

        titulo.textContent = 'Resultado de orientación';

        tarjeta.appendChild(titulo);


        function agregarCampo(etiqueta, contenido) {

            const campo = document.createElement('div');

            campo.className = 'medibot-resultado-campo';

            const nombre = document.createElement('strong');

            nombre.textContent = etiqueta;

            const valor = document.createElement('p');

            valor.textContent = contenido;

            campo.appendChild(nombre);

            campo.appendChild(valor);

            tarjeta.appendChild(campo);

        }


        agregarCampo(

            'Especialista sugerido',

            especialistas[resultado.especialista] ||

            resultado.especialista

        );


        agregarCampo(

            'Prioridad de atención',

            prioridades[resultado.prioridad] ||

            resultado.prioridad

        );


        agregarCampo(

            'Explicación de la recomendación',

            resultado.explicacion

        );


        const aviso = document.createElement('p');

        aviso.className = 'medibot-resultado-aviso';

        aviso.textContent =

            'Esta orientación no sustituye una consulta médica ni descarta una emergencia.';


        tarjeta.appendChild(aviso);

        mensajes.appendChild(tarjeta);

        mensajes.scrollTop = mensajes.scrollHeight;


        botonesFinales(true);

    }


    // ==========================================
    // MENU DE AYUDA
    // ==========================================

    function mostrarAyuda() {

        limpiarOpciones();

        agregarMensaje(
            'Claro, selecciona la función de MediConnect sobre la que necesitas ayuda.'
        );

        opcionesAyuda.forEach(([id, pregunta]) => {

            crearBoton(pregunta, () => {

                agregarMensaje(pregunta, 'usuario');

                consultarAyuda(id);

            });

        });


        crearBoton(
            'Volver al menú principal',
            iniciarConversacion
        );

    }


    // ==========================================
    // CONSULTAR AYUDA EN PROLOG
    // ==========================================

    async function consultarAyuda(opcion) {

        const version = versionConversacion;

        limpiarOpciones();

        agregarMensaje(
            'Estoy consultando la información...'
        );

        try {

            const resultado = await realizarConsulta(

                'ayuda',

                { opcion }

            );

            if (version !== versionConversacion) return;

            agregarMensaje(resultado.respuesta);

        } catch (error) {

            manejarError(error, version);

            return;

        }


        crearBoton(

            'Consultar otra pregunta',

            mostrarAyuda,

            'principal'

        );


        crearBoton(

            'Volver al menú principal',

            iniciarConversacion

        );

    }


    // ==========================================
    // BOTONES FINALES
    // ==========================================

    function botonesFinales(mostrarEspecialistas = false) {

        limpiarOpciones();

        if (mostrarEspecialistas) {

            crearBoton(

                'Ver especialistas disponibles',

                () => {

                    const enlace = document.querySelector(

                        '[data-seccion="especialistas"]'

                    );

                    if (enlace) {

                        enlace.click();

                    } else {

                        agregarMensaje(

                            'Selecciona Especialistas en el menú lateral.'

                        );

                    }

                },

                'principal'

            );

        }


        crearBoton('Nueva consulta', () => {

            iniciarConversacion();

        });


        crearBoton(

            'Volver al menú principal',

            iniciarConversacion

        );

    }


    // ==========================================
    // EVENTO REINICIAR
    // ==========================================

    reiniciar.addEventListener(

        'click',

        iniciarConversacion

    );


    // ==========================================
    // INICIAR MEDIBOT
    // ==========================================

    iniciarConversacion();

});