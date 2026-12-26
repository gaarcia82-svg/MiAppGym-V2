/**
 * Pantalla a pantalla completa "Modo de edición" de rutinas de Hipertrofia
 * con cabecera azul editable, selector múltiple de ejercicios y reordenación táctil.
 */
import { formatExerciseTitleWithEquipment, inferEquipment } from './hypertrophyDomain.js';
import { buildExerciseThumb } from './hypertrophyCatalog.js';
import { isTimedExercise, isUnilateralExercise } from '../../domain/workout.js';
import { createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

export function createHypertrophyEditor({
  root,
  runAction,
  getTrainingData,
  saveTrainingData,
  pickerSheet,
  onSaved
}) {
  const overlay = createElement('section', 'hy-editor-overlay');
  overlay.hidden = true;
  overlay.setAttribute('aria-label', 'Modo de edición de rutina');

  const header = createElement('header', 'hy-editor-header');
  const backBtn = createElement('button', 'hy-editor-back', '←');
  backBtn.type = 'button';
  backBtn.setAttribute('aria-label', 'Salir del modo de edición');

  const titleWrap = createElement('div', 'hy-editor-title-wrap');
  const nameRow = createElement('div', 'hy-editor-name-row');
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.className = 'hy-editor-name-input';
  nameInput.maxLength = 100;
  nameInput.placeholder = 'Nuevo entrenamiento';
  nameInput.setAttribute('aria-label', 'Nombre de la rutina');
  const pencil = createElement('span', '', '✎');
  pencil.setAttribute('aria-hidden', 'true');
  nameRow.append(nameInput, pencil);
  titleWrap.append(nameRow, createElement('span', 'hy-editor-sub', 'Modo de edición'));

  const saveBtn = createElement('button', 'hy-editor-save', 'Guardar');
  saveBtn.type = 'button';
  header.append(backBtn, titleWrap, saveBtn);

  const body = createElement('div', 'hy-editor-body');
  const addBtn = createElement('button', 'hy-add-big-btn', '＋ Añadir ejercicios');
  addBtn.type = 'button';

  const list = createElement('div', '');
  const infoBanner = createElement(
    'div',
    'hy-info-banner',
    'ⓘ Arrastra para reordenar · La plantilla base se conserva al editar en vivo'
  );
  const deleteRoutineBtn = createElement('button', 'btn-outline-full mt-1', '🗑️ Eliminar esta rutina');
  deleteRoutineBtn.type = 'button';
  deleteRoutineBtn.style.color = '#DC2626';
  deleteRoutineBtn.hidden = true;

  body.append(addBtn, list, infoBanner, deleteRoutineBtn);
  overlay.append(header, body);
  root.append(overlay);

  let editingRoutineId = null;
  let draftExercises = [];
  let drag = null;

  function renderDraftList() {
    list.replaceChildren();
    if (!draftExercises.length) {
      const empty = createElement('div', 'hy-card');
      empty.append(createElement('p', 'muted', 'Todavía no hay ejercicios en esta rutina. Pulsa "+ Añadir ejercicios" para elegir varios de golpe.'));
      list.append(empty);
      return;
    }

    const currentDb = getTrainingData?.()?.database ?? null;
    draftExercises.forEach((exercise, index) => {
      const timed = isTimedExercise(exercise);
      const unilateral = isUnilateralExercise(exercise);
      const restSec = Math.max(0, Number(exercise.descansoSeg) || 90);

      const card = createElement('article', 'hy-editor-card');
      card.dataset.draftIndex = String(index);

      const top = createElement('div', 'hy-editor-card-top');
      const grip = createElement('button', 'hy-drag-grip', '⠿');
      grip.type = 'button';
      grip.dataset.editorAction = 'drag';
      grip.dataset.index = String(index);
      grip.setAttribute('aria-label', `Arrastrar ${exercise.nombre} para reordenar`);

      const thumb = buildExerciseThumb(exercise, 'hy-thumb', currentDb);
      const info = createElement('div', '');
      info.append(
        createElement('strong', '', formatExerciseTitleWithEquipment(exercise)),
        createElement('div', 'muted', `${exercise.musculo || 'General'} · Descanso ${restSec} s`)
      );

      const delBtn = createElement('button', 'btn-ghost-sm', '🗑️');
      delBtn.type = 'button';
      delBtn.style.color = '#DC2626';
      delBtn.dataset.editorAction = 'remove';
      delBtn.dataset.index = String(index);
      delBtn.setAttribute('aria-label', `Eliminar ${exercise.nombre}`);

      top.append(grip, thumb, info, delBtn);

      const bottom = createElement('div', 'hy-editor-card-bottom');
      const inputs = createElement('div', 'hy-editor-mini-inputs');

      const setsInput = document.createElement('input');
      setsInput.type = 'number';
      setsInput.min = '1';
      setsInput.max = '20';
      setsInput.value = String(Math.max(1, Number(exercise.series) || 3));
      setsInput.dataset.editorField = 'series';
      setsInput.dataset.index = String(index);
      setsInput.setAttribute('aria-label', `Series de ${exercise.nombre}`);

      const repsInput = document.createElement('input');
      repsInput.type = 'number';
      repsInput.min = '1';
      repsInput.max = '3600';
      repsInput.value = String(Math.max(1, Number(exercise.reps) || (timed ? 40 : 10)));
      repsInput.dataset.editorField = 'reps';
      repsInput.dataset.index = String(index);
      repsInput.setAttribute('aria-label', `${timed ? 'Segundos' : 'Repeticiones'} de ${exercise.nombre}`);

      const restInput = document.createElement('input');
      restInput.type = 'number';
      restInput.min = '0';
      restInput.max = '600';
      restInput.step = '5';
      restInput.value = String(restSec);
      restInput.dataset.editorField = 'descansoSeg';
      restInput.dataset.index = String(index);
      restInput.setAttribute('aria-label', `Descanso en segundos de ${exercise.nombre}`);

      inputs.append(
        setsInput,
        createElement('span', 'muted', 'series ×'),
        repsInput,
        createElement('span', 'muted', timed ? 's' : 'reps'),
        createElement('span', 'muted', '· Desc.'),
        restInput,
        createElement('span', 'muted', 's')
      );

      const chips = createElement('div', 'hy-routine-footer-actions');
      const latChip = createElement('button', `hy-chip${unilateral ? '' : ' hy-chip-muted'}`, unilateral ? 'Unilateral (Izq/Der)' : 'Bilateral');
      latChip.type = 'button';
      latChip.dataset.editorAction = 'toggle-unilateral';
      latChip.dataset.index = String(index);

      const modeChip = createElement('button', 'hy-chip', timed ? 'Por tiempo' : 'Por repeticiones');
      modeChip.type = 'button';
      modeChip.dataset.editorAction = 'toggle-mode';
      modeChip.dataset.index = String(index);

      chips.append(latChip, modeChip);
      bottom.append(inputs, chips);

      card.append(top, bottom);
      list.append(card);
    });
  }

  function close() {
    overlay.hidden = true;
    editingRoutineId = null;
    draftExercises = [];
  }

  function saveRoutine() {
    const name = nameInput.value.trim();
    if (!name) throw new Error('Escribe un nombre para la rutina.');
    const data = getTrainingData();
    const cleaned = draftExercises.map((ex) => {
      const timed = isTimedExercise(ex);
      const unilateral = isUnilateralExercise(ex);
      return {
        catalogExerciseId: ex.catalogExerciseId || ex.id || undefined,
        nombre: String(ex.nombre || 'Ejercicio').trim(),
        musculo: ex.musculo || 'General',
        equipo: inferEquipment(ex),
        series: Math.max(1, Math.min(20, Math.round(Number(ex.series) || 3))),
        reps: Math.max(1, Math.min(3600, Math.round(Number(ex.reps) || (timed ? 40 : 10)))),
        peso: timed ? 0 : Math.max(0, Number(ex.peso) || 0),
        descansoSeg: Math.max(0, Math.min(600, Math.round(Number(ex.descansoSeg) || 90))),
        tipo: timed ? 'tiempo' : 'reps',
        modo: unilateral ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
        unilateral,
        img1: ex.img1 || '',
        img2: ex.img2 || ''
      };
    });

    let nextRoutines;
    let savedId = editingRoutineId;
    if (editingRoutineId) {
      nextRoutines = data.routines.map((r) => (r.id === editingRoutineId ? { ...r, nombre: name, ejercicios: cleaned } : r));
    } else {
      savedId = globalThis.crypto?.randomUUID?.()
        ? `rut-${globalThis.crypto.randomUUID()}`
        : `rut-${Date.now()}`;
      nextRoutines = [{ id: savedId, nombre: name, completada: 0, kgTotales: 0, ejercicios: cleaned }, ...data.routines];
    }

    saveTrainingData({ ...data, routines: nextRoutines });
    close();
    onSaved?.(savedId);
  }

  backBtn.addEventListener('click', close);
  saveBtn.addEventListener('click', () => runAction(saveRoutine));
  addBtn.addEventListener('click', () => runAction(() => pickerSheet.open()));

  deleteRoutineBtn.addEventListener('click', () => {
    if (!editingRoutineId) return;
    const data = getTrainingData();
    const target = data.routines.find((r) => r.id === editingRoutineId);
    confirmAction(`¿Eliminar la rutina "${target?.nombre || ''}"?`, () => {
      const next = data.routines.filter((r) => r.id !== editingRoutineId);
      saveTrainingData({ ...data, routines: next });
      close();
      onSaved?.('');
    }, runAction);
  });

  list.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-editor-action]');
    if (!btn) return;
    const index = Number(btn.dataset.index);
    const action = btn.dataset.editorAction;
    if (!Number.isInteger(index) || !draftExercises[index]) return;

    if (action === 'remove') {
      draftExercises.splice(index, 1);
      renderDraftList();
    } else if (action === 'toggle-mode') {
      const ex = draftExercises[index];
      const nextTimed = !isTimedExercise(ex);
      ex.tipo = nextTimed ? 'tiempo' : 'reps';
      ex.modo = isUnilateralExercise(ex) ? 'unilateral' : (nextTimed ? 'tiempo' : 'bilateral');
      ex.reps = nextTimed ? 40 : 10;
      renderDraftList();
    } else if (action === 'toggle-unilateral') {
      const ex = draftExercises[index];
      const nextUni = !isUnilateralExercise(ex);
      ex.unilateral = nextUni;
      ex.modo = nextUni ? 'unilateral' : (isTimedExercise(ex) ? 'tiempo' : 'bilateral');
      renderDraftList();
    }
  });

  list.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.dataset.editorField) return;
    const index = Number(input.dataset.index);
    const ex = draftExercises[index];
    if (!ex) return;
    const field = input.dataset.editorField;
    const num = Math.max(field === 'descansoSeg' ? 0 : 1, Math.round(Number(input.value) || 0));
    ex[field] = num;
    if (field === 'descansoSeg') renderDraftList();
  });

  // Reordenar ejercicios arrastrando desde el icono de 6 puntos (sin bloquear scroll normal)
  function clearDropIndicators() {
    list.querySelectorAll('.hy-drop-before, .hy-drop-after').forEach((el) => {
      el.classList.remove('hy-drop-before', 'hy-drop-after');
    });
  }

  list.addEventListener('pointerdown', (event) => {
    if (drag || !event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return;
    const grip = event.target.closest('[data-editor-action="drag"]');
    const card = grip?.closest('.hy-editor-card');
    if (!grip || !card) return;
    const fromIndex = Number(card.dataset.draftIndex);
    drag = { grip, card, fromIndex, toIndex: fromIndex, placement: 'before', pointerId: event.pointerId, startY: event.clientY, active: false };
    grip.setPointerCapture?.(event.pointerId);
  });

  list.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.active && Math.abs(event.clientY - drag.startY) >= 6) {
      drag.active = true;
      drag.card.classList.add('hy-dragging');
    }
    if (!drag.active) return;
    clearDropIndicators();
    for (const candidate of list.querySelectorAll('.hy-editor-card')) {
      if (candidate === drag.card) continue;
      const rect = candidate.getBoundingClientRect();
      if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
        drag.toIndex = Number(candidate.dataset.draftIndex);
        drag.placement = event.clientY < (rect.top + rect.bottom) / 2 ? 'before' : 'after';
        candidate.classList.add(drag.placement === 'before' ? 'hy-drop-before' : 'hy-drop-after');
        break;
      }
    }
  });

  function finishDrag(commit) {
    if (!drag) return;
    const cur = drag;
    drag = null;
    cur.card.classList.remove('hy-dragging');
    clearDropIndicators();
    if (cur.grip.hasPointerCapture?.(cur.pointerId)) cur.grip.releasePointerCapture(cur.pointerId);
    if (commit && cur.active && cur.fromIndex !== cur.toIndex) {
      const [moved] = draftExercises.splice(cur.fromIndex, 1);
      let insertAt = cur.toIndex;
      if (cur.fromIndex < cur.toIndex) insertAt -= 1;
      if (cur.placement === 'after') insertAt += 1;
      draftExercises.splice(Math.max(0, Math.min(draftExercises.length, insertAt)), 0, moved);
      renderDraftList();
    }
  }

  list.addEventListener('pointerup', (event) => { if (drag?.pointerId === event.pointerId) finishDrag(true); });
  list.addEventListener('pointercancel', (event) => { if (drag?.pointerId === event.pointerId) finishDrag(false); });

  return {
    open(routine = null) {
      editingRoutineId = routine?.id || null;
      nameInput.value = routine?.nombre || 'Nuevo entrenamiento';
      draftExercises = Array.isArray(routine?.ejercicios)
        ? routine.ejercicios.map((ex) => ({ ...ex }))
        : [];
      deleteRoutineBtn.hidden = !editingRoutineId;
      renderDraftList();
      overlay.hidden = false;
    },
    appendExercises(selectedCatalogExercises) {
      selectedCatalogExercises.forEach((ex) => {
        const timed = isTimedExercise(ex);
        const unilateral = isUnilateralExercise(ex);
        draftExercises.push({
          catalogExerciseId: ex.id,
          nombre: ex.nombre,
          musculo: ex.musculo || 'General',
          equipo: inferEquipment(ex),
          series: 3,
          reps: timed ? 40 : 10,
          peso: 0,
          descansoSeg: 90,
          tipo: timed ? 'tiempo' : 'reps',
          modo: unilateral ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
          unilateral,
          img1: ex.img1 || '',
          img2: ex.img2 || ''
        });
      });
      renderDraftList();
    },
    isOpen: () => !overlay.hidden,
    close,
    destroy() {
      overlay.remove();
    }
  };
}
