import { normalizeText } from '../../domain/text.js';

export const BREATHING_STORAGE_KEYS = {
  customPatterns: 'miGym_breathing_custom_patterns_v2',
  progress: 'miGym_breathing_progress_v2',
  settings: 'miGym_breathing_settings_v2'
};

export const BREATHING_TABS = {
  defaults: 'defaults',
  custom: 'custom',
  progress: 'progress'
};

export const BREATHING_DURATION_OPTIONS_MIN = [2, 5, 10];
export const BREATHING_CYCLE_OPTIONS = [10, 20, 30];

export const BREATHING_DEFAULT_SETTINGS = {
  voiceGuidance: true,
  voiceCountdown: true,
  ambientPreset: 'forest-rain',
  ambientVolume: 0.45,
  vibration: false,
  instantStart: false,
  hideCountdown: false,
  hideTotalTimer: false,
  ambientEnabledByDefault: true
};

export const BREATHING_DEFAULT_EXERCISES = [
  {
    id: 'sama-vritti',
    legacyTechniqueId: 'r_coh',
    name: 'Respiración Equitativa (Sama Vritti)',
    shortName: 'Respiración Equitativa',
    symbol: '⚖️',
    color: { soft: '#E2F0D9', strong: '#4E8D53' },
    description: 'Ayuda a relajarte, equilibrar tu ritmo cardíaco y calmar la mente.',
    phases: [
      { id: 'inhale', label: 'Inhala', seconds: 4, voice: 'Inhala' },
      { id: 'exhale', label: 'Exhala', seconds: 4, voice: 'Exhala' }
    ]
  },
  {
    id: 'box-breathing',
    legacyTechniqueId: 'r_cuad',
    name: 'Respiración del Cuadrado (Box Breathing)',
    shortName: 'Respiración del Cuadrado',
    symbol: '⬜',
    color: { soft: '#D9EBF2', strong: '#2B7894' },
    description: 'Técnica de control mental y concentración usada para reducir el estrés agudo.',
    phases: [
      { id: 'inhale', label: 'Inhala', seconds: 4, voice: 'Inhala' },
      { id: 'holdIn', label: 'Retén lleno', seconds: 4, voice: 'Mantén' },
      { id: 'exhale', label: 'Exhala', seconds: 4, voice: 'Exhala' },
      { id: 'holdOut', label: 'Retén vacío', seconds: 4, voice: 'Vacío' }
    ]
  },
  {
    id: '478',
    legacyTechniqueId: 'r_478',
    name: 'Respiración 4-7-8',
    shortName: 'Respiración 4-7-8',
    symbol: '🌙',
    color: { soft: '#F9E5D9', strong: '#C86A3B' },
    description: 'Promueve el sueño profundo, calma el sistema nervioso y combate el insomnio.',
    phases: [
      { id: 'inhale', label: 'Inhala', seconds: 4, voice: 'Inhala' },
      { id: 'holdIn', label: 'Retén lleno', seconds: 7, voice: 'Mantén' },
      { id: 'exhale', label: 'Exhala', seconds: 8, voice: 'Exhala' }
    ]
  },
  {
    id: 'nadi-shodhana',
    legacyTechniqueId: 'r_abeja',
    name: 'Respiración Alterna (Nadi Shodhana)',
    shortName: 'Respiración Alterna',
    symbol: '☯️',
    color: { soft: '#E4D9F2', strong: '#6F42C1' },
    description: 'Equilibra el foco, serena la mente y fomenta una respiración nasal consciente.',
    phases: [
      { id: 'prep-right', label: 'Tapa fosa derecha', seconds: 2, voice: 'Tapa fosa derecha' },
      { id: 'inhale-left', label: 'Inhala por la izquierda', seconds: 4, voice: 'Inhala por la izquierda' },
      { id: 'switch-left', label: 'Tapa fosa izquierda', seconds: 2, voice: 'Tapa fosa izquierda' },
      { id: 'exhale-right', label: 'Exhala por la derecha', seconds: 4, voice: 'Exhala por la derecha' },
      { id: 'inhale-right', label: 'Inhala por la derecha', seconds: 4, voice: 'Inhala por la derecha' },
      { id: 'switch-right', label: 'Tapa fosa derecha', seconds: 2, voice: 'Tapa fosa derecha' },
      { id: 'exhale-left', label: 'Exhala por la izquierda', seconds: 4, voice: 'Exhala por la izquierda' }
    ]
  },
  {
    id: 'wolf-breathing',
    legacyTechniqueId: 'r_kapala',
    name: 'Respiración del Lobo',
    shortName: 'Respiración del Lobo',
    symbol: '🐺',
    color: { soft: '#DDE2E6', strong: '#343A40' },
    description: 'Activa la energía y la atención mediante un ritmo respiratorio vigoroso.',
    phases: [
      { id: 'inhale-power', label: 'Inhala vigoroso', seconds: 2, voice: 'Inhala fuerte' },
      { id: 'hold-tension', label: 'Retén lleno', seconds: 1, voice: 'Mantén' },
      { id: 'exhale-blast', label: 'Exhala fuerte', seconds: 2, voice: 'Exhala fuerte' },
      { id: 'holdOut', label: 'Vacío', seconds: 1, voice: 'Vacío' }
    ]
  },
  {
    id: 'diaphragmatic',
    legacyTechniqueId: 'r_diaf',
    name: 'Respiración Diafragmática (Abdominal)',
    shortName: 'Respiración Diafragmática',
    symbol: '🫁',
    color: { soft: '#D9F2E6', strong: '#1E8555' },
    description: 'Relaja el diafragma, amplía la respiración abdominal y favorece la calma.',
    phases: [
      { id: 'inhale', label: 'Inhala abdomen', seconds: 4, voice: 'Inhala expandiendo el abdomen' },
      { id: 'holdIn', label: 'Retén lleno', seconds: 2, voice: 'Mantén' },
      { id: 'exhale', label: 'Exhala suave', seconds: 6, voice: 'Exhala suave' },
      { id: 'holdOut', label: 'Retén vacío', seconds: 2, voice: 'Vacío' }
    ]
  },
  {
    id: 'apnea-test',
    legacyTechniqueId: '',
    name: 'Prueba de Contención (Test de Apnea)',
    shortName: 'Prueba de Contención',
    symbol: '⏱️',
    color: { soft: '#EAD8DC', strong: '#9C3A50' },
    description: 'Cronómetro progresivo libre. Aguanta cómodo y pulsa guardar cuando necesites respirar.',
    apneaTest: true,
    phases: []
  }
];

