/**
 * Genera tarjetas de acceso y controla carruseles, teclado y gestos de la portada.
 */
// Catálogo que alimenta las tarjetas de la portada. Cada tarjeta indica icono,
// textos, pantalla de destino, variante visual y, cuando aplica, panel de «Mente».
// Estos destinos deben coincidir con los nombres que entiende showScreen.
const categories = [
  {
    id: 'body', title: 'Cuerpo y rendimiento', kicker: 'ENTRENA · PROGRESA',
    cards: [
      ['📋', 'Catálogo', 'Lista de ejercicios', 'Explora y organiza tus ejercicios', 'ejercicios', 'indigo'],
      ['🧗', 'Parque', 'Calistenia de Parque', 'Filtra por material y sigue progresiones', 'calistenia', 'emerald'],
      ['🏋️', 'Carga · Volumen', 'Hipertrofia', 'Rutinas, series, repeticiones y kg', 'rutinas', 'blue'],
      ['⏱️', 'Funcional', 'WODs y funcional', 'Entrenamientos y retos de intensidad', 'wods', 'rose'],
      ['💪', 'Estabilidad', 'Abdominales y core', 'Control, fuerza y trabajo del tronco', 'core', 'amber'],
      ['🥋', 'Tatami', 'BJJ completo', 'Formación y seguimiento de práctica', 'bjj', 'slate']
    ]
  },
  {
    id: 'health', title: 'Salud, fascia y movimiento', kicker: 'CUIDA · RECUPERA',
    cards: [
      ['🌀', 'Descarga', 'Fascia', 'Prácticas y seguimiento de fascia', 'mente', 'indigo', 'fascia'],
      ['🌬️', 'Control', 'Hipopresivos', 'Postura, respiración y control del core', 'mente', 'blue-deep', 'hypopressive'],
      ['🧘', 'Movimiento', 'Yoga', 'Posturas y práctica guiada', 'mente', 'emerald', 'yoga']
    ]
  },
  {
    id: 'mind', title: 'Mente y aprendizaje', kicker: 'RESPIRA · APRENDE',
    cards: [
      ['🌿', 'Respira', 'Respiración', 'Prácticas guiadas para concentrarte', 'mente', 'sky', 'breathing'],
      ['🌊', 'Apnea', 'Apnea CO₂ / O₂', 'Tablas progresivas y explicación educativa', 'mente', 'navy', 'apnea'],
      ['📚', 'Active recall', 'Estudio y foco', 'Organiza sesiones y aprendizaje', 'mente', 'indigo', 'study'],
      ['🦴', 'Conoce tu cuerpo', 'Anatomía', 'Explora músculos y movimiento', 'mente', 'teal', 'anatomy']
    ]
  },
  {
    id: 'organize', title: 'Agenda y progreso', kicker: 'ORGANIZA · REGISTRA',
    cards: [
      ['📅', 'Calendario', 'Agenda', 'Consulta y organiza tus actividades', 'agenda', 'blue-deep', 'agenda'],
      ['✅', 'Seguimiento', 'Registro del día', 'Revisa tu actividad y progreso', 'agenda', 'emerald', 'done'],
      ['📖', 'Personal', 'Diario', 'Deja nota de cómo ha ido tu día', 'agenda', 'purple', 'diary'],
      ['🔄', 'Calendario', 'Turnos', 'Consulta tus turnos', 'agenda', 'blue', 'turnos'],
      ['💜', 'Personal', 'Íntimo', 'Consulta tus registros personales', 'agenda', 'purple', 'intimo'],
      ['📊', 'Estadísticas', 'Informe global', 'Una vista general de tu evolución', 'informe', 'slate']
    ]
  }
];

