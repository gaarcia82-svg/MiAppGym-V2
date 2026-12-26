/**
 * Persistencia encapsulada del módulo Estiramientos:
 * guarda favoritos, historial, tiempos personalizados y fotos en localStorage (`MiAppGym_Estiramientos`)
 * y sincroniza limpiamente con la base local principal (`estiramientosData`).
 */
import { toLocalISODate } from '../../domain/date.js';
import { loadDatabase, saveDatabase } from '../../services/localDatabase.js';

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

export function loadEstiramientosState() {
  let fromLocal = DEFAULT_STATE;
  try {
    const raw = globalThis.localStorage?.getItem(ESTIRAMIENTOS_STORAGE_KEY);
    if (raw) fromLocal = sanitizeState(JSON.parse(raw));
  } catch {
    fromLocal = { ...DEFAULT_STATE };
  }

  try {
    const db = loadDatabase();
    if (db?.estiramientosData && typeof db.estiramientosData === 'object') {
      const fromDb = sanitizeState(db.estiramientosData);
      return {
        favoritos: fromDb.favoritos.length ? fromDb.favoritos : fromLocal.favoritos,
        tiemposPersonalizados: { ...fromLocal.tiemposPersonalizados, ...fromDb.tiemposPersonalizados },
        fotos: { ...fromLocal.fotos, ...fromDb.fotos },
        historial: fromDb.historial.length ? fromDb.historial : fromLocal.historial
      };
    }
  } catch {
    // Mantiene almacenamiento local dedicado.
  }

  return fromLocal;
}

export function saveEstiramientosState(nextState, { appendGeneralSession = null } = {}) {
  const clean = sanitizeState(nextState);
  try {
    globalThis.localStorage?.setItem(ESTIRAMIENTOS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignora si no hay cuota local o navegación privada.
  }

  try {
    const db = loadDatabase() ?? {};
    const nextDb = {
      ...db,
      estiramientosData: clean
    };
    if (appendGeneralSession) {
      const existing = Array.isArray(db.sesiones) ? db.sesiones : [];
      nextDb.sesiones = [appendGeneralSession, ...existing];
    }
    saveDatabase(nextDb);
  } catch {
    // Mantiene respaldo en MiAppGym_Estiramientos.
  }
  return clean;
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

export function resolveEstiramientoImage(exercise, storedFotos = {}) {
  if (!exercise) return '';
  const custom = String(storedFotos?.[exercise.id] || '').trim();
  if (custom) return custom;
  return String(exercise.imagen || '').trim();
}

/** Comprime una imagen local para guardarla en el dispositivo sin llenar el almacenamiento. */
export function compressEstiramientoPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      reject(new Error('Selecciona un archivo de imagen válido.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.naturalWidth || img.width || 1, img.naturalHeight || img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
        canvas.height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
