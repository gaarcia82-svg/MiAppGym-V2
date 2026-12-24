import { formatClock } from './BreathingData.js';
import { createElement } from '../../ui/dom.js';

const PERIODS = [
  { id: 'day', label: 'Día' },
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mes' },
  { id: 'year', label: 'Año' }
];

function formatBarDuration(seconds) {
  const safe = Math.max(0, Math.round(Number(seconds) || 0));
  if (safe < 60) return `${safe} s`;
  const minutes = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem ? `${minutes}m ${rem}s` : `${minutes} min`;
}

export function createBreathingProgress({ getSessions, runAction }) {
  let period = 'week';

  function filterByPeriod(sessions) {
    const now = new Date();
    return sessions.filter((session) => {
      const date = new Date(session.timestamp);
      if (Number.isNaN(date.getTime())) return false;
      if (period === 'day') return date.toDateString() === now.toDateString();
      if (period === 'week') {
        const diff = now.getTime() - date.getTime();
        return diff >= 0 && diff <= 7 * 86400000;
      }
      if (period === 'month') {
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }
      return date.getFullYear() === now.getFullYear();
    });
  }

  function buildBars(sessions) {
    const grouped = new Map();
    sessions
      .slice()
      .sort((a, b) => a.timestamp - b.timestamp)
      .forEach((session) => {
        const key = new Date(session.timestamp).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' });
        grouped.set(key, (grouped.get(key) || 0) + session.durationSeconds);
      });
    const entries = [...grouped.entries()].slice(-8);
    const max = Math.max(1, ...entries.map(([, value]) => value));
    return entries.map(([label, seconds]) => ({
      label,
      seconds,
      percent: Math.max(4, Math.round((seconds / max) * 100))
    }));
  }

  function render(container) {
    const all = getSessions();
    const scoped = filterByPeriod(all);
    const totalSeconds = scoped.reduce((sum, item) => sum + item.durationSeconds, 0);
    const totalMinutesLabel = totalSeconds < 60 && totalSeconds > 0
      ? `${totalSeconds} s`
      : String(Math.round(totalSeconds / 60));
    const apneaMarks = scoped.filter((item) => item.apneaSeconds > 0);
    const apneaAverage = apneaMarks.length
      ? Math.round(apneaMarks.reduce((sum, item) => sum + item.apneaSeconds, 0) / apneaMarks.length)
      : 0;
    const apneaBest = apneaMarks.length ? Math.max(...apneaMarks.map((item) => item.apneaSeconds)) : 0;
    const bars = buildBars(scoped);

    container.replaceChildren();

    const toolbar = createElement('div', 'breath-progress-periods segmented-control dark-seg');
    PERIODS.forEach((entry) => {
      const button = createElement('button', entry.id === period ? 'seg-btn active' : 'seg-btn', entry.label);
      button.type = 'button';
      button.dataset.period = entry.id;
      button.setAttribute('aria-pressed', String(entry.id === period));
      toolbar.append(button);
    });

    const summary = createElement('div', 'breath-progress-summary');
    const cardSessions = createElement('article', 'card');
    cardSessions.append(createElement('strong', '', 'Sesiones Totales'), createElement('span', '', String(scoped.length)));
    const cardMinutes = createElement('article', 'card');
    cardMinutes.append(
      createElement('strong', '', totalSeconds < 60 && totalSeconds > 0 ? 'Tiempo Total' : 'Minutos Totales'),
      createElement('span', '', totalMinutesLabel)
    );
    summary.append(cardSessions, cardMinutes);

    const barsPanel = createElement('section', 'card breath-bars');
    barsPanel.append(createElement('h4', '', 'Historial por fecha'));
    const barsContainer = createElement('div', 'breath-bars-grid');
    if (!bars.length) {
      barsContainer.append(createElement('p', 'muted', 'Aún no hay sesiones para este período.'));
    } else {
      bars.forEach((bar) => {
        const row = createElement('div', 'breath-bar-row');
        const label = createElement('span', '', bar.label);
        const track = document.createElement('div');
        const fill = document.createElement('i');
        fill.style.width = `${bar.percent}%`;
        track.append(fill);
        const value = createElement('strong', '', formatBarDuration(bar.seconds));
        row.append(label, track, value);
        barsContainer.append(row);
      });
    }
    barsPanel.append(barsContainer);

    const apnea = createElement('section', 'card');
    apnea.append(createElement('h4', '', 'Prueba de Contención (Apnea)'));
    const avgP = document.createElement('p');
    avgP.append('Segundos promedio: ', createElement('strong', '', `${apneaAverage} s`));
    const bestP = document.createElement('p');
    bestP.append('Duración más larga: ', createElement('strong', '', `${apneaBest} s`));
    apnea.append(avgP, bestP);

    const list = createElement('div', 'breath-session-list');
    const latest = scoped.slice().sort((a, b) => b.timestamp - a.timestamp).slice(0, 12);
    if (!latest.length) {
      list.append(createElement('p', 'muted', 'No hay registros todavía.'));
    } else {
      latest.forEach((session) => {
        const item = createElement('article', 'breath-session-item');
        const dateLabel = new Date(session.timestamp).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
        const detail = session.apneaSeconds > 0
          ? `Marca: ${formatClock(session.apneaSeconds)} (${session.apneaSeconds} s)`
          : `${formatClock(session.durationSeconds)} · ${session.cyclesCompleted} ciclos`;
        item.append(
          createElement('strong', '', session.name),
          createElement('small', 'muted', dateLabel),
          createElement('span', '', detail)
        );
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
