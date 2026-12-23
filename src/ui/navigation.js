/**
 * Coordina navegacion entre pantallas y estado visual de la barra principal.
 */
const screenChangeListeners = new Set();
let activeScreen = 'inicio';

export function getActiveScreen() {
  return activeScreen;
}

/** Suscribe un oyente a los cambios de pantalla para renderizado perezoso y limpieza al salir. */
export function onScreenChange(listener) {
  if (typeof listener !== 'function') return () => {};
  screenChangeListeners.add(listener);
  return () => { screenChangeListeners.delete(listener); };
}

export function bindNavigation(onNavigate) {
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest('[data-navigate]');
    if (!(control instanceof HTMLButtonElement)) return;

    const destination = control.dataset.navigate;
    if (destination) onNavigate(destination);
  });
}

/** Cambia la pantalla visible y mantiene sincronizado el estado de navegación de la aplicación. */
export function showScreen(destination) {
  const screens = Array.from(document.querySelectorAll('[data-screen]'));
  const target = screens.find((screen) => screen.dataset.screen === destination);
  if (!target) throw new Error(`No existe la pantalla "${destination}".`);

  const previous = activeScreen;
  activeScreen = destination;

  screens.forEach((screen) => {
    const isActive = screen === target;
    screen.classList.toggle('active', isActive);
    screen.setAttribute('aria-hidden', String(!isActive));
  });

  const activeGroup = target.dataset.navGroup || destination;
  document.querySelectorAll('[data-navigate]').forEach((control) => {
    const isActive = control.dataset.navGroup
      ? control.dataset.navGroup === activeGroup
      : control.dataset.navigate === destination;
    control.classList.toggle('active', isActive);
    if (isActive) {
      control.setAttribute('aria-current', 'page');
    } else {
      control.removeAttribute('aria-current');
    }
  });

  screenChangeListeners.forEach((listener) => {
    try {
      listener({ previous, current: destination });
    } catch {
      // Un fallo en un suscriptor nunca bloquea la navegación principal.
    }
  });

  window.scrollTo(0, 0);
}
