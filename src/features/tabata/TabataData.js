/**
 * Datos, rutinas predefinidas, cálculos dinámicos de intervalos y persistencia de Tábata / HIIT.
 */
import { toLocalISODate } from '../../domain/date.js';

export const TABATA_STORAGE_KEYS = {
  routines: 'MiAppGym_Tabata_Routines',
  current: 'MiAppGym_Tabata_Current',
  settings: 'MiAppGym_Tabata_Settings',
  history: 'MiAppGym_Tabata_History'
};

export const TABATA_PHASE_META = {
  prepare: {
    id: 'prepare',
    label: 'Preparación',
    banner: 'PREPARACIÓN',
    color: '#4CAF50',
    soft: '#E8F5E9',
    text: '#1B5E20'
  },
  work: {
    id: 'work',
    label: 'Trabajo',
    banner: '¡TRABAJO!',
    color: '#E53935',
    soft: '#FFEBEE',
    text: '#B71C1C'
  },
  rest: {
    id: 'rest',
    label: 'Descanso',
    banner: 'DESCANSO',
    color: '#2196F3',
    soft: '#E3F2FD',
    text: '#0D47A1'
  },
  restBetweenSets: {
    id: 'restBetweenSets',
    label: 'Descanso entre series',
    banner: 'DESCANSO ENTRE SERIES',
    color: '#8E24AA',
    soft: '#F3E5F5',
    text: '#4A148C'
  },
  cooldown: {
    id: 'cooldown',
    label: 'Enfriamiento',
    banner: 'ENFRIAMIENTO',
    color: '#3F51B5',
    soft: '#E8EAF6',
    text: '#1A237E'
  }
};

export const TABATA_SOUND_OPTIONS = [
  { id: 'none', label: 'Ninguno' },
  { id: 'metronome', label: 'Metrónomo' },
  { id: 'rain', label: 'Lluvia' },
  { id: 'sport-beat', label: 'Ritmo deportivo' }
];

export const TABATA_DEFAULT_CONFIG = {
  id: 'default-hiit-20-10',
  name: 'Tábata HIIT 20/10',
  prepareSeconds: 30,
  workSeconds: 20,
  restSeconds: 10,
  cycles: 3,
  sets: 3,
  restBetweenSetsSeconds: 60,
  cooldownSeconds: 30,
  exerciseNote: ''
};

export const TABATA_PRESET_ROUTINES = [
  {
    id: 'preset-tabata-hiit-3x3',
    preset: true,
    name: 'Tábata HIIT 20/10',
    description: 'Bloques cortos 20/10 organizados en 3 series con pausa completa.',
    prepareSeconds: 30,
    workSeconds: 20,
    restSeconds: 10,
    cycles: 3,
    sets: 3,
    restBetweenSetsSeconds: 60,
    cooldownSeconds: 30,
    exerciseNote: 'Flexiones, Sentadillas, Burpees'
  },
  {
    id: 'preset-tabata-classic',
    preset: true,
    name: 'Tábata Clásico 8×20/10',
    description: 'El protocolo original de 4 minutos de máxima intensidad.',
    prepareSeconds: 15,
    workSeconds: 20,
    restSeconds: 10,
    cycles: 8,
    sets: 1,
    restBetweenSetsSeconds: 0,
    cooldownSeconds: 30,
    exerciseNote: 'Sentadillas con salto, Escaladores'
  },
  {
    id: 'preset-hiit-cardio',
    preset: true,
    name: 'HIIT Cardio 40/20',
    description: 'Intervalos largos para resistencia cardiovascular y quema metabólica.',
    prepareSeconds: 20,
    workSeconds: 40,
    restSeconds: 20,
    cycles: 5,
    sets: 2,
    restBetweenSetsSeconds: 60,
    cooldownSeconds: 60,
    exerciseNote: 'Jumping jacks, Rodillas arriba, Burpees, Zancadas, Plancha'
  },
  {
    id: 'preset-fuerza-metabolica',
    preset: true,
    name: 'Fuerza Metabólica 45/15',
    description: 'Trabajo sostenido de fuerza-resistencia en 3 bloques.',
    prepareSeconds: 30,
    workSeconds: 45,
    restSeconds: 15,
    cycles: 4,
    sets: 3,
    restBetweenSetsSeconds: 90,
    cooldownSeconds: 45,
    exerciseNote: 'Flexiones, Sentadillas, Remo, Plancha'
  },
  {
    id: 'preset-express-30-15',
    preset: true,
    name: 'HIIT Express 30/15',
    description: 'Sesión rápida de alta energía para días con poco tiempo.',
    prepareSeconds: 15,
    workSeconds: 30,
    restSeconds: 15,
    cycles: 6,
    sets: 1,
    restBetweenSetsSeconds: 0,
    cooldownSeconds: 30,
    exerciseNote: ''
  }
];

export const TABATA_DEFAULT_SETTINGS = {
  voiceEnabled: true,
  lastTenCountdown: true,
  transitionBeeps: true,
  motivation30s: true,
  vibration: true,
  backgroundSound: 'none',
  backgroundVolume: 0.45
};

