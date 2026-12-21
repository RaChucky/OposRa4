/* ==========================================================================
   MOTOR DE RENDERIZADO DE GLOSARIOS INTERACTIVOS
   ========================================================================== */
(function() {
    // Función auxiliar para quitar tildes en búsquedas y detección de iniciales
    function normalizarTexto(texto) {
        return texto
            .toString()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    // Función principal expuesta globalmente para cargar cualquier glosario
    window.cargarGlosario = function(datosArray, tituloGlosario, subtituloGlosario, claveActiva = "") {
        const areaContenido = document.getElementById('content-area');
        if (!areaContenido) return;

        // Generamos las pestañas de navegación rápida + botones de Inicio e Imprimir a la derecha
        const listaSecciones = window.listadoRecursosGlosario || [];
        const htmlPestanas = `
            <div class="glosario-barra-superior">
                ${listaSecciones.length > 0 ? `
                    <nav class="glosario-pestanas" aria-label="Secciones del glosario">
                        ${listaSecciones.map(sec => `
                            <button type="button" 
                                    class="glosario-pestana-btn ${sec.clave === claveActiva ? 'activa' : ''}" 
                                    data-clave="${sec.clave}" 
                                    data-titulo="${sec.titulo}" 
                                    data-desc="${sec.descripcion}">
                                ${sec.titulo}
                            </button>
                        `).join('')}
                    </nav>
                ` : '<div></div>'}

                <div class="glosario-acciones-derecha">
                    <button type="button" id="btn-glosario-inicio" class="glosario-accion-btn" title="Volver a la portada">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                            <polyline points="9 22 9 12 15 12 15 22"></polyline>
                        </svg>
                        Inicio
                    </button>

                    <button type="button" id="btn-glosario-imprimir" class="glosario-accion-btn" title="Imprimir glosario">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="6 9 6 2 18 2 18 9"></polyline>
                            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                            <rect width="12" height="8" x="6" y="14"></rect>
                        </svg>
                        Imprimir
                    </button>
                </div>
            </div>
        `;

        // Cabecera y pestañas comunes (se muestran incluso si un glosario aún está vacío)
        const htmlCabecera = `
            <div class="glosario-cabecera cabecera-editorial">
                <span class="pildora">Glosario</span>
                <h1>${tituloGlosario || 'Glosario de Términos'}</h1>
                <p>${subtituloGlosario || 'Consulta definiciones clave y conceptos técnicos de estudio.'}</p>
            </div>
            ${htmlPestanas}
        `;

        // Función interna para activar el clic en las pestañas superiores y botones de acción
        function conectarPestanas() {
            areaContenido.querySelectorAll('.glosario-pestana-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const clave = btn.getAttribute('data-clave');
                    const tit = btn.getAttribute('data-titulo');
                    const desc = btn.getAttribute('data-desc');
                    window.cargarGlosario(window[clave], `Glosario: ${tit}`, desc, clave);
                });
            });

            const btnInicio = document.getElementById('btn-glosario-inicio');
            if (btnInicio) {
                btnInicio.addEventListener('click', () => {
                    window.location.reload();
                });
            }

            const btnImprimir = document.getElementById('btn-glosario-imprimir');
            if (btnImprimir) {
                btnImprimir.addEventListener('click', () => {
                    // Pendiente de implementar la vista de impresión personalizada
                    console.log('Imprimir glosario activo:', claveActiva);
                });
            }
        }

        // Si el glosario aún no tiene datos, mostramos cabecera + pestañas + aviso
        if (!Array.isArray(datosArray) || datosArray.length === 0) {
            areaContenido.innerHTML = `
                <section class="glosario-contenedor">
                    ${htmlCabecera}
                    <div class="glosario-vacio">No hay términos disponibles en este glosario todavía.</div>
                </section>
            `;
            conectarPestanas();
            return;
        }

        // 1. Ordenamos alfabéticamente en español sin mutar el array original
        const terminosOrdenados = [...datosArray].sort((a, b) => 
            a.termino.localeCompare(b.termino, 'es', { sensitivity: 'base' })
        );

        // 2. Detectamos qué letras iniciales existen realmente en este glosario
        const letrasDisponibles = new Set(
            terminosOrdenados.map(item => normalizarTexto(item.termino).charAt(0).toUpperCase())
        );

        const abecedario = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
        let filtroLetraActual = "TODAS";
        let textoBusquedaActual = "";

        // 3. Construimos el esqueleto de la interfaz dentro de #content-area
        areaContenido.innerHTML = `
            <section class="glosario-contenedor">
                ${htmlCabecera}

                <div class="glosario-controles">
                    <div class="glosario-buscador-box">
                        <svg class="glosario-icono-lupa" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <path d="m21 21-4.3-4.3"></path>
                        </svg>
                        <input type="text" id="input-busqueda-glosario" class="glosario-input-busqueda" placeholder="Buscar término o palabra en la definición..." autocomplete="off">
                        <span id="contador-glosario" class="glosario-contador">${terminosOrdenados.length} términos</span>
                    </div>

                    <div class="glosario-abecedario" id="barra-letras-glosario">
                        <button class="btn-letra-glosario activa" data-letra="TODAS">Todas</button>
                        ${abecedario.map(letra => `
                            <button class="btn-letra-glosario" data-letra="${letra}" ${!letrasDisponibles.has(letra) ? 'disabled' : ''}>
                                ${letra}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div id="rejilla-terminos-glosario" class="glosario-lista"></div>
            </section>
        `;

        conectarPestanas();

        const rejilla = document.getElementById('rejilla-terminos-glosario');
        const inputBusqueda = document.getElementById('input-busqueda-glosario');
        const contador = document.getElementById('contador-glosario');
        const botonesLetra = document.querySelectorAll('.btn-letra-glosario');

        // 4. Función de pintado dinámico agrupado tipo diccionario
        function renderizarTarjetas() {
            const queryNorm = normalizarTexto(textoBusquedaActual);

            const filtrados = terminosOrdenados.filter(item => {
                const inicialItem = normalizarTexto(item.termino).charAt(0).toUpperCase();
                const cumpleLetra = (filtroLetraActual === "TODAS") || (inicialItem === filtroLetraActual);
                
                if (!cumpleLetra) return false;
                if (!queryNorm) return true;

                const enTermino = normalizarTexto(item.termino).includes(queryNorm);
                const enDefinicion = normalizarTexto(item.definicion).includes(queryNorm);
                return enTermino || enDefinicion;
            });

            contador.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'término' : 'términos'}`;

            if (filtrados.length === 0) {
                rejilla.innerHTML = `<div class="glosario-vacio">No se encontraron términos que coincidan con tu búsqueda.</div>`;
                return;
            }

            // Agrupamos los términos filtrados por su letra inicial (respetando la Ñ)
            const gruposPorLetra = {};
            filtrados.forEach(item => {
                const primeraLetra = item.termino.trim().charAt(0).toUpperCase();
                const letraGrupo = primeraLetra === 'Ñ' ? 'Ñ' : normalizarTexto(primeraLetra).toUpperCase();
                
                if (!gruposPorLetra[letraGrupo]) {
                    gruposPorLetra[letraGrupo] = [];
                }
                gruposPorLetra[letraGrupo].push(item);
            });

            // Generamos el HTML de cada sección de letra con sus tarjetas dentro
            rejilla.innerHTML = Object.keys(gruposPorLetra).map(letra => {
                const itemsDeLetra = gruposPorLetra[letra];

                const tarjetasHtml = itemsDeLetra.map(item => {
                    const tieneImagen = item.imagen && item.imagen.trim() !== "";
                    return `
                        <article class="glosario-tarjeta">
                            <div>
                                <h2 class="glosario-termino-titulo">${item.termino}</h2>
                                <p class="glosario-definicion">${item.definicion}</p>
                            </div>
                            ${tieneImagen ? `
                                <div class="glosario-imagen-wrapper">
                                    <img src="${item.imagen}" alt="Ilustración de ${item.termino}" class="glosario-imagen" loading="lazy">
                                </div>
                            ` : ''}
                        </article>
                    `;
                }).join('');

                return `
                    <div class="glosario-grupo-letra">
                        <div class="glosario-cabecera-letra">
                            <h2 class="glosario-letra-titulo">${letra}</h2>
                            <span class="glosario-letra-contador">${itemsDeLetra.length}</span>
                        </div>
                        <div class="glosario-grid-grupo">
                            ${tarjetasHtml}
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 5. Eventos de interacción
        inputBusqueda.addEventListener('input', (e) => {
            textoBusquedaActual = e.target.value;
            renderizarTarjetas();
        });

        botonesLetra.forEach(btn => {
            btn.addEventListener('click', () => {
                botonesLetra.forEach(b => b.classList.remove('activa'));
                btn.classList.add('activa');
                filtroLetraActual = btn.getAttribute('data-letra');
                renderizarTarjetas();
            });
        });

        // Pintado inicial
        renderizarTarjetas();
    };

    // ==========================================================================
    // ESCUCHA DE CLICS EN EL MENÚ DESPLEGABLE (CONEXIÓN CON NAVBAR)
    // ==========================================================================
    document.addEventListener('DOMContentLoaded', () => {
        const contenedorMenuGlosario = document.getElementById('bloque-glosario');
        if (!contenedorMenuGlosario) return;

        contenedorMenuGlosario.addEventListener('click', (e) => {
            const enlace = e.target.closest('.item-enlace-tema');
            if (!enlace) return;

            e.preventDefault();

            const nombreVariableDatos = enlace.getAttribute('data-clave');
            const tituloSeleccionado = enlace.querySelector('.titulo-tema')?.textContent || 'Glosario';
            const descSeleccionada = enlace.querySelector('.descripcion-tema')?.textContent || '';

            // Cerramos los menús desplegables (incluyendo el hover en PC), móvil y overlay
            const menuPadre = enlace.closest('.menu-item');
            if (menuPadre) {
                menuPadre.classList.add('cerrar-forzado');
                setTimeout(() => menuPadre.classList.remove('cerrar-forzado'), 350);
            }

            document.querySelectorAll('.menu-item.activo').forEach(m => m.classList.remove('activo'));
            document.querySelector('.btn-hamburguesa')?.classList.remove('activo');
            document.querySelector('.navbar-enlaces')?.classList.remove('menu-abierto');
            document.getElementById('overlay-pantalla')?.classList.remove('activo');

            // Subimos el scroll suavemente al inicio de la página
            window.scrollTo({ top: 0, behavior: 'smooth' });

            // Buscamos la base de datos en memoria y la renderizamos pasando también su clave
            const datosGlosario = window[nombreVariableDatos];
            window.cargarGlosario(datosGlosario, `Glosario: ${tituloSeleccionado}`, descSeleccionada, nombreVariableDatos);
        });
    });
})();
