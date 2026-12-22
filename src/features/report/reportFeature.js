/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra report, seg?n el nombre del modulo.
 */
import { formatVolume } from '../../domain/dashboard.js';
import { getReportData } from '../../domain/report.js';
import { normalizeText } from '../../domain/text.js';
import { createElement } from '../../ui/dom.js';

const svgNamespace = 'http://www.w3.org/2000/svg';

function localDateLabel(value) {
  if (!value) return 'Fecha no indicada';
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString('es-ES');
}

/** Crea create Report Feature; forma parte del flujo de interfaz del modulo y se conecta con sus reglas o servicios relacionados. */
export function createReportFeature({ saveWeight, runAction }) {
  const root = document.querySelector('[data-screen="informe"]');
  const metrics = document.getElementById('report-kpis');
  const weekStrip = document.getElementById('report-week-strip');
  const barChart = document.getElementById('report-bar-chart');
  const muscles = document.getElementById('report-muscles');
  const balanceMessage = document.getElementById('report-balance');
  const currentWeight = document.getElementById('report-current-weight');
  const weightChart = document.getElementById('report-weight-chart');
  const historyList = document.getElementById('report-history-list');
  const historyCount = document.getElementById('report-history-count');
  const filterForm = document.getElementById('report-filter-form');
  const disciplineFilter = document.getElementById('report-discipline');
  const weightDialog = document.getElementById('report-weight-dialog');
  const weightForm = document.getElementById('report-weight-form');
  const detailDialog = document.getElementById('report-session-dialog');
  const detailTitle = document.getElementById('report-session-title');
  const detailBody = document.getElementById('report-session-body');
  const filters = { search: '', discipline: '', from: '', to: '' };
  let reportData = null;

  function renderMetrics() {
    metrics.replaceChildren();
    [
      [reportData.totalSessions, 'Sesiones'],
      [reportData.totalMinutes, 'Tiempo (min)'],
      [`${formatVolume(reportData.hypertrophyVolume)} kg`, 'Volumen (kg)']
    ].forEach(([value, label]) => {
      const card = createElement('div', 'kpi-box');
      card.append(createElement('strong', '', String(value)), createElement('small', '', label));
      metrics.append(card);
    });
  }

  function renderWeek() {
    weekStrip.replaceChildren();
    barChart.replaceChildren();
    const maxCount = Math.max(1, ...reportData.days.map((day) => day.count));
    reportData.days.forEach((day) => {
      const item = createElement('div', `day-dot${day.count ? ' active' : ''}`);
      item.title = `${day.iso}: ${day.count} sesiones`;
      item.append(
        createElement('small', '', day.label),
        document.createTextNode(String(day.dayNumber))
      );
      weekStrip.append(item);

      const column = createElement('div', 'bar-col');
      const bar = createElement('div', 'bar-fill');
      bar.style.height = `${Math.max(8, (day.count / maxCount) * 75)}px`;
      bar.style.opacity = day.count ? '1' : '0.25';
      bar.setAttribute('aria-label', `${day.count} sesiones`);
      column.append(bar, createElement('span', '', day.label));
      barChart.append(column);
    });
  }

  function renderMuscles() {
    muscles.replaceChildren();
    if (!reportData.muscleCounts.length) {
      muscles.append(createElement('p', 'muted', 'Aún no hay registros de frecuencia muscular.'));
    } else {
      reportData.muscleCounts.slice(0, 6).forEach(({ name, count }) => {
        const row = createElement('div', 'report-muscle-row');
        row.append(createElement('span', '', name), createElement('strong', '', String(count)));
        muscles.append(row);
      });
    }

    const counts = new Map(reportData.muscleCounts.map(({ name, count }) => [name, count]));
    const push = counts.get('Empuje') || 0;
    const pull = counts.get('Tracción') || 0;
    const anterior = counts.get('Pierna Anterior') || 0;
    const posterior = counts.get('Cadena Posterior') || 0;
    let message = '✅ Buen equilibrio general entre los grupos registrados.';
    if (push > pull + 4) {
      message = `⚠️ Más Empuje (${push}) que Tracción (${pull}).`;
    } else if (posterior < 3 && anterior > 4) {
      message = `⚠️ Pierna anterior (${anterior}) supera la Cadena Posterior (${posterior}).`;
    }
    balanceMessage.textContent = message;
  }

  function renderWeights() {
    const entries = reportData.weights;
    currentWeight.textContent = entries.length ? `${entries[entries.length - 1].kg} kg` : '-- kg';
    weightChart.replaceChildren();
    if (!entries.length) {
      weightChart.append(createElement('p', 'muted', 'Aún no hay registros de peso.'));
      return;
    }

    const recent = entries.slice(-12);
    const values = recent.map((entry) => entry.kg);
    const minimum = Math.min(...values) - 1;
    const maximum = Math.max(...values) + 1;
    const range = Math.max(1, maximum - minimum);
    const points = values.map((value, index) => {
      const x = recent.length === 1 ? 150 : 20 + (index / (recent.length - 1)) * 260;
      const y = 70 - ((value - minimum) / range) * 55;
      return `${x},${y}`;
    }).join(' ');
    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.setAttribute('viewBox', '0 0 300 85');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Evolución de peso: ${recent.length} registros recientes`);
    const line = document.createElementNS(svgNamespace, 'polyline');
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', 'var(--primary)');
    line.setAttribute('stroke-width', '3');
    line.setAttribute('points', points);
    svg.append(line);
    weightChart.append(svg);
  }

  function renderDisciplineOptions() {
    const selected = filters.discipline;
    const disciplines = [...new Set(reportData.sessions.map((session) => session.disciplina).filter(Boolean))]
      .sort((left, right) => left.localeCompare(right, 'es'));
    disciplineFilter.replaceChildren();
    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = 'Todas las disciplinas';
    disciplineFilter.append(allOption);
    disciplines.forEach((discipline) => {
      const option = document.createElement('option');
      option.value = discipline;
      option.textContent = discipline;
      disciplineFilter.append(option);
    });
    disciplineFilter.value = disciplines.includes(selected) ? selected : '';
    filters.discipline = disciplineFilter.value;
  }

  function getFilteredSessions() {
    const query = normalizeText(filters.search);
    return reportData.sessions
      .map((session, index) => ({ session, index }))
      .filter(({ session }) => {
        if (filters.discipline && session.disciplina !== filters.discipline) return false;
        if (filters.from && session.fecha < filters.from) return false;
        if (filters.to && session.fecha > filters.to) return false;
        if (query && !normalizeText(`${session.nombre || ''} ${session.disciplina || ''} ${session.subtipo || ''} ${session.notas || ''}`).includes(query)) {
          return false;
        }
        return true;
      });
  }

  function renderHistory() {
    historyList.replaceChildren();
    const sessions = getFilteredSessions();
    historyCount.textContent = `${sessions.length} de ${reportData.sessions.length} sesiones`;
    if (!sessions.length) {
      historyList.append(createElement('p', 'muted', 'No hay sesiones que coincidan con estos filtros.'));
      return;
    }

    sessions.forEach(({ session, index }) => {
      const row = createElement('div', 'item-row report-session-row');
      const details = createElement('div', 'report-session-summary');
      const title = createElement('strong', '', session.nombre || 'Actividad');
      const discipline = createElement('span', 'muted', session.disciplina || 'Sin disciplina');
      const date = createElement('small', 'muted', `${localDateLabel(session.fecha)} ${session.hora || ''} · ${Number(session.minutos) || 0} min${Number(session.volumen) ? ` · ${Math.round(Number(session.volumen))} kg` : ''}`);
      details.append(title, discipline, date);
      const open = createElement('button', 'btn-ghost-sm report-session-open', 'Ver');
      open.type = 'button';
      open.dataset.reportAction = 'open-session';
      open.dataset.sessionIndex = String(index);
      open.setAttribute('aria-label', `Ver detalles de ${session.nombre || 'actividad'}`);
      row.append(details, open);
      historyList.append(row);
    });
  }

  function render(database) {
    reportData = getReportData(database);
    renderMetrics();
    renderWeek();
    renderMuscles();
    renderWeights();
    renderDisciplineOptions();
    renderHistory();
  }

  function openSessionDetails(index) {
    const session = reportData.sessions[index];
    if (!session) throw new Error('La sesión seleccionada ya no está disponible.');
    detailTitle.textContent = session.nombre || 'Actividad';
    detailBody.replaceChildren();
    [
      ['Fecha y hora', `${localDateLabel(session.fecha)} ${session.hora || ''}`],
      ['Disciplina', `${session.disciplina || 'Sin disciplina'}${session.subtipo ? ` · ${session.subtipo}` : ''}`],
      ['Duración', `${Number(session.minutos) || 0} min${session.segundos ? ` (${session.segundos} s)` : ''}`],
      ...(Number(session.volumen) > 0 ? [['Volumen', `${Math.round(Number(session.volumen))} kg`]] : []),
      ...(session.notas ? [['Notas', session.notas]] : []),
      ...(session.musculos && typeof session.musculos === 'object' && !Array.isArray(session.musculos)
        ? [['Grupos', Object.entries(session.musculos).map(([name, count]) => `${name}: ${count}`).join(' · ')]]
        : [])
    ].forEach(([label, value]) => {
      const item = createElement('p', 'report-detail-item');
      item.append(createElement('strong', '', `${label}: `), document.createTextNode(String(value)));
      detailBody.append(item);
    });
    detailDialog.showModal();
  }

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-report-action]');
    if (!(button instanceof HTMLButtonElement)) return;

    runAction(() => {
      if (button.dataset.reportAction === 'open-weight') {
        document.getElementById('report-weight-value').value = '';
        weightDialog.showModal();
      }
      if (button.dataset.reportAction === 'close-weight') weightDialog.close();
      if (button.dataset.reportAction === 'close-session') detailDialog.close();
      if (button.dataset.reportAction === 'open-session') openSessionDetails(Number(button.dataset.sessionIndex));
      if (button.dataset.reportAction === 'clear-filters') {
        filterForm.reset();
        Object.assign(filters, { search: '', discipline: '', from: '', to: '' });
        renderDisciplineOptions();
        renderHistory();
      }
    });
  });

  filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      filters.search = document.getElementById('report-search').value.trim();
      filters.discipline = disciplineFilter.value;
      filters.from = document.getElementById('report-from').value;
      filters.to = document.getElementById('report-to').value;
      if (filters.from && filters.to && filters.from > filters.to) {
        throw new Error('La fecha "Desde" no puede ser posterior a "Hasta".');
      }
      renderHistory();
    });
  });

  weightForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      saveWeight({ kg: document.getElementById('report-weight-value').valueAsNumber });
      weightDialog.close();
      weightForm.reset();
    });
  });

  return { render };
}
