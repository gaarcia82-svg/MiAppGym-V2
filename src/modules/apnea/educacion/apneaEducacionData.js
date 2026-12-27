/**
 * Contenido educativo estructurado en píldoras para el módulo de Apneas (en seco).
 * Lenguaje sencillo con términos clave entre paréntesis, progresión de novel a experto,
 * mapa de sensaciones, mitos vs. realidad, glosario, checklist de seguridad y mini-test.
 */
import { createApneaTable } from '../../../domain/apnea.js';

export const APNEA_EDU_STORAGE_KEY = 'MiAppGym_Apnea_Educacion';

export const APNEA_EDU_TABS = [
  { id: 'guia', label: 'Guía paso a paso' },
  { id: 'co2_o2', label: 'CO₂ vs. O₂' },
  { id: 'sensaciones', label: 'Sensaciones' },
  { id: 'tablas', label: 'Tablas y niveles' },
  { id: 'seguridad', label: 'Seguridad y test' }
];

export const APNEA_INTRO_PILLS = [
  {
    id: 'que_es_apnea',
    titulo: '¿Qué es una apnea y por qué nos cuesta tanto al principio?',
    etiqueta: 'Concepto clave',
    resumenVoz: 'Una apnea es una pausa voluntaria de la respiración. Al principio no te pide aire porque te falte oxígeno, sino porque se acumula dióxido de carbono, que actúa como un avisador temprano.',
    parrafos: [
      'Hacer una pausa respiratoria controlada en reposo (apnea estática) no consiste en luchar ni en sufrir, sino en relajar cuerpo y mente mientras observas cómo responde tu organismo.',
      'Piensa en tu cuerpo como un coche con un piloto de reserva muy prudente: la luz se enciende cuando todavía queda muchísimo combustible. Al empezar a aguantar la respiración, las ganas de respirar NO suelen aparecer porque te hayas quedado sin oxígeno (O₂), sino porque sube el gas carbónico que produces al vivir: el dióxido de carbono (CO₂).',
      'Ese aumento de gas carbónico (hipercapnia) dispara una alarma temprana y muy conservadora. Entrenar en seco enseña a tu cerebro a interpretar esa señal con calma, sin pánico ni tensión muscular innecesaria.'
    ]
  },
  {
    id: 'respiracion_preparacion',
    titulo: 'Antes de empezar: calma, nunca hiperventilar',
    etiqueta: 'Base práctica',
    resumenVoz: 'Antes de una apnea en seco respira suave y lento, soltando los hombros y alargando ligeramente la exhalación. Nunca respires rápido ni forzado para evitar hiperventilar.',
    parrafos: [
      'Una buena preparación dura entre 1 y 2 minutos de respiración tranquila por el abdomen, con exhalaciones algo más largas que las inhalaciones (por ejemplo, 4 segundos al inhalar y 6 al exhalar).',
      'Antes de retener el aire, toma una inhalación cómoda y completa sin hinchar el pecho a la fuerza ni tensar cuello ni mandíbula. Cuanto más relajados estén tus músculos, menos oxígeno consumes.'
    ]
  },
  {
    id: 'recuperacion',
    titulo: 'Al terminar: la respiración de recuperación importa tanto como la apnea',
    etiqueta: 'Hábito esencial',
    resumenVoz: 'Al terminar cualquier apnea haz tres respiraciones de recuperación: inhalación activa, breve pausa y exhalación suave y controlada.',
    parrafos: [
      'Al soltar una apnea, practica siempre 3 ciclos de recuperación consciente (ventilación de recuperación / hook breathing): exhala ligeramente, inhala de forma activa y serena, haz una brevísima pausa de 1 segundo y suelta el aire suavemente.',
      'Mecanizar este gesto incluso en apneas fáciles en seco crea un hábito protector excelente y devuelve el ritmo a la normalidad en pocos segundos.'
    ]
  }
];

