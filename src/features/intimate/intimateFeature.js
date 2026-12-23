/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra intimate, segun el nombre del modulo.
 */
import { getIntimateView, INTIMATE_PHASES } from '../../domain/intimate.js';
import { toLocalISODate } from '../../domain/date.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

const svgNamespace = 'http://www.w3.org/2000/svg';

/** Crea botones del módulo Íntimo con un espacio de nombres propio. */
function createIntimateButton(label, action, className, attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-intimate-action': action
  });
}

/** Convierte una fecha ISO en una etiqueta legible en la zona horaria local. */
function formatIntimateDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('es-ES');
}

/** Encapsula el ciclo, sus registros privados y las estadísticas en una sola vista Íntimo. */
export function createIntimateFeature({
  saveCycle,
  saveNote,
  addRecord,
  toggleDayRecord,
  deleteRecord,
  dictate,
  runAction
}) {
  const root = document.getElementById('intimate-panel');
  const summary = document.getElementById('intimate-cycle-summary');
  const roller = document.getElementById('intimate-roller');
  const monthTitle = document.getElementById('intimate-month-title');
  const calendar = document.getElementById('intimate-calendar');
  const selectedDateLabel = document.getElementById('intimate-selected-date');
  const phaseBadge = document.getElementById('intimate-selected-phase');
  const encounterButton = document.getElementById('intimate-toggle-encounter');
  const ruleButton = document.getElementById('intimate-toggle-rule');
  const noteForm = document.getElementById('intimate-note-form');
  const noteInput = document.getElementById('intimate-note');
  const configForm = document.getElementById('intimate-config-form');
  const periodSelect = document.getElementById('intimate-period');
  const rangePanel = document.getElementById('intimate-range');
  const rangeStart = document.getElementById('intimate-range-start');
  const rangeEnd = document.getElementById('intimate-range-end');
  const kpis = document.getElementById('intimate-kpis');
  const qualityBreakdown = document.getElementById('intimate-quality-breakdown');
  const reasonBreakdown = document.getElementById('intimate-reason-breakdown');
  const historyList = document.getElementById('intimate-history');
  const entryForm = document.getElementById('intimate-entry-form');
  const entryType = document.getElementById('intimate-entry-type');
  const entryReason = document.getElementById('intimate-entry-reason');
  const qualityField = document.getElementById('intimate-quality-field');
  const reasonField = document.getElementById('intimate-reason-field');
  const customReasonField = document.getElementById('intimate-custom-reason-field');
  const now = new Date();
  let currentDatabase = null;
  let lastTodayISO = toLocalISODate(now);
  let selectedDate = lastTodayISO;
  let monthCursor = new Date(now.getFullYear(), now.getMonth(), 1);
  let period = 'mes';

  /** Dibuja el calendario mensual y marca fase, encuentro y regla de cada fecha. */
  function renderCalendar(view) {
    monthTitle.textContent = view.monthTitle;
    calendar.replaceChildren();
    view.days.forEach((day) => {
      if (day.empty) {
        calendar.append(createElement('div', 'intimo-day-cell empty'));
        return;
      }

      const cell = createIntimateButton('', 'select-date', `intimo-day-cell${day.isToday ? ' today' : ''}${day.isSelected ? ' selected' : ''}`, {
        'data-date': day.date,
        'aria-label': `${day.date}, fase ${day.phase.name}${day.hasEncounter ? ', con encuentro' : ''}${day.hasRule ? ', con regla' : ''}`,
        'aria-pressed': String(day.isSelected)
      });
      cell.style.backgroundColor = day.phase.background;
      cell.style.color = day.phase.foreground;
      cell.style.borderColor = day.phase.border;
      const top = createElement('div', 'intimo-day-top');
      top.append(
        createElement('span', '', String(day.dayNumber)),
        createElement('span', '', `D${day.phase.dayInCycle}`)
      );
      cell.append(
        top,
        createElement('div', 'intimo-day-smile', `${day.hasEncounter ? '😊' : ''}${day.hasRule ? ' 🩸' : ''}`),
        createElement('div', 'intimo-day-fase', day.phase.name)
      );
      calendar.append(cell);
    });
  }

  /** Construye la curva SVG del mes usando únicamente valores numéricos calculados. */
  function renderCycleCurve(view) {
    roller.replaceChildren();
    const days = view.days.filter((day) => !day.empty);
    const width = 600;
    const height = 122;
    const top = 26;
    const bottom = 98;
    const padding = 20;
    const points = days.map((day, index) => ({
      x: days.length === 1 ? width / 2 : padding + (index / (days.length - 1)) * (width - padding * 2),
      y: bottom - day.phase.curve * (bottom - top),
      day
    }));
    const title = createElement('div', 'flex-between intimate-roller-heading');
    title.append(
      createElement('strong', '', 'Fases orientativas del mes'),
      createElement('small', 'muted', `Día del mes 1 → ${days.length}`)
    );
    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('class', 'intimo-roller-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Curva orientativa de fases del ciclo para el mes');
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', points.map((point, index) => `${index ? 'L' : 'M'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' '));
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'var(--primary)');
    path.setAttribute('stroke-width', '3');
    path.setAttribute('stroke-linecap', 'round');
    svg.append(path);

    points.filter((point) => point.day.hasEncounter || point.day.hasRule).forEach(({ x, y, day }) => {
      const marker = document.createElementNS(svgNamespace, 'circle');
      marker.setAttribute('cx', x.toFixed(1));
      marker.setAttribute('cy', y.toFixed(1));
      marker.setAttribute('r', '5');
      marker.setAttribute('fill', day.hasRule ? INTIMATE_PHASES.regla.color : '#f59e0b');
      marker.setAttribute('stroke', '#fff');
      marker.setAttribute('stroke-width', '2');
      svg.append(marker);
    });
    roller.append(title, svg);
  }

  /** Renderiza las estadísticas del periodo seleccionado y sus desgloses. */
  function renderStatistics(view) {
    kpis.replaceChildren();
    [
      [view.stats.encounterDays, `Días con encuentro (${view.stats.encounterCount} registros)`],
      [view.stats.rejectionCount, 'Rechazos'],
      [view.stats.ruleCount, 'Días marcados como regla']
    ].forEach(([value, label]) => {
      const card = createElement('div', 'priv-kpi-card');
      card.append(createElement('strong', '', String(value)), createElement('span', '', label));
      kpis.append(card);
    });
    renderBreakdown(qualityBreakdown, `Cómo fueron · ${view.range.label}`, view.stats.qualityCounts);
    renderBreakdown(reasonBreakdown, 'Motivos de rechazo', view.stats.reasonCounts);
  }

  /** Presenta un desglose como texto seguro o muestra que aún no hay datos. */
  function renderBreakdown(container, heading, values) {
    container.replaceChildren();
    const row = createElement('div', 'item-row intimate-breakdown');
    const title = createElement('strong', '', `${heading}:`);
    const content = values.length
      ? values.map(({ label, count }) => `${label} (${count})`).join(' · ')
      : 'Ninguno en este periodo';
    row.append(title, createElement('span', 'muted', content));
    container.append(row);
  }

  /** Renderiza el historial privado con eliminación individual de registros. */
  function renderHistory(view) {
    historyList.replaceChildren();
    if (!view.periodEntries.length) {
      historyList.append(createElement('p', 'muted', 'No hay registros en este periodo.'));
      return;
    }

    view.periodEntries.forEach((entry) => {
      const row = createElement('article', 'item-row intimate-history-row');
      const details = createElement('div', 'intimate-history-details');
      const label = getEntryLabel(entry);
      details.append(
        createElement('strong', '', formatIntimateDate(entry.fecha)),
        createElement('span', 'badge-blue', `${entry.hora || ''} · ${label}`)
      );
      const note = [entry.motivo, entry.nota].filter(Boolean).join(' · ');
      if (note) details.append(createElement('small', 'muted', note));
      row.append(
        details,
        createIntimateButton('Eliminar', 'delete-record', 'btn-ghost-sm', { 'data-id': String(entry.id) })
      );
      historyList.append(row);
    });
  }

  /** Convierte un registro histórico en una etiqueta breve para su presentación. */
  function getEntryLabel(entry) {
    if (entry.tipo === 'encuentro') return `Encuentro · ${entry.comoFue || 'Bien'}`;
    if (entry.tipo === 'rechazo') return 'Rechazo';
    if (entry.tipo === 'regla') return 'Regla';
    return entry.tipo;
  }

  /** Sincroniza todos los componentes con una lectura única de la base local. */
  function render(database = currentDatabase) {
    currentDatabase = database;
    const customRange = { from: rangeStart.value, to: rangeEnd.value };
    const view = getIntimateView(
      currentDatabase,
      monthCursor,
      selectedDate,
      period,
      customRange
    );
    summary.textContent = view.cycleSummary.text;
    renderCycleCurve(view);
    renderCalendar(view);
    selectedDateLabel.textContent = formatIntimateDate(selectedDate);
    phaseBadge.textContent = `${view.selectedPhase.name} · Día ${view.selectedPhase.dayInCycle}`;
    phaseBadge.style.backgroundColor = view.selectedPhase.background;
    phaseBadge.style.color = view.selectedPhase.foreground;
    encounterButton.textContent = view.selectedHasEncounter ? '😊 Quitar encuentro' : '😊 Marcar encuentro';
    ruleButton.textContent = view.selectedHasRule ? '🩸 Quitar regla este día' : '🩸 Inicio de regla este día';
    noteInput.value = view.selectedNote;
    document.getElementById('intimate-config-start').value = view.hasCycleAnchor ? view.startDate : '';
    document.getElementById('intimate-config-cycle').value = String(view.configuredCycleLength);
    document.getElementById('intimate-config-period').value = String(view.periodLength);
    rangePanel.hidden = period !== 'rango';
    renderStatistics(view);
    renderHistory(view);
  }

  /** Cambia el día activo y mantiene el mes del calendario alineado. */
  function selectDate(date) {
    selectedDate = date;
    const [year, month] = date.split('-').map(Number);
    monthCursor = new Date(year, month - 1, 1);
    render();
  }

  /** Gestiona acciones del calendario y registros sin depender de funciones globales. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-intimate-action]');
    if (!(button instanceof HTMLButtonElement)) return;

    runAction(() => {
      const action = button.dataset.intimateAction;
      if (action === 'previous-month') {
        monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
        render();
      }
      if (action === 'next-month') {
        monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
        render();
      }
      if (action === 'select-date') selectDate(button.dataset.date);
      if (action === 'toggle-encounter') toggleDayRecord({ date: selectedDate, type: 'encuentro' });
      if (action === 'toggle-rule') toggleDayRecord({ date: selectedDate, type: 'regla' });
      if (action === 'delete-record') {
        confirmAction('¿Eliminar este registro íntimo?', () => deleteRecord(button.dataset.id), runAction);
      }
      if (action === 'dictate-note') dictate(noteInput);
    });
  }

  /** Actualiza la visibilidad de campos según se registre encuentro o rechazo. */
  function handleEntryTypeChange() {
    const isEncounter = entryType.value === 'encuentro';
    qualityField.hidden = !isEncounter;
    reasonField.hidden = isEncounter;
    customReasonField.hidden = isEncounter || entryReason.value !== 'Otro / escribir abajo';
  }

  /** Muestra el campo libre solo cuando el motivo seleccionado es personalizado. */
  function handleReasonChange() {
    customReasonField.hidden = entryType.value === 'encuentro' || entryReason.value !== 'Otro / escribir abajo';
  }

  /** Guarda una nota privada vinculada a la fecha seleccionada del ciclo. */
  function handleNoteSubmit(event) {
    event.preventDefault();
    runAction(() => saveNote({ date: selectedDate, note: noteInput.value }));
  }

  /** Guarda la configuración del ciclo dentro de intimoData, sin tocar el historial. */
  function handleConfigSubmit(event) {
    event.preventDefault();
    runAction(() => {
      saveCycle({
        startDate: document.getElementById('intimate-config-start').value,
        cycleLength: document.getElementById('intimate-config-cycle').valueAsNumber,
        periodLength: document.getElementById('intimate-config-period').valueAsNumber
      });
    });
  }

  /** Añade un encuentro o rechazo al historial privado y limpia sus campos de texto. */
  function handleEntrySubmit(event) {
    event.preventDefault();
    runAction(() => {
      addRecord({
        date: selectedDate,
        type: entryType.value,
        quality: document.getElementById('intimate-entry-quality').value,
        reason: entryReason.value === 'Otro / escribir abajo'
          ? document.getElementById('intimate-custom-reason').value.trim() || 'Sin especificar'
          : entryReason.value,
        note: document.getElementById('intimate-entry-note').value
      });
      document.getElementById('intimate-entry-note').value = '';
      document.getElementById('intimate-custom-reason').value = '';
    });
  }

  /** Cambia el periodo o las fechas del filtro y vuelve a calcular las estadísticas. */
  function handlePeriodChange() {
    runAction(() => {
      period = periodSelect.value;
      if (period === 'rango') {
        const today = toLocalISODate(new Date());
        rangeStart.value = rangeStart.value || `${today.slice(0, 7)}-01`;
        rangeEnd.value = rangeEnd.value || today;
      }
      render();
    });
  }

  /** Valida las fechas del rango personalizado antes de actualizar la vista. */
  function handleRangeChange() {
    if (period === 'rango') runAction(render);
  }

  root.addEventListener('click', handleClick);
  noteForm.addEventListener('submit', handleNoteSubmit);
  configForm.addEventListener('submit', handleConfigSubmit);
  entryForm.addEventListener('submit', handleEntrySubmit);
  entryType.addEventListener('change', handleEntryTypeChange);
  entryReason.addEventListener('change', handleReasonChange);
  periodSelect.addEventListener('change', handlePeriodChange);
  rangeStart.addEventListener('change', handleRangeChange);
  rangeEnd.addEventListener('change', handleRangeChange);
  handleEntryTypeChange();

  document.addEventListener?.('visibilitychange', () => {
    if (document.hidden) return;
    const currentNow = new Date();
    const todayISO = toLocalISODate(currentNow);
    if (todayISO !== lastTodayISO) {
      if (selectedDate === lastTodayISO) {
        selectedDate = todayISO;
        monthCursor = new Date(currentNow.getFullYear(), currentNow.getMonth(), 1);
      }
      lastTodayISO = todayISO;
      if (currentDatabase) render();
    }
  });

  return { render };
}
