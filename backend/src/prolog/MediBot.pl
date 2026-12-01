:- use_module(library(http/json)).

% ==========================================
% 1. HECHOS DE EMERGENCIA
% ==========================================

emergencia(dolor_pecho).
emergencia(dificultad_respirar).
emergencia(no_puedo_respirar).
emergencia(desmayo).
emergencia(sangrado_abundante).
emergencia(perdida_vision_repentina).


% ==========================================
% 2. HECHOS DE SINTOMAS Y ESPECIALISTAS
% ==========================================

especialista(dolor_muela, odontologo).
especialista(dolor_dientes, odontologo).
especialista(encias_inflamadas, odontologo).

especialista(sarpullido, dermatologo).
especialista(problemas_piel, dermatologo).
especialista(acne, dermatologo).
especialista(picazon_piel, dermatologo).

especialista(dolor_ojos, oftalmologo).
especialista(vision_borrosa, oftalmologo).

especialista(dolor_oido, otorrinolaringologo).
especialista(problemas_audicion, otorrinolaringologo).
especialista(congestion_nasal, otorrinolaringologo).

especialista(palpitaciones, medico_general).

especialista(dolor_articulaciones, medico_general).
especialista(dolor_muscular, medico_general).
especialista(dolor_huesos, traumatologo).

especialista(dolor_estomago, medico_general).
especialista(acidez, gastroenterologo).
especialista(problemas_digestivos, gastroenterologo).

especialista(dolor_cabeza, medico_general).
especialista(fiebre, medico_general).
especialista(mareo, medico_general).
especialista(cansancio, medico_general).
especialista(otros_sintomas, medico_general).


% ==========================================
% 3. REGLAS DE ORIENTACION
% ==========================================

% Prioridad a las emergencias

orientar(Sintoma, urgencias) :-
    emergencia(Sintoma), !.


% Recomendar un especialista

orientar(Sintoma, Especialista) :-
    especialista(Sintoma, Especialista), !.


% Si no existe una coincidencia

orientar(_, medico_general).


% ==========================================
% 4. EVALUAR MULTIPLES SINTOMAS
% ==========================================

% Buscar una emergencia en la lista

detectar_emergencia([Sintoma|_]) :-
    emergencia(Sintoma), !.

detectar_emergencia([_|Resto]) :-
    detectar_emergencia(Resto).


% Evaluar todos los sintomas seleccionados

evaluar(Sintomas, urgencias) :-
    detectar_emergencia(Sintomas), !.

evaluar([Sintoma], Especialista) :-
    orientar(Sintoma, Especialista), !.

evaluar([Primero, Segundo|Resto], Especialista) :-
    orientar(Primero, Especialista),
    orientar(Segundo, Especialista),
    evaluar([Segundo|Resto], Especialista), !.

evaluar(_, medico_general).


% ==========================================
% 5. MENSAJES DE ORIENTACION
% ==========================================

mensaje(urgencias,
    'Busca atencion medica inmediata o llama al 911.').

mensaje(odontologo,
    'Te recomendamos consultar con un odontologo.').

mensaje(dermatologo,
    'Te recomendamos consultar con un dermatologo.').

mensaje(oftalmologo,
    'Te recomendamos consultar con un oftalmologo.').

mensaje(otorrinolaringologo,
    'Te recomendamos consultar con un otorrinolaringologo.').

mensaje(cardiologo,
    'Te recomendamos consultar con un cardiologo.').

mensaje(traumatologo,
    'Te recomendamos consultar con un traumatologo.').

mensaje(gastroenterologo,
    'Te recomendamos consultar con un gastroenterologo.').

mensaje(medico_general,
    'Te recomendamos consultar con un medico general.').


% ==========================================
% 6. REGLA PRINCIPAL DE MEDIBOT
% ==========================================

medibot(Sintomas, Especialista, Respuesta) :-
    evaluar(Sintomas, Especialista),
    mensaje(Especialista, Respuesta).


% ==========================================
% 7. AYUDA PARA UTILIZAR MEDICONNECT
% ==========================================

