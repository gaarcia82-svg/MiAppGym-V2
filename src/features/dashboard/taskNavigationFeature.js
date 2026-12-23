/**
 * Preselecciona paneles internos cuando se llega a ellos desde los hubs de tareas.
 * El shell de navegación sigue siendo responsable del cambio de pantalla.
 */
export function createTaskNavigationFeature({ root, selectMentePanel, selectAgendaPanel }) {
  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest('[data-task-panel]');
    if (!control) return;

    const [module, panel] = control.dataset.taskPanel.split(':');
    if (module === 'mente') selectMentePanel(panel);
    else if (module === 'agenda') selectAgendaPanel(panel);
  });
}
