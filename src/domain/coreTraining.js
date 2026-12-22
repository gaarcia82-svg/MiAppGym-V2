/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra core (entrenamiento), segun el nombre del modulo.
 */
import { CORE_BASE_ROUTINES } from '../data/coreRoutines.js';
import { readCoreLibraryData } from './core.js';
import { toLocalISODate } from './date.js';

export const CORE_ROUTINE_FOCI = [
  'Core Global',
  'Transverso',
  'Oblicuos',
  'Inferior / Retroversión',
  'Espalda / Glúteo'
];

const ROUTINE_LEVELS = ['1 - Aprendiz', '2 - Intermedio', '3 - Maestro', 'Mixto', 'Personalizada'];
const CORE_ZONES = [
  'Transverso',
  'Oblicuos',
  'Inferior / Retroversión',
  'Espalda / Glúteo',
  'Core Global'
];

/** Valida y normaliza una rutina usando el contrato local de Core. */
export function normalizeCoreRoutine(input, exerciseIds) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la rutina de Core no son válidos.');
  }
  ['id', 'nombre', 'enfoque', 'nivel'].forEach((field) => {
    if (typeof input[field] !== 'string' || !input[field].trim()) {
      throw new Error(`El campo "${field}" de la rutina de Core es obligatorio.`);
    }
  });
  if (input.nombre.trim().length > 100 || input.enfoque.trim().length > 100) {
    throw new Error('El nombre o el enfoque de la rutina de Core supera el límite permitido.');
  }
  if (!ROUTINE_LEVELS.includes(input.nivel.trim())) {
    throw new Error('El nivel de la rutina de Core no es válido.');
  }
  const description = input.desc ?? '';
  if (typeof description !== 'string' || description.length > 500) {
    throw new Error('La descripción de la rutina de Core no es válida.');
  }
  const exercises = input.ejercicios;
  if (!Array.isArray(exercises) || exercises.length === 0 || exercises.length > 30) {
    throw new Error('La rutina de Core debe incluir entre 1 y 30 ejercicios.');
  }
  exercises.forEach((id) => {
    if (typeof id !== 'string' || !id.trim() || !exerciseIds.has(id)) {
      throw new Error(`La rutina de Core contiene un ejercicio inexistente: "${id}".`);
    }
  });

  const workSeconds = Number(input.trabajoSeg);
  const restSeconds = Number(input.descansoSeg);
  const rounds = Number(input.rondas);
  if (!Number.isInteger(workSeconds) || workSeconds < 10 || workSeconds > 300) {
    throw new Error('El tiempo de trabajo debe estar entre 10 y 300 segundos.');
  }
  if (!Number.isInteger(restSeconds) || restSeconds < 5 || restSeconds > 300) {
    throw new Error('El descanso debe estar entre 5 y 300 segundos.');
  }
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > 10) {
    throw new Error('Las rondas deben ser un número entre 1 y 10.');
  }

  return {
    ...input,
    id: input.id.trim(),
    nombre: input.nombre.trim(),
    enfoque: input.enfoque.trim(),
    nivel: input.nivel.trim(),
    desc: description.trim(),
    trabajoSeg: workSeconds,
    descansoSeg: restSeconds,
    rondas: rounds,
    ejercicios: [...exercises]
  };
}

/** Combina las rutinas base con las propias y valida sus referencias al catálogo. */
export function readCoreRoutines(database) {
  const source = database?.coreData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "coreData" no es válido.');
  }
  const customRoutines = source.rutinasCustom ?? [];
  if (!Array.isArray(customRoutines)) {
    throw new Error('Las rutinas propias de Core no contienen una lista válida.');
  }
  const exerciseIds = new Set(readCoreLibraryData(database).map((exercise) => exercise.id));
  const ids = new Set();
  return [...customRoutines, ...CORE_BASE_ROUTINES].map((routine) => {
    const normalized = normalizeCoreRoutine(routine, exerciseIds);
    if (ids.has(normalized.id)) {
      throw new Error(`El identificador "${normalized.id}" está duplicado en las rutinas de Core.`);
    }
    ids.add(normalized.id);
    return normalized;
  });
}

