/* =============================================================
   app.js — Logica principal del Dashboard E-commerce Dashify

   Modulos:
   1. Inicializacion de iconos Lucide
   2. Dark mode toggle con persistencia en localStorage
   3. Sidebar colapsable (desktop + mobile)
   4. Navegacion activa segun la pagina actual
   5. Animacion de contadores numericos (easeOutExpo)
   6. Animacion de barras de progreso
   7. Custom Select — Dropdown mejorado que reemplaza selects nativos
   8. Graficos Chart.js para el dashboard de e-commerce
   ============================================================= */

// ---------------------------------------------------------------
// 1. INICIALIZAR ICONOS (Lucide)
//    Convierte todos los <i data-lucide="..."> en SVGs
// ---------------------------------------------------------------
lucide.createIcons();

// ---------------------------------------------------------------
// 2. DARK MODE TOGGLE
//    Alterna entre tema claro y oscuro.
//    Guarda la preferencia del usuario en localStorage.
//    Detecta la preferencia del sistema operativo.
// ---------------------------------------------------------------
const themeToggle = document.getElementById('themeToggle');

/**
 * Aplica el tema seleccionado al documento
 * @param {string} theme - 'dark' o 'light'
 */
function setTheme(theme) {
  // Aplicar atributo data-theme al html
  document.documentElement.setAttribute('data-theme', theme);
  // Guardar preferencia en localStorage
  localStorage.setItem('dashify-theme', theme);
  // Actualizar icono del boton (luna/sol)
  if (themeToggle) {
    const icon = themeToggle.querySelector('i');
    if (icon) {
      icon.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
      lucide.createIcons();
    }
  }
}

// Inicializar tema al cargar la pagina
(function initTheme() {
  const saved = localStorage.getItem('dashify-theme');
  if (saved) {
    // Usar tema guardado
    setTheme(saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    // Detectar preferencia del sistema
    setTheme('dark');
  }
})();

// Escuchar click en el boton de cambio de tema
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

// ---------------------------------------------------------------
// 3. SIDEBAR COLAPSABLE
//    Desktop: se colapsa reduciendo su ancho
//    Mobile: se desliza desde la izquierda con overlay
//    Se puede cerrar con tecla ESC
// ---------------------------------------------------------------
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('main');
const overlay = document.getElementById('overlay');

/** Detectar si estamos en pantalla movil (768px o menos) */
function isMobile() {
  return window.innerWidth <= 768;
}

/** Colapsar/expandir sidebar en desktop */
function toggleSidebarDesktop() {
  sidebar.classList.toggle('sidebar--collapsed');
  mainContent.classList.toggle('main--expanded');
}

/** Abrir sidebar en mobile con overlay */
function openSidebarMobile() {
  sidebar.classList.add('sidebar--mobile-open');
  overlay.classList.add('overlay--visible');
}

/** Cerrar sidebar en mobile */
function closeSidebarMobile() {
  sidebar.classList.remove('sidebar--mobile-open');
  overlay.classList.remove('overlay--visible');
}

// Click en boton hamburguesa
menuBtn.addEventListener('click', () => {
  if (isMobile()) {
    // En mobile: abrir o cerrar segun estado actual
    const isOpen = sidebar.classList.contains('sidebar--mobile-open');
    isOpen ? closeSidebarMobile() : openSidebarMobile();
  } else {
    // En desktop: colapsar o expandir
    toggleSidebarDesktop();
  }
});

// Cerrar sidebar al hacer click en el overlay
overlay.addEventListener('click', closeSidebarMobile);

// Cerrar sidebar con tecla ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSidebarMobile();
});

// Ajustar sidebar al redimensionar la ventana
window.addEventListener('resize', () => {
  if (isMobile()) {
    // Quitar estado colapsado en mobile
    sidebar.classList.remove('sidebar--collapsed');
    mainContent.classList.remove('main--expanded');
  } else {
    // Cerrar overlay en desktop
    closeSidebarMobile();
  }
});