export const APNEA_CO2_O2_COMPARISON = [
  {
    id: 'co2',
    sigla: 'CO₂',
    nombre: 'Dióxido de carbono (el «avisador»)',
    color: '#2B4EE6',
    analogia: 'Como un termostato o una alarma de humo muy sensible.',
    queHace: 'Tu cuerpo produce CO₂ todo el rato. Cuando dejas de exhalar, se acumula poco a poco (hipercapnia) y le envía al cerebro un mensaje claro: «toca ventilar».',
    comoSeEntrena: 'Con tablas de CO₂: apneas moderadas y constantes, pero con descansos cada vez más cortos para que el cuerpo se acostumbre a tolerar ese avisador con calma.',
    consejo: 'En principiantes, el 90 % del progreso inicial viene de llevarse bien con el CO₂, no de forzar tiempos extremos.'
  },
  {
    id: 'o2',
    sigla: 'O₂',
    nombre: 'Oxígeno (el «combustible»)',
    color: '#0D9488',
    analogia: 'Como el depósito de gasolina del coche.',
    queHace: 'Es lo que tus células y tu cerebro necesitan para funcionar. Durante una apnea en seco bien dosificada queda margen amplio, pero si baja demasiado (hipoxia) el cuerpo puede apagarse de golpe sin avisar con claridad.',
    comoSeEntrena: 'Con tablas de O₂: descansos largos y fijos (para limpiar bien el CO₂ entre series) y apneas que crecen poco a poco para adaptarse a trabajar con menos reserva.',
    consejo: 'Esta app no mide tu oxígeno real en sangre. Nunca conviertas una tabla de O₂ en un reto de aguantar al límite.'
  }
];

export const APNEA_MYTHS = [
  {
    id: 'mito_hiperventilar',
    mito: '«Respirar muy rápido y profundo antes (hiperventilar) me da más oxígeno y me hace aguantar más seguro»',
    realidad: 'Falso y peligroso. Tu sangre en reposo ya va prácticamente llena de oxígeno (97–99 %). Hiperventilar casi no añade O₂, pero vacía artificialmente el CO₂ y apaga el «avisador». Así puedes quedarte sin combustible (hipoxia) sin haber sentido apenas ganas de respirar.'
  },
  {
    id: 'mito_desmayo',
    mito: '«Aguantar hasta notar mareo o casi desmayarse entrena más»',
    realidad: 'Totalmente falso. El mareo, los pitidos o la visión borrosa son señales de alarma, no medallas de entrenamiento. La mejora real ocurre con repeticiones cómodas, relajadas y repetibles a lo largo de las semanas.'
  },
  {
    id: 'mito_agua_solo',
    mito: '«Como ya aguanto bien en el sofá, puedo probarlo solo en la piscina o la bañera»',
    realidad: 'Regla de seguridad absoluta: NUNCA entrenes apneas en agua a solas (ni piscina, ni mar, ni bañera). Un desmayo por falta de oxígeno (síncope) puede ocurrir sin previo aviso y ser mortal bajo el agua. Entrena siempre en seco, sentado o tumbado en un entorno seguro.'
  },
  {
    id: 'mito_sufrir',
    mito: '«Hay que apretar el abdomen y aguantar la tensión con fuerza»',
    realidad: 'Al revés: tensar hombros, mandíbula o abdomen quema oxígeno mucho más rápido y empeora la sensación. Aprender a soltar músculo por músculo es el verdadero superpoder de la apnea.'
  }
];

export const APNEA_SENSATIONS_MAP = [
  {
    fase: 'Fase 1',
    titulo: 'Fase tranquila (zona cómoda)',
    nivel: 'normal',
    color: '#16A34A',
    queNotas: 'Calma mental, pulso estable y sensación agradable de pausa. No hay prisa por respirar.',
    queHacer: 'Aprovecha para hacer un escaneo rápido corporal: suelta frente, mandíbula, hombros, manos y abdomen.'
  },
  {
    fase: 'Fase 2',
    titulo: 'Primer aviso suave',
    nivel: 'normal',
    color: '#2B4EE6',
    queNotas: 'Aparecen ganas ligeras de tragar saliva, un leve calor interno o el primer pensamiento de «ya podría respirar».',
    queHacer: 'Es solo el avisador de CO₂ saludando. No luches contra él: obsérvalo con curiosidad y mantén la postura blanda.'
  },
  {
    fase: 'Fase 3',
    titulo: 'Contracciones diafragmáticas',
    nivel: 'atencion',
    color: '#D97706',
    queNotas: 'Pequeños espasmos o tirones involuntarios en la boca del estómago (contracciones diafragmáticas). Son reflejos normales del cuerpo por el CO₂ elevado.',
    queHacer: 'No son una emergencia por sí solas si estás cómodo, relajado y en seco. Si te generan ansiedad o llevas poco tiempo practicando, suelta suavemente y haz tus 3 respiraciones de recuperación.'
  },
  {
    fase: 'ALARMA',
    titulo: 'Señales de alarma (PARAR DE INMEDIATO)',
    nivel: 'alarma',
    color: '#DC2626',
    queNotas: 'Mareo fuerte, visión túnel o manchas, hormigueo intenso en labios o dedos, pérdida de control, confusión o cualquier dolor en pecho/cabeza.',
    queHacer: 'Suelta la apnea al instante, respira con normalidad y da por terminada la sesión de hoy. No fuerces nunca más allá de estas señales.'
  }
];

