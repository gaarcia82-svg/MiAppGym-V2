/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra anatomy, segun el nombre del modulo.
 */
import { matchesSearch } from '../../domain/text.js';
import { ANATOMY_GROUPS, readAnatomyData } from '../../domain/anatomy.js';
import { buscarEstiramientosPorMusculo } from '../../modules/estiramientos/estiramientosAnatomiaBridge.js';
import { tipoLabel } from '../../modules/estiramientos/estiramientosCatalogo.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';
import { crearControlesFotoApp, resolverFotoApp } from '../../services/appMediaAndSync.js';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

/** Crea botones con un espacio de nombres propio para las acciones anatómicas. */
function createAnatomyButton(label, action, className = 'btn-ghost-sm', attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-anatomy-action': action
  });
}

/** Encapsula el atlas, las tarjetas personales y la navegación a ejercicios relacionados. */
export function createAnatomyFeature({
  getDatabase,
  saveCard,
  deleteCard,
  savePhoto,
  removePhoto,
  setStudyStatus,
  selectMentePanel,
  showScreen,
  showExercisesByMuscle,
  practiceStretch = null,
  runAction
}) {
  const root = document.getElementById('view-mente');
  const regionList = document.getElementById('anatomy-regions');
  const statusList = document.getElementById('anatomy-status-filter');
  const searchInput = document.getElementById('anatomy-search');
  const relatedFilter = document.getElementById('anatomy-related-filter');
  const counter = document.getElementById('anatomy-count');
  const cardContainer = document.getElementById('anatomy-card');
  const editor = document.getElementById('anatomy-editor');
  const editorForm = document.getElementById('anatomy-editor-form');
  const editorCancelButtons = [
    document.getElementById('anatomy-editor-cancel'),
    document.getElementById('anatomy-editor-cancel-secondary')
  ];
  const editorTitle = document.getElementById('anatomy-editor-title');
  const editIdInput = document.getElementById('anatomy-edit-id');
  const currentFields = {
    nombre: document.getElementById('anatomy-name'),
    nombreEn: document.getElementById('anatomy-name-en'),
    region: document.getElementById('anatomy-region-input'),
    origen: document.getElementById('anatomy-origin'),
    insercion: document.getElementById('anatomy-insertion'),
    funcion: document.getElementById('anatomy-function')
  };
  let database = null;
  let cards = [];
  let photos = {};
  let progress = {};
  let selectedRegion = 'Todas';
  let selectedStatus = 'Todos';
  let relatedGroup = '';
  let currentId = '';
  let flipped = false;
  let returnToWorkout = false;

  // Modal rápida de estiramientos asociados al músculo actual
  const stretchesDialog = document.createElement('dialog');
  stretchesDialog.className = 'editor-dialog';
  stretchesDialog.setAttribute('aria-labelledby', 'anatomy-stretches-title');
  const stretchesHead = createElement('div', 'flex-between');
  const stretchesTitle = createElement('h3', '', 'Estiramientos relacionados');
  stretchesTitle.id = 'anatomy-stretches-title';
  const stretchesClose = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  stretchesClose.type = 'button';
  stretchesClose.addEventListener('click', () => stretchesDialog.close());
  stretchesHead.append(stretchesTitle, stretchesClose);
  const stretchesList = createElement('div', 'list-stack mt-1');
  stretchesList.style.maxHeight = '60vh';
  stretchesList.style.overflowY = 'auto';
  stretchesDialog.append(stretchesHead, stretchesList);
  root.append(stretchesDialog);

  function openStretchesForCard(card) {
    const matches = buscarEstiramientosPorMusculo(card.nombre);
    if (!matches.length) return;
    stretchesTitle.textContent = `🤸 Estiramientos · ${card.nombre}`;
    stretchesList.replaceChildren();
    matches.forEach((stretch) => {
      const row = createElement('div', 'item-row');
      const info = createElement('div', '');
      info.append(
        createElement('strong', '', stretch.nombre),
        createElement('div', 'muted', `${tipoLabel(stretch.tipo)} · ${stretch.duracionBaseSeg} s${stretch.bilateral ? ' · Bilateral' : ''}`)
      );
      row.append(info);
      if (typeof practiceStretch === 'function') {
        const playBtn = createElement('button', 'btn-pill', '▶ Practicar');
        playBtn.type = 'button';
        playBtn.addEventListener('click', () => {
          stretchesDialog.close();
          runAction(() => practiceStretch(stretch.id));
        });
        row.append(playBtn);
      }
      stretchesList.append(row);
    });
    stretchesDialog.showModal();
  }

  /** Devuelve tarjetas que coinciden con la región, el músculo y el texto buscado. */
  function getVisibleCards() {
    const query = searchInput.value.trim();
    return cards.filter((card) => (
      (selectedRegion === 'Todas' || card.region === selectedRegion)
      && (!relatedGroup || card.grupoApp === relatedGroup)
      && (
        selectedStatus === 'Todos'
        || (selectedStatus === 'Por repasar' && progress[card.id] !== 'dominado')
        || (selectedStatus === 'Dominados' && progress[card.id] === 'dominado')
      )
      && matchesSearch(
        `${card.nombre} ${card.nombreEn}`,
        query
      )
    ));
  }

  /** Renderiza la opción para crear tarjetas y los filtros de región disponibles. */
  function renderRegions() {
    regionList.replaceChildren();
    regionList.append(createAnatomyButton('＋ Nueva tarjeta', 'new-card', 'quick-chip'));
    const regions = ['Todas', ...ANATOMY_GROUPS];
    regions.push(...new Set(cards.map((card) => card.region).filter((region) => region && !ANATOMY_GROUPS.includes(region))));
    regions.forEach((region) => {
      const button = createAnatomyButton(region, 'select-region', 'quick-chip', {
        'data-anatomy-region': region,
        'aria-pressed': String(region === selectedRegion)
      });
      button.classList.toggle('active', region === selectedRegion);
      regionList.append(button);
    });
  }

  /** Renderiza el filtro de progreso sin alterar las fichas almacenadas. */
  function renderStatusFilter() {
    statusList.replaceChildren();
    ['Todos', 'Por repasar', 'Dominados'].forEach((status) => {
      const button = createAnatomyButton(status, 'select-status', 'quick-chip', {
        'data-anatomy-status': status,
        'aria-pressed': String(status === selectedStatus)
      });
      button.classList.toggle('active', status === selectedStatus);
      statusList.append(button);
    });
  }

  /** Renderiza el filtro relacionado y, si procede, el retorno al entrenamiento. */
  function renderRelatedFilter() {
    relatedFilter.replaceChildren();
    if (relatedGroup) {
      relatedFilter.append(
        createElement('span', '', `Anatomía relacionada con ${relatedGroup}`),
        createAnatomyButton('Mostrar todo el atlas', 'clear-related-filter')
      );
    }
    if (returnToWorkout) {
      relatedFilter.append(createAnatomyButton('← Volver al entrenamiento', 'return-to-workout'));
    }
  }

  /** Añade una fila de texto segura para los datos anatómicos del reverso. */
  function appendAnatomyFact(container, label, value) {
    const fact = createElement('p', 'anatomy-fact');
    fact.append(
      createElement('strong', '', `${label}: `),
      document.createTextNode(value || 'Sin especificar')
    );
    container.append(fact);
  }

  /** Dibuja la tarjeta actual y sus acciones sin insertar contenido HTML dinámico. */
  function renderCard(card) {
    cardContainer.replaceChildren();
    const article = createElement('article', 'card anatomy-card');
    const face = createAnatomyButton(
      flipped ? 'Ver anverso' : 'Ver reverso',
      'flip-card',
      'anatomy-card-face',
      { 'aria-pressed': String(flipped) }
    );

    if (flipped) {
      face.append(
        createElement('span', 'badge-blue', card.nombre),
        createElement('h3', '', card.nombreEn || ''),
      );
      const facts = createElement('div', 'anatomy-facts');
      appendAnatomyFact(facts, 'Origen / contexto', card.origen);
      appendAnatomyFact(facts, 'Inserción / clave', card.insercion);
      appendAnatomyFact(facts, 'Función / explicación', card.funcion);
      face.append(facts);
    } else {
      face.append(createElement('span', 'badge-blue', card.region));
      const photo = resolverFotoApp({ database, modulo: 'anatomia', id: card.id, fotoLegada: photos[card.id] || '' });
      if (photo) {
        const image = document.createElement('img');
        image.className = 'anatomy-card-image';
        image.src = photo;
        image.alt = `Imagen de ${card.nombre}`;
        image.loading = 'lazy';
        face.append(image);
      } else {
        face.append(createElement('span', 'anatomy-bone-icon', '🦴'));
      }
      face.append(
        createElement('h3', '', card.nombre),
        createElement('span', 'muted', card.nombreEn || ''),
        createElement('small', 'muted', 'Pulsa para ver el reverso')
      );
    }

    article.append(face);
    const studyActions = createElement('div', 'anatomy-study-actions');
    const currentStatus = progress[card.id];
    studyActions.append(
      createAnatomyButton(
        currentStatus === 'dominado' ? '✓ Dominado' : 'Dominado',
        'mark-dominated',
        currentStatus === 'dominado' ? 'btn-primary-full' : 'btn-outline-full',
        { 'data-card-id': card.id }
      ),
      createAnatomyButton(
        currentStatus === 'repasar' ? '↻ Por repasar' : 'Por repasar',
        'mark-review',
        currentStatus === 'repasar' ? 'btn-primary-full' : 'btn-outline-full',
        { 'data-card-id': card.id }
      )
    );
    article.append(studyActions);

    const relatedStretches = buscarEstiramientosPorMusculo(card.nombre);
    if (relatedStretches.length) {
      const stretchBtn = createAnatomyButton(
        `🤸 Estiramientos (${relatedStretches.length})`,
        'show-stretches',
        'btn-outline-full mt-1',
        { 'data-card-id': card.id }
      );
      article.append(stretchBtn);
    }

    if (flipped) {
      const actions = createElement('div', 'anatomy-card-actions');
      if (card.grupoApp && !returnToWorkout) {
        actions.append(createAnatomyButton('🏋️ Ver ejercicios', 'show-exercises', 'btn-outline-full', {
          'data-muscle-group': card.grupoApp
        }));
      }
      actions.append(crearControlesFotoApp({
        modulo: 'anatomia', id: card.id, database,
        fotoLegada: photos[card.id] || '',
        removeLegacy: () => removePhoto?.(card.id),
        alt: `Imagen de ${card.nombre}`,
        mostrarVistaPrevia: false,
        runAction,
        onChange: () => { database = getDatabase(); render(); },
        className: 'app-photo-controls anatomy-photo-controls'
      }));
      actions.append(
        createAnatomyButton('✎ Editar tarjeta', 'edit-card', 'btn-ghost-sm', {
          'data-card-id': card.id
        }),
        createAnatomyButton('🗑 Eliminar tarjeta', 'delete-card', 'btn-ghost-sm', {
          'data-card-id': card.id
        })
      );
      article.append(actions);
    }
    cardContainer.append(article);
  }

  /** Renderiza contadores, filtros y estado vacío o tarjeta seleccionada. */
  function render() {
    const data = readAnatomyData(database);
    cards = data.cards;
    photos = data.photos;
    progress = data.progress;
    if (selectedRegion !== 'Todas' && !cards.some((card) => card.region === selectedRegion)) {
      selectedRegion = 'Todas';
    }
    renderRegions();
    renderStatusFilter();
    renderRelatedFilter();
    const visibleCards = getVisibleCards();
    if (!visibleCards.length) {
      currentId = '';
      flipped = false;
      counter.textContent = '0 / 0';
      const empty = createElement('p', 'muted', 'No hay tarjetas que coincidan con estos filtros.');
      cardContainer.replaceChildren(empty);
      return;
    }

    let index = visibleCards.findIndex((card) => card.id === currentId);
    if (index < 0) index = 0;
    currentId = visibleCards[index].id;
    counter.textContent = `${index + 1} / ${visibleCards.length}`;
    renderCard(visibleCards[index]);
  }

  /** Abre el editor para crear una tarjeta o modificar una existente. */
  function openEditor(id = '') {
    const card = id ? cards.find((item) => item.id === id) : null;
    if (id && !card) throw new Error('No se encontró la tarjeta anatómica que quieres editar.');
    editorForm.reset();
    editIdInput.value = card?.id || '';
    editorTitle.textContent = card ? 'Editar tarjeta anatómica' : 'Nueva tarjeta anatómica';
    Object.entries(currentFields).forEach(([field, input]) => {
      input.value = card?.[field] || '';
    });
    if (!card) {
      currentFields.region.value = selectedRegion === 'Todas' ? 'General' : selectedRegion;
    }
    const regions = [...new Set(cards.map((item) => item.region))];
    const regionOptions = document.getElementById('anatomy-region-options');
    regionOptions.replaceChildren();
    regions.forEach((region) => {
      const option = document.createElement('option');
      option.value = region;
      regionOptions.append(option);
    });
    editor.showModal();
  }

  /** Guarda el editor y mantiene seleccionada la tarjeta actualizada. */
  function handleEditorSubmit(event) {
    event.preventDefault();
    if (!editorForm.reportValidity()) return;
    runAction(() => {
      const creating = !editIdInput.value;
      const fields = Object.fromEntries(
        Object.entries(currentFields).map(([field, input]) => [field, input.value])
      );
      const saved = saveCard(fields, editIdInput.value);
      selectedRegion = 'Todas';
      if (creating) relatedGroup = '';
      currentId = saved.id;
      flipped = false;
      editor.close();
      database = getDatabase();
      render();
    });
  }

  /** Lee una foto local y presenta los errores del navegador sin ocultarlos. */
  function handlePhotoChange(event) {
    if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-anatomy-photo-for]')) return;
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    runAction(() => {
      if (!PHOTO_TYPES.includes(file.type)) throw new Error('Selecciona una imagen PNG, JPEG, WebP o GIF.');
      if (file.size > MAX_PHOTO_BYTES) throw new Error('La imagen supera el límite local de 2 MB.');
      const reader = new FileReader();
      reader.onerror = () => runAction(() => { throw new Error('No se pudo leer el archivo de imagen.'); });
      reader.onload = () => runAction(() => {
        if (typeof reader.result !== 'string') throw new Error('El archivo no produjo una imagen válida.');
        savePhoto(input.dataset.anatomyPhotoFor, reader.result);
        database = getDatabase();
        render();
      });
      reader.readAsDataURL(file);
    });
    input.value = '';
  }

  /** Cambia región y reinicia la selección para que el recuento coincida. */
  function selectRegion(region) {
    selectedRegion = region;
    currentId = '';
    flipped = false;
    render();
  }

  /** Cambia el filtro de progreso y reinicia la ficha mostrada. */
  function selectStatus(status) {
    selectedStatus = status;
    currentId = '';
    flipped = false;
    render();
  }

  /** Mueve la selección al siguiente o al anterior resultado filtrado. */
  function moveCard(delta) {
    const visibleCards = getVisibleCards();
    if (!visibleCards.length) return;
    const currentIndex = visibleCards.findIndex((card) => card.id === currentId);
    const start = currentIndex < 0 ? 0 : currentIndex;
    const nextIndex = (start + delta + visibleCards.length) % visibleCards.length;
    currentId = visibleCards[nextIndex].id;
    flipped = false;
    render();
  }

  /** Filtra el atlas y conserva el retorno si se abrió desde un entrenamiento activo. */
  function openForMuscle(muscle, options = {}) {
    database = getDatabase();
    relatedGroup = String(muscle || '').trim();
    returnToWorkout = options.returnToWorkout === true;
    selectedRegion = 'Todas';
    searchInput.value = '';
    currentId = '';
    flipped = false;
    render();
    showScreen('mente');
    selectMentePanel('anatomy');
  }

  /** Abre directamente una tarjeta concreta de Anatomía por su identificador. */
  function openCard(cardId) {
    database = getDatabase();
    relatedGroup = '';
    returnToWorkout = false;
    selectedRegion = 'Todas';
    selectedStatus = 'Todos';
    searchInput.value = '';
    currentId = String(cardId || '');
    flipped = true;
    render();
    showScreen('mente');
    selectMentePanel('anatomy');
  }

  /** Gestiona las acciones de filtros, tarjetas, navegación y enlaces cruzados. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-anatomy-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    runAction(() => {
      const action = button.dataset.anatomyAction;
      if (action === 'new-card') openEditor();
      if (action === 'select-region') selectRegion(button.dataset.anatomyRegion);
      if (action === 'select-status') selectStatus(button.dataset.anatomyStatus);
      if (action === 'mark-dominated') {
        setStudyStatus(button.dataset.cardId, 'dominado');
        database = getDatabase();
        render();
      }
      if (action === 'mark-review') {
        setStudyStatus(button.dataset.cardId, 'repasar');
        database = getDatabase();
        render();
      }
      if (action === 'flip-card') {
        flipped = !flipped;
        render();
      }
      if (action === 'previous-card') moveCard(-1);
      if (action === 'next-card') moveCard(1);
      if (action === 'edit-card') openEditor(button.dataset.cardId);
      if (action === 'delete-card') {
        confirmAction('¿Eliminar esta tarjeta anatómica?', () => {
          deleteCard(button.dataset.cardId);
          currentId = '';
          flipped = false;
          database = getDatabase();
          render();
        }, runAction);
      }
      if (action === 'clear-related-filter') {
        relatedGroup = '';
        currentId = '';
        render();
      }
      if (action === 'return-to-workout') {
        returnToWorkout = false;
        showScreen('entreno-vivo');
      }
      if (action === 'show-exercises') showExercisesByMuscle(button.dataset.muscleGroup);
      if (action === 'show-stretches') {
        const card = cards.find((item) => item.id === button.dataset.cardId);
        if (card) openStretchesForCard(card);
      }
    });
  }

  /** Filtra las tarjetas mientras se escribe sin cambiar el atlas almacenado. */
  function handleSearch() {
    currentId = '';
    flipped = false;
    render();
  }

  root.addEventListener('click', handleClick);
  root.addEventListener('change', handlePhotoChange);
  searchInput.addEventListener('input', handleSearch);
  editorForm.addEventListener('submit', handleEditorSubmit);
  editorCancelButtons.forEach((button) => button.addEventListener('click', () => editor.close()));

  return {
    /** Renderiza el atlas con la fotografía local recibida desde el punto de composición. */
    render(nextDatabase) {
      database = nextDatabase;
      render();
    },
    showForMuscle: openForMuscle,
    openCard
  };
}
