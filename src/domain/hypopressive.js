/** Reglas y normalización de catálogo, enlaces y resultados de Hipopresivos. */
import { HIPO_EJERCICIOS } from '../data/hypopressiveData.js';

export const HIPO_LINK_CATEGORIES = [
  'Técnica / Pautas',
  'Rutina Guiada',
  'Postura Concreta',
  'Teoría / Anatomía'
];

/** Lee el bloque heredado y normaliza sus colecciones sin descartar campos futuros. */
export function readHypopressiveData(database = {}) {
  const source = database.hipoData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local de Hipopresivos no tiene un formato válido.');
  }
  const list = (name) => {
    const value = source[name] ?? [];
    if (!Array.isArray(value)) throw new Error(`La lista local «${name}» no es válida.`);
    return value;
  };
  const object = (name) => {
    const value = source[name] ?? {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error(`El bloque local «${name}» no es válido.`);
    }
    return value;
  };
  const weeks = source.semanasHechas;
  return {
    ...source,
    evaluaciones: list('evaluaciones'),
    enlaces: list('enlaces'),
    fotos: object('fotos'),
    customEjercicios: list('customEjercicios'),
    semanasHechas: Array.isArray(weeks) ? { ...weeks } : object('semanasHechas'),
    quizScore: source.quizScore ?? null
  };
}

/** Combina el catálogo original con las posturas personales sin alterar los datos base. */
export function getHypopressiveExercises(database = {}) {
  const data = readHypopressiveData(database);
  return [...HIPO_EJERCICIOS, ...data.customEjercicios];
}

/** Valida una postura creada por la persona antes de guardarla en hipoData. */
export function normalizeCustomHypopressiveExercise(input) {
  if (!input || typeof input !== 'object') throw new Error('Faltan los datos de la postura.');
  const name = String(input.nombre ?? '').trim();
  const posture = String(input.postura ?? '').trim();
  const level = String(input.nivel ?? 'Avanzado');
  if (!name || name.length > 100 || !posture || posture.length > 3000) {
    throw new Error('Escribe un nombre (hasta 100 caracteres) y una explicación (hasta 3000).');
  }
  if (!['Iniciación', 'Avanzado', 'En pareja'].includes(level)) {
    throw new Error('Elige un nivel válido para la postura.');
  }
  return {
    id: `hipo-custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    orden: 1000,
    nivel: level,
    nombre: name,
    mitologia: 'Postura personal',
    img1: '',
    img2: '',
    postura,
    sensacion: String(input.sensacion ?? '').trim().slice(0, 1000),
    errores: String(input.errores ?? '').trim().slice(0, 1000),
    respiracion: 'Respira con comodidad. No fuerces apneas.'
  };
}

/** Normaliza una URL http/https y rechaza esquemas ejecutables o locales inseguros. */
export function normalizeHypopressiveUrl(value) {
  const raw = String(value ?? '').trim();
  if (!raw || raw.length > 2048) throw new Error('Escribe un enlace de hasta 2048 caracteres.');
  let url;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new Error('El enlace no tiene un formato válido.');
  }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Solo se admiten enlaces web http o https.');
  return url.href;
}

/** Extrae el identificador de YouTube solo de dominios reconocidos. */
export function extractHypopressiveYoutubeId(value) {
  let url;
  try { url = new URL(normalizeHypopressiveUrl(value)); } catch { return null; }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || null;
  if (host !== 'youtube.com' && host !== 'm.youtube.com' && host !== 'youtube-nocookie.com') return null;
  if (url.pathname === '/watch') return url.searchParams.get('v');
  const parts = url.pathname.split('/').filter(Boolean);
  return ['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] || null : null;
}

/** Puntúa las respuestas del test y devuelve el resultado para guardar y explicar. */
export function gradeHypopressiveQuiz(answers, questions) {
  if (!Array.isArray(answers) || answers.length !== questions.length
      || answers.some((answer, index) => answer == null || answer === ''
        || !Number.isInteger(Number(answer)) || Number(answer) < 0
        || Number(answer) >= questions[index].opciones.length)) {
    throw new Error('Contesta todas las preguntas antes de corregir el test.');
  }
  const results = questions.map((question, index) => ({
    correct: Number(answers[index]) === question.correcta,
    explanation: question.explicacion
  }));
  return { score: results.filter((item) => item.correct).length, results };
}