export const APNEA_PROGRESSION_LEVELS = [
  {
    nivel: 'Nivel 1 · Novel',
    titulo: 'Toma de contacto y calma en seco',
    objetivo: 'Aprender a respirar tranquilo sin hiperventilar, conocer las primeras sensaciones y practicar siempre en postura segura (sentado o tumbado).',
    practica: 'Preparación 4-6 durante 1–2 min + apneas cortas y cómodas (30–40 % de tu marca cómoda), terminando siempre antes de sentir agobio.',
    frecuencia: '2–3 días por semana, sesiones breves de 8–10 min.',
    preset: { type: 'CO2', intensity: 35, preparation: '4-6', preparationSeconds: 120 }
  },
  {
    nivel: 'Nivel 2 · Base',
    titulo: 'Control del avisador (CO₂ suave)',
    objetivo: 'Acostumbrarte a los primeros avisos de CO₂ sin tensar cuello ni hombros y registrar tu primera referencia cómoda en reposo.',
    practica: 'Tablas suaves de CO₂ al 45–50 % de tu marca cómoda, manteniendo 3 respiraciones de recuperación tras cada ronda.',
    frecuencia: '2–3 sesiones suaves por semana, alternando con días de descanso.',
    preset: { type: 'CO2', intensity: 45, preparation: '4-6', preparationSeconds: 120 }
  },
  {
    nivel: 'Nivel 3 · Intermedio',
    titulo: 'Gestión serena de contracciones',
    objetivo: 'Reconocer las primeras contracciones diafragmáticas sin entrar en tensión y combinar tablas estructuradas de CO₂ con tablas progresivas de O₂.',
    practica: '1 sesión semanal de tabla CO₂ (50–60 %) y 1 sesión semanal de tabla O₂, nunca el mismo día.',
    frecuencia: '2–3 sesiones semanales bien espaciadas.',
    preset: { type: 'O2', intensity: 55, preparation: '4-8', preparationSeconds: 120 }
  },
  {
    nivel: 'Nivel 4 · Avanzado / Experto',
    titulo: 'Eficiencia, lectura de fatiga y consistencia',
    objetivo: 'Distinguir días de frescura de días de fatiga acumulada, ajustar intensidades con criterio y mantener protocolos estrictos de recuperación y seguridad.',
    practica: 'Alternancia inteligente de días suaves de relajación con tablas de calidad (CO₂ u O₂), registrando cuándo aparece el primer impulso de respirar.',
    frecuencia: 'Planificación por bloques con semanas de descarga.',
    preset: { type: 'O2', intensity: 65, preparation: '4-8', preparationSeconds: 150 }
  }
];

export const APNEA_GLOSSARY = [
  {
    termino: 'Apnea estática (apnea estática)',
    definicion: 'Pausa respiratoria sin desplazamiento, tumbado o sentado en reposo total para minimizar el gasto energético.'
  },
  {
    termino: 'Contracciones diafragmáticas (contracciones diafragmáticas)',
    definicion: 'Impulsos o espasmos involuntarios del diafragma provocados por el aumento de CO₂. Indican que el avisador está activo, no necesariamente falta inmediata de oxígeno.'
  },
  {
    termino: 'Hipercapnia (hipercapnia)',
    definicion: 'Elevación progresiva de dióxido de carbono (CO₂) en la sangre durante la pausa respiratoria; es la causa principal de las ganas de respirar.'
  },
  {
    termino: 'Hipoxia (hipoxia)',
    definicion: 'Descenso significativo del nivel de oxígeno (O₂) disponible. En niveles excesivos puede provocar mareo o pérdida de conocimiento repentina.'
  },
  {
    termino: 'Ventilación de recuperación (ventilación de recuperación / hook breathing)',
    definicion: 'Secuencia de 3 respiraciones controladas nada más terminar una apnea: inhalación activa, breve pausa de 1 segundo con glotis suave y exhalación relajada.'
  },
  {
    termino: 'Marca personal de referencia (PB)',
    definicion: 'Tu tiempo de contención cómoda de referencia en seco para escalar las tablas. No es un objetivo diario ni una garantía de seguridad.'
  }
];

