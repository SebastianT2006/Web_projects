// cache.js - Sistema de caché simple usando localStorage
// Este archivo sirve para guardar datos temporalmente
// y no pedirlos siempre al servidor

// =======================================
// CONFIGURACIÓN DEL CACHÉ
// =======================================

// Tiempo de expiración del caché en milisegundos
// 5 minutos = 5 * 60 segundos * 1000 milisegundos
var CACHE_EXPIRATION = 5 * 60 * 1000;

// =======================================
// GUARDAR DATOS EN CACHÉ
// =======================================

function guardarEnCache(clave, datos) {

    // Creamos un objeto que guarda:
    // - los datos reales
    // - el momento exacto en que se guardaron
    var item = {
        datos: datos,
        timestamp: new Date().getTime() // tiempo actual en ms
    };

    try {
        // Guardamos el objeto en localStorage
        // Convertimos a texto con JSON.stringify
        localStorage.setItem('cache_' + clave, JSON.stringify(item));

        // Si todo sale bien, retornamos true
        return true;

    } catch (error) {
        // Si ocurre un error (ej: localStorage lleno)
        console.log('Error al guardar en caché:', error);
        return false;
    }
}

// =======================================
// OBTENER DATOS DEL CACHÉ
// =======================================

function obtenerDeCache(clave) {

    try {
        // Intentamos obtener el dato guardado
        var itemString = localStorage.getItem('cache_' + clave);

        // Si no existe, no hay caché
        if (!itemString) {
            return null;
        }

        // Convertimos el texto a objeto
        var item = JSON.parse(itemString);

        // Obtenemos el tiempo actual
        var ahora = new Date().getTime();

        // ===============================
        // VERIFICAR EXPIRACIÓN
        // ===============================

        // Si el tiempo actual menos el guardado
        // es mayor al tiempo permitido
        if (ahora - item.timestamp > CACHE_EXPIRATION) {

            // Eliminamos el caché vencido
            localStorage.removeItem('cache_' + clave);
            return null;
        }

        // Si aún es válido, devolvemos los datos
        return item.datos;

    } catch (error) {
        // Si ocurre cualquier error
        console.log('Error al obtener de caché:', error);
        return null;
    }
}

// =======================================
// LIMPIAR UN CACHÉ ESPECÍFICO
// =======================================

function limpiarCache(clave) {

    try {
        // Eliminamos un caché específico
        localStorage.removeItem('cache_' + clave);
        return true;

    } catch (error) {
        console.log('Error al limpiar caché:', error);
        return false;
    }
}

// =======================================
// LIMPIAR TODO EL CACHÉ
// =======================================

function limpiarTodoElCache() {

    // Lista de claves que usamos en el proyecto
    var claves = ['usuarios', 'ofertas', 'matches', 'reservas'];

    // Recorremos todas las claves
    for (var i = 0; i < claves.length; i++) {

        // Limpiamos cada una
        limpiarCache(claves[i]);
    }
}

// =======================================
// OBTENER DATOS USANDO CACHÉ
// =======================================

function obtenerConCache(url, cacheClave) {

    // Primero intentamos obtener los datos del caché
    var datosCache = obtenerDeCache(cacheClave);

    // Si los datos existen en caché
    if (datosCache !== null) {
        console.log('Datos obtenidos de caché:', cacheClave);

        // Retornamos una promesa con los datos
        return Promise.resolve(datosCache);
    }

    // ===================================
    // SI NO HAY CACHÉ, HACEMOS FETCH
    // ===================================

    return fetch(url)

        // Convertimos la respuesta a JSON
        .then(function(response) {
            return response.json();
        })

        // Guardamos los datos en caché
        .then(function(datos) {
            guardarEnCache(cacheClave, datos);
            return datos;
        })

        // Si ocurre un error, lo mostramos
        .catch(function(error) {
            console.log('Error al obtener datos:', error);
            throw error;
        });
}
