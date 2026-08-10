// matches.js - Archivo que maneja toda la lógica de los matches (emparejamientos)

// URL base de la API (json-server u otro backend)
var API_URL = 'http://localhost:3000';

// Array donde se guardarán todos los matches obtenidos del servidor
var todosMatches = [];

// Variable para guardar el usuario que inició sesión
var usuarioActual = null;

// Variable para controlar el modal de Bootstrap
var modalDetalleMatch = null;

/* =========================
   INIT (INICIALIZACIÓN)
========================= */

// Este evento se ejecuta cuando la página termina de cargar
window.addEventListener('load', function () {

    // Verificamos si hay una sesión activa
    var sesion = verificarSesion();

    // Si NO hay sesión, redirigimos al login
    if (!sesion) {
        window.location.href = 'login.html';
        return; // detenemos la ejecución
    }

    // Guardamos el usuario logueado
    usuarioActual = sesion;

    // Inicializamos el modal de Bootstrap
    modalDetalleMatch = new bootstrap.Modal(
        document.getElementById('modalDetalleMatch')
    );

    // Construimos el menú según el tipo de usuario
    construirMenu();

    // Configuramos los filtros de estado
    configurarFiltros();

    // Cargamos los matches desde la API
    cargarMatches();
});

/* =========================
   MENÚ
========================= */

// Función que construye el menú dinámicamente
function construirMenu() {

    // Obtenemos el contenedor del menú
    var menuNavbar = document.getElementById('menuNavbar');

    // Variable donde iremos armando el HTML
    var menu = '';

    // Si el usuario es candidato
    if (usuarioActual.tipo === 'candidato') {
        menu += '<li class="nav-item"><a class="nav-link" href="candidato.html">Mi Perfil</a></li>';
        menu += '<li class="nav-item"><a class="nav-link" href="ofertas.html">Ofertas</a></li>';
        menu += '<li class="nav-item"><a class="nav-link active" href="matches.html">Mis Matches</a></li>';
    } 
    // Si el usuario es empresa
    else {
        menu += '<li class="nav-item"><a class="nav-link" href="empresa.html">Mi Empresa</a></li>';
        menu += '<li class="nav-item"><a class="nav-link" href="ofertas.html">Mis Ofertas</a></li>';
        menu += '<li class="nav-item"><a class="nav-link" href="candidatos.html">Buscar Candidatos</a></li>';
        menu += '<li class="nav-item"><a class="nav-link active" href="matches.html">Matches</a></li>';
    }

    // Opción para cerrar sesión
    menu += '<li class="nav-item"><a class="nav-link" href="#" onclick="cerrarSesion()">Salir</a></li>';

    // Insertamos el menú en el HTML
    menuNavbar.innerHTML = menu;
}

/* =========================
   FILTROS
========================= */

// Función para activar los filtros por estado
function configurarFiltros() {

    // Obtenemos todos los radio buttons con ese nombre
    var filtros = document.getElementsByName('filtroEstado');

    // Recorremos cada filtro
    for (var i = 0; i < filtros.length; i++) {

        // Escuchamos cuando cambia su valor
        filtros[i].addEventListener('change', function () {

            // Filtramos los matches según el valor seleccionado
            filtrarMatches(this.value);
        });
    }
}

/* =========================
   CARGAR MATCHES
========================= */

// Función que trae los matches desde la API
function cargarMatches() {

    // Elementos del DOM
    var loading = document.getElementById('loading');
    var listaMatches = document.getElementById('listaMatches');
    var sinMatches = document.getElementById('sinMatches');

    // Mostramos el loading
    loading.classList.remove('d-none');
    listaMatches.classList.add('d-none');
    sinMatches.classList.add('d-none');

    // Definimos el parámetro según el tipo de usuario
    var parametro =
        usuarioActual.tipo === 'candidato'
            ? '?candidatoId=' + usuarioActual.id
            : '?empresaId=' + usuarioActual.id;

    // Llamada a la API
    fetch(API_URL + '/matches' + parametro)
        .then(res => res.json())
        .then(matches => {

            // Guardamos los matches
            todosMatches = matches;

            // Ocultamos el loading
            loading.classList.add('d-none');

            // Si no hay matches
            if (matches.length === 0) {
                sinMatches.classList.remove('d-none');
            } else {
                // Cargamos datos extra (candidato y oferta)
                cargarDatosAdicionales(matches);
            }
        })
        .catch(err => {
            console.error(err);
            loading.classList.add('d-none');
            sinMatches.classList.remove('d-none');
        });
}

/* =========================
   DATOS EXTRA
========================= */

