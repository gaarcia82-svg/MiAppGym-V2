/**
 * Catálogo de ejercicios de Hipertrofia, ficha con progreso (1RM/volumen),
 * modal "Nuevo ejercicio" y hoja deslizable "Añadir ejercicios" con selección múltiple.
 */
import {
  HYPERTROPHY_EQUIPMENTS,
  formatExerciseTitleWithEquipment,
  getHistoricalExerciseStats,
  getInitials,
  getRecentExerciseNames,
  inferEquipment
} from './hypertrophyDomain.js';
import { normalizeText } from '../../domain/text.js';
import { isTimedExercise, isUnilateralExercise } from '../../domain/workout.js';
import { imageSourceForApp } from '../catalog/exerciseMedia.js';
import { crearControlesFotoApp, resolverFotoApp } from '../../services/appMediaAndSync.js';
import { createElement } from '../../ui/dom.js';
import { showToast } from '../../ui/toast.js';

function resolveHypertrophyExerciseMedia(exercise, database = null) {
  const id = exercise?.catalogExerciseId || exercise?.id || '';
  for (const slot of ['img1', 'img2']) {
    const raw = String(exercise?.[slot] || '').trim();
    const fixed = raw && !raw.startsWith('data:image/') ? imageSourceForApp(raw) : '';
    const legacy = raw.startsWith('data:image/') ? raw : '';
    const resolved = id
      ? resolverFotoApp({ database, modulo: 'ejercicios', id, slot, fotoFija: fixed, fotoLegada: legacy })
      : (fixed || legacy);
    if (resolved) return resolved;
  }
  return '';
}

