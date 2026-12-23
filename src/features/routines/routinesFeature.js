/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra routines, segun el nombre del modulo.
 */
import { normalizeText } from '../../domain/text.js';
import { isTimedExercise, isUnilateralExercise } from '../../domain/workout.js';
import { createButton } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

/** Añade al botón el espacio de nombres propio de las acciones de rutinas. */
function makeButton(label, className, action, attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-routine-action': action
  });
}

function makeFormField(labelText, fieldName, value, type = 'number', options = {}) {
  const label = document.createElement('label');
  label.className = 'routine-field';
  label.textContent = labelText;

  const input = document.createElement('input');
  input.type = type;
  input.dataset.field = fieldName;
  input.value = value ?? '';
  if (type === 'number') {
    input.min = String(options.min ?? 0);
    input.step = String(options.step ?? 1);
  }
  label.append(input);
  return label;
}

function makeSelectField(labelText, fieldName, options, selectedValue) {
  const label = document.createElement('label');
  label.className = 'routine-field';
  label.textContent = labelText;

  const select = document.createElement('select');
  select.dataset.field = fieldName;
  options.forEach(({ value, label: optionLabel }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = optionLabel;
    select.append(option);
  });
  select.value = selectedValue;
  label.append(select);
  return label;
}

function makeLateralitySwitch(checked) {
  const row = document.createElement('div');
  row.className = 'toggle-switch-row routine-laterality';
  const description = document.createElement('div');
  const heading = document.createElement('strong');
  heading.textContent = 'Lateralidad';
  const note = document.createElement('small');
  note.textContent = 'Unilateral crea un registro independiente para cada lado al entrenar.';
  description.append(heading, note);
  const options = document.createElement('div');
  options.className = 'laterality-options';
  options.append(document.createElement('span'));
  options.firstElementChild.textContent = 'Bilateral';

  const label = document.createElement('label');
  label.className = 'switch-pill';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.dataset.field = 'unilateral';
  input.checked = checked;
  input.setAttribute('role', 'switch');
  input.setAttribute('aria-label', 'Marcar ejercicio como unilateral');
  const slider = document.createElement('span');
  slider.className = 'switch-slider';
  label.append(input, slider);
  const unilateralLabel = document.createElement('span');
  unilateralLabel.textContent = 'Unilateral';
  options.append(label, unilateralLabel);
  row.append(description, options);
  return row;
}

