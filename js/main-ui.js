document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. CONTROL DEL MODO DÍA / NOCHE (ESCRITORIO Y MÓVIL)
    // ==========================================================================
    const botonTema = document.getElementById('btn-tema-color');
    const botonTemaMovil = document.querySelector('.btn-cambio-color-movil');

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

    // Volver al inicio al pulsar el logo principal
    const logoPrincipal = document.querySelector('.navbar-logo, .logo-enlace');
    if (logoPrincipal) {
        logoPrincipal.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.reload();
        });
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
    menuItems.forEach(item => {
        // --- Comportamiento en Ordenador (Hover) ---
        item.addEventListener('mouseenter', () => {
            if (window.innerWidth > 950) {
                item.classList.add('activo');
                if (overlay) overlay.classList.add('activo');
                
                // Recalculamos la burbuja activa de este menú al entrar por si acaso
                const pestanaActiva = item.querySelector('.pestana-btn.activa');
                if (pestanaActiva) activarPestana(pestanaActiva);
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
    const pestanas = document.querySelectorAll('.pestana-btn');

    function activarPestana(pestana) {
        const categoriaSeleccionada = pestana.getAttribute('data-filtro');
        if (!categoriaSeleccionada) return;

        const contenedorPadre = pestana.closest('.mega-menu-interior');
        if (!contenedorPadre) return;

        // Control de la burbuja en PC
        if (window.innerWidth > 950) {
            const listaPestanas = pestana.closest('.mega-menu-pestanas');
            const burbuja = listaPestanas ? listaPestanas.querySelector('.burbuja-deslizable') : null;
            
            if (burbuja && listaPestanas) {
                const coordContenedor = listaPestanas.getBoundingClientRect();
                const coordBoton = pestana.getBoundingClientRect();

                // Si la página se está renderizando y las coordenadas dan 0, evitamos el parpadeo
                if (coordBoton.height > 0) {
                    const posicionTopExacta = coordBoton.top - coordContenedor.top;
                    const altoBotonExacto = coordBoton.height;

                    burbuja.style.transform = `translateY(${posicionTopExacta}px)`;
                    burbuja.style.height = `${altoBotonExacto}px`;
                    burbuja.style.opacity = "1";
                }
            }
        }
        
        const pestanasDelGrupo = contenedorPadre.querySelectorAll('.pestana-btn');
        const bloquesDelGrupo = contenedorPadre.querySelectorAll('.bloque-temas-categoria');

        // A. Iluminar la pestaña seleccionada
        pestanasDelGrupo.forEach(p => p.classList.remove('activa'));
        pestana.classList.add('activa');

        // B. Conmutación híbrida (Soporta id para motores dinámicos y data-categoria para bloques estáticos)
        bloquesDelGrupo.forEach(bloque => {
            const idBloque = bloque.getAttribute('id');
            const catBloque = bloque.getAttribute('data-categoria');
            
            if (idBloque === `bloque-${categoriaSeleccionada}` || catBloque === categoriaSeleccionada) {
                bloque.classList.add('activo');
                // Forzamos visualización grid en PC y bloque en móvil
                bloque.style.display = window.innerWidth > 950 ? 'grid' : 'block';
            } else {
                bloque.classList.remove('activo');
                bloque.style.display = 'none';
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

    // ARRANQUE AUTOMÁTICO DE SEGURIDAD (Para elementos estáticos iniciales)
    document.querySelectorAll('.pestana-btn.activa').forEach(pestana => {
        activarPestana(pestana);
    });

    // ==========================================================================
    // ◄ NUEVA ESCUCHA REACTIVA: EL EMBRAGUE ENTRE EL MOTOR Y LA BURBUJA
    // ==========================================================================
    document.addEventListener("motorTemasListo", () => {
        // En cuanto el motor avisa de que el HTML dinámico ya existe,
        // localizamos la pestaña activa de Temarios y disparamos su física.
        const pestanaTemariosActiva = document.querySelector('.menu-item:first-child .pestana-btn.activa');
        if (pestanaTemariosActiva) {
            // Un pequeño delay de 50ms garantiza que el navegador haya terminado el pintado físico
            setTimeout(() => {
                activarPestana(pestanaTemariosActiva);
            }, 50);
        }
    });


    // ==========================================================================
    // 5. CIERRES DE SEGURIDAD Y MENÚ HAMBURGUESA DESDE LA DERECHA
    // ==========================================================================
    if (overlay) {
        overlay.addEventListener('click', () => {
            menuItems.forEach(item => item.classList.remove('activo'));
            if (btnHamburguesa) btnHamburguesa.classList.remove('activo');
            if (navbarEnlaces) navbarEnlaces.classList.remove('menu-abierto');
            overlay.classList.remove('activo');
        });
    }

    if (btnHamburguesa && navbarEnlaces) {
        btnHamburguesa.addEventListener('click', (e) => {
            e.stopPropagation();
            btnHamburguesa.classList.toggle('activo');
            navbarEnlaces.classList.toggle('menu-abierto');
            
            if (!navbarEnlaces.classList.contains('menu-abierto')) {
                menuItems.forEach(item => item.classList.remove('activo'));
            }
            controlarOverlay();
        });
    }
});