export function formatClock(totalSeconds) {
  const seconds = Number.isFinite(Number(totalSeconds)) ? Math.max(0, Math.floor(Number(totalSeconds))) : 0;
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function summarizeTechnique(exercise) {
  if (!exercise) return '';
  if (exercise.apneaTest) return 'Cronómetro libre · Marca personal';
  return (exercise.phases || []).map((phase) => `${phase.label} ${phase.seconds}s`).join(' · ');
}

export function normalizeCustomPattern(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('El patrón personalizado no es válido.');
  }
  const name = String(input.name || '').trim();
  if (!name) throw new Error('Escribe un nombre para el patrón.');

  const phases = [
    { id: 'inhale', label: 'Inhala', seconds: Number(input.inhaleSeconds), voice: 'Inhala' },
    { id: 'holdIn', label: 'Retén lleno', seconds: Number(input.holdInSeconds), voice: 'Mantén' },
    { id: 'exhale', label: 'Exhala', seconds: Number(input.exhaleSeconds), voice: 'Exhala' },
    { id: 'holdOut', label: 'Retén vacío', seconds: Number(input.holdOutSeconds), voice: 'Vacío' }
  ];

  if (!Number.isInteger(phases[0].seconds) || phases[0].seconds < 1 || phases[0].seconds > 60) {
    throw new Error('Inhalar debe estar entre 1 y 60 segundos.');
  }
  if (!Number.isInteger(phases[2].seconds) || phases[2].seconds < 1 || phases[2].seconds > 60) {
    throw new Error('Exhalar debe estar entre 1 y 60 segundos.');
  }
  if (!Number.isInteger(phases[1].seconds) || phases[1].seconds < 0 || phases[1].seconds > 60) {
    throw new Error('Retener lleno debe estar entre 0 y 60 segundos.');
  }
  if (!Number.isInteger(phases[3].seconds) || phases[3].seconds < 0 || phases[3].seconds > 60) {
    throw new Error('Retener vacío debe estar entre 0 y 60 segundos.');
  }

  const activePhases = phases.filter((phase) => phase.seconds > 0);
  const totalCycle = activePhases.reduce((sum, phase) => sum + phase.seconds, 0);
  if (totalCycle > 150) throw new Error('El ciclo total es demasiado largo. Reduce segundos por fase.');

  const cycles = Number(input.cycles);
  const durationMinutes = Number(input.durationMinutes);
  const useCycles = Number.isInteger(cycles) && cycles > 0;
  const useDuration = Number.isFinite(durationMinutes) && durationMinutes > 0;
  if (!useCycles && !useDuration) throw new Error('Elige ciclos o duración total para el patrón.');

  const symbol = String(input.symbol || '✨').trim().slice(0, 4) || '✨';
  const soft = isHexColor(input.softColor) ? input.softColor : '#E5ECF8';
  const strong = isHexColor(input.strongColor) ? input.strongColor : '#335C8A';

  return {
    id: globalThis.crypto?.randomUUID?.()
      ? `custom-${globalThis.crypto.randomUUID()}`
      : `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    custom: true,
    legacyTechniqueId: '',
    name,
    shortName: name,
    symbol,
    color: { soft, strong },
    description: String(input.description || 'Patrón respiratorio personalizado.').trim(),
    phases: activePhases,
    target: useCycles
      ? { mode: 'cycles', value: Math.min(120, cycles) }
      : { mode: 'minutes', value: Math.min(120, Math.round(durationMinutes)) },
    ambientEnabled: Boolean(input.ambientEnabled)
  };
}

export function findExerciseById(id, customPatterns = []) {
  return [...BREATHING_DEFAULT_EXERCISES, ...customPatterns].find((item) => item.id === id) || null;
}

export function normalizeSettings(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    ...BREATHING_DEFAULT_SETTINGS,
    voiceGuidance: Boolean(source.voiceGuidance ?? BREATHING_DEFAULT_SETTINGS.voiceGuidance),
    voiceCountdown: Boolean(source.voiceCountdown ?? BREATHING_DEFAULT_SETTINGS.voiceCountdown),
    ambientPreset: ['forest-rain', 'rain-woods', 'none'].includes(source.ambientPreset)
      ? source.ambientPreset
      : BREATHING_DEFAULT_SETTINGS.ambientPreset,
    ambientVolume: clamp01(source.ambientVolume, BREATHING_DEFAULT_SETTINGS.ambientVolume),
    vibration: Boolean(source.vibration ?? BREATHING_DEFAULT_SETTINGS.vibration),
    instantStart: Boolean(source.instantStart ?? BREATHING_DEFAULT_SETTINGS.instantStart),
    hideCountdown: Boolean(source.hideCountdown ?? BREATHING_DEFAULT_SETTINGS.hideCountdown),
    hideTotalTimer: Boolean(source.hideTotalTimer ?? BREATHING_DEFAULT_SETTINGS.hideTotalTimer),
    ambientEnabledByDefault: Boolean(source.ambientEnabledByDefault ?? BREATHING_DEFAULT_SETTINGS.ambientEnabledByDefault)
  };
}

export function normalizeSessionRecord(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('No se pudo guardar la sesión de respiración.');
  }
  const durationSeconds = Math.max(1, Math.floor(Number(input.durationSeconds) || 0));
  const cyclesCompleted = Math.max(0, Math.floor(Number(input.cyclesCompleted) || 0));
  return {
    id: String(input.id || `breath-${Date.now()}`),
    type: String(input.type || 'default'),
    techniqueId: String(input.techniqueId || ''),
    name: String(input.name || 'Respiración').trim(),
    durationSeconds,
    cyclesCompleted,
    timestamp: Number.isFinite(Number(input.timestamp)) ? Number(input.timestamp) : Date.now(),
    apneaSeconds: Math.max(0, Math.floor(Number(input.apneaSeconds) || 0))
  };
}

export function normalizeProgressList(input) {
  if (!Array.isArray(input)) return [];
  const normalized = [];
  input.forEach((item) => {
    try {
      normalized.push(normalizeSessionRecord(item));
    } catch {
      // Ignora entradas inválidas
    }
  });
  return normalized.slice(0, 500);
}

export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Evita romper la UI en almacenamiento bloqueado.
  }
}

export function matchesBreathingSearch(text, query) {
  const normalizedText = normalizeText(text);
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  return terms.every((term) => normalizedText.includes(term));
}

function clamp01(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(1, Math.max(0, parsed));
}

function isHexColor(value) {
  return /^#[\da-fA-F]{6}$/.test(String(value || '').trim());
}
