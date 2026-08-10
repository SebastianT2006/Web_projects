// candidato.js - Lógica del dashboard del candidato
// Este archivo controla todo lo que ve y hace un candidato
// en su panel (perfil, disponibilidad y estadísticas)

// URL base del servidor (json-server)
var API_URL = 'http://localhost:3000';

// Variable donde guardaremos los datos del usuario logueado
var usuarioActual = null;

// =======================================
// VERIFICAR SESIÓN AL CARGAR LA PÁGINA
// =======================================

// Cuando la página termina de cargar
window.addEventListener('load', function() {

    // Verificamos si hay sesión activa
    var sesion = verificarSesion();

    // Si no hay sesión o no es candidato
    if (!sesion || sesion.tipo !== 'candidato') {

        // Lo mandamos al login
        window.location.href = 'login.html';
        return;
    }

    // Cargamos los datos del candidato
    cargarDatosCandidato();

    // Cargamos las estadísticas del candidato
    cargarEstadisticas();
});

// =======================================
// CARGAR DATOS DEL CANDIDATO
// =======================================

function cargarDatosCandidato() {

    // Obtenemos la sesión actual
    var sesion = verificarSesion();

    // Pedimos los datos del usuario al servidor
    fetch(API_URL + '/usuarios/' + sesion.id)

        // Convertimos la respuesta a JSON
        .then(function(response) {
            return response.json();
        })

        // Ya con los datos del usuario
        .then(function(usuario) {

            // Guardamos el usuario en una variable global
            usuarioActual = usuario;

            // Mostramos los datos en el formulario
            mostrarDatosEnFormulario(usuario);

            // Actualizamos el estado de disponibilidad
            actualizarEstadoDisponibilidad(usuario.abiertoATrabajar);
        })

        // Si hay error lo mostramos en consola
        .catch(function(error) {
            console.log('Error al cargar datos:', error);
        });
}

// =======================================
// MOSTRAR DATOS EN EL FORMULARIO
// =======================================

function mostrarDatosEnFormulario(usuario) {

    // Mostramos el nombre del candidato en el dashboard
    document.getElementById('nombreUsuario').textContent =
        usuario.nombre || 'Candidato';

    // Mostramos la profesión
    document.getElementById('profesionUsuario').textContent =
        usuario.profesion || 'Profesión no especificada';

    // Llenamos los inputs del formulario
    document.getElementById('nombre').value = usuario.nombre || '';
    document.getElementById('email').value = usuario.email || '';
    document.getElementById('telefono').value = usuario.telefono || '';
    document.getElementById('profesion').value = usuario.profesion || '';
    document.getElementById('experiencia').value = usuario.experiencia || '';
    document.getElementById('habilidades').value = usuario.habilidades || '';

    // Obtenemos el switch de disponibilidad
    var switchDisponibilidad = document.getElementById('switchDisponibilidad');

    // Activamos o desactivamos el switch
    switchDisponibilidad.checked = usuario.abiertoATrabajar || false;
}

// =======================================
// ACTUALIZAR ESTADO DE DISPONIBILIDAD
// =======================================

function actualizarEstadoDisponibilidad(abiertoATrabajar) {

    // Elementos visuales del estado
    var textoVisibilidad = document.getElementById('textoVisibilidad');
    var labelDisponibilidad = document.getElementById('labelDisponibilidad');

    // Si el candidato está disponible
    if (abiertoATrabajar) {
        textoVisibilidad.textContent = 'Visible para empresas';
        textoVisibilidad.className = 'badge bg-success';
        labelDisponibilidad.textContent = 'Abierto a Trabajar';
    } 
    // Si no está disponible
    else {
        textoVisibilidad.textContent = 'No visible';
        textoVisibilidad.className = 'badge bg-secondary';
        labelDisponibilidad.textContent = 'No disponible';
    }
}

// =======================================
// MANEJAR CAMBIO DE DISPONIBILIDAD
// =======================================

