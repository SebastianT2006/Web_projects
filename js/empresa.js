// empresa.js - Lógica del dashboard de la empresa
// Este archivo controla lo que puede hacer una empresa:
// - Ver su perfil
// - Editar su información
// - Ver estadísticas
// - Crear ofertas de empleo

// URL base del servidor (json-server)
var API_URL = 'http://localhost:3000';

// Aquí guardaremos los datos de la empresa logueada
var empresaActual = null;

// Variable para manejar el modal de crear ofertas
var modalOferta = null;

// =======================================
// VERIFICAR SESIÓN AL CARGAR LA PÁGINA
// =======================================

// Cuando la página termina de cargar
window.addEventListener('load', function() {

    // Verificamos si hay sesión
    var sesion = verificarSesion();

    // Si no hay sesión o no es empresa
    if (!sesion || sesion.tipo !== 'empresa') {

        // Lo mandamos al login
        window.location.href = 'login.html';
        return;
    }

    // Inicializamos el modal de Bootstrap
    modalOferta = new bootstrap.Modal(
        document.getElementById('modalOferta')
    );

    // Cargamos los datos de la empresa
    cargarDatosEmpresa();

    // Cargamos las estadísticas
    cargarEstadisticas();
});

// =======================================
// CARGAR DATOS DE LA EMPRESA
// =======================================

function cargarDatosEmpresa() {

    // Obtenemos la sesión actual
    var sesion = verificarSesion();

    // Pedimos los datos de la empresa al servidor
    fetch(API_URL + '/usuarios/' + sesion.id)

        // Convertimos la respuesta a JSON
        .then(function(response) {
            return response.json();
        })

        // Ya con los datos
        .then(function(empresa) {

            // Guardamos la empresa en memoria
            empresaActual = empresa;

            // Mostramos los datos en el formulario
            mostrarDatosEnFormulario(empresa);
        })

        // Si ocurre un error
        .catch(function(error) {
            console.log('Error al cargar datos:', error);
        });
}

// =======================================
// MOSTRAR DATOS EN EL FORMULARIO
// =======================================

function mostrarDatosEnFormulario(empresa) {

    // Mostramos el nombre de la empresa en el dashboard
    document.getElementById('nombreEmpresa').textContent =
        empresa.nombreEmpresa || 'Empresa';

    // Mostramos el sector de la empresa
    document.getElementById('sectorEmpresa').textContent =
        empresa.sector || 'Sector no especificado';

    // Llenamos los inputs del formulario
    document.getElementById('nombreEmpresaInput').value =
        empresa.nombreEmpresa || '';

    document.getElementById('email').value = empresa.email || '';
    document.getElementById('sector').value = empresa.sector || '';
    document.getElementById('ubicacion').value = empresa.ubicacion || '';
    document.getElementById('descripcion').value = empresa.descripcion || '';
}

// =======================================
// ACTUALIZAR PERFIL DE LA EMPRESA
// =======================================

// Obtenemos el formulario
var formEmpresa = document.getElementById('formEmpresa');

// Detectamos el envío del formulario
formEmpresa.addEventListener('submit', function(e) {

    // Evitamos que la página se recargue
    e.preventDefault();

    // Datos actualizados desde el formulario
    var datosActualizar = {
        nombreEmpresa: document.getElementById('nombreEmpresaInput').value,
        sector: document.getElementById('sector').value,
        ubicacion: document.getElementById('ubicacion').value,
        descripcion: document.getElementById('descripcion').value
    };

    // Enviamos los cambios al servidor
    fetch(API_URL + '/usuarios/' + empresaActual.id, {
        method: 'PATCH', // Solo actualiza algunos campos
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

        // Guardamos los nuevos datos
        empresaActual = data;

        // Volvemos a mostrarlos
        mostrarDatosEnFormulario(data);

        // Mostramos alerta de éxito
        var alertaExito = document.getElementById('alertaExito');
        alertaExito.classList.remove('d-none');

        // Ocultamos la alerta después de 3 segundos
        setTimeout(function() {
            alertaExito.classList.add('d-none');
        }, 3000);

        // Limpiamos el caché de usuarios
        limpiarCache('usuarios');
    })

    .catch(function(error) {
        console.log('Error al actualizar perfil:', error);
    });
});

