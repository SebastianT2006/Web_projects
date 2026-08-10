// ofertas.js - Archivo que maneja la lógica de las ofertas de trabajo

// URL base del backend (json-server)
var API_URL = 'http://localhost:3000';

// Array donde se guardarán todas las ofertas obtenidas
var todasLasOfertas = [];

// Variable donde se guardará el usuario que inició sesión
var usuarioActual = null;

/* =========================
   INICIO / VERIFICAR SESIÓN
========================= */

// Este evento se ejecuta cuando la página termina de cargar
window.addEventListener('load', function() {

    // Verificamos si existe una sesión activa
    var sesion = verificarSesion();
    
    // Si no hay sesión, enviamos al login
    if (!sesion) {
        window.location.href = 'login.html';
        return; // detenemos la ejecución
    }
    
    // Guardamos el usuario logueado
    usuarioActual = sesion;

    // Construimos el menú según el tipo de usuario
    construirMenu();

    // Cargamos las ofertas desde la API
    cargarOfertas();
});

/* =========================
   MENÚ
========================= */

// Construye el menú dependiendo si es candidato o empresa
function construirMenu() {

    // Contenedor del menú
    var menuNavbar = document.getElementById('menuNavbar');

    // Variable donde armamos el HTML del menú
    var menu = '';
    
    // Menú para candidatos
    if (usuarioActual.tipo === 'candidato') {
        menu = '<li class="nav-item"><a class="nav-link" href="candidato.html">Mi Perfil</a></li>';
        menu += '<li class="nav-item"><a class="nav-link active" href="ofertas.html">Ofertas</a></li>';
        menu += '<li class="nav-item"><a class="nav-link" href="matches.html">Mis Matches</a></li>';
    } 
    // Menú para empresas
    else {
        menu = '<li class="nav-item"><a class="nav-link" href="empresa.html">Mi Empresa</a></li>';
        menu += '<li class="nav-item"><a class="nav-link active" href="ofertas.html">Mis Ofertas</a></li>';
        menu += '<li class="nav-item"><a class="nav-link" href="candidatos.html">Buscar Candidatos</a></li>';
        menu += '<li class="nav-item"><a class="nav-link" href="matches.html">Matches</a></li>';
    }
    
    // Botón para cerrar sesión
    menu += '<li class="nav-item"><a class="nav-link" href="#" onclick="cerrarSesion()"><i class="bi bi-box-arrow-right"></i> Salir</a></li>';
    
    // Insertamos el menú en el HTML
    menuNavbar.innerHTML = menu;
    
    // Cambiamos el título si es empresa
    if (usuarioActual.tipo === 'empresa') {
        document.getElementById('tituloSeccion').textContent = 'Mis Ofertas de Trabajo';
    }
}

/* =========================
   CARGAR OFERTAS
========================= */

// Función que obtiene las ofertas desde la API
function cargarOfertas() {

    // Elementos visuales
    var loading = document.getElementById('loading');
    var listaOfertas = document.getElementById('listaOfertas');
    var sinOfertas = document.getElementById('sinOfertas');
    
    // Mostramos loading y ocultamos contenido
    loading.classList.remove('d-none');
    listaOfertas.classList.add('d-none');
    sinOfertas.classList.add('d-none');
    
    // URL base para obtener ofertas
    var url = API_URL + '/ofertas';
    
    // Si el usuario es empresa, solo mostramos sus ofertas
    if (usuarioActual.tipo === 'empresa') {
        url += '?empresaId=' + usuarioActual.id;
    }
    
    // Usamos caché para mejorar rendimiento
    obtenerConCache(url, 'ofertas')
        .then(function(ofertas) {

            // Guardamos todas las ofertas
            todasLasOfertas = ofertas;

            // Ocultamos loading
            loading.classList.add('d-none');
            
            // Si no hay ofertas
            if (ofertas.length === 0) {
                sinOfertas.classList.remove('d-none');
            } 
            // Si hay ofertas
            else {
                mostrarOfertas(ofertas);
                cargarUbicaciones(ofertas);
            }
        })
        .catch(function(error) {
            console.log('Error al cargar ofertas:', error);
            loading.classList.add('d-none');
            sinOfertas.classList.remove('d-none');
        });
}

/* =========================
   MOSTRAR OFERTAS
========================= */

