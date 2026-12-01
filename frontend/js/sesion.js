
// ==========================================
// CONFIGURACIÓN DE SESIÓN
// ==========================================

const TIEMPO_INACTIVIDAD = 10 * 60 * 1000;
const INTERVALO_ACTIVIDAD = 30 * 1000;

const tokenSesion = sessionStorage.getItem('token');

let temporizadorInactividad;
let intervaloActividad;
let cerrandoSesion = false;
let comprobandoActividad = false;


// ==========================================
// CONTROLAR SESIÓN
// ==========================================

if (tokenSesion) {

    // ==========================================
    // CERRAR SESIÓN LOCALMENTE
    // ==========================================

    function finalizarSesion(mensaje = '') {

        if (cerrandoSesion) return;

        cerrandoSesion = true;

        clearTimeout(temporizadorInactividad);
        clearInterval(intervaloActividad);

        if (sessionStorage.getItem('token') === tokenSesion) {

            sessionStorage.removeItem('token');
            sessionStorage.removeItem('usuario');
            sessionStorage.removeItem('ultimaActividadMediConnect');

        }

        if (mensaje) {
            alert(mensaje);
        }

        window.location.href = '/';

    }


    // ==========================================
    // DETECTAR REEMPLAZO DE SESIÓN
    // ==========================================

    window.addEventListener('storage', (evento) => {

        if (
            evento.key === 'eventoReemplazoSesionMediConnect' &&
            evento.newValue
        ) {

            try {

                const datos = JSON.parse(evento.newValue);

                const usuarioActual = JSON.parse(
                    sessionStorage.getItem('usuario') || 'null'
                );

                // COMPROBAR QUE SEA LA MISMA CUENTA

                if (
                    usuarioActual &&
                    String(usuarioActual.id) === String(datos.usuarioId)
                ) {

                    finalizarSesion(
                        'Tu sesión se cerró porque iniciaste sesión en otra pestaña. 💗'
                    );

                }

            } catch (error) {

                console.error('Error al sincronizar sesiones:', error);

            }

        }

    });


    // ==========================================
    // TEMPORIZADOR DE INACTIVIDAD
    // ==========================================

    function iniciarTemporizador() {

        clearTimeout(temporizadorInactividad);

        temporizadorInactividad = setTimeout(() => {

            finalizarSesion(
                'Tu sesión se cerró por 10 minutos de inactividad. Inicia sesión nuevamente. 💗'
            );

        }, TIEMPO_INACTIVIDAD);

    }


    // ==========================================
    // COMPROBAR ACTIVIDAD CON EL SERVIDOR
    // ==========================================

    async function comprobarActividad() {

        if (cerrandoSesion || comprobandoActividad) return;

        if (sessionStorage.getItem('token') !== tokenSesion) {

            finalizarSesion();
            return;

        }

        comprobandoActividad = true;

        try {

            const respuesta = await fetch('/api/usuarios/actividad', {

                method: 'POST',

                headers: {
                    'Authorization': `Bearer ${tokenSesion}`
                }

            });

            if (!respuesta.ok) {

                finalizarSesion(
                    'Tu sesión ya no está activa. Inicia sesión nuevamente. 💗'
                );

            }

        } catch (error) {

            console.error('Error al comprobar la sesión:', error);

        } finally {

            comprobandoActividad = false;

        }

    }


    // ==========================================
    // REGISTRAR ACTIVIDAD DEL USUARIO
    // ==========================================

    function registrarActividadLocal() {

        if (cerrandoSesion) return;

        if (sessionStorage.getItem('token') !== tokenSesion) {

            finalizarSesion();
            return;

        }

        sessionStorage.setItem(
            'ultimaActividadMediConnect',
            Date.now()
        );

        iniciarTemporizador();

    }


    // ==========================================
    // DETECTAR ACTIVIDAD DEL USUARIO
    // ==========================================

    [
        'click',
        'mousemove',
        'keydown',
        'scroll',
        'touchstart'
    ].forEach(evento => {

        document.addEventListener(
            evento,
            registrarActividadLocal,
            { passive: true }
        );

    });


    // ==========================================
    // INICIAR CONTROL DE SESIÓN
    // ==========================================

    const ultimaActividadGuardada = Number(
        sessionStorage.getItem('ultimaActividadMediConnect')
    );

    const ahora = Date.now();

    if (
        ultimaActividadGuardada &&
        ahora - ultimaActividadGuardada >= TIEMPO_INACTIVIDAD
    ) {

        finalizarSesion(
            'Tu sesión expiró por inactividad. Inicia sesión nuevamente. 💗'
        );

    } else {

        iniciarTemporizador();

        // COMPROBAR SESIÓN INMEDIATAMENTE

        comprobarActividad();

        // RENOVAR ACTIVIDAD CADA 30 SEGUNDOS

        intervaloActividad = setInterval(() => {

            comprobarActividad();

        }, INTERVALO_ACTIVIDAD);

    }


    // ==========================================
    // CERRAR SESIÓN MANUALMENTE
    // ==========================================

    const botonCerrarSesion = document.getElementById('btnCerrarSesion');

    if (botonCerrarSesion) {

        botonCerrarSesion.addEventListener('click', async () => {

            if (!confirm('¿Deseas cerrar sesión?')) return;

            if (cerrandoSesion) return;

            botonCerrarSesion.disabled = true;

            try {

                await fetch('/api/usuarios/logout', {

                    method: 'POST',

                    headers: {
                        'Authorization': `Bearer ${tokenSesion}`
                    }

                });

            } catch (error) {

                console.error('Error al cerrar la sesión:', error);

            }

            finalizarSesion();

        });

    }

}
