/**
 * Estilos encapsulados del módulo Hipertrofia y su entrenamiento en vivo (estética Leap Fitness).
 * Todos los selectores están acotados a #view-rutinas, #view-entreno-vivo o body.hypertrophy-view-active.
 */
export function ensureHypertrophyStyles() {
  if (document.getElementById('hypertrophy-module-styles')) return;
  const style = document.createElement('style');
  style.id = 'hypertrophy-module-styles';
  style.textContent = `
    body.hypertrophy-view-active > .topbar {
      display: none;
    }

    #view-rutinas,
    #view-entreno-vivo {
      --hy-bg: #F5F6FA;
      --hy-surface: #FFFFFF;
      --hy-border: #E5E7EB;
      --hy-text: #111827;
      --hy-muted: #6B7280;
      --hy-blue: #2B4EE6;
      --hy-blue-soft: #EEF2FF;
      --hy-danger: #DC2626;
      --hy-danger-soft: #FEF2F2;
      --hy-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
      background: var(--hy-bg);
      min-height: 100vh;
    }
    [data-theme="dark"] #view-rutinas,
    [data-theme="dark"] #view-entreno-vivo {
      --hy-bg: #0F172A;
      --hy-surface: #1E293B;
      --hy-border: #334155;
      --hy-text: #F8FAFC;
      --hy-muted: #94A3B8;
      --hy-blue: #4F70FF;
      --hy-blue-soft: rgba(79, 112, 255, 0.16);
      --hy-danger: #F87171;
      --hy-danger-soft: rgba(248, 113, 113, 0.14);
      --hy-shadow: 0 4px 18px rgba(0, 0, 0, 0.25);
    }

    #view-rutinas {
      padding: 0 0 6.5rem;
    }

    /* ---- Cabecera superior limpia + 4 pestañas ---- */
    #view-rutinas .hy-topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: var(--hy-surface);
      border-bottom: 1px solid var(--hy-border);
    }
    #view-rutinas .hy-topbar-row {
      display: grid;
      grid-template-columns: 92px 1fr 92px;
      align-items: center;
      padding: 0.78rem 0.9rem 0.45rem;
    }
    #view-rutinas .hy-back-btn {
      border: 0;
      background: transparent;
      color: var(--hy-blue);
      font-weight: 700;
      font-size: 0.95rem;
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      cursor: pointer;
      padding: 0.2rem 0;
    }
    #view-rutinas .hy-title {
      margin: 0;
      text-align: center;
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--hy-text);
    }
    #view-rutinas .hy-tabs {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      padding: 0 0.35rem;
    }
    #view-rutinas .hy-tab-btn {
      border: 0;
      background: transparent;
      color: var(--hy-muted);
      font-weight: 700;
      font-size: 0.88rem;
      padding: 0.68rem 0.25rem;
      border-bottom: 3px solid transparent;
      cursor: pointer;
      transition: color 0.15s ease, border-color 0.15s ease;
    }
    #view-rutinas .hy-tab-btn.active {
      color: var(--hy-blue);
      border-bottom-color: var(--hy-blue);
    }

    #view-rutinas .hy-content {
      max-width: 680px;
      margin: 0 auto;
      padding: 0.9rem 0.85rem 1rem;
    }
    #view-rutinas .hy-section-kicker {
      margin: 0.15rem 0 0.7rem;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--hy-muted);
    }

    /* ---- Tarjetas de rutinas Personalizado ---- */
    #view-rutinas .hy-card {
      background: var(--hy-surface);
      border: 1px solid var(--hy-border);
      border-radius: 16px;
      padding: 1rem;
      box-shadow: var(--hy-shadow);
      margin-bottom: 0.9rem;
    }
    #view-rutinas .hy-routine-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.65rem;
    }
    #view-rutinas .hy-routine-name {
      margin: 0;
      font-size: 1.08rem;
      font-weight: 800;
      color: var(--hy-text);
    }
    #view-rutinas .hy-routine-sub {
      margin: 0.15rem 0 0;
      font-size: 0.84rem;
      color: var(--hy-muted);
    }
    #view-rutinas .hy-avatar {
      width: 44px;
      height: 44px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-weight: 800;
      font-size: 0.95rem;
      flex-shrink: 0;
      letter-spacing: 0.02em;
    }
    #view-rutinas .hy-preview-list {
      display: flex;
      flex-direction: column;
    }
    #view-rutinas .hy-preview-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem;
      padding: 0.56rem 0;
      border-bottom: 1px solid var(--hy-border);
      font-size: 0.9rem;
      color: var(--hy-text);
    }
    #view-rutinas .hy-preview-row:last-child { border-bottom: 0; }
    #view-rutinas .hy-preview-scheme {
      font-weight: 700;
      color: var(--hy-text);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    #view-rutinas .hy-routine-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: 0.65rem;
      padding-top: 0.5rem;
      border-top: 1px solid var(--hy-border);
      flex-wrap: wrap;
    }
    #view-rutinas .hy-routine-footer-actions {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }
    #view-rutinas .hy-link-btn {
      border: 0;
      background: transparent;
      color: var(--hy-blue);
      font-weight: 700;
      font-size: 0.88rem;
      cursor: pointer;
      padding: 0.3rem 0.25rem;
    }
    #view-rutinas .hy-pill-primary {
      border: 0;
      background: var(--hy-blue);
      color: #ffffff;
      border-radius: 999px;
      padding: 0.48rem 0.95rem;
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
    }
    #view-rutinas .hy-pill-soft {
      border: 1px solid var(--hy-border);
      background: var(--hy-bg);
      color: var(--hy-text);
      border-radius: 999px;
      padding: 0.44rem 0.82rem;
      font-weight: 700;
      font-size: 0.83rem;
      cursor: pointer;
    }

    /* ---- Botón flotante + NUEVO ---- */
    #view-rutinas .hy-fab {
      position: fixed;
      right: 1rem;
      bottom: 5.1rem;
      z-index: 45;
      border: 0;
      border-radius: 999px;
      background: var(--hy-blue);
      color: #ffffff;
      padding: 0.86rem 1.35rem;
      font-weight: 800;
      font-size: 0.94rem;
      letter-spacing: 0.03em;
      box-shadow: 0 10px 24px rgba(43, 78, 230, 0.35);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }
    #view-rutinas .hy-fab-circle {
      width: 56px;
      height: 56px;
      padding: 0;
      justify-content: center;
      font-size: 1.65rem;
    }

    /* ---- Modo de edición de rutina (pantalla completa) ---- */
    #view-rutinas .hy-editor-overlay {
      position: fixed;
      inset: 0;
      z-index: 1220;
      background: var(--hy-bg);
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }
    #view-rutinas .hy-editor-overlay[hidden] { display: none; }
    #view-rutinas .hy-editor-header {
      position: sticky;
      top: 0;
      z-index: 10;
      background: var(--hy-blue);
      color: #ffffff;
      padding: max(0.85rem, env(safe-area-inset-top)) 0.95rem 0.9rem;
      display: grid;
      grid-template-columns: 44px 1fr auto;
      align-items: center;
      gap: 0.55rem;
    }
    #view-rutinas .hy-editor-back {
      border: 0;
      background: transparent;
      color: #ffffff;
      font-size: 1.4rem;
      cursor: pointer;
      width: 40px;
      height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    #view-rutinas .hy-editor-title-wrap {
      text-align: center;
      min-width: 0;
    }
    #view-rutinas .hy-editor-name-row {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      max-width: 100%;
    }
    #view-rutinas .hy-editor-name-input {
      border: 0;
      background: transparent;
      color: #ffffff;
      font-size: 1.15rem;
      font-weight: 800;
      text-align: center;
      max-width: 220px;
      padding: 0.15rem 0.3rem;
      border-radius: 8px;
    }
    #view-rutinas .hy-editor-name-input:focus {
      outline: 2px solid rgba(255, 255, 255, 0.7);
      background: rgba(255, 255, 255, 0.12);
    }
    #view-rutinas .hy-editor-sub {
      display: block;
      font-size: 0.78rem;
      opacity: 0.9;
    }
    #view-rutinas .hy-editor-save {
      border: 1.5px solid rgba(255, 255, 255, 0.65);
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      border-radius: 999px;
      padding: 0.45rem 0.95rem;
      font-weight: 800;
      font-size: 0.88rem;
      cursor: pointer;
    }
    #view-rutinas .hy-editor-body {
      max-width: 680px;
      width: 100%;
      margin: 0 auto;
      padding: 1rem 0.9rem 2.5rem;
    }
    #view-rutinas .hy-add-big-btn {
      width: 100%;
      border: 1px solid var(--hy-border);
      background: var(--hy-surface);
      color: var(--hy-blue);
      border-radius: 16px;
      padding: 0.95rem 1rem;
      font-weight: 800;
      font-size: 0.98rem;
      box-shadow: var(--hy-shadow);
      cursor: pointer;
      margin-bottom: 0.95rem;
    }
    #view-rutinas .hy-editor-card {
      background: var(--hy-surface);
      border: 1px solid var(--hy-border);
      border-radius: 16px;
      padding: 0.9rem;
      box-shadow: var(--hy-shadow);
      margin-bottom: 0.8rem;
    }
    #view-rutinas .hy-editor-card.hy-dragging {
      opacity: 0.7;
      outline: 2px solid var(--hy-blue);
    }
    #view-rutinas .hy-editor-card.hy-drop-before { box-shadow: 0 -4px 0 0 var(--hy-blue); }
    #view-rutinas .hy-editor-card.hy-drop-after { box-shadow: 0 4px 0 0 var(--hy-blue); }
    #view-rutinas .hy-editor-card-top {
      display: grid;
      grid-template-columns: 24px 54px 1fr auto;
      align-items: center;
      gap: 0.65rem;
      padding-bottom: 0.7rem;
      border-bottom: 1px solid var(--hy-border);
    }
    #view-rutinas .hy-drag-grip {
      border: 0;
      background: transparent;
      color: var(--hy-muted);
      font-size: 1.25rem;
      cursor: grab;
      touch-action: none;
      padding: 0.35rem 0.1rem;
    }
    #view-rutinas .hy-thumb {
      width: 54px;
      height: 54px;
      border-radius: 12px;
      border: 1px solid var(--hy-border);
      background: var(--hy-bg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.05rem;
      color: var(--hy-text);
      overflow: hidden;
      flex-shrink: 0;
    }
    #view-rutinas .hy-thumb img,
    #view-rutinas .hy-thumb video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    #view-rutinas .hy-editor-card-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-top: 0.68rem;
      flex-wrap: wrap;
    }
    #view-rutinas .hy-editor-mini-inputs {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      flex-wrap: wrap;
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--hy-text);
    }
    #view-rutinas .hy-editor-mini-inputs input {
      width: 58px;
      padding: 0.25rem 0.35rem;
      border-radius: 8px;
      border: 1px solid var(--hy-border);
      background: var(--hy-bg);
      color: var(--hy-text);
      font-weight: 700;
      text-align: center;
    }
    #view-rutinas .hy-chip {
      border: 0;
      border-radius: 999px;
      padding: 0.3rem 0.72rem;
      font-size: 0.78rem;
      font-weight: 700;
      background: var(--hy-blue-soft);
      color: var(--hy-blue);
      cursor: pointer;
    }
    #view-rutinas .hy-chip-muted {
      background: var(--hy-bg);
      color: var(--hy-muted);
      border: 1px solid var(--hy-border);
    }
    #view-rutinas .hy-info-banner {
      background: var(--hy-blue-soft);
      color: var(--hy-text);
      border-radius: 12px;
      padding: 0.72rem 0.9rem;
      font-size: 0.84rem;
      font-weight: 600;
      margin-top: 0.4rem;
    }

    /* ---- Hoja deslizable Añadir ejercicios & Catálogo ---- */
    #view-rutinas .hy-sheet {
      max-width: 560px;
      width: min(96vw, 560px);
      border-radius: 22px;
      padding: 1rem;
      background: var(--hy-surface);
      color: var(--hy-text);
    }
    #view-rutinas .hy-search-box {
      width: 100%;
      border: 0;
      border-radius: 999px;
      background: var(--hy-bg);
      color: var(--hy-text);
      padding: 0.72rem 1rem;
      font-size: 0.92rem;
      margin: 0.65rem 0;
    }
    #view-rutinas .hy-filter-row {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
      margin-bottom: 0.7rem;
    }
    #view-rutinas .hy-filter-select {
      border: 0;
      border-radius: 999px;
      background: var(--hy-bg);
      color: var(--hy-text);
      padding: 0.45rem 0.85rem;
      font-size: 0.84rem;
      font-weight: 700;
    }
    #view-rutinas .hy-picker-list {
      max-height: 55vh;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      padding-right: 0.15rem;
    }
    #view-rutinas .hy-picker-row {
      display: grid;
      grid-template-columns: 28px 50px 1fr;
      align-items: center;
      gap: 0.65rem;
      padding: 0.62rem 0.72rem;
      border: 1px solid var(--hy-border);
      border-radius: 14px;
      background: var(--hy-surface);
      cursor: pointer;
      text-align: left;
      width: 100%;
    }
    #view-rutinas .hy-picker-row.catalog-row {
      grid-template-columns: 50px 1fr auto;
    }
    #view-rutinas .hy-radio-circle {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 2px solid #CBD5E1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      font-weight: 800;
      color: #ffffff;
    }
    #view-rutinas .hy-picker-row.selected .hy-radio-circle {
      border-color: var(--hy-blue);
      background: var(--hy-blue);
    }
    #view-rutinas .hy-picker-row.selected {
      border-color: var(--hy-blue);
      background: var(--hy-blue-soft);
    }

    /* ---- Pestaña Informe ---- */
    #view-rutinas .hy-kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.6rem;
      margin: 0.6rem 0 1rem;
    }
    #view-rutinas .hy-kpi-label {
      display: block;
      font-size: 0.8rem;
      color: var(--hy-muted);
    }
    #view-rutinas .hy-kpi-value {
      display: block;
      font-size: 1.38rem;
      font-weight: 900;
      color: var(--hy-blue);
      margin-top: 0.15rem;
      font-variant-numeric: tabular-nums;
    }
    #view-rutinas .hy-bar-chart {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: end;
      gap: 0.75rem;
      height: 120px;
      padding: 0.6rem 0.4rem 0;
    }
    #view-rutinas .hy-bar-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      gap: 0.38rem;
      height: 100%;
    }
    #view-rutinas .hy-bar-fill {
      width: 20px;
      border-radius: 999px;
      background: var(--hy-blue);
      min-height: 6px;
      transition: height 0.25s ease;
    }
    #view-rutinas .hy-bar-label {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--hy-muted);
    }
    #view-rutinas .hy-week-strip {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.35rem;
      text-align: center;
      margin: 0.75rem 0 0.9rem;
    }
    #view-rutinas .hy-week-day {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.2rem;
      padding: 0.35rem 0.15rem;
      border-radius: 999px;
      font-size: 0.78rem;
      color: var(--hy-muted);
    }
    #view-rutinas .hy-week-day strong {
      font-size: 0.92rem;
      color: var(--hy-text);
    }
    #view-rutinas .hy-week-day.trained strong {
      color: var(--hy-blue);
    }
    #view-rutinas .hy-week-day.today {
      background: #111827;
      color: #ffffff;
    }
    [data-theme="dark"] #view-rutinas .hy-week-day.today {
      background: var(--hy-blue);
    }
    #view-rutinas .hy-week-day.today strong { color: #ffffff; }
    #view-rutinas .hy-body-map {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1.5rem;
      padding: 0.6rem 0;
    }
    #view-rutinas .hy-body-map svg {
      width: 118px;
      height: 195px;
    }
    #view-rutinas .hy-legend-bar {
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.78rem;
      color: var(--hy-muted);
      margin-top: 0.45rem;
    }
    #view-rutinas .hy-legend-gradient {
      height: 7px;
      border-radius: 999px;
      background: linear-gradient(90deg, #2B4EE6 0%, #93C5FD 65%, #E2E8F0 100%);
    }
    #view-rutinas .hy-weight-chart {
      width: 100%;
      height: 92px;
      margin-top: 0.55rem;
    }

    /* ---- Entrenamiento en vivo (estética Leap Fitness, captura 4) ---- */
    #view-entreno-vivo {
      padding: 0 0 8.5rem;
    }
    #view-entreno-vivo .live-topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: var(--hy-surface);
      border-bottom: 1px solid var(--hy-border);
      padding: 0.72rem 0.9rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem;
    }
    #view-entreno-vivo .live-routine-heading {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
    }
    #view-entreno-vivo .live-routine-heading small { display: none; }
    #view-entreno-vivo #live-routine-name {
      font-size: 1.06rem;
      font-weight: 800;
      color: var(--hy-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #view-entreno-vivo .live-clock-box {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      background: var(--hy-blue-soft);
      color: var(--hy-blue);
      padding: 0.24rem 0.62rem;
      border-radius: 999px;
      font-weight: 800;
      font-size: 0.85rem;
      font-variant-numeric: tabular-nums;
    }
    #view-entreno-vivo .live-clock-box small { display: none; }
    #view-entreno-vivo .live-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.45rem;
      padding: 0.5rem 0.9rem;
      background: var(--hy-surface);
      border-bottom: 1px solid var(--hy-border);
      flex-wrap: wrap;
      font-size: 0.84rem;
    }
    #view-entreno-vivo .live-progress {
      max-width: 680px;
      margin: 0.65rem auto 0.25rem;
      padding: 0 0.85rem;
      text-align: center;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--hy-muted);
    }
    #view-entreno-vivo .live-exercises {
      max-width: 680px;
      margin: 0 auto;
      padding: 0.4rem 0.85rem;
    }
    #view-entreno-vivo .live-exercise-card {
      background: var(--hy-surface);
      border: 1px solid var(--hy-border);
      border-radius: 16px;
      padding: 0.95rem;
      box-shadow: var(--hy-shadow);
    }
    #view-entreno-vivo .hy-live-head {
      display: grid;
      grid-template-columns: 22px 52px 1fr auto;
      align-items: center;
      gap: 0.58rem;
      margin-bottom: 0.65rem;
    }
    #view-entreno-vivo .hy-live-thumb {
      width: 52px;
      height: 52px;
      border-radius: 12px;
      border: 1px solid var(--hy-border);
      background: var(--hy-bg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      color: var(--hy-text);
      overflow: hidden;
    }
    #view-entreno-vivo .hy-live-thumb img,
    #view-entreno-vivo .hy-live-thumb video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    #view-entreno-vivo .hy-live-clear-btn {
      border: 1.5px solid #FCA5A5;
      background: var(--hy-danger-soft);
      color: var(--hy-danger);
      border-radius: 999px;
      padding: 0.34rem 0.72rem;
      font-weight: 700;
      font-size: 0.78rem;
      cursor: pointer;
    }
    #view-entreno-vivo .hy-live-mode-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-bottom: 0.65rem;
      flex-wrap: wrap;
    }
    #view-entreno-vivo .hy-mode-segmented {
      display: inline-flex;
      background: var(--hy-bg);
      border-radius: 999px;
      padding: 3px;
      gap: 2px;
    }
    #view-entreno-vivo .hy-mode-btn {
      border: 0;
      border-radius: 999px;
      padding: 0.34rem 0.78rem;
      font-size: 0.82rem;
      font-weight: 700;
      background: transparent;
      color: var(--hy-muted);
      cursor: pointer;
    }
    #view-entreno-vivo .hy-mode-btn.active {
      background: var(--hy-blue);
      color: #ffffff;
    }
    #view-entreno-vivo .hy-1rm-badge {
      background: var(--hy-blue-soft);
      color: var(--hy-blue);
      border-radius: 8px;
      padding: 0.26rem 0.6rem;
      font-size: 0.8rem;
      font-weight: 800;
    }
    #view-entreno-vivo .hy-pr-badge {
      background: #FEF3C7;
      color: #B45309;
      border-radius: 8px;
      padding: 0.24rem 0.55rem;
      font-size: 0.76rem;
      font-weight: 800;
    }
    #view-entreno-vivo .hy-set-table-head,
    #view-entreno-vivo .hy-set-row {
      display: grid;
      grid-template-columns: 28px minmax(52px, 0.75fr) minmax(98px, 1.15fr) minmax(88px, 1fr) 36px;
      align-items: center;
      gap: 0.35rem;
      padding: 0.42rem 0.25rem;
    }
    #view-entreno-vivo .hy-set-table-head {
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--hy-muted);
      border-bottom: 1px solid var(--hy-border);
      text-align: center;
    }
    #view-entreno-vivo .hy-set-row {
      border-bottom: 1px solid var(--hy-border);
      border-radius: 10px;
      margin: 0.14rem 0;
    }
    #view-entreno-vivo .hy-set-row.workout-set-done {
      background: var(--hy-blue-soft);
    }
    #view-entreno-vivo .hy-set-row.workout-set-timed {
      grid-template-columns: 28px minmax(58px, 0.8fr) 1fr auto 36px;
    }
    #view-entreno-vivo .hy-stepper-pill {
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      border: 1px solid var(--hy-border);
      border-radius: 10px;
      background: var(--hy-surface);
      padding: 0.14rem 0.18rem;
      gap: 0.12rem;
    }
    #view-entreno-vivo .hy-stepper-pill button {
      border: 0;
      background: transparent;
      color: var(--hy-muted);
      font-weight: 800;
      font-size: 1rem;
      width: 26px;
      height: 28px;
      cursor: pointer;
      touch-action: manipulation;
    }
    #view-entreno-vivo .hy-stepper-pill input {
      width: 44px;
      border: 0;
      background: transparent;
      color: var(--hy-text);
      font-weight: 800;
      font-size: 0.9rem;
      text-align: center;
      padding: 0;
      font-variant-numeric: tabular-nums;
    }
    #view-entreno-vivo .hy-set-check {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      border: 2px solid #CBD5E1;
      background: var(--hy-surface);
      color: transparent;
      font-weight: 900;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto;
    }
    #view-entreno-vivo .hy-set-check[aria-pressed="true"] {
      border-color: var(--hy-blue);
      background: var(--hy-blue);
      color: #ffffff;
    }
    #view-entreno-vivo .hy-live-card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: 0.65rem;
      flex-wrap: wrap;
    }
    #view-entreno-vivo .hy-note-input {
      width: 100%;
      margin-top: 0.6rem;
      border: 0;
      border-radius: 10px;
      background: var(--hy-bg);
      color: var(--hy-text);
      padding: 0.58rem 0.78rem;
      font-size: 0.85rem;
    }
    #view-entreno-vivo #live-rest-bar {
      position: fixed;
      left: 0.85rem;
      right: 0.85rem;
      bottom: 4.5rem;
      max-width: 660px;
      margin: 0 auto;
      z-index: 60;
      background: linear-gradient(135deg, #2447E0, #2B59F5);
      color: #ffffff;
      border-radius: 16px;
      padding: 0.72rem 0.95rem;
      box-shadow: 0 12px 28px rgba(43, 78, 230, 0.36);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem;
    }
    #view-entreno-vivo #live-rest-bar[hidden] { display: none; }
    #view-entreno-vivo .rest-controls button {
      border: 0;
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
      border-radius: 999px;
      padding: 0.42rem 0.78rem;
      font-weight: 700;
      font-size: 0.82rem;
      cursor: pointer;
    }
  `;
  document.head.append(style);
}
