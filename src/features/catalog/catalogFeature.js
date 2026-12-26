/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra catalog, segun el nombre del modulo.
 */
import { matchesSearch, normalizeText } from '../../domain/text.js';
import { isTimedExercise, isUnilateralExercise } from '../../domain/workout.js';
import { OPEN_EXERCISE_MUSCLES } from '../../data/openExerciseMuscles.js';
import { createButton } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';
import { imageSourceForApp } from './exerciseMedia.js';
import { crearControlesFotoApp, resolverFotoApp } from '../../services/appMediaAndSync.js';

/** Crea el módulo de catálogo y conecta sus controles con las operaciones que recibe del registro central. */
export function createCatalogFeature({
  getTrainingData,
  saveTrainingData,
  searchOpenLibrary,
  downloadOpenImage,
  runAction
}) {
  const root = document.querySelector('[data-screen="ejercicios"]');
  const exerciseList = document.getElementById('catalog-exercise-list');
  const groupList = document.getElementById('catalog-group-list');
  const openLibraryPanel = document.getElementById('catalog-open-library-panel');
  const openLibraryForm = document.getElementById('catalog-open-library-form');
  const openLibraryMuscle = document.getElementById('catalog-open-library-muscle');
  const openLibrarySearchButton = document.getElementById('catalog-open-library-search');
  const openLibraryFilter = document.getElementById('catalog-open-library-filter');
  const openLibraryStatus = document.getElementById('catalog-open-library-status');
  const openLibraryResults = document.getElementById('catalog-open-library-results');
  const exerciseFilter = document.getElementById('catalog-muscle-filter');
  const exerciseDialog = document.getElementById('exercise-dialog');
  const exerciseForm = document.getElementById('exercise-form');
  const renameGroupDialog = document.getElementById('catalog-rename-group-dialog');
  const renameGroupForm = document.getElementById('catalog-rename-group-form');
  const renameGroupInput = document.getElementById('catalog-rename-group-input');
  let renamingGroupIndex = -1;
  let activeTab = 'exercises';
  let publicExercises = [];
  let publicResultsLoaded = false;
  let publicVisibleLimit = 40;
  let publicSearchId = 0;
  let startSoloWorkout = () => { throw new Error('El entrenamiento individual aún no está disponible.'); };
  const downloadingPublicImages = new Set();
  const failedPublicDownloads = new Set();

  /** Rellena el selector con los grupos admitidos por la biblioteca externa. */
  function renderOpenLibraryMuscles() {
    openLibraryMuscle.replaceChildren();
    OPEN_EXERCISE_MUSCLES.forEach((muscle) => {
      const option = document.createElement('option');
      option.value = muscle.id;
      option.textContent = muscle.label;
      openLibraryMuscle.append(option);
    });
    openLibraryMuscle.value = 'abs';
  }

  /** Dibuja una página de resultados y marca los ejercicios ya añadidos al catálogo. */
  function renderOpenLibraryResults(data = getTrainingData()) {
    openLibraryResults.replaceChildren();
    if (!publicResultsLoaded) {
      const prompt = document.createElement('p');
      prompt.className = 'muted';
      prompt.textContent = 'Selecciona un grupo muscular y pulsa «Buscar ejercicios».';
      openLibraryResults.append(prompt);
      return;
    }

    const query = openLibraryFilter.value;
    const matches = publicExercises.filter((exercise) => matchesSearch(
      `${exercise.nombre} ${exercise.musculo} ${exercise.notes}`,
      query
    ));
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'No hay ejercicios que coincidan con el filtro.';
      openLibraryResults.append(empty);
      return;
    }

    matches.slice(0, publicVisibleLimit).forEach((exercise) => {
      const row = document.createElement('article');
      row.className = 'item-row';
      const details = document.createElement('div');
      details.className = 'exercise-list-details';
      const image = document.createElement('img');
      image.src = exercise.image;
      image.alt = `${exercise.nombre} · ilustración del repositorio`;
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), { once: true });
      const thumbnail = document.createElement('div');
      thumbnail.className = 'ej-thumb-pair';
      thumbnail.append(image);
      details.append(thumbnail);

      const description = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = exercise.nombre;
      const metadata = document.createElement('div');
      metadata.className = 'muted';
      metadata.textContent = `${exercise.musculo} · ${exercise.provider}`;
      description.append(name, metadata);
      if (exercise.notes) {
        const notes = document.createElement('small');
        notes.className = 'exercise-notes';
        notes.textContent = exercise.notes;
        description.append(notes);
      }
      details.append(description);

      const alreadyAdded = data.exercises.some(
        (saved) => saved.bibliotecaAbiertaId === exercise.id
      );
      const downloading = downloadingPublicImages.has(exercise.id);
      const needsLinkFallback = failedPublicDownloads.has(exercise.id);
      const addButton = createButton(
        alreadyAdded
          ? 'Añadido'
          : downloading
            ? 'Descargando…'
            : needsLinkFallback
              ? 'Añadir solo enlace'
              : '⬇ Descargar a mi app',
        alreadyAdded ? 'btn-ghost-sm' : 'btn-pill',
        {
          'data-open-library-action': needsLinkFallback ? 'import-link' : 'import',
          'data-external-id': exercise.id,
          'aria-label': `${alreadyAdded ? 'Ya añadido' : 'Añadir'} ${exercise.nombre}`
        }
      );
      addButton.disabled = alreadyAdded || downloading;
      row.append(details, addButton);
      openLibraryResults.append(row);
    });

    const remaining = matches.length - Math.min(matches.length, publicVisibleLimit);
    if (remaining > 0) {
      const actions = document.createElement('div');
      actions.className = 'btn-row-2 mt-1';
      actions.append(
        createButton(`Ver 50 más (${matches.length - remaining} de ${matches.length})`, 'btn-outline-full', {
          'data-open-library-action': 'show-more'
        }),
        createButton(`Mostrar los ${remaining} restantes`, 'btn-ghost-sm', {
          'data-open-library-action': 'show-all'
        })
      );
      openLibraryResults.append(actions);
    }
  }

  /** Busca ejercicios solo cuando la persona solicita consultar el repositorio. */
  async function handleOpenLibrarySearch(event) {
    event.preventDefault();
    const requestId = ++publicSearchId;
    publicExercises = [];
    publicResultsLoaded = false;
    openLibraryFilter.value = '';
    openLibrarySearchButton.disabled = true;
    openLibraryFilter.disabled = true;
    openLibraryStatus.textContent = 'Consultando el repositorio abierto…';
    openLibraryResults.replaceChildren();

    try {
      const result = await searchOpenLibrary(openLibraryMuscle.value);
      if (requestId !== publicSearchId) return;
      publicExercises = result.exercises;
      publicResultsLoaded = true;
      publicVisibleLimit = 40;
      openLibraryFilter.value = '';
      openLibraryFilter.disabled = false;
      const skipped = result.skipped
        ? ` Se omitieron ${result.skipped} registros sin nombre o imagen válida.`
        : '';
      openLibraryStatus.textContent = `${publicExercises.length} ejercicios cargados desde ${result.provider}.${skipped}`;
      renderOpenLibraryResults();
    } catch (error) {
      if (requestId !== publicSearchId) return;
      const detail = error instanceof Error ? error.message : String(error);
      openLibraryStatus.textContent = `No se pudo consultar la biblioteca: ${detail}`;
      renderOpenLibraryResults();
    } finally {
      if (requestId === publicSearchId) openLibrarySearchButton.disabled = false;
    }
  }

  /** Añade un ejercicio y guarda su imagen localmente o conserva su enlace si se solicita. */
  async function importOpenLibraryExercise(externalId, downloadImage = true) {
    const exercise = publicExercises.find((item) => item.id === externalId);
    if (!exercise) throw new Error('El ejercicio seleccionado ya no está en los resultados.');

    let data = getTrainingData();
    if (data.exercises.some((item) => item.bibliotecaAbiertaId === exercise.id)) {
      openLibraryStatus.textContent = `"${exercise.nombre}" ya está en tu catálogo.`;
      renderOpenLibraryResults(data);
      return;
    }

    let image = exercise.image;
    if (downloadImage) {
      downloadingPublicImages.add(exercise.id);
      renderOpenLibraryResults(data);
      try {
        image = await downloadOpenImage(exercise.image);
        failedPublicDownloads.delete(exercise.id);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        failedPublicDownloads.add(exercise.id);
        openLibraryStatus.textContent = `No se pudo guardar la imagen de "${exercise.nombre}" localmente: ${detail} Puedes añadirlo solo con su enlace externo.`;
        return;
      } finally {
        downloadingPublicImages.delete(exercise.id);
        renderOpenLibraryResults(getTrainingData());
      }
    }

    data = getTrainingData();
    if (data.exercises.some((item) => item.bibliotecaAbiertaId === exercise.id)) {
      openLibraryStatus.textContent = `"${exercise.nombre}" ya está en tu catálogo.`;
      renderOpenLibraryResults(data);
      return;
    }

    const id = `ej-open-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    if (data.exercises.some((item) => item.id === id)) {
      throw new Error('No se pudo generar un identificador único para el ejercicio importado.');
    }
    const importedExercise = {
      id,
      nombre: exercise.nombre,
      disciplina: 'Hipertrofia',
      musculo: exercise.musculo,
      modo: 'bilateral',
      img1: image,
      img2: '',
      notas: exercise.notes,
      bibliotecaAbiertaId: exercise.id,
      bibliotecaAbiertaProveedor: exercise.provider,
      bibliotecaAbiertaUrl: exercise.image,
      bibliotecaImagenLocal: downloadImage
    };
    let saved = false;
    runAction(() => {
      saveTrainingData({ ...data, exercises: [importedExercise, ...data.exercises] });
      saved = true;
    });
    if (!saved) {
      failedPublicDownloads.add(exercise.id);
      openLibraryStatus.textContent = `No se pudo guardar "${exercise.nombre}" en este dispositivo. Puedes añadirlo solo con su enlace externo.`;
      renderOpenLibraryResults(getTrainingData());
      return;
    }
    failedPublicDownloads.delete(exercise.id);
    openLibraryStatus.textContent = downloadImage
      ? `"${exercise.nombre}" se añadió con su imagen guardada en este dispositivo.`
      : `"${exercise.nombre}" se añadió con una imagen enlazada a ${exercise.provider}; requiere conexión.`;
    renderOpenLibraryResults(getTrainingData());
  }

  /** Deriva los fallos inesperados de la importación asíncrona al aviso común. */
  function startOpenLibraryImport(externalId, downloadImage = true) {
    importOpenLibraryExercise(externalId, downloadImage).catch((error) => {
      runAction(() => { throw error; });
    });
  }

  function renderExerciseList(data) {
    const query = document.getElementById('catalog-search').value;
    const muscle = exerciseFilter.value;
    const matches = data.exercises.filter((exercise) => (
      matchesSearch(
        `${exercise.nombre} ${exercise.disciplina || ''} ${exercise.musculo || ''} ${exercise.notas || ''}`,
        query
      ) && (!muscle || exercise.musculo === muscle)
    ));

    exerciseList.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'No hay ejercicios coincidentes.';
      exerciseList.append(empty);
      return;
    }

    matches.forEach((exercise) => {
      const row = document.createElement('div');
      row.className = 'item-row';

      const details = document.createElement('div');
      details.className = 'exercise-list-details';

      const images = ['img1', 'img2'].map((slot) => {
        const original = String(exercise[slot] || '').trim();
        const fixed = original && !original.startsWith('data:image/') ? imageSourceForApp(original) : '';
        const legacy = original.startsWith('data:image/') ? original : '';
        return resolverFotoApp({ database: data.database, modulo: 'ejercicios', id: exercise.id, slot, fotoFija: fixed, fotoLegada: legacy });
      }).filter(Boolean);
      if (images.length) {
        const thumbs = document.createElement('div');
        thumbs.className = 'ej-thumb-pair';
        images.forEach((source, index) => {
          const image = document.createElement('img');
          image.src = source;
          image.alt = `${exercise.nombre} · imagen ${index + 1}`;
          image.loading = 'lazy';
          image.addEventListener('error', () => image.remove(), { once: true });
          thumbs.append(image);
        });
        details.append(thumbs);
      }

      const description = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = exercise.nombre;
      const metadata = document.createElement('div');
      metadata.className = 'muted';
      const source = exercise.bibliotecaAbiertaProveedor
        ? ` · ${exercise.bibliotecaAbiertaProveedor}`
        : '';
      const exerciseMode = isTimedExercise(exercise)
        ? 'Por tiempo'
        : (isUnilateralExercise(exercise) ? 'Unilateral · dos lados' : 'Bilateral');
      metadata.textContent = `${exercise.disciplina || 'General'} · ${exercise.musculo || 'General'} · ${exerciseMode}${source}`;
      description.append(name, metadata);
      if (exercise.notas) {
        const notes = document.createElement('small');
        notes.className = 'exercise-notes';
        notes.textContent = exercise.notas;
        description.append(notes);
      }
      details.append(description);

      const photoEditor = document.createElement('details');
      photoEditor.className = 'catalog-photo-editor';
      const photoSummary = document.createElement('summary');
      photoSummary.textContent = 'Añadir o cambiar fotos';
      photoEditor.append(photoSummary);
      ['img1', 'img2'].forEach((slot) => {
        const original = String(exercise[slot] || '').trim();
        const fixed = original && !original.startsWith('data:image/') ? imageSourceForApp(original) : '';
        const legacy = original.startsWith('data:image/') ? original : '';
        photoEditor.append(crearControlesFotoApp({
          modulo: 'ejercicios', id: exercise.id, slot, database: data.database,
          fotoFija: fixed, fotoLegada: legacy,
          removeLegacy: () => {
            const current = getTrainingData();
            const exercises = current.exercises.map((item) => item.id === exercise.id ? { ...item, [slot]: '' } : item);
            saveTrainingData({ ...current, exercises });
          },
          alt: `${exercise.nombre}, ${slot === 'img1' ? 'foto 1' : 'foto 2'}`,
          runAction,
          onChange: () => renderExerciseList(getTrainingData()),
          className: 'app-photo-controls catalog-photo-slot'
        }));
      });
      details.append(photoEditor);

      const actions = document.createElement('div');
      actions.className = 'exercise-row-actions';
      actions.append(
        createButton('▶ Reps', 'btn-pill', { 'data-catalog-action': 'run-solo', 'data-id': exercise.id, 'data-mode': 'reps', 'aria-label': `Realizar ${exercise.nombre} por repeticiones` }),
        createButton('⏱ Tiempo', 'btn-ghost-sm', { 'data-catalog-action': 'run-solo', 'data-id': exercise.id, 'data-mode': 'tiempo', 'aria-label': `Realizar ${exercise.nombre} por tiempo` }),
        createButton('✎', 'btn-ghost-sm', {
          'data-catalog-action': 'edit-exercise',
          'data-id': exercise.id,
          'aria-label': `Editar ${exercise.nombre}`
        }),
        createButton('🗑', 'btn-ghost-sm', {
          'data-catalog-action': 'delete-exercise',
          'data-id': exercise.id,
          'aria-label': `Eliminar ${exercise.nombre}`
        })
      );
      row.append(details, actions);
      exerciseList.append(row);
    });
  }

  function renderGroupList(data) {
    groupList.replaceChildren();
    data.groups.forEach((group, index) => {
      const row = document.createElement('div');
      row.className = 'item-row';
      const label = document.createElement('strong');
      label.textContent = group;
      const actions = document.createElement('div');
      actions.className = 'exercise-row-actions';
      actions.append(
        createButton('✎ Renombrar', 'btn-ghost-sm', {
          'data-group-action': 'rename',
          'data-index': String(index)
        }),
        createButton('🗑', 'btn-ghost-sm', {
          'data-group-action': 'delete',
          'data-index': String(index),
          'aria-label': `Eliminar ${group}`
        })
      );
      row.append(label, actions);
      groupList.append(row);
    });
  }

  /** Abre el catálogo con el filtro muscular recibido desde el Atlas. */
  function filterByMuscle(muscle) {
    const data = getTrainingData();
    document.getElementById('catalog-search').value = '';
    setTab('exercises');
    setGroupOptions(data, muscle);
    renderExerciseList(data);
  }

  function setGroupOptions(data, selectedMuscle = '', selectedExerciseMuscle = '') {
    exerciseFilter.replaceChildren();
    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = 'Todos los grupos';
    exerciseFilter.append(allOption);

    data.groups.forEach((group) => {
      const option = document.createElement('option');
      option.value = group;
      option.textContent = group;
      exerciseFilter.append(option);
    });

    if (selectedMuscle && !data.groups.includes(selectedMuscle)) {
      const option = document.createElement('option');
      option.value = selectedMuscle;
      option.textContent = selectedMuscle;
      exerciseFilter.append(option);
    }
    exerciseFilter.value = selectedMuscle;

    const editMuscle = document.getElementById('exercise-muscle');
    const editSelection = selectedExerciseMuscle || editMuscle.value;
    editMuscle.replaceChildren();
    data.groups.forEach((group) => {
      const option = document.createElement('option');
      option.value = group;
      option.textContent = group;
      editMuscle.append(option);
    });
    if (editSelection && !data.groups.includes(editSelection)) {
      const option = document.createElement('option');
      option.value = editSelection;
      option.textContent = editSelection;
      editMuscle.append(option);
    }
    if (editSelection) editMuscle.value = editSelection;
  }

  function openExerciseEditor(id = '') {
    const data = getTrainingData();
    const exercise = data.exercises.find((item) => item.id === id);
    exerciseForm.reset();
    document.getElementById('exercise-id').value = exercise?.id || '';
    document.getElementById('exercise-dialog-title').textContent =
      exercise ? 'Modificar ejercicio' : 'Nuevo ejercicio';
    setGroupOptions(
      data,
      exerciseFilter.value,
      exercise?.musculo || data.groups[0] || 'General'
    );
    document.getElementById('exercise-name').value = exercise?.nombre || '';
    document.getElementById('exercise-discipline').value = exercise?.disciplina || 'Hipertrofia';
    document.getElementById('exercise-mode').value = isTimedExercise(exercise) ? 'tiempo' : 'reps';
    document.getElementById('exercise-unilateral').checked = isUnilateralExercise(exercise);
    document.getElementById('exercise-image-1').value = exercise?.img1 || '';
    document.getElementById('exercise-image-2').value = exercise?.img2 || '';
    document.getElementById('exercise-notes').value = exercise?.notas || '';
    exerciseDialog.showModal();
  }

  function setTab(tab) {
    activeTab = tab;
    const exercisesPanel = document.getElementById('catalog-exercises-panel');
    const groupsPanel = document.getElementById('catalog-groups-panel');
    openLibraryPanel.hidden = tab !== 'open-library';
    exercisesPanel.hidden = tab !== 'exercises';
    groupsPanel.hidden = tab !== 'groups';
    root.querySelectorAll('[data-catalog-tab]').forEach((button) => {
      button.classList.toggle('active', button.dataset.catalogTab === tab);
    });
  }

  function handleExerciseSubmit(event) {
    event.preventDefault();
    if (!exerciseForm.reportValidity()) return;

    const data = getTrainingData();
    const id = document.getElementById('exercise-id').value;
    const timed = document.getElementById('exercise-mode').value === 'tiempo';
    const unilateral = document.getElementById('exercise-unilateral').checked;
    const item = {
      id: id || `ej-${Date.now()}`,
      nombre: document.getElementById('exercise-name').value.trim(),
      disciplina: document.getElementById('exercise-discipline').value.trim() || 'General',
      musculo: document.getElementById('exercise-muscle').value || 'General',
      modo: unilateral ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
      tipo: timed ? 'tiempo' : 'reps',
      img1: document.getElementById('exercise-image-1').value.trim(),
      img2: document.getElementById('exercise-image-2').value.trim(),
      notas: document.getElementById('exercise-notes').value.trim()
    };
    const exercises = [...data.exercises];
    const index = exercises.findIndex((exercise) => exercise.id === id);
    if (index >= 0) exercises[index] = { ...exercises[index], ...item };
    else exercises.unshift(item);

    saveTrainingData({ ...data, exercises });
    exerciseDialog.close();
  }

  function addGroup() {
    const input = document.getElementById('catalog-new-group');
    const name = input.value.trim();
    if (!name) {
      input.focus();
      return;
    }

    const data = getTrainingData();
    if (data.groups.some((group) => normalizeText(group) === normalizeText(name))) {
      throw new Error('Ese grupo muscular ya existe.');
    }
    saveTrainingData({ ...data, groups: [...data.groups, name] });
    input.value = '';
  }

  function applyGroupRename(index, rawName) {
    const data = getTrainingData();
    const current = data.groups[index];
    if (current === undefined) return;
    const name = String(rawName ?? '').trim();
    if (!name || name === current) return;
    if (data.groups.some((group, i) => i !== index && normalizeText(group) === normalizeText(name))) {
      throw new Error('Ese grupo muscular ya existe.');
    }

    const groups = [...data.groups];
    groups[index] = name;
    const exercises = data.exercises.map((exercise) => (
      exercise.musculo === current ? { ...exercise, musculo: name } : exercise
    ));
    const routines = data.routines.map((routine) => ({
      ...routine,
      ejercicios: Array.isArray(routine.ejercicios)
        ? routine.ejercicios.map((exercise) => (
            exercise.musculo === current ? { ...exercise, musculo: name } : exercise
          ))
        : routine.ejercicios
    }));
    saveTrainingData({ ...data, groups, exercises, routines });
  }

  function renameGroup(index) {
    const data = getTrainingData();
    const current = data.groups[index];
    if (current === undefined) return;
    if (renameGroupDialog && renameGroupInput && typeof renameGroupDialog.showModal === 'function') {
      renamingGroupIndex = index;
      renameGroupInput.value = current;
      renameGroupDialog.showModal();
      renameGroupInput.focus();
      renameGroupInput.select?.();
      return;
    }
    const answer = window.prompt('Nuevo nombre para el grupo muscular:', current);
    if (answer !== null) applyGroupRename(index, answer);
  }

  function deleteGroup(index) {
    const data = getTrainingData();
    if (data.groups.length <= 1) throw new Error('Debe quedar al menos un grupo.');
    const group = data.groups[index];
    if (group === undefined) return;
    confirmAction(`¿Eliminar el grupo "${group}"?`, () => {
      const current = getTrainingData();
      if (current.groups.length <= 1 || current.groups[index] !== group) throw new Error('El grupo cambió. Vuelve a seleccionarlo.');
      saveTrainingData({
        ...current,
        groups: current.groups.filter((_, currentIndex) => currentIndex !== index)
      });
    }, runAction);
  }

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const tab = event.target.closest('[data-catalog-tab]');
    if (tab) {
      setTab(tab.dataset.catalogTab);
      return;
    }

    const openLibraryAction = event.target.closest('[data-open-library-action]');
    if (openLibraryAction) {
      runAction(() => {
        if (openLibraryAction.dataset.openLibraryAction === 'import') {
          startOpenLibraryImport(openLibraryAction.dataset.externalId);
        }
        if (openLibraryAction.dataset.openLibraryAction === 'import-link') {
          startOpenLibraryImport(openLibraryAction.dataset.externalId, false);
        }
        if (openLibraryAction.dataset.openLibraryAction === 'show-more') {
          publicVisibleLimit += 50;
          renderOpenLibraryResults();
        }
        if (openLibraryAction.dataset.openLibraryAction === 'show-all') {
          publicVisibleLimit = publicExercises.length;
          renderOpenLibraryResults();
        }
      });
      return;
    }

    const action = event.target.closest('[data-catalog-action]');
    if (action) {
      runAction(() => {
        if (action.dataset.catalogAction === 'new-exercise') openExerciseEditor();
        if (action.dataset.catalogAction === 'run-solo') startSoloWorkout(action.dataset.id, action.dataset.mode);
        if (action.dataset.catalogAction === 'edit-exercise') openExerciseEditor(action.dataset.id);
        if (action.dataset.catalogAction === 'delete-exercise') {
          confirmAction('¿Eliminar este ejercicio de tu lista?', () => {
            const data = getTrainingData();
            if (!data.exercises.some((exercise) => exercise.id === action.dataset.id)) throw new Error('El ejercicio ya no está disponible.');
            saveTrainingData({
              ...data,
              exercises: data.exercises.filter((exercise) => exercise.id !== action.dataset.id)
            });
          }, runAction);
        }
        if (action.dataset.catalogAction === 'close-exercise') exerciseDialog.close();
      });
      return;
    }

    const groupAction = event.target.closest('[data-group-action]');
    if (groupAction) {
      const index = Number(groupAction.dataset.index);
      runAction(() => {
        if (groupAction.dataset.groupAction === 'rename') renameGroup(index);
        if (groupAction.dataset.groupAction === 'delete') deleteGroup(index);
      });
    }
  });

  document.getElementById('catalog-search').addEventListener('input', () => {
    runAction(() => renderExerciseList(getTrainingData()));
  });
  exerciseFilter.addEventListener('change', () => {
    runAction(() => renderExerciseList(getTrainingData()));
  });
  openLibraryForm.addEventListener('submit', handleOpenLibrarySearch);
  openLibraryFilter.addEventListener('input', () => {
    runAction(() => renderOpenLibraryResults());
  });
  document.getElementById('catalog-group-form').addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(addGroup);
  });
  exerciseForm.addEventListener('submit', (event) => runAction(() => handleExerciseSubmit(event)));
  renameGroupDialog?.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-catalog-action="close-rename-group"]')) {
      renameGroupDialog.close();
    }
  });
  renameGroupForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      if (renamingGroupIndex < 0) return;
      applyGroupRename(renamingGroupIndex, renameGroupInput.value);
      renamingGroupIndex = -1;
      renameGroupDialog.close();
    });
  });
  renderOpenLibraryMuscles();

  return {
    render(data) {
      setGroupOptions(data, exerciseFilter.value);
      renderExerciseList(data);
      renderOpenLibraryResults(data);
      renderGroupList(data);
      setTab(activeTab);
    },
    filterByMuscle,
    setSoloWorkoutStarter(starter) {
      startSoloWorkout = starter;
    }
  };
}