/** Genera una rutina equilibrada con ejercicios sin material y del nivel elegido. */
export function generateCoreRoutine(database, focus, level, random = Math.random) {
  if (!CORE_ROUTINE_FOCI.includes(focus)) {
    throw new Error('El enfoque seleccionado para la rutina rápida no es válido.');
  }
  const maxLevel = level === 'Todos' ? 3 : Number.parseInt(level, 10);
  if (![1, 2, 3].includes(maxLevel)) {
    throw new Error('El nivel seleccionado para la rutina rápida no es válido.');
  }
  const pool = readCoreLibraryData(database).filter((exercise) => (
    exercise.equipo === 'Sin material'
    && Number.parseInt(exercise.nivel, 10) <= maxLevel
  ));
  const selected = [];
  /** Añade un candidato aleatorio y devuelve el ejercicio elegido. */
  const addRandomFrom = (candidates) => {
    if (!candidates.length) return;
    const position = Math.floor(random() * candidates.length);
    if (!Number.isInteger(position) || position < 0 || position >= candidates.length) {
      throw new Error('La selección aleatoria de ejercicios no produjo un resultado válido.');
    }
    selected.push(candidates[position].id);
    return candidates[position];
  };

  if (focus === 'Core Global') {
    CORE_ZONES.forEach((zone) => {
      addRandomFrom(pool.filter((exercise) => (
        exercise.zona === zone && !selected.includes(exercise.id)
      )));
    });
  } else {
    const direct = pool.filter((exercise) => exercise.zona === focus);
    const shuffled = [...direct];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const position = Math.floor(random() * (index + 1));
      if (!Number.isInteger(position) || position < 0 || position > index) {
        throw new Error('La selección aleatoria de ejercicios no produjo un resultado válido.');
      }
      [shuffled[index], shuffled[position]] = [shuffled[position], shuffled[index]];
    }
    selected.push(...shuffled.slice(0, 4).map((exercise) => exercise.id));
    if (selected.length < 4) {
      const extras = pool.filter((exercise) => !selected.includes(exercise.id));
      while (selected.length < 4 && extras.length) {
        const chosen = addRandomFrom(extras);
        extras.splice(extras.findIndex((exercise) => exercise.id === chosen.id), 1);
      }
    }
  }

  if (!selected.length) throw new Error('No hay ejercicios sin material para ese enfoque y nivel.');
  return {
    id: 'cr-gen-temporary',
    nombre: `⚡ Rutina Rápida · ${focus}`,
    enfoque: focus,
    nivel: level === 'Todos' ? 'Mixto' : level,
    desc: 'Rutina equilibrada generada automáticamente sin material.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: selected
  };
}

/** Crea una sesión local de Core compatible con Agenda e Informe. */
export function createCoreWorkoutSession(input, id, date = new Date()) {
  if (!input || typeof input !== 'object' || !input.routine || typeof input.routine !== 'object') {
    throw new Error('Los datos de la sesión de Core no son válidos.');
  }
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('La sesión de Core necesita un identificador válido.');
  }
  const { routine } = input;
  if (
    typeof routine.nombre !== 'string'
    || !routine.nombre.trim()
    || typeof routine.enfoque !== 'string'
    || !routine.enfoque.trim()
    || !Number.isInteger(routine.rondas)
    || routine.rondas < 1
    || routine.rondas > 10
    || !Number.isInteger(routine.trabajoSeg)
    || !Number.isInteger(routine.descansoSeg)
    || routine.trabajoSeg < 10
    || routine.trabajoSeg > 300
    || routine.descansoSeg < 5
    || routine.descansoSeg > 300
  ) {
    throw new Error('La rutina de la sesión de Core no contiene sus ajustes válidos.');
  }
  const elapsedSeconds = Number(input.elapsedSeconds);
  if (!Number.isInteger(elapsedSeconds) || elapsedSeconds < 1) {
    throw new Error('Registra al menos un segundo de entrenamiento antes de guardar la sesión.');
  }
  if (!date || Number.isNaN(date.getTime())) {
    throw new Error('La fecha de la sesión de Core no es válida.');
  }
  const notes = input.notes ?? '';
  if (typeof notes !== 'string' || notes.length > 500) {
    throw new Error('Las notas de la sesión de Core no son válidas.');
  }
  const dateText = toLocalISODate(date);
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  const durationNotes = `Ritmo ${routine.trabajoSeg}s/${routine.descansoSeg}s${notes.trim() ? ` · ${notes.trim()}` : ''}`;
  return {
    id: id.trim(),
    fecha: dateText,
    hora: time,
    disciplina: 'Core / Abdominales',
    subtipo: `${routine.enfoque} · ${routine.rondas} rondas`,
    nombre: routine.nombre,
    minutos: Math.max(1, Math.round(elapsedSeconds / 60)),
    segundos: elapsedSeconds,
    volumen: 0,
    musculos: { 'Core / Abdominales': routine.rondas },
    valoracion: '',
    notas: durationNotes
  };
}
