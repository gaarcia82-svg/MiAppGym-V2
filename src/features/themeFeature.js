/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra theme, seg?n el nombre del modulo.
 */
/** Encapsula el control visual del tema sin acoplarlo al arranque de la aplicación. */
export function createThemeFeature({ getDatabase, saveDatabase, reportError }) {
  const button = document.querySelector('[data-action="toggle-theme"]');

  /** Aplica el tema recibido y actualiza el texto accesible del control. */
  function render(theme) {
    const normalizedTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', normalizedTheme);
    button.textContent = normalizedTheme === 'dark' ? '☀️' : '🌙';
    button.setAttribute(
      'aria-label',
      normalizedTheme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
    );
  }

  /** Alterna y persiste el tema manteniendo intactos los demás datos locales. */
  function handleToggle() {
    try {
      const currentDatabase = getDatabase() ?? {};
      const nextTheme = currentDatabase.tema === 'dark' ? 'light' : 'dark';
      saveDatabase({ ...currentDatabase, tema: nextTheme });
    } catch (error) {
      reportError(error);
    }
  }

  button.addEventListener('click', handleToggle);

  return { render };
}
