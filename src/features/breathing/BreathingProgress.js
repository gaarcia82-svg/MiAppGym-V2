import { formatClock } from './BreathingData.js';

const PERIODS = [
  { id: 'day', label: 'Día' },
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mes' },
  { id: 'year', label: 'Año' }
];

export function createBreathingProgress({ getSessions, runAction }) {
  let period = 'week';

  function filterByPeriod(sessions) {
    const now = new Date();
    return sessions.filter((session) => {
      const date = new Date(session.timestamp);
      if (Number.isNaN(date.getTime())) return false;
      if (period === 'day') return date.toDateString() === now.toDateString();
      if (period === 'week') return (now.getTime() - date.getTime()) <= 7 * 86400000;
      if (period === 'month') return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      return date.getFullYear() === now.getFullYear();
    });
  }

  function buildBars(sessions) {
    const grouped = new Map();
    sessions.forEach((session) => {
      const key = new Date(session.timestamp).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' });
      grouped.set(key, (grouped.get(key) || 0) + session.durationSeconds);
    });
    const entries = [...grouped.entries()].slice(-8);
    const max = Math.max(1, ...entries.map(([, value]) => value));
    return entries.map(([label, seconds]) => ({
      label,
      seconds,
      percent: Math.round((seconds / max) * 100)
    }));
  }

  function render(container) {
    const all = getSessions();
    const scoped = filterByPeriod(all);
    const totalMinutes = Math.round(scoped.reduce((sum, item) => sum + item.durationSeconds, 0) / 60);
    const apneaMarks = scoped.filter((item) => item.apneaSeconds > 0);
    const apneaAverage = apneaMarks.length ? Math.round(apneaMarks.reduce((sum, item) => sum + item.apneaSeconds, 0) / apneaMarks.length) : 0;
    const apneaBest = apneaMarks.length ? Math.max(...apneaMarks.map((item) => item.apneaSeconds)) : 0;
    const bars = buildBars(scoped);

    container.replaceChildren();

    const toolbar = document.createElement('div');
    toolbar.className = 'breath-progress-periods';
    PERIODS.forEach((entry) => {
      const button = document.createElement('button');
      button.className = 'seg-btn';
      button.type = 'button';
      button.dataset.period = entry.id;
      button.textContent = entry.label;
      button.setAttribute('aria-pressed', String(entry.id === period));
      if (entry.id === period) button.classList.add('active');
      toolbar.append(button);
    });

    const summary = document.createElement('div');
    summary.className = 'breath-progress-summary';
    summary.innerHTML = `
      <article class="card"><strong>Sesiones Totales</strong><span>${scoped.length}</span></article>
      <article class="card"><strong>Minutos Totales</strong><span>${totalMinutes}</span></article>
    `;

    const barsPanel = document.createElement('section');
    barsPanel.className = 'card breath-bars';
    barsPanel.append(document.createElement('h4'));
    barsPanel.querySelector('h4').textContent = 'Historial por fecha';
    const barsContainer = document.createElement('div');
    barsContainer.className = 'breath-bars-grid';
    if (!bars.length) {
      barsContainer.textContent = 'Aún no hay sesiones para este período.';
    } else {
      bars.forEach((bar) => {
        const row = document.createElement('div');
        row.className = 'breath-bar-row';
        row.innerHTML = `<span>${bar.label}</span><div><i style="width:${bar.percent}%"></i></div><strong>${Math.round(bar.seconds / 60)} min</strong>`;
        barsContainer.append(row);
      });
    }
    barsPanel.append(barsContainer);

    const apnea = document.createElement('section');
    apnea.className = 'card';
    apnea.innerHTML = `
      <h4>Prueba de Contención de Respiración</h4>
      <p>Segundos promedio: <strong>${apneaAverage}</strong></p>
      <p>Duración más larga: <strong>${apneaBest}</strong></p>
    `;

    const list = document.createElement('div');
    list.className = 'breath-session-list';
    const latest = scoped.slice().sort((a, b) => b.timestamp - a.timestamp).slice(0, 12);
    if (!latest.length) {
      list.textContent = 'No hay registros todavía.';
    } else {
      latest.forEach((session) => {
        const item = document.createElement('article');
        item.className = 'breath-session-item';
        const dateLabel = new Date(session.timestamp).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
        const detail = session.apneaSeconds > 0
          ? `Marca: ${session.apneaSeconds}s`
          : `${formatClock(session.durationSeconds)} · ${session.cyclesCompleted} ciclos`;
        item.innerHTML = `<strong>${session.name}</strong><small>${dateLabel}</small><span>${detail}</span>`;
        list.append(item);
      });
    }

    container.append(toolbar, summary, barsPanel, apnea, list);

    toolbar.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('[data-period]');
      if (!button) return;
      runAction(() => {
        period = button.dataset.period;
        render(container);
      });
    });
  }

  return { render };
}
