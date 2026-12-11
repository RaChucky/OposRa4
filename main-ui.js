document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. CONTROL DEL MODO DÍA / NOCHE (ESCRITORIO Y MÓVIL)
    // ==========================================================================
    const botonTema = document.getElementById('btn-tema-color');
    const botonTemaMovil = document.querySelector('.btn-cambio-color-movil');

    // NOTA: Si en el futuro añades .imagen-logo o .texto-modo-movil al HTML, 
    // la función los detectará automáticamente sin lanzar errores.
    function actualizarTextosYIconos(esModoClaro) {
        const imagenLogo = document.querySelector('.imagen-logo');
        const textoModoMovil = document.querySelector('.texto-modo-movil');
        const logoModoClaro = 'logo-gatete.png';       
        const logoModoOscuro = 'logo-gatete-noche.png'; 

        if (esModoClaro) {
            if (imagenLogo) imagenLogo.src = logoModoClaro;
            if (textoModoMovil) textoModoMovil.textContent = 'Cambiar a Modo Noche';
        } else {
            if (imagenLogo) imagenLogo.src = logoModoOscuro;
            if (textoModoMovil) textoModoMovil.textContent = 'Cambiar a Modo Día';
        }
    }

    // Inicialización del tema guardado
    const temaGuardado = localStorage.getItem('modoColor');
    if (temaGuardado === 'oscuro') {
        document.body.classList.remove('modo-claro');
        actualizarTextosYIconos(false);
    } else {
        document.body.classList.add('modo-claro');
        actualizarTextosYIconos(true);
    }

    function conmutarTema() {
        document.body.classList.toggle('modo-claro');
        const esModoClaro = document.body.classList.contains('modo-claro');
        localStorage.setItem('modoColor', esModoClaro ? 'claro' : 'oscuro');
        actualizarTextosYIconos(esModoClaro);
    }

    if (botonTema) botonTema.addEventListener('click', conmutarTema);
    if (botonTemaMovil) botonTemaMovil.addEventListener('click', conmutarTema);


    // ==========================================================================
    // 2. CAPA DE ATENUACIÓN DE FONDO (OVERLAY)
    // ==========================================================================
    const overlay = document.getElementById('overlay-pantalla');
    const menuItems = document.querySelectorAll('.menu-item');
    const btnHamburguesa = document.querySelector('.btn-hamburguesa');
    const navbarEnlaces = document.querySelector('.navbar-enlaces');

    function controlarOverlay() {
        const algunMenuActivo = Array.from(menuItems).some(item => item.classList.contains('activo'));
        if (algunMenuActivo && overlay) {
            overlay.classList.add('activo');
        } else if (overlay) {
            overlay.classList.remove('activo');
        }
    }


    // ==========================================================================
    // 3. MECÁNICA DE NAVEGACIÓN PARA LOS MENÚS PRINCIPALES
    // ==========================================================================
    
    // Evaluamos dinámicamente en el evento para evitar fallos si se cambia el tamaño de pantalla
    menuItems.forEach(item => {
        // --- Comportamiento en Ordenador (Hover) ---
        item.addEventListener('mouseenter', () => {
            if (window.innerWidth > 950) {
                item.classList.add('activo');
                if (overlay) overlay.classList.add('activo');
            }
        });
        
        item.addEventListener('mouseleave', () => {
            if (window.innerWidth > 950) {
                item.classList.remove('activo');
                controlarOverlay();
            }
        });

        // --- Comportamiento en Móvil/Tablet (Clic/Toque) ---
        const botonMenu = item.querySelector('.menu-btn');
        if (botonMenu) {
            botonMenu.addEventListener('click', (e) => {
                if (window.innerWidth <= 950) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    const estaActivo = item.classList.contains('activo');
                    
                    // Cerramos los demás paneles móviles abiertos
                    menuItems.forEach(m => m.classList.remove('activo'));
                    
                    if (!estaActivo) {
                        item.classList.add('activo');
                    }
                    controlarOverlay();
                }
            });
        }
    });

    // ==========================================================================
    // 4. CAMBIO DE PESTAÑAS (COMPORTAMIENTO INTELIGENTE CON BURBUJA DESLIZANTE)
    // ==========================================================================
    const pestanas = document.querySelectorAll('.pestana-btn'); // ◄ DEFENSIVO: Declaración crítica añadida para evitar bloqueos

    function activarPestana(pestana) {
        const categoriaSeleccionada = pestana.getAttribute('data-filtro');
        if (!categoriaSeleccionada) return;

        const contenedorPadre = pestana.closest('.mega-menu-interior');
        if (!contenedorPadre) return;

        // Control del deslizamiento de la burbuja mediante Geometría de Pantalla (PC)
        if (window.innerWidth > 950) {
            const listaPestanas = pestana.closest('.mega-menu-pestanas');
            const burbuja = listaPestanas ? listaPestanas.querySelector('.burbuja-deslizable') : null;
            
            if (burbuja && listaPestanas) {
                // Obtener las cajas elásticas reales en el espacio de la pantalla
                const coordContenedor = listaPestanas.getBoundingClientRect();
                const coordBoton = pestana.getBoundingClientRect();

                // Calculamos la distancia exacta restando el techo del botón menos el del padre
                const posicionTopExacta = coordBoton.top - coordContenedor.top;
                const altoBotonExacto = coordBoton.height;

                // Aplicamos las propiedades físicas reales de forma directa
                burbuja.style.transform = `translateY(${posicionTopExacta}px)`;
                burbuja.style.height = `${altoBotonExacto}px`;
                burbuja.style.opacity = "1";
            }
        }
        
        const pestanasDelGrupo = contenedorPadre.querySelectorAll('.pestana-btn');
        const bloquesDelGrupo = contenedorPadre.querySelectorAll('.bloque-temas-categoria');

        // A. Iluminar la pestaña seleccionada y apagar el resto
        pestanasDelGrupo.forEach(p => p.classList.remove('activa'));
        pestana.classList.add('activa');

        // B. Conmutamos la visibilidad de los bloques de forma directa
        bloquesDelGrupo.forEach(bloque => {
            if (bloque.getAttribute('data-categoria') === categoriaSeleccionada) {
                bloque.classList.add('activo');
            } else {
                bloque.classList.remove('activo');
            }
        });
    }

    // Vinculamos los eventos a tus pestañas 
    pestanas.forEach(pestana => {
        pestana.addEventListener('mouseenter', () => {
            if (window.innerWidth > 950) activarPestana(pestana);
        });

        pestana.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            activarPestana(pestana);
        });
    });

    // ARRANQUE AUTOMÁTICO: Coloca la burbuja en su sitio nada más cargar la web
    const pestanasActivasAlCargar = document.querySelectorAll('.pestana-btn.activa');
    pestanasActivasAlCargar.forEach(pestana => {
        activarPestana(pestana);
    });


    // ==========================================================================
    // 5. CIERRES DE SEGURIDAD Y MENÚ HAMBURGUESA DESDE LA DERECHA
    // ==========================================================================
    
    // Cierre intuitivo al hacer clic en el fondo oscuro (Overlay)
    if (overlay) {
        overlay.addEventListener('click', () => {
            menuItems.forEach(item => item.classList.remove('activo'));
            if (btnHamburguesa) btnHamburguesa.classList.remove('activo');
            if (navbarEnlaces) navbarEnlaces.classList.remove('menu-abierto');
            overlay.classList.remove('activo');
        });
    }

    // Control de apertura de la hamburguesa móvil
    if (btnHamburguesa && navbarEnlaces) {
        btnHamburguesa.addEventListener('click', (e) => {
            e.stopPropagation();
            btnHamburguesa.classList.toggle('activo');
            navbarEnlaces.classList.toggle('menu-abierto');
            
            // Si cerramos el menú hamburguesa, también apagamos las secciones activas
            if (!navbarEnlaces.classList.contains('menu-abierto')) {
                menuItems.forEach(item => item.classList.remove('activo'));
            }
            controlarOverlay();
        });
    }
});
