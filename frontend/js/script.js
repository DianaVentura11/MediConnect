
// ==========================================
// ELEMENTOS DEL DOM
// ==========================================

const seccionLogin = document.getElementById('seccionLogin');
const seccionRegistro = document.getElementById('seccionRegistro');
const seccionCambioPassword = document.getElementById('seccionCambioPassword');

const mostrarRegistro = document.getElementById('mostrarRegistro');
const mostrarLogin = document.getElementById('mostrarLogin');

const formularioLogin = document.getElementById('formularioLogin');
const formularioRegistro = document.getElementById('formularioRegistro');
const formularioCambioPassword = document.getElementById('formularioCambioPassword');

const mensajeLogin = document.getElementById('mensajeLogin');
const btnLogin = document.getElementById('btnLogin');


// ==========================================
// CAMBIAR ENTRE LOGIN Y REGISTRO
// ==========================================

mostrarRegistro.addEventListener('click', (event) => {

    event.preventDefault();

    seccionLogin.style.display = 'none';
    seccionRegistro.style.display = 'block';

});

mostrarLogin.addEventListener('click', (event) => {

    event.preventDefault();

    seccionRegistro.style.display = 'none';
    seccionLogin.style.display = 'block';

});


// ==========================================
// VALIDAR CONTRASEÑAS
// ==========================================

function validarPassword(password) {

    const tieneLongitud = password.length >= 8;
    const tieneMayuscula = /[A-Z]/.test(password);
    const tieneNumero = /[0-9]/.test(password);
    const tieneEspecial = /[^A-Za-z0-9\s]/.test(password);

    return tieneLongitud && tieneMayuscula && tieneNumero && tieneEspecial;

}


function obtenerMensajePassword() {

    return 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial.';

}


// ==========================================
// REGISTRAR PACIENTE
// ==========================================

formularioRegistro.addEventListener('submit', async (event) => {

    event.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const password = document.getElementById('password').value;
    const confirmarPassword = document.getElementById('confirmarPassword').value;

    const mensaje = document.getElementById('mensaje');
    const btnRegistro = document.getElementById('btnRegistro');

    if (password !== confirmarPassword) {

        mensaje.style.color = 'red';
        mensaje.textContent = 'Las contraseñas no coinciden.';

        return;

    }

    if (!validarPassword(password)) {

        mensaje.style.color = 'red';
        mensaje.textContent = obtenerMensajePassword();

        return;

    }

    btnRegistro.disabled = true;
    btnRegistro.textContent = 'Registrando...';

    try {

        const respuesta = await fetch('/api/usuarios/registro', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                nombre,
                correo,
                password
            })

        });

        const datos = await respuesta.json();

        if (respuesta.ok) {

            mensaje.style.color = 'green';
            mensaje.textContent = datos.mensaje || '¡Tu cuenta fue creada correctamente!';

            formularioRegistro.reset();

            setTimeout(() => {

                seccionRegistro.style.display = 'none';
                seccionLogin.style.display = 'block';

                document.getElementById('correoLogin').value = correo;

                mensajeLogin.style.color = 'green';
                mensajeLogin.textContent = '¡Cuenta creada! Ahora inicia sesión.';

                mensaje.textContent = '';

            }, 1500);

        } else {

            mensaje.style.color = 'red';
            mensaje.textContent = datos.mensaje || 'No se pudo completar el registro.';

        }

    } catch (error) {

        mensaje.style.color = 'red';
        mensaje.textContent = 'No se pudo conectar con el servidor.';

        console.error(error);

    } finally {

        btnRegistro.disabled = false;
        btnRegistro.textContent = 'Crear mi cuenta';

    }

});


// ==========================================
// INICIAR SESIÓN
// ==========================================

