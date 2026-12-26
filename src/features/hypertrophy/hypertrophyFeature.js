/**
 * Controlador principal del módulo Hipertrofia (estética Leap Fitness):
 * 4 pestañas (Personalizado, Planes, Ejercicios, Informe), edición a pantalla completa,
 * vista previa de rutinas, catálogo y progreso conectado a datos reales.
 */
import {
  HYPERTROPHY_PLANS,
  formatExerciseTitleWithEquipment,
  formatRoutineExerciseCompact,
  getInitials,
  getRoutineBadgeColor
} from './hypertrophyDomain.js';
import { ensureHypertrophyStyles } from './hypertrophyStyles.js';
import {
  createExerciseDetailDialog,
  createExercisePickerSheet,
  createNewExerciseDialog,
  renderHypertrophyCatalogTab
} from './hypertrophyCatalog.js';
import { createHypertrophyEditor } from './hypertrophyEditor.js';
import { createHypertrophyReportController } from './hypertrophyReport.js';
import { createElement } from '../../ui/dom.js';
import { getActiveScreen, onScreenChange } from '../../ui/navigation.js';
import { showToast } from '../../ui/toast.js';

const TABS = [
  { id: 'custom', label: 'Personalizado' },
  { id: 'plans', label: 'Planes' },
  { id: 'exercises', label: 'Ejercicios' },
  { id: 'report', label: 'Informe' }
];

