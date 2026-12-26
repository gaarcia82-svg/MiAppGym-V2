/**
 * Vista principal del módulo Estiramientos con 4 pestañas:
 * 1) Ejercicios (individual)  2) Rutinas  3) Deportes (Antes / Después)  4) Favoritos / Fotos
 */
import {
  ESTIRAMIENTOS_BLOQUES,
  ESTIRAMIENTOS_CATALOGO,
  ESTIRAMIENTOS_MUSCULOS,
  ESTIRAMIENTOS_TIPOS,
  formatFuenteBadge,
  formatFuenteCopyText,
  getEstiramientoById,
  musculoLabel,
  tipoLabel
} from './estiramientosCatalogo.js';
import {
  ESTIRAMIENTOS_RUTINAS,
  calculateEstiramientosDuration,
  cloneRoutineExercises,
  formatEstiramientoClock
} from './estiramientosRutinas.js';
import { ESTIRAMIENTOS_DEPORTES } from './estiramientosDeportes.js';
import {
  compressEstiramientoPhoto,
  createEstiramientoGeneralSession,
  deleteCustomEstiramiento,
  findEstiramientoById,
  getAllEstiramientos,
  loadEstiramientosState,
  resolveEstiramientoImage,
  saveCustomEstiramiento,
  saveEstiramientoPhoto,
  saveEstiramientosState
} from './estiramientosStorage.js';
import { createEstiramientosPlayer } from './estiramientosPlayer.js';
import { buscarTarjetaMusculo } from './estiramientosAnatomiaBridge.js';
import {
  conectarPegadoEnElemento,
  leerFotoDelPortapapeles,
  prepararFotoPegada
} from '../../services/appMediaAndSync.js';
import { normalizeText } from '../../domain/text.js';
import { createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';
import { getActiveScreen, onScreenChange } from '../../ui/navigation.js';
import { showToast } from '../../ui/toast.js';

const TABS = [
  { id: 'ejercicios', label: 'Ejercicios' },
  { id: 'rutinas', label: 'Rutinas' },
  { id: 'deportes', label: 'Deportes' },
  { id: 'favoritos', label: 'Favoritos / Fotos' },
  { id: 'crear', label: '➕ Añadir' }
];

export function createEstiramientosFeature({
  runAction,
  getDatabase = () => null,
  showScreen = null,
  openInAnatomy = null
}) {
  const root = document.getElementById('view-estiramientos');
  if (!root) return { render() {}, onHide() {}, destroy() {} };

  function syncTopbarVisibility(screenId = getActiveScreen()) {
    document.body.classList.toggle('estiramientos-view-active', screenId === 'estiramientos');
  }
  const unsubscribeScreen = onScreenChange(({ current }) => {
    syncTopbarVisibility(current);
    if (current !== 'estiramientos') player.stop();
  });
  syncTopbarVisibility();

  let state = loadEstiramientosState();
  let activeTab = 'ejercicios';
  let searchQuery = '';
  let selectedTipo = 'todos';
  let selectedBloque = '';
  let selectedMusculo = 'Todos';
  let selectedSportId = ESTIRAMIENTOS_DEPORTES[0]?.id || '';
  let sportPhase = 'antes';
  let sportDraftItems = [];
  let onlyMissingPhotos = false;
  let customDraft = createEmptyDraft();

  function createEmptyDraft(ex = null) {
    return {
      id: ex?.id || '',
      nombre: ex?.nombre || '',
      musculo: ex?.musculo || 'pecho_hombros',
      tipo: ex?.tipo || 'estatico',
      duracionBaseSeg: ex?.duracionBaseSeg ?? 30,
      bilateral: Boolean(ex?.bilateral),
      bloques: Array.isArray(ex?.bloques) ? [...ex.bloques] : [],
      musculosAnatomia: Array.isArray(ex?.musculosAnatomia) ? ex.musculosAnatomia.join(', ') : '',
      resena: ex?.resena || '',
      libro: ex?.fuente?.libro || 'Personal',
      pagina: ex?.fuente?.pagina || 'Propio',
      photoDataUrl: ex ? resolveEstiramientoImage(ex, state.fotos) : ''
    };
  }

  // Estructura de cabecera y contenido
  root.replaceChildren();
  const topbar = createElement('header', 'es-topbar');
  const topRow = createElement('div', 'es-topbar-row');
  const backBtn = createElement('button', 'es-back-btn', '← Inicio');
  backBtn.type = 'button';
  backBtn.dataset.navigate = 'inicio';
  const titleEl = createElement('h2', 'es-title', 'Estiramientos');
  titleEl.id = 'estiramientos-title';
  topRow.append(backBtn, titleEl, createElement('span', '', ''));

  const tabsBar = createElement('nav', 'es-tabs');
  tabsBar.setAttribute('aria-label', 'Pestañas de Estiramientos');
  const tabBtns = {};
  TABS.forEach((tab) => {
    const btn = createElement('button', 'es-tab-btn', tab.label);
    btn.type = 'button';
    btn.dataset.esTab = tab.id;
    tabBtns[tab.id] = btn;
    tabsBar.append(btn);
  });
  topbar.append(topRow, tabsBar);

  const content = createElement('div', 'es-content');
  root.append(topbar, content);

  // Modal de ficha de detalle individual ("Ver guía")
  const guideDialog = document.createElement('dialog');
  guideDialog.className = 'editor-dialog es-modal';
  guideDialog.setAttribute('aria-labelledby', 'es-guide-title');
  const guideHead = createElement('div', 'flex-between');
  const guideTitle = createElement('h3', '', '');
  guideTitle.id = 'es-guide-title';
  const guideClose = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  guideClose.type = 'button';
  guideClose.addEventListener('click', () => guideDialog.close());
  guideHead.append(guideTitle, guideClose);
  const guideBody = createElement('div', 'list-stack mt-1');
  guideDialog.append(guideHead, guideBody);
  root.append(guideDialog);

  // Modal "Ver / Editar tiempos" de rutina
  const routineDialog = document.createElement('dialog');
  routineDialog.className = 'editor-dialog es-modal';
  routineDialog.setAttribute('aria-labelledby', 'es-routine-title');
  const routineHead = createElement('div', 'flex-between');
  const routineTitle = createElement('h3', '', '');
  routineTitle.id = 'es-routine-title';
  const routineClose = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  routineClose.type = 'button';
  routineClose.addEventListener('click', () => routineDialog.close());
  routineHead.append(routineTitle, routineClose);
  const routineBody = createElement('div', 'list-stack mt-1');
  routineDialog.append(routineHead, routineBody);
  root.append(routineDialog);

  // Modal rápida de tarjeta anatómica (sin salir de Estiramientos)
  const anatomyDialog = document.createElement('dialog');
  anatomyDialog.className = 'editor-dialog es-modal';
  anatomyDialog.setAttribute('aria-labelledby', 'es-anatomy-title');
  const anatHead = createElement('div', 'flex-between');
  const anatTitle = createElement('h3', '', '');
  anatTitle.id = 'es-anatomy-title';
  const anatClose = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  anatClose.type = 'button';
  anatClose.addEventListener('click', () => anatomyDialog.close());
  anatHead.append(anatTitle, anatClose);
  const anatBody = createElement('div', 'list-stack mt-1');
  anatomyDialog.append(anatHead, anatBody);
  root.append(anatomyDialog);

  function openAnatomyModal(muscleName) {
    const card = buscarTarjetaMusculo(muscleName, getDatabase?.());
    if (!card) return;
    anatTitle.textContent = `🧠 ${card.nombre}`;
    anatBody.replaceChildren();

    const metaRow = createElement('div', 'es-badges');
    if (card.region) metaRow.append(createElement('span', 'es-badge', card.region));
    if (card.nombreEn) metaRow.append(createElement('span', 'es-badge es-badge-accent', card.nombreEn));
    anatBody.append(metaRow);

    if (card.imagen) {
      const img = document.createElement('img');
      img.src = card.imagen;
      img.alt = `Imagen anatómica de ${card.nombre}`;
      img.style.width = '100%';
      img.style.maxHeight = '210px';
      img.style.objectFit = 'contain';
      img.style.borderRadius = '12px';
      anatBody.append(img);
    }

    const addFact = (label, value) => {
      const p = createElement('p', '');
      p.style.margin = '0.2rem 0';
      p.append(createElement('strong', '', `${label}: `), document.createTextNode(value || 'Sin especificar'));
      anatBody.append(p);
    };
    addFact('Origen', card.origen);
    addFact('Inserción', card.insercion);
    addFact('Función', card.funcion);

    if (typeof openInAnatomy === 'function') {
      const jumpBtn = createElement('button', 'es-btn-soft mt-1', '🦴 Abrir en Anatomía →');
      jumpBtn.type = 'button';
      jumpBtn.addEventListener('click', () => {
        anatomyDialog.close();
        if (guideDialog.open) guideDialog.close();
        runAction(() => openInAnatomy(card.id));
      });
      anatBody.append(jumpBtn);
    }

    anatomyDialog.showModal();
  }

  function buildAnatomyChips(ex) {
    const names = Array.isArray(ex.musculosAnatomia) ? ex.musculosAnatomia : [];
    if (!names.length) return null;
    const db = getDatabase?.();
    const seenCardIds = new Set();
    const row = createElement('div', 'es-anatomy-chips');
    names.forEach((muscleName) => {
      const card = buscarTarjetaMusculo(muscleName, db);
      if (!card || seenCardIds.has(card.id)) return;
      seenCardIds.add(card.id);
      const chip = createElement('button', 'es-anatomy-chip', `🧠 ${muscleName}`);
      chip.type = 'button';
      chip.title = `Ver ficha anatómica de ${card.nombre}`;
      chip.addEventListener('click', () => openAnatomyModal(muscleName));
      row.append(chip);
    });
    return row.children.length ? row : null;
  }

  function persist(appendSession = null) {
    state = saveEstiramientosState(state, { appendGeneralSession: appendSession });
  }

  function getExerciseDuration(ex) {
    return state.tiemposPersonalizados[ex.id] ?? ex.duracionBaseSeg ?? 30;
  }

  function isFavorite(id) {
    return state.favoritos.includes(id);
  }

  function toggleFavorite(id) {
    const next = isFavorite(id)
      ? state.favoritos.filter((item) => item !== id)
      : [id, ...state.favoritos];
    state = { ...state, favoritos: next };
    persist();
    renderActiveTab();
  }

  function savePhoto(exerciseId, dataUrl) {
    state = saveEstiramientoPhoto(exerciseId, dataUrl);
    showToast(dataUrl ? '✓ Foto guardada y sincronizando' : 'Foto eliminada');
    renderActiveTab();
  }

  function copyReferenceText(fuente) {
    const text = formatFuenteCopyText(fuente);
    if (!text) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(`📋 Copiado: ${text}`))
        .catch(() => showToast(`Referencia: ${text}`));
    } else {
      showToast(`Referencia: ${text}`);
    }
  }

  const player = createEstiramientosPlayer({
    root,
    runAction,
    getCatalog: () => getAllEstiramientos(state),
    getFotos: () => state.fotos,
    onSavePhoto: savePhoto,
    onComplete(summary) {
      const entry = {
        id: `est-hist-${summary.timestamp}`,
        titulo: summary.titulo,
        duracionSeg: summary.duracionSeg,
        totalEjercicios: summary.totalEjercicios,
        timestamp: summary.timestamp
      };
      state = { ...state, historial: [entry, ...state.historial].slice(0, 200) };
      persist(createEstiramientoGeneralSession(summary));
      showToast(`✓ Estiramientos guardados (${formatEstiramientoClock(summary.duracionSeg)})`);
    }
  });

  function pastePhotoFromClipboard(exerciseId, { onAfter = () => {}, onManualNeeded = () => {} } = {}) {
    return runAction(async () => {
      const payload = await leerFotoDelPortapapeles();
      if (payload?.needsManualPaste) {
        showToast('Pulsa ahora Ctrl + V para pegar la imagen copiada');
        onManualNeeded();
        return;
      }
      const dataUrl = await prepararFotoPegada(payload);
      savePhoto(exerciseId, dataUrl);
      onAfter();
    });
  }

  function buildMediaSlot(ex) {
    const slot = createElement('div', 'es-media-slot');
    slot.title = 'Haz clic para pegar una foto copiada (o pulsa Ctrl + V / arrastra una imagen)';
    slot.style.cursor = 'pointer';
    const src = resolveEstiramientoImage(ex, state.fotos);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = ex.nombre;
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        slot.replaceChildren(
          createElement('span', 'es-camera-icon', '📷'),
          createElement('span', '', formatFuenteBadge(ex.fuente))
        );
      }, { once: true });
      slot.append(img);
    } else {
      slot.append(
        createElement('span', 'es-camera-icon', '📷'),
        createElement('span', '', formatFuenteBadge(ex.fuente)),
        createElement('small', 'muted', 'Clic: pegar')
      );
    }
    conectarPegadoEnElemento(slot, (dataUrl) => savePhoto(ex.id, dataUrl), { runAction });
    slot.addEventListener('click', () => {
      void pastePhotoFromClipboard(ex.id, { onManualNeeded: () => slot.focus() });
    });
    return slot;
  }

  function openGuideDialog(ex) {
    let customSec = getExerciseDuration(ex);
    const renderGuide = () => {
      guideTitle.textContent = ex.nombre;
      guideBody.replaceChildren();

      const imgSrc = resolveEstiramientoImage(ex, state.fotos);
      const preview = createElement('div', 'es-hero-media');
      preview.style.minHeight = '140px';
      preview.style.cursor = 'pointer';
      preview.title = 'Clic para pegar imagen del portapapeles (o Ctrl + V)';
      if (imgSrc) {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = ex.nombre;
        preview.append(img);
      } else {
        preview.append(
          createElement('span', 'es-camera-icon', '📷'),
          createElement('strong', '', formatFuenteBadge(ex.fuente)),
          createElement('small', 'muted', 'Clic o Ctrl + V para pegar imagen copiada')
        );
      }
      conectarPegadoEnElemento(preview, (dataUrl) => {
        savePhoto(ex.id, dataUrl);
        renderGuide();
      }, { runAction });
      preview.addEventListener('click', () => {
        void pastePhotoFromClipboard(ex.id, { onAfter: renderGuide, onManualNeeded: () => preview.focus() });
      });
      guideBody.append(preview);

      const badges = createElement('div', 'es-badges');
      badges.append(
        createElement('span', 'es-badge', tipoLabel(ex.tipo)),
        createElement('span', 'es-badge', musculoLabel(ex.musculo))
      );
      if (ex.bilateral) badges.append(createElement('span', 'es-badge es-badge-accent', 'Bilateral (Izq / Der)'));
      guideBody.append(badges);

      if (ex.tecnico) guideBody.append(createElement('small', 'muted', `Anatomía: (${ex.tecnico})`));
      const guideAnatChips = buildAnatomyChips(ex);
      if (guideAnatChips) guideBody.append(guideAnatChips);
      if (ex.secundarios?.length) guideBody.append(createElement('small', 'muted', `Secundarios: ${ex.secundarios.map(musculoLabel).join(', ')}`));
      guideBody.append(createElement('p', '', ex.resena));

      // Selector de segundos - / +
      const durRow = createElement('div', 'es-edit-row');
      durRow.append(createElement('strong', '', 'Duración por lado / bloque'));
      const stepper = createElement('div', 'es-stepper');
      const minus = createElement('button', '', '−');
      minus.type = 'button';
      minus.addEventListener('click', () => {
        customSec = Math.max(5, customSec - 5);
        state = { ...state, tiemposPersonalizados: { ...state.tiemposPersonalizados, [ex.id]: customSec } };
        persist();
        renderGuide();
      });
      const val = createElement('strong', '', `${customSec} s`);
      const plus = createElement('button', '', '+');
      plus.type = 'button';
      plus.addEventListener('click', () => {
        customSec = Math.min(300, customSec + 5);
        state = { ...state, tiemposPersonalizados: { ...state.tiemposPersonalizados, [ex.id]: customSec } };
        persist();
        renderGuide();
      });
      stepper.append(minus, val, plus);
      durRow.append(stepper);
      guideBody.append(durRow);

      // Copiar referencia de imagen + subir foto
      const refRow = createElement('div', 'es-actions-row');
      const copyBtn = createElement('button', 'es-btn-soft', `📋 Copiar referencia (${formatFuenteCopyText(ex.fuente)})`);
      copyBtn.type = 'button';
      copyBtn.addEventListener('click', () => copyReferenceText(ex.fuente));

      const uploadLabel = createElement('label', 'es-btn-soft', state.fotos[ex.id] ? '📷 Cambiar foto' : '📷 Añadir foto');
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.hidden = true;
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        fileInput.value = '';
        if (!file) return;
        runAction(async () => {
          const dataUrl = await compressEstiramientoPhoto(file);
          savePhoto(ex.id, dataUrl);
          renderGuide();
        });
      });
      uploadLabel.append(fileInput);
      const pasteBtn = createElement('button', 'es-btn-soft', '📋 Pegar foto');
      pasteBtn.type = 'button';
      pasteBtn.title = 'Pega una imagen copiada de internet o recortada (Win+Shift+S)';
      pasteBtn.addEventListener('click', () => {
        void pastePhotoFromClipboard(ex.id, { onAfter: renderGuide, onManualNeeded: () => preview.focus() });
      });
      refRow.append(copyBtn, uploadLabel, pasteBtn);
      if (state.fotos[ex.id]) {
        const removeBtn = createElement('button', 'es-btn-soft', '🗑️ Quitar foto');
        removeBtn.type = 'button';
        removeBtn.addEventListener('click', () => runAction(() => {
          savePhoto(ex.id, '');
          renderGuide();
        }));
        refRow.append(removeBtn);
      }
      guideBody.append(refRow);

      const startBtn = createElement('button', 'es-btn-primary mt-1', `▶ Practicar (${customSec} s${ex.bilateral ? ' / lado' : ''})`);
      startBtn.type = 'button';
      startBtn.style.width = '100%';
      startBtn.addEventListener('click', () => {
        guideDialog.close();
        runAction(() => player.start({ titulo: ex.nombre, items: [{ id: ex.id, duracionSeg: customSec }] }));
      });
      guideBody.append(startBtn);
    };

    renderGuide();
    guideDialog.showModal();
  }

  function openRoutineEditorModal(routine) {
    // Clona la plantilla para que editar tiempos nunca altere ESTIRAMIENTOS_RUTINAS
    let draft = cloneRoutineExercises(routine.ejercicios);

    const renderModal = () => {
      routineTitle.textContent = routine.nombre;
      routineBody.replaceChildren();
      const totalSec = calculateEstiramientosDuration(draft);

      const topInfo = createElement('div', 'flex-between');
      topInfo.append(
        createElement('strong', '', `Duración total: ${formatEstiramientoClock(totalSec)}`),
        createElement('span', 'muted', `${draft.length} ejercicios`)
      );

      // Ajuste global -5 s / +5 s
      const globalRow = createElement('div', 'es-actions-row');
      const gMinus = createElement('button', 'es-btn-soft', 'Todos −5 s');
      gMinus.type = 'button';
      gMinus.addEventListener('click', () => {
        draft = draft.map((item) => ({ ...item, duracionSeg: Math.max(5, item.duracionSeg - 5) }));
        renderModal();
      });
      const gPlus = createElement('button', 'es-btn-soft', 'Todos +5 s');
      gPlus.type = 'button';
      gPlus.addEventListener('click', () => {
        draft = draft.map((item) => ({ ...item, duracionSeg: Math.min(300, item.duracionSeg + 5) }));
        renderModal();
      });
      const gReset = createElement('button', 'btn-ghost-sm', '↺ Restaurar');
      gReset.type = 'button';
      gReset.addEventListener('click', () => {
        draft = cloneRoutineExercises(routine.ejercicios);
        renderModal();
      });
      globalRow.append(gMinus, gPlus, gReset);

      const list = createElement('div', '');
      draft.forEach((entry, idx) => {
        const ex = getEstiramientoById(entry.id);
        if (!ex) return;
        const row = createElement('div', 'es-edit-row');
        const left = createElement('div', '');
        left.append(
          createElement('strong', '', ex.nombre),
          createElement('div', 'muted', `${tipoLabel(ex.tipo)}${ex.bilateral ? ' · Bilateral' : ''}`)
        );
        const stepper = createElement('div', 'es-stepper');
        const minus = createElement('button', '', '−');
        minus.type = 'button';
        minus.addEventListener('click', () => {
          draft[idx].duracionSeg = Math.max(5, draft[idx].duracionSeg - 5);
          renderModal();
        });
        const val = createElement('strong', '', `${entry.duracionSeg} s`);
        const plus = createElement('button', '', '+');
        plus.type = 'button';
        plus.addEventListener('click', () => {
          draft[idx].duracionSeg = Math.min(300, draft[idx].duracionSeg + 5);
          renderModal();
        });
        stepper.append(minus, val, plus);
        row.append(left, stepper);
        list.append(row);
      });

      const startBtn = createElement('button', 'es-btn-primary mt-1', `▶ Iniciar rutina (${formatEstiramientoClock(totalSec)})`);
      startBtn.type = 'button';
      startBtn.style.width = '100%';
      startBtn.addEventListener('click', () => {
        routineDialog.close();
        runAction(() => player.start({ titulo: routine.nombre, items: cloneRoutineExercises(draft) }));
      });

      routineBody.append(topInfo, globalRow, list, startBtn);
    };

    renderModal();
    routineDialog.showModal();
  }

  function buildExerciseCard(ex, { showQuickUpload = false } = {}) {
    const card = createElement('article', 'es-card es-ex-card');
    const mediaSlot = buildMediaSlot(ex);

    const body = createElement('div', '');
    const head = createElement('div', 'es-ex-head');
    const titleBox = createElement('div', '');
    titleBox.append(createElement('h3', 'es-ex-title', ex.nombre));
    if (ex.tecnico) titleBox.append(createElement('small', 'muted', `(${ex.tecnico})`));

    const favBtn = createElement('button', 'es-fav-btn', isFavorite(ex.id) ? '★' : '☆');
    favBtn.type = 'button';
    favBtn.setAttribute('aria-label', isFavorite(ex.id) ? `Quitar ${ex.nombre} de favoritos` : `Añadir ${ex.nombre} a favoritos`);
    favBtn.addEventListener('click', () => toggleFavorite(ex.id));
    head.append(titleBox, favBtn);

    const badges = createElement('div', 'es-badges');
    badges.append(
      createElement('span', 'es-badge', tipoLabel(ex.tipo)),
      createElement('span', 'es-badge', musculoLabel(ex.musculo)),
      createElement('span', 'es-badge', `${getExerciseDuration(ex)} s`)
    );
    if (ex.bilateral) badges.append(createElement('span', 'es-badge es-badge-accent', 'Bilateral'));
    if (ex.esPersonalizado) badges.append(createElement('span', 'es-badge es-badge-custom', 'Propio'));

    const resena = createElement('p', 'es-resena', ex.resena);
    const anatChips = buildAnatomyChips(ex);

    const actions = createElement('div', 'es-actions-row');
    const practiceBtn = createElement('button', 'es-btn-primary', '▶ Practicar');
    practiceBtn.type = 'button';
    practiceBtn.addEventListener('click', () => runAction(() => {
      player.start({ titulo: ex.nombre, items: [{ id: ex.id, duracionSeg: getExerciseDuration(ex) }] });
    }));

    const guideBtn = createElement('button', 'es-btn-soft', 'Ver guía');
    guideBtn.type = 'button';
    guideBtn.addEventListener('click', () => openGuideDialog(ex));
    actions.append(practiceBtn, guideBtn);

    if (showQuickUpload) {
      const uploadLabel = createElement('label', 'es-btn-soft', '📷 Subir foto');
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.hidden = true;
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        runAction(async () => {
          const dataUrl = await compressEstiramientoPhoto(file);
          savePhoto(ex.id, dataUrl);
        });
      });
      uploadLabel.append(fileInput);
      const quickPasteBtn = createElement('button', 'es-btn-soft', '📋 Pegar');
      quickPasteBtn.type = 'button';
      quickPasteBtn.addEventListener('click', () => {
        void pastePhotoFromClipboard(ex.id, { onManualNeeded: () => mediaSlot.focus() });
      });
      actions.append(uploadLabel, quickPasteBtn);
    }

    body.append(head, badges);
    if (anatChips) body.append(anatChips);
    body.append(resena, actions);
    card.append(mediaSlot, body);
    return card;
  }

  function renderEjerciciosTab() {
    content.replaceChildren();

    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'es-search';
    search.placeholder = '🔍 Buscar por nombre, músculo o libro...';
    search.value = searchQuery;
    search.addEventListener('input', () => {
      searchQuery = search.value;
      renderExerciseList(listWrap);
    });

    // Filtro de Tipo
    const tipoRow = createElement('div', 'es-chip-row');
    ESTIRAMIENTOS_TIPOS.forEach((t) => {
      const chip = createElement('button', `es-chip${selectedTipo === t.id ? ' active' : ''}`, t.label);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        selectedTipo = t.id;
        renderEjerciciosTab();
      });
      tipoRow.append(chip);
    });

    // Chips rápidos de Bloques
    const bloqueRow = createElement('div', 'es-chip-row');
    ESTIRAMIENTOS_BLOQUES.forEach((b) => {
      const active = selectedBloque === b.id;
      const chip = createElement('button', `es-chip${active ? ' active' : ''}`, `✨ ${b.label}`);
      chip.type = 'button';
      chip.addEventListener('click', () => {
        selectedBloque = active ? '' : b.id;
        renderEjerciciosTab();
      });
      bloqueRow.append(chip);
    });

    // Filtro por Músculo (12 zonas exactas)
    const muscleSelect = document.createElement('select');
    muscleSelect.className = 'es-select';
    muscleSelect.setAttribute('aria-label', 'Filtrar estiramientos por músculo');
    muscleSelect.append(new Option('Músculo: Todos', 'Todos'));
    ESTIRAMIENTOS_MUSCULOS.forEach((m) => muscleSelect.append(new Option(m.label, m.id)));
    muscleSelect.value = selectedMusculo;
    muscleSelect.addEventListener('change', () => {
      selectedMusculo = muscleSelect.value;
      renderExerciseList(listWrap);
    });

    const listWrap = createElement('div', '');
    renderExerciseList(listWrap);
    content.append(search, tipoRow, bloqueRow, muscleSelect, listWrap);
  }

  function renderExerciseList(listWrap) {
    const q = normalizeText(searchQuery);
    const allCatalog = getAllEstiramientos(state);
    const filtered = allCatalog.filter((ex) => {
      if (selectedTipo !== 'todos' && ex.tipo !== selectedTipo) return false;
      if (selectedBloque && !(ex.bloques || []).includes(selectedBloque)) return false;
      if (selectedMusculo !== 'Todos') {
        const matchMain = ex.musculo === selectedMusculo || normalizeText(musculoLabel(ex.musculo)) === normalizeText(selectedMusculo);
        const matchSec = (ex.secundarios || []).some((s) => s === selectedMusculo || normalizeText(musculoLabel(s)) === normalizeText(selectedMusculo));
        if (!matchMain && !matchSec) return false;
      }
      if (q) {
        const hay = normalizeText(`${ex.nombre} ${ex.tecnico} ${musculoLabel(ex.musculo)} ${(ex.musculosAnatomia || []).join(' ')} ${ex.fuente?.libro || ''} ${ex.fuente?.pagina || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    listWrap.replaceChildren();
    if (!filtered.length) {
      listWrap.append(createElement('p', 'muted', 'No hay estiramientos que coincidan con ese filtro.'));
      return;
    }
    filtered.forEach((ex) => listWrap.append(buildExerciseCard(ex)));
  }

  function renderRutinasTab() {
    content.replaceChildren();
    ESTIRAMIENTOS_RUTINAS.forEach((routine) => {
      const totalSec = calculateEstiramientosDuration(routine.ejercicios);
      const card = createElement('article', 'es-card');
      const head = createElement('div', 'flex-between');
      head.append(
        createElement('h3', 'es-ex-title', routine.nombre),
        createElement('span', 'es-badge', formatEstiramientoClock(totalSec))
      );
      const meta = createElement(
        'p',
        'es-resena',
        `${routine.categoria} · ${routine.ejercicios.length} ejercicios · ${routine.descripcion}`
      );
      const actions = createElement('div', 'es-actions-row');
      const startBtn = createElement('button', 'es-btn-primary', '▶ Iniciar');
      startBtn.type = 'button';
      startBtn.addEventListener('click', () => runAction(() => {
        player.start({ titulo: routine.nombre, items: cloneRoutineExercises(routine.ejercicios) });
      }));
      const editBtn = createElement('button', 'es-btn-soft', '⏱️ Ver / Editar tiempos');
      editBtn.type = 'button';
      editBtn.addEventListener('click', () => openRoutineEditorModal(routine));
      actions.append(startBtn, editBtn);
      card.append(head, meta, actions);
      content.append(card);
    });
  }

  function syncSportDraft() {
    const sport = ESTIRAMIENTOS_DEPORTES.find((s) => s.id === selectedSportId) || ESTIRAMIENTOS_DEPORTES[0];
    if (!sport) { sportDraftItems = []; return; }
    const list = sportPhase === 'antes' ? sport.antes : sport.despues;
    sportDraftItems = cloneRoutineExercises(list);
  }

  function renderDeportesTab() {
    content.replaceChildren();
    const grid = createElement('div', 'es-sports-grid');
    ESTIRAMIENTOS_DEPORTES.forEach((sport) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `es-sport-card${sport.id === selectedSportId ? ' active' : ''}`;
      card.append(
        createElement('span', 'es-sport-icon', sport.icono),
        createElement('strong', '', sport.nombre)
      );
      card.addEventListener('click', () => {
        selectedSportId = sport.id;
        syncSportDraft();
        renderDeportesTab();
      });
      grid.append(card);
    });
    content.append(grid);

    const activeSport = ESTIRAMIENTOS_DEPORTES.find((s) => s.id === selectedSportId);
    if (!activeSport) return;
    if (!sportDraftItems.length) syncSportDraft();

    const detail = createElement('section', 'es-card');
    detail.append(
      createElement('h3', 'es-ex-title', `${activeSport.icono} ${activeSport.nombre}`),
      createElement('p', 'es-resena', activeSport.descripcion)
    );

    const seg = createElement('div', 'es-segmented');
    const beforeBtn = createElement('button', `es-seg-btn${sportPhase === 'antes' ? ' active' : ''}`, 'Antes (Dinámico)');
    beforeBtn.type = 'button';
    beforeBtn.addEventListener('click', () => {
      sportPhase = 'antes';
      syncSportDraft();
      renderDeportesTab();
    });
    const afterBtn = createElement('button', `es-seg-btn${sportPhase === 'despues' ? ' active' : ''}`, 'Después (Estático / Descarga)');
    afterBtn.type = 'button';
    afterBtn.addEventListener('click', () => {
      sportPhase = 'despues';
      syncSportDraft();
      renderDeportesTab();
    });
    seg.append(beforeBtn, afterBtn);
    detail.append(seg);

    const totalSec = calculateEstiramientosDuration(sportDraftItems);
    detail.append(createElement('p', 'muted', `Duración estimada: ${formatEstiramientoClock(totalSec)} · ${sportDraftItems.length} ejercicios`));

    sportDraftItems.forEach((entry, idx) => {
      const ex = getEstiramientoById(entry.id);
      if (!ex) return;
      const row = createElement('div', 'es-edit-row');
      const left = createElement('div', '');
      left.append(
        createElement('strong', '', ex.nombre),
        createElement('div', 'muted', `${tipoLabel(ex.tipo)}${ex.bilateral ? ' · Bilateral' : ''}`)
      );
      const stepper = createElement('div', 'es-stepper');
      const minus = createElement('button', '', '−');
      minus.type = 'button';
      minus.addEventListener('click', () => {
        sportDraftItems[idx].duracionSeg = Math.max(5, sportDraftItems[idx].duracionSeg - 5);
        renderDeportesTab();
      });
      const val = createElement('strong', '', `${entry.duracionSeg} s`);
      const plus = createElement('button', '', '+');
      plus.type = 'button';
      plus.addEventListener('click', () => {
        sportDraftItems[idx].duracionSeg = Math.min(300, sportDraftItems[idx].duracionSeg + 5);
        renderDeportesTab();
      });
      stepper.append(minus, val, plus);
      row.append(left, stepper);
      detail.append(row);
    });

    const startBtn = createElement(
      'button',
      'es-btn-primary mt-1',
      `▶ Iniciar sesión · ${activeSport.nombre} (${sportPhase === 'antes' ? 'Antes' : 'Después'})`
    );
    startBtn.type = 'button';
    startBtn.style.width = '100%';
    startBtn.addEventListener('click', () => runAction(() => {
      player.start({
        titulo: `${activeSport.nombre} · ${sportPhase === 'antes' ? 'Antes' : 'Después'}`,
        items: cloneRoutineExercises(sportDraftItems)
      });
    }));
    detail.append(startBtn);
    content.append(detail);
  }

  function renderFavoritosTab() {
    content.replaceChildren();

    // Bloque 1: Favoritos
    const favExercises = state.favoritos
      .map((id) => findEstiramientoById(id, state))
      .filter(Boolean);

    const favCard = createElement('section', 'es-card');
    const favHead = createElement('div', 'flex-between');
    favHead.append(createElement('h3', 'es-ex-title', `★ Mis favoritos (${favExercises.length})`));
    if (favExercises.length) {
      const launchFavs = createElement('button', 'es-btn-primary', '▶ Lanzar como rutina');
      launchFavs.type = 'button';
      launchFavs.addEventListener('click', () => runAction(() => {
        player.start({
          titulo: 'Rutina de favoritos',
          items: favExercises.map((ex) => ({ id: ex.id, duracionSeg: getExerciseDuration(ex) }))
        });
      }));
      favHead.append(launchFavs);
    }
    favCard.append(favHead);
    if (!favExercises.length) {
      favCard.append(createElement('p', 'es-resena', 'Toca la estrella ☆ en cualquier estiramiento para guardarlo aquí y lanzarlos seguidos.'));
    }
    content.append(favCard);
    favExercises.forEach((ex) => content.append(buildExerciseCard(ex, { showQuickUpload: true })));

    // Bloque 2: Fotos pendientes (Libro · Pág.)
    const allItems = getAllEstiramientos(state);
    const withoutPhoto = allItems.filter((ex) => !resolveEstiramientoImage(ex, state.fotos));
    const photosCard = createElement('section', 'es-card');
    const photosHead = createElement('div', 'flex-between');
    photosHead.append(
      createElement('h3', 'es-ex-title', `📷 Fotos del catálogo`),
      createElement('span', 'es-badge', `${withoutPhoto.length} de ${allItems.length} sin foto`)
    );
    const toggleBtn = createElement(
      'button',
      `es-chip mt-1${onlyMissingPhotos ? ' active' : ''}`,
      onlyMissingPhotos ? '✓ Mostrando solo los que faltan (Libro · Pág.)' : 'Filtrar solo ejercicios sin foto (Libro · Pág.)'
    );
    toggleBtn.type = 'button';
    toggleBtn.addEventListener('click', () => {
      onlyMissingPhotos = !onlyMissingPhotos;
      renderFavoritosTab();
    });
    photosCard.append(photosHead, toggleBtn);
    content.append(photosCard);

    if (onlyMissingPhotos) {
      if (!withoutPhoto.length) {
        content.append(createElement('p', 'muted', '¡Genial! Todos los estiramientos del catálogo tienen foto asignada.'));
      } else {
        withoutPhoto.forEach((ex) => content.append(buildExerciseCard(ex, { showQuickUpload: true })));
      }
    }
  }

  function renderCrearTab() {
    content.replaceChildren();
    const editing = Boolean(customDraft.id);

    const formCard = createElement('section', 'es-card');
    const titleHead = createElement('div', 'flex-between');
    titleHead.append(
      createElement('h3', 'es-ex-title', editing ? '✎ Editar estiramiento propio' : '➕ Añadir estiramiento manual'),
      createElement('span', 'es-badge', 'Sincronizado en la nube')
    );

    const form = document.createElement('form');
    form.className = 'es-form-stack mt-1';

    // Zona de foto con Pegar (Win+Shift+S / internet) + subir archivo + Ctrl+V
    const preview = createElement('div', 'es-hero-media');
    preview.style.minHeight = '140px';
    preview.style.cursor = 'pointer';
    preview.title = 'Clic para pegar imagen copiada (Win+Shift+S o internet), o pulsa Ctrl + V';

    const renderPreview = () => {
      preview.replaceChildren();
      if (customDraft.photoDataUrl) {
        const img = document.createElement('img');
        img.src = customDraft.photoDataUrl;
        img.alt = customDraft.nombre || 'Vista previa';
        preview.append(img);
      } else {
        preview.append(
          createElement('span', 'es-camera-icon', '📷'),
          createElement('strong', '', 'Añade o pega una foto (opcional)'),
          createElement('small', 'muted', 'Clic aquí o 📋 Pegar para usar tu recorte (Win+Shift+S)')
        );
      }
    };
    renderPreview();

    const applyDraftPhoto = (dataUrl) => {
      customDraft.photoDataUrl = dataUrl;
      renderPreview();
      removePhotoBtn.hidden = !dataUrl;
      showToast('✓ Foto lista para guardar');
    };

    conectarPegadoEnElemento(preview, applyDraftPhoto, { runAction });

    const pasteIntoDraft = () => {
      void runAction(async () => {
        const payload = await leerFotoDelPortapapeles();
        if (payload?.needsManualPaste) {
          preview.focus?.();
          showToast('Pulsa ahora Ctrl + V para pegar la imagen copiada');
          return;
        }
        const dataUrl = await prepararFotoPegada(payload);
        applyDraftPhoto(dataUrl);
      });
    };
    preview.addEventListener('click', pasteIntoDraft);

    const photoRow = createElement('div', 'es-actions-row');
    const fileLabel = createElement('label', 'es-btn-soft', '📷 Elegir archivo');
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      fileInput.value = '';
      if (!file) return;
      void runAction(async () => {
        const dataUrl = await compressEstiramientoPhoto(file);
        applyDraftPhoto(dataUrl);
      });
    });
    fileLabel.append(fileInput);

    const pasteBtn = createElement('button', 'es-btn-soft', '📋 Pegar foto');
    pasteBtn.type = 'button';
    pasteBtn.addEventListener('click', pasteIntoDraft);

    const removePhotoBtn = createElement('button', 'es-btn-soft', '🗑️ Quitar foto');
    removePhotoBtn.type = 'button';
    removePhotoBtn.hidden = !customDraft.photoDataUrl;
    removePhotoBtn.addEventListener('click', () => {
      customDraft.photoDataUrl = '';
      renderPreview();
      removePhotoBtn.hidden = true;
    });
    photoRow.append(fileLabel, pasteBtn, removePhotoBtn);

    // Campos de texto
    const nameField = createElement('label', 'es-field', 'Nombre del estiramiento *');
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'es-input';
    nameInput.required = true;
    nameInput.maxLength = 120;
    nameInput.placeholder = 'Ej. Estiramiento de muñecas en mesa';
    nameInput.value = customDraft.nombre;
    nameInput.addEventListener('input', () => { customDraft.nombre = nameInput.value; });
    nameField.append(nameInput);

    const grid1 = createElement('div', 'es-form-grid');

    const muscleField = createElement('label', 'es-field', 'Zona muscular');
    const muscleSelect = document.createElement('select');
    muscleSelect.className = 'es-select';
    ESTIRAMIENTOS_MUSCULOS.forEach((m) => muscleSelect.append(new Option(m.label, m.id)));
    muscleSelect.value = customDraft.musculo;
    muscleSelect.addEventListener('change', () => { customDraft.musculo = muscleSelect.value; });
    muscleField.append(muscleSelect);

    const typeField = createElement('label', 'es-field', 'Tipo');
    const typeSelect = document.createElement('select');
    typeSelect.className = 'es-select';
    [
      ['estatico', 'Estático'],
      ['dinamico', 'Dinámico'],
      ['pnf', 'PNF (Activar-Soltar)']
    ].forEach(([val, lbl]) => typeSelect.append(new Option(lbl, val)));
    typeSelect.value = customDraft.tipo;
    typeSelect.addEventListener('change', () => { customDraft.tipo = typeSelect.value; });
    typeField.append(typeSelect);

    const durField = createElement('label', 'es-field', 'Duración base (segundos)');
    const durInput = document.createElement('input');
    durInput.type = 'number';
    durInput.className = 'es-input';
    durInput.min = '5';
    durInput.max = '300';
    durInput.step = '5';
    durInput.value = String(customDraft.duracionBaseSeg);
    durInput.addEventListener('input', () => { customDraft.duracionBaseSeg = Number(durInput.value) || 30; });
    durField.append(durInput);

    grid1.append(muscleField, typeField, durField);

    // Checkboxes bilateral + bloques rápidos
    const checkGroup = createElement('div', 'es-check-group');
    const biLabel = document.createElement('label');
    const biCb = document.createElement('input');
    biCb.type = 'checkbox';
    biCb.checked = customDraft.bilateral;
    biCb.addEventListener('change', () => { customDraft.bilateral = biCb.checked; });
    biLabel.append(biCb, document.createTextNode('Bilateral (Izq. y Der.)'));
    checkGroup.append(biLabel);

    ESTIRAMIENTOS_BLOQUES.forEach((b) => {
      const bLabel = document.createElement('label');
      const bCb = document.createElement('input');
      bCb.type = 'checkbox';
      bCb.checked = customDraft.bloques.includes(b.id);
      bCb.addEventListener('change', () => {
        if (bCb.checked) customDraft.bloques = [...new Set([...customDraft.bloques, b.id])];
        else customDraft.bloques = customDraft.bloques.filter((item) => item !== b.id);
      });
      bLabel.append(bCb, document.createTextNode(b.label));
      checkGroup.append(bLabel);
    });

    const anatField = createElement('label', 'es-field', 'Músculos para Anatomía (opcional, separados por coma)');
    const anatInput = document.createElement('input');
    anatInput.type = 'text';
    anatInput.className = 'es-input';
    anatInput.maxLength = 160;
    anatInput.placeholder = 'Ej. Pectoral mayor, Deltoides (enlaza con tus tarjetas de Anatomía)';
    anatInput.value = customDraft.musculosAnatomia;
    anatInput.addEventListener('input', () => { customDraft.musculosAnatomia = anatInput.value; });
    anatField.append(anatInput);

    const resenaField = createElement('label', 'es-field', 'Cómo hacerlo (explicación breve)');
    const resenaArea = document.createElement('textarea');
    resenaArea.className = 'es-textarea';
    resenaArea.maxLength = 1200;
    resenaArea.placeholder = 'Cómo colocarse, qué notar y qué evitar...';
    resenaArea.value = customDraft.resena;
    resenaArea.addEventListener('input', () => { customDraft.resena = resenaArea.value; });
    resenaField.append(resenaArea);

    const sourceGrid = createElement('div', 'es-form-grid');
    const libroField = createElement('label', 'es-field', 'Fuente / Libro (opcional)');
    const libroInput = document.createElement('input');
    libroInput.type = 'text';
    libroInput.className = 'es-input';
    libroInput.maxLength = 80;
    libroInput.value = customDraft.libro;
    libroInput.addEventListener('input', () => { customDraft.libro = libroInput.value; });
    libroField.append(libroInput);

    const pagField = createElement('label', 'es-field', 'Página / Referencia (opcional)');
    const pagInput = document.createElement('input');
    pagInput.type = 'text';
    pagInput.className = 'es-input';
    pagInput.maxLength = 40;
    pagInput.value = customDraft.pagina;
    pagInput.addEventListener('input', () => { customDraft.pagina = pagInput.value; });
    pagField.append(pagInput);
    sourceGrid.append(libroField, pagField);

    const submitRow = createElement('div', 'es-actions-row');
    const saveBtn = createElement('button', 'es-btn-primary', editing ? '💾 Actualizar estiramiento' : '💾 Guardar estiramiento');
    saveBtn.type = 'submit';
    saveBtn.style.flex = '1';
    const resetBtn = createElement('button', 'es-btn-soft', editing ? 'Cancelar edición' : 'Limpiar');
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      customDraft = createEmptyDraft();
      renderCrearTab();
    });
    submitRow.append(saveBtn, resetBtn);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      runAction(() => {
        const result = saveCustomEstiramiento(
          {
            id: customDraft.id || undefined,
            nombre: customDraft.nombre,
            musculo: customDraft.musculo,
            tipo: customDraft.tipo,
            duracionBaseSeg: customDraft.duracionBaseSeg,
            bilateral: customDraft.bilateral,
            bloques: customDraft.bloques,
            musculosAnatomia: customDraft.musculosAnatomia,
            resena: customDraft.resena,
            fuente: { libro: customDraft.libro, pagina: customDraft.pagina }
          },
          { photoDataUrl: customDraft.photoDataUrl }
        );
        state = result.state;
        customDraft = createEmptyDraft();
        showToast(editing ? '✓ Estiramiento actualizado' : `✓ "${result.entry.nombre}" añadido a Estiramientos`);
        renderCrearTab();
      });
    });

    form.append(preview, photoRow, nameField, grid1, checkGroup, anatField, resenaField, sourceGrid, submitRow);
    formCard.append(titleHead, form);
    content.append(formCard);

    // Listado de estiramientos propios añadidos
    const customList = state.personalizados || [];
    const listHeader = createElement('section', 'es-card');
    listHeader.append(
      createElement('h3', 'es-ex-title', `✨ Mis estiramientos añadidos (${customList.length})`),
      createElement(
        'p',
        'es-resena',
        customList.length
          ? 'También aparecen automáticamente en la pestaña Ejercicios, en Favoritos y en las tarjetas de Anatomía.'
          : 'Todavía no has creado ningún estiramiento manual. Rellena el formulario de arriba para añadir el primero.'
      )
    );
    content.append(listHeader);

    customList.forEach((ex) => {
      const card = buildExerciseCard(ex);
      const customActions = createElement('div', 'es-actions-row mt-1');
      const editBtn = createElement('button', 'es-btn-soft', '✎ Editar');
      editBtn.type = 'button';
      editBtn.addEventListener('click', () => {
        customDraft = createEmptyDraft(ex);
        renderCrearTab();
        content.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      });
      const delBtn = createElement('button', 'es-btn-soft', '🗑️ Eliminar');
      delBtn.type = 'button';
      delBtn.style.color = '#dc2626';
      delBtn.addEventListener('click', () => {
        confirmAction(`¿Eliminar tu estiramiento "${ex.nombre}"?`, () => {
          state = deleteCustomEstiramiento(ex.id);
          if (customDraft.id === ex.id) customDraft = createEmptyDraft();
          showToast('Estiramiento eliminado');
          renderCrearTab();
        }, runAction);
      });
      customActions.append(editBtn, delBtn);
      card.lastElementChild?.append(customActions);
      content.append(card);
    });
  }

  function renderActiveTab() {
    TABS.forEach((tab) => {
      const active = tab.id === activeTab;
      tabBtns[tab.id].classList.toggle('active', active);
      tabBtns[tab.id].setAttribute('aria-selected', String(active));
    });
    if (activeTab === 'ejercicios') renderEjerciciosTab();
    else if (activeTab === 'rutinas') renderRutinasTab();
    else if (activeTab === 'deportes') renderDeportesTab();
    else if (activeTab === 'crear') renderCrearTab();
    else renderFavoritosTab();
  }

  function render() {
    state = loadEstiramientosState();
    syncTopbarVisibility();
    if (!player.isRunning()) renderActiveTab();
  }

  tabsBar.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-es-tab]');
    if (!btn) return;
    activeTab = btn.dataset.esTab;
    if (activeTab === 'deportes') syncSportDraft();
    renderActiveTab();
  });

  syncSportDraft();
  renderActiveTab();

  function practiceExercise(exerciseId) {
    const ex = findEstiramientoById(exerciseId, state);
    if (!ex) throw new Error('No se encontró el estiramiento seleccionado.');
    if (typeof showScreen === 'function') showScreen('estiramientos');
    syncTopbarVisibility('estiramientos');
    player.start({
      titulo: ex.nombre,
      items: [{ id: ex.id, duracionSeg: getExerciseDuration(ex) }]
    });
  }

  return {
    render,
    practiceExercise,
    onHide() {
      player.stop();
      if (guideDialog.open) guideDialog.close();
      if (routineDialog.open) routineDialog.close();
      if (anatomyDialog.open) anatomyDialog.close();
    },
    destroy() {
      unsubscribeScreen();
      document.body.classList.remove('estiramientos-view-active');
      player.destroy();
      guideDialog.remove();
      routineDialog.remove();
      anatomyDialog.remove();
    }
  };
}
