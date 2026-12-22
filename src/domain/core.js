/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra core, seg?n el nombre del modulo.
 */
import { CORE_BASE_EXERCISES } from '../data/coreExercises.js';
import { matchesSearch } from './text.js';

/** Contenido educativo de las capas musculares usado por la primera fase de Core. */
export const CORE_LAYERS = [
  {
    id: 'transverso',
    title: 'Transverso del abdomen',
    summary: 'Capa profunda que participa en el control del tronco.',
    practice: 'Activa el abdomen con suavidad y sigue respirando con normalidad.'
  },
  {
    id: 'oblicuos',
    title: 'Oblicuos',
    summary: 'Grupos musculares que ayudan a controlar giros e inclinaciones del tronco.',
    practice: 'Prioriza movimientos controlados y evita tirar del cuello.'
  },
  {
    id: 'recto',
    title: 'Recto abdominal',
    summary: 'Músculo anterior del tronco que participa en la flexión del tronco y la pelvis.',
    practice: 'Usa un recorrido cómodo y mantén el movimiento controlado.'
  },
  {
    id: 'equilibrio',
    title: 'Psoas, zona lumbar y glúteos',
    summary: 'Trabajan con el tronco para coordinar el movimiento de la pelvis y la cadera.',
    practice: 'Elige una variante que puedas realizar sin dolor y con control.'
  }
];

/** Presenta principios introductorios sin sustituir el consejo profesional. */
export const CORE_THEORY = [
  {
    title: 'Estabilidad y movimiento',
    summary: 'El core participa tanto en estabilizar el tronco como en producir movimiento.',
    detail: 'Combina ejercicios de control con movimientos cómodos y progresivos.'
  },
  {
    title: 'Control de la respiración',
    summary: 'La respiración debe acompañar el ejercicio, no convertirse en una competición.',
    detail: 'Evita aguantar el aire de forma forzada. Detén el ejercicio si aparece dolor, mareo o malestar.'
  },
  {
    title: 'Calidad antes que duración',
    summary: 'Mantén una técnica que puedas controlar durante toda la serie.',
    detail: 'Si pierdes el control del movimiento, reduce el recorrido o descansa antes de continuar.'
  },
  {
    title: 'Progresión gradual',
    summary: 'Aumenta la dificultad poco a poco según tu experiencia y comodidad.',
    detail: 'Elige una variante adecuada a tu nivel. Esta guía es educativa y no es una valoración médica.'
  }
];

/** Preguntas básicas para repasar los principios de la sección Core. */
export const CORE_QUIZ = [
  {
    question: '¿Qué enfoque describe mejor el trabajo del core?',
    options: [
      'Hacer el mayor número de repeticiones posible, sin importar la técnica',
      'Controlar el tronco y coordinarlo con brazos y piernas',
      'Entrenar únicamente la zona visible del abdomen'
    ],
    answer: 1,
    explanation: 'El core participa en el control y el movimiento del tronco.'
  },
  {
    question: '¿Qué conviene hacer si pierdes el control de la postura?',
    options: [
      'Reducir el recorrido o descansar',
      'Acelerar para terminar la serie',
      'Aguantar la respiración hasta completar la serie'
    ],
    answer: 0,
    explanation: 'Ajustar la variante ayuda a mantener un movimiento controlado.'
  },
  {
    question: '¿Cómo debería acompañar la respiración al ejercicio?',
    options: [
      'Con respiración cómoda, sin forzar una apnea',
      'Deteniéndola durante toda la serie',
      'Sin prestar atención a ningún síntoma'
    ],
    answer: 0,
    explanation: 'Respira con normalidad y detente si aparece malestar.'
  },
  {
    question: '¿Cómo conviene aumentar la dificultad?',
    options: [
      'De forma gradual y según el control de cada persona',
      'Aumentándola al máximo en cada sesión',
      'Usando siempre la variante más avanzada'
    ],
    answer: 0,
    explanation: 'La progresión debe ser gradual y compatible con una ejecución cómoda.'
  },
  {
    question: '¿Qué hacer si un ejercicio provoca dolor o mareo?',
    options: [
      'Parar y no continuar con esa variante',
      'Ignorarlo y terminar la rutina',
      'Aumentar el tiempo de trabajo'
    ],
    answer: 0,
    explanation: 'Para si aparece dolor o malestar y busca orientación adecuada si lo necesitas.'
  }
];

