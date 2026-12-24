import { BREATHING_TABS } from './BreathingData.js';

const STYLE_ID = 'breathing-v2-style';

export function ensureBreathingStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #mente-breathing-panel .breath-shell { display: grid; gap: .75rem; }
    #mente-breathing-panel .breath-topbar { display:flex; align-items:center; justify-content:space-between; gap:.6rem; }
    #mente-breathing-panel .breath-topbar .card { margin:0; flex:1; }
    #mente-breathing-panel .breath-topbar-controls { display:flex; gap:.4rem; align-items:center; }
    #mente-breathing-panel .breath-tabs { display:grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap:.45rem; }
    #mente-breathing-panel .breath-card { border-radius:16px; border:1px solid var(--border); padding:.9rem; position:relative; overflow:hidden; }
    #mente-breathing-panel .breath-card h4 { margin:0; }
    #mente-breathing-panel .breath-card p { margin:.3rem 0; }
    #mente-breathing-panel .breath-card .breath-symbol { font-size:1.55rem; width:2.5rem; height:2.5rem; display:grid; place-items:center; border-radius:12px; }
    #mente-breathing-panel .breath-card-head { display:flex; gap:.7rem; align-items:flex-start; justify-content:space-between; }
    #mente-breathing-panel .breath-card-actions { display:flex; gap:.45rem; flex-wrap:wrap; margin-top:.4rem; }
    #mente-breathing-panel .breath-custom-add { border:2px dashed var(--border); border-radius:16px; padding:1rem; text-align:center; }
    #mente-breathing-panel .breath-player { position:fixed; inset:0; z-index:40; background:radial-gradient(circle at 50% 20%, #eff7ff 0%, #dbe9f5 45%, #cbdceb 100%); padding:1rem; display:grid; grid-template-rows:auto 1fr auto auto; }
    #mente-breathing-panel .breath-player-head { display:flex; justify-content:space-between; align-items:center; gap:.5rem; }
    #mente-breathing-panel .breath-orb-shell { display:grid; place-items:center; }
    #mente-breathing-panel .breath-orb { position:relative; width:min(72vw,320px); height:min(72vw,320px); display:grid; place-items:center; transform:scale(var(--orb-scale,1)); transition: transform 1.1s cubic-bezier(.4,0,.2,1); }
    #mente-breathing-panel .breath-ring { position:absolute; border-radius:50%; border:2px solid color-mix(in srgb, var(--orb-strong) 35%, transparent); animation: breath-wave 2.8s ease-in-out infinite; }
    #mente-breathing-panel .ring-1 { inset:12%; }
    #mente-breathing-panel .ring-2 { inset:0%; animation-delay:.35s; }
    #mente-breathing-panel .breath-core { width:52%; height:52%; border-radius:50%; display:grid; place-items:center; background:var(--orb-soft); color:var(--orb-strong); font-size:2.3rem; font-weight:800; box-shadow:0 12px 30px #0000001f; }
    #mente-breathing-panel .breath-phase { text-align:center; font-size:1.2rem; font-weight:700; margin:0; }
    #mente-breathing-panel .breath-player-controls { display:grid; grid-template-columns:1fr 1fr; gap:.5rem; }
    #mente-breathing-panel .breath-audio-controls { display:grid; gap:.35rem; }
    #mente-breathing-panel .breath-audio-controls label { display:grid; gap:.2rem; font-size:.86rem; }
    #mente-breathing-panel .breath-grid-2 { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.55rem; }
    #mente-breathing-panel .breath-settings-form, #mente-breathing-panel .breath-custom-form { display:grid; gap:.7rem; min-width:min(94vw,560px); }
    #mente-breathing-panel .breath-settings-actions { display:grid; grid-template-columns:1fr 1fr; gap:.45rem; }
    #mente-breathing-panel .breath-progress-periods { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:.35rem; }
    #mente-breathing-panel .breath-progress-summary { display:grid; grid-template-columns:1fr 1fr; gap:.55rem; }
    #mente-breathing-panel .breath-progress-summary .card { margin:0; text-align:center; }
    #mente-breathing-panel .breath-progress-summary span { display:block; font-size:1.6rem; font-weight:800; margin-top:.2rem; }
    #mente-breathing-panel .breath-bars-grid { display:grid; gap:.45rem; }
    #mente-breathing-panel .breath-bar-row { display:grid; grid-template-columns:3rem 1fr auto; align-items:center; gap:.4rem; }
    #mente-breathing-panel .breath-bar-row div { background:#e2e8f0; border-radius:999px; overflow:hidden; min-height:.6rem; }
    #mente-breathing-panel .breath-bar-row i { display:block; height:100%; background:#4d7ea8; }
    #mente-breathing-panel .breath-session-list { display:grid; gap:.45rem; }
    #mente-breathing-panel .breath-session-item { border:1px solid var(--border); border-radius:10px; padding:.55rem; display:grid; gap:.15rem; }
    @keyframes breath-wave { from { transform:scale(.88); opacity:.25; } to { transform:scale(1.06); opacity:.6; } }
  `;
  document.head.append(style);
}

export function createBreathingLayout(panel) {
  panel.replaceChildren();
  const shell = document.createElement('div');
  shell.className = 'breath-shell';
  shell.innerHTML = `
    <div class="breath-topbar">
      <div class="card">
        <p>Sonido de fondo: <strong data-breathing-ambient-label>Lluvia en el bosque</strong></p>
        <label>Volumen ambiente
          <input type="range" min="0" max="100" value="45" data-breathing-global-volume>
        </label>
      </div>
      <div class="breath-topbar-controls">
        <button type="button" class="btn-ghost-sm" data-breathing-action="open-settings">?? Ajustes</button>
      </div>
    </div>
    <div class="breath-tabs" role="tablist">
      <button class="seg-btn active" type="button" data-breathing-tab="${BREATHING_TABS.defaults}" aria-pressed="true">?? Por Defecto</button>
      <button class="seg-btn" type="button" data-breathing-tab="${BREATHING_TABS.custom}" aria-pressed="false">?? Personalizado</button>
      <button class="seg-btn" type="button" data-breathing-tab="${BREATHING_TABS.progress}" aria-pressed="false">?? Progreso</button>
    </div>
    <section data-breathing-panel="${BREATHING_TABS.defaults}"></section>
    <section data-breathing-panel="${BREATHING_TABS.custom}" hidden></section>
    <section data-breathing-panel="${BREATHING_TABS.progress}" hidden></section>
  `;
  panel.append(shell);
  return shell;
}
