/**
 * Consulta y descarga recursos de la biblioteca publica de ejercicios.
 */
import { OPEN_EXERCISE_MUSCLES } from '../data/openExerciseMuscles.js';
import { normalizeText } from '../domain/text.js';

const EXERCISE_GIFS_URL = 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@main/api/es';
const FREE_EXERCISE_API_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const FREE_EXERCISE_IMAGE_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const MAX_OPEN_EXERCISE_IMAGE_BYTES = 350000;
const DEFAULT_FETCH_TIMEOUT_MS = 12000;
let cachedFreeExerciseCatalog = null;

const FALLBACK_MUSCLE_ALIASES = {
  abs: ['abdominal', 'abs'],
  biceps: ['biceps'],
  calves: ['calves', 'gemelos'],
  'cardiovascular system': ['cardio', 'cardiovascular'],
  delts: ['shoulder', 'deltoid', 'hombro'],
  forearms: ['forearm', 'antebrazo'],
  glutes: ['glute'],
  hamstrings: ['hamstring'],
  lats: ['latissimus', 'lats', 'dorsal'],
  pectorals: ['pectoral', 'chest', 'pecho'],
  quads: ['quadricep', 'quad'],
  traps: ['trapezius', 'trap'],
  triceps: ['triceps']
};

/** Agrupa los músculos del repositorio en las categorías compatibles con la app. */
function mapMuscleGroup(value) {
  const muscle = normalizeText(value);
  if (/pector|pecho|delt|hombro|tricep/.test(muscle)) return 'Empuje';
  if (/lat|dorsal|trap|bicep|espalda|antebrazo/.test(muscle)) return 'Tracción';
  if (/quad|cuadricep/.test(muscle)) return 'Pierna Anterior';
  if (/glut|hamstring|isquio|calv|gemelo/.test(muscle)) return 'Cadena Posterior';
  if (/ab|core|cuello/.test(muscle)) return 'Core / Facial / Cuello';
  return 'General';
}