// Función para traer datos del candidato y la oferta
function cargarDatosAdicionales(matches) {

    // Array de promesas
    var promesas = [];

    // Por cada match
    matches.forEach(match => {

        // Pedimos el candidato
        promesas.push(
            fetch(API_URL + '/usuarios/' + match.candidatoId).then(r => r.json())
        );

        // Pedimos la oferta
        promesas.push(
            fetch(API_URL + '/ofertas/' + match.ofertaId).then(r => r.json())
        );
    });

    // Esperamos que todas las promesas se resuelvan
    Promise.all(promesas)
        .then(datos => {

            // Asociamos candidato y oferta a cada match
            for (var i = 0; i < matches.length; i++) {
                matches[i].candidato = datos[i * 2];
                matches[i].oferta = datos[i * 2 + 1];
            }

            // Mostramos los matches
            mostrarMatches(matches);
        })
        .catch(() => mostrarMatches(matches));
}

/* =========================
   MOSTRAR MATCHES
========================= */

// Función que pinta los matches en pantalla
function mostrarMatches(matches) {

    var listaMatches = document.getElementById('listaMatches');
    var html = '';

    // Recorremos los matches
    matches.forEach(match => {

        // Construimos cada tarjeta
        html += `
        <div class="card mb-3">
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h5>
                            ${
                                usuarioActual.tipo === 'empresa'
                                    ? (match.candidato?.nombre || '')
                                    : (match.oferta?.titulo || '')
                            }
                            ${obtenerBadgeEstado(match.estado)}
                        </h5>
                        <p class="text-muted mb-1">
                            ${
                                usuarioActual.tipo === 'empresa'
                                    ? (match.oferta?.titulo || '')
                                    : (match.oferta?.nombreEmpresa || '')
                            }
                        </p>
                        <small>Creado: ${match.fechaCreacion}</small>
                    </div>
                    <div class="col-md-4 text-end">
                        <button class="btn btn-sm btn-primary mb-2"
                            onclick="verDetalleMatch('${match.id}')">
                            Ver Detalle
                        </button>

                        ${
                            usuarioActual.tipo === 'empresa'
                                ? `
                        <div class="btn-group">
                            <button class="btn btn-sm btn-outline-primary"
                                onclick="cambiarEstado('${match.id}', 'contactado')">Contactar</button>
                            <button class="btn btn-sm btn-outline-info"
                                onclick="cambiarEstado('${match.id}', 'entrevista')">Entrevista</button>
                            <button class="btn btn-sm btn-outline-success"
                                onclick="cambiarEstado('${match.id}', 'contratado')">Contratar</button>
                            <button class="btn btn-sm btn-outline-danger"
                                onclick="cambiarEstado('${match.id}', 'descartado')">Descartar</button>
                        </div>`
                                : ''
                        }
                    </div>
                </div>
            </div>
        </div>`;
    });

    // Insertamos el HTML
    listaMatches.innerHTML = html;

    // Mostramos la lista
    listaMatches.classList.remove('d-none');
}

/* =========================
   DETALLE
========================= */

// Función para ver el detalle de un match
function verDetalleMatch(matchId) {

    // Buscamos el match por ID
    var match = todosMatches.find(m => m.id === String(matchId));

    // Si no existe, salimos
    if (!match) return;

    // Insertamos el contenido en el modal
    document.getElementById('contenidoModal').innerHTML = `
        <h6>Candidato</h6>
        <p><strong>Nombre:</strong> ${match.candidato?.nombre || ''}</p>
        <p><strong>Email:</strong> ${match.candidato?.email || ''}</p>
        <hr>
        <h6>Oferta</h6>
        <p><strong>Título:</strong> ${match.oferta?.titulo || ''}</p>
        <p><strong>Empresa:</strong> ${match.oferta?.nombreEmpresa || ''}</p>
        <p><strong>Estado:</strong> ${obtenerBadgeEstado(match.estado)}</p>
    `;

    // Mostramos el modal
    modalDetalleMatch.show();
}

/* =========================
   CAMBIAR ESTADO
========================= */

// Función para cambiar el estado de un match
function cambiarEstado(matchId, nuevoEstado) {

    // Confirmamos la acción
    if (!confirm('¿Cambiar estado?')) return;

    // Enviamos el cambio a la API
    fetch(API_URL + '/matches/' + matchId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
    })
        // Recargamos los matches
        .then(() => cargarMatches())
        .catch(err => console.error(err));
}

/* =========================
   FILTRAR
========================= */

// Función para filtrar matches por estado
function filtrarMatches(estado) {

    // Si no hay filtro, mostramos todos
    if (!estado) {
        mostrarMatches(todosMatches);
        return;
    }

    // Mostramos solo los que coinciden
    mostrarMatches(
        todosMatches.filter(m => m.estado === estado)
    );
}

/* =========================
   HELPERS
========================= */

// Función que devuelve el badge según el estado
function obtenerBadgeEstado(estado) {

    // Mapa de estados y colores
    const map = {
        pendiente: 'secondary',
        contactado: 'info',
        entrevista: 'primary',
        contratado: 'success',
        descartado: 'danger'
    };

    // Retornamos el HTML del badge
    return `<span class="badge bg-${map[estado] || 'secondary'}">${estado}</span>`;
}
