
// ==========================================
// VERIFICAR SESIÓN DEL ESPECIALISTA
// ==========================================

const token = sessionStorage.getItem('token');
const usuarioGuardado = sessionStorage.getItem('usuario');

let usuario = null;

if (!token || !usuarioGuardado) {

    window.location.href = '/';

} else {

    usuario = JSON.parse(usuarioGuardado);

    if (usuario.rol !== 'especialista') {

        window.location.href = '/';

    } else {

        iniciarPanelEspecialista();

    }

}


// ==========================================
// INICIAR PANEL
// ==========================================

async function iniciarPanelEspecialista() {

    const nombre = usuario.nombre || 'Especialista';

    document.getElementById('nombreEspecialista').textContent = nombre;
    document.getElementById('saludoEspecialista').textContent = nombre;

    await cargarMisCitas();

}


// ==========================================
// CONSULTAR CITAS DEL ESPECIALISTA
// ==========================================

async function cargarMisCitas() {

    try {

        const respuesta = await fetch('/api/citas/mis-citas-especialista', {

            method: 'GET',

            headers: {
                'Authorization': `Bearer ${token}`
            }

        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {

            if (respuesta.status === 401) {

                sessionStorage.removeItem('token');
                sessionStorage.removeItem('usuario');
                sessionStorage.removeItem('ultimaActividadMediConnect');

                window.location.href = '/';
                return;

            }

            throw new Error(datos.mensaje || 'No se pudieron consultar las citas.');

        }

        mostrarCitas(datos.citas || []);

    } catch (error) {

        console.error('Error al cargar las citas:', error);

        document.getElementById('tablaCitas').innerHTML = `
            <tr>
                <td colspan="5">No se pudieron cargar las citas.</td>
            </tr>
        `;

    }

}


// ==========================================
// MOSTRAR CITAS Y ESTADÍSTICAS
// ==========================================

function mostrarCitas(citas) {

    const tabla = document.getElementById('tablaCitas');

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const citasActivas = citas.filter(cita =>
        cita.estado !== 'cancelada'
    );

    // TOTAL DE CITAS ACTIVAS
    document.getElementById('totalCitas').textContent =
        citasActivas.length;

    // CITAS DE HOY
    const citasDeHoy = citasActivas.filter(cita => {

        const fecha = new Date(cita.fecha);
        fecha.setHours(0, 0, 0, 0);

        return fecha.getTime() === hoy.getTime();

    });

    document.getElementById('citasHoy').textContent =
        citasDeHoy.length;

    // PRÓXIMA CITA
    const ahora = new Date();

    const futuras = citasActivas
        .filter(cita => {

            const fechaHora = new Date(cita.fecha);

            const [horas, minutos] = cita.hora.split(':');

            fechaHora.setHours(Number(horas), Number(minutos), 0, 0);

            return fechaHora >= ahora;

        })
        .sort((a, b) => {

            const fechaA = new Date(a.fecha);
            const fechaB = new Date(b.fecha);

            return fechaA - fechaB ||
                a.hora.localeCompare(b.hora);

        });

    if (futuras.length > 0) {

        const proxima = futuras[0];

        document.getElementById('proximaCita').textContent =
            `${formatearFecha(proxima.fecha)} - ${proxima.hora}`;

    } else {

        document.getElementById('proximaCita').textContent =
            'Sin citas próximas';

    }

    // MOSTRAR TABLA
    if (citas.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="5">Todavía no tienes citas registradas.</td>
            </tr>
        `;

        return;

    }

    tabla.innerHTML = '';

    citas.forEach(cita => {

        const fila = document.createElement('tr');

        const paciente = cita.paciente?.nombre || 'Paciente';
        const correo = cita.paciente?.correo || '';
        const fecha = formatearFecha(cita.fecha);
        const motivo = cita.motivo || 'No especificado';

        const celdaPaciente = document.createElement('td');
        celdaPaciente.textContent = paciente;

        if (correo) {
            celdaPaciente.title = correo;
        }

        const celdaFecha = document.createElement('td');
        celdaFecha.textContent = fecha;

        const celdaHora = document.createElement('td');
        celdaHora.textContent = cita.hora;

        const celdaMotivo = document.createElement('td');
        celdaMotivo.textContent = motivo;

        const celdaEstado = document.createElement('td');
        const estado = document.createElement('span');

        estado.textContent = cita.estado;
        estado.className = `estado ${cita.estado}`;

        celdaEstado.appendChild(estado);

        fila.append(
            celdaPaciente,
            celdaFecha,
            celdaHora,
            celdaMotivo,
            celdaEstado
        );

        tabla.appendChild(fila);

    });

}


// ==========================================
// FORMATEAR FECHA
// ==========================================

function formatearFecha(fecha) {

    return new Date(fecha).toLocaleDateString('es-MX', {

        day: '2-digit',
        month: '2-digit',
        year: 'numeric'

    });

}


// ==========================================
// CERRAR SESIÓN
// ==========================================

document.getElementById('btnCerrarSesion').addEventListener('click', async () => {

    try {

        await fetch('/api/usuarios/logout', {

            method: 'POST',

            headers: {
                'Authorization': `Bearer ${token}`
            }

        });

    } catch (error) {

        console.error('Error al cerrar sesión:', error);

    } finally {

        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');
        sessionStorage.removeItem('ultimaActividadMediConnect');

        window.location.href = '/';

    }

});
