import { loadDatabase, saveDatabase } from './localDatabase.js';
import { EXERCISE_BLOCKS, PARK_EQUIPMENT, PEDREGUER_PARK, SAFETY_PROTOCOLS } from '../features/calistenia/calisteniaData.js';

const DEFAULT = {
  parques: [],
  parqueActivo: PEDREGUER_PARK.id,
  challenge: { semana: 1, completados: [] },
  adaptations: {},
  sesiones: [],
  fotos: {}
};

export function readCalisteniaData(database = loadDatabase()) {
  const source = database?.calisteniaData;
  if (source !== undefined && source !== null && (typeof source !== 'object' || Array.isArray(source))) throw new Error('Los datos locales de Calistenia no son válidos.');
  const data = source ?? {};
  if (data.fotos != null && (typeof data.fotos !== 'object' || Array.isArray(data.fotos))) throw new Error('Las fotos de Calistenia no tienen un formato válido.');
  if (data.parques != null && !Array.isArray(data.parques)) throw new Error('Los parques de Calistenia no contienen una lista válida.');
  if (data.sesiones != null && !Array.isArray(data.sesiones)) throw new Error('Las sesiones de Calistenia no contienen una lista válida.');
  const parks = [...(data.parques ?? [])];
  if (!parks.some((park) => park.id === PEDREGUER_PARK.id)) {
    parks.push({ ...PEDREGUER_PARK, equipment: [...PEDREGUER_PARK.equipment] });
  }
  return {
    ...DEFAULT,
    ...data,
    parqueActivo: data.parqueActivo || (data.parques?.length ? '' : PEDREGUER_PARK.id),
    parques: parks,
    challenge: data.challenge && typeof data.challenge === 'object' ? { ...DEFAULT.challenge, ...data.challenge } : { ...DEFAULT.challenge, completados: [] },
    adaptations: data.adaptations && typeof data.adaptations === 'object' && !Array.isArray(data.adaptations) ? data.adaptations : {},
    sesiones: data.sesiones ?? [],
    fotos: data.fotos ?? {}
  };
}

export function saveCalisteniaPark({ id, name, equipment }) {
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  const normalizedName = String(name ?? '').trim();
  if (!normalizedName) throw new Error('Escribe el nombre del parque.');
  if (!Array.isArray(equipment)) throw new Error('Selecciona el material disponible.');
  const validIds = new Set(PARK_EQUIPMENT.map((item) => item.id));
  if (equipment.some((item) => !validIds.has(item))) throw new Error('El material seleccionado no es válido.');
  if (id && !state.parques.some((park) => park.id === id)) throw new Error('El parque seleccionado ya no existe.');
  const parque = { id: id || `park-${Date.now()}-${Math.floor(Math.random() * 1000)}`, name: normalizedName, equipment: [...new Set(equipment)] };
  const parks = id ? state.parques.map((item) => item.id === id ? { ...item, ...parque } : item) : [parque, ...state.parques];
  saveDatabase({ ...database, calisteniaData: { ...state, parques: parks, parqueActivo: parque.id } });
  return parque;
}

export function saveCalisteniaPhoto(exerciseId, dataUrl) {
  const validIds = new Set(EXERCISE_BLOCKS.flatMap((block) => block.ejercicios.map((exercise) => exercise.id)));
  if (!validIds.has(exerciseId) || typeof dataUrl !== 'string' || !/^data:image\/(?:jpeg|png|webp);base64,/.test(dataUrl) || dataUrl.length > 1_500_000) {
    throw new Error('La foto del ejercicio no es válida o es demasiado grande.');
  }
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  saveDatabase({ ...database, calisteniaData: { ...state, fotos: { ...state.fotos, [exerciseId]: dataUrl } } });
}

export function removeCalisteniaPhoto(exerciseId) {
  const validIds = new Set(EXERCISE_BLOCKS.flatMap((block) => block.ejercicios.map((exercise) => exercise.id)));
  if (!validIds.has(exerciseId)) throw new Error('El ejercicio de Calistenia no existe.');
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  const fotos = { ...state.fotos };
  if (!Object.hasOwn(fotos, exerciseId)) return;
  delete fotos[exerciseId];
  saveDatabase({ ...database, calisteniaData: { ...state, fotos } });
}

