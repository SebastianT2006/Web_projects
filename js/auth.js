// auth.js - Sistema de autenticación básico
// Este archivo se encarga del login, la sesión y el logout

// URL base del servidor (json-server en este caso)
var API_URL = 'http://localhost:3000';

// ================================
// MANEJO DEL LOGIN
// ================================

// Obtenemos el formulario de login por su ID
var formLogin = document.getElementById('formLogin');

// Verificamos que el formulario exista en la página
// (esto evita errores si este JS se carga en otra página)
if (formLogin) {

    // Escuchamos cuando el usuario envía el formulario
    formLogin.addEventListener('submit', function(e) {

        // Evita que la página se recargue automáticamente
        e.preventDefault();

        // Obtenemos el valor del input email
        var email = document.getElementById('email').value;

        // Obtenemos el valor del input password
        var password = document.getElementById('password').value;

        // Contenedor de la alerta de error
        var alertaError = document.getElementById('alertaError');

        // Texto donde se mostrará el mensaje de error
        var mensajeError = document.getElementById('mensajeError');

        // ================================
        // BUSCAR USUARIO POR EMAIL
        // ================================

        // Hacemos una petición al servidor para buscar un usuario con ese email
        fetch(API_URL + '/usuarios?email=' + email)

            // Convertimos la respuesta a JSON
            .then(function(response) {
                return response.json();
            })

            // "usuarios" será un arreglo con los usuarios encontrados
            .then(function(usuarios) {

                // Si no se encontró ningún usuario
                if (usuarios.length === 0) {
                    mensajeError.textContent = 'Usuario no encontrado';
                    alertaError.classList.remove('d-none'); // Mostramos la alerta
                    return; // Detenemos el proceso
                }

                // Tomamos el primer usuario encontrado
                var usuario = usuarios[0];

                // Verificamos si la contraseña es incorrecta
                if (usuario.password !== password) {
                    mensajeError.textContent = 'Contraseña incorrecta';
                    alertaError.classList.remove('d-none');
                    return;
                }

                // ================================
                // GUARDAR SESIÓN
                // ================================

                // Guardamos datos del usuario en localStorage
                localStorage.setItem('usuarioId', usuario.id);
                localStorage.setItem('usuarioTipo', usuario.tipo);
                localStorage.setItem('usuarioEmail', usuario.email);

                // También guardamos datos en cookies
                document.cookie = 'usuarioId=' + usuario.id + '; path=/';
                document.cookie = 'usuarioTipo=' + usuario.tipo + '; path=/';

                // ================================
                // REDIRECCIÓN SEGÚN EL TIPO
                // ================================

                // Si el usuario es candidato, lo enviamos a su página
                if (usuario.tipo === 'candidato') {
                    window.location.href = 'candidato.html';
                } 
                // Si es empresa, va a la página de empresa
                else {
                    window.location.href = 'empresa.html';
                }
            })

            // Si ocurre un error (servidor apagado, etc.)
            .catch(function(error) {
                mensajeError.textContent =
                    'Error al conectar con el servidor. Asegúrate de que json-server esté ejecutándose.';
                alertaError.classList.remove('d-none');
                console.log('Error:', error);
            });
    });
}

// ================================
// VERIFICAR SESIÓN ACTIVA
// ================================

// Esta función se usa para saber si el usuario está logueado
function verificarSesion() {

    // Obtenemos datos guardados en localStorage
    var usuarioId = localStorage.getItem('usuarioId');
    var usuarioTipo = localStorage.getItem('usuarioTipo');

    // Si no hay sesión, enviamos al login
    if (!usuarioId || !usuarioTipo) {
        window.location.href = 'login.html';
        return null;
    }

    // Retornamos un objeto con los datos del usuario
    return {
        id: usuarioId,
        tipo: usuarioTipo,
        email: localStorage.getItem('usuarioEmail')
    };
}

// ================================
// CERRAR SESIÓN (LOGOUT)
// ================================

function cerrarSesion() {

    // Eliminamos los datos del usuario
    localStorage.removeItem('usuarioId');
    localStorage.removeItem('usuarioTipo');
    localStorage.removeItem('usuarioEmail');

    // Eliminamos cookies (poniendo una fecha pasada)
    document.cookie = 'usuarioId=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
    document.cookie = 'usuarioTipo=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';

    // Limpiamos datos en caché
    localStorage.removeItem('cache_usuarios');
    localStorage.removeItem('cache_ofertas');
    localStorage.removeItem('cache_matches');

    // Redirigimos al inicio
    window.location.href = 'index.html';
}

// ================================
// OBTENER USUARIO ACTUAL
// ================================

// Esta función trae los datos del usuario logueado desde el servidor
function obtenerUsuarioActual() {

    // Verificamos que haya sesión
    var sesion = verificarSesion();

    // Si no hay sesión, no hacemos nada
    if (!sesion) {
        return null;
    }

    // Pedimos los datos del usuario al servidor
    return fetch(API_URL + '/usuarios/' + sesion.id)

        // Convertimos la respuesta a JSON
        .then(function(response) {
            return response.json();
        })

        // Si ocurre un error, lo mostramos en consola
        .catch(function(error) {
            console.log('Error al obtener usuario:', error);
            return null;
        });
}