export function createHypertrophyFeature({
  getTrainingData,
  saveTrainingData,
  getDatabase,
  saveWeight,
  startWorkout,
  startSoloWorkout,
  startPlanWorkout,
  runAction
}) {
  const root = document.getElementById('view-rutinas');
  if (!root) return { render() {}, onHide() {}, destroy() {} };

  ensureHypertrophyStyles();

  // Oculta la barra superior genérica de la app únicamente dentro de Hipertrofia
  function syncTopbarVisibility(screenId = getActiveScreen()) {
    document.body.classList.toggle('hypertrophy-view-active', screenId === 'rutinas' || screenId === 'entreno-vivo');
  }
  const unsubscribeScreen = onScreenChange(({ current }) => {
    syncTopbarVisibility(current);
    if (current !== 'rutinas' && editor.isOpen()) editor.close();
  });
  syncTopbarVisibility();

  // Estructura principal encapsulada
  root.replaceChildren();
  const topbar = createElement('header', 'hy-topbar');
  const topRow = createElement('div', 'hy-topbar-row');
  const backBtn = createElement('button', 'hy-back-btn', '← Inicio');
  backBtn.type = 'button';
  backBtn.dataset.navigate = 'inicio';

  const heading = createElement('h2', 'hy-title', 'Hipertrofia');
  heading.id = 'rutinas-title';
  topRow.append(backBtn, heading, createElement('span', '', ''));

  const tabsBar = createElement('nav', 'hy-tabs');
  tabsBar.setAttribute('aria-label', 'Secciones de Hipertrofia');
  const tabButtons = {};
  TABS.forEach((tab) => {
    const btn = createElement('button', 'hy-tab-btn', tab.label);
    btn.type = 'button';
    btn.dataset.hyTab = tab.id;
    tabButtons[tab.id] = btn;
    tabsBar.append(btn);
  });
  topbar.append(topRow, tabsBar);

  const content = createElement('div', 'hy-content');
  const fabBtn = createElement('button', 'hy-fab', '＋ NUEVO');
  fabBtn.type = 'button';
  fabBtn.dataset.hyAction = 'fab';

  root.append(topbar, content, fabBtn);

  let activeTab = 'custom';
  const expandedRoutineIds = new Set();
  const catalogFilter = { query: '', muscle: 'ALL', equipment: 'Todos' };
  let latestTrainingData = getTrainingData();

  const pickerSheet = createExercisePickerSheet({
    root,
    getTrainingData,
    getDatabase,
    onConfirmSelection(selected) {
      editor.appendExercises(selected);
    }
  });

  const editor = createHypertrophyEditor({
    root,
    runAction,
    getTrainingData,
    saveTrainingData,
    pickerSheet,
    onSaved() {
      render(getTrainingData());
      showToast('✓ Rutina guardada');
    }
  });

  const newExerciseDialog = createNewExerciseDialog({
    root,
    getTrainingData,
    saveTrainingData,
    runAction,
    onSaved() {
      render(getTrainingData());
    }
  });

  const exerciseDetailDialog = createExerciseDetailDialog({
    root,
    getDatabase,
    runAction,
    onPhotoChanged() {
      render(getTrainingData());
    },
    onStartSolo(exerciseId, mode) {
      runAction(() => startSoloWorkout(exerciseId, mode));
    }
  });

  const reportController = createHypertrophyReportController({
    root,
    runAction,
    saveWeight,
    onUpdated() {
      render(getTrainingData());
    }
  });

  function renderCustomTab() {
    content.replaceChildren();
    content.append(createElement('p', 'hy-section-kicker', 'PERSONALIZADO'));

    const routines = latestTrainingData.routines || [];
    if (!routines.length) {
      const empty = createElement('div', 'hy-card');
      empty.append(
        createElement('strong', '', 'Aún no tienes rutinas creadas'),
        createElement('p', 'muted', 'Pulsa "+ NUEVO" para crear tu primera rutina o copia una desde la pestaña Planes.')
      );
      content.append(empty);
      return;
    }

    routines.forEach((routine) => {
      const exercises = Array.isArray(routine.ejercicios) ? routine.ejercicios : [];
      const expanded = expandedRoutineIds.has(routine.id);
      const visible = expanded ? exercises : exercises.slice(0, 3);

      const card = createElement('article', 'hy-card');
      const head = createElement('div', 'hy-routine-head');
      const titleBox = createElement('div', '');
      titleBox.append(
        createElement('h3', 'hy-routine-name', routine.nombre || 'Rutina sin nombre'),
        createElement('p', 'hy-routine-sub', `${exercises.length} ${exercises.length === 1 ? 'ejercicio' : 'ejercicios'}`)
      );
      const avatar = createElement('div', 'hy-avatar', getInitials(routine.nombre, 'RT'));
      avatar.style.background = getRoutineBadgeColor(routine.id || routine.nombre);
      head.append(titleBox, avatar);

      const previewList = createElement('div', 'hy-preview-list');
      if (!exercises.length) {
        previewList.append(createElement('p', 'muted', 'Sin ejercicios todavía. Pulsa Editar para añadirlos.'));
      } else {
        visible.forEach((exercise) => {
          const row = createElement('div', 'hy-preview-row');
          row.append(
            createElement('span', '', formatExerciseTitleWithEquipment(exercise)),
            createElement('span', 'hy-preview-scheme', formatRoutineExerciseCompact(exercise))
          );
          previewList.append(row);
        });
      }

      const footer = createElement('div', 'hy-routine-footer');
      const leftActions = createElement('div', 'hy-routine-footer-actions');
      const startBtn = createElement('button', 'hy-pill-primary', '▶ Iniciar');
      startBtn.type = 'button';
      startBtn.dataset.hyStartRoutine = routine.id;

      const editBtn = createElement('button', 'hy-pill-soft', '✎ Editar');
      editBtn.type = 'button';
      editBtn.dataset.hyEditRoutine = routine.id;
      leftActions.append(startBtn, editBtn);

      const toggleBtn = createElement(
        'button',
        'hy-link-btn',
        exercises.length > 3 ? (expanded ? 'Ver menos' : 'Ver todos') : '✎ Ajustar'
      );
      toggleBtn.type = 'button';
      if (exercises.length > 3) {
        toggleBtn.dataset.hyToggleRoutine = routine.id;
      } else {
        toggleBtn.dataset.hyEditRoutine = routine.id;
      }

      footer.append(leftActions, toggleBtn);
      card.append(head, previewList, footer);
      content.append(card);
    });
  }

  function renderPlansTab() {
    content.replaceChildren();
    content.append(createElement('p', 'hy-section-kicker', 'PLANES PREDEFINIDOS'));

    HYPERTROPHY_PLANS.forEach((plan) => {
      const card = createElement('article', 'hy-card');
      const head = createElement('div', 'hy-routine-head');
      const titleBox = createElement('div', '');
      titleBox.append(
        createElement('h3', 'hy-routine-name', plan.nombre),
        createElement('p', 'hy-routine-sub', `${plan.ejercicios.length} ejercicios · ${plan.frecuencia} · ${plan.nivel}`)
      );
      const avatar = createElement('div', 'hy-avatar', getInitials(plan.nombre, 'PL'));
      avatar.style.background = getRoutineBadgeColor(plan.id);
      head.append(titleBox, avatar);

      const desc = createElement('p', 'muted', plan.objetivo);
      desc.style.margin = '0 0 0.5rem';
      desc.style.fontSize = '0.86rem';

      const previewList = createElement('div', 'hy-preview-list');
      plan.ejercicios.slice(0, 3).forEach((exercise) => {
        const row = createElement('div', 'hy-preview-row');
        row.append(
          createElement('span', '', formatExerciseTitleWithEquipment(exercise)),
          createElement('span', 'hy-preview-scheme', formatRoutineExerciseCompact(exercise))
        );
        previewList.append(row);
      });

      const footer = createElement('div', 'hy-routine-footer');
      const startBtn = createElement('button', 'hy-pill-primary', '▶ Iniciar plan');
      startBtn.type = 'button';
      startBtn.dataset.hyStartPlan = plan.id;

      const copyBtn = createElement('button', 'hy-pill-soft', '＋ Guardar en Personalizado');
      copyBtn.type = 'button';
      copyBtn.dataset.hyCopyPlan = plan.id;

      footer.append(startBtn, copyBtn);
      card.append(head, desc, previewList, footer);
      content.append(card);
    });
  }

  function renderExercisesTab() {
    renderHypertrophyCatalogTab(content, {
      trainingData: latestTrainingData,
      database: getDatabase?.() ?? {},
      filterState: catalogFilter,
      onFilterChange(patch) {
        Object.assign(catalogFilter, patch);
        renderExercisesTab();
      },
      onSelectExercise(exercise) {
        exerciseDetailDialog.open(exercise);
      }
    });
  }

  function renderReportTab() {
    reportController.render(content, getDatabase?.() ?? {});
  }

  function updateFab() {
    if (activeTab === 'custom') {
      fabBtn.hidden = false;
      fabBtn.className = 'hy-fab';
      fabBtn.textContent = '＋ NUEVO';
      fabBtn.setAttribute('aria-label', 'Crear nueva rutina');
    } else if (activeTab === 'exercises') {
      fabBtn.hidden = false;
      fabBtn.className = 'hy-fab hy-fab-circle';
      fabBtn.textContent = '＋';
      fabBtn.setAttribute('aria-label', 'Crear nuevo ejercicio');
    } else {
      fabBtn.hidden = true;
    }
  }

  function renderActiveTab() {
    TABS.forEach((tab) => {
      const isSelected = tab.id === activeTab;
      tabButtons[tab.id].classList.toggle('active', isSelected);
      tabButtons[tab.id].setAttribute('aria-selected', String(isSelected));
    });
    updateFab();

    if (activeTab === 'custom') renderCustomTab();
    else if (activeTab === 'plans') renderPlansTab();
    else if (activeTab === 'exercises') renderExercisesTab();
    else if (activeTab === 'report') renderReportTab();
  }

  function render(trainingData) {
    latestTrainingData = trainingData || getTrainingData();
    syncTopbarVisibility();
    renderActiveTab();
  }

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const tabBtn = event.target.closest('[data-hy-tab]');
    if (tabBtn) {
      activeTab = tabBtn.dataset.hyTab;
      renderActiveTab();
      return;
    }

    const fab = event.target.closest('[data-hy-action="fab"]');
    if (fab) {
      runAction(() => {
        if (activeTab === 'custom') editor.open(null);
        else if (activeTab === 'exercises') newExerciseDialog.open();
      });
      return;
    }

    const startRoutineBtn = event.target.closest('[data-hy-start-routine]');
    if (startRoutineBtn) {
      runAction(() => startWorkout(startRoutineBtn.dataset.hyStartRoutine));
      return;
    }

    const editRoutineBtn = event.target.closest('[data-hy-edit-routine]');
    if (editRoutineBtn) {
      runAction(() => {
        const routine = latestTrainingData.routines.find((r) => r.id === editRoutineBtn.dataset.hyEditRoutine);
        if (routine) editor.open(routine);
      });
      return;
    }

    const toggleRoutineBtn = event.target.closest('[data-hy-toggle-routine]');
    if (toggleRoutineBtn) {
      const id = toggleRoutineBtn.dataset.hyToggleRoutine;
      if (expandedRoutineIds.has(id)) expandedRoutineIds.delete(id);
      else expandedRoutineIds.add(id);
      renderCustomTab();
      return;
    }

    const startPlanBtn = event.target.closest('[data-hy-start-plan]');
    if (startPlanBtn) {
      runAction(() => {
        const plan = HYPERTROPHY_PLANS.find((p) => p.id === startPlanBtn.dataset.hyStartPlan);
        if (plan) startPlanWorkout(plan);
      });
      return;
    }

    const copyPlanBtn = event.target.closest('[data-hy-copy-plan]');
    if (copyPlanBtn) {
      runAction(() => {
        const plan = HYPERTROPHY_PLANS.find((p) => p.id === copyPlanBtn.dataset.hyCopyPlan);
        if (!plan) return;
        const data = getTrainingData();
        const cloned = {
          id: globalThis.crypto?.randomUUID?.() ? `rut-${globalThis.crypto.randomUUID()}` : `rut-${Date.now()}`,
          nombre: plan.nombre,
          completada: 0,
          kgTotales: 0,
          ejercicios: plan.ejercicios.map((ex) => ({ ...ex }))
        };
        saveTrainingData({ ...data, routines: [cloned, ...data.routines] });
        activeTab = 'custom';
        render(getTrainingData());
        showToast(`✓ "${plan.nombre}" añadida a Personalizado`);
      });
    }
  });

  render(latestTrainingData);

  return {
    render,
    onHide() {
      if (editor.isOpen()) editor.close();
    },
    destroy() {
      unsubscribeScreen();
      document.body.classList.remove('hypertrophy-view-active');
      pickerSheet.destroy();
      editor.destroy();
      newExerciseDialog.destroy();
      exerciseDetailDialog.destroy();
      reportController.destroy();
    }
  };
}