export const APNEA_SAFETY_CHECKLIST = [
  {
    id: 'regla_seco',
    texto: 'Practico SIEMPRE en seco (sentado o tumbado en cama/esterilla), nunca en agua a solas ni en piscina/bañera.'
  },
  {
    id: 'regla_no_hiperventilar',
    texto: 'Nunca hiperventilo antes de una apnea: hago respiración abdominal suave y lenta.'
  },
  {
    id: 'regla_parar_alarma',
    texto: 'Si noto mareo, visión túnel, hormigueo intenso o malestar, paro de inmediato y respiro normal.'
  },
  {
    id: 'regla_recuperacion',
    texto: 'Al soltar cada apnea hago 3 respiraciones de recuperación conscientes (hook breathing).'
  },
  {
    id: 'regla_entorno',
    texto: 'Nunca practico conduciendo, de pie ni en lugares donde un mareo pueda causar un golpe.'
  }
];

export const APNEA_QUIZ_QUESTIONS = [
  {
    id: 'q1_avisador',
    pregunta: '1. Al principio de una apnea tranquila, ¿qué suele disparar las primeras ganas de respirar?',
    opciones: [
      'Que te has quedado casi sin oxígeno de golpe.',
      'La acumulación de dióxido de carbono (CO₂), que actúa como un avisador temprano.',
      'Que los pulmones se han quedado vacíos de aire.'
    ],
    correcta: 1,
    explicacion: 'El CO₂ (hipercapnia) es el «termostato» que avisa mucho antes de que el oxígeno llegue a niveles críticos.'
  },
  {
    id: 'q2_hiperventilar',
    pregunta: '2. ¿Por qué NUNCA debes hiperventilar antes de aguantar la respiración?',
    opciones: [
      'Porque engaña y apaga el avisador de CO₂ sin aportar apenas oxígeno extra, aumentando el riesgo de hipoxia silenciosa.',
      'Porque te da demasiado sueño antes de la tabla.',
      'Porque impide que funcionen las tablas de O₂.'
    ],
    correcta: 0,
    explicacion: 'Hiperventilar vacía el CO₂ artificialmente: quita la alarma protectora mientras el oxígeno sigue bajando.'
  },
  {
    id: 'q3_mareo',
    pregunta: '3. Si durante una práctica en seco notas mareo fuerte o visión túnel, ¿qué debes hacer?',
    opciones: [
      'Aguantar 10 segundos más para mejorar tu tolerancia.',
      'Soltar de inmediato, respirar con normalidad y terminar la sesión de hoy.',
      'Hacer 5 respiraciones muy rápidas y seguir a la siguiente ronda.'
    ],
    correcta: 1,
    explicacion: 'Mareo, visión túnel u hormigueo intenso son señales de alarma: se para siempre en el acto.'
  },
  {
    id: 'q4_tablas',
    pregunta: '4. ¿Qué diferencia principal hay entre una tabla de CO₂ y una tabla de O₂?',
    opciones: [
      'La tabla de CO₂ acorta los descansos con apneas constantes; la tabla de O₂ mantiene descansos largos fijos y sube poco a poco la duración de las apneas.',
      'La tabla de CO₂ se hace solo en piscina y la de O₂ en seco.',
      'No hay diferencia: ambas tienen exactamente los mismos tiempos.'
    ],
    correcta: 0,
    explicacion: 'Las tablas de CO₂ entrenan la calma ante el avisador reduciendo descansos; las de O₂ recuperan bien entre series y alargan progresivamente la retención.'
  },
  {
    id: 'q5_seguridad_agua',
    pregunta: '5. ¿Dónde se deben realizar los entrenamientos de esta app?',
    opciones: [
      'En la bañera para relajarse mejor.',
      'En la piscina a solas si el tiempo es corto.',
      'Siempre en seco, sentado o tumbado en un lugar seguro, y jamás en agua sin protocolo y compañero formado.'
    ],
    correcta: 2,
    explicacion: 'Regla innegociable: nunca practicar apneas en agua a solas ni en entornos donde un desmayo suponga peligro.'
  }
];

