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

/** Inicializa el calendario y encapsula las interacciones de Agenda y Diario. */
export function createAgendaFeature({
  addReminder,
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
        'aria-label': `${day.iso}${day.hasAgenda ? ', con citas' : ''}${day.hasSessions ? ', con sesiones' : ''}${day.hasDiary ? ', con diario' : ''}`,
        'aria-pressed': String(day.isSelected)
      });
      cell.classList.toggle('today', day.isToday);
      cell.classList.toggle('selected', day.isSelected);
      const dots = createElement('span', 'cal-dots');
      if (day.hasAgenda) dots.append(createElement('span', 'cal-dot agenda-dot'));
      if (day.hasSessions) dots.append(createElement('span', 'cal-dot session-dot'));
      if (day.hasDiary) dots.append(createElement('span', 'cal-dot diary-dot'));
      cell.append(dots);
      calendarGrid.append(cell);
    });
  }

  /** Muestra las citas del día y sus controles para completar o eliminar. */
  function renderReminders(view) {
    reminderList.replaceChildren();
    if (!view.reminders.length) {
      reminderList.append(createElement('p', 'muted', `No hay citas ni tareas para el ${view.selectedDate}.`));
      return;
    }

    view.reminders.forEach(({ record, index }) => {
      const row = createElement('article', `item-row agenda-reminder-row${record.hecho ? ' agenda-reminder-done' : ''}`);
      const details = createElement('div', 'agenda-reminder-details');
      const metadata = createElement('div', 'agenda-reminder-meta');
      metadata.append(
        createElement('span', 'badge-blue', record.categoria || 'Agenda'),
        ...(record.hora ? [createElement('strong', '', record.hora)] : [])
      );
      details.append(
        metadata,
        createElement('strong', 'agenda-reminder-text', record.texto || 'Tarea sin título')
      );
      if (record.nota) details.append(createElement('small', 'muted', record.nota));

      const actions = createElement('div', 'agenda-reminder-actions');
      actions.append(
        createActionButton(record.hecho ? '✓ Hecho' : '○ Pendiente', 'toggle-reminder', 'btn-ghost-sm', {
          'data-index': String(index),
          'aria-pressed': String(Boolean(record.hecho))
        }),
        createActionButton('✕', 'delete-reminder', 'btn-ghost-sm', {
          'data-index': String(index),
          'aria-label': `Eliminar ${record.texto || 'tarea'}`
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
    renderCalendar(view);
    renderReminders(view);
    renderDaySummary(view);
    renderTab();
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
      if (action === 'toggle-reminder') toggleReminder(Number(button.dataset.index));
      if (action === 'delete-reminder') {
        const index = Number(button.dataset.index);
        const reminder = currentDatabase?.agenda?.[index];
        if (!reminder) return;
        const snapshot = JSON.stringify(reminder);
        confirmAction(`¿Eliminar "${reminder.texto || 'esta tarea'}" de la agenda?`, () => {
          if (JSON.stringify(currentDatabase?.agenda?.[index]) !== snapshot) throw new Error('La tarea cambió. Vuelve a seleccionarla antes de eliminarla.');
          deleteReminder(index);
        }, runAction);
      }
      if (action === 'open-report') showScreen('informe');
    });
  }

  /** Sincroniza el calendario al cambiar la fecha desde el resumen del día. */
  function handleChange(event) {
    if (event.target === datePicker) runAction(() => selectDate(datePicker.value));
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
        note: document.getElementById('agenda-reminder-note').value
      });
      document.getElementById('agenda-reminder-text').value = '';
      document.getElementById('agenda-reminder-note').value = '';
    });
  }

  root.addEventListener('click', handleClick);
  root.addEventListener('change', handleChange);
  reminderForm.addEventListener('submit', handleReminderSubmit);

  return { render, select: selectTab };
}