/** Construye la interfaz de rutinas y enlaza su edición con los datos de entrenamiento y el inicio de sesiones. */
export function createRoutinesFeature({ getTrainingData, saveTrainingData, startWorkout, runAction }) {
  const root = document.querySelector('[data-screen="rutinas"]');
  const list = document.getElementById('routine-list');
  const detail = document.getElementById('routine-detail');
  const dialog = document.getElementById('routine-dialog');
  const form = document.getElementById('routine-form');
  const editorRows = document.getElementById('routine-editor-rows');
  let selectedRoutineId = '';
  let editingRoutineId = null;
  let draftExercises = [];

  function getSelectedRoutine(data) {
    return data.routines.find((routine) => routine.id === selectedRoutineId) || data.routines[0] || null;
  }

  function renderRoutineList(data) {
    list.replaceChildren();
    data.routines.forEach((routine) => {
      const row = document.createElement('div');
      row.className = `item-row routine-list-row${routine.id === selectedRoutineId ? ' routine-list-row-active' : ''}`;

      const select = makeButton(routine.nombre || 'Rutina sin nombre', 'routine-select', 'select', {
        'data-id': routine.id,
        'aria-pressed': String(routine.id === selectedRoutineId)
      });
      const summary = document.createElement('small');
      summary.className = 'muted';
      summary.textContent = `${Array.isArray(routine.ejercicios) ? routine.ejercicios.length : 0} ejercicios`;
      select.append(summary);

      const edit = makeButton('✎ Editar', 'btn-ghost-sm', 'edit', {
        'data-id': routine.id
      });
      row.append(select, edit);
      list.append(row);
    });
  }

  function renderRoutineDetail(data) {
    detail.replaceChildren();
    const routine = getSelectedRoutine(data);
    if (!routine) {
      const empty = document.createElement('div');
      empty.className = 'card';
      empty.textContent = 'No hay rutinas para mostrar.';
      detail.append(empty);
      return;
    }

    selectedRoutineId = routine.id;
    const card = document.createElement('div');
    card.className = 'card';

    const heading = document.createElement('div');
    heading.className = 'flex-between routine-detail-heading';
    const title = document.createElement('h3');
    title.textContent = routine.nombre || 'Rutina';
    const actions = document.createElement('div');
    actions.className = 'routine-detail-actions';
    actions.append(
      makeButton('▶ Iniciar entrenamiento', 'btn-primary-full', 'start-workout', { 'data-id': routine.id }),
      makeButton('Editar', 'btn-outline-full', 'edit', { 'data-id': routine.id }),
      makeButton('＋ Copiar', 'btn-ghost-sm', 'duplicate', { 'data-id': routine.id })
    );
    heading.append(title, actions);

    const summary = document.createElement('p');
    summary.className = 'muted';
    summary.textContent =
      `${Number(routine.completada) || 0} veces terminado · ${Math.round(Number(routine.kgTotales) || 0)} kg levantado en total`;

    const exercises = Array.isArray(routine.ejercicios) ? routine.ejercicios : [];
    const exerciseList = document.createElement('div');
    exerciseList.className = 'list-stack';
    if (!exercises.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'Esta rutina aún no tiene ejercicios. Pulsa “Editar” para añadirlos.';
      exerciseList.append(empty);
    }

    exercises.forEach((exercise, index) => {
      const row = document.createElement('div');
      row.className = 'item-row routine-exercise-row';
      const text = document.createElement('div');
      text.className = 'routine-exercise-summary';
      const name = document.createElement('strong');
      name.textContent = `${index + 1}. ${exercise.nombre || 'Ejercicio sin nombre'}`;
      const modeLabel = isTimedExercise(exercise)
        ? `${exercise.reps} seg`
        : `${exercise.reps} reps${isUnilateralExercise(exercise) ? ' por lado · se registran ambos lados' : ''}`;
      const values = document.createElement('small');
      values.className = 'muted';
      values.textContent = `${exercise.series} series × ${modeLabel} · ${Number(exercise.peso) || 0} kg · ${exercise.musculo || 'General'}`;
      text.append(name, values);

      const actions = document.createElement('div');
      actions.className = 'routine-order-actions';
      actions.append(
        makeButton('▲', 'order-btn', 'move-exercise', {
          'data-index': String(index),
          'data-delta': '-1',
          'aria-label': `Subir ${exercise.nombre}`,
          disabled: String(index === 0)
        }),
        makeButton('▼', 'order-btn', 'move-exercise', {
          'data-index': String(index),
          'data-delta': '1',
          'aria-label': `Bajar ${exercise.nombre}`,
          disabled: String(index === exercises.length - 1)
        }),
        makeButton('🗑', 'btn-ghost-sm', 'remove-exercise', {
          'data-index': String(index),
          'aria-label': `Quitar ${exercise.nombre}`
        })
      );
      row.append(text, actions);
      exerciseList.append(row);
    });

    card.append(heading, summary, exerciseList);
    detail.append(card);
  }

  function renderExerciseChoices(data) {
    const select = document.getElementById('routine-add-exercise');
    const selected = select.value;
    select.replaceChildren();

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Selecciona un ejercicio';
    select.append(placeholder);

    data.exercises.forEach((exercise) => {
      const option = document.createElement('option');
      option.value = exercise.id;
      option.textContent = `${exercise.nombre} · ${exercise.musculo || 'General'}`;
      select.append(option);
    });
    select.value = selected;
  }

  function renderEditorRows(data) {
    editorRows.replaceChildren();
    draftExercises.forEach((exercise, index) => {
      const row = document.createElement('div');
      row.className = 'card routine-editor-row';
      row.dataset.index = String(index);

      const rowHeading = document.createElement('div');
      rowHeading.className = 'flex-between';
      const number = document.createElement('strong');
      number.textContent = `Ejercicio ${index + 1}`;
      const controls = document.createElement('div');
      controls.className = 'routine-order-actions';
      controls.append(
        makeButton('▲', 'order-btn', 'move-editor-row', {
          'data-index': String(index),
          'data-delta': '-1',
          'aria-label': `Subir ejercicio ${index + 1}`,
          disabled: String(index === 0)
        }),
        makeButton('▼', 'order-btn', 'move-editor-row', {
          'data-index': String(index),
          'data-delta': '1',
          'aria-label': `Bajar ejercicio ${index + 1}`,
          disabled: String(index === draftExercises.length - 1)
        }),
        makeButton('✕', 'btn-ghost-sm', 'remove-editor-row', {
          'data-index': String(index),
          'aria-label': `Quitar ejercicio ${index + 1}`
        })
      );
      rowHeading.append(number, controls);

      const name = makeFormField('Ejercicio', 'nombre', exercise.nombre, 'text');
      name.querySelector('input').required = true;
      name.querySelector('input').maxLength = 120;
      const muscleOptions = data.groups.map((group) => ({ value: group, label: group }));
      if (exercise.musculo && !data.groups.includes(exercise.musculo)) {
        muscleOptions.push({ value: exercise.musculo, label: exercise.musculo });
      }
      const muscle = makeSelectField('Grupo muscular', 'musculo', muscleOptions, exercise.musculo || 'General');
      const type = makeSelectField('Tipo', 'tipo', [
        { value: 'reps', label: 'Por repeticiones' },
        { value: 'tiempo', label: 'Por tiempo (segundos)' }
      ], isTimedExercise(exercise) ? 'tiempo' : 'reps');
      const laterality = makeLateralitySwitch(isUnilateralExercise(exercise));

      const values = document.createElement('div');
      values.className = 'routine-editor-values';
      values.append(
        makeFormField('Series', 'series', exercise.series ?? 3, 'number', { min: 1 }),
        makeFormField('Reps / seg', 'reps', exercise.reps ?? 10, 'number', { min: 1 }),
        makeFormField('Kg', 'peso', exercise.peso ?? 0, 'number', { min: 0, step: 0.5 })
      );
      row.append(rowHeading, name, muscle, type, laterality, values);
      editorRows.append(row);
    });
  }

  function syncDraftFromDom() {
    draftExercises = [...editorRows.querySelectorAll('.routine-editor-row')].map((row, index) => {
      const read = (field) => row.querySelector(`[data-field="${field}"]`).value;
      const timed = read('tipo') === 'tiempo';
      const unilateral = row.querySelector('[data-field="unilateral"]').checked;
      return {
        source: draftExercises[index]?.source || null,
        nombre: read('nombre').trim(),
        musculo: read('musculo'),
        modo: unilateral ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
        tipo: timed ? 'tiempo' : 'reps',
        series: Number(read('series')) || 3,
        reps: Number(read('reps')) || (timed ? 40 : 10),
        peso: Math.max(0, Number(read('peso')) || 0)
      };
    });
  }

  function openEditor(routine, duplicate = false) {
    const data = getTrainingData();
    editingRoutineId = routine && !duplicate ? routine.id : null;
    document.getElementById('routine-dialog-title').textContent =
      editingRoutineId ? `Editar ${routine.nombre}` : (duplicate ? 'Copiar rutina' : 'Nueva rutina');
    document.getElementById('routine-name').value = duplicate
      ? `${routine.nombre} (Copia)`
      : (routine?.nombre || '');

    draftExercises = (routine?.ejercicios || []).map((exercise) => ({
      source: { ...exercise },
      nombre: exercise.nombre || '',
      musculo: exercise.musculo || data.groups[0] || 'General',
      modo: exercise.modo || 'bilateral',
      tipo: isTimedExercise(exercise) ? 'tiempo' : 'reps',
      series: Number(exercise.series) || 3,
      reps: Number(exercise.reps) || (isTimedExercise(exercise) ? 40 : 10),
      peso: Number(exercise.peso) || 0
    }));
    form.reset();
    document.getElementById('routine-name').value = duplicate
      ? `${routine.nombre} (Copia)`
      : (routine?.nombre || '');
    renderExerciseChoices(data);
    renderEditorRows(data);
    dialog.showModal();
  }

  function addCatalogExercise() {
    syncDraftFromDom();
    const data = getTrainingData();
    const id = document.getElementById('routine-add-exercise').value;
    const exercise = data.exercises.find((item) => item.id === id);
    if (!exercise) throw new Error('Selecciona un ejercicio del catálogo.');
    const nameKey = normalizeText(exercise.nombre);
    if (draftExercises.some((item) => normalizeText(item.nombre) === nameKey)) {
      throw new Error('Ese ejercicio ya está en la rutina.');
    }

    const previous = data.routines
      .flatMap((routine) => routine.ejercicios || [])
      .find((item) => normalizeText(item.nombre) === nameKey);
    const timed = isTimedExercise(exercise);
    draftExercises.push({
      source: { catalogExerciseId: exercise.id },
      nombre: exercise.nombre,
      musculo: exercise.musculo || data.groups[0] || 'General',
      modo: isUnilateralExercise(exercise) ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
      tipo: timed ? 'tiempo' : 'reps',
      series: Number(previous?.series) || 3,
      reps: timed ? 40 : (Number(previous?.reps) || 10),
      peso: timed ? 0 : (Number(previous?.peso) || 20)
    });
    renderEditorRows(data);
  }

  function addManualExercise() {
    syncDraftFromDom();
    const data = getTrainingData();
    draftExercises.push({
      source: null,
      nombre: '',
      musculo: data.groups[0] || 'General',
      modo: 'bilateral',
      tipo: 'reps',
      series: 3,
      reps: 10,
      peso: 0
    });
    renderEditorRows(data);
    editorRows.lastElementChild?.querySelector('[data-field="nombre"]').focus();
  }

  function moveItem(items, index, delta) {
    const destination = index + delta;
    if (index < 0 || destination < 0 || destination >= items.length) return items;
    const reordered = [...items];
    const [item] = reordered.splice(index, 1);
    reordered.splice(destination, 0, item);
    return reordered;
  }

  function saveRoutine(event) {
    event.preventDefault();
    const name = document.getElementById('routine-name').value.trim();
    if (!name) {
      document.getElementById('routine-name').focus();
      throw new Error('Ponle un nombre a la rutina.');
    }

    syncDraftFromDom();
    const data = getTrainingData();
    const exercises = draftExercises
      .filter((exercise) => exercise.nombre)
      .map((exercise) => ({
        ...(exercise.source || {}),
        nombre: exercise.nombre,
        musculo: exercise.musculo || 'General',
        modo: exercise.modo,
        tipo: exercise.tipo,
        series: Math.max(1, exercise.series),
        reps: Math.max(1, exercise.reps),
        peso: Math.max(0, exercise.peso)
      }));

    let routines;
    let nextSelectedId;
    if (editingRoutineId) {
      const index = data.routines.findIndex((routine) => routine.id === editingRoutineId);
      if (index < 0) throw new Error('La rutina que intentas editar ya no existe.');
      routines = [...data.routines];
      routines[index] = { ...routines[index], nombre: name, ejercicios: exercises };
      nextSelectedId = editingRoutineId;
    } else {
      nextSelectedId = `rut-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      routines = [{
        id: nextSelectedId,
        nombre: name,
        completada: 0,
        kgTotales: 0,
        ejercicios: exercises
      }, ...data.routines];
    }

    saveTrainingData({ ...data, routines });
    selectedRoutineId = nextSelectedId;
    render(getTrainingData());
    dialog.close();
  }

  function updateSelectedRoutine(updateExercises) {
    const data = getTrainingData();
    const routine = getSelectedRoutine(data);
    if (!routine) throw new Error('No hay una rutina seleccionada.');
    const routines = data.routines.map((item) => (
      item.id === routine.id
        ? { ...item, ejercicios: updateExercises(Array.isArray(item.ejercicios) ? item.ejercicios : []) }
        : item
    ));
    saveTrainingData({ ...data, routines });
  }

  function render(data) {
    if (!data.routines.some((routine) => routine.id === selectedRoutineId)) {
      selectedRoutineId = data.routines[0]?.id || '';
    }
    renderRoutineList(data);
    renderRoutineDetail(data);
    renderExerciseChoices(data);
  }

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-routine-action]');
    if (!action) return;

    runAction(() => {
      const data = getTrainingData();
      const routine = data.routines.find((item) => item.id === action.dataset.id);
      const index = Number(action.dataset.index);
      const delta = Number(action.dataset.delta);

      if (action.dataset.routineAction === 'new') openEditor(null);
      if (action.dataset.routineAction === 'select' && routine) {
        selectedRoutineId = routine.id;
        render(data);
      }
      if (action.dataset.routineAction === 'edit' && routine) openEditor(routine);
      if (action.dataset.routineAction === 'duplicate' && routine) openEditor(routine, true);
      if (action.dataset.routineAction === 'start-workout' && routine) startWorkout(routine.id);
      if (action.dataset.routineAction === 'close-editor') dialog.close();
      if (action.dataset.routineAction === 'add-selected') addCatalogExercise();
      if (action.dataset.routineAction === 'add-manual') addManualExercise();
      if (action.dataset.routineAction === 'scheme') {
        syncDraftFromDom();
        draftExercises = draftExercises.map((exercise) => (
          isTimedExercise(exercise)
            ? exercise
            : { ...exercise, series: Number(action.dataset.sets), reps: Number(action.dataset.reps) }
        ));
        renderEditorRows(getTrainingData());
      }
      if (action.dataset.routineAction === 'move-editor-row') {
        syncDraftFromDom();
        draftExercises = moveItem(draftExercises, index, delta);
        renderEditorRows(getTrainingData());
      }
      if (action.dataset.routineAction === 'remove-editor-row') {
        syncDraftFromDom();
        draftExercises.splice(index, 1);
        renderEditorRows(getTrainingData());
      }
      if (action.dataset.routineAction === 'move-exercise') {
        updateSelectedRoutine((exercises) => moveItem(exercises, index, delta));
      }
      if (action.dataset.routineAction === 'remove-exercise') {
        const selected = getSelectedRoutine(data);
        const exercise = selected?.ejercicios?.[index];
        if (!exercise) return;
        const snapshot = JSON.stringify(exercise);
        confirmAction(`¿Quitar "${exercise.nombre}" de la rutina "${selected.nombre}"?`, () => {
          const current = getSelectedRoutine(getTrainingData());
          if (current?.id !== selected.id || JSON.stringify(current?.ejercicios?.[index]) !== snapshot) {
            throw new Error('La rutina cambió. Vuelve a seleccionar el ejercicio.');
          }
          updateSelectedRoutine((exercises) => exercises.filter((_, currentIndex) => currentIndex !== index));
        }, runAction);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    runAction(() => saveRoutine(event));
  });

  return { render };
}
