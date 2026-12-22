import { loadDatabase, saveDatabase } from './localDatabase.js';

const DEFAULT = {
  parques: [],
  parqueActivo: '',
  challenge: { semana: 1, completados: [] },
  adaptations: {}
};

export function readCalisteniaData(database = loadDatabase()) {
  const source = database?.calisteniaData;
  if (source === undefined || source === null) return { ...DEFAULT };
  if (!source || typeof source !== 'object' || Array.isArray(source)) throw new Error('Los datos locales de Calistenia no son válidos.');
  return {
    ...DEFAULT,
    ...source,
    parques: Array.isArray(source.parques) ? source.parques : [],
    challenge: source.challenge && typeof source.challenge === 'object' ? { ...DEFAULT.challenge, ...source.challenge } : { ...DEFAULT.challenge },
    adaptations: source.adaptations && typeof source.adaptations === 'object' ? source.adaptations : {}
  };
}

export function saveCalisteniaPark({ name, equipment }) {
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  const normalizedName = String(name ?? '').trim();
  if (!normalizedName) throw new Error('Escribe el nombre del parque.');
  if (!Array.isArray(equipment)) throw new Error('Selecciona el material disponible.');
  const parque = { id: `park-${Date.now()}`, name: normalizedName, equipment: [...new Set(equipment)] };
  saveDatabase({ ...database, calisteniaData: { ...state, parques: [parque, ...state.parques], parqueActivo: parque.id } });
  return parque;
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
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(startDate || '')) throw new Error('Selecciona el objetivo y una fecha válidos.');
  const database = loadDatabase() ?? {};
  const state = readCalisteniaData(database);
  saveDatabase({ ...database, calisteniaData: { ...state, adaptations: { ...state.adaptations, [id]: { startDate } } } });
}