const ASSESSMENT_CONTROLS = ['bajo', 'medio', 'alto'];
const ASSESSMENT_BIRDDOG = ['inestable', 'firme'];
const CORE_MODES = ['bilateral', 'unilateral', 'tiempo'];

export const CORE_ZONES = [
  'Transverso',
  'Oblicuos',
  'Core Global',
  'Inferior / Retroversión',
  'Superior / Flexión',
  'Espalda / Glúteo'
];

export const CORE_LEVELS = ['1 - Aprendiz', '2 - Intermedio', '3 - Maestro'];
export const CORE_EQUIPMENT = [
  'Sin material',
  'Pelota suiza',
  'Mancuernas / Kettlebell',
  'Barra / TRX',
  'Rueda abdominal'
];
export const CORE_FUNCTIONS = [
  'Anti-extensión',
  'Anti-rotación',
  'Anti-inclinación',
  'Flexión controlada',
  'Estabilidad'
];

/** Rechaza esquemas ejecutables y conserva rutas de imagen heredadas válidas. */
function normalizeCoreImageSource(value, exerciseId) {
  if (typeof value !== 'string') {
    throw new Error(`La imagen del ejercicio "${exerciseId}" debe ser texto.`);
  }
  const source = value.trim();
  if (!source) return '';
  if (/^[a-z][a-z\d+.-]*:/i.test(source) && !/^(https?:|data:image\/(?:png|jpeg|gif|webp);base64,)/i.test(source)) {
    throw new Error(`La imagen del ejercicio "${exerciseId}" usa un esquema no permitido.`);
  }
  return source;
}

/** Valida los campos de un ejercicio conservando sus metadatos compatibles. */
export function normalizeCoreExercise(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del ejercicio de Core no son válidos.');
  }
  const exercise = { ...input };
  const textFields = ['id', 'nombre', 'zona', 'funcion', 'nivel', 'equipo', 'modo', 'comoHacerlo'];
  textFields.forEach((field) => {
    if (typeof exercise[field] !== 'string' || !exercise[field].trim()) {
      throw new Error(`El campo "${field}" del ejercicio de Core es obligatorio.`);
    }
    exercise[field] = exercise[field].trim();
  });
  if (!CORE_MODES.includes(exercise.modo)) {
    throw new Error('El modo del ejercicio de Core no es válido.');
  }
  ['buscarFoto', 'errores', 'respiracion', 'progresion', 'img1', 'img2'].forEach((field) => {
    const value = exercise[field] ?? '';
    if (typeof value !== 'string' || value.length > 2000) {
      throw new Error(`El campo "${field}" del ejercicio de Core no es válido.`);
    }
    exercise[field] = value.trim();
  });
  return exercise;
}

