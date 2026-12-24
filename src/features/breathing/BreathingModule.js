import { BREATHING_TABS } from './BreathingData.js';

const STYLE_ID = 'breathing-v2-style';

export function ensureBreathingStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #mente-breathing-panel .breath-shell { display: grid; gap: .75rem; }
    #mente-breathing-panel .breath-topbar { display:flex; align-items:stretch; justify-content:space-between; gap:.6rem; flex-wrap:wrap; }
    #mente-breathing-panel .breath-topbar .card { margin:0; flex:1 1 220px; display:grid; gap:.35rem; }
    #mente-breathing-panel .breath-topbar p { margin:0; }
    #mente-breathing-panel .breath-topbar label { display:grid; gap:.2rem; font-size:.84rem; }
    #mente-breathing-panel .breath-topbar-controls { display:flex; gap:.4rem; align-items:center; }
    #mente-breathing-panel .breath-tabs { display:grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap:.45rem; }
    #mente-breathing-panel .breath-list { display:grid; gap:.65rem; }
    #mente-breathing-panel .breath-card { border-radius:16px; border:1px solid var(--border); padding:.9rem; position:relative; overflow:hidden; background:var(--surface); color:var(--text); }
    #mente-breathing-panel .breath-card h4 { margin:0; color:var(--text); }
    #mente-breathing-panel .breath-card p { margin:.3rem 0; }
    #mente-breathing-panel .breath-card .breath-symbol { font-size:1.5rem; width:2.6rem; height:2.6rem; flex:0 0 auto; display:grid; place-items:center; border-radius:12px; }
    #mente-breathing-panel .breath-card-head { display:flex; gap:.7rem; align-items:flex-start; justify-content:space-between; }
    #mente-breathing-panel .breath-card-info { flex:1; min-width:0; }
    #mente-breathing-panel .breath-card-actions { display:flex; gap:.45rem; flex-wrap:wrap; align-items:center; margin-top:.6rem; }
    #mente-breathing-panel .breath-card-actions .btn-primary-full { flex:1 1 130px; }
    #mente-breathing-panel .breath-card-actions select,
    #mente-breathing-panel .breath-card-actions input { flex:1 1 105px; min-width:95px; }
    #mente-breathing-panel .breath-custom-add { width:100%; border:2px dashed var(--border); border-radius:16px; padding:1rem; text-align:center; background:var(--surface-soft); color:var(--text); font-weight:700; cursor:pointer; }

    #view-mente .breath-player { position:fixed; inset:0; z-index:900; background:radial-gradient(circle at 50% 25%, var(--surface) 0%, var(--surface-soft) 100%); color:var(--text); padding:1rem; display:grid; grid-template-rows:auto 1fr auto auto auto; gap:.75rem; overflow-y:auto; }
    #view-mente .breath-player[hidden] { display:none; }
    #view-mente .breath-player-head { display:flex; justify-content:space-between; align-items:center; gap:.5rem; flex-wrap:wrap; }
    #view-mente .breath-player-title { text-align:center; margin:0; font-size:1.05rem; color:var(--muted); }
    #view-mente .breath-orb-shell { display:grid; place-items:center; min-height:240px; }
    #view-mente .breath-orb { position:relative; width:min(66vw,270px); height:min(66vw,270px); display:grid; place-items:center; transform:scale(var(--orb-scale,1)); transition:transform .22s linear; will-change:transform; }
    #view-mente .breath-ring { position:absolute; border-radius:50%; border:2px solid color-mix(in srgb, var(--orb-strong, #2563eb) 38%, transparent); animation: breath-wave 3.2s ease-in-out infinite; }
    #view-mente .ring-1 { inset:12%; }
    #view-mente .ring-2 { inset:0%; animation-delay:.45s; }
    #view-mente .breath-core { width:56%; height:56%; border-radius:50%; display:grid; place-items:center; background:var(--orb-soft, #dbeafe); color:var(--orb-strong, #1d4ed8); font-size:2.2rem; font-weight:800; box-shadow:0 12px 30px rgba(0,0,0,.15); font-variant-numeric:tabular-nums; }
    #view-mente .breath-phase { text-align:center; font-size:1.25rem; font-weight:700; margin:0; }
    #view-mente .breath-player-controls { display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:.5rem; }
    #view-mente .breath-audio-controls { display:grid; gap:.45rem; padding:.75rem; border:1px solid var(--border); border-radius:12px; background:var(--surface); }
    #view-mente .breath-audio-controls label { display:flex; align-items:center; justify-content:space-between; gap:.6rem; font-size:.86rem; margin:0; }
    #view-mente .breath-audio-controls input[type="range"] { flex:1; max-width:220px; }
    #view-mente .breath-audio-controls input[type="checkbox"] { width:auto; margin:0; }

    #view-mente .breath-grid-2 { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.55rem; }
    #view-mente .breath-settings-form, #view-mente .breath-custom-form { display:grid; gap:.7rem; min-width:min(90vw,520px); }
    #view-mente .breath-settings-form fieldset { border:1px solid var(--border); border-radius:12px; padding:.7rem; display:grid; gap:.45rem; }
    #view-mente .breath-settings-form .inline-check,
    #view-mente .breath-custom-form .inline-check { display:flex; align-items:center; gap:.5rem; margin:0; }
    #view-mente .breath-settings-form .inline-check input,
    #view-mente .breath-custom-form .inline-check input { width:auto; margin:0; }
    #view-mente .breath-settings-actions { display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:.45rem; }

    #mente-breathing-panel .breath-progress-periods { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:.35rem; }
    #mente-breathing-panel .breath-progress-summary { display:grid; grid-template-columns:1fr 1fr; gap:.55rem; margin-top:.65rem; }
    #mente-breathing-panel .breath-progress-summary .card { margin:0; text-align:center; }
    #mente-breathing-panel .breath-progress-summary span { display:block; font-size:1.6rem; font-weight:800; margin-top:.2rem; }
    #mente-breathing-panel .breath-bars-grid { display:grid; gap:.45rem; }
    #mente-breathing-panel .breath-bar-row { display:grid; grid-template-columns:3.2rem 1fr auto; align-items:center; gap:.45rem; }
    #mente-breathing-panel .breath-bar-row div { background:var(--border); border-radius:999px; overflow:hidden; min-height:.65rem; }
    #mente-breathing-panel .breath-bar-row i { display:block; height:.65rem; background:var(--primary, #2563eb); border-radius:999px; }
    #mente-breathing-panel .breath-session-list { display:grid; gap:.45rem; margin-top:.65rem; }
    #mente-breathing-panel .breath-session-item { border:1px solid var(--border); border-radius:10px; padding:.6rem; background:var(--surface); display:grid; gap:.15rem; }
    @keyframes breath-wave { from { transform:scale(.9); opacity:.22; } to { transform:scale(1.06); opacity:.58; } }
  `;
  document.head.append(style);
}

export function createBreathingLayout(panel) {
  panel.replaceChildren();
  const shell = document.createElement('div');
  shell.className = 'breath-shell';

  const topbar = document.createElement('div');
  topbar.className = 'breath-topbar';

  const ambientCard = document.createElement('div');
  ambientCard.className = 'card';
  const ambientTitle = document.createElement('p');
  ambientTitle.append('Sonido de fondo: ');
  const ambientStrong = document.createElement('strong');
  ambientStrong.dataset.breathingAmbientLabel = 'true';
  ambientStrong.textContent = 'Lluvia en el bosque';
  ambientTitle.append(ambientStrong);

  const volumeLabel = document.createElement('label');
  volumeLabel.textContent = 'Volumen ambiente';
  const volumeRange = document.createElement('input');
  volumeRange.type = 'range';
  volumeRange.min = '0';
  volumeRange.max = '100';
  volumeRange.value = '45';
  volumeRange.dataset.breathingGlobalVolume = 'true';
  volumeLabel.append(volumeRange);
  ambientCard.append(ambientTitle, volumeLabel);

  const topControls = document.createElement('div');
  topControls.className = 'breath-topbar-controls';
  const settingsBtn = document.createElement('button');
  settingsBtn.type = 'button';
  settingsBtn.className = 'btn-ghost-sm';
  settingsBtn.dataset.breathingAction = 'open-settings';
  settingsBtn.textContent = '⚙️ Ajustes';
  topControls.append(settingsBtn);

  topbar.append(ambientCard, topControls);

  const tabs = document.createElement('div');
  tabs.className = 'breath-tabs segmented-control dark-seg';
  tabs.setAttribute('role', 'tablist');
  [
    [BREATHING_TABS.defaults, '🌿 Por Defecto', true],
    [BREATHING_TABS.custom, '✨ Personalizado', false],
    [BREATHING_TABS.progress, '📊 Progreso', false]
  ].forEach(([tabId, label, active]) => {
    const btn = document.createElement('button');
    btn.className = active ? 'seg-btn active' : 'seg-btn';
    btn.type = 'button';
    btn.dataset.breathingTab = tabId;
    btn.setAttribute('aria-pressed', String(active));
    btn.textContent = label;
    tabs.append(btn);
  });

  const defaultsSection = document.createElement('section');
  defaultsSection.className = 'breath-list';
  defaultsSection.dataset.breathingPanel = BREATHING_TABS.defaults;

  const customSection = document.createElement('section');
  customSection.className = 'breath-list';
  customSection.dataset.breathingPanel = BREATHING_TABS.custom;
  customSection.hidden = true;

  const progressSection = document.createElement('section');
  progressSection.dataset.breathingPanel = BREATHING_TABS.progress;
  progressSection.hidden = true;

  shell.append(topbar, tabs, defaultsSection, customSection, progressSection);
  panel.append(shell);
  return shell;
}