/** Crea una miniatura cuadrada con foto/GIF o iniciales (ej. ET) si no hay imagen. */
export function buildExerciseThumb(exercise, className = 'hy-thumb', database = null) {
  const box = createElement('div', className);
  const src = resolveHypertrophyExerciseMedia(exercise, database);
  if (src) {
    const isVideo = /\.(mp4|webm|mov)(?:[?#]|$)/i.test(src);
    const media = document.createElement(isVideo ? 'video' : 'img');
    media.src = src;
    if (isVideo) {
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
    } else {
      media.alt = exercise?.nombre || 'Ejercicio';
      media.loading = 'lazy';
    }
    media.addEventListener('error', () => {
      box.replaceChildren(document.createTextNode(getInitials(exercise?.nombre, 'EJ')));
    }, { once: true });
    box.append(media);
  } else {
    box.textContent = getInitials(exercise?.nombre, 'EJ');
  }
  return box;
}

/** Hoja deslizable "Añadir ejercicios" con selección múltiple, buscador, filtros y bloque RECIENTE. */
export function createExercisePickerSheet({ root, getTrainingData, getDatabase, onConfirmSelection }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog hy-sheet';
  dialog.setAttribute('aria-labelledby', 'hy-picker-title');

  const head = createElement('div', 'flex-between');
  const title = createElement('h3', '', 'Añadir ejercicios');
  title.id = 'hy-picker-title';
  const closeBtn = createElement('button', 'btn-ghost-sm', '✕');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Cerrar selector de ejercicios');
  closeBtn.addEventListener('click', () => dialog.close());
  head.append(title, closeBtn);

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'hy-search-box';
  searchInput.placeholder = '🔍 Buscar ejercicios';
  searchInput.autocomplete = 'off';

  const filterRow = createElement('div', 'hy-filter-row');
  const muscleSelect = document.createElement('select');
  muscleSelect.className = 'hy-filter-select';
  muscleSelect.setAttribute('aria-label', 'Filtrar por músculo');

  const equipSelect = document.createElement('select');
  equipSelect.className = 'hy-filter-select';
  equipSelect.setAttribute('aria-label', 'Filtrar por equipo');
  HYPERTROPHY_EQUIPMENTS.forEach((eq) => equipSelect.append(new Option(eq === 'Todos' ? 'Equipo: Todos' : eq, eq)));
  filterRow.append(muscleSelect, equipSelect);

  const list = createElement('div', 'hy-picker-list');

  const confirmBtn = createElement('button', 'btn-primary-full mt-1', 'Añadir seleccionados (0)');
  confirmBtn.type = 'button';
  confirmBtn.style.background = '#2B4EE6';
  confirmBtn.style.borderRadius = '14px';

  dialog.append(head, searchInput, filterRow, list, confirmBtn);
  root.append(dialog);

  const selectedIds = new Set();

  function updateConfirmLabel() {
    confirmBtn.textContent = `Añadir seleccionados (${selectedIds.size})`;
    confirmBtn.disabled = selectedIds.size === 0;
  }

  function buildRow(exercise, db) {
    const isSelected = selectedIds.has(exercise.id);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `hy-picker-row${isSelected ? ' selected' : ''}`;
    row.dataset.pickId = exercise.id;

    const circle = createElement('span', 'hy-radio-circle', isSelected ? '✓' : '');
    const thumb = buildExerciseThumb(exercise, 'hy-thumb', db);
    const info = createElement('div', '');
    info.append(
      createElement('strong', '', formatExerciseTitleWithEquipment(exercise)),
      createElement('div', 'muted', exercise.musculo || 'General')
    );
    row.append(circle, thumb, info);
    return row;
  }

  function renderList() {
    const data = getTrainingData();
    const db = getDatabase?.() ?? {};
    const query = normalizeText(searchInput.value);
    const muscleFilter = muscleSelect.value;
    const equipFilter = equipSelect.value;

    const filtered = data.exercises.filter((ex) => {
      if (muscleFilter && muscleFilter !== 'ALL' && normalizeText(ex.musculo) !== normalizeText(muscleFilter)) {
        return false;
      }
      if (equipFilter && equipFilter !== 'Todos') {
        const eq = inferEquipment(ex) || 'Otro';
        if (normalizeText(eq) !== normalizeText(equipFilter)) return false;
      }
      if (query) {
        const hay = normalizeText(`${ex.nombre} ${ex.musculo} ${inferEquipment(ex)}`);
        return hay.includes(query);
      }
      return true;
    });

    const recentNames = new Set(getRecentExerciseNames(db.sesiones, 6).map(normalizeText));
    const recentItems = !query && muscleFilter === 'ALL' && equipFilter === 'Todos'
      ? filtered.filter((ex) => recentNames.has(normalizeText(ex.nombre)))
      : [];
    const recentIds = new Set(recentItems.map((ex) => ex.id));
    const others = filtered.filter((ex) => !recentIds.has(ex.id));

    list.replaceChildren();
    if (recentItems.length) {
      list.append(createElement('p', 'hy-section-kicker', 'RECIENTE'));
      recentItems.forEach((ex) => list.append(buildRow(ex, db)));
      if (others.length) list.append(createElement('p', 'hy-section-kicker', 'TODOS LOS EJERCICIOS'));
    }
    if (!filtered.length) {
      list.append(createElement('p', 'muted', 'No se encontraron ejercicios con ese filtro.'));
    } else {
      others.forEach((ex) => list.append(buildRow(ex, db)));
    }
    updateConfirmLabel();
  }

  function populateMuscles() {
    const data = getTrainingData();
    const prev = muscleSelect.value || 'ALL';
    muscleSelect.replaceChildren(new Option(`Todos (${data.exercises.length})`, 'ALL'));
    data.groups.forEach((group) => muscleSelect.append(new Option(group, group)));
    muscleSelect.value = [...muscleSelect.options].some((o) => o.value === prev) ? prev : 'ALL';
  }

  searchInput.addEventListener('input', renderList);
  muscleSelect.addEventListener('change', renderList);
  equipSelect.addEventListener('change', renderList);

  list.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest('[data-pick-id]');
    if (!row) return;
    const id = row.dataset.pickId;
    if (selectedIds.has(id)) selectedIds.delete(id);
    else selectedIds.add(id);
    renderList();
  });

  confirmBtn.addEventListener('click', () => {
    const data = getTrainingData();
    const chosen = data.exercises.filter((ex) => selectedIds.has(ex.id));
    selectedIds.clear();
    dialog.close();
    if (chosen.length) onConfirmSelection(chosen);
  });

  return {
    open() {
      selectedIds.clear();
      searchInput.value = '';
      equipSelect.value = 'Todos';
      populateMuscles();
      renderList();
      dialog.showModal();
    },
    destroy() {
      dialog.remove();
    }
  };
}

