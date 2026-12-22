import { getAgendaViewData } from './agenda.js';
import { toLocalISODate } from './date.js';
import { getShiftForDate, readShiftData } from './shifts.js';

/** Resume únicamente datos existentes, sin interpretar un turno predeterminado como configuración personal. */
export function getHomeDaySummary(database, now = new Date()) {
  const today = toLocalISODate(now);
  const agenda = getAgendaViewData(database, now, today, now);
  const sessions = database?.sesiones ?? [];
  const dates = new Set(sessions.map((session) => session.fecha));
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
  let activeDays = 0;
  for (let day = 0; day < 7; day += 1) {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day);
    if (date <= now && dates.has(toLocalISODate(date))) activeDays += 1;
  }
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!dates.has(toLocalISODate(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dates.has(toLocalISODate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const shifts = database?.turnosData;
  const hasOverride = shifts?.overrides && Object.prototype.hasOwnProperty.call(shifts.overrides, today);
  const hasCycle = shifts?.fechaInicio && Array.isArray(shifts?.secuencia) && shifts.secuencia.length;
  const shift = hasOverride || hasCycle ? getShiftForDate(readShiftData(database), today) : null;
  return {
    greeting: now.getHours() < 12 ? 'Buenos días' : now.getHours() < 20 ? 'Buenas tardes' : 'Buenas noches',
    activeDays,
    streak,
    pending: agenda.reminders.filter(({ record }) => !record.hecho).length,
    showDiaryReminder: now.getHours() >= 20 && agenda.diaryEntries.length === 0,
    shift,
    lastRoutineId: sessions.find((session) => session.disciplina === 'Hipertrofia' && session.rutinaId)?.rutinaId ?? null
  };
}
