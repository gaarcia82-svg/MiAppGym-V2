/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra shifts, segun el nombre del modulo.
 */
import {
  getShiftForDate,
  getShiftMonthView,
  getShiftYearView,
  readShiftData,
  SHIFT_ANNOTATION_TYPES,
  SHIFT_COLORS
} from '../../domain/shifts.js';
import { toLocalISODate } from '../../domain/date.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

/** Crea botones del calendario con un espacio de nombres propio para sus acciones. */
function createShiftButton(label, action, className, attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-shift-action': action
  });
}

/** Formatea una fecha local para mostrarla junto al turno seleccionado. */
function formatShiftDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/** Encapsula el calendario de turnos, cambios diarios y anotaciones independientes. */
export function createShiftsFeature({ saveOverride, saveCycle, addAnnotation, deleteAnnotation, runAction }) {
  const root = document.getElementById('turnos-panel');
  const calendar = document.getElementById('shift-calendar');
  const weekdays = document.getElementById('shift-weekdays');
  const periodTitle = document.getElementById('shift-period-title');
  const cycleSummary = document.getElementById('shift-cycle-summary');
  const selectedDateLabel = document.getElementById('shift-selected-date');
  const selectedShiftLabel = document.getElementById('shift-selected-shift');
  const overrideSelect = document.getElementById('shift-override');
  const annotationForm = document.getElementById('shift-annotation-form');
  const annotationCategory = document.getElementById('shift-annotation-category');
  const annotationNote = document.getElementById('shift-annotation-note');
  const annotationList = document.getElementById('shift-annotation-list');
  const cycleForm = document.getElementById('shift-cycle-form');
  const cycleStart = document.getElementById('shift-cycle-start');
  const cycleSequence = document.getElementById('shift-cycle-sequence');
  const modeButtons = [...root.querySelectorAll('[data-shift-mode]')];
  const now = new Date();
  let currentData = null;
  let lastTodayISO = toLocalISODate(now);
  let selectedDate = lastTodayISO;
  let cursor = new Date(now.getFullYear(), now.getMonth(), 1);
  let mode = 'month';

  /** Renderiza el calendario mensual y deja visible cada turno junto a sus notas. */
  function renderMonth(data) {
    const month = getShiftMonthView(
      data,
      cursor.getFullYear(),
      cursor.getMonth(),
      selectedDate
    );
    periodTitle.textContent = month.title;
    weekdays.hidden = false;
    calendar.className = 'turno-cal-grid';
    calendar.replaceChildren();

    month.days.forEach((day) => {
      if (day.empty) {
        calendar.append(createElement('div', 'turno-day-cell empty'));
        return;
      }

      const palette = SHIFT_COLORS[day.shift.color] || SHIFT_COLORS.libre;
      const marker = day.shift.annotations.find((entry) => entry.category === 'vacaciones' || entry.category === 'asuntos');
      const cell = createShiftButton('', 'select-date', `turno-day-cell${day.isToday ? ' today' : ''}${day.isSelected ? ' selected' : ''}`, {
        'data-date': day.date,
        'aria-label': `${day.date}, ${day.shift.nombre}${day.shift.annotations.length ? `, ${day.shift.annotations.length} anotaciones` : ''}`,
        'aria-pressed': String(day.isSelected)
      });
      if (marker) {
        const markerColor = marker.category === 'vacaciones' ? SHIFT_COLORS.vacaciones.background : SHIFT_COLORS.asunto.background;
        cell.style.background = `linear-gradient(135deg, ${markerColor} 0 49%, ${palette.background} 51% 100%)`;
        cell.classList.add('has-shift-split');
      } else cell.style.backgroundColor = palette.background;
      cell.style.color = palette.foreground;
      cell.style.borderColor = palette.border;
      cell.append(createElement('span', 'turno-day-num', String(day.dayNumber)), createElement('span', 'turno-day-code', day.shift.codigo));
      if (marker) cell.append(createElement('span', 'shift-split-label', marker.category === 'vacaciones' ? 'Vac' : 'Asu'));
      if (day.shift.annotations.length) {
        cell.append(createElement('span', 'shift-annotation-count', String(day.shift.annotations.length)));
      }
      calendar.append(cell);
    });
  }

  /** Renderiza la vista anual con acceso directo a cada fecha. */
  function renderYear(data) {
    periodTitle.textContent = `Año ${cursor.getFullYear()}`;
    weekdays.hidden = true;
    calendar.className = 'turno-anual-grid';
    calendar.replaceChildren();
    const months = getShiftYearView(data, cursor.getFullYear());

    months.forEach((month) => {
      const section = createElement('section', 'turno-mini-mes');
      section.append(createElement('strong', 'turno-mini-title', month.title));
      const grid = createElement('div', 'turno-mini-grid');
      month.days.forEach((day) => {
        if (day.empty) {
          grid.append(createElement('span'));
          return;
        }
        const palette = SHIFT_COLORS[day.shift.color] || SHIFT_COLORS.libre;
        const marker = day.shift.annotations.find((entry) => entry.category === 'vacaciones' || entry.category === 'asuntos');
        const cell = createShiftButton(day.shift.codigo, 'select-date', 'turno-mini-cell', {
          'data-date': day.date,
          title: `${day.date}: ${day.shift.nombre}${day.shift.annotations.length ? ` · ${day.shift.annotations.length} anotaciones` : ''}`,
          'aria-label': `${day.date}, ${day.shift.nombre}`
        });
        if (marker) {
          const markerColor = marker.category === 'vacaciones' ? SHIFT_COLORS.vacaciones.background : SHIFT_COLORS.asunto.background;
          cell.style.background = `linear-gradient(135deg, ${markerColor} 0 49%, ${palette.background} 51% 100%)`;
          cell.classList.add('has-shift-split');
        } else cell.style.backgroundColor = palette.background;
        cell.style.color = palette.foreground;
        if (day.shift.annotations.length) cell.classList.add('has-annotations');
        if (day.isToday) cell.classList.add('today');
        if (day.date === selectedDate) cell.classList.add('selected');
        grid.append(cell);
      });
      section.append(grid);
      calendar.append(section);
    });
  }

  /** Muestra el turno y todas las anotaciones asociadas a la fecha activa. */
  function renderSelectedDay(data) {
    const shift = getShiftForDate(data, selectedDate);
    selectedDateLabel.textContent = formatShiftDate(selectedDate);
    selectedShiftLabel.textContent = `${shift.nombre} (${shift.codigo})${shift.manual ? ' · cambio manual' : ''}`;

    overrideSelect.replaceChildren(
      createElement('option', '', 'Usar ciclo automático')
    );
    overrideSelect.options[0].value = '';
    data.tipos.forEach((type) => {
      const option = createElement('option', '', `${type.codigo} · ${type.nombre}`);
      option.value = type.codigo;
      overrideSelect.append(option);
    });
    overrideSelect.value = shift.manual ? shift.codigo : '';

    annotationList.replaceChildren();
    if (!shift.annotations.length) {
      annotationList.append(createElement('p', 'muted', 'No hay anotaciones para esta fecha.'));
    } else {
      shift.annotations.forEach((entry) => {
        const category = SHIFT_ANNOTATION_TYPES.find((type) => type.value === entry.category);
        const row = createElement('article', 'item-row shift-annotation-row');
        const details = createElement('div', 'shift-annotation-details');
        details.append(createElement('strong', '', category?.label || 'Otro'));
        if (entry.note) details.append(createElement('small', 'muted', entry.note));
        row.append(
          details,
          createShiftButton('Eliminar', 'delete-annotation', 'btn-ghost-sm', { 'data-id': String(entry.id) })
        );
        annotationList.append(row);
      });
    }

    cycleStart.value = data.fechaInicio;
    cycleSequence.value = data.secuencia.join(',');
  }

  /** Actualiza la pantalla activa usando la base local ya leída. */
  function render(database) {
    currentData = readShiftData(database);
    cycleSummary.textContent = `Cadencia ${currentData.secuencia.join('-')} · Inicio ${currentData.fechaInicio}`;
    modeButtons.forEach((button) => {
      const active = button.dataset.shiftMode === mode;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (mode === 'month') renderMonth(currentData);
    else renderYear(currentData);
    renderSelectedDay(currentData);
  }

  /** Cambia la fecha seleccionada y alinea la vista mensual si es necesario. */
  function selectDate(date) {
    selectedDate = date;
    const [year, month] = date.split('-').map(Number);
    cursor = new Date(year, month - 1, 1);
    render(currentData);
  }

  /** Avanza o retrocede un mes o un año según la vista activa. */
  function movePeriod(delta) {
    cursor = mode === 'month'
      ? new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1)
      : new Date(cursor.getFullYear() + delta, cursor.getMonth(), 1);
    render(currentData);
  }

  /** Gestiona cambios de fecha, vista y anotaciones mediante acciones delegadas. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-shift-action]');
    if (!(button instanceof HTMLButtonElement)) return;

    runAction(() => {
      if (button.dataset.shiftAction === 'select-date') selectDate(button.dataset.date);
      if (button.dataset.shiftAction === 'previous') movePeriod(-1);
      if (button.dataset.shiftAction === 'next') movePeriod(1);
      if (button.dataset.shiftAction === 'delete-annotation') {
        const date = selectedDate;
        confirmAction('¿Eliminar esta anotación del calendario?', () => deleteAnnotation({ date, id: button.dataset.id }), runAction);
      }
    });
  }

  /** Cambia entre las cuadrículas mensual y anual. */
  function handleModeChange(event) {
    if (!(event.target instanceof HTMLButtonElement)) return;
    runAction(() => {
      mode = event.target.dataset.shiftMode;
      render(currentData);
    });
  }

  /** Guarda el turno manual seleccionado o restaura el ciclo automático. */
  function handleOverrideChange() {
    runAction(() => saveOverride({ date: selectedDate, code: overrideSelect.value }));
  }

  /** Guarda la anotación seleccionada y permite añadir otras para la misma fecha. */
  function handleAnnotationSubmit(event) {
    event.preventDefault();
    runAction(() => {
      addAnnotation({
        date: selectedDate,
        category: annotationCategory.value,
        note: annotationNote.value
      });
      annotationNote.value = '';
    });
  }

  /** Valida y guarda la cadencia automática configurada por el usuario. */
  function handleCycleSubmit(event) {
    event.preventDefault();
    runAction(() => {
      saveCycle({
        startDate: cycleStart.value,
        sequence: cycleSequence.value.split(',').map((code) => code.trim()).filter(Boolean)
      });
    });
  }

  root.addEventListener('click', handleClick);
  modeButtons.forEach((button) => button.addEventListener('click', handleModeChange));
  overrideSelect.addEventListener('change', handleOverrideChange);
  annotationForm.addEventListener('submit', handleAnnotationSubmit);
  cycleForm.addEventListener('submit', handleCycleSubmit);

  document.addEventListener?.('visibilitychange', () => {
    if (document.hidden) return;
    const currentNow = new Date();
    const todayISO = toLocalISODate(currentNow);
    if (todayISO !== lastTodayISO) {
      if (selectedDate === lastTodayISO) {
        selectedDate = todayISO;
        cursor = new Date(currentNow.getFullYear(), currentNow.getMonth(), 1);
      }
      lastTodayISO = todayISO;
      if (currentData) render();
    }
  });

  return { render };
}
