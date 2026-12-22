/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra bjj, segun el nombre del modulo.
 */
import { findBjjCourse, getBjjExtraLessonKey, findBjjLesson } from '../domain/bjj.js';
import { toLocalISODate } from '../domain/date.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { prependActivitySession } from './sessionRepository.js';

const CLASS_TYPES = ['Gi', 'No-Gi', 'Open Mat / Sparring', 'Competición'];

/** Valida el bloque BJJ heredado y conserva sus campos adicionales. */
function readBjjData(database) {
  const source = database.bjjData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "bjjData" no es válido.');
  }
  const progress = source.progreso ?? {};
  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) {
    throw new Error('El progreso local de BJJ no tiene un formato válido.');
  }
  const zfight = source.zfight ?? [];
  const reels = source.reels ?? [];
  const diary = source.diario ?? [];
  const extraLessons = source.clasesExtra ?? [];
  if (![zfight, reels, diary, extraLessons].every(Array.isArray)) {
    throw new Error('Las listas locales de BJJ no tienen un formato válido.');
  }
  return { ...source, progreso: progress, zfight, reels, diario: diary, clasesExtra: extraLessons };
}

/** Comprueba los textos guardables para evitar datos vacíos o demasiado largos. */
function normalizeText(value, label, maximum, required = false) {
  const text = String(value ?? '').trim();
  if (required && !text) throw new Error(`${label} es obligatorio.`);
  if (text.length > maximum) throw new Error(`${label} no puede superar los ${maximum} caracteres.`);
  return text;
}

/** Normaliza una URL opcional y solo permite destinos HTTP o HTTPS. */
function normalizeWebUrl(value, label = 'El enlace') {
  const url = normalizeText(value, label, 1000);
  if (!url) return '';
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${label} no es una URL válida.`);
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`${label} debe comenzar por http:// o https://.`);
  }
  return parsed.href;
}

/** Actualiza campos editables de una lección sin reemplazar el resto de bjjData. */
export function saveBjjLessonProgress(key, changes) {
  const database = loadDatabase() ?? {};
  const bjjData = readBjjData(database);
  const isCatalogLesson = findBjjLesson(key);
  const isExtraLesson = typeof key === 'string'
    && bjjData.clasesExtra.some((lesson) => (
      lesson && typeof lesson.id === 'string' && getBjjExtraLessonKey(lesson.id) === key
    ));
  if (!isCatalogLesson && !isExtraLesson) throw new Error('La lección de BJJ seleccionada no existe.');
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
    throw new Error('Los datos de progreso de BJJ no son válidos.');
  }
  const patch = {};
  Object.entries(changes).forEach(([field, value]) => {
    if (field === 'done') {
      if (typeof value !== 'boolean') throw new Error('El estado de la lección debe ser verdadero o falso.');
      patch.done = value;
    } else if (field === 'notas') {
      patch.notas = normalizeText(value, 'Las notas', 2000);
    } else if (field === 'videoFile') {
      patch.videoFile = normalizeText(value, 'El nombre del archivo', 255);
    } else if (field === 'videoUrl') {
      patch.videoUrl = normalizeWebUrl(value, 'El enlace del vídeo');
    } else {
      throw new Error(`El campo de progreso "${field}" no está permitido.`);
    }
  });
  if (!Object.keys(patch).length) throw new Error('No hay cambios de progreso para guardar.');

  const current = bjjData.progreso[key] ?? {};
  if (!current || typeof current !== 'object' || Array.isArray(current)) {
    throw new Error('Los datos guardados de esta lección no son válidos.');
  }
  saveDatabase({
    ...database,
    bjjData: { ...bjjData, progreso: { ...bjjData.progreso, [key]: { ...current, ...patch } } }
  });
}

/** Guarda una lección propia en el curso seleccionado y la hace persistente. */
export function saveBjjExtraLesson(courseId, title) {
  if (!findBjjCourse(courseId)) throw new Error('El curso de BJJ seleccionado no existe.');
  const lesson = {
    id: createId('extra'),
    cursoId: courseId,
    titulo: normalizeText(title, 'El nombre de la lección', 140, true)
  };
  const database = loadDatabase() ?? {};
  const bjjData = readBjjData(database);
  saveDatabase({ ...database, bjjData: { ...bjjData, clasesExtra: [...bjjData.clasesExtra, lesson] } });
  return lesson;
}

/** Elimina una lección propia y su progreso específico sin tocar otros registros. */
export function deleteBjjExtraLesson(id) {
  const database = loadDatabase() ?? {};
  const bjjData = readBjjData(database);
  const lesson = bjjData.clasesExtra.find((record) => record?.id === id);
  if (!lesson) throw new Error('La lección propia de BJJ ya no existe.');
  const progress = { ...bjjData.progreso };
  delete progress[getBjjExtraLessonKey(lesson.id)];
  saveDatabase({
    ...database,
    bjjData: {
      ...bjjData,
      progreso: progress,
      clasesExtra: bjjData.clasesExtra.filter((record) => record.id !== id)
    }
  });
}

