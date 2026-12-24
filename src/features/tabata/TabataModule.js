/**
 * Estilos encapsulados y construcción segura del DOM para la pantalla de Temporizador Tábata / HIIT.
 */
import { TABATA_SOUND_OPTIONS } from './TabataData.js';
import { createElement } from '../../ui/dom.js';

export function ensureTabataStyles() {
  if (document.getElementById('tabata-module-styles')) return;
  const style = document.createElement('style');
  style.id = 'tabata-module-styles';
  style.textContent = `
    #view-tabata {
      --tb-navy: #1E40AF;
      --tb-blue: #2563EB;
      --tb-blue-dark: #1E3A8A;
      --tb-surface: var(--card-bg, #ffffff);
      --tb-bg: var(--bg-soft, #f3f6fb);
      --tb-border: var(--border-color, #e2e8f0);
      --tb-text: var(--text-main, #0f172a);
      --tb-muted: var(--text-muted, #64748b);
      padding-bottom: 5.5rem;
    }
    [data-theme="dark"] #view-tabata {
      --tb-surface: var(--card-bg, #1e293b);
      --tb-bg: var(--bg-soft, #0f172a);
      --tb-border: var(--border-color, #334155);
      --tb-text: var(--text-main, #f1f5f9);
      --tb-muted: var(--text-muted, #94a3b8);
    }

    #view-tabata .tb-header {
      background: linear-gradient(135deg, var(--tb-navy), var(--tb-blue));
      color: #ffffff;
      border-radius: 18px 18px 0 0;
      padding: 0.9rem 1rem 0.75rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem;
    }
    #view-tabata .tb-header-left {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      min-width: 0;
    }
    #view-tabata .tb-header h2 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 800;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #view-tabata .tb-icon-btn {
      width: 38px;
      height: 38px;
      border-radius: 999px;
      border: 0;
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
      font-size: 1.1rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.16s ease, transform 0.12s ease;
    }
    #view-tabata .tb-icon-btn:hover { background: rgba(255, 255, 255, 0.28); }
    #view-tabata .tb-icon-btn:active { transform: scale(0.95); }
    #view-tabata .tb-header-actions {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      flex-shrink: 0;
    }

    #view-tabata .tb-summary-strip {
      background: var(--tb-blue-dark);
      color: #ffffff;
      text-align: center;
      padding: 0.6rem 0.9rem;
      border-radius: 0 0 18px 18px;
      font-weight: 800;
      font-size: 0.96rem;
      letter-spacing: 0.01em;
      box-shadow: 0 6px 16px rgba(30, 64, 175, 0.22);
      margin-bottom: 0.9rem;
    }

    #view-tabata .tb-name-card {
      background: var(--tb-surface);
      border: 1px solid var(--tb-border);
      border-radius: 16px;
      padding: 0.72rem 0.95rem;
      display: flex;
      align-items: center;
      gap: 0.6rem;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
      margin-bottom: 0.85rem;
    }
    #view-tabata .tb-name-prefix {
      font-weight: 800;
      color: var(--tb-muted);
      font-size: 0.92rem;
      white-space: nowrap;
    }
    #view-tabata .tb-name-input {
      flex: 1;
      border: 0;
      background: transparent;
      color: var(--tb-text);
      font-size: 1rem;
      font-weight: 800;
      padding: 0.2rem 0.3rem;
      min-width: 0;
    }
    #view-tabata .tb-name-input:focus {
      outline: 2px solid var(--tb-blue);
      border-radius: 8px;
    }
    #view-tabata .tb-edit-pencil {
      border: 0;
      background: transparent;
      color: var(--tb-blue);
      font-size: 1.05rem;
      cursor: pointer;
      padding: 0.25rem;
    }

    #view-tabata .tb-config-card {
      background: var(--tb-surface);
      border: 1px solid var(--tb-border);
      border-radius: 18px;
      padding: 0.35rem 0.9rem;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
      margin-bottom: 0.85rem;
    }
    #view-tabata .tb-row {
      display: grid;
      grid-template-columns: 36px 1fr auto;
      align-items: center;
      gap: 0.7rem;
      padding: 0.78rem 0;
      border-bottom: 1px solid var(--tb-border);
    }
    #view-tabata .tb-row:last-child { border-bottom: 0; }
    #view-tabata .tb-row-icon {
      width: 36px;
      height: 36px;
      border-radius: 12px;
      background: rgba(37, 99, 235, 0.1);
      color: var(--tb-navy);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
    }
    [data-theme="dark"] #view-tabata .tb-row-icon {
      background: rgba(96, 165, 250, 0.18);
      color: #93c5fd;
    }
    #view-tabata .tb-row-info {
      min-width: 0;
    }
    #view-tabata .tb-row-title {
      display: block;
      font-size: 0.98rem;
      font-weight: 800;
      color: var(--tb-text);
      line-height: 1.2;
    }
    #view-tabata .tb-row-sub {
      display: block;
      font-size: 0.78rem;
      color: var(--tb-muted);
      margin-top: 0.14rem;
    }
    #view-tabata .tb-exercise-input {
      margin-top: 0.32rem;
      width: 100%;
      border: 1px solid var(--tb-border);
      border-radius: 10px;
      padding: 0.38rem 0.58rem;
      font-size: 0.82rem;
      background: var(--tb-bg);
      color: var(--tb-text);
    }
    #view-tabata .tb-stepper {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      flex-shrink: 0;
    }
    #view-tabata .tb-step-btn {
      width: 36px;
      height: 36px;
      border-radius: 999px;
      border: 0;
      background: var(--tb-navy);
      color: #ffffff;
      font-size: 1.25rem;
      font-weight: 800;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      touch-action: manipulation;
      transition: transform 0.1s ease, background 0.15s ease;
    }
    #view-tabata .tb-step-btn:hover { background: var(--tb-blue); }
    #view-tabata .tb-step-btn:active { transform: scale(0.92); }
    #view-tabata .tb-step-value {
      min-width: 56px;
      text-align: center;
      font-size: 1rem;
      font-weight: 800;
      color: var(--tb-text);
      font-variant-numeric: tabular-nums;
    }

    #view-tabata .tb-audio-bar {
      display: grid;
      grid-template-columns: minmax(150px, 0.85fr) minmax(210px, 1.35fr);
      gap: 0.65rem;
      margin-bottom: 0.9rem;
    }
    #view-tabata .tb-audio-card {
      background: var(--tb-surface);
      border: 1px solid var(--tb-border);
      border-radius: 14px;
      padding: 0.62rem 0.78rem;
      display: flex;
      flex-direction: column;
      gap: 0.38rem;
    }
    #view-tabata .tb-audio-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.45rem;
      font-size: 0.83rem;
      font-weight: 700;
      color: var(--tb-text);
    }
    #view-tabata .tb-audio-controls {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }
    #view-tabata .tb-audio-select {
      font-size: 0.78rem;
      padding: 0.22rem 0.42rem;
      border-radius: 8px;
      border: 1px solid var(--tb-border);
      background: var(--tb-bg);
      color: var(--tb-text);
      max-width: 125px;
    }
    #view-tabata .tb-audio-preview-btn {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      border: 1px solid var(--tb-border);
      background: var(--tb-bg);
      color: var(--tb-navy);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    #view-tabata .tb-audio-slider {
      flex: 1;
      accent-color: var(--tb-blue);
      min-width: 65px;
    }

    #view-tabata .tb-action-bar {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 0.65rem;
      background: var(--tb-surface);
      border: 1px solid var(--tb-border);
      border-radius: 18px;
      padding: 0.6rem 0.7rem;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
    }
    #view-tabata .tb-side-action {
      border: 0;
      background: transparent;
      color: var(--tb-text);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.16rem;
      padding: 0.35rem 0.55rem;
      border-radius: 12px;
      cursor: pointer;
      font-size: 0.76rem;
      font-weight: 700;
      min-width: 64px;
    }
    #view-tabata .tb-side-action span { font-size: 1.2rem; line-height: 1; }
    #view-tabata .tb-side-action:hover { background: var(--tb-bg); }
    #view-tabata .tb-start-btn {
      border: 0;
      border-radius: 14px;
      padding: 0.88rem 1rem;
      background: linear-gradient(135deg, #2563EB, #3B82F6);
      color: #ffffff;
      font-weight: 800;
      font-size: 0.96rem;
      letter-spacing: 0.02em;
      cursor: pointer;
      box-shadow: 0 8px 18px rgba(37, 99, 235, 0.32);
      transition: transform 0.12s ease, filter 0.15s ease;
    }
    #view-tabata .tb-start-btn:hover { filter: brightness(1.06); }
    #view-tabata .tb-start-btn:active { transform: scale(0.98); }

    /* ---- Reproductor inmersivo a pantalla completa ---- */
    #view-tabata .tb-player {
      position: fixed;
      inset: 0;
      z-index: 1250;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: max(1rem, env(safe-area-inset-top)) 1.1rem max(1.2rem, env(safe-area-inset-bottom));
      color: #ffffff;
      background: var(--tb-phase-color, #4CAF50);
      transition: background-color 0.35s ease;
      overflow-y: auto;
    }
    #view-tabata .tb-player[hidden] { display: none; }
    #view-tabata .tb-player-top {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 560px;
      width: 100%;
      margin: 0 auto;
    }
    #view-tabata .tb-player-bar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      font-weight: 700;
      font-size: 0.92rem;
    }
    #view-tabata .tb-player-progress-track {
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.28);
      overflow: hidden;
    }
    #view-tabata .tb-player-progress-fill {
      height: 100%;
      width: 0%;
      background: #ffffff;
      border-radius: 999px;
      transition: width 0.25s linear;
    }
    #view-tabata .tb-player-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 0.7rem;
      margin: auto 0;
      padding: 0.7rem 0;
    }
    #view-tabata .tb-player-phase {
      margin: 0;
      font-size: clamp(1.45rem, 5.5vw, 2.3rem);
      font-weight: 900;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    }
    #view-tabata .tb-player-next {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 600;
      opacity: 0.92;
    }
    #view-tabata .tb-ring-wrap {
      position: relative;
      width: min(72vw, 270px);
      height: min(72vw, 270px);
      display: grid;
      place-items: center;
    }
    #view-tabata .tb-ring-svg {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }
    #view-tabata .tb-ring-bg {
      fill: none;
      stroke: rgba(255, 255, 255, 0.24);
      stroke-width: 12;
    }
    #view-tabata .tb-ring-fg {
      fill: none;
      stroke: #ffffff;
      stroke-width: 12;
      stroke-linecap: round;
      transition: stroke-dashoffset 0.1s linear;
    }
    #view-tabata .tb-ring-count {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: clamp(3.6rem, 15vw, 5.2rem);
      font-weight: 900;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      text-shadow: 0 4px 16px rgba(0, 0, 0, 0.22);
    }
    #view-tabata .tb-player-meta {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.45rem 0.9rem;
      font-size: 0.95rem;
      font-weight: 700;
      background: rgba(0, 0, 0, 0.16);
      padding: 0.48rem 0.95rem;
      border-radius: 999px;
    }
    #view-tabata .tb-player-bottom {
      max-width: 560px;
      width: 100%;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    #view-tabata .tb-player-controls {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
    }
    #view-tabata .tb-player-btn {
      border: 0;
      border-radius: 14px;
      padding: 0.85rem 1rem;
      font-weight: 800;
      font-size: 0.98rem;
      cursor: pointer;
    }
    #view-tabata .tb-player-btn-primary {
      background: #ffffff;
      color: #0f172a;
    }
    #view-tabata .tb-player-btn-ghost {
      background: rgba(0, 0, 0, 0.26);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.35);
    }
    #view-tabata .tb-player-quick-audio {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem;
      background: rgba(0, 0, 0, 0.18);
      padding: 0.48rem 0.8rem;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 700;
      flex-wrap: wrap;
    }
    #view-tabata .tb-player-quick-audio button {
      border: 1px solid rgba(255, 255, 255, 0.35);
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
      border-radius: 999px;
      padding: 0.32rem 0.7rem;
      font-weight: 700;
      font-size: 0.82rem;
      cursor: pointer;
    }

    /* ---- Modales (Timeline, Rutinas, Historial, Ajustes) ---- */
    #view-tabata .tb-modal {
      max-width: 540px;
      width: min(94vw, 540px);
    }
    #view-tabata .tb-modal-summary {
      background: var(--tb-bg);
      border: 1px solid var(--tb-border);
      border-radius: 12px;
      padding: 0.65rem 0.85rem;
      font-weight: 700;
      font-size: 0.9rem;
      margin: 0.65rem 0 0.85rem;
      color: var(--tb-text);
    }
    #view-tabata .tb-timeline-list {
      max-height: 58vh;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      padding-right: 0.2rem;
    }
    #view-tabata .tb-timeline-group-title {
      margin: 0.4rem 0 0.15rem;
      font-size: 0.86rem;
      font-weight: 800;
      color: var(--tb-navy);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    #view-tabata .tb-timeline-cycle-title {
      margin: 0.2rem 0 0.1rem 0.35rem;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--tb-muted);
    }
    #view-tabata .tb-timeline-step {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.55rem 0.75rem;
      border-radius: 12px;
      border-left: 5px solid var(--step-color, #2563eb);
      background: var(--step-soft, #eff6ff);
      color: var(--step-text, #1e293b);
      font-size: 0.88rem;
      font-weight: 700;
    }
    [data-theme="dark"] #view-tabata .tb-timeline-step {
      background: rgba(148, 163, 184, 0.12);
      color: var(--tb-text);
    }
    #view-tabata .tb-timeline-end {
      text-align: center;
      font-weight: 800;
      padding: 0.55rem;
      border-radius: 10px;
      background: var(--tb-bg);
      color: var(--tb-muted);
    }
    #view-tabata .tb-routine-item {
      border: 1px solid var(--tb-border);
      border-radius: 14px;
      padding: 0.75rem;
      background: var(--tb-bg);
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    #view-tabata .tb-routine-actions {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }
    #view-tabata .tb-setting-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.55rem 0;
      border-bottom: 1px solid var(--tb-border);
      font-weight: 600;
    }

    @media (max-width: 520px) {
      #view-tabata .tb-audio-bar { grid-template-columns: 1fr; }
      #view-tabata .tb-row { gap: 0.5rem; }
      #view-tabata .tb-step-value { min-width: 48px; font-size: 0.94rem; }
    }
  `;
  document.head.append(style);
}

