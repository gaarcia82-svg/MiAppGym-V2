import { getHomeDaySummary } from '../../domain/homeDay.js';

export function renderHomeDay(root, database, routines, { startWorkout, openBreathing }, now = new Date()) {
  const summary = getHomeDaySummary(database, now);
  document.getElementById('home-greeting').textContent = summary.greeting;
  root.replaceChildren();

  const week = document.createElement('p');
  week.textContent = `${summary.activeDays} de 7 días con actividad esta semana · Racha: ${summary.streak} ${summary.streak === 1 ? 'día' : 'días'}`;
  const progress = document.createElement('progress');
  progress.max = 7;
  progress.value = summary.activeDays;
  progress.setAttribute('aria-label', `${summary.activeDays} días con actividad esta semana`);
  const agenda = document.createElement('p');
  agenda.textContent = summary.pending
    ? `Hoy tienes ${summary.pending} ${summary.pending === 1 ? 'tarea pendiente' : 'tareas pendientes'}.`
    : 'No tienes tareas pendientes para hoy.';
  root.append(week, progress, agenda);

  if (summary.shift) {
    const shift = document.createElement('p');
    shift.textContent = `Turno de hoy: ${summary.shift.nombre}${summary.shift.horario ? ` · ${summary.shift.horario}` : ''}`;
    root.append(shift);
  }
  if (summary.showDiaryReminder) {
    const diary = document.createElement('p');
    diary.textContent = 'Si te apetece, reserva un momento para tu diario.';
    root.append(diary);
  }
  const routine = routines.find((item) => item.id === summary.lastRoutineId);
  const quick = document.createElement('button');
  quick.type = 'button';
  quick.className = 'btn-pill home-continue';
  quick.textContent = routine ? `▶ Empezar ${routine.nombre || 'rutina'}` : '🌬️ Ir a respiración';
  quick.addEventListener('click', () => routine ? startWorkout(routine.id) : openBreathing());
  root.append(quick);
}