/** Modal "Nuevo ejercicio" para ampliar el catálogo de Hipertrofia. */
export function createNewExerciseDialog({ root, getTrainingData, saveTrainingData, runAction, onSaved }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog hy-sheet';
  dialog.setAttribute('aria-labelledby', 'hy-new-ex-title');

  const form = document.createElement('form');
  const head = createElement('div', 'flex-between');
  const title = createElement('h3', '', 'Nuevo ejercicio');
  title.id = 'hy-new-ex-title';
  const closeBtn = createElement('button', 'btn-ghost-sm', '✕');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dialog.close());
  head.append(title, closeBtn);

  const nameLabel = createElement('label', '', 'Nombre');
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.required = true;
  nameInput.maxLength = 120;
  nameInput.placeholder = 'Ej. Press inclinado con mancuernas';
  nameLabel.append(nameInput);

  const grid = createElement('div', 'form-grid mt-1');
  const muscleLabel = createElement('label', '', 'Parte del cuerpo');
  const muscleSelect = document.createElement('select');
  muscleLabel.append(muscleSelect);

  const equipLabel = createElement('label', '', 'Equipo');
  const equipSelect = document.createElement('select');
  HYPERTROPHY_EQUIPMENTS.filter((e) => e !== 'Todos').forEach((eq) => equipSelect.append(new Option(eq, eq)));
  equipLabel.append(equipSelect);
  grid.append(muscleLabel, equipLabel);

  const modeGrid = createElement('div', 'form-grid mt-1');
  const modeLabel = createElement('label', '', 'Modo');
  const modeSelect = document.createElement('select');
  modeSelect.append(new Option('Por repeticiones', 'reps'), new Option('Por tiempo', 'tiempo'));
  modeLabel.append(modeSelect);

  const latLabel = createElement('label', '', 'Lateralidad');
  const latSelect = document.createElement('select');
  latSelect.append(new Option('Bilateral', 'bilateral'), new Option('Unilateral (Izq / Der)', 'unilateral'));
  latLabel.append(latSelect);
  modeGrid.append(modeLabel, latLabel);

  const imgLabel = createElement('label', 'mt-1', 'Foto / GIF (URL opcional)');
  const imgInput = document.createElement('input');
  imgInput.type = 'text';
  imgInput.placeholder = 'https://... o vacío';
  imgLabel.append(imgInput);

  const notesLabel = createElement('label', 'mt-1', 'Instrucciones o notas (opcional)');
  const notesInput = document.createElement('textarea');
  notesInput.rows = 2;
  notesInput.maxLength = 600;
  notesLabel.append(notesInput);

  const actions = createElement('div', 'btn-row-2 mt-1');
  const cancelBtn = createElement('button', 'btn-outline-full', 'CANCELAR');
  cancelBtn.type = 'button';
  cancelBtn.addEventListener('click', () => dialog.close());
  const saveBtn = createElement('button', 'btn-primary-full', 'GUARDAR');
  saveBtn.type = 'submit';
  saveBtn.style.background = '#2B4EE6';
  actions.append(cancelBtn, saveBtn);

  form.append(head, nameLabel, grid, modeGrid, imgLabel, notesLabel, actions);
  dialog.append(form);
  root.append(dialog);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      const name = nameInput.value.trim();
      if (!name) throw new Error('Escribe un nombre para el ejercicio.');
      const data = getTrainingData();
      const duplicate = data.exercises.some((ex) => normalizeText(ex.nombre) === normalizeText(name));
      if (duplicate) throw new Error('Ya existe un ejercicio con ese nombre en tu catálogo.');

      const unilateral = latSelect.value === 'unilateral';
      const timed = modeSelect.value === 'tiempo';
      const newExercise = {
        id: globalThis.crypto?.randomUUID?.()
          ? `ej-${globalThis.crypto.randomUUID()}`
          : `ej-${Date.now()}`,
        nombre: name,
        disciplina: 'Hipertrofia',
        musculo: muscleSelect.value || 'General',
        equipo: equipSelect.value || 'Otro',
        modo: unilateral ? 'unilateral' : (timed ? 'tiempo' : 'reps'),
        tipo: timed ? 'tiempo' : 'reps',
        unilateral,
        img1: imgInput.value.trim(),
        img2: '',
        notas: notesInput.value.trim()
      };
      saveTrainingData({
        ...data,
        exercises: [newExercise, ...data.exercises]
      });
      dialog.close();
      showToast(`✓ Ejercicio "${name}" añadido`);
      onSaved?.(newExercise);
    });
  });

  return {
    open() {
      const data = getTrainingData();
      muscleSelect.replaceChildren();
      data.groups.forEach((group) => muscleSelect.append(new Option(group, group)));
      nameInput.value = '';
      imgInput.value = '';
      notesInput.value = '';
      modeSelect.value = 'reps';
      latSelect.value = 'bilateral';
      dialog.showModal();
    },
    destroy() {
      dialog.remove();
    }
  };
}

