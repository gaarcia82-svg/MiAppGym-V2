/**
 * Ejecuta acciones de interfaz y centraliza el reporte de errores.
 */
/** Crea un ejecutor común que limpia avisos y muestra errores de acciones. */
export function createActionRunner({ reportError, clearError = () => {} }) {
  /** Ejecuta una acción síncrona y deriva los fallos al aviso compartido. */
  function runAction(action) {
    clearError();
    try {
      return action();
    } catch (error) {
      reportError(error);
      return undefined;
    }
  }

  return runAction;
}
