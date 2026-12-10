document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. CONTROL DEL MODO DÍA / NOCHE (ESCRITORIO Y MÓVIL)
    // ==========================================================================
    const botonTema = document.getElementById('btn-tema-color');
    const botonTemaMovil = document.querySelector('.btn-cambio-color-movil');
    const textoModoMovil = document.querySelector('.texto-modo-movil');
    const imagenLogo = document.querySelector('.imagen-logo');

    const logoModoClaro = 'logo-gatete.png';       
    const logoModoOscuro = 'logo-gatete-noche.png'; 

    function actualizarTextosYIconos(esModoClaro) {
        if (esModoClaro) {
            if (imagenLogo) imagenLogo.src = logoModoClaro;
            if (textoModoMovil) textoModoMovil.textContent = 'Cambiar a Modo Noche';
        } else {
            if (imagenLogo) imagenLogo.src = logoModoOscuro;
            if (textoModoMovil) textoModoMovil.textContent = 'Cambiar a Modo Día';
        }
    }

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
    
    // --- Comportamiento en Ordenador (Hover > 950px) ---
    if (window.innerWidth > 950) {
        menuItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.classList.add('activo');
                if (overlay) overlay.classList.add('activo');
            });
            item.addEventListener('mouseleave', () => {
                item.classList.remove('activo');
                controlarOverlay();
            });
        });
    }

    // --- Comportamiento en Móvil/Tablet (Clic/Toque <= 950px) ---
    menuItems.forEach(item => {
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
    // 4. CAMBIO DE PESTAÑAS CON ADAPTACIÓN DE ALTURA DINÁMICA PREMIUM
    // ==========================================================================
    const pestanas = document.querySelectorAll('.pestana-btn');

    function activarPestana(pestana) {
        const categoriaSeleccionada = pestana.getAttribute('data-filtro');
        if (!categoriaSeleccionada) return;

        const contenedorPadre = pestana.closest('.mega-menu-interior');
        const menuDesplegable = pestana.closest('.mega-menu-desplegable');
        
        if (!contenedorPadre) return;
        
        const pestanasDelGrupo = contenedorPadre.querySelectorAll('.pestana-btn');
        const bloquesDelGrupo = contenedorPadre.querySelectorAll('.bloque-temas-categoria');

        // A. Iluminar la pestaña seleccionada y apagar el resto
        pestanasDelGrupo.forEach(p => p.classList.remove('activa'));
        pestana.classList.add('activa');

        // B. En PC, congelamos la altura actual antes de hacer la transición
        if (window.innerWidth > 950 && menuDesplegable) {
            menuDesplegable.style.height = `${menuDesplegable.offsetHeight}px`;
            menuDesplegable.style.transition = 'height 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        }

        // C. Conmutamos la visibilidad de los bloques de temas
        bloquesDelGrupo.forEach(bloque => {
            if (bloque.getAttribute('data-categoria') === categoriaSeleccionada) {
                bloque.classList.add('activo');
            } else {
                bloque.classList.remove('activo');
            }
        });

        // D. Calculamos el tamaño del nuevo bloque y estiramos la caja con suavidad
        if (window.innerWidth > 950 && menuDesplegable) {
            requestAnimationFrame(() => {
                menuDesplegable.style.height = 'auto';
                const alturaDestino = menuDesplegable.offsetHeight;
                
                // Volvemos temporalmente al tamaño anterior para que el navegador ejecute la transición
                menuDesplegable.style.height = `${menuDesplegable.offsetHeight}px`;
                
                requestAnimationFrame(() => {
                    menuDesplegable.style.height = `${alturaDestino}px`;
                });
            });

            // Limpiamos los estilos temporales al terminar la animación
            setTimeout(() => {
                menuDesplegable.style.height = '';
                menuDesplegable.style.transition = '';
            }, 500);
        }
    }

    // Vinculamos la función a los eventos de tus pestañas
    pestanas.forEach(pestana => {
        // En ordenador cambia al vuelo al pasar el cursor
        pestana.addEventListener('mouseenter', () => {
            if (window.innerWidth > 950) activarPestana(pestana);
        });

        // En pantallas táctiles responde instantáneamente al toque físico
        pestana.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            activarPestana(pestana);
        });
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
            
            // Si cerramos el menú hamburguesa, también apagamos el overlay
            if (!navbarEnlaces.classList.contains('menu-abierto')) {
                menuItems.forEach(item => item.classList.remove('activo'));
            }
            controlarOverlay();
        });
    }
});
