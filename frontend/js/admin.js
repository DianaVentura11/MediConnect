// ======================================
// VERIFICAR SESIÓN
// ======================================

const token = sessionStorage.getItem('token');
const usuarioGuardado = sessionStorage.getItem('usuario');

if (!token || !usuarioGuardado) {
    window.location.href = '/';
}

const usuario = JSON.parse(usuarioGuardado);

if (usuario.rol !== 'administrador') {
    alert('No tienes permisos para acceder a esta sección.');
    window.location.href = '/';
}

document.getElementById('nombreAdmin').textContent = usuario.nombre;
document.getElementById('avatarAdmin').textContent =
    usuario.nombre.charAt(0).toUpperCase();

// ======================================
// DIRECCIONES DE LA API
// ======================================

const API = '/api/admin/usuarios';
const API_ESPECIALISTAS = '/api/admin/especialistas';
const API_CITAS = '/api/admin/citas';
const API_HORARIOS = '/api/admin/horarios';

let pacientes = [];
let especialistas = [];
let todasLasCitas = [];
let horariosEspecialistas = [];
// ======================================
// VARIABLES DEL DASHBOARD
// ======================================

let graficaEstados = null;
let graficaEspecialidades = null;
let graficaCitasMes = null;
// ======================================
// DASHBOARD - GRÁFICAS
// ======================================

function actualizarDashboard() {

    if (typeof Chart === 'undefined') {
        console.error('No se pudo cargar Chart.js.');
        return;
    }

    actualizarGraficaEstados();
    actualizarGraficaEspecialidades();
    actualizarGraficaCitasMes();
}


// ======================================
// GRÁFICA DE CITAS POR ESTADO
// ======================================