/** Portada de módulos: render y navegación aislados del shell de la aplicación. */
export function createHomeNavigationFeature({ root, showScreen, selectMentePanel, selectAgendaPanel }) {
  // Construye la portada a partir del catálogo anterior; el shell proporciona
  // root (contenedor) y las funciones para navegar entre pantallas/paneles.
  function render() {
    // Los estilos se limitan a esta portada para no afectar a otros módulos.
    // El HTML se genera desde categories, evitando duplicar a mano las tarjetas.
    root.innerHTML = `<style>
      #home-navigation .home-category{margin-top:1.15rem}
      #home-navigation .home-category .section-header{margin-top:0;align-items:end}
      #home-navigation .home-kicker{display:block;margin-bottom:.15rem;color:var(--primary);font-size:.64rem;font-weight:800;letter-spacing:.12em}
      #home-navigation .home-carousel{padding:.15rem .1rem .75rem;cursor:grab;touch-action:pan-x pan-y}
      #home-navigation .home-carousel.is-dragging{cursor:grabbing;scroll-snap-type:none}
      #home-navigation .home-carousel .visual-card{appearance:none;border:0;text-align:left;font:inherit;height:190px}
      #home-navigation .home-carousel .visual-card:focus-visible{outline:3px solid var(--primary);outline-offset:3px}
      #home-navigation .home-carousel .card-art{display:flex;align-items:center;justify-content:center;font-size:1.65rem}
      #home-navigation .home-carousel .card-body{display:block}
      #home-navigation .home-card-title,#home-navigation .home-card-description{display:block}
      #home-navigation .home-card-title{margin:.4rem 0 .2rem;font-size:1.08rem;font-weight:700;line-height:1.2}
      #home-navigation .home-card-description{font-size:.8rem;opacity:.9;line-height:1.3}
    </style>` + categories.map((category) => `
      <section class="home-category" aria-labelledby="home-${category.id}-title">
        <div class="section-header">
          <div><span class="home-kicker">${category.kicker}</span><h3 id="home-${category.id}-title">${category.title}</h3></div>
          <div class="carousel-arrows"><button class="arrow-btn" type="button" data-home-scroll="prev" aria-label="Desplazar a la izquierda">‹</button><button class="arrow-btn" type="button" data-home-scroll="next" aria-label="Desplazar a la derecha">›</button></div>
        </div>
        <div class="carousel-row home-carousel" tabindex="0" aria-label="Módulos de ${category.title.toLowerCase()}">
          ${category.cards.map(([icon, badge, title, description, destination, color, panel]) => `
            <button class="visual-card grad-${color}" type="button" data-home-destination="${destination}" ${panel ? `data-home-panel="${panel}"` : ''}>
              <span class="card-art" aria-hidden="true">${icon}</span>
              <span class="card-body"><span class="badge-pill">${badge}</span><span class="home-card-title">${title}</span><span class="home-card-description">${description}</span><span class="card-arrow">Entrar →</span></span>
            </button>`).join('')}
        </div>
      </section>`).join('');
  }

  // Delegación de clics: sirve tanto para las flechas de carrusel como para
  // cualquier tarjeta, aunque render() reemplace todo el contenido del root.
  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    // Las flechas desplazan el carrusel más cercano una fracción de su ancho.
    const arrow = event.target.closest('[data-home-scroll]');
    if (arrow) {
      const row = arrow.closest('.home-category')?.querySelector('.home-carousel');
      row?.scrollBy({ left: (arrow.dataset.homeScroll === 'next' ? 1 : -1) * Math.max(240, row.clientWidth * 0.78), behavior: 'smooth' });
      return;
    }
    // Algunas tarjetas abren primero una subpestaña de Mente y luego la pantalla.
    const card = event.target.closest('[data-home-destination]');
    if (!card) return;
    if (card.dataset.homePanel && card.dataset.homeDestination === 'mente') selectMentePanel(card.dataset.homePanel);
    if (card.dataset.homePanel && card.dataset.homeDestination === 'agenda') selectAgendaPanel(card.dataset.homePanel);
    showScreen(card.dataset.homeDestination);
  });

  // Permite recorrer horizontalmente el carrusel con el teclado, además del ratón.
  root.addEventListener('keydown', (event) => {
    if (!event.target.closest?.('.home-carousel') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    event.target.closest('.home-carousel').scrollBy({ left: event.key === 'ArrowRight' ? 230 : -230, behavior: 'smooth' });
  });

  // El navegador gestiona los gestos táctiles; este arrastre es solo para ratón.
  let drag = null;
  let dragged = false;
  root.addEventListener('pointerdown', (event) => {
    const row = event.target.closest?.('.home-carousel');
    if (!row) return;
    dragged = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { row, pointerId: event.pointerId, x: event.clientX, scrollLeft: row.scrollLeft, captured: false };
    row.classList.add('is-dragging');
  });
  // Mueve el contenido en sentido opuesto al puntero para simular arrastre natural.
  root.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (Math.abs(event.clientX - drag.x) > 7) {
      dragged = true;
      // Capturar solo tras iniciar un arrastre. Capturar al hacer pointerdown
      // retargetea también el clic normal al carrusel e impide activar su tarjeta.
      if (!drag.captured) {
        drag.row.setPointerCapture(event.pointerId);
        drag.captured = true;
      }
    }
    drag.row.scrollLeft = drag.scrollLeft - (event.clientX - drag.x);
  });
  // Tanto al soltar como al cancelarse el gesto, se limpia el estado visual y lógico.
  root.addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.row.classList.remove('is-dragging');
    drag = null;
  });
  root.addEventListener('pointercancel', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.row.classList.remove('is-dragging');
    drag = null;
    dragged = false;
  });
  // Un arrastre termina sobre una tarjeta: se cancela ese clic para no navegar
  // accidentalmente. La fase de captura permite frenarlo antes del manejador normal.
  root.addEventListener('click', (event) => {
    if (!dragged) return;
    event.preventDefault();
    event.stopPropagation();
    dragged = false;
  }, true);

  // Deja la portada lista al crear la funcionalidad; se expone render para refrescarla.
  render();
  return { render };
}