/** Combina el catálogo base con los ejercicios propios guardados localmente. */
export function readCoreLibraryData(database) {
  const source = database?.coreData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "coreData" no es válido.');
  }
  const customExercises = source.ejerciciosCustom ?? [];
  const photos = source.fotos ?? {};
  if (!Array.isArray(customExercises)) {
    throw new Error('La biblioteca local de Core no contiene una lista válida.');
  }
  if (!photos || typeof photos !== 'object' || Array.isArray(photos)) {
    throw new Error('Las imágenes locales de Core no tienen un formato válido.');
  }

  const ids = new Set();
  const exercises = [...CORE_BASE_EXERCISES, ...customExercises].map((item) => {
    const exercise = normalizeCoreExercise(item);
    if (ids.has(exercise.id)) throw new Error(`El identificador "${exercise.id}" está duplicado en Core.`);
    ids.add(exercise.id);
    const savedPhotos = photos[exercise.id] ?? {};
    if (!savedPhotos || typeof savedPhotos !== 'object' || Array.isArray(savedPhotos)) {
      throw new Error(`Las imágenes del ejercicio "${exercise.id}" no son válidas.`);
    }
    const image1 = normalizeCoreImageSource(savedPhotos.img1 ?? exercise.img1, exercise.id);
    const image2 = normalizeCoreImageSource(savedPhotos.img2 ?? exercise.img2, exercise.id);
    return { ...exercise, img1: image1, img2: image2 };
  });
  return exercises;
}

/** Aplica búsqueda y filtros sin modificar el catálogo original ni sus registros. */
export function filterCoreExercises(exercises, filters = {}) {
  const zone = filters.zone || 'Todas';
  const level = filters.level || 'Todos';
  const equipment = filters.equipment || 'Todos';
  return exercises.filter((exercise) => (
    (zone === 'Todas' || exercise.zona === zone)
    && (level === 'Todos' || exercise.nivel === level)
    && (equipment === 'Todos' || exercise.equipo === equipment)
    && matchesSearch(
      `${exercise.nombre} ${exercise.buscarFoto} ${exercise.zona} ${exercise.funcion} ${exercise.nivel} ${exercise.equipo} ${exercise.comoHacerlo} ${exercise.errores}`,
      filters.query || ''
    )
  ));
}

/** Valora las respuestas del autotest y devuelve un nivel orientativo. */
export function evaluateCoreAssessment(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Las respuestas del autotest de Core no son válidas.');
  }

  const { plankSeconds, lateralSeconds, control, birdDog } = input;
  if (![plankSeconds, lateralSeconds].every((value) => Number.isFinite(value) && value >= 0)) {
    throw new Error('Los tiempos del autotest deben ser números iguales o mayores que cero.');
  }
  if (!ASSESSMENT_CONTROLS.includes(control) || !ASSESSMENT_BIRDDOG.includes(birdDog)) {
    throw new Error('Selecciona opciones válidas para completar el autotest.');
  }

  if (plankSeconds >= 60 && lateralSeconds >= 40 && control === 'alto' && birdDog === 'firme') {
    return {
      level: '3 - Maestro',
      advice: 'Buen resultado orientativo. Mantén una progresión gradual y prioriza una ejecución cómoda.'
    };
  }
  if (plankSeconds >= 35 && lateralSeconds >= 25 && control !== 'bajo') {
    return {
      level: '2 - Intermedio',
      advice: 'Resultado orientativo intermedio. Continúa con variantes que puedas controlar cómodamente.'
    };
  }
  return {
    level: '1 - Aprendiz',
    advice: 'Empieza por variantes sencillas y aumenta la dificultad poco a poco, sin dolor ni mareo.'
  };
}

/** Calcula el resultado del cuestionario, contando las preguntas omitidas como incorrectas. */
export function gradeCoreQuiz(answers) {
  if (!Array.isArray(answers) || answers.length !== CORE_QUIZ.length) {
    throw new Error('Las respuestas del cuestionario de Core no tienen el formato esperado.');
  }
  const normalizedAnswers = answers.map((answer, index) => {
    if (answer === null || answer === undefined || answer === '') return null;
    const value = Number(answer);
    if (!Number.isInteger(value) || value < 0 || value >= CORE_QUIZ[index].options.length) {
      throw new Error(`La respuesta ${index + 1} del cuestionario no es válida.`);
    }
    return value;
  });
  const results = CORE_QUIZ.map((question, index) => ({
    selected: normalizedAnswers[index],
    correct: normalizedAnswers[index] === question.answer
  }));
  return {
    score: results.filter((result) => result.correct).length,
    results
  };
}
