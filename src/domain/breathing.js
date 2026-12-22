/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra breathing, segun el nombre del modulo.
 */
import { toLocalISODate } from './date.js';

export const BREATHING_CATEGORIES = [
  { id: 'calma', name: 'Calma', label: '🌿 Calma' },
  { id: 'foco', name: 'Foco / estudio', label: '🎯 Foco / estudio' },
  { id: 'energia', name: 'Energía', label: '⚡ Energía' }
];

export const BREATHING_TECHNIQUES = [
  {
    id: 'r_diaf',
    category: 'calma',
    symbol: '🌿',
    name: 'Diafragmática (4-6)',
    subtitle: '4 s inhalar · 6 s exhalar',
    inhale: 4,
    holdIn: 0,
    exhale: 6,
    holdOut: 0,
    what: 'Inhala lentamente por la nariz expandiendo el abdomen y exhala de forma suave y prolongada.',
    why: 'El ritmo lento y cómodo puede ayudar a crear una pausa de calma.',
    benefit: 'Una guía sencilla para relajarse y recuperar el foco.'
  },
  {
    id: 'r_coh',
    category: 'calma',
    symbol: '＝',
    name: 'Coherencia (5-5)',
    subtitle: '5 s inhalar · 5 s exhalar',
    inhale: 5,
    holdIn: 0,
    exhale: 5,
    holdOut: 0,
    what: 'Alterna inhalaciones y exhalaciones cómodas de cinco segundos.',
    why: 'Un ritmo regular facilita seguir cada ciclo sin prisa.',
    benefit: 'Una práctica breve de atención a la respiración.'
  },
  {
    id: 'r_478',
    category: 'calma',
    symbol: '◁',
    name: 'Técnica 4-7-8',
    subtitle: '4 s inhalar · 7 s pausa · 8 s exhalar',
    inhale: 4,
    holdIn: 7,
    exhale: 8,
    holdOut: 0,
    what: 'Inhala cuatro segundos, mantén el aire suavemente siete y exhala ocho.',
    why: 'La cuenta ayuda a mantener una respiración pausada.',
    benefit: 'Puede servir como ejercicio de relajación antes de dormir.'
  },
  {
    id: 'r_abeja',
    category: 'calma',
    symbol: '🐝',
    name: 'Abeja / alterna (4-8)',
    subtitle: '4 s inhalar · 8 s exhalar',
    inhale: 4,
    holdIn: 0,
    exhale: 8,
    holdOut: 0,
    what: 'Inhala con comodidad y exhala lentamente; puedes añadir un zumbido suave.',
    why: 'El zumbido es una referencia sensorial para acompañar la exhalación.',
    benefit: 'Una práctica sencilla para liberar tensión.'
  },
  {
    id: 'r_cuad',
    category: 'foco',
    symbol: '□',
    name: 'Respiración cuadrada',
    subtitle: '4-4-4-4 · Cuatro fases iguales',
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4,
    what: 'Sigue cuatro fases iguales: inhalar, mantener, exhalar y pausa sin aire.',
    why: 'La cuenta simétrica facilita sostener la atención en cada fase.',
    benefit: 'Una guía breve para centrarte antes de estudiar o entrenar.'
  },
  {
    id: 'r_susp',
    category: 'foco',
    symbol: '⚡',
    name: 'Suspiro fisiológico',
    subtitle: '3 s inhalar · 1 s pausa · 8 s exhalar',
    inhale: 3,
    holdIn: 1,
    exhale: 8,
    holdOut: 0,
    what: 'Realiza una inhalación cómoda, una pausa breve y una exhalación prolongada.',
    why: 'La secuencia propone un cambio consciente de ritmo.',
    benefit: 'Puede ser un reinicio breve cuando quieras recuperar el foco.'
  },
  {
    id: 'r_act_suave',
    category: 'foco',
    symbol: '🎯',
    name: 'Activación suave (6-2)',
    subtitle: '6 s inhalar · 2 s exhalar',
    inhale: 6,
    holdIn: 0,
    exhale: 2,
    holdOut: 0,
    what: 'Inhala cómodamente durante seis segundos y exhala durante dos.',
    why: 'El cambio de ritmo puede resultar más activo que una exhalación larga.',
    benefit: 'Una práctica corta para acompañar el inicio de una tarea.'
  },
  {
    id: 'r_kapala',
    category: 'energia',
    symbol: '🔥',
    name: 'Kapalabhati / fuego',
    subtitle: '1 s inhalar · 1 s exhalar',
    inhale: 1,
    holdIn: 0,
    exhale: 1,
    holdOut: 0,
    what: 'Alterna inhalaciones y exhalaciones cortas siguiendo la guía visual.',
    why: 'El ritmo marcado permite practicar una secuencia breve y regular.',
    benefit: 'Una práctica de respiración activa; detente si notas malestar.'
  }
];

