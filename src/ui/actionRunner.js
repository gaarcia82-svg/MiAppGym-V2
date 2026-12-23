/**
 * Ejecuta acciones de interfaz (síncronas o asíncronas) y centraliza el reporte de errores.
 */
/** Crea un ejecutor común que limpia avisos y muestra errores de acciones. */
export function createActionRunner({ reportError, clearError = () => {} }) {
  /** Ejecuta una acción síncrona o que devuelva Promise y deriva los fallos al aviso compartido. */
  function runAction(action) {
    clearError();
    try {
      const result = action();
      if (result && typeof result.then === 'function') {
        return result.catch((error) => {
          reportError(error);
          return undefined;
        });
      }
      return result;
    } catch (error) {
      reportError(error);
      return undefined;
    }
  }

  return runAction;
}