function clampInt(value, min, max, fallback) {
  const num = Math.round(Number(value));
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function normalizeTabataConfig(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    id: typeof src.id === 'string' && src.id.trim() ? src.id.trim() : TABATA_DEFAULT_CONFIG.id,
    name: String(src.name ?? TABATA_DEFAULT_CONFIG.name).trim().slice(0, 80) || 'Tábata HIIT 20/10',
    prepareSeconds: clampInt(src.prepareSeconds, 0, 600, TABATA_DEFAULT_CONFIG.prepareSeconds),
    workSeconds: clampInt(src.workSeconds, 5, 1800, TABATA_DEFAULT_CONFIG.workSeconds),
    restSeconds: clampInt(src.restSeconds, 0, 600, TABATA_DEFAULT_CONFIG.restSeconds),
    cycles: clampInt(src.cycles, 1, 50, TABATA_DEFAULT_CONFIG.cycles),
    sets: clampInt(src.sets, 1, 20, TABATA_DEFAULT_CONFIG.sets),
    restBetweenSetsSeconds: clampInt(src.restBetweenSetsSeconds, 0, 900, TABATA_DEFAULT_CONFIG.restBetweenSetsSeconds),
    cooldownSeconds: clampInt(src.cooldownSeconds, 0, 900, TABATA_DEFAULT_CONFIG.cooldownSeconds),
    exerciseNote: String(src.exerciseNote ?? '').trim().slice(0, 200)
  };
}

/** Devuelve una copia independiente para editar o ejecutar sin mutar plantillas guardadas. */
export function cloneTabataConfig(config) {
  return { ...normalizeTabataConfig(config) };
}

export function normalizeTabataSettings(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const validSounds = new Set(TABATA_SOUND_OPTIONS.map((item) => item.id));
  const parsedVol = Number(src.backgroundVolume);
  return {
    voiceEnabled: src.voiceEnabled !== undefined ? Boolean(src.voiceEnabled) : TABATA_DEFAULT_SETTINGS.voiceEnabled,
    lastTenCountdown: src.lastTenCountdown !== undefined ? Boolean(src.lastTenCountdown) : TABATA_DEFAULT_SETTINGS.lastTenCountdown,
    transitionBeeps: src.transitionBeeps !== undefined ? Boolean(src.transitionBeeps) : TABATA_DEFAULT_SETTINGS.transitionBeeps,
    motivation30s: src.motivation30s !== undefined ? Boolean(src.motivation30s) : TABATA_DEFAULT_SETTINGS.motivation30s,
    vibration: src.vibration !== undefined ? Boolean(src.vibration) : TABATA_DEFAULT_SETTINGS.vibration,
    backgroundSound: validSounds.has(src.backgroundSound) ? src.backgroundSound : TABATA_DEFAULT_SETTINGS.backgroundSound,
    backgroundVolume: Number.isFinite(parsedVol) ? Math.min(1, Math.max(0, parsedVol)) : TABATA_DEFAULT_SETTINGS.backgroundVolume
  };
}