/** Ficha de ejercicio individual con foto/GIF, progreso de 1RM/peso/volumen y arranque suelto. */
export function createExerciseDetailDialog({ root, getDatabase, runAction = (fn) => fn(), onPhotoChanged = () => {}, onStartSolo }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog hy-sheet';
  dialog.setAttribute('aria-labelledby', 'hy-ex-detail-title');

  const head = createElement('div', 'flex-between');
  const title = createElement('h3', '', 'Ejercicio');
  title.id = 'hy-ex-detail-title';
  const closeBtn = createElement('button', 'btn-ghost-sm', '✕');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dialog.close());
  head.append(title, closeBtn);

  const body = createElement('div', 'list-stack mt-1');
  dialog.append(head, body);
  root.append(dialog);

  function renderDetail(exercise) {
    title.textContent = formatExerciseTitleWithEquipment(exercise);
    body.replaceChildren();

    const db = getDatabase?.() ?? {};
    const meta = createElement(
      'p',
      'muted',
      `${exercise.musculo || 'General'} · ${isTimedExercise(exercise) ? 'Por tiempo' : 'Por repeticiones'} · ${isUnilateralExercise(exercise) ? 'Unilateral (Izq/Der)' : 'Bilateral'}`
    );
    body.append(meta);

    const src = resolveHypertrophyExerciseMedia(exercise, db);
    if (src) {
      const isVideo = /\.(mp4|webm|mov)(?:[?#]|$)/i.test(src);
      const media = document.createElement(isVideo ? 'video' : 'img');
      media.src = src;
      media.style.width = '100%';
      media.style.maxHeight = '220px';
      media.style.objectFit = 'contain';
      media.style.borderRadius = '14px';
      media.style.background = '#F5F6FA';
      if (isVideo) {
        media.controls = true;
        media.loop = true;
        media.muted = true;
        media.playsInline = true;
      } else {
        media.alt = exercise.nombre || 'Referencia';
      }
      body.append(media);
    }

    if (exercise.id) {
      const rawImg1 = String(exercise.img1 || '').trim();
      const fixedImg1 = rawImg1 && !rawImg1.startsWith('data:image/') ? imageSourceForApp(rawImg1) : '';
      const legacyImg1 = rawImg1.startsWith('data:image/') ? rawImg1 : '';
      body.append(crearControlesFotoApp({
        modulo: 'ejercicios',
        id: exercise.id,
        slot: 'img1',
        database: db,
        fotoFija: fixedImg1,
        fotoLegada: legacyImg1,
        alt: exercise.nombre || 'Ejercicio',
        label: '📷 Añadir foto del ejercicio',
        mostrarVistaPrevia: false,
        runAction,
        onChange: () => {
          renderDetail(exercise);
          onPhotoChanged();
          showToast('✓ Foto guardada');
        }
      }));
    }

    if (exercise.notas) {
      body.append(createElement('p', '', exercise.notas));
    }

    const stats = getHistoricalExerciseStats(db.sesiones, exercise.nombre);
    const statsBox = createElement('div', 'hy-card');
    statsBox.style.marginBottom = '0';
    statsBox.append(createElement('strong', '', 'Progreso histórico'));
    if (!stats.history.length) {
      statsBox.append(createElement('p', 'muted', 'Aún no hay registros previos de este ejercicio.'));
    } else {
      const kpis = createElement('div', 'hy-kpi-grid');
      [
        ['Mejor 1RM', `${stats.best1RM} kg`],
        ['Peso máx.', `${stats.maxWeight} kg`],
        ['Sesiones', String(stats.history.length)]
      ].forEach(([lbl, val]) => {
        const cell = createElement('div', '');
        cell.append(createElement('span', 'hy-kpi-label', lbl), createElement('span', 'hy-kpi-value', val));
        kpis.append(cell);
      });
      statsBox.append(kpis);

      const maxVal = Math.max(1, ...stats.history.map((h) => h.oneRM || h.volume));
      const bars = createElement('div', 'hy-bar-chart');
      bars.style.gridTemplateColumns = `repeat(${Math.min(6, stats.history.length)}, 1fr)`;
      bars.style.height = '85px';
      stats.history.slice(-6).forEach((entry) => {
        const col = createElement('div', 'hy-bar-col');
        const fill = createElement('div', 'hy-bar-fill');
        const pct = Math.max(12, Math.round(((entry.oneRM || entry.volume) / maxVal) * 100));
        fill.style.height = `${pct}%`;
        fill.title = `${entry.fecha}: 1RM ${entry.oneRM} kg · Vol ${Math.round(entry.volume)} kg`;
        col.append(fill, createElement('span', 'hy-bar-label', entry.fecha.slice(5)));
        bars.append(col);
      });
      statsBox.append(bars);
    }
    body.append(statsBox);

    const startRow = createElement('div', 'btn-row-2');
    const startReps = createElement('button', 'btn-primary-full', '▶ Entrenar (Reps)');
    startReps.type = 'button';
    startReps.style.background = '#2B4EE6';
    startReps.addEventListener('click', () => {
      dialog.close();
      onStartSolo(exercise.id, 'reps');
    });

    const startTime = createElement('button', 'btn-outline-full', '⏱️ Por tiempo');
    startTime.type = 'button';
    startTime.addEventListener('click', () => {
      dialog.close();
      onStartSolo(exercise.id, 'tiempo');
    });
    startRow.append(startReps, startTime);
    body.append(startRow);
  }

  return {
    open(exercise) {
      renderDetail(exercise);
      dialog.showModal();
    },
    destroy() {
      dialog.remove();
    }
  };
}

/** Renderiza la pestaña "Ejercicios" dentro de Hipertrofia. */
export function renderHypertrophyCatalogTab(container, {
  trainingData,
  database,
  filterState,
  onFilterChange,
  onSelectExercise
}) {
  container.replaceChildren();

  const search = document.createElement('input');
  search.type = 'search';
  search.className = 'hy-search-box';
  search.placeholder = '🔍 Buscar ejercicios...';
  search.value = filterState.query;
  search.addEventListener('input', () => onFilterChange({ query: search.value }));

  const filterRow = createElement('div', 'hy-filter-row');
  const muscleSelect = document.createElement('select');
  muscleSelect.className = 'hy-filter-select';
  muscleSelect.append(new Option(`Todos (${trainingData.exercises.length})`, 'ALL'));
  trainingData.groups.forEach((g) => muscleSelect.append(new Option(g, g)));
  muscleSelect.value = filterState.muscle;
  muscleSelect.addEventListener('change', () => onFilterChange({ muscle: muscleSelect.value }));

  const equipSelect = document.createElement('select');
  equipSelect.className = 'hy-filter-select';
  HYPERTROPHY_EQUIPMENTS.forEach((eq) => equipSelect.append(new Option(eq === 'Todos' ? 'Equipo: Todos' : eq, eq)));
  equipSelect.value = filterState.equipment;
  equipSelect.addEventListener('change', () => onFilterChange({ equipment: equipSelect.value }));

  filterRow.append(muscleSelect, equipSelect);

  const listWrap = createElement('div', 'list-stack');
  const query = normalizeText(filterState.query);

  const filtered = trainingData.exercises.filter((ex) => {
    if (filterState.muscle !== 'ALL' && normalizeText(ex.musculo) !== normalizeText(filterState.muscle)) {
      return false;
    }
    if (filterState.equipment !== 'Todos') {
      const eq = inferEquipment(ex) || 'Otro';
      if (normalizeText(eq) !== normalizeText(filterState.equipment)) return false;
    }
    if (query) {
      return normalizeText(`${ex.nombre} ${ex.musculo} ${inferEquipment(ex)}`).includes(query);
    }
    return true;
  });

  const buildCatalogRow = (exercise) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'hy-picker-row catalog-row';
    const thumb = buildExerciseThumb(exercise, 'hy-thumb', database);
    const info = createElement('div', '');
    info.append(
      createElement('strong', '', formatExerciseTitleWithEquipment(exercise)),
      createElement('div', 'muted', exercise.musculo || 'General')
    );
    const chevron = createElement('span', 'muted', '›');
    chevron.style.fontSize = '1.25rem';
    row.append(thumb, info, chevron);
    row.addEventListener('click', () => onSelectExercise(exercise));
    return row;
  };

  const recentNames = new Set(getRecentExerciseNames(database?.sesiones, 6).map(normalizeText));
  const recentItems = !query && filterState.muscle === 'ALL' && filterState.equipment === 'Todos'
    ? filtered.filter((ex) => recentNames.has(normalizeText(ex.nombre)))
    : [];
  const recentIds = new Set(recentItems.map((ex) => ex.id));
  const remaining = filtered.filter((ex) => !recentIds.has(ex.id));

  if (recentItems.length) {
    listWrap.append(createElement('p', 'hy-section-kicker', 'RECIENTE'));
    recentItems.forEach((ex) => listWrap.append(buildCatalogRow(ex)));
    if (remaining.length) listWrap.append(createElement('p', 'hy-section-kicker', `CATÁLOGO (${remaining.length})`));
  }

  if (!filtered.length) {
    listWrap.append(createElement('p', 'muted', 'No hay ejercicios que coincidan con la búsqueda.'));
  } else {
    remaining.forEach((ex) => listWrap.append(buildCatalogRow(ex)));
  }

  container.append(search, filterRow, listWrap);
}