export function selectCalisteniaPark(id) {
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  if (id && !state.parques.some((park) => park.id === id)) throw new Error('El parque seleccionado ya no existe.');
  saveDatabase({ ...database, calisteniaData: { ...state, parqueActivo: id || '' } });
}

export function toggleCalisteniaChallengeDay(day) {
  if (!Number.isInteger(day) || day < 1 || day > 28) throw new Error('El día del desafío no es válido.');
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  const completados = new Set(Array.isArray(state.challenge.completados) ? state.challenge.completados : []);
  if (completados.has(day)) completados.delete(day);
  else completados.add(day);
  saveDatabase({ ...database, calisteniaData: { ...state, challenge: { semana: Math.min(4, Math.floor((day - 1) / 7) + 1), completados: [...completados].sort((a,b) => a-b) } } });
  return [...completados];
}

export function setCalisteniaAdaptation({ id, startDate }) {
  if (!SAFETY_PROTOCOLS.objetivos.some((item) => item.id === id) || !validDate(startDate)) throw new Error('Selecciona el objetivo y una fecha válidos.');
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  saveDatabase({ ...database, calisteniaData: { ...state, adaptations: { ...state.adaptations, [id]: { ...state.adaptations[id], startDate } } } });
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function saveCalisteniaAdaptationDay({ id, day, date, activity, note, completed = true }) {
  if (!SAFETY_PROTOCOLS.objetivos.some((item) => item.id === id) || !Number.isInteger(day) || day < 1 || day > 90) {
    throw new Error('El objetivo o el día de adaptación no es válido.');
  }
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  const current = state.adaptations[id] ?? {};
  if (current.days != null && (typeof current.days !== 'object' || Array.isArray(current.days))) throw new Error('Los días de adaptación no tienen un formato válido.');
  const days = { ...(current.days ?? {}) };
  if (completed) {
    const text = String(activity ?? '').trim();
    const comment = String(note ?? '').trim();
    if (!validDate(date) || !text || text.length > 200 || comment.length > 1000) throw new Error('Indica una fecha válida y la actividad realizada.');
    days[day] = { fecha: date, actividad: text, nota: comment };
  } else {
    if (!days[day]) throw new Error('El día seleccionado no está marcado.');
    delete days[day];
  }
  saveDatabase({ ...database, calisteniaData: { ...state, adaptations: { ...state.adaptations, [id]: { ...current, days } } } });
}

export function saveCalisteniaSession(input) {
  if (!input || !['rutina', 'ejercicio'].includes(input.tipo) || !String(input.nombre ?? '').trim() || !Array.isArray(input.ejercicios) || !input.ejercicios.length) {
    throw new Error('La sesión de Calistenia no es válida.');
  }
  const exercises = input.ejercicios.map((exercise) => {
    if (!String(exercise.nombre ?? '').trim() || !Array.isArray(exercise.series) || !exercise.series.length) throw new Error('El ejercicio de Calistenia no es válido.');
    return {
      id: exercise.id || '',
      nombre: exercise.nombre.trim(),
      series: exercise.series.map((set) => {
        if (!['reps', 'tiempo'].includes(set.modo) || !Number.isInteger(set.repeticiones) || set.repeticiones < 1 || !Number.isInteger(set.segundos) || set.segundos < 1 || typeof set.completada !== 'boolean') {
          throw new Error('La serie de Calistenia no es válida.');
        }
        return { modo: set.modo, repeticiones: set.repeticiones, segundos: set.segundos, completada: set.completada };
      })
    };
  });
  if (!exercises.some((exercise) => exercise.series.some((set) => set.completada))) throw new Error('Completa al menos una serie antes de guardar.');
  if (!Number.isFinite(input.duracionSeg) || input.duracionSeg < 0) throw new Error('La duración de la sesión no es válida.');
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const session = {
    id: `cal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    fecha: date,
    hora: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    tipo: input.tipo,
    nombre: input.nombre.trim(),
    rutinaId: input.rutinaId || '',
    duracionSeg: Math.floor(input.duracionSeg),
    ejercicios: exercises
  };
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  saveDatabase({ ...database, calisteniaData: { ...state, sesiones: [session, ...state.sesiones] } });
  return session;
}