/** Guarda una técnica de academia en el historial local Zfight. */
export function saveBjjTechnique(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la técnica BJJ no son válidos.');
  }
  const title = normalizeText(input.titulo, 'El nombre de la técnica', 140, true);
  const position = normalizeText(input.posicion, 'La posición', 80, true);
  const date = normalizeDate(input.fecha);
  const video = normalizeWebUrl(input.video, 'El enlace del vídeo');
  const notes = normalizeText(input.notas, 'Las notas', 2000);
  const database = loadDatabase() ?? {};
  const bjjData = readBjjData(database);
  const technique = {
    id: createId('zf'),
    titulo: title,
    posicion: position,
    fecha: date,
    video,
    notas: notes
  };
  saveDatabase({ ...database, bjjData: { ...bjjData, zfight: [technique, ...bjjData.zfight] } });
  return technique;
}

/** Elimina una técnica Zfight por identificador sin modificar otros datos BJJ. */
export function deleteBjjTechnique(id) {
  deleteBjjRecord('zfight', id, 'La técnica de academia');
}

/** Guarda un enlace de Reel o clip en la biblioteca local de BJJ. */
export function saveBjjReel(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del Reel BJJ no son válidos.');
  }
  const reel = {
    id: createId('reel'),
    titulo: normalizeText(input.titulo, 'El título', 140, true),
    tag: normalizeText(input.tag, 'La etiqueta', 60) || 'General',
    url: normalizeWebUrl(input.url, 'El enlace del Reel'),
    notas: normalizeText(input.notas, 'Las notas', 1000)
  };
  const database = loadDatabase() ?? {};
  const bjjData = readBjjData(database);
  saveDatabase({ ...database, bjjData: { ...bjjData, reels: [reel, ...bjjData.reels] } });
  return reel;
}

/** Elimina un Reel por identificador y conserva el resto de la biblioteca BJJ. */
export function deleteBjjReel(id) {
  deleteBjjRecord('reels', id, 'El Reel');
}

/** Guarda asistencia BJJ en el diario local y en el historial general de actividad. */
export function saveBjjClass(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la clase BJJ no son válidos.');
  }
  const date = normalizeDate(input.fecha);
  const type = String(input.tipo ?? '');
  if (!CLASS_TYPES.includes(type)) throw new Error('La modalidad de clase BJJ no es válida.');
  const minutes = Number(input.minutos);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 480) {
    throw new Error('La duración de la clase debe estar entre 1 y 480 minutos.');
  }
  const position = normalizeText(input.posicion, 'La posición', 160);
  const reference = normalizeText(input.vinculo, 'La referencia', 500);
  const notes = normalizeText(input.notas, 'Las notas', 2000);
  const database = loadDatabase() ?? {};
  const bjjData = readBjjData(database);
  const now = new Date();
  const id = createId('bd');
  const entry = {
    id,
    fecha: date,
    hora: formatTime(now),
    tipo: type,
    minutos: minutes,
    posicion: position,
    vinculo: reference,
    notas: notes
  };
  const session = {
    id,
    fecha: date,
    hora: entry.hora,
    disciplina: 'BJJ',
    subtipo: `Clase · ${type}`,
    nombre: `Clase BJJ (${type})${position ? ` · ${position}` : ''}`,
    minutos: minutes,
    segundos: minutes * 60,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: [reference ? `Referencia: ${reference}` : '', notes].filter(Boolean).join('\n')
  };
  saveDatabase({
    ...database,
    bjjData: { ...bjjData, diario: [entry, ...bjjData.diario] },
    sesiones: prependActivitySession(database, session)
  });
  return entry;
}

/** Elimina una clase del diario sin retirar su registro del historial compartido. */
export function deleteBjjClass(id) {
  deleteBjjRecord('diario', id, 'La clase del diario');
}

/** Registra un repaso breve de curso, técnica o Reel en Agenda e Informe. */
export function logBjjPractice(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la práctica BJJ no son válidos.');
  }
  const name = normalizeText(input.nombre, 'El nombre de la práctica', 160, true);
  const source = normalizeText(input.fuente, 'La referencia de la práctica', 100, true);
  const database = loadDatabase() ?? {};
  const now = new Date();
  const session = {
    id: createId('bjj'),
    fecha: toLocalISODate(now),
    hora: formatTime(now),
    disciplina: 'BJJ',
    subtipo: source,
    nombre: `BJJ · ${name}`,
    minutos: 15,
    segundos: 900,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: `Repaso técnico · ${source}`
  };
  saveDatabase({ ...database, sesiones: prependActivitySession(database, session) });
  return session;
}

/** Valida una fecha ISO y usa hoy cuando el formulario no proporciona una. */
function normalizeDate(value) {
  const date = value || toLocalISODate(new Date());
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('La fecha BJJ debe tener formato AAAA-MM-DD.');
  }
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime()) || toLocalISODate(parsed) !== date) {
    throw new Error('La fecha BJJ no existe.');
  }
  return date;
}

/** Elimina un elemento de una lista de bjjData tras comprobar que sigue existiendo. */
function deleteBjjRecord(listName, id, label) {
  const database = loadDatabase() ?? {};
  const bjjData = readBjjData(database);
  if (!bjjData[listName].some((record) => record?.id === id)) {
    throw new Error(`${label} ya no existe.`);
  }
  saveDatabase({
    ...database,
    bjjData: { ...bjjData, [listName]: bjjData[listName].filter((record) => record.id !== id) }
  });
}

/** Genera identificadores locales diferenciados por tipo de dato. */
function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

/** Formatea la hora local en un formato breve de 24 horas. */
function formatTime(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