function actualizarGraficaEstados() {

    const canvas = document.getElementById('graficaEstados');

    if (!canvas) return;

    const pendientes = todasLasCitas.filter(
        cita => cita.estado === 'pendiente'
    ).length;

    const confirmadas = todasLasCitas.filter(
        cita => cita.estado === 'confirmada'
    ).length;

    const canceladas = todasLasCitas.filter(
        cita => cita.estado === 'cancelada'
    ).length;

    const datos = [pendientes, confirmadas, canceladas];

    if (graficaEstados) {
        graficaEstados.destroy();
    }

    graficaEstados = new Chart(canvas, {
        type: 'doughnut',

        data: {
            labels: ['Pendientes', 'Confirmadas', 'Canceladas'],

            datasets: [{
                data: datos,
                backgroundColor: [
                    '#f7c6d9',
                    '#b9dfcf',
                    '#e9b4b4'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,

            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}


// ======================================
// GRÁFICA DE ESPECIALISTAS POR ESPECIALIDAD
// ======================================

function actualizarGraficaEspecialidades() {

    const canvas = document.getElementById('graficaEspecialidades');

    if (!canvas) return;

    const cantidades = {};

    especialistas.forEach(especialista => {

        const especialidad = especialista.especialidad || 'Sin especialidad';

        cantidades[especialidad] = (cantidades[especialidad] || 0) + 1;

    });

    const etiquetas = Object.keys(cantidades);
    const valores = Object.values(cantidades);

    if (graficaEspecialidades) {
        graficaEspecialidades.destroy();
    }

    graficaEspecialidades = new Chart(canvas, {
        type: 'bar',

        data: {
            labels: etiquetas,

            datasets: [{
                label: 'Especialistas',
                data: valores,
                backgroundColor: '#e9b4ce',
                borderColor: '#d98bb1',
                borderWidth: 1,
                borderRadius: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}


// ======================================
// GRÁFICA DE CITAS POR MES
// ======================================

function actualizarGraficaCitasMes() {

    const canvas = document.getElementById('graficaCitasMes');

    if (!canvas) return;

    const meses = [
        'Enero', 'Febrero', 'Marzo', 'Abril',
        'Mayo', 'Junio', 'Julio', 'Agosto',
        'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const cantidades = new Array(12).fill(0);

    const anioActual = new Date().getFullYear();

    todasLasCitas.forEach(cita => {

        if (!cita.fecha) return;

        const fecha = new Date(cita.fecha);

        if (isNaN(fecha.getTime())) return;

        if (fecha.getUTCFullYear() === anioActual) {
            const mes = fecha.getUTCMonth();
            cantidades[mes]++;
        }

    });

    if (graficaCitasMes) {
        graficaCitasMes.destroy();
    }

    graficaCitasMes = new Chart(canvas, {
        type: 'line',

        data: {
            labels: meses,

            datasets: [{
                label: 'Citas registradas',
                data: cantidades,
                borderColor: '#d98bb1',
                backgroundColor: 'rgba(233, 180, 206, 0.25)',
                borderWidth: 3,
                fill: true,
                tension: 0.35,
                pointBackgroundColor: '#d98bb1',
                pointRadius: 5
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,

            plugins: {
                legend: {
                    position: 'bottom'
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}

// ======================================
// NAVEGACIÓN
// ======================================

function mostrarSeccion(id) {

    document.querySelectorAll('.vista').forEach(seccion => {
        seccion.classList.add('oculto');
    });

    document.getElementById(id).classList.remove('oculto');

    document.querySelectorAll('nav a').forEach(enlace => {
        enlace.classList.remove('activo');
    });

    const enlaceActivo = document.querySelector(
        `nav a[data-seccion="${id}"]`
    );

    if (enlaceActivo) {
        enlaceActivo.classList.add('activo');
    }

    if (id === 'pacientesAdmin') {
        cargarUsuarios('paciente');
    }

    if (id === 'especialistasAdmin') {
        cargarUsuarios('especialista');
    }

    if (id === 'citasAdmin') {
        cargarTodasLasCitas();
    }

    if (id === 'horariosAdmin') {
        cargarHorariosEspecialistas();
    }
}

document.querySelectorAll('nav a').forEach(enlace => {
    enlace.addEventListener('click', evento => {
        evento.preventDefault();
        mostrarSeccion(enlace.dataset.seccion);
    });
});




// ======================================
// CONSULTAR USUARIOS
// ======================================

async function cargarUsuarios(rol) {

    const tabla = rol === 'paciente'
        ? document.getElementById('tablaPacientes')
        : document.getElementById('tablaEspecialistas');

    const columnas = rol === 'paciente' ? 4 : 5;

    tabla.innerHTML = `<tr><td colspan="${columnas}">Cargando...</td></tr>`;

    try {

        const respuesta = await fetch(`${API}?rol=${rol}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudieron cargar los usuarios.');
        }

        if (rol === 'paciente') {

            pacientes = datos.usuarios;
            mostrarUsuarios(pacientes, 'paciente');

            document.getElementById('totalPacientes').textContent =
                pacientes.length;

        } else {

            especialistas = datos.usuarios;
            mostrarUsuarios(especialistas, 'especialista');

            document.getElementById('totalEspecialistas').textContent =
                especialistas.length;

            actualizarDashboard();
        }

    } catch (error) {
        console.error(error);
        tabla.innerHTML = `<tr><td colspan="${columnas}">${error.message}</td></tr>`;
    }
}


// ======================================
// MOSTRAR USUARIOS EN TABLA
// ======================================

function mostrarUsuarios(lista, rol) {

    const tabla = rol === 'paciente'
        ? document.getElementById('tablaPacientes')
        : document.getElementById('tablaEspecialistas');

    const columnas = rol === 'paciente' ? 4 : 5;

    tabla.innerHTML = '';

    if (lista.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="${columnas}">No hay usuarios registrados.</td>
            </tr>
        `;
        return;
    }

    lista.forEach(usuario => {

        const fila = document.createElement('tr');

        const nombre = document.createElement('td');
        nombre.textContent = usuario.nombre;

        const correo = document.createElement('td');
        correo.textContent = usuario.correo;

        const estado = document.createElement('td');
        estado.textContent = usuario.activo ? 'Activo' : 'Inactivo';

        const acciones = document.createElement('td');

        const btnEditar = document.createElement('button');
        btnEditar.textContent = 'Editar';
        btnEditar.addEventListener('click', () => editarUsuario(usuario));

        const btnEstado = document.createElement('button');
        btnEstado.textContent = usuario.activo ? 'Desactivar' : 'Activar';
        btnEstado.addEventListener('click', () => cambiarEstado(usuario));

        const btnEliminar = document.createElement('button');
        btnEliminar.textContent = 'Eliminar';
        btnEliminar.addEventListener('click', () => eliminarUsuario(usuario));

        acciones.append(btnEditar, btnEstado, btnEliminar);

        if (rol === 'especialista') {

            const especialidad = document.createElement('td');
            especialidad.textContent = usuario.especialidad || 'Sin especialidad';

            fila.append(
                nombre,
                especialidad,
                correo,
                estado,
                acciones
            );

        } else {

            fila.append(
                nombre,
                correo,
                estado,
                acciones
            );
        }

        tabla.appendChild(fila);
    });
}


// ======================================
// ABRIR FORMULARIO DE USUARIO
// ======================================

function abrirModal(rol, usuarioEditar = null) {

    document.getElementById('formularioUsuario').reset();

    document.getElementById('usuarioId').value =
        usuarioEditar ? usuarioEditar._id : '';

    document.getElementById('usuarioRol').value = rol;

    document.getElementById('tituloModal').textContent =
        usuarioEditar ? 'Editar usuario 💗' :
        rol === 'paciente' ? 'Registrar paciente 💗' :
        'Editar especialista 💗';

    document.getElementById('nombreUsuario').value =
        usuarioEditar ? usuarioEditar.nombre : '';

    document.getElementById('correoUsuario').value =
        usuarioEditar ? usuarioEditar.correo : '';

    document.getElementById('passwordUsuario').required = !usuarioEditar;

    document.getElementById('modalUsuario').classList.remove('oculto');
}


// ======================================
// BOTÓN NUEVO PACIENTE
// ======================================

document.getElementById('btnNuevoPaciente').addEventListener('click', () => {
    abrirModal('paciente');
});


// ======================================
// CERRAR MODAL DE USUARIO
// ======================================

document.getElementById('btnCancelarModal').addEventListener('click', () => {
    document.getElementById('modalUsuario').classList.add('oculto');
});


// ======================================
// REGISTRAR O EDITAR PACIENTE / EDITAR ESPECIALISTA
// ======================================

document.getElementById('formularioUsuario').addEventListener('submit', async evento => {

    evento.preventDefault();

    const id = document.getElementById('usuarioId').value;
    const rol = document.getElementById('usuarioRol').value;

    const nombre = document.getElementById('nombreUsuario').value.trim();
    const correo = document.getElementById('correoUsuario').value.trim();
    const password = document.getElementById('passwordUsuario').value;

    const usuarioDatos = {
        nombre,
        correo
    };

    if (!id) {
        usuarioDatos.password = password;
        usuarioDatos.rol = rol;
    } else if (password) {
        usuarioDatos.password = password;
    }

    try {

        let url;
        let metodo;

        if (id) {
            url = `${API}/${id}`;
            metodo = 'PUT';
        } else {
            url = '/api/usuarios/registro';
            metodo = 'POST';
            delete usuarioDatos.rol;
        }

        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(usuarioDatos)
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo guardar el usuario.');
        }

        alert(datos.mensaje);

        document.getElementById('modalUsuario').classList.add('oculto');

        cargarUsuarios(rol);

    } catch (error) {
        alert(error.message);
    }
});


// ======================================
// EDITAR USUARIO
// ======================================

function editarUsuario(usuario) {
    abrirModal(usuario.rol, usuario);
}


// ======================================
// ACTIVAR O DESACTIVAR USUARIO
// ======================================

async function cambiarEstado(usuario) {

    const nuevoEstado = !usuario.activo;
    const accion = nuevoEstado ? 'activar' : 'desactivar';

    if (!confirm(`¿Deseas ${accion} esta cuenta?`)) {
        return;
    }

    try {

        const respuesta = await fetch(`${API}/${usuario._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                activo: nuevoEstado
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo actualizar la cuenta.');
        }

        alert(datos.mensaje);
        cargarUsuarios(usuario.rol);

    } catch (error) {
        alert(error.message);
    }
}


// ======================================
// ELIMINAR USUARIO
// ======================================

async function eliminarUsuario(usuario) {

    if (!confirm(`¿Estás segura de eliminar a ${usuario.nombre}?`)) {
        return;
    }

    try {

        const respuesta = await fetch(`${API}/${usuario._id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo eliminar el usuario.');
        }

        alert(datos.mensaje);
        cargarUsuarios(usuario.rol);

    } catch (error) {
        alert(error.message);
    }
}


// ======================================
// BUSCADORES DE USUARIOS
// ======================================

document.getElementById('buscarPaciente').addEventListener('input', evento => {

    const busqueda = evento.target.value.toLowerCase();

    const filtrados = pacientes.filter(usuario =>
        usuario.nombre.toLowerCase().includes(busqueda) ||
        usuario.correo.toLowerCase().includes(busqueda)
    );

    mostrarUsuarios(filtrados, 'paciente');
});

document.getElementById('buscarEspecialista').addEventListener('input', evento => {

    const busqueda = evento.target.value.toLowerCase();

    const filtrados = especialistas.filter(usuario =>
        usuario.nombre.toLowerCase().includes(busqueda) ||
        usuario.correo.toLowerCase().includes(busqueda) ||
        (usuario.especialidad || '').toLowerCase().includes(busqueda)
    );

    mostrarUsuarios(filtrados, 'especialista');
});


// ======================================
// REGISTRAR ESPECIALISTAS
// ======================================

const modalEspecialista = document.getElementById('modalEspecialista');
const formularioEspecialista = document.getElementById('formularioEspecialista');
const listaHorarios = document.getElementById('listaHorarios');


// ABRIR FORMULARIO DE ESPECIALISTA

document.getElementById('btnNuevoEspecialista').addEventListener('click', () => {

    formularioEspecialista.reset();
    reiniciarHorarios();

    document.getElementById('mensajeEspecialista').textContent = '';

    modalEspecialista.classList.remove('oculto');
});


// REINICIAR LOS HORARIOS

function reiniciarHorarios() {

    const horarios = listaHorarios.querySelectorAll('.horario-especialista');

    horarios.forEach((horario, indice) => {
        if (indice > 0) {
            horario.remove();
        }
    });

    const primero = listaHorarios.querySelector('.horario-especialista');

    if (primero) {
        primero.querySelector('.diaSemana').value = '';
        primero.querySelector('.horaInicio').value = '';
        primero.querySelector('.horaFin').value = '';
        primero.querySelector('.duracionConsulta').value = '30';
    }
}


// ======================================
// AGREGAR OTRO HORARIO
// ======================================

document.getElementById('btnAgregarHorario').addEventListener('click', () => {

    const horarioOriginal = listaHorarios.querySelector('.horario-especialista');

    const nuevoHorario = horarioOriginal.cloneNode(true);

    nuevoHorario.querySelector('.diaSemana').value = '';
    nuevoHorario.querySelector('.horaInicio').value = '';
    nuevoHorario.querySelector('.horaFin').value = '';
    nuevoHorario.querySelector('.duracionConsulta').value = '30';

    listaHorarios.appendChild(nuevoHorario);
});


// ======================================
// ELIMINAR HORARIO DEL REGISTRO
// ======================================

listaHorarios.addEventListener('click', evento => {

    if (evento.target.classList.contains('btnEliminarHorario')) {

        const horarios = listaHorarios.querySelectorAll('.horario-especialista');

        if (horarios.length > 1) {
            evento.target.closest('.horario-especialista').remove();
        } else {
            alert('Debes conservar al menos un horario.');
        }
    }
});


// ======================================
// CERRAR MODAL DE ESPECIALISTA
// ======================================

document.getElementById('btnCancelarEspecialista').addEventListener('click', () => {

    modalEspecialista.classList.add('oculto');

    formularioEspecialista.reset();
    reiniciarHorarios();

    document.getElementById('mensajeEspecialista').textContent = '';
});


// ======================================
// ENVIAR REGISTRO DE ESPECIALISTA
// ======================================

formularioEspecialista.addEventListener('submit', async evento => {

    evento.preventDefault();

    const nombre = document.getElementById('nombreEspecialista').value.trim();
    const correo = document.getElementById('correoEspecialista').value.trim();
    const especialidad = document.getElementById('especialidadEspecialista').value.trim();

    const mensaje = document.getElementById('mensajeEspecialista');
    const boton = document.getElementById('btnGuardarEspecialista');

    const elementosHorario = listaHorarios.querySelectorAll('.horario-especialista');

    const horarios = [];

    for (const elemento of elementosHorario) {

        const diaSemana = elemento.querySelector('.diaSemana').value;
        const horaInicio = elemento.querySelector('.horaInicio').value;
        const horaFin = elemento.querySelector('.horaFin').value;
        const duracionConsulta = elemento.querySelector('.duracionConsulta').value;

        if (!diaSemana || !horaInicio || !horaFin) {
            mensaje.style.color = 'red';
            mensaje.textContent = 'Completa todos los datos de los horarios.';
            return;
        }

        if (horaInicio >= horaFin) {
            mensaje.style.color = 'red';
            mensaje.textContent = 'La hora de finalización debe ser posterior a la de inicio.';
            return;
        }

        horarios.push({
            diaSemana,
            horaInicio,
            horaFin,
            duracionConsulta: Number(duracionConsulta)
        });
    }

    const especialistaDatos = {
        nombre,
        correo,
        especialidad,
        horarios
    };

    boton.disabled = true;
    boton.textContent = 'Registrando...';

    mensaje.textContent = '';

    try {

        const respuesta = await fetch(API_ESPECIALISTAS, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(especialistaDatos)
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo registrar al especialista.');
        }

        mensaje.style.color = 'green';
        mensaje.textContent = datos.mensaje;

        alert(datos.mensaje);

        formularioEspecialista.reset();
        reiniciarHorarios();

        modalEspecialista.classList.add('oculto');

        cargarUsuarios('especialista');

    } catch (error) {

        console.error(error);

        mensaje.style.color = 'red';
        mensaje.textContent = error.message;

    } finally {

        boton.disabled = false;
        boton.textContent = 'Registrar especialista';
    }
});


// ======================================
// CONSULTAR TODAS LAS CITAS
// ======================================

async function cargarTodasLasCitas() {

    const tabla = document.getElementById('tablaCitas');

    tabla.innerHTML = `
        <tr>
            <td colspan="6">Cargando citas...</td>
        </tr>
    `;

    try {

        const respuesta = await fetch(API_CITAS, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudieron consultar las citas.');
        }

        todasLasCitas = datos.citas;

        filtrarCitas();

        document.getElementById('totalCitas').textContent =
            todasLasCitas.length;

        document.getElementById('citasPendientes').textContent =
            todasLasCitas.filter(cita => cita.estado === 'pendiente').length;
            actualizarDashboard();
    } catch (error) {

        console.error(error);

        tabla.innerHTML = `
            <tr>
                <td colspan="6">${error.message}</td>
            </tr>
        `;
    }
}


// ======================================
// MOSTRAR CITAS EN LA TABLA
// ======================================


function mostrarCitas(citas) {

    const tabla = document.getElementById('tablaCitas');
    tabla.innerHTML = '';

    if (citas.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="7">No se encontraron citas 💗</td>
            </tr>
        `;
        return;
    }

    citas.forEach(cita => {

        const fila = document.createElement('tr');

        const paciente = document.createElement('td');
        paciente.textContent = cita.paciente
            ? cita.paciente.nombre
            : 'Paciente no disponible';

        const especialista = document.createElement('td');
        especialista.textContent = cita.especialista
            ? cita.especialista.nombre
            : 'Especialista no disponible';

        // NUEVA COLUMNA: ESPECIALIDAD
        const especialidad = document.createElement('td');
        especialidad.textContent = cita.especialista
            ? cita.especialista.especialidad || 'Sin especialidad'
            : 'No disponible';

        const fecha = document.createElement('td');

        if (cita.fecha) {
            fecha.textContent = new Date(cita.fecha).toLocaleDateString('es-MX', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                timeZone: 'UTC'
            });
        } else {
            fecha.textContent = 'Sin fecha';
        }

        const hora = document.createElement('td');
        hora.textContent = cita.hora || 'Sin hora';

        const estado = document.createElement('td');
        estado.textContent = cita.estado.charAt(0).toUpperCase() +
            cita.estado.slice(1);

        const acciones = document.createElement('td');

        if (cita.estado === 'pendiente') {

            const btnConfirmar = document.createElement('button');
            btnConfirmar.textContent = 'Confirmar';
            btnConfirmar.classList.add('btn-editar');
            btnConfirmar.addEventListener('click', () => {
                cambiarEstadoCita(cita._id, 'confirmada');
            });

            const btnCancelar = document.createElement('button');
            btnCancelar.textContent = 'Cancelar';
            btnCancelar.classList.add('btn-eliminar');
            btnCancelar.addEventListener('click', () => {
                cambiarEstadoCita(cita._id, 'cancelada');
            });

            acciones.append(btnConfirmar, btnCancelar);

        } else if (cita.estado === 'confirmada') {

            const btnCancelar = document.createElement('button');
            btnCancelar.textContent = 'Cancelar';
            btnCancelar.classList.add('btn-eliminar');
            btnCancelar.addEventListener('click', () => {
                cambiarEstadoCita(cita._id, 'cancelada');
            });

            acciones.appendChild(btnCancelar);

        } else {
            acciones.textContent = 'Sin acciones';
        }

        fila.append(
            paciente,
            especialista,
            especialidad,
            fecha,
            hora,
            estado,
            acciones
        );

        tabla.appendChild(fila);
    });
}


// ======================================
// CONFIRMAR O CANCELAR CITAS
// ======================================

async function cambiarEstadoCita(id, estado) {

    const confirmacion = confirm(
        estado === 'confirmada'
            ? '¿Deseas confirmar esta cita?'
            : '¿Deseas cancelar esta cita?'
    );

    if (!confirmacion) return;

    try {

        const respuesta = await fetch(
            `${API_CITAS}/${id}/estado`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ estado })
            }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo actualizar la cita.');
        }

        alert(datos.mensaje);
        cargarTodasLasCitas();

    } catch (error) {
        alert(error.message);
    }
}


// ======================================
// BUSCADOR Y FILTRO DE CITAS
// ======================================

function filtrarCitas() {

    const busqueda = document.getElementById('buscarCita').value.toLowerCase();

    const estadoSeleccionado =
        document.getElementById('filtroEstadoCita').value;

    const citasFiltradas = todasLasCitas.filter(cita => {

        const nombrePaciente = cita.paciente
            ? cita.paciente.nombre.toLowerCase()
            : '';

        const nombreEspecialista = cita.especialista
            ? cita.especialista.nombre.toLowerCase()
            : '';

        const estado = cita.estado.toLowerCase();

        const coincideBusqueda =
            nombrePaciente.includes(busqueda) ||
            nombreEspecialista.includes(busqueda) ||
            estado.includes(busqueda);

        const coincideEstado =
            estadoSeleccionado === '' ||
            cita.estado === estadoSeleccionado;

        return coincideBusqueda && coincideEstado;
    });

    mostrarCitas(citasFiltradas);
}

document.getElementById('buscarCita').addEventListener('input', filtrarCitas);

document.getElementById('filtroEstadoCita').addEventListener('change', filtrarCitas);


// ======================================
// GESTIÓN DE HORARIOS DE ESPECIALISTAS
// ======================================


// CARGAR HORARIOS

async function cargarHorariosEspecialistas() {

    const contenedor = document.getElementById('contenedorHorarios');

    contenedor.innerHTML = '<p>Cargando horarios...</p>';

    try {

        const respuesta = await fetch(API_HORARIOS, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudieron cargar los horarios.');
        }

        horariosEspecialistas = datos.especialistas;

        mostrarHorariosEspecialistas();

    } catch (error) {

        console.error(error);
        contenedor.textContent = error.message;

    }
}


// MOSTRAR UNA TABLA POR ESPECIALISTA

function mostrarHorariosEspecialistas() {

    const contenedor = document.getElementById('contenedorHorarios');

    contenedor.innerHTML = '';

    if (horariosEspecialistas.length === 0) {
        contenedor.innerHTML = '<p>No hay especialistas registrados.</p>';
        return;
    }

    horariosEspecialistas.forEach(especialista => {

        const tarjeta = document.createElement('div');
        tarjeta.classList.add('contenedor-tabla');

        // ENCABEZADO

        const encabezado = document.createElement('div');
        encabezado.classList.add('encabezado');

        const titulo = document.createElement('div');

        const nombre = document.createElement('h2');
        nombre.textContent = especialista.nombre;

        const especialidad = document.createElement('p');
        especialidad.textContent =
            especialista.especialidad || 'Sin especialidad';

        titulo.append(nombre, especialidad);

        // BOTÓN AGREGAR

        const botonAgregar = document.createElement('button');
        botonAgregar.textContent = '+ Agregar horario';

        botonAgregar.addEventListener('click', () => {
            abrirModalHorario(especialista._id);
        });

        encabezado.append(titulo, botonAgregar);

        // TABLA

        const tabla = document.createElement('table');

        tabla.innerHTML = `
            <thead>
                <tr>
                    <th>Día</th>
                    <th>Hora de inicio</th>
                    <th>Hora de fin</th>
                    <th>Duración</th>
                    <th>Acciones</th>
                </tr>
            </thead>
        `;

        const tbody = document.createElement('tbody');

        if (!especialista.horarios || especialista.horarios.length === 0) {

            const fila = document.createElement('tr');

            const celda = document.createElement('td');
            celda.colSpan = 5;
            celda.textContent = 'Este especialista todavía no tiene horarios.';

            fila.appendChild(celda);
            tbody.appendChild(fila);

        } else {

            especialista.horarios.forEach(horario => {

                const fila = document.createElement('tr');

                const dia = document.createElement('td');
                dia.textContent = horario.diaSemana;

                const inicio = document.createElement('td');
                inicio.textContent = horario.horaInicio;

                const fin = document.createElement('td');
                fin.textContent = horario.horaFin;

                const duracion = document.createElement('td');
                duracion.textContent =
                    `${horario.duracionConsulta} minutos`;

                const acciones = document.createElement('td');

                // EDITAR

                const btnEditar = document.createElement('button');
                btnEditar.textContent = 'Editar';

                btnEditar.addEventListener('click', () => {
                    abrirModalHorario(especialista._id, horario);
                });

                // ELIMINAR

                const btnEliminar = document.createElement('button');
                btnEliminar.textContent = 'Eliminar';

                btnEliminar.addEventListener('click', () => {
                    eliminarHorario(horario._id);
                });

                acciones.append(btnEditar, btnEliminar);

                fila.append(
                    dia,
                    inicio,
                    fin,
                    duracion,
                    acciones
                );

                tbody.appendChild(fila);

            });
        }

        tabla.appendChild(tbody);

        tarjeta.append(encabezado, tabla);

        contenedor.appendChild(tarjeta);

    });
}


// ======================================
// ABRIR MODAL PARA AGREGAR O EDITAR
// ======================================

function abrirModalHorario(especialistaId, horario = null) {

    const formulario = document.getElementById('formularioHorario');

    formulario.reset();

    document.getElementById('horarioId').value =
        horario ? horario._id : '';

    document.getElementById('especialistaHorarioId').value =
        especialistaId;

    document.getElementById('tituloModalHorario').textContent =
        horario ? 'Editar horario 💗' : 'Agregar horario 💗';

    document.getElementById('diaHorario').value =
        horario ? horario.diaSemana : '';

    document.getElementById('inicioHorario').value =
        horario ? horario.horaInicio : '';

    document.getElementById('finHorario').value =
        horario ? horario.horaFin : '';

    document.getElementById('duracionHorario').value =
        horario ? horario.duracionConsulta : '30';

    document.getElementById('mensajeHorario').textContent = '';

    document.getElementById('modalHorario').classList.remove('oculto');
}


// ======================================
// CERRAR MODAL DE HORARIOS
// ======================================

document.getElementById('btnCancelarHorario').addEventListener('click', () => {

    document.getElementById('modalHorario').classList.add('oculto');

    document.getElementById('formularioHorario').reset();

    document.getElementById('mensajeHorario').textContent = '';

});


// ======================================
// GUARDAR HORARIO
// ======================================

document.getElementById('formularioHorario').addEventListener('submit', async evento => {

    evento.preventDefault();

    const idHorario = document.getElementById('horarioId').value;

    const especialistaId =
        document.getElementById('especialistaHorarioId').value;

    const diaSemana = document.getElementById('diaHorario').value;

    const horaInicio = document.getElementById('inicioHorario').value;

    const horaFin = document.getElementById('finHorario').value;

    const duracionConsulta = Number(
        document.getElementById('duracionHorario').value
    );

    const mensaje = document.getElementById('mensajeHorario');

    const boton = document.getElementById('btnGuardarHorario');

    // VALIDAR HORAS

    if (horaInicio >= horaFin) {

        mensaje.textContent =
            'La hora de finalización debe ser posterior a la de inicio.';

        return;
    }

    const horarioDatos = {
        diaSemana,
        horaInicio,
        horaFin,
        duracionConsulta
    };

    // DETERMINAR SI ES NUEVO O EDICIÓN

    const url = idHorario
        ? `${API_HORARIOS}/${idHorario}`
        : `/api/admin/especialistas/${especialistaId}/horarios`;

    const metodo = idHorario ? 'PUT' : 'POST';

    boton.disabled = true;
    boton.textContent = 'Guardando...';

    mensaje.textContent = '';

    try {

        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(horarioDatos)
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo guardar el horario.');
        }

        alert(datos.mensaje);

        document.getElementById('modalHorario').classList.add('oculto');

        document.getElementById('formularioHorario').reset();

        cargarHorariosEspecialistas();

    } catch (error) {

        console.error(error);
        mensaje.textContent = error.message;

    } finally {

        boton.disabled = false;
        boton.textContent = 'Guardar horario';

    }

});


// ======================================
// ELIMINAR HORARIO
// ======================================

async function eliminarHorario(id) {

    if (!confirm('¿Deseas eliminar este horario?')) {
        return;
    }

    try {

        const respuesta = await fetch(`${API_HORARIOS}/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo eliminar el horario.');
        }

        alert(datos.mensaje);

        cargarHorariosEspecialistas();

    } catch (error) {

        console.error(error);
        alert(error.message);

    }
}


// ======================================
// CARGAR DATOS INICIALES
// ======================================

cargarUsuarios('paciente');
cargarUsuarios('especialista');
cargarTodasLasCitas();