export function parseExerciseList(exerciseNote) {
  return String(exerciseNote || '')
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Construye la secuencia cronológica completa de intervalos con tiempos restantes calculados.
 */
export function buildTabataSequence(rawConfig) {
  const config = normalizeTabataConfig(rawConfig);
  const exercises = parseExerciseList(config.exerciseNote);
  const steps = [];
  let workCounter = 0;

  if (config.prepareSeconds > 0) {
    steps.push({
      type: 'prepare',
      label: TABATA_PHASE_META.prepare.label,
      banner: TABATA_PHASE_META.prepare.banner,
      durationSeconds: config.prepareSeconds,
      setIndex: 1,
      totalSets: config.sets,
      cycleIndex: 1,
      totalCycles: config.cycles,
      exercise: ''
    });
  }

  for (let setIndex = 1; setIndex <= config.sets; setIndex += 1) {
    for (let cycleIndex = 1; cycleIndex <= config.cycles; cycleIndex += 1) {
      const exercise = exercises.length ? exercises[workCounter % exercises.length] : '';
      workCounter += 1;

      steps.push({
        type: 'work',
        label: exercise ? `Trabajo · ${exercise}` : TABATA_PHASE_META.work.label,
        banner: exercise ? `¡TRABAJO! (${exercise})` : TABATA_PHASE_META.work.banner,
        durationSeconds: config.workSeconds,
        setIndex,
        totalSets: config.sets,
        cycleIndex,
        totalCycles: config.cycles,
        exercise
      });

      const isLastCycleInSet = cycleIndex === config.cycles;
      const isLastSet = setIndex === config.sets;

      if (!isLastCycleInSet && config.restSeconds > 0) {
        steps.push({
          type: 'rest',
          label: TABATA_PHASE_META.rest.label,
          banner: TABATA_PHASE_META.rest.banner,
          durationSeconds: config.restSeconds,
          setIndex,
          totalSets: config.sets,
          cycleIndex,
          totalCycles: config.cycles,
          exercise: ''
        });
      } else if (isLastCycleInSet && !isLastSet) {
        if (config.restBetweenSetsSeconds > 0) {
          steps.push({
            type: 'restBetweenSets',
            label: TABATA_PHASE_META.restBetweenSets.label,
            banner: TABATA_PHASE_META.restBetweenSets.banner,
            durationSeconds: config.restBetweenSetsSeconds,
            setIndex,
            totalSets: config.sets,
            cycleIndex,
            totalCycles: config.cycles,
            exercise: ''
          });
        } else if (config.restSeconds > 0) {
          steps.push({
            type: 'rest',
            label: TABATA_PHASE_META.rest.label,
            banner: TABATA_PHASE_META.rest.banner,
            durationSeconds: config.restSeconds,
            setIndex,
            totalSets: config.sets,
            cycleIndex,
            totalCycles: config.cycles,
            exercise: ''
          });
        }
      }
    }
  }

  if (config.cooldownSeconds > 0) {
    steps.push({
      type: 'cooldown',
      label: TABATA_PHASE_META.cooldown.label,
      banner: TABATA_PHASE_META.cooldown.banner,
      durationSeconds: config.cooldownSeconds,
      setIndex: config.sets,
      totalSets: config.sets,
      cycleIndex: config.cycles,
      totalCycles: config.cycles,
      exercise: ''
    });
  }

  const totalSeconds = steps.reduce((sum, step) => sum + step.durationSeconds, 0);
  let remainingAtStart = totalSeconds;
  const enriched = steps.map((step, index) => {
    const meta = TABATA_PHASE_META[step.type] || TABATA_PHASE_META.work;
    const item = {
      ...step,
      stepNumber: index + 1,
      totalSteps: steps.length,
      color: meta.color,
      softColor: meta.soft,
      textColor: meta.text,
      remainingAtStartSeconds: remainingAtStart
    };
    remainingAtStart = Math.max(0, remainingAtStart - step.durationSeconds);
    return item;
  });

  return {
    config,
    steps: enriched,
    totalSeconds,
    totalIntervals: enriched.length,
    totalSets: config.sets,
    totalCycles: config.cycles
  };
}

export function formatTabataClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatTabataStepDuration(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  if (safe < 60) return `${safe} s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${mins} min` : `${mins}m ${rem}s`;
}

export function summarizeTabataConfig(rawConfig) {
  const seq = buildTabataSequence(rawConfig);
  return {
    ...seq,
    summaryLine: `${formatTabataClock(seq.totalSeconds)} • ${seq.totalIntervals} Intervalos • ${seq.totalSets} ${seq.totalSets === 1 ? 'Serie' : 'Series'}`
  };
}

export function createSavedRoutine(config) {
  const normalized = normalizeTabataConfig(config);
  const id = globalThis.crypto?.randomUUID?.()
    ? `tabata-${globalThis.crypto.randomUUID()}`
    : `tabata-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  return {
    ...normalized,
    id,
    savedAt: Date.now()
  };
}

export function normalizeHistoryRecord(record = {}) {
  const src = record && typeof record === 'object' ? record : {};
  const timestamp = Number(src.timestamp) || Date.now();
  const date = new Date(timestamp);
  return {
    id: typeof src.id === 'string' && src.id ? src.id : `tabata-hist-${timestamp}`,
    name: String(src.name || 'Tábata HIIT').trim(),
    durationSeconds: Math.max(1, Math.round(Number(src.durationSeconds) || 1)),
    completedIntervals: Math.max(0, Math.round(Number(src.completedIntervals) || 0)),
    totalIntervals: Math.max(1, Math.round(Number(src.totalIntervals) || 1)),
    sets: Math.max(1, Math.round(Number(src.sets) || 1)),
    completed: Boolean(src.completed),
    fecha: typeof src.fecha === 'string' && src.fecha ? src.fecha : toLocalISODate(date),
    hora: typeof src.hora === 'string' && src.hora
      ? src.hora
      : `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
    timestamp
  };
}

/** Construye una sesión estándar para el historial global (Agenda e Informe). */
export function createTabataGeneralSession(record, now = new Date()) {
  const normalized = normalizeHistoryRecord(record);
  const fecha = toLocalISODate(now);
  const hora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return {
    id: `tabata-ses-${normalized.timestamp}`,
    fecha,
    hora,
    disciplina: 'Tábata / HIIT',
    subtipo: normalized.name,
    nombre: `Tábata · ${normalized.name}`,
    minutos: Math.max(1, Math.round(normalized.durationSeconds / 60)),
    segundos: normalized.durationSeconds,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: `${normalized.completedIntervals}/${normalized.totalIntervals} intervalos · ${normalized.sets} series`
  };
}

export function loadTabataStorage(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveTabataStorage(key, value) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Evita fallo en navegación privada o sin cuota local.
  }
}
