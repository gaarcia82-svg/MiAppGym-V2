/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra hypopressive, seg?n el nombre del modulo.
 */
import { HIPO_EJERCICIOS, HIPO_PLAN_8_SEMANAS } from '../data/hypopressiveData.js';
import { createElement } from '../ui/dom.js';

/** Encapsula la consulta de posturas y el progreso semanal local de Hipopresivos. */
export function createHypopressiveFeature({ saveWeek, runAction }) {
  const root = document.getElementById('view-mente');
  const postureList = document.getElementById('hypopressive-postures');
  const weekList = document.getElementById('hypopressive-weeks');
  let database = {};

  /** Renderiza las posturas heredadas sin exponer recomendaciones de apnea. */
  function renderPostures() {
    postureList.replaceChildren();
    HIPO_EJERCICIOS.forEach((exercise) => {
      const card = createElement('details', 'card');
      const safeName = exercise.nombre.replace(/\s*\([^)]*apnea[^)]*\)/i, '');
      const summary = createElement('summary', '', `${safeName} · ${exercise.nivel}`);
      card.append(
        summary,
        createElement('p', '', /apnea|sin aire|retener|aguantar/i.test(exercise.postura)
          ? 'Adopta la postura solo si puedes respirar con normalidad y comodidad.'
          : exercise.postura),
        createElement('p', 'muted', `Evita: ${exercise.errores}`)
      );
      postureList.append(card);
    });
  }

  /** Renderiza las ocho semanas y conserva el progreso del bloque hipoData. */
  function renderWeeks() {
    weekList.replaceChildren();
    const source = database.hipoData ?? {};
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      throw new Error('El bloque local "hipoData" no es válido.');
    }
    const completedWeeks = source.semanasHechas ?? {};
    if (!completedWeeks || typeof completedWeeks !== 'object' || Array.isArray(completedWeeks)) {
      throw new Error('El progreso local de Hipopresivos no tiene un formato válido.');
    }
    HIPO_PLAN_8_SEMANAS.forEach((week) => {
      const label = createElement('label', 'item-row hypopressive-week');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = Boolean(completedWeeks[week.sem]);
      checkbox.dataset.hypopressiveWeek = String(week.sem);
      label.append(
        checkbox,
        createElement('span', '', week.titulo)
      );
      weekList.append(label);
    });
  }

  /** Persiste los cambios de progreso semanal mediante el repositorio inyectado. */
  function handleChange(event) {
    if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-hypopressive-week]')) return;
    const week = Number(event.target.dataset.hypopressiveWeek);
    runAction(() => {
      saveWeek(week, event.target.checked);
      database = { ...database, hipoData: {
        ...(database.hipoData ?? {}),
        semanasHechas: { ...(database.hipoData?.semanasHechas ?? {}), [week]: event.target.checked }
      } };
      renderWeeks();
    });
  }

  root.addEventListener('change', handleChange);

  return {
    /** Renderiza el catálogo de posturas y el progreso de las semanas completadas. */
    render(nextDatabase) {
      database = nextDatabase ?? {};
      renderPostures();
      renderWeeks();
    }
  };
}