// Obtenemos el switch del HTML
var switchDisponibilidad = document.getElementById('switchDisponibilidad');

// Detectamos cuando el usuario lo cambia
switchDisponibilidad.addEventListener('change', function() {

    // Nuevo estado del switch (true o false)
    var nuevoEstado = this.checked;

    // Datos que vamos a actualizar en el servidor
    var datosActualizar = {
        abiertoATrabajar: nuevoEstado
    };

    // Enviamos el cambio al servidor
    fetch(API_URL + '/usuarios/' + usuarioActual.id, {
        method: 'PATCH', // Solo actualizamos un campo
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosActualizar)
    })

    // Convertimos la respuesta a JSON
    .then(function(response) {
        return response.json();
    })

    // Si se guardó correctamente
    .then(function(data) {

        // Actualizamos el estado visual
        actualizarEstadoDisponibilidad(nuevoEstado);

        // Limpiamos el caché de usuarios
        limpiarCache('usuarios');
    })

    // Si ocurre un error
    .catch(function(error) {
        console.log('Error al actualizar disponibilidad:', error);

        // Revertimos el switch
        this.checked = !nuevoEstado;
    });
});

// =======================================
// ACTUALIZAR PERFIL DEL CANDIDATO
// =======================================

// Obtenemos el formulario del perfil
var formPerfil = document.getElementById('formPerfil');

// Detectamos cuando se envía
formPerfil.addEventListener('submit', function(e) {

    // Evitamos que la página se recargue
    e.preventDefault();

    // Datos actualizados del formulario
    var datosActualizar = {
        nombre: document.getElementById('nombre').value,
        telefono: document.getElementById('telefono').value,
        profesion: document.getElementById('profesion').value,
        experiencia: document.getElementById('experiencia').value,
        habilidades: document.getElementById('habilidades').value
    };

    // Enviamos los cambios al servidor
    fetch(API_URL + '/usuarios/' + usuarioActual.id, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(datosActualizar)
    })

    .then(function(response) {
        return response.json();
    })

    // Si se actualiza correctamente
    .then(function(data) {

        // Actualizamos el usuario actual
        usuarioActual = data;

        // Volvemos a mostrar los datos
        mostrarDatosEnFormulario(data);

        // Mostramos alerta de éxito
        var alertaExito = document.getElementById('alertaExito');
        alertaExito.classList.remove('d-none');

        // Ocultamos la alerta después de 3 segundos
        setTimeout(function() {
            alertaExito.classList.add('d-none');
        }, 3000);

        // Limpiamos el caché
        limpiarCache('usuarios');
    })

    // Si ocurre error
    .catch(function(error) {
        console.log('Error al actualizar perfil:', error);
    });
});

// =======================================
// CARGAR ESTADÍSTICAS DEL CANDIDATO
// =======================================

function cargarEstadisticas() {

    // Obtenemos la sesión
    var sesion = verificarSesion();

    // Pedimos los matches del candidato
    fetch(API_URL + '/matches?candidatoId=' + sesion.id)

        .then(function(response) {
            return response.json();
        })

        .then(function(matches) {

            // Total de matches
            var totalMatches = matches.length;

            // Contadores
            var matchesProceso = 0;
            var matchesContratado = 0;

            // Recorremos todos los matches
            for (var i = 0; i < matches.length; i++) {

                var estado = matches[i].estado;

                // Estados en proceso
                if (
                    estado === 'pendiente' ||
                    estado === 'contactado' ||
                    estado === 'entrevista'
                ) {
                    matchesProceso = matchesProceso + 1;
                }

                // Estado contratado
                if (estado === 'contratado') {
                    matchesContratado = matchesContratado + 1;
                }
            }

            // Mostramos estadísticas en el HTML
            document.getElementById('totalMatches').textContent = totalMatches;
            document.getElementById('matchesProceso').textContent = matchesProceso;
            document.getElementById('matchesContratado').textContent = matchesContratado;
        })

        .catch(function(error) {
            console.log('Error al cargar estadísticas:', error);
        });
}
