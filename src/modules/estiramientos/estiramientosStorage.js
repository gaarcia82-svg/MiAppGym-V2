/**
 * Persistencia encapsulada del módulo Estiramientos:
 * guarda favoritos, historial y tiempos personalizados en `MiAppGym_Estiramientos` + `estiramientosData`,
 * y delega las fotos comprimidas (WebP ≤ 80 KB) a la capa compartida `appMediaAndSync.js`
 * para no duplicarlas en localStorage ni perderlas al sincronizar con Firebase RTDB.
 */
import { toLocalISODate } from '../../domain/date.js';
import { loadDatabase, saveDatabase } from '../../services/localDatabase.js';
import {
  comprimirFotoApp,
  guardarFotoApp,
  quitarFotoApp,
  resolverFotoApp
} from '../../services/appMediaAndSync.js';

export const ESTIRAMIENTOS_STORAGE_KEY = 'MiAppGym_Estiramientos';

const DEFAULT_STATE = {
  favoritos: [],
  tiemposPersonalizados: {},
  fotos: {},
  historial: []
};

function sanitizeState(raw = {}) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const favoritos = Array.isArray(src.favoritos)
    ? [...new Set(src.favoritos.map(String).filter(Boolean))]
    : [];
  const tiemposPersonalizados = {};
  if (src.tiemposPersonalizados && typeof src.tiemposPersonalizados === 'object' && !Array.isArray(src.tiemposPersonalizados)) {
    Object.entries(src.tiemposPersonalizados).forEach(([id, sec]) => {
      const n = Math.round(Number(sec));
      if (Number.isFinite(n) && n >= 5 && n <= 600) tiemposPersonalizados[id] = n;
    });
  }
  const fotos = {};
  if (src.fotos && typeof src.fotos === 'object' && !Array.isArray(src.fotos)) {
    Object.entries(src.fotos).forEach(([id, val]) => {
      const s = String(val || '').trim();
      if (s) fotos[id] = s;
    });
  }
  const historial = Array.isArray(src.historial) ? src.historial.slice(0, 200) : [];
  return { favoritos, tiemposPersonalizados, fotos, historial };
}

function stripInlinePhotos(state) {
  const lightFotos = {};
  Object.entries(state.fotos || {}).forEach(([id, val]) => {
    const s = String(val || '').trim();
    if (s && !s.startsWith('data:image/')) lightFotos[id] = s;
  });
  return {
    favoritos: state.favoritos,
    tiemposPersonalizados: state.tiemposPersonalizados,
    fotos: lightFotos,
    historial: state.historial
  };
}

function collectResolvedPhotos(db, legacyFotos = {}) {
  const merged = {};
  const sharedMap = db?.appMediaFotos?.estiramientos;
  const candidateIds = new Set([
    ...Object.keys(legacyFotos || {}),
    ...(sharedMap && typeof sharedMap === 'object' ? Object.keys(sharedMap) : [])
  ]);
  candidateIds.forEach((id) => {
    const resolved = resolverFotoApp({
      database: db,
      modulo: 'estiramientos',
      id,
      slot: 'default',
      fotoLegada: legacyFotos?.[id] || ''
    });
    if (resolved) merged[id] = resolved;
  });
  return merged;
}

export function loadEstiramientosState(storage = globalThis.localStorage) {
  let fromLocal = DEFAULT_STATE;
  try {
    const raw = storage?.getItem(ESTIRAMIENTOS_STORAGE_KEY);
    if (raw) fromLocal = sanitizeState(JSON.parse(raw));
  } catch {
    fromLocal = { ...DEFAULT_STATE };
  }

  let db = null;
  try {
    db = loadDatabase(storage);
  } catch {
    db = null;
  }

  if (db && typeof db === 'object') {
    const fromDb = db.estiramientosData && typeof db.estiramientosData === 'object'
      ? sanitizeState(db.estiramientosData)
      : DEFAULT_STATE;
    const legacyFotos = { ...fromLocal.fotos, ...fromDb.fotos };
    return {
      favoritos: fromDb.favoritos.length ? fromDb.favoritos : fromLocal.favoritos,
      tiemposPersonalizados: { ...fromLocal.tiemposPersonalizados, ...fromDb.tiemposPersonalizados },
      fotos: collectResolvedPhotos(db, legacyFotos),
      historial: fromDb.historial.length ? fromDb.historial : fromLocal.historial
    };
  }

  return fromLocal;
}

