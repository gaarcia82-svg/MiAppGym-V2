/**
 * Vista principal del módulo Retos (88 retos sin material: 76 peso corporal + 12 carrera).
 * 3 pestañas: Catálogo, Adaptar hoy y Récords + ficha previa antes de iniciar.
 */
import {
  RETOS_ADAPT_FILTERS,
  RETOS_CATALOG,
  RETOS_CATEGORIES,
  RETOS_DIFFICULTIES,
  RETOS_TARGET_TOTAL,
  adaptRetoForFilters,
  computeRetoRecords,
  createRetoGeneralSession,
  formatRetoClock,
  formatRetoTargetShort,
  getCatalogStats,
  loadRetosStorage,
  normalizeRetoAttempt,
  saveRetosStorage
} from './retosData.js';
import { getRetoExercise, isBilateralRetoExercise, resolveRetoExerciseImage } from './retosExercises.js';
import { createRetosPlayer } from './retosPlayer.js';
import { normalizeText } from '../../domain/text.js';
import { loadDatabase, saveDatabase } from '../../services/localDatabase.js';
import { createElement } from '../../ui/dom.js';
import { getActiveScreen, onScreenChange } from '../../ui/navigation.js';
import { showToast } from '../../ui/toast.js';

const TABS = [
  { id: 'catalog', label: 'Catálogo' },
  { id: 'adapt', label: 'Adaptar hoy' },
  { id: 'records', label: 'Récords' }
];