ayuda(agendar_cita,
    'Entra en Mis citas, selecciona un especialista y elige la fecha y horario disponibles.').

ayuda(consultar_especialistas,
    'Entra en la seccion Especialistas del menu lateral para consultar los profesionales disponibles.').

ayuda(consultar_citas,
    'Selecciona Mis citas en el menu lateral para consultar tus citas registradas.').

ayuda(consultar_perfil,
    'Entra en Mi perfil desde el menu lateral para consultar la informacion de tu cuenta.').

ayuda(consultar_historial,
    'Entra en Mis citas y revisa la seccion Historial de citas.').

ayuda(regresar_inicio,
    'Selecciona Inicio en el menu lateral para regresar al panel principal.').

ayuda(usar_asistente,
    'Selecciona una de las opciones disponibles para recibir orientacion medica o ayuda de la plataforma.').

ayuda(_, 'Selecciona una opcion del menu de ayuda.').

% ==========================================
% 8. SISTEMA EXPERTO MEDIBOT
% ==========================================


% HECHOS DE DURACION

duracion(hoy).
duracion(varios_dias).
duracion(semanas).


% HECHOS DE INTENSIDAD

intensidad(leve).
intensidad(moderada).
intensidad(intensa).


% HECHOS DE EVOLUCION

evolucion(mejorando).
evolucion(sin_cambios).
evolucion(empeorando).


% ==========================================
% 9. VALIDACION DE RESPUESTAS
% ==========================================

datos_validos(Duracion, Intensidad, Evolucion) :-
    duracion(Duracion),
    intensidad(Intensidad),
    evolucion(Evolucion).


% ==========================================
% 10. REGLAS DE PRIORIDAD
% ==========================================

% Una emergencia tiene la mayor prioridad

prioridad(Sintomas, _, _, _, inmediata) :-
    detectar_emergencia(Sintomas), !.


% Molestia intensa

prioridad(_, _, intensa, _, pronta) :- !.


% Sintomas que estan empeorando

prioridad(_, _, _, empeorando, pronta) :- !.


% Sintomas persistentes durante semanas

prioridad(_, semanas, _, sin_cambios, pronta) :- !.


% Sintomas moderados durante varios dias

prioridad(_, varios_dias, moderada, _, pronta) :- !.


% Orientacion general

prioridad(_, _, _, _, consulta_medica).


% ==========================================
% 11. REGLAS DE EXPLICACION
% ==========================================

explicacion(inmediata,
    'Se identificaron posibles senales de emergencia. Busca atencion medica inmediata o llama al 911.').

explicacion(pronta,
    'Por la intensidad, duracion o evolucion de los sintomas, se recomienda una valoracion medica pronta.').

explicacion(consulta_medica,
    'Se recomienda consultar con un profesional para valorar los sintomas seleccionados. Esta orientacion no descarta una emergencia.').


% ==========================================
% 12. MOTOR DEL SISTEMA EXPERTO
% ==========================================

sistema_experto(
    Sintomas,
    Duracion,
    Intensidad,
    Evolucion,
    Especialista,
    Prioridad,
    Explicacion
) :-

    Sintomas = [_|_],

    datos_validos(
        Duracion,
        Intensidad,
        Evolucion
    ),

    evaluar(Sintomas, Especialista),

    prioridad(
        Sintomas,
        Duracion,
        Intensidad,
        Evolucion,
        Prioridad
    ),

    explicacion(Prioridad, Explicacion).

    % ==========================================
% 13. PREGUNTAS DINAMICAS DEL SISTEMA EXPERTO
% ==========================================

pregunta_adicional(
    dolor_muela,
    inflamacion_cara,
    'Presentas inflamacion en la cara?'
).

pregunta_adicional(
    dolor_dientes,
    inflamacion_cara,
    'Presentas inflamacion en la cara?'
).

pregunta_adicional(
    dolor_cabeza,
    cefalea_repentina_intensa,
    'El dolor aparecio repentinamente y es muy intenso?'
).