/** Acepta únicamente enlaces HTTPS válidos para mostrar imágenes del proveedor. */
function normalizeImageUrl(source, baseUrl = '') {
  if (typeof source !== 'string' || !source.trim()) return '';
  try {
    const url = new URL(source.trim(), baseUrl || undefined);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

/** Convierte indicaciones remotas a texto plano limitado para el catálogo local. */
function normalizeInstructions(instructions) {
  const text = Array.isArray(instructions)
    ? instructions.filter((step) => typeof step === 'string').join(' ')
    : typeof instructions === 'string' ? instructions : '';
  return text.replace(/\s+/g, ' ').trim().slice(0, 2000);
}

/** Normaliza un resultado y descarta entradas que no tengan nombre e imagen válidos. */
function normalizePublicExercise(item, provider, imageBaseUrl = '') {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const name = typeof item.name === 'string'
    ? item.name.trim()
    : typeof item.nombre === 'string' ? item.nombre.trim() : '';
  const image = provider === 'ExerciseGymGifsDB'
    ? normalizeImageUrl(item.gifUrl)
    : normalizeImageUrl(item.images?.[0], imageBaseUrl);
  if (!name || !image) return null;

  const rawId = item.id ?? item.exerciseId;
  const sourceId = typeof rawId === 'string' || typeof rawId === 'number'
    ? String(rawId).trim()
    : `${name}|${image}`;
  if (!sourceId) return null;

  const muscle = provider === 'ExerciseGymGifsDB'
    ? item.target || item.bodyPart || ''
    : [...(Array.isArray(item.primaryMuscles) ? item.primaryMuscles : []), item.bodyPart || ''].join(' ');

  return {
    id: `${provider}:${sourceId}`,
    nombre: name,
    musculo: mapMuscleGroup(muscle),
    image,
    notes: normalizeInstructions(item.instructions),
    provider
  };
}

/** Valida la forma del JSON remoto antes de convertir sus elementos. */
function readExerciseArray(payload) {
  const exercises = Array.isArray(payload) ? payload : payload?.exercises;
  if (!Array.isArray(exercises)) {
    throw new Error('El repositorio respondió con un catálogo de formato no válido.');
  }
  return exercises;
}

async function fetchWithTimeout(fetchImpl, url, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS) {
  if (typeof AbortController !== 'function') {
    return fetchImpl(url);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { signal: controller.signal });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Tiempo de espera agotado al conectar con el repositorio.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** Descarga un JSON remoto y notifica errores HTTP con el nombre de su origen. */
async function fetchJson(fetchImpl, url, provider) {
  const response = await fetchWithTimeout(fetchImpl, url);
  if (!response.ok) {
    throw new Error(`${provider} respondió con el estado ${response.status}.`);
  }
  return response.json();
}

/** Descarga una imagen pequeña como Data URL para conservarla en el catálogo local. */
export async function downloadOpenExerciseImage(imageUrl, fetchImpl = globalThis.fetch) {
  const url = normalizeImageUrl(imageUrl);
  if (!url) throw new Error('La dirección de la imagen externa no es válida.');
  if (typeof fetchImpl !== 'function') {
    throw new Error('Este navegador no permite descargar la imagen externa.');
  }

  const response = await fetchWithTimeout(fetchImpl, url);
  if (!response.ok) {
    throw new Error(`El servidor de imágenes respondió con el estado ${response.status}.`);
  }
  const image = await response.blob();
  if (!/^image\/(?:gif|png|jpeg|webp)$/i.test(image.type)) {
    throw new Error('El repositorio no devolvió una imagen GIF, PNG, JPEG o WebP.');
  }
  if (image.size > MAX_OPEN_EXERCISE_IMAGE_BYTES) {
    throw new Error('La imagen supera el límite local de 350 KB.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen descargada.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string' || !reader.result.startsWith('data:image/')) {
        reject(new Error('La imagen descargada no produjo un archivo local válido.'));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(image);
  });
}

/** Busca por músculo y usa el catálogo alternativo si falla el repositorio de GIFs. */
export async function searchOpenExerciseLibrary(muscleId, fetchImpl = globalThis.fetch) {
  if (!OPEN_EXERCISE_MUSCLES.some((muscle) => muscle.id === muscleId)) {
    throw new Error('Selecciona un grupo muscular válido para buscar.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Este navegador no permite consultar la biblioteca abierta.');
  }

  const url = muscleId === 'ALL'
    ? `${EXERCISE_GIFS_URL}/exercises.json`
    : `${EXERCISE_GIFS_URL}/muscles/${encodeURIComponent(muscleId)}.json`;

  try {
    const payload = await fetchJson(fetchImpl, url, 'ExerciseGymGifsDB');
    const entries = readExerciseArray(payload);
    const normalized = entries.map((item) => normalizePublicExercise(item, 'ExerciseGymGifsDB'));
    return {
      exercises: normalized.filter(Boolean),
      skipped: normalized.filter((item) => !item).length,
      provider: 'ExerciseGymGifsDB'
    };
  } catch (primaryError) {
    try {
      const useCache = fetchImpl === globalThis.fetch;
      const payload = (useCache && cachedFreeExerciseCatalog)
        ? cachedFreeExerciseCatalog
        : await fetchJson(fetchImpl, FREE_EXERCISE_API_URL, 'Free Exercise DB');
      const entries = readExerciseArray(payload);
      if (useCache) cachedFreeExerciseCatalog = entries;
      const aliases = FALLBACK_MUSCLE_ALIASES[muscleId] ?? [];
      const filtered = muscleId === 'ALL'
        ? entries
        : entries.filter((item) => {
            const muscles = [
              ...(Array.isArray(item?.primaryMuscles) ? item.primaryMuscles : []),
              item?.bodyPart || ''
            ].map((value) => normalizeText(value));
            return muscles.some((value) => aliases.some((alias) => value.includes(alias)));
          });
      const normalized = filtered.map((item) => (
        normalizePublicExercise(item, 'Free Exercise DB', FREE_EXERCISE_IMAGE_URL)
      ));
      return {
        exercises: normalized.filter(Boolean),
        skipped: normalized.filter((item) => !item).length,
        provider: 'Free Exercise DB'
      };
    } catch (fallbackError) {
      const primaryMessage = primaryError instanceof Error ? primaryError.message : String(primaryError);
      const fallbackMessage = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
      throw new Error(
        `No se pudo consultar la biblioteca. ExerciseGymGifsDB: ${primaryMessage} Alternativa: ${fallbackMessage}`
      );
    }
  }
}