/** Corrige el mini-test de 5 preguntas y devuelve aciertos, total y detalle por pregunta. */
export function gradeApneaQuiz(answers = {}) {
  const details = APNEA_QUIZ_QUESTIONS.map((q) => {
    const selected = answers[q.id];
    const hasAnswer = selected !== undefined && selected !== null && selected !== '';
    const isCorrect = hasAnswer && Number(selected) === q.correcta;
    return {
      id: q.id,
      answered: hasAnswer,
      correct: isCorrect,
      explicacion: q.explicacion
    };
  });
  const answeredCount = details.filter((d) => d.answered).length;
  if (answeredCount < APNEA_QUIZ_QUESTIONS.length) {
    throw new Error('Responde las 5 preguntas antes de corregir el mini-test.');
  }
  const score = details.filter((d) => d.correct).length;
  return {
    score,
    total: APNEA_QUIZ_QUESTIONS.length,
    passed: score >= 4,
    details
  };
}

/** Genera una tabla orientativa educativa en seco reutilizando el cálculo oficial del dominio. */
export function buildEducationalPreviewTable({ type = 'CO2', personalBestSeconds = 90, intensity = 50 }) {
  const safeType = type === 'O2' ? 'O2' : 'CO2';
  const safePb = Math.max(15, Math.min(600, Math.round(Number(personalBestSeconds) || 90)));
  const safeIntensity = Math.max(30, Math.min(75, Math.round(Number(intensity) || 50)));
  const table = createApneaTable({
    type: safeType,
    personalBestSeconds: safePb,
    intensity: safeIntensity,
    preparation: '4-6',
    preparationSeconds: 120
  });
  const totalSeconds = table.preparationSeconds + table.rounds.reduce((acc, r) => acc + r.restSeconds + r.holdSeconds, 0);
  return {
    ...table,
    totalSeconds,
    avisoEducativo: 'Referencia orientativa en seco basada en tu marca introducida. No mide tu oxígeno ni sustituye tus sensaciones: detente siempre antes de cualquier malestar.'
  };
}

/** Persistencia ligera de progreso de lectura, checklist y mini-test en localStorage propio. */
export function loadApneaEducacionProgress(storage = globalThis.localStorage) {
  const fallback = {
    leccionesLeidas: [],
    checklistMarcado: [],
    ultimoTest: null,
    tabActiva: 'guia'
  };
  try {
    const raw = storage?.getItem(APNEA_EDU_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      leccionesLeidas: Array.isArray(parsed.leccionesLeidas) ? [...new Set(parsed.leccionesLeidas.map(String))] : [],
      checklistMarcado: Array.isArray(parsed.checklistMarcado) ? [...new Set(parsed.checklistMarcado.map(String))] : [],
      ultimoTest: parsed.ultimoTest && typeof parsed.ultimoTest === 'object' ? parsed.ultimoTest : null,
      tabActiva: APNEA_EDU_TABS.some((t) => t.id === parsed.tabActiva) ? parsed.tabActiva : 'guia'
    };
  } catch {
    return fallback;
  }
}

export function saveApneaEducacionProgress(progress, storage = globalThis.localStorage) {
  const clean = {
    leccionesLeidas: Array.isArray(progress?.leccionesLeidas) ? [...new Set(progress.leccionesLeidas.map(String))] : [],
    checklistMarcado: Array.isArray(progress?.checklistMarcado) ? [...new Set(progress.checklistMarcado.map(String))] : [],
    ultimoTest: progress?.ultimoTest && typeof progress.ultimoTest === 'object' ? progress.ultimoTest : null,
    tabActiva: APNEA_EDU_TABS.some((t) => t.id === progress?.tabActiva) ? progress.tabActiva : 'guia'
  };
  try {
    storage?.setItem(APNEA_EDU_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Mantiene la experiencia operativa aunque el navegador restrinja localStorage.
  }
  return clean;
}