const CONFIG_ROWS = [
  { key: 'prepareSeconds', icon: '🚶', title: 'Preparación', sub: 'Tiempo para colocarse', step: 5, unit: 's' },
  { key: 'workSeconds', icon: '🏋️', title: 'Trabajo', sub: '', step: 5, unit: 's', withExercise: true },
  { key: 'restSeconds', icon: '🧘', title: 'Descanso', sub: 'Recuperación entre intervalos', step: 5, unit: 's' },
  { key: 'cycles', icon: '🔁', title: 'Ciclos', sub: 'Intervalos por serie', step: 1, unit: '' },
  { key: 'sets', icon: '⏱️', title: 'Series', sub: 'Bloques totales', step: 1, unit: '' },
  { key: 'restBetweenSetsSeconds', icon: '🪑', title: 'Descanso entre series', sub: 'Pausa entre series completas', step: 5, unit: 's' },
  { key: 'cooldownSeconds', icon: '🛋️', title: 'Enfriamiento', sub: 'Vuelta a la calma al terminar', step: 5, unit: 's' }
];

export function createTabataLayout(root) {
  const shell = createElement('div', 'tb-shell');

  const header = createElement('header', 'tb-header');
  const headerLeft = createElement('div', 'tb-header-left');
  const backBtn = createElement('button', 'tb-icon-btn', '←');
  backBtn.type = 'button';
  backBtn.dataset.navigate = 'inicio';
  backBtn.setAttribute('aria-label', 'Volver a Inicio');
  const title = createElement('h2', '', 'Temporizador Tábata');
  title.id = 'tabata-title';
  headerLeft.append(backBtn, title);

  const headerActions = createElement('div', 'tb-header-actions');
  const eyeBtn = createElement('button', 'tb-icon-btn', '👁️');
  eyeBtn.type = 'button';
  eyeBtn.dataset.tabataAction = 'open-timeline';
  eyeBtn.title = 'Ver secuencia de intervalos';
  eyeBtn.setAttribute('aria-label', 'Ver secuencia de intervalos');

  const historyBtn = createElement('button', 'tb-icon-btn', '⏱️');
  historyBtn.type = 'button';
  historyBtn.dataset.tabataAction = 'open-history';
  historyBtn.title = 'Historial de sesiones';
  historyBtn.setAttribute('aria-label', 'Abrir historial de sesiones');

  const settingsBtn = createElement('button', 'tb-icon-btn', '⚙️');
  settingsBtn.type = 'button';
  settingsBtn.dataset.tabataAction = 'open-settings';
  settingsBtn.title = 'Ajustes de sonido y voz';
  settingsBtn.setAttribute('aria-label', 'Ajustes de sonido y voz');

  headerActions.append(eyeBtn, historyBtn, settingsBtn);
  header.append(headerLeft, headerActions);

  const summaryStrip = createElement('div', 'tb-summary-strip', '');
  summaryStrip.dataset.tabataSummary = 'true';
  summaryStrip.setAttribute('aria-live', 'polite');

  const nameCard = createElement('div', 'tb-name-card');
  const namePrefix = createElement('span', 'tb-name-prefix', 'Rutina:');
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.maxLength = 80;
  nameInput.className = 'tb-name-input';
  nameInput.dataset.tabataField = 'name';
  nameInput.setAttribute('aria-label', 'Nombre de la rutina Tábata');
  const pencilBtn = createElement('button', 'tb-edit-pencil', '✏️');
  pencilBtn.type = 'button';
  pencilBtn.dataset.tabataAction = 'focus-name';
  pencilBtn.setAttribute('aria-label', 'Editar nombre de la rutina');
  nameCard.append(namePrefix, nameInput, pencilBtn);

  const configCard = createElement('section', 'tb-config-card');
  configCard.setAttribute('aria-label', 'Configuración de intervalos');
  const valueEls = {};
  let exerciseInput = null;

  CONFIG_ROWS.forEach((rowMeta) => {
    const row = createElement('div', 'tb-row');
    const icon = createElement('div', 'tb-row-icon', rowMeta.icon);
    icon.setAttribute('aria-hidden', 'true');

    const info = createElement('div', 'tb-row-info');
    info.append(createElement('span', 'tb-row-title', rowMeta.title));
    if (rowMeta.sub) info.append(createElement('span', 'tb-row-sub', rowMeta.sub));
    if (rowMeta.withExercise) {
      exerciseInput = document.createElement('input');
      exerciseInput.type = 'text';
      exerciseInput.maxLength = 200;
      exerciseInput.className = 'tb-exercise-input';
      exerciseInput.placeholder = 'Añadir ejercicio (ej. Flexiones, Sentadillas)';
      exerciseInput.dataset.tabataField = 'exerciseNote';
      exerciseInput.setAttribute('aria-label', 'Ejercicios del intervalo de trabajo');
      info.append(exerciseInput);
    }

    const stepper = createElement('div', 'tb-stepper');
    const minusBtn = createElement('button', 'tb-step-btn', '−');
    minusBtn.type = 'button';
    minusBtn.dataset.tabataStepKey = rowMeta.key;
    minusBtn.dataset.tabataDelta = String(-rowMeta.step);
    minusBtn.setAttribute('aria-label', `Reducir ${rowMeta.title}`);

    const val = createElement('span', 'tb-step-value', '');
    val.dataset.tabataValue = rowMeta.key;
    valueEls[rowMeta.key] = val;

    const plusBtn = createElement('button', 'tb-step-btn', '+');
    plusBtn.type = 'button';
    plusBtn.dataset.tabataStepKey = rowMeta.key;
    plusBtn.dataset.tabataDelta = String(rowMeta.step);
    plusBtn.setAttribute('aria-label', `Aumentar ${rowMeta.title}`);

    stepper.append(minusBtn, val, plusBtn);
    row.append(icon, info, stepper);
    configCard.append(row);
  });

  const audioBar = createElement('section', 'tb-audio-bar');
  audioBar.setAttribute('aria-label', 'Ajustes rápidos de audio');

  const voiceCard = createElement('div', 'tb-audio-card');
  const voiceTop = createElement('div', 'tb-audio-top');
  voiceTop.append(createElement('span', '', '🔊 Voz: Entrenador'));
  const voiceSwitchLabel = createElement('label', 'switch-pill');
  const voiceCheckbox = document.createElement('input');
  voiceCheckbox.type = 'checkbox';
  voiceCheckbox.role = 'switch';
  voiceCheckbox.dataset.tabataAudio = 'voiceEnabled';
  voiceCheckbox.setAttribute('aria-label', 'Activar voz de entrenador');
  voiceSwitchLabel.append(voiceCheckbox, createElement('span', 'switch-slider'));
  voiceTop.append(voiceSwitchLabel);
  voiceCard.append(voiceTop, createElement('span', 'tb-row-sub', 'Avisos por fase y cuenta atrás'));

  const soundCard = createElement('div', 'tb-audio-card');
  const soundTop = createElement('div', 'tb-audio-top');
  soundTop.append(createElement('span', '', '🎵 Sonido:'));
  const soundSelect = document.createElement('select');
  soundSelect.className = 'tb-audio-select';
  soundSelect.dataset.tabataAudio = 'backgroundSound';
  soundSelect.setAttribute('aria-label', 'Sonido de fondo');
  TABATA_SOUND_OPTIONS.forEach((opt) => soundSelect.append(new Option(opt.label, opt.id)));
  soundTop.append(soundSelect);

  const soundControls = createElement('div', 'tb-audio-controls');
  const previewBtn = createElement('button', 'tb-audio-preview-btn', '▶');
  previewBtn.type = 'button';
  previewBtn.dataset.tabataAction = 'toggle-sound-preview';
  previewBtn.title = 'Probar sonido de fondo';
  previewBtn.setAttribute('aria-label', 'Probar o pausar sonido de fondo');
  const volumeSlider = document.createElement('input');
  volumeSlider.type = 'range';
  volumeSlider.min = '0';
  volumeSlider.max = '100';
  volumeSlider.className = 'tb-audio-slider';
  volumeSlider.dataset.tabataAudio = 'backgroundVolume';
  volumeSlider.setAttribute('aria-label', 'Volumen del sonido de fondo');
  soundControls.append(previewBtn, volumeSlider);
  soundCard.append(soundTop, soundControls);

  audioBar.append(voiceCard, soundCard);

  const actionBar = createElement('footer', 'tb-action-bar');
  const routinesBtn = createElement('button', 'tb-side-action');
  routinesBtn.type = 'button';
  routinesBtn.dataset.tabataAction = 'open-routines';
  routinesBtn.append(createElement('span', '', '≡'), createElement('small', '', 'Rutinas'));

  const startBtn = createElement('button', 'tb-start-btn', '▶ INICIAR ENTRENAMIENTO');
  startBtn.type = 'button';
  startBtn.dataset.tabataAction = 'start-workout';

  const saveBtn = createElement('button', 'tb-side-action');
  saveBtn.type = 'button';
  saveBtn.dataset.tabataAction = 'save-routine';
  saveBtn.append(createElement('span', '', '＋'), createElement('small', '', 'Guardar'));

  actionBar.append(routinesBtn, startBtn, saveBtn);

  shell.append(header, summaryStrip, nameCard, configCard, audioBar, actionBar);
  root.replaceChildren(shell);

  return {
    shell,
    summaryStrip,
    nameInput,
    exerciseInput,
    valueEls,
    voiceCheckbox,
    soundSelect,
    volumeSlider,
    previewBtn
  };
}