// =======================================
// CARGAR ESTADÍSTICAS DEL DASHBOARD
// =======================================

function cargarEstadisticas() {

    // Obtenemos la sesión
    var sesion = verificarSesion();

    // ==============================
    // ESTADÍSTICAS DE OFERTAS
    // ==============================

    fetch(API_URL + '/ofertas?empresaId=' + sesion.id)

        .then(function(response) {
            return response.json();
        })

        .then(function(ofertas) {

            var ofertasActivas = 0;

            // Contamos solo las ofertas activas
            for (var i = 0; i < ofertas.length; i++) {
                if (ofertas[i].activa) {
                    ofertasActivas = ofertasActivas + 1;
                }
            }

            // Mostramos el total
            document.getElementById('totalOfertas').textContent = ofertasActivas;
        })

        .catch(function(error) {
            console.log('Error al cargar ofertas:', error);
        });

    // ==============================
    // ESTADÍSTICAS DE MATCHES
    // ==============================

    fetch(API_URL + '/matches?empresaId=' + sesion.id)

        .then(function(response) {
            return response.json();
        })

        .then(function(matches) {

            var totalMatches = matches.length;
            var contratados = 0;

            // Contamos contratados
            for (var i = 0; i < matches.length; i++) {
                if (matches[i].estado === 'contratado') {
                    contratados = contratados + 1;
                }
            }

            // Mostramos estadísticas
            document.getElementById('totalMatches').textContent = totalMatches;
            document.getElementById('totalContratados').textContent = contratados;
        })

        .catch(function(error) {
            console.log('Error al cargar matches:', error);
        });

    // ==============================
    // ESTADÍSTICAS DE RESERVAS
    // ==============================

    fetch(API_URL + '/reservas?empresaId=' + sesion.id)

        .then(function(response) {
            return response.json();
        })

        .then(function(reservas) {

            // Mostramos el total de reservas
            document.getElementById('totalReservas').textContent = reservas.length;
        })

        .catch(function(error) {
            console.log('Error al cargar reservas:', error);
        });
}

// =======================================
// ABRIR MODAL DE NUEVA OFERTA
// =======================================

function abrirModalOferta() {

    // Limpiamos el formulario
    document.getElementById('formNuevaOferta').reset();

    // Mostramos el modal
    modalOferta.show();
}

// =======================================
// CREAR UNA NUEVA OFERTA
// =======================================

function crearOferta() {

    // Obtenemos los valores del formulario
    var titulo = document.getElementById('tituloOferta').value;
    var descripcion = document.getElementById('descripcionOferta').value;
    var requisitos = document.getElementById('requisitosOferta').value;
    var salario = document.getElementById('salarioOferta').value;
    var ubicacion = document.getElementById('ubicacionOferta').value;

    // Validación básica
    if (!titulo || !descripcion) {
        alert('Por favor completa los campos obligatorios');
        return;
    }

    // ==============================
    // CREAR FECHA DE PUBLICACIÓN
    // ==============================

    var fechaActual = new Date();

    var año = fechaActual.getFullYear();
    var mes = String(fechaActual.getMonth() + 1).padStart(2, '0');
    var dia = String(fechaActual.getDate()).padStart(2, '0');

    var fechaFormateada = año + '-' + mes + '-' + dia;

    // ==============================
    // OBJETO NUEVA OFERTA
    // ==============================

    var nuevaOferta = {
        empresaId: empresaActual.id,
        nombreEmpresa: empresaActual.nombreEmpresa,
        titulo: titulo,
        descripcion: descripcion,
        requisitos: requisitos,
        salario: salario,
        ubicacion: ubicacion,
        fechaPublicacion: fechaFormateada,
        activa: true
    };

    // Enviamos la oferta al servidor
    fetch(API_URL + '/ofertas', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(nuevaOferta)
    })

    .then(function(response) {
        return response.json();
    })

    // Si se crea correctamente
    .then(function(data) {

        // Cerramos el modal
        modalOferta.hide();

        // Recargamos estadísticas
        cargarEstadisticas();

        // Limpiamos caché de ofertas
        limpiarCache('ofertas');

        alert('Oferta creada exitosamente');
    })

    .catch(function(error) {
        console.log('Error al crear oferta:', error);
        alert('Error al crear la oferta');
    });
}