// Función que pinta las ofertas en pantalla
function mostrarOfertas(ofertas) {

    var listaOfertas = document.getElementById('listaOfertas');
    var html = '';
    
    // Recorremos todas las ofertas
    for (var i = 0; i < ofertas.length; i++) {
        var oferta = ofertas[i];
        
        // Badge según estado de la oferta
        var estadoBadge = oferta.activa
            ? '<span class="badge bg-success">Activa</span>'
            : '<span class="badge bg-secondary">Inactiva</span>';
        
        // Construimos la tarjeta HTML
        html += '<div class="card mb-3 oferta-item">';
        html += '<div class="card-body">';
        html += '<div class="row">';
        html += '<div class="col-md-8">';
        html += '<h5 class="card-title">' + oferta.titulo + ' ' + estadoBadge + '</h5>';
        html += '<h6 class="text-muted">' + oferta.nombreEmpresa + '</h6>';
        html += '<p class="card-text">' + oferta.descripcion + '</p>';
        html += '<div><i class="bi bi-geo-alt"></i> ' + (oferta.ubicacion || 'No especificada') + '</div>';
        html += '<div><i class="bi bi-cash"></i> ' + (oferta.salario || 'No especificado') + '</div>';
        html += '<small class="text-muted"><i class="bi bi-calendar"></i> Publicada: ' + oferta.fechaPublicacion + '</small>';
        html += '</div>';
        html += '<div class="col-md-4 text-end">';
        
        // Botones según tipo de usuario
        if (usuarioActual.tipo === 'empresa') {
            html += '<button class="btn btn-outline-primary btn-sm mb-2" onclick="verDetalleOferta(' + oferta.id + ')">Ver Detalle</button><br>';
            html += oferta.activa
                ? '<button class="btn btn-outline-danger btn-sm" onclick="desactivarOferta(' + oferta.id + ')">Desactivar</button>'
                : '<button class="btn btn-outline-success btn-sm" onclick="activarOferta(' + oferta.id + ')">Activar</button>';
        } else {
            html += '<button class="btn btn-primary" onclick="verDetalleOferta(' + oferta.id + ')">Ver Más</button>';
        }
        
        html += '</div></div></div></div>';
    }
    
    // Insertamos las ofertas en el HTML
    listaOfertas.innerHTML = html;
    listaOfertas.classList.remove('d-none');
}

/* =========================
   FILTROS
========================= */

// Carga las ubicaciones únicas para el filtro
function cargarUbicaciones(ofertas) {

    var filtroUbicacion = document.getElementById('filtroUbicacion');
    var ubicaciones = [];
    
    // Recolectamos ubicaciones sin repetir
    for (var i = 0; i < ofertas.length; i++) {
        var ubicacion = ofertas[i].ubicacion;
        if (ubicacion && ubicaciones.indexOf(ubicacion) === -1) {
            ubicaciones.push(ubicacion);
        }
    }
    
    // Construimos el select
    var html = '<option value="">Todas las ubicaciones</option>';
    for (var i = 0; i < ubicaciones.length; i++) {
        html += '<option value="' + ubicaciones[i] + '">' + ubicaciones[i] + '</option>';
    }
    
    filtroUbicacion.innerHTML = html;
}

/* =========================
   BUSCAR OFERTAS
========================= */

// Filtra ofertas por texto y ubicación
function buscarOfertas() {

    var textoBusqueda = document.getElementById('buscarOferta').value.toLowerCase();
    var ubicacionFiltro = document.getElementById('filtroUbicacion').value;
    var ofertasFiltradas = [];
    
    for (var i = 0; i < todasLasOfertas.length; i++) {
        var oferta = todasLasOfertas[i];
        
        var coincideTexto =
            textoBusqueda === '' ||
            oferta.titulo.toLowerCase().includes(textoBusqueda) ||
            oferta.nombreEmpresa.toLowerCase().includes(textoBusqueda);
        
        var coincideUbicacion =
            ubicacionFiltro === '' ||
            oferta.ubicacion === ubicacionFiltro;
        
        if (coincideTexto && coincideUbicacion) {
            ofertasFiltradas.push(oferta);
        }
    }
    
    mostrarOfertas(ofertasFiltradas);
}

/* =========================
   DETALLE DE OFERTA
========================= */

// Muestra el detalle de una oferta en un alert
function verDetalleOferta(ofertaId) {

    var oferta = null;

    // Buscamos la oferta por ID
    for (var i = 0; i < todasLasOfertas.length; i++) {
        if (todasLasOfertas[i].id === ofertaId) {
            oferta = todasLasOfertas[i];
            break;
        }
    }
    
    if (!oferta) return;

    // Construimos el mensaje
    var mensaje =
        'OFERTA DE TRABAJO\n\n' +
        'Título: ' + oferta.titulo + '\n' +
        'Empresa: ' + oferta.nombreEmpresa + '\n' +
        'Descripción: ' + oferta.descripcion + '\n' +
        'Requisitos: ' + (oferta.requisitos || 'No especificados') + '\n' +
        'Salario: ' + (oferta.salario || 'No especificado') + '\n' +
        'Ubicación: ' + (oferta.ubicacion || 'No especificada') + '\n' +
        'Fecha de publicación: ' + oferta.fechaPublicacion;

    alert(mensaje);
}

/* =========================
   ACTIVAR / DESACTIVAR
========================= */

// Desactiva una oferta
function desactivarOferta(ofertaId) {

    if (!confirm('¿Estás seguro de desactivar esta oferta?')) return;
    
    fetch(API_URL + '/ofertas/' + ofertaId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activa: false })
    })
    .then(() => {
        limpiarCache('ofertas');
        cargarOfertas();
    })
    .catch(error => console.log('Error al desactivar oferta:', error));
}

// Activa una oferta
function activarOferta(ofertaId) {

    fetch(API_URL + '/ofertas/' + ofertaId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activa: true })
    })
    .then(() => {
        limpiarCache('ofertas');
        cargarOfertas();
    })
    .catch(error => console.log('Error al activar oferta:', error));
}
