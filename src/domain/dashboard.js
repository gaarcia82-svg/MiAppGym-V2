/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra dashboard, seg?n el nombre del modulo.
 */
function toLocalISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function asNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

/** Obtiene get Dashboard Stats; aplica las reglas de negocio del dominio y la usan las funcionalidades o repositorios relacionados. */
export function getDashboardStats(database, date = new Date()) {
  const storedSessions = database?.sesiones;
  const hasInvalidSessions = storedSessions !== undefined && !Array.isArray(storedSessions);
  const sessions = Array.isArray(storedSessions) ? storedSessions : [];
  const today = toLocalISODate(date);
  const todaysSessions = sessions.filter((session) => session?.fecha === today);

  return {
    activityCount: todaysSessions.length,
    minutes: todaysSessions.reduce((total, session) => total + asNumber(session.minutos), 0),
    hypertrophyVolume: todaysSessions
      .filter((session) => session.disciplina === 'Hipertrofia')
      .reduce((total, session) => total + asNumber(session.volumen), 0),
    studyMinutes: todaysSessions
      .filter((session) => session.disciplina === 'Estudio')
      .reduce((total, session) => total + asNumber(session.minutos), 0),
    hasNoDatabase: database === null,
    hasInvalidSessions
  };
}

/** Formatea format Volume; aplica las reglas de negocio del dominio y la usan las funcionalidades o repositorios relacionados. */
export function formatVolume(volume) {
  return volume > 1000
    ? `${(volume / 1000).toFixed(1)}K`
    : String(Math.round(volume));
}
