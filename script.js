// Este código se ejecuta cuando el DOM (HTML) está completamente cargado
$(document).ready(function() {
    try {
        // Aplicamos el efecto de Ripples al contenedor principal (.automattic)
        // Puedes cambiar $('body') por $('.automattic') si quieres que el efecto
        // se limite solo a ese div
        $(".automattic").ripples({
            resolution: 812, 
            perturbance: 0.07,
            interactive: true // Deshabilita el efecto de gota al hacer clic
        });
        
        // Si quieres que el efecto sea interactivo al hacer clic, puedes usar esto:
        // $(".container").ripples({ interactive: true });

    } catch (e) {
        // En lugar de usar .error (que no definiste), usa la consola para debugging
        console.error("Error al inicializar Ripples. Verifica que jQuery y Ripples.js estén cargados correctamente.", e);
    }

    // Intervalo para crear gotas automáticas
    setInterval(function() {
        var $el = $(".automattic"); // El elemento donde se aplicará la gota
        var x = Math.random() * $el.outerWidth();
        var y = Math.random() * $el.outerHeight();
        var dropRadius = 30;
        var strength = 0.04 + Math.random() * 0.04;

        $el.ripples("drop", x, y, dropRadius, strength);
    }, 4000); // Crea una gota cada 4 segundos
});