pregunta_adicional(
    sarpullido,
    inflamacion_labios_lengua,
    'Presentas inflamacion en los labios o la lengua?'
).

pregunta_adicional(
    picazon_piel,
    inflamacion_labios_lengua,
    'Presentas inflamacion en los labios o la lengua?'
).

pregunta_adicional(
    dolor_estomago,
    dolor_abdominal_intenso,
    'Presentas dolor abdominal intenso?'
).

pregunta_adicional(
    vision_borrosa,
    perdida_vision_repentina,
    'Perdiste la vision repentinamente?'
).

pregunta_adicional(
    palpitaciones,
    dolor_pecho_respiracion,
    'Presentas dolor de pecho o dificultad para respirar?'
).

pregunta_adicional(
    dolor_huesos,
    golpe_reciente,
    'Tuviste una caida o un golpe recientemente?'
).

pregunta_adicional(
    dolor_articulaciones,
    articulacion_caliente_fiebre,
    'Tienes una articulacion caliente e inflamada junto con fiebre?'
).


% ==========================================
% 14. GENERAR PREGUNTAS SEGUN LOS SINTOMAS
% ==========================================

obtener_preguntas(Sintomas, Preguntas) :-

    findall(
        pregunta(Id, Texto),
        (
            member(Sintoma, Sintomas),
            pregunta_adicional(Sintoma, Id, Texto)
        ),
        Lista
    ),

    sort(Lista, Preguntas).


% ==========================================
% 15. RESPUESTAS PREDETERMINADAS
% ==========================================

respuesta_valida(si).
respuesta_valida(no).
respuesta_valida(no_seguro).


% ==========================================
% 16. SENALES DE ALARMA ADICIONALES
% ==========================================

alarma_adicional(cefalea_repentina_intensa).
alarma_adicional(inflamacion_labios_lengua).
alarma_adicional(dolor_abdominal_intenso).
alarma_adicional(perdida_vision_repentina).
alarma_adicional(dolor_pecho_respiracion).
alarma_adicional(articulacion_caliente_fiebre).


% Detectar una respuesta afirmativa

detectar_alarma_adicional(Respuestas) :-

    member(respuesta(Id, si), Respuestas),

    alarma_adicional(Id), !.


% Detectar incertidumbre sobre una alarma

detectar_incertidumbre(Respuestas) :-

    member(respuesta(Id, no_seguro), Respuestas),

    alarma_adicional(Id), !.


% ==========================================
% 17. REGLAS DE INFERENCIA ESPECIFICAS
% ==========================================

% Regla 1: emergencia por sintomas iniciales

regla_especifica(
    Sintomas,
    _,
    urgencias,
    inmediata,
    'Se identificaron posibles senales de emergencia.'
) :-

    detectar_emergencia(Sintomas), !.


% Regla 2: emergencia por respuestas adicionales

regla_especifica(
    _,
    Respuestas,
    urgencias,
    inmediata,
    'Una respuesta adicional indica una posible senal de alarma. Busca atencion medica inmediata.'
) :-

    detectar_alarma_adicional(Respuestas), !.


% Regla 3: incertidumbre sobre una emergencia

regla_especifica(
    _,
    Respuestas,
    urgencias,
    inmediata,
    'No es posible descartar una senal de alarma. Busca una valoracion medica inmediata.'
) :-

    detectar_incertidumbre(Respuestas), !.


% Regla 4: dolor dental e inflamacion facial

regla_especifica(
    Sintomas,
    Respuestas,
    odontologo,
    pronta,
    'El dolor dental con inflamacion facial requiere valoracion urgente hoy. Si tienes dificultad para respirar o tragar, acude a urgencias.'
) :-

    (
        member(dolor_muela, Sintomas);
        member(dolor_dientes, Sintomas)
    ),

    member(
        respuesta(inflamacion_cara, si),
        Respuestas
    ), !.


% Regla 5: dolor de huesos despues de un golpe