// ---------------------------------------------------------------
// 3b. TOOLTIPS DEL SIDEBAR COLAPSADO
//     Usa position:fixed para que los tooltips se muestren
//     correctamente aunque el sidebar tenga overflow-y:auto.
// ---------------------------------------------------------------
(function initSidebarTooltips() {
  const tooltip = document.createElement('div');
  tooltip.className = 'sidebar-tooltip';
  document.body.appendChild(tooltip);

  sidebar.addEventListener('mouseenter', function(e) {
    const link = e.target.closest('.sidebar__link');
    if (!link || !sidebar.classList.contains('sidebar--collapsed')) return;
    const text = link.getAttribute('data-tooltip');
    if (!text) return;
    const rect = link.getBoundingClientRect();
    tooltip.textContent = text;
    tooltip.style.left = (rect.right + 12) + 'px';
    tooltip.style.top = (rect.top + rect.height / 2) + 'px';
    tooltip.style.transform = 'translateY(-50%) scale(1)';
    tooltip.classList.add('sidebar-tooltip--visible');
  }, true);

  sidebar.addEventListener('mouseleave', function(e) {
    const link = e.target.closest('.sidebar__link');
    if (!link) return;
    tooltip.classList.remove('sidebar-tooltip--visible');
  }, true);

  sidebar.addEventListener('mouseover', function(e) {
    const link = e.target.closest('.sidebar__link');
    if (!link || !sidebar.classList.contains('sidebar--collapsed')) {
      tooltip.classList.remove('sidebar-tooltip--visible');
      return;
    }
    const text = link.getAttribute('data-tooltip');
    if (!text) return;
    const rect = link.getBoundingClientRect();
    tooltip.textContent = text;
    tooltip.style.left = (rect.right + 12) + 'px';
    tooltip.style.top = (rect.top + rect.height / 2) + 'px';
    tooltip.style.transform = 'translateY(-50%) scale(1)';
    tooltip.classList.add('sidebar-tooltip--visible');
  });

  sidebar.addEventListener('mouseout', function(e) {
    const related = e.relatedTarget;
    if (!related || !related.closest('.sidebar__link')) {
      tooltip.classList.remove('sidebar-tooltip--visible');
    }
  });
})();

// ---------------------------------------------------------------
// 4. NAVEGACION ACTIVA
//    Detecta el nombre del archivo actual en la URL
//    y agrega la clase .sidebar__link--active al enlace correcto
// ---------------------------------------------------------------
(function setActiveNav() {
  const path = window.location.pathname;
  // Extraer nombre de archivo sin extension
  const fileName = path.substring(path.lastIndexOf('/') + 1).replace('.html', '') || 'index';

  // Recorrer todos los enlaces del sidebar
  document.querySelectorAll('.sidebar__link').forEach(link => {
    link.classList.remove('sidebar__link--active');
    // Comparar con el atributo data-page
    if (link.dataset.page === fileName) {
      link.classList.add('sidebar__link--active');
    }
  });
})();

// ---------------------------------------------------------------
// 5. ANIMACION DE CONTADORES NUMERICOS
//    Cuenta de 0 al valor final con efecto easeOutExpo.
//    Detecta prefijos ($), sufijos (%) y separadores de miles.
//    Se activa con IntersectionObserver al entrar en viewport.
// ---------------------------------------------------------------

/**
 * Anima un elemento de texto numerico de 0 a su valor final
 * @param {HTMLElement} el - Elemento con el valor numerico
 */
function animateCounter(el) {
  const text = el.textContent.trim();
  // Separar prefijo, numero y sufijo con regex
  const match = text.match(/^([^0-9]*)([0-9,.]+)(.*)$/);
  if (!match) return;

  const prefix = match[1];   // Ej: "$"
  const numStr = match[2];   // Ej: "184,250"
  const suffix = match[3];   // Ej: "%"
  const hasComma = numStr.includes(',');
  const hasDecimal = numStr.includes('.');
  const target = parseFloat(numStr.replace(/,/g, ''));
  if (isNaN(target)) return;

  const duration = 1200; // ms
  const start = performance.now();

  /** Funcion easing exponencial para desaceleracion natural */
  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  /** Frame de animacion */
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutExpo(progress);
    let current = target * eased;

    // Formatear con decimales si el original los tenia
    let formatted;
    if (hasDecimal) {
      const decimals = numStr.split('.')[1].length;
      formatted = current.toFixed(decimals);
    } else {
      formatted = Math.round(current).toString();
    }

    // Agregar comas como separadores de miles
    if (hasComma) {
      const parts = formatted.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      formatted = parts.join('.');
    }

    // Actualizar el texto del elemento
    el.textContent = prefix + formatted + suffix;

    // Continuar animacion si no ha terminado
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ---------------------------------------------------------------
// 6. ANIMACION DE BARRAS DE PROGRESO
//    Las barras comienzan en width:0 y animan al
//    porcentaje definido cuando entran en el viewport.
// ---------------------------------------------------------------

/**
 * Anima todas las barras de progreso dentro de un contenedor
 * @param {HTMLElement} container - Contenedor con barras
 */
function animateBars(container) {
  container.querySelectorAll('.metric__bar-fill').forEach(bar => {
    const w = bar.style.width; // Guardar width objetivo
    bar.style.width = '0%';   // Resetear a 0
    // Doble requestAnimationFrame para forzar repaint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.width = w;  // Animar al objetivo
      });
    });
  });
}