formularioLogin.addEventListener('submit', async (event) => {

    event.preventDefault();

    const correo = document.getElementById('correoLogin').value.trim();
    const password = document.getElementById('passwordLogin').value;

    let reemplazoSesion = false;

    btnLogin.disabled = true;
    btnLogin.textContent = 'Iniciando sesión...';

    try {

        let respuesta = await fetch('/api/usuarios/login', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                correo,
                password
            })

        });

        let datos = await respuesta.json();

        console.log('Respuesta del servidor:', datos);


        // ==========================================
        // DETECTAR SESIÓN ACTIVA DE LA MISMA CUENTA
        // ==========================================

        if (respuesta.status === 409 && datos.sesionActiva) {

            const continuar = confirm(
                'Esta cuenta ya tiene una sesión activa en otro dispositivo o pestaña.\n\n' +
                'Si continúas, se cerrará la sesión anterior y podrás ingresar aquí.\n\n' +
                '¿Deseas continuar?'
            );

            // SI PRESIONA CANCELAR
            if (!continuar) {

                alert(
                    'Inicio de sesión cancelado. Tu sesión anterior continúa activa. 💗'
                );

                return;

            }

            // SI PRESIONA ACEPTAR
            respuesta = await fetch('/api/usuarios/login', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    correo,
                    password,
                    forzarNuevaSesion: true
                })

            });

            datos = await respuesta.json();

            console.log('Respuesta de la nueva sesión:', datos);

            if (respuesta.ok) {

                reemplazoSesion = true;

            }

        }


        // ==========================================
        // INICIO DE SESIÓN CORRECTO
        // ==========================================

        if (respuesta.ok) {

            // CAMBIO DE CONTRASEÑA INICIAL
            if (datos.requiereCambioPassword) {

                seccionLogin.style.display = 'none';
                seccionCambioPassword.style.display = 'block';

                document.getElementById('correoCambio').value = datos.correo;

                document.getElementById('mensajeCambioPassword').textContent =
                    datos.mensaje;

            } else {

                if (!datos.usuario || !datos.usuario.rol || !datos.token) {

                    mensajeLogin.style.color = 'red';

                    mensajeLogin.textContent =
                        'No se recibieron correctamente los datos del usuario.';

                } else {

                    // ==========================================
                    // GUARDAR SESIÓN EN ESTA PESTAÑA
                    // ==========================================

                    sessionStorage.setItem('token', datos.token);

                    sessionStorage.setItem(
                        'usuario',
                        JSON.stringify(datos.usuario)
                    );

                    sessionStorage.setItem(
                        'ultimaActividadMediConnect',
                        Date.now()
                    );


                    // ==========================================
                    // AVISAR A LA PESTAÑA ANTERIOR
                    // ==========================================

                    if (reemplazoSesion) {

                        localStorage.setItem(
                            'eventoReemplazoSesionMediConnect',
                            JSON.stringify({
                                usuarioId: datos.usuario.id,
                                fecha: Date.now()
                            })
                        );

                    }


                    mensajeLogin.style.color = 'green';
                    mensajeLogin.textContent = '¡Bienvenido a MediConnect!';


                    // ==========================================
                    // REDIRIGIR SEGÚN EL ROL
                    // ==========================================

                    if (datos.usuario.rol === 'paciente') {

                        window.location.href = '/html/paciente.html';

                    } else if (datos.usuario.rol === 'administrador') {

                        window.location.href = '/html/administrador.html';

                    } else if (datos.usuario.rol === 'especialista') {

                        window.location.href = '/html/especialista.html';

                    } else {

                        mensajeLogin.style.color = 'red';

                        mensajeLogin.textContent =
                            'No tienes un rol válido para ingresar.';

                        sessionStorage.removeItem('token');
                        sessionStorage.removeItem('usuario');
                        sessionStorage.removeItem('ultimaActividadMediConnect');

                    }

                }

            }

        } else {

            mensajeLogin.style.color = 'red';

            mensajeLogin.textContent =
                datos.mensaje || 'No se pudo iniciar sesión.';

        }

    } catch (error) {

        mensajeLogin.style.color = 'red';

        mensajeLogin.textContent =
            'No se pudo conectar con el servidor.';

        console.error(error);

    } finally {

        btnLogin.disabled = false;
        btnLogin.textContent = 'Iniciar sesión';

    }

});


// ==========================================
// CAMBIAR CONTRASEÑA INICIAL DEL ESPECIALISTA
// ==========================================

formularioCambioPassword.addEventListener('submit', async (event) => {

    event.preventDefault();

    const correo = document.getElementById('correoCambio').value;

    const passwordActual =
        document.getElementById('passwordTemporal').value;

    const nuevaPassword =
        document.getElementById('nuevaPassword').value;

    const confirmarPassword =
        document.getElementById('confirmarNuevaPassword').value;

    const mensajeCambioPassword =
        document.getElementById('mensajeCambioPassword');

    const btnCambiarPassword =
        document.getElementById('btnCambiarPassword');


    if (nuevaPassword !== confirmarPassword) {

        mensajeCambioPassword.style.color = 'red';

        mensajeCambioPassword.textContent =
            'Las contraseñas nuevas no coinciden.';

        return;

    }

    if (!validarPassword(nuevaPassword)) {

        mensajeCambioPassword.style.color = 'red';

        mensajeCambioPassword.textContent =
            obtenerMensajePassword();

        return;

    }

    if (passwordActual === nuevaPassword) {

        mensajeCambioPassword.style.color = 'red';

        mensajeCambioPassword.textContent =
            'Debes elegir una contraseña diferente.';

        return;

    }

    btnCambiarPassword.disabled = true;
    btnCambiarPassword.textContent = 'Guardando...';

    try {

        const respuesta = await fetch(
            '/api/usuarios/cambiar-password-inicial',
            {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    correo,
                    passwordActual,
                    nuevaPassword
                })

            }
        );

        const datos = await respuesta.json();

        if (respuesta.ok) {

            mensajeCambioPassword.style.color = 'green';
            mensajeCambioPassword.textContent = datos.mensaje;

            formularioCambioPassword.reset();

            setTimeout(() => {

                seccionCambioPassword.style.display = 'none';
                seccionLogin.style.display = 'block';

                document.getElementById('correoLogin').value = correo;

                mensajeLogin.style.color = 'green';

                mensajeLogin.textContent =
                    'Contraseña actualizada. Ahora inicia sesión con tu nueva contraseña.';

            }, 1800);

        } else {

            mensajeCambioPassword.style.color = 'red';
            mensajeCambioPassword.textContent = datos.mensaje;

        }

    } catch (error) {

        mensajeCambioPassword.style.color = 'red';

        mensajeCambioPassword.textContent =
            'No se pudo conectar con el servidor.';

        console.error(error);

    } finally {

        btnCambiarPassword.disabled = false;

        btnCambiarPassword.textContent =
            'Guardar nueva contraseña';

    }

});
