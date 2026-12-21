/* ==========================================================================
   SÚPER MOTOR DE RENDERIZADO AUTOMÁTICO
   ========================================================================== */
(function() {
    function inicializarSuperMotor() {
        // 1. Diccionario de mapeo: 'variable_en_memoria': 'id_del_contenedor_html'
        var mapasDeInyeccion = {
            'listadoTemasComun': 'bloque-comun',
            'listadoTemasTce': 'bloque-tce',
            'listadoTemasCelador': 'bloque-celador',
            'listadoRecursosLegislacion': 'bloque-legislacion',
            'listadoRecursosEspecificos': 'bloque-especificos',
            'listadoRecursosDatos': 'bloque-datos',
            'listadoRecursosGlosario': 'bloque-glosario',
            'listadoTestComun': 'bloque-testcomun',
            'listadoTestTce': 'bloque-testtce',
            'listadoTestCelador': 'bloque-testcelador',
            'listadoTestEnlaces': 'bloque-testenlaces'
        };

        var totalMotoresCargados = 0;

        // 2. Recorremos el diccionario e inyectamos de forma automática
        for (var variableGlobal in mapasDeInyeccion) {
            if (mapasDeInyeccion.hasOwnProperty(variableGlobal)) {
                
                var idContenedor = mapasDeInyeccion[variableGlobal];
                var datosEnMemoria = window[variableGlobal];
                var contenedorHtml = document.getElementById(idContenedor);

                // Si existen tanto los datos en memoria como la caja física en el HTML, operamos
                if (datosEnMemoria && contenedorHtml) {
                    
                    var htmlGenerado = datosEnMemoria.map(function(item) {
                        var hrefDestino = item.url ? item.url : '#';
                        var atributosExtra = item.url ? ' target="_blank" rel="noopener noreferrer"' : '';
                        var idLimpio = item.id ? item.id.replace(/\s+/g, '-').toLowerCase() : 'item';
                        var claveExtra = item.clave ? ' data-clave="' + item.clave + '"' : '';

                        return [
                            '<a href="', hrefDestino, '" class="item-enlace-tema" data-tema-id="', idLimpio, '"', claveExtra, atributosExtra, '>',
                                '<span class="etiqueta-numero-tema">', item.id, '</span>',
                                '<span class="titulo-tema">', item.titulo, '</span>',
                                '<span class="descripcion-tema">', item.descripcion, '</span>',
                            '</a>'
                        ].join('');
                    }).join('');

                    contenedorHtml.innerHTML = htmlGenerado;
                    totalMotoresCargados++;
                }
            }
        }

        // 3. Si se ha renderizado algo, avisamos a la burbuja elástica para que mida alturas
        if (totalMotoresCargados > 0) {
            document.dispatchEvent(new CustomEvent("motorTemasListo"));
        }
    }

    // Escuchamos la carga del DOM para arrancar la maquinaria
    document.addEventListener("DOMContentLoaded", inicializarSuperMotor);
})();