// Observer para activar animaciones al entrar en viewport
const metricsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Animar todos los contadores dentro de la seccion
      entry.target.querySelectorAll('.metric__value').forEach(el => {
        if (!el.dataset.animated) {
          el.dataset.animated = '1';
          animateCounter(el);
        }
      });
      // Animar todas las barras
      animateBars(entry.target);
      // Dejar de observar (solo anima una vez)
      metricsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

// Observar todas las secciones de metricas
document.querySelectorAll('.metrics').forEach(section => {
  metricsObserver.observe(section);
});

// Observar valores del welcome banner
document.querySelectorAll('.welcome-stat__value').forEach(el => {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !el.dataset.animated) {
        el.dataset.animated = '1';
        animateCounter(el);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  obs.observe(el);
});

// ---------------------------------------------------------------
// 7. CUSTOM SELECT — Dropdown mejorado
//    Reemplaza todos los <select class="dropdown"> con un
//    componente visual personalizado que tiene:
//    - Panel flotante con animacion
//    - Opcion seleccionada con check
//    - Soporte para dark mode
//    - Cierre con click fuera o tecla ESC
// ---------------------------------------------------------------

/**
 * Inicializa todos los custom selects de la pagina.
 * Busca elementos <select class="dropdown"> y los reemplaza
 * con el componente custom-select.
 */
function initCustomSelects() {
  // Seleccionar todos los selects con clase dropdown
  document.querySelectorAll('select.dropdown').forEach(nativeSelect => {
    // Evitar doble inicializacion
    if (nativeSelect.classList.contains('hidden-native')) return;

    // Crear el contenedor principal
    const wrapper = document.createElement('div');
    wrapper.className = 'custom-select';

    // Crear el boton trigger
    const trigger = document.createElement('div');
    trigger.className = 'custom-select__trigger';

    // Texto de la opcion seleccionada
    const selectedText = document.createElement('span');
    selectedText.className = 'custom-select__selected';
    selectedText.textContent = nativeSelect.options[nativeSelect.selectedIndex]?.text || 'Seleccionar';

    // Icono de flecha SVG
    const arrow = document.createElement('span');
    arrow.className = 'custom-select__arrow';
    arrow.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

    trigger.appendChild(selectedText);
    trigger.appendChild(arrow);

    // Crear el panel de opciones
    const optionsPanel = document.createElement('div');
    optionsPanel.className = 'custom-select__options';

    // Generar cada opcion del panel
    Array.from(nativeSelect.options).forEach((opt, idx) => {
      const optionEl = document.createElement('div');
      optionEl.className = 'custom-select__option';
      optionEl.textContent = opt.text;
      optionEl.dataset.value = opt.value;

      // Marcar la opcion seleccionada por defecto
      if (idx === nativeSelect.selectedIndex) {
        optionEl.classList.add('selected');
      }

      // Click en una opcion
      optionEl.addEventListener('click', (e) => {
        e.stopPropagation();
        // Actualizar el select nativo
        nativeSelect.value = opt.value;
        nativeSelect.dispatchEvent(new Event('change'));
        // Actualizar texto del trigger
        selectedText.textContent = opt.text;
        // Actualizar clase selected
        optionsPanel.querySelectorAll('.custom-select__option').forEach(o => o.classList.remove('selected'));
        optionEl.classList.add('selected');
        // Cerrar el panel
        wrapper.classList.remove('open');
      });

      optionsPanel.appendChild(optionEl);
    });

    // Ensamblar el componente
    wrapper.appendChild(trigger);
    wrapper.appendChild(optionsPanel);

    // Click en el trigger para abrir/cerrar
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      // Cerrar otros selects abiertos y restaurar z-index de sus cards
      document.querySelectorAll('.custom-select.open').forEach(s => {
        if (s !== wrapper) {
          s.classList.remove('open');
          var prevCard = s.closest('.card');
          if (prevCard) prevCard.style.zIndex = '';
        }
      });
      // Toggle estado abierto
      wrapper.classList.toggle('open');
      // Subir z-index de la card contenedora para que el panel no quede debajo
      var parentCard = wrapper.closest('.card');
      if (parentCard) {
        parentCard.style.zIndex = wrapper.classList.contains('open') ? '200' : '';
      }
    });

    // Insertar el custom select antes del nativo
    nativeSelect.parentNode.insertBefore(wrapper, nativeSelect);
    // Ocultar el select nativo
    nativeSelect.classList.add('hidden-native');

    // Fijar el ancho del trigger segun la opcion mas ancha
    // para que no cambie de tamaño al seleccionar otra opcion
    requestAnimationFrame(() => {
      const texts = Array.from(nativeSelect.options).map(o => o.text);
      const original = selectedText.textContent;
      let maxW = trigger.offsetWidth;
      texts.forEach(t => {
        selectedText.textContent = t;
        if (trigger.offsetWidth > maxW) maxW = trigger.offsetWidth;
      });
      selectedText.textContent = original;
      trigger.style.minWidth = maxW + 'px';
    });
  });
}