regla_especifica(
    Sintomas,
    Respuestas,
    traumatologo,
    pronta,
    'El dolor de huesos despues de un golpe requiere valoracion para descartar una lesion.'
) :-

    member(dolor_huesos, Sintomas),

    member(
        respuesta(golpe_reciente, si),
        Respuestas
    ), !.


% ==========================================
% 18. VALIDAR RESPUESTAS ADICIONALES
% ==========================================

validar_respuestas(Sintomas, Respuestas) :-

    obtener_preguntas(Sintomas, Preguntas),

    length(Preguntas, Cantidad),

    length(Respuestas, Cantidad),

    forall(
        member(pregunta(Id, _), Preguntas),
        (
            member(respuesta(Id, Valor), Respuestas),
            respuesta_valida(Valor)
        )
    ).


% ==========================================
% 19. MOTOR DE INFERENCIA AVANZADO
% ==========================================

% Las emergencias se atienden sin esperar
% a completar todas las preguntas.

sistema_experto_avanzado(
    Sintomas,
    _,
    _,
    _,
    _,
    urgencias,
    inmediata,
    'Busca atencion medica inmediata o llama al 911.'
) :-

    detectar_emergencia(Sintomas), !.


% Evaluar reglas especificas

sistema_experto_avanzado(
    Sintomas,
    Duracion,
    Intensidad,
    Evolucion,
    Respuestas,
    Especialista,
    Prioridad,
    Explicacion
) :-

    Sintomas = [_|_],

    datos_validos(
        Duracion,
        Intensidad,
        Evolucion
    ),

    validar_respuestas(Sintomas, Respuestas),

    (
        regla_especifica(
            Sintomas,
            Respuestas,
            Especialista,
            Prioridad,
            Explicacion
        )
        ->
        true
        ;
        sistema_experto(
            Sintomas,
            Duracion,
            Intensidad,
            Evolucion,
            Especialista,
            Prioridad,
            Explicacion
        )
    ).
    % ==========================================
% 20. COMUNICACION JSON CON NODE.JS
% ==========================================


% Convertir una pregunta de Prolog a JSON

pregunta_json(
    pregunta(Id, Texto),
    _{
        id: Id,
        texto: Texto
    }
).


% Obtener preguntas dinamicas en formato JSON

preguntas_json(Sintomas) :-

    obtener_preguntas(Sintomas, Preguntas),

    maplist(
        pregunta_json,
        Preguntas,
        ListaJSON
    ),

    json_write_dict(
        current_output,
        _{
            exito: true,
            preguntas: ListaJSON
        }
    ).


% ==========================================
% 21. RESULTADO DEL SISTEMA EXPERTO EN JSON
% ==========================================

evaluacion_json(
    Sintomas,
    Duracion,
    Intensidad,
    Evolucion,
    Respuestas
) :-

    once(
        sistema_experto_avanzado(
            Sintomas,
            Duracion,
            Intensidad,
            Evolucion,
            Respuestas,
            Especialista,
            Prioridad,
            Explicacion
        )
    ),

    (
        Prioridad == inmediata
        ->
        Emergencia = true
        ;
        Emergencia = false
    ),

    json_write_dict(
        current_output,
        _{
            exito: true,
            especialista: Especialista,
            prioridad: Prioridad,
            explicacion: Explicacion,
            emergencia: Emergencia,
            aviso: 'Esta orientacion no sustituye una consulta medica.'
        }
    ).


% ==========================================
% 22. COMPROBAR ALARMAS DURANTE EL CHAT
% ==========================================

alarma_json(Sintomas, Respuestas) :-

    (
        detectar_emergencia(Sintomas)
        ;
        detectar_alarma_adicional(Respuestas)
        ;
        detectar_incertidumbre(Respuestas)
    ),

    !,

    json_write_dict(
        current_output,
        _{
            exito: true,
            emergencia: true,
            respuesta: 'Busca atencion medica inmediata. Si presentas una emergencia llama al 911.'
        }
    ).

alarma_json(_, _) :-

    json_write_dict(
        current_output,
        _{
            exito: true,
            emergencia: false
        }
    ).