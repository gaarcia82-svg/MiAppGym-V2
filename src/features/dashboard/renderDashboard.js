/**
 * Pinta las metricas de inicio calculadas por el dominio dashboard.
 */
import { formatVolume } from '../../domain/dashboard.js';

/** Dibuja en el contenedor indicado las métricas previamente calculadas por el dominio del panel principal. */
export function renderDashboard(container, stats) {
  container.innerHTML = `
    <div><strong>${stats.activityCount}</strong><span>Hoy Activ.</span></div>
    <div><strong>${stats.minutes} min</strong><span>Hoy Tiempo</span></div>
    <div><strong>${formatVolume(stats.hypertrophyVolume)} kg</strong><span>Kg Hiper.</span></div>
    <div><strong>${stats.studyMinutes} min</strong><span>Estudio</span></div>
  `;

  const oldMessage = document.getElementById('dashboard-data-message');
  oldMessage?.remove();

  let message = '';
  if (stats.hasInvalidSessions) {
    message = 'El registro local de sesiones no tiene el formato esperado. No se ha modificado.';
  } else if (stats.hasNoDatabase) {
    message = 'Todavía no hay una base local guardada. No se ha creado ni modificado ninguna.';
  }

  if (message) {
    const notice = document.createElement('p');
    notice.id = 'dashboard-data-message';
    notice.className = 'migration-note';
    notice.setAttribute('role', stats.hasInvalidSessions ? 'alert' : 'status');
    notice.textContent = message;
    container.insertAdjacentElement('afterend', notice);
  }
}