// Cerrar todos los custom selects al hacer click fuera
document.addEventListener('click', () => {
  document.querySelectorAll('.custom-select.open').forEach(s => {
    s.classList.remove('open');
    var card = s.closest('.card');
    if (card) card.style.zIndex = '';
  });
});

// Cerrar custom selects con tecla ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.custom-select.open').forEach(s => {
      s.classList.remove('open');
      var card = s.closest('.card');
      if (card) card.style.zIndex = '';
    });
  }
});

// Inicializar custom selects cuando el DOM este listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCustomSelects);
} else {
  initCustomSelects();
}

// ---------------------------------------------------------------
// 8. MODALES — Abrir y cerrar dialogos flotantes
//    Usa data-modal="id" en botones para abrir modales.
//    El overlay y boton .modal__close cierran el modal.
// ---------------------------------------------------------------

/**
 * Abre un modal por su ID
 * @param {string} id - ID del modal-overlay
 */
function openModal(id) {
  var modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

/**
 * Cierra un modal por su ID o elemento
 * @param {string|HTMLElement} target - ID o elemento del modal-overlay
 */
function closeModal(target) {
  var modal = typeof target === 'string' ? document.getElementById(target) : target;
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Delegacion de eventos para abrir modales via data-modal
document.addEventListener('click', function(e) {
  var opener = e.target.closest('[data-modal]');
  if (opener) {
    e.preventDefault();
    openModal(opener.dataset.modal);
  }
});

// Click en overlay deshabilitado — modales solo se cierran con botón X o Cancelar

// Cerrar modal con botones .modal__close
document.querySelectorAll('.modal__close').forEach(function(btn) {
  btn.addEventListener('click', function() {
    closeModal(btn.closest('.modal-overlay'));
  });
});

// Cerrar modal con ESC
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(function(m) {
      closeModal(m);
    });
  }
});

