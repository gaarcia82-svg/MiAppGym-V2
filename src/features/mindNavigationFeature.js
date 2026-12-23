/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra mindNavigation, segun el nombre del modulo.
 */
/** Gestiona de forma independiente las pestañas internas de Mente. */
export function createMindNavigationFeature() {
  const root = document.getElementById('view-mente');
  const panels = [...root.querySelectorAll('[data-mente-panel]')];
  const tabs = [...root.querySelectorAll('[data-mente-tab]')];
  let activePanel = 'breathing';

  /** Selecciona un panel existente y sincroniza los estados visuales y accesibles. */
  function selectPanel(panelId) {
    if (!panels.some((panel) => panel.dataset.mentePanel === panelId)) {
      throw new Error('La pestaña de Mente seleccionada no existe.');
    }
    activePanel = panelId;
    root.classList.toggle('hypopressive-open', activePanel === 'hypopressive');
    root.classList.toggle('apnea-open', activePanel === 'apnea');
    root.classList.toggle('anatomy-open', activePanel === 'anatomy');
    root.classList.toggle('yoga-open', activePanel === 'yoga');
    panels.forEach((panel) => { panel.hidden = panel.dataset.mentePanel !== activePanel; });
    tabs.forEach((tab) => {
      const selected = tab.dataset.menteTab === activePanel;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-pressed', String(selected));
    });
  }

  /** Gestiona las selecciones de pestaña dentro de la pantalla Mente. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const tab = event.target.closest('[data-mente-tab]');
    if (!(tab instanceof HTMLButtonElement)) return;
    selectPanel(tab.dataset.menteTab);
  }

  root.addEventListener('click', handleClick);
  selectPanel(activePanel);

  return {
    render() {
      selectPanel(activePanel);
    },
    select: selectPanel
  };
}