function initials(name) {
  const words = String(name || 'EJ').replace(/[^\p{L}\p{N}\s]+/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'EJ';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function difficultyClass(diff) {
  const d = normalizeText(diff);
  if (d === 'suave') return 'rt-badge-suave';
  if (d === 'intensa') return 'rt-badge-intensa';
  return 'rt-badge-media';
}

export function createRetosFeature({ runAction }) {
  const root = document.getElementById('view-retos');
  if (!root) return { render() {}, onHide() {}, destroy() {} };

  function syncTopbarVisibility(screenId = getActiveScreen()) {
    document.body.classList.toggle('retos-view-active', screenId === 'retos');
  }
  const unsubscribeScreen = onScreenChange(({ current }) => {
    syncTopbarVisibility(current);
    if (current !== 'retos') player.stop();
  });
  syncTopbarVisibility();

  // Estado local + sincronización con base principal
  function loadInitialHistory() {
    try {
      const db = loadDatabase();
      if (Array.isArray(db?.retosData?.history)) {
        return db.retosData.history.map(normalizeRetoAttempt);
      }
    } catch {
      // Usa respaldo local MiAppGym_Retos.
    }
    return loadRetosStorage().history;
  }

  let history = loadInitialHistory();
  let activeTab = 'catalog';
  let searchQuery = '';
  let selectedCategory = 'Todos';
  let selectedDifficulty = 'Todas';
  const activeAdaptFilters = new Set();

  function persistHistory(newAttempt = null) {
    saveRetosStorage({ history });
    try {
      const db = loadDatabase() ?? {};
      const nextDb = {
        ...db,
        retosData: { history }
      };
      if (newAttempt) {
        const prevSessions = Array.isArray(db.sesiones) ? db.sesiones : [];
        nextDb.sesiones = [createRetoGeneralSession(newAttempt), ...prevSessions];
      }
      saveDatabase(nextDb);
    } catch {
      // Mantiene persistencia dedicada en MiAppGym_Retos.
    }
  }

  // Construcción del layout principal
  root.replaceChildren();
  const topbar = createElement('header', 'rt-topbar');
  const topRow = createElement('div', 'rt-topbar-row');
  const backBtn = createElement('button', 'rt-back-btn', '← Inicio');
  backBtn.type = 'button';
  backBtn.dataset.navigate = 'inicio';
  const titleEl = createElement('h2', 'rt-title', 'Retos');
  titleEl.id = 'retos-title';
  topRow.append(backBtn, titleEl, createElement('span', '', ''));

  const tabsBar = createElement('nav', 'rt-tabs');
  tabsBar.setAttribute('aria-label', 'Pestañas de Retos');
  const tabBtns = {};
  TABS.forEach((tab) => {
    const btn = createElement('button', 'rt-tab-btn', tab.label);
    btn.type = 'button';
    btn.dataset.rtTab = tab.id;
    tabBtns[tab.id] = btn;
    tabsBar.append(btn);
  });
  topbar.append(topRow, tabsBar);

  const content = createElement('div', 'rt-content');
  root.append(topbar, content);

  // Modal de ficha previa antes de iniciar un reto
  const detailDialog = document.createElement('dialog');
  detailDialog.className = 'editor-dialog rt-modal';
  detailDialog.setAttribute('aria-labelledby', 'rt-detail-title');
  const detailHead = createElement('div', 'flex-between');
  const detailTitle = createElement('h3', '', '');
  detailTitle.id = 'rt-detail-title';
  const detailClose = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  detailClose.type = 'button';
  detailClose.addEventListener('click', () => detailDialog.close());
  detailHead.append(detailTitle, detailClose);
  const detailMeta = createElement('div', 'rt-badges mt-1');
  const detailList = createElement('div', 'rt-modal-list');
  const detailStartBtn = createElement('button', 'rt-btn-primary', '▶ INICIAR RETO');
  detailStartBtn.type = 'button';
  detailDialog.append(detailHead, detailMeta, detailList, detailStartBtn);
  root.append(detailDialog);

  let pendingStartReto = null;
  let pendingStartAdapted = false;

  const player = createRetosPlayer({
    root,
    runAction,
    getDatabase: () => {
      try { return loadDatabase() ?? {}; } catch { return {}; }
    },
    getHistory: () => history,
    onSaveAttempt(attempt) {
      history = [normalizeRetoAttempt(attempt), ...history].slice(0, 300);
      persistHistory(attempt);
      showToast(`✓ Reto "${attempt.retoNombre}" guardado`);
      renderActiveTab();
    }
  });

  detailStartBtn.addEventListener('click', () => {
    if (!pendingStartReto) return;
    const toStart = pendingStartReto;
    const adapted = pendingStartAdapted;
    detailDialog.close();
    runAction(() => player.start(toStart, { adapted }));
  });

  function openRetoPreview(reto, { adapted = false, substitutionsCount = 0 } = {}) {
    pendingStartReto = reto;
    pendingStartAdapted = adapted;
    const records = computeRetoRecords(history);
    const rec = records[reto.id];
    const db = (() => { try { return loadDatabase() ?? {}; } catch { return {}; } })();

    detailTitle.textContent = `#${reto.numero} · ${reto.nombre}`;
    detailMeta.replaceChildren(
      createElement('span', 'rt-badge', reto.categoria),
      createElement('span', `rt-badge ${difficultyClass(reto.dificultad)}`, reto.dificultad),
      createElement('span', 'rt-badge', reto.formatoTexto),
      createElement('span', 'rt-badge', `~${reto.tiempoEstimadoMin} min`)
    );
    if (rec) {
      detailMeta.append(createElement('span', 'rt-badge rt-badge-pb', `🏆 PB: ${rec.pbLabel}`));
    }
    if (adapted && substitutionsCount > 0) {
      detailMeta.append(createElement('span', 'rt-badge', `✨ ${substitutionsCount} adaptaciones`));
    }

    detailList.replaceChildren();
    reto.ejercicios.forEach((step) => {
      const ex = getRetoExercise(step.exerciseId) || { id: step.exerciseId, nombre: step.exerciseId, tecnica: '' };
      const row = createElement('div', 'rt-ex-row');

      const thumb = createElement('div', 'rt-thumb');
      const src = resolveRetoExerciseImage(ex, db);
      if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = ex.nombre;
        img.loading = 'lazy';
        img.addEventListener('error', () => thumb.replaceChildren(document.createTextNode(initials(ex.nombre))), { once: true });
        thumb.append(img);
      } else {
        thumb.textContent = initials(ex.nombre);
      }

      const info = createElement('div', '');
      const titleLine = createElement('strong', '', ex.nombre);
      const subParts = [ex.grupoMuscular];
      if (isBilateralRetoExercise(ex)) subParts.push('Bilateral Izq/Der');
      if (step.nota) subParts.push(step.nota);
      if (step.originalExerciseId) {
        const orig = getRetoExercise(step.originalExerciseId);
        subParts.push(`Sustituye a ${orig?.nombre || step.originalExerciseId}`);
      }
      info.append(titleLine, createElement('div', 'muted', subParts.filter(Boolean).join(' · ')));

      const qty = createElement('strong', '', formatRetoTargetShort(step));
      qty.style.color = 'var(--rt-blue)';
      row.append(thumb, info, qty);
      detailList.append(row);
    });

    detailDialog.showModal();
  }

  function buildRetoCard(reto, records, { adapted = false, substitutionsCount = 0 } = {}) {
    const rec = records[reto.id];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'rt-card';

    const head = createElement('div', 'rt-card-head');
    head.append(
      createElement('h3', 'rt-card-title', `${reto.numero}. ${reto.nombre}`),
      createElement('span', `rt-badge ${difficultyClass(reto.dificultad)}`, reto.dificultad)
    );

    const badges = createElement('div', 'rt-badges');
    badges.append(createElement('span', 'rt-badge', reto.categoria));
    if (reto.subcategoria) badges.append(createElement('span', 'rt-badge', reto.subcategoria));
    if (rec) badges.append(createElement('span', 'rt-badge rt-badge-pb', `🏆 PB ${rec.pbLabel}`));
    if (adapted && substitutionsCount > 0) {
      badges.append(createElement('span', 'rt-badge', `✨ ${substitutionsCount} sust.`));
    }

    const meta = createElement('div', 'rt-card-meta');
    meta.append(
      createElement('span', '', reto.formatoTexto),
      createElement('strong', '', `~${reto.tiempoEstimadoMin} min`)
    );

    card.append(head, badges, meta);
    card.addEventListener('click', () => openRetoPreview(reto, { adapted, substitutionsCount }));
    return card;
  }

  function renderCatalogTab() {
    content.replaceChildren();
    const records = computeRetoRecords(history);
    const stats = getCatalogStats();

    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'rt-search';
    search.placeholder = '🔍 Buscar reto o ejercicio (ej. Bruma, burpees, carrera...)';
    search.value = searchQuery;
    search.addEventListener('input', () => {
      searchQuery = search.value;
      renderCatalogList(gridWrap, counterEl, records, stats);
    });

    const counterEl = createElement('p', 'rt-counter', '');

    const catRow = createElement('div', 'rt-chip-row');
    RETOS_CATEGORIES.forEach((cat) => {
      const chip = createElement('button', `rt-chip${selectedCategory === cat ? ' active' : ''}`, cat);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        selectedCategory = cat;
        renderCatalogTab();
      });
      catRow.append(chip);
    });

    const diffRow = createElement('div', 'rt-chip-row');
    RETOS_DIFFICULTIES.forEach((diff) => {
      const chip = createElement('button', `rt-chip${selectedDifficulty === diff ? ' active' : ''}`, diff);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        selectedDifficulty = diff;
        renderCatalogTab();
      });
      diffRow.append(chip);
    });

    const gridWrap = createElement('div', 'rt-grid');
    renderCatalogList(gridWrap, counterEl, records, stats);
    content.append(search, counterEl, catRow, diffRow, gridWrap);
  }

  function renderCatalogList(gridWrap, counterEl, records, stats) {
    const q = normalizeText(searchQuery);
    const filtered = RETOS_CATALOG.filter((reto) => {
      if (selectedCategory !== 'Todos' && reto.categoria !== selectedCategory) return false;
      if (selectedDifficulty !== 'Todas' && reto.dificultad !== selectedDifficulty) return false;
      if (q) {
        const exNames = reto.ejercicios.map((e) => getRetoExercise(e.exerciseId)?.nombre || '').join(' ');
        const hay = normalizeText(`${reto.nombre} ${reto.categoria} ${reto.subcategoria || ''} ${reto.formatoTexto} ${exNames}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const isUnfiltered = !q && selectedCategory === 'Todos' && selectedDifficulty === 'Todas';
    counterEl.textContent = isUnfiltered
      ? `${stats.total} de ${RETOS_TARGET_TOTAL} retos cargados (${stats.bodyweight} peso corporal + ${stats.running} carrera)`
      : `Mostrando ${filtered.length} de ${stats.total} retos cargados`;

    gridWrap.replaceChildren();
    if (!filtered.length) {
      gridWrap.append(createElement('p', 'muted', 'No hay retos que coincidan con ese filtro.'));
      return;
    }
    filtered.forEach((reto) => gridWrap.append(buildRetoCard(reto, records)));
  }

  function renderAdaptTab() {
    content.replaceChildren();
    const records = computeRetoRecords(history);

    const intro = createElement(
      'p',
      'rt-counter',
      'Activa uno o varios filtros para mostrar retos compatibles o sustituir automáticamente los ejercicios incompatibles:'
    );

    const chipRow = createElement('div', 'rt-chip-row');
    RETOS_ADAPT_FILTERS.forEach((filter) => {
      const active = activeAdaptFilters.has(filter.id);
      const chip = createElement('button', `rt-chip${active ? ' active' : ''}`, filter.label);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        if (activeAdaptFilters.has(filter.id)) activeAdaptFilters.delete(filter.id);
        else activeAdaptFilters.add(filter.id);
        renderAdaptTab();
      });
      chipRow.append(chip);
    });

    const filtersList = [...activeAdaptFilters];
    const adaptedList = RETOS_CATALOG
      .map((reto) => adaptRetoForFilters(reto, filtersList))
      .filter((res) => res.compatible);

    const summary = createElement(
      'p',
      'rt-counter',
      filtersList.length
        ? `${adaptedList.length} retos listos y adaptados para hoy`
        : 'Selecciona al menos una condición arriba para adaptar los 88 retos a tu día.'
    );

    const grid = createElement('div', 'rt-grid');
    adaptedList.forEach(({ reto, substitutionsCount }) => {
      grid.append(buildRetoCard(reto, records, {
        adapted: filtersList.length > 0,
        substitutionsCount
      }));
    });

    content.append(intro, chipRow, summary, grid);
  }

  function renderRecordsTab() {
    content.replaceChildren();
    const records = computeRetoRecords(history);
    const list = Object.values(records).sort((a, b) => b.latest.timestamp - a.latest.timestamp);

    if (!list.length) {
      const empty = createElement('div', 'rt-card');
      empty.style.cursor = 'default';
      empty.append(
        createElement('strong', '', 'Aún no tienes récords personales (PB)'),
        createElement('p', 'muted', 'Completa cualquier reto del catálogo para registrar tu primera marca y ver tu evolución.')
      );
      content.append(empty);
      return;
    }

    content.append(createElement('p', 'rt-counter', `${list.length} retos con récord personal · ${history.length} sesiones totales`));
    const grid = createElement('div', 'rt-grid');

    list.forEach((rec) => {
      const reto = RETOS_CATALOG.find((r) => r.id === rec.retoId);
      const card = createElement('article', 'rt-card');
      card.style.cursor = 'default';

      const head = createElement('div', 'rt-card-head');
      head.append(
        createElement('h3', 'rt-card-title', rec.retoNombre),
        createElement('span', 'rt-badge rt-badge-pb', `🏆 PB: ${rec.pbLabel}`)
      );

      card.append(
        head,
        createElement('div', 'rt-card-meta', `Completado ${rec.count} ${rec.count === 1 ? 'vez' : 'veces'} · Último: ${rec.latest.fecha}`),
        createElement('small', 'muted', `Evolución: ${rec.deltaText} · Sensación: ${rec.latest.sensacion}`)
      );

      if (reto) {
        const retryBtn = createElement('button', 'rt-chip active', '▶ Repetir reto');
        retryBtn.type = 'button';
        retryBtn.style.alignSelf = 'flex-start';
        retryBtn.addEventListener('click', () => openRetoPreview(reto));
        card.append(retryBtn);
      }

      grid.append(card);
    });

    content.append(grid);
  }

  function renderActiveTab() {
    TABS.forEach((tab) => {
      const active = tab.id === activeTab;
      tabBtns[tab.id].classList.toggle('active', active);
      tabBtns[tab.id].setAttribute('aria-selected', String(active));
    });

    if (activeTab === 'catalog') renderCatalogTab();
    else if (activeTab === 'adapt') renderAdaptTab();
    else renderRecordsTab();
  }

  function render() {
    try {
      const db = loadDatabase();
      if (Array.isArray(db?.retosData?.history)) {
        history = db.retosData.history.map(normalizeRetoAttempt);
      }
    } catch {
      // Mantiene historial en memoria.
    }
    syncTopbarVisibility();
    if (!player.isRunning()) renderActiveTab();
  }

  tabsBar.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-rt-tab]');
    if (!btn) return;
    activeTab = btn.dataset.rtTab;
    renderActiveTab();
  });

  renderActiveTab();

  return {
    render,
    onHide() {
      player.stop();
      if (detailDialog.open) detailDialog.close();
    },
    destroy() {
      unsubscribeScreen();
      document.body.classList.remove('retos-view-active');
      player.destroy();
      detailDialog.remove();
    }
  };
}
