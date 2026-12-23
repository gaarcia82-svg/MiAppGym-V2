/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra agenda, segun el nombre del modulo.
 */
import { getAgendaViewData } from '../../domain/agenda.js';
import { toLocalISODate } from '../../domain/date.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

/** Añade al botón el espacio de nombres propio de las acciones de Agenda. */
function createActionButton(label, action, className, attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-agenda-action': action
  });
}

function recordSnapshot(record) {
  return JSON.stringify(record, (_key, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]));
  });
}

/** Inicializa el calendario y encapsula las interacciones de Agenda y Diario. */
export function createAgendaFeature({
  addNote,
  addReminder,
  deleteNote,
  toggleReminder,
  deleteReminder,
  showScreen,
  runAction
}) {
  const root = document.querySelector('[data-screen="agenda"]');
  const calendarTitle = document.getElementById('agenda-month-title');
  const calendarGrid = document.getElementById('agenda-calendar-grid');
  const selectedDateLabel = document.getElementById('agenda-selected-date');
  const reminderList = document.getElementById('agenda-reminder-list');
  const completedList = document.getElementById('agenda-completed-list');
  const daySummaryLabel = document.getElementById('agenda-day-summary');
  const reminderForm = document.getElementById('agenda-reminder-form');
  const reminderDetails = document.getElementById('agenda-reminder-details');
  const noteForm = document.getElementById('agenda-note-form');
  const yearControl = document.getElementById('agenda-year-control');
  const yearInput = document.getElementById('agenda-year');
  const repeatInput = document.getElementById('agenda-reminder-repeat');
  const datePicker = document.getElementById('agenda-done-date');
  const tabs = [...root.querySelectorAll('[data-agenda-tab]')];
  const agendaPanel = document.getElementById('agenda-panel');
  const completedPanel = document.getElementById('agenda-completed-panel');
  const diaryPanel = document.getElementById('agenda-diary-panel');
  const shiftsPanel = document.getElementById('turnos-panel');
  const intimatePanel = document.getElementById('intimate-panel');
  const now = new Date();
  let selectedDate = toLocalISODate(now);
  let monthDate = new Date(now.getFullYear(), now.getMonth(), 1);
  let currentDatabase = null;
  let activeTab = 'agenda';
  let activeSection = 'tareas';
  let calendarSwipe = null;
  let suppressCalendarClick = false;

  /** Renderiza la cuadrícula y marca días con citas, sesiones o entradas del diario. */
  function renderCalendar(view) {
    calendarTitle.textContent = view.monthTitle;
    calendarGrid.replaceChildren();
    view.days.forEach((day) => {
      if (day.empty) {
        calendarGrid.append(createElement('div', 'cal-cell empty'));
        return;
      }

      const cell = createActionButton(String(day.dayNumber), 'select-day', 'cal-cell', {
        'data-date': day.iso,
        'aria-label': `${day.iso}${day.hasAgenda ? ', con citas o tareas' : ''}${day.hasSessions ? ', con sesiones' : ''}${day.hasDiary ? ', con diario' : ''}${day.hasNote ? ', con notas' : ''}`,
        'aria-pressed': String(day.isSelected)
      });
      cell.classList.toggle('today', day.isToday);
      cell.classList.toggle('selected', day.isSelected);
      const dots = createElement('span', 'cal-dots');
      if (day.hasAgenda) dots.append(createElement('span', 'cal-dot agenda-dot'));
      if (day.hasSessions) dots.append(createElement('span', 'cal-dot session-dot'));
      if (day.hasDiary) dots.append(createElement('span', 'cal-dot diary-dot'));
      if (day.hasNote) dots.append(createElement('span', 'cal-dot agenda-note-dot'));
      cell.append(dots);
      calendarGrid.append(cell);
    });
  }

  /** Muestra las citas del día y sus controles para completar o eliminar. */
  function renderReminders(view) {
    reminderList.replaceChildren();
    const records = activeSection === 'citas' ? view.annualAppointments
      : activeSection === 'notas' ? view.notes
        : view.reminders.filter(({ record }) => activeSection === 'tareas'
          ? record.tipo === 'tarea' && !record.hecho
          : record.tipo !== 'tarea' && record.tipo !== 'cita');
    if (!records.length) {
      const empty = {
        tareas: 'No hay tareas pendientes para este día.',
        citas: 'No hay citas para este año.',
        notas: 'No hay notas personales para este día.',
        anteriores: 'No hay registros sin clasificar para este día.'
      };
      reminderList.append(createElement('p', 'muted', empty[activeSection]));
      return;
    }

    records.forEach(({ record, index }) => {
      const row = createElement('article', `item-row agenda-reminder-row${record.hecho ? ' agenda-reminder-done' : ''}`);
      const details = createElement('div', 'agenda-reminder-details');
      const metadata = createElement('div', 'agenda-reminder-meta');
      metadata.append(
        createElement('span', 'badge-blue', activeSection === 'notas' ? 'Nota personal' : record.categoria || 'Agenda'),
        ...(activeSection === 'citas' ? [createElement('strong', '', record.fecha)] : []),
        ...(record.hora ? [createElement('strong', '', record.hora)] : [])
      );
      if (record.recurrencia === 'anual') metadata.append(createElement('small', 'muted', 'Cada año'));
      details.append(
        metadata,
        createElement('strong', 'agenda-reminder-text', record.texto || 'Tarea sin título')
      );
      if (record.nota) details.append(createElement('small', 'muted', record.nota));

      const actions = createElement('div', 'agenda-reminder-actions');
      if (activeSection !== 'notas') actions.append(
        createActionButton(record.hecho ? '✓ Hecho' : '○ Pendiente', 'toggle-reminder', 'btn-ghost-sm', {
          'data-index': String(index),
          'data-date': record.fecha,
          'aria-pressed': String(Boolean(record.hecho))
        })
      );
      actions.append(
        createActionButton('✕', activeSection === 'notas' ? 'delete-note' : 'delete-reminder', 'btn-ghost-sm', {
          'data-index': String(index),
          'aria-label': `Eliminar ${record.texto || 'entrada'}`
        })
      );
      row.append(details, actions);
      reminderList.append(row);
    });
  }

  /** Resume sesiones, tareas completadas y entradas del diario sin alterar sus datos. */
  function renderDaySummary(view) {
    completedList.replaceChildren();
    daySummaryLabel.textContent = `${view.sessions.length} sesiones · ${view.completedReminders.length} tareas completadas · ${view.diaryEntries.length} entradas del diario`;
    const entries = [
      ...view.sessions.map((session) => ({ kind: 'session', record: session })),
      ...view.completedReminders.map(({ record, index }) => ({ kind: 'reminder', record, index })),
      ...view.diaryEntries.map((record) => ({ kind: 'diary', record }))
    ];
    if (!entries.length) {
      completedList.append(createElement('p', 'muted', `Todavía no hay actividades completadas ni entradas del diario el ${view.selectedDate}.`));
      return;
    }

    entries.forEach(({ kind, record, index }) => {
      const row = createElement('article', 'item-row agenda-completed-row');
      const details = createElement('div', 'agenda-reminder-details');
      if (kind === 'session') {
        const icons = { Estudio: '📚', Respiración: '🌬️', Apnea: '🫁' };
        const icon = icons[record.disciplina] || '🏋️';
        details.append(
          createElement('span', 'badge-blue session-badge', `${icon} ${record.disciplina || 'Sesión'}`),
          createElement('strong', '', record.nombre || 'Actividad'),
          createElement('small', 'muted', `${record.hora || '--:--'} · ${Number(record.minutos) || 0} min${Number(record.volumen) ? ` · ${Math.round(Number(record.volumen))} kg` : ''}`)
        );
        if (record.notas) details.append(createElement('small', 'muted', record.notas));
      } else if (kind === 'reminder') {
        details.append(
          createElement('span', 'badge-blue completed-badge', `✓ Agenda · ${record.categoria || 'Tarea'}`),
          createElement('strong', '', record.texto || 'Tarea'),
          createElement('small', 'muted', record.hora || '')
        );
        if (record.nota) details.append(createElement('small', 'muted', record.nota));
      } else {
        details.append(
          createElement('span', 'badge-blue diary-badge', `🌙 Diario · Salud ${record.salud || '—'}/5`)
        );
        if (record.buenas) details.append(createElement('strong', '', `3 cosas buenas: ${record.buenas}`));
        if (record.mejora) details.append(createElement('small', 'muted', `A mejorar: ${record.mejora}`));
      }

      const actions = createElement('div', 'agenda-reminder-actions');
      if (kind === 'session') {
        actions.append(createActionButton('Informe', 'open-report', 'btn-ghost-sm'));
      } else if (kind === 'reminder') {
        actions.append(createActionButton('Pendiente', 'toggle-reminder', 'btn-ghost-sm', {
          'data-index': String(index),
          'data-date': view.selectedDate,
          'aria-pressed': 'true'
        }));
      }
      row.append(details);
      if (kind !== 'diary') row.append(actions);
      completedList.append(row);
    });
  }

  /** Cambia qué panel de Agenda está visible y actualiza el estado de las pestañas. */
  function renderTab() {
    const showingAgenda = activeTab === 'agenda';
    const showingDiary = activeTab === 'diary';
    const showingShifts = activeTab === 'turnos';
    const showingIntimate = activeTab === 'intimo';
    agendaPanel.hidden = !showingAgenda;
    completedPanel.hidden = activeTab !== 'done';
    diaryPanel.hidden = !showingDiary;
    shiftsPanel.hidden = !showingShifts;
    intimatePanel.hidden = !showingIntimate;
    tabs.forEach((tab) => {
      const active = tab.dataset.agendaTab === activeTab;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
  }

  function selectTab(tab) {
    if (!tabs.some((item) => item.dataset.agendaTab === tab)) {
      throw new Error('La pestaña de Agenda seleccionada no existe.');
    }
    activeTab = tab;
    renderTab();
  }

  /** Actualiza la pantalla con una fotografía validada de los datos locales. */
  function render(database = currentDatabase) {
    currentDatabase = database;
    const view = getAgendaViewData(currentDatabase, monthDate, selectedDate);
    selectedDateLabel.textContent = view.selectedLabel;
    datePicker.value = view.selectedDate;
    yearInput.value = String(monthDate.getFullYear());
    renderCalendar(view);
    renderReminders(view);
    renderDaySummary(view);
    renderSection();
    renderTab();
  }

  function renderSection() {
    const sections = {
      tareas: ['Pendientes del día', 'Selecciona un día para consultar o añadir tareas.'],
      citas: ['Citas del año', 'Selecciona en el calendario el día de una nueva cita. Las citas anuales se repiten desde ese año.'],
      notas: ['Notas personales', 'Escribe notas libres para el día seleccionado.'],
      anteriores: ['Sin clasificar', 'Citas y tareas anteriores, conservadas sin modificar.']
    };
    document.getElementById('agenda-section-title').textContent = sections[activeSection][0];
    document.getElementById('agenda-section-help').textContent = sections[activeSection][1];
    document.getElementById('agenda-reminder-summary').textContent = activeSection === 'citas' ? '＋ Añadir cita' : '＋ Añadir pendiente';
    document.getElementById('agenda-repeat-label').hidden = activeSection !== 'citas';
    reminderDetails.hidden = !['tareas', 'citas'].includes(activeSection);
    noteForm.hidden = activeSection !== 'notas';
    yearControl.hidden = activeSection !== 'citas';
    root.querySelectorAll('[data-agenda-action="select-section"]').forEach((button) => {
      const selected = button.dataset.section === activeSection;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  /** Selecciona una fecha y sincroniza el mes mostrado con esa fecha. */
  function selectDate(value) {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime()) || toLocalISODate(date) !== value) {
      throw new Error('La fecha seleccionada no es válida.');
    }
    selectedDate = value;
    monthDate = new Date(date.getFullYear(), date.getMonth(), 1);
    render();
  }

  /** Desplaza el calendario y mantiene el día del mes cuando sea posible. */
  function moveMonth(delta) {
    const selected = new Date(`${selectedDate}T00:00:00`);
    const nextMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + delta, 1);
    const lastDay = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate();
    const day = Math.min(selected.getDate(), lastDay);
    selectedDate = toLocalISODate(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), day));
    monthDate = nextMonth;
    render();
  }

  /** Gestiona las acciones delegadas de navegación, calendario y recordatorios. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-agenda-action]');
    if (!(button instanceof HTMLButtonElement)) return;

    runAction(() => {
      const action = button.dataset.agendaAction;
      if (action === 'previous-month') moveMonth(-1);
      if (action === 'next-month') moveMonth(1);
      if (action === 'today') selectDate(toLocalISODate(new Date()));
      if (action === 'select-day') selectDate(button.dataset.date);
      if (action === 'select-tab') {
        selectTab(button.dataset.tab);
      }
      if (action === 'select-section') {
        if (!['tareas', 'citas', 'notas', 'anteriores'].includes(button.dataset.section)) throw new Error('La sección de agenda no es válida.');
        activeSection = button.dataset.section;
        render();
      }
      if (action === 'toggle-reminder') toggleReminder(Number(button.dataset.index), button.dataset.date);
      if (action === 'delete-reminder') {
        const index = Number(button.dataset.index);
        const reminder = currentDatabase?.agenda?.[index];
        if (!reminder) return;
        const snapshot = recordSnapshot(reminder);
        const recurrence = reminder.recurrencia === 'anual' ? ' Se eliminarán todas sus repeticiones anuales.' : '';
        confirmAction(`¿Eliminar "${reminder.texto || 'esta entrada'}" de la agenda?${recurrence}`, () => {
          if (recordSnapshot(currentDatabase?.agenda?.[index]) !== snapshot) throw new Error('La tarea cambió. Vuelve a seleccionarla antes de eliminarla.');
          deleteReminder(index);
        }, runAction);
      }
      if (action === 'delete-note') {
        const index = Number(button.dataset.index);
        const note = currentDatabase?.agendaNotas?.[index];
        if (!note) throw new Error('La nota ya no está disponible.');
        const snapshot = recordSnapshot(note);
        confirmAction('¿Eliminar esta nota personal?', () => {
          if (recordSnapshot(currentDatabase?.agendaNotas?.[index]) !== snapshot) throw new Error('La nota cambió. Vuelve a seleccionarla antes de eliminarla.');
          deleteNote(index);
        }, runAction);
      }
      if (action === 'open-report') showScreen('informe');
    });
  }

  /** Sincroniza el calendario al cambiar la fecha desde el resumen del día. */
  function handleChange(event) {
    if (event.target === datePicker) runAction(() => selectDate(datePicker.value));
    if (event.target === yearInput) runAction(() => {
      const year = yearInput.valueAsNumber;
      if (!Number.isInteger(year) || year < 1900 || year > 9999) {
        yearInput.value = String(monthDate.getFullYear());
        throw new Error('El año debe estar entre 1900 y 9999.');
      }
      moveMonth((year - monthDate.getFullYear()) * 12);
    });
  }

  /** Guarda una cita local para el día seleccionado y limpia sus campos de texto. */
  function handleReminderSubmit(event) {
    event.preventDefault();
    runAction(() => {
      addReminder({
        date: selectedDate,
        time: document.getElementById('agenda-reminder-time').value,
        category: document.getElementById('agenda-reminder-category').value,
        text: document.getElementById('agenda-reminder-text').value,
        note: document.getElementById('agenda-reminder-note').value,
        type: activeSection === 'citas' ? 'cita' : 'tarea',
        repeatAnnually: activeSection === 'citas' && repeatInput.checked
      });
      document.getElementById('agenda-reminder-text').value = '';
      document.getElementById('agenda-reminder-note').value = '';
      repeatInput.checked = false;
    });
  }

  root.addEventListener('click', handleClick);
  root.addEventListener('change', handleChange);
  reminderForm.addEventListener('submit', handleReminderSubmit);
  noteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      const input = document.getElementById('agenda-note-text');
      addNote(selectedDate, input.value);
      input.value = '';
    });
  });

  calendarGrid.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    calendarSwipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  calendarGrid.addEventListener('pointerup', (event) => {
    if (!calendarSwipe || calendarSwipe.id !== event.pointerId) return;
    const dx = event.clientX - calendarSwipe.x;
    const dy = event.clientY - calendarSwipe.y;
    calendarSwipe = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    suppressCalendarClick = true;
    window.setTimeout(() => { suppressCalendarClick = false; }, 0);
    runAction(() => moveMonth(dx < 0 ? 1 : -1));
  });
  calendarGrid.addEventListener('pointercancel', () => { calendarSwipe = null; });
  calendarGrid.addEventListener('click', (event) => {
    if (!suppressCalendarClick) return;
    event.preventDefault();
    event.stopPropagation();
    suppressCalendarClick = false;
  }, true);

  return { render, select: selectTab };
}