// ---------------------------------------------------------------
// 9. GRAFICOS CHART.JS — E-commerce Dashboard
//    Solo se ejecutan si Chart.js esta cargado en la pagina.
//    Incluye 4 graficos:
//      a) Ventas Mensuales (linea) con linea de Meta punteada
//      b) Ventas por Categoria (dona) con texto central "Total"
//      c) Ingresos vs Gastos (barras agrupadas)
//      d) Visitantes del sitio (area con gradiente)
//
//    Colores del sistema usados:
//      #1e40af (blue)   #047857 (green)  #b45309 (orange)
//      #6d28d9 (purple) #9f1239 (rose)   #0369a1 (cyan)
// ---------------------------------------------------------------
if (typeof Chart !== 'undefined') {

  // =============================================================
  // CONFIGURACION GLOBAL DE CHART.JS
  // Estos valores se aplican a TODOS los graficos de la pagina.
  // Se pueden sobreescribir individualmente en cada grafico.
  // =============================================================

  // Tipografia: usa las mismas fuentes del dashboard
  Chart.defaults.font.family = "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif";
  // Tamano base del texto en los graficos (px)
  Chart.defaults.font.size = 11;
  // Color base del texto (gris suave para legibilidad)
  Chart.defaults.color = '#94a3b8';

  // Leyenda: usar circulos en vez de rectangulos
  Chart.defaults.plugins.legend.labels.usePointStyle = true;

  // Tooltip global: fondo oscuro, bordes redondeados, tipografia clara
  Chart.defaults.plugins.tooltip.backgroundColor = '#1c1e22';
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 10;
  Chart.defaults.plugins.tooltip.titleFont = { weight: '700', size: 12 };
  Chart.defaults.plugins.tooltip.bodyFont = { size: 11 };
  // Mostrar cuadros de color junto a cada dataset en el tooltip
  Chart.defaults.plugins.tooltip.displayColors = true;
  // Espacio extra entre el cuadro de color y el texto
  Chart.defaults.plugins.tooltip.boxPadding = 4;

  // =============================================================
  // PLUGIN PERSONALIZADO: Texto central para graficos de dona
  // Dibuja un texto (ej. "Total" + valor) en el centro del hueco
  // de cualquier grafico doughnut que tenga options.centerText
  // =============================================================
  const centerTextPlugin = {
    id: 'centerText',
    // afterDraw se ejecuta despues de renderizar el grafico
    afterDraw(chart) {
      // Solo activar si el grafico define centerText en sus opciones
      if (!chart.options.centerText) return;

      const { label, value, labelFont, valueFont, labelColor, valueColor } = chart.options.centerText;
      const { ctx, chartArea: { top, bottom, left, right } } = chart;

      // Calcular el centro exacto del area del grafico
      const centerX = (left + right) / 2;
      const centerY = (top + bottom) / 2;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Dibujar el valor grande (ej. "100%")
      if (value) {
        ctx.font = valueFont || "700 24px 'Plus Jakarta Sans'";
        ctx.fillStyle = valueColor || '#1e293b';
        ctx.fillText(value, centerX, centerY - 8);
      }

      // Dibujar la etiqueta pequena debajo (ej. "Total")
      if (label) {
        ctx.font = labelFont || "500 11px 'Plus Jakarta Sans'";
        ctx.fillStyle = labelColor || '#94a3b8';
        ctx.fillText(label, centerX, centerY + 14);
      }

      ctx.restore();
    }
  };

  // Registrar el plugin globalmente para que este disponible en todos los graficos
  Chart.register(centerTextPlugin);

  // =============================================================
  // GRAFICO A: VENTAS MENSUALES (Linea)
  // - Dataset principal: ventas reales con relleno gradiente
  // - Dataset secundario: linea de "Meta" punteada en gris
  // - Tooltip personalizado con formato de moneda
  // =============================================================
  const salesEl = document.getElementById('salesChart');
  if (salesEl) {
    const salesCtx = salesEl.getContext('2d');

    // Crear gradiente vertical para el area debajo de la linea de ventas
    // Va de azul semi-transparente arriba a totalmente transparente abajo
    const salesGradient = salesCtx.createLinearGradient(0, 0, 0, 280);
    salesGradient.addColorStop(0, 'rgba(30,64,175,0.22)');   // Azul con 22% opacidad
    salesGradient.addColorStop(0.6, 'rgba(30,64,175,0.06)'); // Casi transparente al 60%
    salesGradient.addColorStop(1, 'rgba(30,64,175,0)');      // Totalmente transparente

    new Chart(salesCtx, {
      type: 'line',
      data: {
        // Etiquetas del eje X: meses del ano
        labels: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],
        datasets: [
          // --- Dataset 1: Ventas reales (linea solida azul con relleno) ---
          {
            label: 'Ventas ($)',
            data: [82000, 91000, 88000, 102000, 115000, 128000, 135000, 142000, 156000, 148000, 168000, 184250],
            borderColor: '#1e40af',            // Azul del sistema
            backgroundColor: salesGradient,     // Gradiente creado arriba
            borderWidth: 2.5,                   // Grosor de la linea
            fill: true,                         // Rellenar area debajo de la linea
            tension: 0.4,                       // Suavidad de la curva (0=recta, 1=muy curva)
            pointBackgroundColor: '#1e40af',    // Color del punto al hacer hover
            pointBorderColor: '#fff',           // Borde blanco en los puntos
            pointBorderWidth: 2,                // Grosor del borde del punto
            pointRadius: 0,                     // Puntos ocultos por defecto (limpio)
            pointHoverRadius: 6,                // Tamano del punto al pasar el raton
            pointHoverBorderWidth: 3,           // Borde mas grueso en hover
            pointHoverBackgroundColor: '#1e40af' // Asegurar color en hover
          },
          // --- Dataset 2: Meta mensual (linea punteada gris, sin relleno) ---
          // Sirve como referencia visual para comparar ventas vs objetivo
          {
            label: 'Meta',
            data: [90000, 95000, 95000, 100000, 110000, 120000, 130000, 140000, 150000, 155000, 165000, 180000],
            borderColor: '#94a3b8',            // Gris neutro
            backgroundColor: 'transparent',     // Sin relleno
            borderWidth: 1.5,                   // Linea mas delgada que ventas
            borderDash: [6, 4],                 // Patron de linea punteada: 6px linea, 4px espacio
            fill: false,                        // No rellenar area
            tension: 0.4,                       // Misma curvatura que ventas
            pointRadius: 0,                     // Sin puntos visibles
            pointHoverRadius: 4,                // Punto pequeno en hover
            pointHoverBorderWidth: 2,
            pointHoverBackgroundColor: '#94a3b8'
          }
        ]
      },
      options: {
        responsive: true,                       // Se adapta al contenedor
        maintainAspectRatio: false,             // Usa el alto del contenedor CSS
        // Interaccion: mostrar tooltip de ambos datasets al pasar sobre cualquier punto del eje X
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          // Mostrar leyenda arriba a la derecha para identificar cada linea
          legend: {
            display: true,
            position: 'top',
            align: 'end',                       // Alinear a la derecha
            labels: {
              padding: 20,                      // Espacio entre elementos de la leyenda
              usePointStyle: true,              // Circulos en vez de rectangulos
              pointStyleWidth: 8,               // Tamano del circulo
              font: { size: 11, weight: '500' }
            }
          },
          // Tooltip mejorado con formato de moneda
          tooltip: {
            callbacks: {
              // Formatear cada linea del tooltip como moneda ($XXk)
              label: function(context) {
                const label = context.dataset.label || '';
                const value = context.parsed.y;
                // Formato: "Ventas ($): $184.3k"
                return ' ' + label + ': $' + (value / 1000).toFixed(1) + 'k';
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },           // Sin lineas verticales de cuadricula
            border: { display: false },         // Sin borde del eje
            ticks: { padding: 10, font: { size: 10 } }
          },
          y: {
            beginAtZero: true,                  // El eje Y empieza desde 0
            border: { display: false },
            grid: {
              color: 'rgba(0,0,0,0.04)',        // Lineas horizontales muy sutiles
              drawTicks: false                  // Sin marcas en el eje
            },
            ticks: {
              padding: 12,
              // Formatear valores del eje Y como "$XXk"
              callback: function(value) {
                return '$' + (value / 1000) + 'k';
              }
            }
          }
        },
        // Animacion de entrada suave
        animation: {
          duration: 800,                        // 800ms para la animacion inicial
          easing: 'easeOutQuart'                // Desaceleracion natural
        }
      }
    });
  }

  // =============================================================
  // GRAFICO B: VENTAS POR CATEGORIA (Dona con texto central)
  // - 5 categorias con colores del sistema
  // - Plugin centerText muestra "Total" en el centro
  // - Tooltip con porcentaje
  // =============================================================
  const catEl = document.getElementById('categoryChart');
  if (catEl) {
    new Chart(catEl, {
      type: 'doughnut',
      data: {
        // Nombres de las categorias de productos
        labels: ['Electronica', 'Ropa', 'Hogar', 'Deportes', 'Accesorios'],
        datasets: [{
          // Porcentaje de ventas por categoria
          data: [42, 18, 15, 14, 11],
          // Colores del sistema, uno por categoria
          backgroundColor: [
            '#1e40af',  // Azul — Electronica
            '#9f1239',  // Rosa — Ropa
            '#b45309',  // Naranja — Hogar
            '#047857',  // Verde — Deportes
            '#6d28d9'   // Morado — Accesorios
          ],
          // Colores al pasar el raton (mas brillantes)
          hoverBackgroundColor: [
            '#2563eb',  // Azul brillante
            '#be123c',  // Rosa brillante
            '#d97706',  // Naranja brillante
            '#059669',  // Verde brillante
            '#7c3aed'   // Morado brillante
          ],
          borderWidth: 0,                       // Sin bordes entre segmentos
          hoverOffset: 12,                      // Segmento se expande al hacer hover
          spacing: 4                            // Espacio entre segmentos (px)
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',                          // Tamano del hueco central (mayor = mas delgado)
        // Texto central usando el plugin centerText registrado arriba
        centerText: {
          value: '100%',                        // Valor grande en el centro
          label: 'Total ventas',                // Etiqueta debajo del valor
          valueFont: "700 22px 'Plus Jakarta Sans'",
          labelFont: "500 11px 'Plus Jakarta Sans'",
          valueColor: '#1e293b',
          labelColor: '#94a3b8'
        },
        plugins: {
          legend: {
            position: 'bottom',                 // Leyenda debajo del grafico
            labels: {
              padding: 16,                      // Espacio entre items
              usePointStyle: true,              // Circulos como indicadores
              pointStyleWidth: 8,
              font: { size: 11, weight: '500' }
            }
          },
          // Tooltip con porcentaje y nombre de la categoria
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed;
                // Formato: " Electronica: 42%"
                return ' ' + label + ': ' + value + '%';
              }
            }
          }
        },
        // Animacion de entrada con rotacion
        animation: {
          animateRotate: true,                  // Animar la rotacion de los segmentos
          duration: 1000,                       // 1 segundo de animacion
          easing: 'easeOutQuart'
        }
      }
    });
  }

  // =============================================================
  // GRAFICO: INGRESOS POR DIA (Barras verticales)
  // - Muestra los ingresos de cada dia del mes actual (Marzo 2026)
  // - Barras azules con gradiente, el dia actual resaltado
  // - Tooltip muestra el monto en formato moneda
  // - Eje Y formateado como moneda ($)
  // =============================================================
  // Detectar si el tema oscuro esta activo para ajustar colores del grafico
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const dailyRevEl = document.getElementById('dailyRevenueChart');
  if (dailyRevEl) {
    // Datos de ingresos diarios para los primeros 6 dias de marzo (demo)
    const dailyData = [
      4200, 3800, 5100, 4700, 6300, 5800, 3200, 4100, 5500, 4900,
      6800, 5200, 4600, 3900, 7100, 5400, 4800, 6200, 5700, 7500,
      4300, 3600, 5900, 6100, 4400, 5300, 6700, 5000, 4500, 7200, 5600
    ];
    // Etiquetas del 1 al 31 para cada dia del mes
    const dailyLabels = dailyData.map((_, i) => (i + 1).toString());
    // Color de las barras: dia 6 (actual) resaltado en azul fuerte
    const barColors = dailyData.map((_, i) =>
      i === 5 ? 'rgba(59, 130, 246, 1)' : 'rgba(59, 130, 246, 0.5)'
    );

    new Chart(dailyRevEl, {
      type: 'bar',
      data: {
        labels: dailyLabels,
        datasets: [{
          label: 'Ingresos',
          data: dailyData,
          backgroundColor: barColors,
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.7,
          categoryPercentage: 0.85
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark ? '#1c1e22' : '#0f172a',
            titleFont: { family: "'Inter', sans-serif", size: 11 },
            bodyFont: { family: "'Inter', sans-serif", size: 12, weight: '600' },
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              // Formato de moneda en el tooltip
              label: (ctx) => '  $' + ctx.raw.toLocaleString()
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              font: { family: "'Inter', sans-serif", size: 10 },
              color: isDark ? '#9a9aac' : '#94a3b8',
              maxRotation: 0
            }
          },
          y: {
            grid: { color: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' },
            ticks: {
              font: { family: "'Inter', sans-serif", size: 10 },
              color: isDark ? '#9a9aac' : '#94a3b8',
              // Formato de moneda en el eje Y
              callback: (v) => '$' + (v / 1000).toFixed(1) + 'k'
            }
          }
        }
      }
    });
  }

  // =============================================================
  // GRAFICO C: INGRESOS VS GASTOS (Barras agrupadas)
  // - Dos datasets: Ingresos (azul) y Gastos (naranja)
  // - Barras con border-radius para aspecto moderno
  // - Tooltip con formato de moneda
  // - Datos de los ultimos 6 meses
  // =============================================================
  const incExpEl = document.getElementById('incomeExpenseChart');
  if (incExpEl) {
    new Chart(incExpEl, {
      type: 'bar',
      data: {
        // Ultimos 6 meses como etiquetas del eje X
        labels: ['Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar'],
        datasets: [
          // --- Dataset 1: Ingresos mensuales (barras azules) ---
          {
            label: 'Ingresos',
            data: [148000, 168000, 184250, 162000, 175000, 192000],
            backgroundColor: '#1e40af',         // Azul del sistema
            hoverBackgroundColor: '#2563eb',    // Azul mas brillante en hover
            borderRadius: 6,                    // Esquinas redondeadas arriba
            borderSkipped: false,               // Aplicar border-radius a todos los bordes
            barPercentage: 0.7,                 // Ancho de la barra (70% del espacio)
            categoryPercentage: 0.6             // Espacio del grupo (60% del slot)
          },
          // --- Dataset 2: Gastos mensuales (barras naranjas) ---
          {
            label: 'Gastos',
            data: [95000, 102000, 118000, 98000, 105000, 112000],
            backgroundColor: '#b45309',         // Naranja del sistema
            hoverBackgroundColor: '#d97706',    // Naranja brillante en hover
            borderRadius: 6,                    // Mismo border-radius que ingresos
            borderSkipped: false,
            barPercentage: 0.7,
            categoryPercentage: 0.6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        // Mostrar tooltip al pasar sobre cualquier parte del eje X
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          // Leyenda arriba a la derecha
          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              padding: 20,
              usePointStyle: true,              // Circulos en la leyenda
              pointStyleWidth: 8,
              font: { size: 11, weight: '500' }
            }
          },
          // Tooltip con formato moneda y margen neto
          tooltip: {
            callbacks: {
              // Formatear como moneda
              label: function(context) {
                const label = context.dataset.label || '';
                const value = context.parsed.y;
                return ' ' + label + ': $' + (value / 1000).toFixed(0) + 'k';
              },
              // Agregar linea de "Margen" al final del tooltip
              afterBody: function(tooltipItems) {
                if (tooltipItems.length >= 2) {
                  const income = tooltipItems[0].parsed.y;
                  const expense = tooltipItems[1].parsed.y;
                  const margin = income - expense;
                  return ['', ' Margen: $' + (margin / 1000).toFixed(0) + 'k'];
                }
                return [];
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },           // Sin cuadricula vertical
            border: { display: false },
            ticks: { padding: 10, font: { size: 10 } }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: {
              color: 'rgba(0,0,0,0.04)',        // Cuadricula horizontal sutil
              drawTicks: false
            },
            ticks: {
              padding: 12,
              // Formatear eje Y como "$XXk"
              callback: function(value) {
                return '$' + (value / 1000) + 'k';
              }
            }
          }
        },
        // Animacion con efecto de crecimiento desde abajo
        animation: {
          duration: 900,
          easing: 'easeOutQuart'
        }
      }
    });
  }

  // =============================================================
  // GRAFICO D: VISITANTES DEL SITIO (Area con gradiente)
  // - Grafico de linea con fill:true para crear efecto de area
  // - Gradiente verde debajo de la linea
  // - Datos semanales de las ultimas 7 semanas
  // - Tooltip con numero formateado
  // =============================================================
  const visitorsEl = document.getElementById('visitorsChart');
  if (visitorsEl) {
    const visitorsCtx = visitorsEl.getContext('2d');

    // Crear gradiente verde vertical para el area
    // Color del sistema #047857 (green) en version transparente
    const visitorsGradient = visitorsCtx.createLinearGradient(0, 0, 0, 250);
    visitorsGradient.addColorStop(0, 'rgba(4,120,87,0.22)');    // Verde 22% arriba
    visitorsGradient.addColorStop(0.6, 'rgba(4,120,87,0.06)');  // Casi transparente
    visitorsGradient.addColorStop(1, 'rgba(4,120,87,0)');       // Transparente abajo

    new Chart(visitorsCtx, {
      // type 'line' con fill:true crea un grafico de area
      type: 'line',
      data: {
        // Etiquetas: ultimas 7 semanas
        labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7'],
        datasets: [{
          label: 'Visitantes',
          data: [12400, 15800, 14200, 18600, 21300, 19800, 23500],
          borderColor: '#047857',               // Verde del sistema
          backgroundColor: visitorsGradient,     // Gradiente de area
          borderWidth: 2.5,                     // Grosor de la linea
          fill: true,                           // ACTIVAR relleno = grafico de area
          tension: 0.4,                         // Curva suave entre puntos
          pointBackgroundColor: '#047857',       // Puntos verdes
          pointBorderColor: '#fff',             // Borde blanco en puntos
          pointBorderWidth: 2,
          pointRadius: 3,                       // Puntos pequenos siempre visibles
          pointHoverRadius: 7,                  // Punto grande en hover
          pointHoverBorderWidth: 3,
          pointHoverBackgroundColor: '#047857'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          // Sin leyenda (solo hay un dataset)
          legend: { display: false },
          // Tooltip con numero formateado con separador de miles
          tooltip: {
            callbacks: {
              label: function(context) {
                const value = context.parsed.y;
                // Formatear con separador de miles: 23,500
                const formatted = value.toLocaleString('es-ES');
                return ' Visitantes: ' + formatted;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { padding: 10, font: { size: 10 } }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: {
              color: 'rgba(0,0,0,0.04)',
              drawTicks: false
            },
            ticks: {
              padding: 12,
              // Formatear eje Y con "k" para miles
              callback: function(value) {
                return (value / 1000).toFixed(1) + 'k';
              }
            }
          }
        },
        // Animacion suave de entrada
        animation: {
          duration: 800,
          easing: 'easeOutQuart'
        }
      }
    });
  }

} // Fin del bloque Chart.js