export function saveEstiramientosState(nextState, { appendGeneralSession = null, storage = globalThis.localStorage } = {}) {
  const clean = sanitizeState(nextState);
  // Nunca duplicamos fotos base64 pesadas dentro del espejo ligero ni de estiramientosData:
  // las fotos se persisten una sola vez en appMediaFotos.estiramientos.
  const light = stripInlinePhotos(clean);
  try {
    storage?.setItem(ESTIRAMIENTOS_STORAGE_KEY, JSON.stringify(light));
  } catch {
    // El almacén principal (MiAppGym_Pro_v5) es la fuente de verdad sincronizada.
  }

  const db = loadDatabase(storage) ?? {};
  const nextDb = {
    ...db,
    estiramientosData: light
  };
  if (appendGeneralSession) {
    const existing = Array.isArray(db.sesiones) ? db.sesiones : [];
    nextDb.sesiones = [appendGeneralSession, ...existing];
  }
  saveDatabase(nextDb, storage);
  return {
    ...light,
    fotos: collectResolvedPhotos(nextDb, clean.fotos)
  };
}

/** Guarda o elimina una foto de estiramiento en la capa compartida appMediaFotos (sincronizada con RTDB). */
export function saveEstiramientoPhoto(exerciseId, dataUrl, storage = globalThis.localStorage) {
  const id = String(exerciseId || '').trim();
  if (!id) throw new Error('Identificador de estiramiento no válido.');
  if (dataUrl) {
    guardarFotoApp('estiramientos', id, 'default', dataUrl, storage);
  } else {
    quitarFotoApp('estiramientos', id, 'default', storage);
  }

  // Limpia cualquier copia duplicada antigua en MiAppGym_Estiramientos para ahorrar cuota localStorage.
  try {
    const raw = storage?.getItem(ESTIRAMIENTOS_STORAGE_KEY);
    if (raw) {
      const parsed = sanitizeState(JSON.parse(raw));
      if (parsed.fotos[id]) {
        delete parsed.fotos[id];
        storage.setItem(ESTIRAMIENTOS_STORAGE_KEY, JSON.stringify(stripInlinePhotos(parsed)));
      }
    }
  } catch {
    // Limpieza secundaria opcional.
  }

  return loadEstiramientosState(storage);
}

export function createEstiramientoGeneralSession({ titulo, duracionSeg, totalEjercicios }, now = new Date()) {
  const sec = Math.max(1, Math.round(Number(duracionSeg) || 1));
  const fecha = toLocalISODate(now);
  const hora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return {
    id: `est-ses-${now.getTime()}`,
    fecha,
    hora,
    disciplina: 'Estiramientos',
    subtipo: titulo || 'Sesión de estiramientos',
    nombre: `Estiramientos · ${titulo || 'Sesión'}`,
    minutos: Math.max(1, Math.round(sec / 60)),
    segundos: sec,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: `${totalEjercicios || 1} ${(totalEjercicios || 1) === 1 ? 'ejercicio' : 'ejercicios'}`
  };
}

export function resolveEstiramientoImage(exercise, storedFotos = {}, database = null) {
  if (!exercise) return '';
  const db = database ?? (() => {
    try { return loadDatabase(); } catch { return null; }
  })();
  return resolverFotoApp({
    database: db,
    modulo: 'estiramientos',
    id: exercise.id,
    slot: 'default',
    fotoFija: String(exercise.imagen || '').trim(),
    fotoLegada: String(storedFotos?.[exercise.id] || '').trim()
  });
}

/** Comprime una imagen local a WebP ligero (≤ 80 KB) usando el servicio compartido de la app. */
export async function compressEstiramientoPhoto(file) {
  const { dataUrl } = await comprimirFotoApp(file, {
    maxAncho: 600,
    calidad: 0.72,
    maxKB: 80
  });
  return dataUrl;
}
