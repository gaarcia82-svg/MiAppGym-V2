/** Persistencia local encapsulada del plan, posturas, fotos, evaluaciones y sesiones. */
import { normalizeCustomHypopressiveExercise, normalizeHypopressiveUrl, readHypopressiveData } from '../domain/hypopressive.js';
import { toLocalISODate } from '../domain/date.js';
import { prependActivitySession } from './sessionRepository.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';

/** Aplica un cambio inmutable al subdocumento Hipopresivos conservando otros datos de la app. */
function updateHypopressiveData(update) {
  const database = loadDatabase() ?? {};
  const current = readHypopressiveData(database);
  const next = update(current);
  saveDatabase({ ...database, hipoData: next });
  return next;
}

/** Registra si una semana del plan se ha completado sin imponer una frecuencia. */
export function saveHypopressiveWeek(week, completed) {
  if (!Number.isInteger(week) || week < 1 || week > 8 || typeof completed !== 'boolean') {
    throw new Error('Selecciona una semana válida del plan.');
  }
  return updateHypopressiveData((data) => ({
    ...data,
    semanasHechas: { ...data.semanasHechas, [week]: completed }
  }));
}

/** Añade una postura personal al catálogo local, separada del catálogo de serie. */
export function saveCustomHypopressiveExercise(input) {
  const exercise = normalizeCustomHypopressiveExercise(input);
  updateHypopressiveData((data) => ({ ...data, customEjercicios: [...data.customEjercicios, exercise] }));
  return exercise;
}

/** Elimina una postura personal y sus fotos, pero nunca una postura incluida de serie. */
export function deleteCustomHypopressiveExercise(id) {
  if (!String(id).startsWith('hipo-custom-')) throw new Error('Solo se pueden eliminar posturas personales.');
  return updateHypopressiveData((data) => {
    const customEjercicios = data.customEjercicios.filter((item) => item.id !== id);
    const fotos = { ...data.fotos };
    delete fotos[id];
    return { ...data, customEjercicios, fotos };
  });
}

/** Guarda una foto cargada o un enlace de imagen para una de las dos vistas de postura. */
export function saveHypopressivePhoto(exerciseId, slot, source) {
  if (!String(exerciseId).startsWith('hipo-') || ![1, 2].includes(Number(slot))) {
    throw new Error('La postura o el número de foto no son válidos.');
  }
  const value = String(source ?? '').trim();
  if (value.length > 4_000_000) throw new Error('La imagen es demasiado grande; usa una imagen de menos de 3 MB.');
  if (value && !/^(https?:\/\/|data:image\/(?:jpeg|png|webp|gif);base64,|\.\.?\/)/i.test(value)) {
    throw new Error('La foto debe ser una imagen web, una imagen cargada o una ruta relativa.');
  }
  return updateHypopressiveData((data) => ({
    ...data,
    fotos: {
      ...data.fotos,
      [exerciseId]: { ...(data.fotos[exerciseId] ?? {}), [`img${slot}`]: value }
    }
  }));
}

/** Guarda un enlace web en la videoteca personal después de validar su dirección. */
export function saveHypopressiveLink(input) {
  const titulo = String(input?.titulo ?? '').trim();
  const categoria = String(input?.categoria ?? 'Rutina Guiada');
  const nota = String(input?.nota ?? '').trim();
  if (!titulo || titulo.length > 160) throw new Error('Escribe un título de hasta 160 caracteres.');
  if (nota.length > 1000) throw new Error('La nota no puede superar 1000 caracteres.');
  if (!['Técnica / Pautas', 'Rutina Guiada', 'Postura Concreta', 'Teoría / Anatomía'].includes(categoria)) {
    throw new Error('Selecciona una categoría válida.');
  }
  const entry = {
    id: `hipo-link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    titulo,
    url: normalizeHypopressiveUrl(input.url),
    categoria,
    nota,
    fecha: toLocalISODate(new Date())
  };
  updateHypopressiveData((data) => ({ ...data, enlaces: [entry, ...data.enlaces] }));
  return entry;
}

/** Borra una entrada de la videoteca personal por su identificador. */
export function deleteHypopressiveLink(id) {
  return updateHypopressiveData((data) => ({ ...data, enlaces: data.enlaces.filter((item) => item.id !== id) }));
}

/** Guarda la nota más reciente del cuestionario sin alterar intentos anteriores. */
export function saveHypopressiveQuizScore(score, total) {
  if (!Number.isInteger(score) || !Number.isInteger(total) || score < 0 || score > total || total < 1) {
    throw new Error('El resultado del test no es válido.');
  }
  return updateHypopressiveData((data) => ({ ...data, quizScore: { score, total, fecha: toLocalISODate(new Date()) } }));
}

/** Almacena una autoevaluación opcional con los datos que haya introducido la persona. */
export function saveHypopressiveAssessment(input) {
  const entry = {
    id: `hipo-assessment-${Date.now()}`,
    fecha: toLocalISODate(new Date()),
    faja: Number(input?.faja),
    suelo: Number(input?.suelo),
    diafragmaIzq: Number(input?.diafragmaIzq),
    diafragmaDer: Number(input?.diafragmaDer),
    cinturaReposo: Number(input?.cinturaReposo) || null,
    cinturaHipopresiva: Number(input?.cinturaHipopresiva) || null,
    cadera: Number(input?.cadera) || null,
    altura: Number(input?.altura) || null
  };
  if (![entry.faja, entry.suelo, entry.diafragmaIzq, entry.diafragmaDer].every((value) => Number.isInteger(value) && value >= 0 && value <= 3)) {
    throw new Error('Completa las cuatro valoraciones de 0 a 3.');
  }
  return updateHypopressiveData((data) => ({ ...data, evaluaciones: [entry, ...data.evaluaciones] }));
}

/** Registra una práctica en el historial compartido que usan Inicio, Agenda e Informe. */
export function saveHypopressiveSession(input) {
  const seconds = Number(input?.seconds);
  const exercises = Array.isArray(input?.exercises) ? input.exercises.map(String).filter(Boolean) : [];
  if (!Number.isFinite(seconds) || seconds < 1 || seconds > 86_400 || !exercises.length) {
    throw new Error('Completa una práctica antes de guardarla.');
  }
  const database = loadDatabase() ?? {};
  const now = new Date();
  const session = {
    id: `hipo-session-${Date.now()}`,
    fecha: toLocalISODate(now),
    hora: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    disciplina: 'Hipopresivos',
    subtipo: 'Práctica guiada',
    nombre: `Hipopresivos: ${exercises.slice(0, 3).join(', ')}${exercises.length > 3 ? '…' : ''}`,
    minutos: Math.max(1, Math.round(seconds / 60)),
    segundos: Math.round(seconds),
    volumen: 0,
    musculos: { 'Core / Abdominales': exercises.length },
    valoracion: '',
    notas: `Posturas: ${exercises.join(' → ')}`
  };
  saveDatabase({ ...database, sesiones: prependActivitySession(database, session) });
  return session;
}
