
// ======================================
// VERIFICAR SESIÓN
// ======================================

const token = sessionStorage.getItem('token');
const usuarioGuardado = sessionStorage.getItem('usuario');

if (!token || !usuarioGuardado) {

    window.location.href = '/';

} else {

    const usuario = JSON.parse(usuarioGuardado);

    if (usuario.rol !== 'paciente') {

        window.location.href = '/';

    } else {

        // ======================================
        // DATOS DEL PACIENTE
        // ======================================

        document.getElementById('nombrePaciente').textContent = usuario.nombre;
        document.getElementById('avatarPaciente').textContent = usuario.nombre.charAt(0).toUpperCase();
        document.getElementById('nombrePerfil').textContent = usuario.nombre;
        document.getElementById('nombreDato').textContent = usuario.nombre;
        document.getElementById('correoPerfil').textContent = usuario.correo;
        document.getElementById('avatarPerfil').textContent = usuario.nombre.charAt(0).toUpperCase();


        // ======================================
        // CAMBIAR ENTRE SECCIONES
        // ======================================

        function mostrarSeccion(id) {

            document.querySelectorAll('.vista').forEach(seccion => {
                seccion.classList.add('oculto');
            });

            document.getElementById(id).classList.remove('oculto');

            document.querySelectorAll('nav a').forEach(enlace => {
                enlace.classList.remove('activo');
            });

            const enlaceActivo = document.querySelector(`nav a[data-seccion="${id}"]`);

            if (enlaceActivo) {
                enlaceActivo.classList.add('activo');
            }

            if (id === 'citas') {
                cargarCitas();
                cargarEspecialistas();
            }

            if (id === 'especialistas') {
                cargarEspecialistas();
            }
        }


        // ======================================
        // NAVEGACIÓN
        // ======================================

        document.querySelectorAll('nav a').forEach(enlace => {

            enlace.addEventListener('click', (evento) => {

                evento.preventDefault();
                mostrarSeccion(enlace.dataset.seccion);

            });

        });


        // ======================================
        // CERRAR SESIÓN
        // ======================================

        document.getElementById('btnCerrarSesion').addEventListener('click', async () => {

            if (!confirm('¿Deseas cerrar sesión?')) return;

            try {

                await fetch('/api/usuarios/logout', {

                    method: 'POST',

                    headers: {
                        'Authorization': `Bearer ${token}`
                    }

                });

            } catch (error) {

                console.error('Error al cerrar sesión:', error);

            }

            sessionStorage.removeItem('token');
            sessionStorage.removeItem('usuario');
            sessionStorage.removeItem('ultimaActividadMediConnect');

            window.location.href = '/';

        });


        // ======================================
        // CONSULTAR CITAS
        // ======================================

        async function cargarCitas() {

            try {

                const respuesta = await fetch('/api/citas/mis-citas', {

                    method: 'GET',

                    headers: {
                        'Authorization': `Bearer ${token}`
                    }

                });

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'No se pudieron consultar las citas');
                }

                mostrarCitas(datos.citas);

            } catch (error) {

                console.error('Error:', error);

                document.getElementById('listaProximas').innerHTML =
                    '<p>No se pudieron cargar tus citas. Intenta nuevamente.</p>';

            }

        }


        // ======================================
        // MOSTRAR CITAS
        // ======================================

        function mostrarCitas(citas) {

            const listaProximas = document.getElementById('listaProximas');
            const listaHistorial = document.getElementById('listaHistorial');

            listaProximas.innerHTML = '';
            listaHistorial.innerHTML = '';

            const hoy = new Date();
            hoy.setHours(0, 0, 0, 0);

            const proximas = citas.filter(cita =>
                new Date(cita.fecha) >= hoy && cita.estado !== 'cancelada'
            );

            const historial = citas.filter(cita =>
                new Date(cita.fecha) < hoy || cita.estado === 'cancelada'
            );

            document.getElementById('totalProximas').textContent = proximas.length;

            document.getElementById('totalRealizadas').textContent =
                citas.filter(cita =>
                    new Date(cita.fecha) < hoy && cita.estado !== 'cancelada'
                ).length;

            if (proximas.length === 0) {

                listaProximas.innerHTML = `
                    <div class="estado-vacio">
                        <span>♡</span>
                        <h3>Aún no tienes citas</h3>
                        <p>Cuando agendes una consulta aparecerá aquí.</p>
                    </div>`;

            }

            if (historial.length === 0) {

                listaHistorial.innerHTML = `
                    <div class="estado-vacio">
                        <span>▣</span>
                        <h3>Tu historial está vacío</h3>
                        <p>Aquí aparecerán tus citas anteriores.</p>
                    </div>`;

            }

            proximas.forEach(cita => {
                listaProximas.innerHTML += crearTarjetaCita(cita);
            });

            historial.forEach(cita => {
                listaHistorial.innerHTML += crearTarjetaCita(cita);
            });


            // BOTONES PARA CANCELAR

            document.querySelectorAll('.btn-cancelar').forEach(boton => {

                boton.addEventListener('click', () => {
                    cancelarCita(boton.dataset.id);
                });

            });


            // BOTONES PARA DESCARGAR PDF

            document.querySelectorAll('.btn-pdf').forEach(boton => {

                boton.addEventListener('click', () => {
                    descargarComprobante(boton.dataset.id);
                });

            });

        }


        // ======================================
        // CREAR TARJETA DE CITA
        // ======================================

        function crearTarjetaCita(cita) {

            const fecha = new Date(cita.fecha).toLocaleDateString('es-MX', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC'
            });

            const especialista = cita.especialista?.nombre || 'Especialista';
            const especialidad = cita.especialista?.especialidad || 'Sin especialidad';

            let claseEstado = 'estado-cita';

            if (cita.estado === 'confirmada') {
                claseEstado += ' estado-confirmada';
            } else if (cita.estado === 'cancelada') {
                claseEstado += ' estado-cancelada';
            }

            const botonCancelar = cita.estado !== 'cancelada' &&
                new Date(cita.fecha) >= new Date(new Date().setHours(0, 0, 0, 0))
                ? `<button class="btn-cancelar" data-id="${cita._id}">Cancelar cita</button>`
                : '';

            return `
                <div class="cita-card">
                    <div>
                        <h3>${especialista}</h3>
                        <p><strong>Especialidad:</strong> ${especialidad}</p>
                        <p><strong>Fecha:</strong> ${fecha}</p>
                        <p><strong>Hora:</strong> ${cita.hora}</p>
                        <p><strong>Tipo:</strong> Consulta presencial</p>
                        <p><strong>Motivo:</strong> ${cita.motivo || 'No especificado'}</p>
                        <span class="${claseEstado}">${cita.estado}</span>
                    </div>

                    <div class="acciones-cita">
                        ${botonCancelar}

                        <button class="btn-pdf" data-id="${cita._id}">
                            Descargar PDF ♡
                        </button>
                    </div>
                </div>`;

        }


        // ======================================
        // CANCELAR CITA
        // ======================================

        async function cancelarCita(id) {

            const confirmar = confirm('¿Estás segura de que deseas cancelar esta cita?');

            if (!confirmar) return;

            try {

                const respuesta = await fetch(`/api/citas/${id}/cancelar`, {

                    method: 'PUT',

                    headers: {
                        'Authorization': `Bearer ${token}`
                    }

                });

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(datos.mensaje);
                }

                alert('¡Tu cita se canceló correctamente!');

                cargarCitas();

            } catch (error) {

                alert(error.message || 'No se pudo cancelar la cita');

            }

        }


        // ======================================
        // FECHA MÍNIMA DEL CALENDARIO
        // ======================================

        const fechaInput = document.getElementById('fechaCita');

        if (fechaInput) {

            const hoy = new Date();

            const fechaActual = new Date(
                hoy.getTime() - hoy.getTimezoneOffset() * 60000
            ).toISOString().split('T')[0];

            fechaInput.min = fechaActual;

        }


        // ======================================
        // CONSULTAR ESPECIALISTAS
        // ======================================

        async function cargarEspecialistas() {

            const selector = document.getElementById('especialista');
            const lista = document.getElementById('listaEspecialistas');
            const especialidadSeleccionada = document.getElementById('especialidadSeleccionada');

            try {

                const respuesta = await fetch('/api/usuarios/especialistas', {

                    method: 'GET',

                    headers: {
                        'Authorization': `Bearer ${token}`
                    }

                });

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'No se pudieron consultar los especialistas.');
                }

                selector.innerHTML = '<option value="">Selecciona un especialista</option>';

                especialidadSeleccionada.value = '';

                if (lista) {
                    lista.innerHTML = '';
                }

                if (datos.especialistas.length === 0) {

                    selector.innerHTML = '<option value="">No hay especialistas disponibles</option>';

                    if (lista) {

                        lista.innerHTML = `
                            <div class="estado-vacio">
                                <span>♡</span>
                                <h3>Aún no hay especialistas</h3>
                                <p>Próximamente encontrarás profesionales disponibles.</p>
                            </div>
                        `;

                    }

                    return;

                }

                datos.especialistas.forEach(especialista => {

                    const opcion = document.createElement('option');

                    opcion.value = especialista._id;
                    opcion.textContent = especialista.nombre;

                    opcion.dataset.especialidad = especialista.especialidad || 'Sin especialidad';

                    selector.appendChild(opcion);

                    if (lista) {

                        const tarjeta = document.createElement('div');
                        tarjeta.className = 'tarjeta';

                        const nombre = document.createElement('h3');
                        nombre.textContent = especialista.nombre;

                        const correo = document.createElement('p');
                        correo.textContent = especialista.correo;

                        const especialidad = document.createElement('p');
                        especialidad.textContent = 'Especialidad: ' +
                            (especialista.especialidad || 'Sin especialidad');

                        tarjeta.appendChild(nombre);
                        tarjeta.appendChild(especialidad);
                        tarjeta.appendChild(correo);

                        lista.appendChild(tarjeta);

                    }

                });

                selector.disabled = false;

            } catch (error) {

                console.error('Error al consultar especialistas:', error);

                selector.innerHTML = '<option value="">Error al cargar especialistas</option>';

                if (lista) {
                    lista.innerHTML = `<p>${error.message}</p>`;
                }

            }

        }


        // ======================================
        // ELEMENTOS DEL FORMULARIO DE CITAS
        // ======================================

        const formularioCita = document.getElementById('formularioCita');
        const selectorEspecialista = document.getElementById('especialista');
        const especialidadSeleccionada = document.getElementById('especialidadSeleccionada');
        const fechaCita = document.getElementById('fechaCita');
        const horaCita = document.getElementById('horaCita');
        const motivoCita = document.getElementById('motivoCita');
        const botonAgendar = formularioCita.querySelector('button[type="submit"]');


        // ======================================
        // MOSTRAR ESPECIALIDAD AUTOMÁTICAMENTE
        // ======================================

        selectorEspecialista.addEventListener('change', () => {

            const opcionSeleccionada = selectorEspecialista.selectedOptions[0];

            especialidadSeleccionada.value = opcionSeleccionada
                ? opcionSeleccionada.dataset.especialidad || ''
                : '';

        });


        // ======================================
        // CONSULTAR HORAS AL SELECCIONAR
        // ESPECIALISTA O FECHA
        // ======================================

        selectorEspecialista.addEventListener('change', cargarHorasDisponibles);
        fechaCita.addEventListener('change', cargarHorasDisponibles);


        // ======================================
        // CARGAR HORARIOS DISPONIBLES
        // ======================================

        async function cargarHorasDisponibles() {

            const especialista = selectorEspecialista.value;
            const fecha = fechaCita.value;

            horaCita.innerHTML = '<option value="">Selecciona una hora</option>';
            horaCita.disabled = true;
            botonAgendar.disabled = true;

            if (!especialista || !fecha) {

                horaCita.innerHTML = '<option value="">Selecciona especialista y fecha</option>';
                return;

            }

            try {

                const respuesta = await fetch(
                    `/api/citas/horarios-disponibles?especialista=${especialista}&fecha=${fecha}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'No se pudieron consultar los horarios.');
                }

                if (datos.horas.length === 0) {

                    horaCita.innerHTML = '<option value="">No hay horarios disponibles este día</option>';
                    return;

                }

                datos.horas.forEach(hora => {

                    const opcion = document.createElement('option');

                    opcion.value = hora;
                    opcion.textContent = hora;

                    horaCita.appendChild(opcion);

                });

                horaCita.disabled = false;

            } catch (error) {

                console.error('Error al consultar horarios:', error);

                horaCita.innerHTML = '<option value="">Error al cargar horarios</option>';

                alert(error.message);

            }

        }


        // ======================================
        // HABILITAR BOTÓN AL SELECCIONAR HORA
        // ======================================

        horaCita.addEventListener('change', () => {

            botonAgendar.disabled = !horaCita.value;

        });


        // ======================================
        // REGISTRAR CITA
        // ======================================

        formularioCita.addEventListener('submit', async (evento) => {

            evento.preventDefault();

            const datosCita = {
                especialista: selectorEspecialista.value,
                fecha: fechaCita.value,
                hora: horaCita.value,
                motivo: motivoCita.value
            };

            if (!datosCita.especialista || !datosCita.fecha || !datosCita.hora) {

                alert('Por favor, completa los datos de tu cita.');
                return;

            }

            try {

                botonAgendar.disabled = true;
                botonAgendar.textContent = 'Agendando...';

                const respuesta = await fetch('/api/citas', {

                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },

                    body: JSON.stringify(datosCita)

                });

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'No se pudo agendar la cita.');
                }

                alert('¡Tu cita se registró correctamente! Ahora está pendiente de aprobación. ♡');

                formularioCita.reset();

                especialidadSeleccionada.value = '';

                horaCita.innerHTML = '<option value="">Selecciona especialista y fecha</option>';
                horaCita.disabled = true;
                botonAgendar.disabled = true;

                cargarCitas();

            } catch (error) {

                console.error('Error al registrar cita:', error);
                alert(error.message);

            } finally {

                botonAgendar.textContent = 'Agendar cita';
                botonAgendar.disabled = !horaCita.value;

            }

        });


        // ======================================
        // DESCARGAR COMPROBANTE PDF
        // ======================================

        async function descargarComprobante(id) {

            try {

                const respuesta = await fetch(`/api/pdf/cita/${id}`, {

                    method: 'GET',

                    headers: {
                        'Authorization': `Bearer ${token}`
                    }

                });

                if (!respuesta.ok) {

                    const datos = await respuesta.json();

                    throw new Error(datos.mensaje || 'No se pudo descargar el PDF.');

                }

                const archivo = await respuesta.blob();
                const url = window.URL.createObjectURL(archivo);

                const enlace = document.createElement('a');

                enlace.href = url;
                enlace.download = `comprobante-cita-${id}.pdf`;

                document.body.appendChild(enlace);
                enlace.click();

                enlace.remove();

                window.URL.revokeObjectURL(url);

            } catch (error) {

                console.error('Error al descargar PDF:', error);

                alert(error.message || 'No se pudo descargar el comprobante.');

            }

        }

    }

}
