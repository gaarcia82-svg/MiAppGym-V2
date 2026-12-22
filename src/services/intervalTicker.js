/**
 * Gestiona intervalos de tiempo y su limpieza para evitar temporizadores duplicados.
 */
export function createIntervalTicker(onTick, interval = 1000) {
  let intervalId = null;

  return {
    get isRunning() {
      return intervalId !== null;
    },
    start() {
      if (intervalId !== null) return;
      intervalId = window.setInterval(onTick, interval);
    },
    stop() {
      if (intervalId === null) return;
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
}
