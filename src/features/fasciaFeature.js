/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra fascia, seg?n el nombre del modulo.
 */
import { FASCIA_PRACTICAS, FASCIA_SESIONES } from '../data/fasciaCatalog.js';
import { createButton, createElement } from '../ui/dom.js';

/** Encapsula el catálogo, favoritos y diario local de liberación miofascial. */
export function createFasciaFeature({ toggleFavorite, saveEntry, deleteEntry, runAction }) {
  const root = document.getElementById('view-mente');
  const search = document.getElementById('fascia-search');
  const favoritesOnly = document.getElementById('fascia-favorites-only');
  const practiceList = document.getElementById('fascia-practices');
  const targetSelect = document.getElementById('fascia-entry-target');
  const entryForm = document.getElementById('fascia-entry-form');
  const diary = document.getElementById('fascia-diary');
  const feedback = document.getElementById('fascia-feedback');
  let database = {};

  /** Rellena el selector con prácticas y sesiones provenientes del catálogo. */
  function renderTargets() {
    targetSelect.replaceChildren();
    targetSelect.append(createElement('option', '', '— Elige una práctica o sesión —'));
    const practices = createElement('optgroup');
    practices.label = 'Prácticas';
    FASCIA_PRACTICAS.forEach((practice) => {
      const option = createElement('option', '', practice.nombre);
      option.value = `practice:${practice.id}`;
      practices.append(option);
    });
    const sessions = createElement('optgroup');
    sessions.label = 'Sesiones guiadas';
    FASCIA_SESIONES.forEach((session) => {
      const option = createElement('option', '', session.titulo);
      option.value = `session:${session.id}`;
      sessions.append(option);
    });
    targetSelect.append(practices, sessions);
  }

  /** Crea una tarjeta segura con pasos, materiales y la acción de favorito. */
  function renderPracticeCard(practice, favorites) {
    const card = createElement('details', 'card');
    const summary = createElement('summary', '', practice.nombre);
    const favorite = createButton(
      favorites.has(practice.id) ? '★ Quitar de favoritos' : '☆ Añadir a favoritos',
      'btn-ghost-sm',
      { 'data-fascia-action': 'toggle-favorite', 'data-practice-id': practice.id }
    );
    const steps = createElement('ol');
    practice.pasos.forEach((step) => steps.append(createElement('li', '', step)));
    card.append(
      summary,
      createElement('p', 'muted', `${practice.zona} · ${practice.cadena} · ${practice.tipo}`),
      createElement('p', '', `Material: ${practice.material}. Duración orientativa: ${practice.duracionSeg} s.`),
      steps,
      createElement('p', 'muted', practice.respiracion || 'Respira con comodidad y sin forzar.'),
      favorite
    );
    return card;
  }

  /** Filtra el catálogo por texto y favoritos, y limita la interfaz a coincidencias. */
  function renderPractices() {
    const fasciaData = database.fasciaData ?? {};
    if (!fasciaData || typeof fasciaData !== 'object' || Array.isArray(fasciaData)) {
      throw new Error('El bloque local "fasciaData" no es válido.');
    }
    const favoriteList = fasciaData.favoritos ?? [];
    if (!Array.isArray(favoriteList)) throw new Error('La lista local de favoritos de Fascia no es válida.');
    const favorites = new Set(favoriteList);
    const query = search.value.trim().toLocaleLowerCase('es');
    const matches = FASCIA_PRACTICAS.filter((practice) => {
      const text = `${practice.nombre} ${practice.cadena} ${practice.zona} ${practice.material}`.toLocaleLowerCase('es');
      return text.includes(query) && (!favoritesOnly.checked || favorites.has(practice.id));
    });
    practiceList.replaceChildren();
    if (!matches.length) {
      practiceList.append(createElement('p', 'muted', 'No hay prácticas que coincidan con el filtro.'));
      return;
    }
    matches.forEach((practice) => practiceList.append(renderPracticeCard(practice, favorites)));
  }

  /** Muestra las entradas recientes y permite borrar una nota concreta del diario. */
  function renderDiary() {
    const entries = database.fasciaData?.diario ?? [];
    if (!Array.isArray(entries)) throw new Error('El diario local de Fascia no contiene una lista válida.');
    diary.replaceChildren();
    if (!entries.length) {
      diary.append(createElement('p', 'muted', 'Todavía no hay prácticas registradas.'));
      return;
    }
    entries.slice(0, 20).forEach((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error('Hay una entrada inválida en el diario local de Fascia.');
      }
      const row = createElement('article', 'item-row');
      row.append(
        createElement('strong', '', `${entry.fecha || 'Sin fecha'} · ${entry.tipoTrabajo || 'Práctica fascial'}`),
        createElement('p', 'muted', `${entry.zona || 'Sin zona'} · Tensión ${entry.pre ?? '—'} → ${entry.post ?? '—'}/10`),
        createElement('p', '', entry.notas || entry.sensacion || '')
      );
      row.append(createButton('Eliminar', 'btn-ghost-sm', {
        'data-fascia-action': 'delete-entry',
        'data-entry-id': entry.id
      }));
      diary.append(row);
    });
  }

  /** Refresca catálogo y diario tras cualquier cambio local del módulo. */
  function render() {
    renderPractices();
    renderDiary();
  }

  /** Gestiona favoritos y borrado del diario en el espacio de nombres Fascia. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-fascia-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    if (button.dataset.fasciaAction === 'toggle-favorite') {
      runAction(() => {
        const favorites = toggleFavorite(button.dataset.practiceId);
        database = { ...database, fasciaData: { ...(database.fasciaData ?? {}), favoritos: favorites } };
        renderPractices();
      });
    }
    if (button.dataset.fasciaAction === 'delete-entry') {
      if (!window.confirm('¿Eliminar esta entrada del diario de Fascia?')) return;
      runAction(() => {
        deleteEntry(button.dataset.entryId);
        database = {
          ...database,
          fasciaData: {
            ...(database.fasciaData ?? {}),
            diario: (database.fasciaData?.diario ?? []).filter((entry) => entry.id !== button.dataset.entryId)
          }
        };
        renderDiary();
      });
    }
  }

  /** Valida el destino elegido y guarda la valoración personal de la sesión. */
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(entryForm);
    const [kind, id] = String(formData.get('target') ?? '').split(':');
    runAction(() => {
      const entry = saveEntry({
        practiceId: kind === 'practice' ? id : undefined,
        sessionId: kind === 'session' ? id : undefined,
        sensacion: formData.get('sensacion'),
        pre: formData.get('pre'),
        post: formData.get('post'),
        notas: formData.get('notas')
      });
      const currentEntries = database.fasciaData?.diario ?? [];
      database = {
        ...database,
        fasciaData: {
          ...(database.fasciaData ?? {}),
          diario: currentEntries.some((item) => item?.id === entry.id)
            ? currentEntries
            : [entry, ...currentEntries]
        }
      };
      feedback.textContent = 'Registro guardado en este dispositivo.';
      entryForm.reset();
      render();
    });
  }

  root.addEventListener('click', handleClick);
  search.addEventListener('input', renderPractices);
  favoritesOnly.addEventListener('change', renderPractices);
  entryForm.addEventListener('submit', handleSubmit);
  renderTargets();

  return {
    /** Renderiza el catálogo filtrable y el diario preservando los datos locales. */
    render(nextDatabase) {
      database = nextDatabase ?? {};
      render();
    }
  };
}