/** Valida los cuatro intervalos y limita su duración para mantener un ciclo controlable. */
export function normalizeBreathingTiming(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('El ritmo respiratorio no es válido.');
  }
  const timing = {
    inhale: Number(input.inhale),
    holdIn: Number(input.holdIn),
    exhale: Number(input.exhale),
    holdOut: Number(input.holdOut)
  };
  if (
    !Number.isInteger(timing.inhale) || timing.inhale < 1 || timing.inhale > 60
    || !Number.isInteger(timing.holdIn) || timing.holdIn < 0 || timing.holdIn > 60
    || !Number.isInteger(timing.exhale) || timing.exhale < 1 || timing.exhale > 60
    || !Number.isInteger(timing.holdOut) || timing.holdOut < 0 || timing.holdOut > 60
    || Object.values(timing).reduce((total, seconds) => total + seconds, 0) > 120
  ) {
    throw new Error('Cada fase debe durar entre 0 y 60 segundos y el ciclo no puede superar 120 segundos.');
  }
  return timing;
}

/** Calcula la fase actual y el progreso de un ciclo para animar la guía visual. */
export function getBreathingPhase(elapsedSeconds, inputTiming) {
  const timing = normalizeBreathingTiming(inputTiming);
  const elapsed = Number(elapsedSeconds);
  if (!Number.isFinite(elapsed)) {
    throw new Error('El tiempo transcurrido no es válido.');
  }
  const phases = [
    { id: 'inhale', duration: timing.inhale, start: 0, end: 0.25 },
    { id: 'holdIn', duration: timing.holdIn, start: 0.25, end: 0.5 },
    { id: 'exhale', duration: timing.exhale, start: 0.5, end: 0.75 },
    { id: 'holdOut', duration: timing.holdOut, start: 0.75, end: 1 }
  ].filter((phase) => phase.duration > 0);
  const cycleSeconds = phases.reduce((total, phase) => total + phase.duration, 0);
  let position = Math.max(0, elapsed) % cycleSeconds;

  for (const phase of phases) {
    if (position < phase.duration) {
      return {
        id: phase.id,
        progress: phase.start + (position / phase.duration) * (phase.end - phase.start),
        cycleSeconds
      };
    }
    position -= phase.duration;
  }
  throw new Error('No se pudo calcular la fase respiratoria.');
}

/** Formatea el tiempo de práctica en minutos y segundos. */
export function formatBreathingClock(value) {
  const seconds = Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Prepara una sesión local compatible con Agenda e Informe. */
export function createBreathingSession(input, id, now = new Date()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la sesión respiratoria no son válidos.');
  }
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('El identificador de la sesión respiratoria no es válido.');
  }
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new Error('La fecha de la sesión respiratoria no es válida.');
  }
  const technique = BREATHING_TECHNIQUES.find((item) => item.id === input.techniqueId);
  if (!technique || technique.category !== input.category) {
    throw new Error('La técnica respiratoria seleccionada no es válida.');
  }
  const timing = normalizeBreathingTiming(input.timing);
  const elapsedSeconds = Number(input.elapsedSeconds);
  if (!Number.isInteger(elapsedSeconds) || elapsedSeconds < 1 || elapsedSeconds > 86400) {
    throw new Error('La duración de la sesión debe estar entre 1 segundo y 24 horas.');
  }

  const category = BREATHING_CATEGORIES.find((item) => item.id === technique.category);
  const fecha = toLocalISODate(now);
  const hora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const rhythm = `${timing.inhale}-${timing.holdIn}-${timing.exhale}-${timing.holdOut}`;
  return {
    id,
    fecha,
    hora,
    disciplina: 'Respiración',
    subtipo: `${category.name} · ${technique.name}`,
    nombre: `Respiración · ${technique.name}`,
    minutos: Math.max(1, Math.round(elapsedSeconds / 60)),
    segundos: elapsedSeconds,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: `Ritmo: ${rhythm}`
  };
}
