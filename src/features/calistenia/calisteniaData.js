export const PARK_EQUIPMENT = [
  { id: 'suelo', label: 'Suelo libre', icon: '🟫' },
  { id: 'barra_alta', label: 'Barra de dominadas', icon: '➖' },
  { id: 'barra_baja', label: 'Barras bajas / triple barra', icon: '▁' },
  { id: 'paralelas', label: 'Barras paralelas (altas y bajas)', icon: '⏸️' },
  { id: 'banco', label: 'Banco / Escalón', icon: '🪑' },
  { id: 'banco_abdominales', label: 'Banco inclinado de abdominales', icon: '🪑' },
  { id: 'espaldera', label: 'Espaldera vertical / Poste', icon: '🪜' },
  { id: 'monkey', label: 'Monkey Bars (pasamanos)', icon: '🪜' },
  { id: 'pared', label: 'Pared', icon: '🧱' },
  { id: 'anillas', label: 'Anillas', icon: '⭕' }
];

export const PEDREGUER_PARK = {
  id: 'park-pedreguer',
  name: 'Parc de Barres Pedreguer',
  equipment: ['paralelas', 'barra_alta', 'banco_abdominales', 'espaldera', 'monkey', 'barra_baja', 'suelo']
};

export const WARMUP_PROTOCOL = {
  duracionMin: 15,
  movilidad: [
    'Muñecas: 10 rotaciones por lado',
    'Codos: 10 flexo-extensiones suaves',
    'Hombros: 10 rotaciones por dirección',
    'Escápulas: protracción, retracción, elevación y depresión',
    'Cuello y cintura: 5 giros suaves por lado',
    'Cadera, rodillas y tobillos: 10 movimientos suaves'
  ],
  estiramientoCorto: { series: 2, segundos: 6, zonas: ['Hombros', 'Trapecios', 'Bíceps', 'Dorsal', 'Isquios', 'Abductores'] },
  activacion: {
    principiante: ['5 flexiones con rodillas', '5 fondos cortos', '5 australian chin ups'],
    intermedio: ['5 fondos', '5 flexiones', '5 dominadas']
  },
  enfriamiento: { series: 2, segundos: 15, zonas: ['Las mismas seis zonas'], nota: 'Mantén más tiempo, sin dolor ni rebotes.' }
};

export const SCAPULA_GUIDE = [
  { ejercicio: 'Flexiones', estirados: 'Protracción', flexionados: 'Depresión escapular' },
  { ejercicio: 'Dominadas', estirados: 'Elevación escapular', flexionados: 'Depresión escapular' },
  { ejercicio: 'Remo australiano', estirados: 'Ligera protracción', flexionados: 'Retracción escapular' },
  { ejercicio: 'Fondos', estirados: 'Depresión + ligera protracción', flexionados: 'Retracción escapular' },
  { ejercicio: 'Pino', estirados: 'Protracción + elevación', flexionados: 'Empujar lejos del suelo' },
  { ejercicio: 'Planche', estirados: 'Protracción + depresión', flexionados: 'Mantener hombros adelante' },
  { ejercicio: 'Front lever', estirados: 'Depresión', flexionados: 'Intención de retracción' }
];

export const SAFETY_PROTOCOLS = {
  objetivos: [
    {
      id: 'muscle-up', nombre: 'Muscle up', dias: 90,
      fases: '45 días de dominadas, dominadas explosivas y fondos; otros 45 días de saltos y negativas antes de hacerlo estricto.'
    },
    {
      id: 'planche', nombre: 'Planche Straddle', dias: 90,
      fases: '45 días de muñecas, planche lean y hombros; otros 45 días en tucked / advanced tucked antes de abrir.'
    },
    {
      id: 'front-lever', nombre: 'Front lever', dias: 90,
      fases: '45 días de dominadas y tucked lever; otros 45 días con una pierna / half lever antes del completo.'
    }
  ],
  manos: [
    'Recorta piel muerta dejándola plana; no retires piel viva.',
    'Lima los callos antes de entrenar para evitar enganches.',
    'Hidrata las manos por la noche, por ejemplo con crema de aloe.',
    'Si hay sangre, infección o dolor, descansa y consulta.'
  ]
};

export const EXERCISE_BLOCKS = [
  {
    id: 'flexiones', titulo: 'Flexiones', color: 'grad-blue',
    ejercicios: [
      ['flex-inclinada', 'Flexiones inclinadas', 1, ['banco', 'barra_baja'], 'Pectoral, tríceps', 'Protracción arriba / depresión abajo'],
      ['flex-rodillas', 'Flexiones con rodillas', 1, ['suelo'], 'Pectoral, tríceps', 'Protracción arriba / depresión abajo'],
      ['flex-normal', 'Flexiones', 2, ['suelo'], 'Pectoral, tríceps', 'Protracción arriba / depresión abajo'],
      ['flex-diamante', 'Flexiones diamante', 2, ['suelo'], 'Pectoral, tríceps', 'Depresión escapular'],
      ['flex-declinada', 'Flexiones declinadas', 3, ['banco', 'barra_baja'], 'Pectoral superior, hombros', 'Protracción arriba'],
      ['pseudo', 'Pseudo push ups', 3, ['suelo'], 'Hombros, pectoral, core', 'Protracción + depresión'],
      ['flex-arquera', 'Flexiones arqueras', 4, ['suelo'], 'Pectoral, tríceps', 'Depresión escapular'],
      ['flex-un-brazo', 'Flexiones a un brazo', 5, ['suelo'], 'Pectoral, tríceps, core', 'Depresión estricta']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({ id,nombre,nivel,equipo,musculos,escapula }))
  },
  {
    id: 'fondos', titulo: 'Fondos', color: 'grad-teal',
    ejercicios: [
      ['fondos-banco', 'Fondos en banco', 1, ['banco'], 'Pectoral, tríceps', 'Depresión arriba'],
      ['fondos-estatico', 'Estático en fondos', 1, ['paralelas'], 'Pectoral, tríceps', 'Depresión escapular'],
      ['fondos-paralelas', 'Fondos en paralelas', 2, ['paralelas'], 'Pectoral, tríceps', 'Depresión arriba / retracción abajo'],
      ['fondos-barra', 'Fondos en barra', 3, ['barra_baja', 'barra_alta'], 'Pectoral, tríceps', 'Depresión + ligera protracción'],
      ['fondos-explosivos', 'Fondos explosivos', 3, ['paralelas'], 'Pectoral, tríceps', 'Depresión explosiva'],
      ['korean-dips', 'Korean dips', 4, ['barra_baja'], 'Hombros, pectoral, tríceps', 'Retracción controlada'],
      ['fondos-un-brazo', 'Fondos a un brazo', 5, ['barra_baja'], 'Pectoral, tríceps', 'Depresión estricta']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({ id,nombre,nivel,equipo,musculos,escapula }))
  },
  {
    id: 'dominadas', titulo: 'Dominadas', color: 'grad-purple',
    ejercicios: [
      ['australian-chin', 'Australian chin ups', 1, ['barra_baja'], 'Espalda, bíceps', 'Retracción'],
      ['australian-pull', 'Australian pull ups', 1, ['barra_baja'], 'Espalda, bíceps', 'Retracción'],
      ['dead-hang', 'Dead hang', 1, ['barra_alta', 'monkey'], 'Agarre', 'Elevación escapular'],
      ['monkey-traverse', 'Recorrido en Monkey Bars', 2, ['monkey'], 'Agarre, espalda', 'Control escapular'],
      ['retraccion', 'Retracciones escapulares', 2, ['barra_alta'], 'Espalda superior', 'Elevación a depresión'],
      ['dom-prona', 'Dominadas pronas', 3, ['barra_alta'], 'Dorsal, bíceps', 'Elevación abajo / depresión arriba'],
      ['dom-amplia', 'Dominadas agarre amplio', 3, ['barra_alta'], 'Dorsal ancho', 'Depresión escapular'],
      ['dom-arquera', 'Dominadas arqueras', 4, ['barra_alta'], 'Espalda, bíceps', 'Depresión escapular'],
      ['dom-explosiva', 'Dominadas explosivas', 4, ['barra_alta'], 'Dorsal, bíceps', 'Depresión explosiva'],
      ['dom-un-brazo', 'Dominada a un brazo', 5, ['barra_alta'], 'Espalda, bíceps', 'Retracción unilateral']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({ id,nombre,nivel,equipo,musculos,escapula }))
  },
  {
    id: 'pierna', titulo: 'Pierna', color: 'grad-amber',
    ejercicios: [
      ['sent-asistida', 'Sentadillas asistidas', 1, ['barra_baja', 'espaldera'], 'Cuádriceps', 'Neutra'],
      ['sent-pared', 'Isométrico en pared', 1, ['pared'], 'Cuádriceps', 'Apoyada'],
      ['sentadilla', 'Sentadilla', 2, ['suelo'], 'Cuádriceps, glúteos', 'Neutra'],
      ['zancadas', 'Zancadas', 2, ['suelo'], 'Cuádriceps, glúteos', 'Neutra'],
      ['bulgarian', 'Sentadilla búlgara', 3, ['banco'], 'Cuádriceps, glúteos', 'Neutra'],
      ['pistol-asistida', 'Pistol asistida', 4, ['espaldera'], 'Pierna completa', 'Neutra'],
      ['salto-banco', 'Saltos a plataforma', 4, ['banco'], 'Cuádriceps, glúteos', 'Neutra'],
      ['pistol', 'Pistol squat', 5, ['suelo'], 'Pierna completa', 'Neutra']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({ id,nombre,nivel,equipo,musculos,escapula }))
  },
  {
    id: 'core', titulo: 'Core', color: 'grad-crimson',
    ejercicios: [
      ['crunch', 'Crunches', 1, ['suelo'], 'Abdominales', 'Neutra'],
      ['crunch-banco-inclinado', 'Crunch en banco inclinado', 2, ['banco_abdominales'], 'Abdominales', 'Neutra'],
      ['plancha-abd', 'Plancha abdominal', 2, ['suelo'], 'Core', 'Ligera protracción'],
      ['leg-raises', 'Leg raises', 2, ['suelo'], 'Abdominales, psoas', 'Apoyada'],
      ['knee-fondos', 'Knee raises en fondos', 3, ['paralelas'], 'Abdominales, psoas', 'Depresión'],
      ['knee-barra', 'Knee raises en barra', 3, ['barra_alta'], 'Abdominales, psoas', 'Depresión'],
      ['l-sit', 'L-sit en fondos', 4, ['paralelas'], 'Core, psoas, tríceps', 'Depresión fuerte'],
      ['leg-barra', 'Leg raises a barra', 4, ['barra_alta'], 'Abdominales, psoas', 'Depresión'],
      ['windshield', 'Windshield wipers', 5, ['barra_alta'], 'Abdominales, oblicuos', 'Depresión']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({ id,nombre,nivel,equipo,musculos,escapula }))
  },
  {
    id: 'muscle-up', titulo: 'Muscle Up', color: 'grad-indigo',
    ejercicios: [
      ['mu-salto', 'Muscle up con salto', 2, ['barra_baja'], 'Dorsal, pectoral, tríceps', 'Depresión'],
      ['mu-pierna', 'Muscle up asistido con pierna', 3, ['barra_alta'], 'Dorsal, pectoral, tríceps', 'Depresión'],
      ['muscle-up', 'Muscle up', 4, ['barra_alta'], 'Tren superior', 'Transición limpia'],
      ['mu-estricto', 'Muscle up estricto', 5, ['barra_alta'], 'Tren superior completo', 'Agarre falso / depresión']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({ id,nombre,nivel,equipo,musculos,escapula }))
  },
  {
    id: 'pino', titulo: 'Pino', color: 'grad-emerald',
    ejercicios: [
      ['pino-pared', 'Pino asistido en pared', 2, ['pared', 'suelo'], 'Hombros, tríceps', 'Protracción + elevación'],
      ['hspu-pared', 'Flexión a pino en pared', 3, ['pared', 'suelo'], 'Hombros, tríceps', 'Elevación arriba'],
      ['pino-libre', 'Pino libre', 4, ['suelo'], 'Hombros, core', 'Protracción + elevación'],
      ['press-pino', 'Straddle press a pino', 5, ['suelo', 'paralelas'], 'Hombros, core', 'Protracción + elevación']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({
      id,nombre,nivel,equipo,musculos,escapula,
      ...(id === 'pino-pared' || id === 'hspu-pared' ? { requiere: ['pared', 'suelo'] } : {})
    }))
  },
  {
    id: 'planchas-levers', titulo: 'Planchas, Flags y Levers', color: 'grad-slate',
    ejercicios: [
      ['rana', 'Rana (Frogstand)', 2, ['suelo'], 'Hombros, tríceps', 'Protracción'],
      ['planche-lean', 'Planche lean', 2, ['suelo'], 'Hombros, core', 'Protracción + depresión'],
      ['tucked-planche', 'Tucked planche', 3, ['suelo', 'paralelas'], 'Hombros', 'Protracción + depresión'],
      ['skin-cat', 'Skin the cat', 3, ['barra_alta', 'anillas'], 'Dorsal, hombros', 'Depresión controlada'],
      ['tucked-fl', 'Tucked front lever', 3, ['barra_alta'], 'Dorsal, core', 'Depresión + retracción'],
      ['back-lever', 'Back lever', 4, ['barra_alta'], 'Hombros, pectoral', 'Depresión / protracción'],
      ['straddle-planche', 'Straddle planche', 5, ['suelo', 'paralelas'], 'Hombros', 'Protracción + depresión'],
      ['front-lever', 'Front lever', 5, ['barra_alta'], 'Dorsal, abdominales', 'Depresión + retracción'],
      ['bandera', 'Bandera humana', 5, ['espaldera'], 'Hombros, dorsal, oblicuos', 'Control bilateral']
    ].map(([id,nombre,nivel,equipo,musculos,escapula]) => ({ id,nombre,nivel,equipo,musculos,escapula }))
  }
];

export const PRESET_ROUTINES = [
  { id: 'desafio-30', nombre: 'Desafío 30 días', fuente: 'HMW Publishing', descanso: '10-30 s', descripcion: 'Sube +5 repeticiones por semana.', semanas: [10, 15, 20, 25], ejercicios: ['Sentadillas', 'Zancadas inversas', 'Pike push ups', 'Flexiones', 'Flexiones diamante', 'Abdominal inverso', 'Burpees'] },
  { id: 'nivel-0', nombre: 'Nivel 0', fuente: 'La calle es tu gimnasio', descanso: '90 s', descripcion: 'Preprincipiante, 2-3 veces por semana.', semanas: [1], ejercicios: ['4x5 dominadas asistidas', '4x10 flexiones inclinadas', '4x8 australian pull ups', '4x10 sentadillas'] },
  { id: 'full-body', nombre: 'Full Body', fuente: 'La calle es tu gimnasio', descanso: '45 s–1,5 min', descripcion: 'Cuerpo completo con hombros y tríceps.', semanas: [1], ejercicios: ['4x10 dominadas supinas', '4x10 fondos explosivos', '4x14 sentadilla búlgara', '4x10 L-sit raises', '4x6 flexión a pino', '4x10 Pike push ups'] },
  { id: 'vuelta-mundo', nombre: 'Vuelta al mundo', fuente: 'La calle es tu gimnasio', descanso: '2-3 min por vuelta', descripcion: 'Circuito de cuatro básicos al 60% del máximo.', semanas: [1], ejercicios: ['10 dominadas', '16 fondos', '20 flexiones diamante', '20 sentadillas'] },
  { id: 'emom', nombre: 'Resistencia EMOM / Cluster', fuente: 'La calle es tu gimnasio', descanso: 'Resto del minuto', descripcion: 'EMOM o reto: gestiona manualmente los intervalos y avanza hasta la opción elegida.', semanas: [1], ejercicios: ['EMOM: 3 dominadas por minuto', 'Reto: 10 dominadas + 20 fondos + 30 flexiones + 40 sentadillas'] },
  { id: 'objetivo-mu', nombre: 'Objetivo Muscle Up', fuente: 'La calle es tu gimnasio', descanso: '1,5-2,5 min', descripcion: 'Seguimiento previo de 90 días; no fuerces antes de la adaptación.', semanas: [1], ejercicios: ['4x4 muscle up con salto', '4x5 dominadas explosivas', '4x10 fondos en barra', '4x8 dominadas pronas', '4x5 fondos explosivos'] },
  { id: 'pedreguer-inicio', nombre: 'Pedreguer Inicio', fuente: 'Parc de Barres Pedreguer', descanso: '60-90 s', descripcion: 'Inicio adaptable con barras bajas, suelo y banco abdominal.', semanas: [1], ejercicios: ['2x8 flexiones inclinadas en barra baja', '2x8 australian pull ups', '2x10 sentadillas', '2x8 crunch en banco inclinado'] },
  { id: 'pedreguer-completo', nombre: 'Pedreguer Completo', fuente: 'Parc de Barres Pedreguer', descanso: '60-90 s', descripcion: 'Trabajo completo con barra de dominadas, paralelas, barras bajas y suelo.', semanas: [1], ejercicios: ['3x5 dominadas', '3x8 fondos en paralelas', '3x10 australian pull ups', '3x12 sentadillas', '3x8 crunch en banco inclinado'] }
];

const step = (nombre, series, repeticiones) => ({ nombre, series, repeticiones });

export const PRESET_WORKOUTS = {
  'desafio-30': ['Sentadillas', 'Zancadas inversas', 'Pike push ups', 'Flexiones', 'Flexiones diamante', 'Abdominal inverso', 'Burpees'].map((name) => step(name, 1, 10)),
  'nivel-0': [step('Dominadas asistidas', 4, 5), step('Flexiones inclinadas', 4, 10), step('Australian pull ups', 4, 8), step('Sentadillas', 4, 10)],
  'full-body': [step('Dominadas supinas', 4, 10), step('Fondos explosivos', 4, 10), step('Sentadilla búlgara', 4, 14), step('L-sit raises', 4, 10), step('Flexión a pino', 4, 6), step('Pike push ups', 4, 10)],
  'vuelta-mundo': [step('Dominadas', 1, 10), step('Fondos', 1, 16), step('Flexiones diamante', 1, 20), step('Sentadillas', 1, 20)],
  emom: [step('Dominadas EMOM', 1, 3), step('Dominadas del reto', 1, 10), step('Fondos', 1, 20), step('Flexiones', 1, 30), step('Sentadillas', 1, 40)],
  'objetivo-mu': [step('Muscle up con salto', 4, 4), step('Dominadas explosivas', 4, 5), step('Fondos en barra', 4, 10), step('Dominadas pronas', 4, 8), step('Fondos explosivos', 4, 5)],
  'pedreguer-inicio': [step('Flexiones inclinadas en barra baja', 2, 8), step('Australian pull ups', 2, 8), step('Sentadillas', 2, 10), step('Crunch en banco inclinado', 2, 8)],
  'pedreguer-completo': [step('Dominadas', 3, 5), step('Fondos en paralelas', 3, 8), step('Australian pull ups', 3, 10), step('Sentadillas', 3, 12), step('Crunch en banco inclinado', 3, 8)]
};

export function exerciseFitsEquipment(exercise, equipment) {
  const available = equipment instanceof Set ? equipment : new Set(equipment);
  return exercise.requiere
    ? exercise.requiere.every((item) => available.has(item))
    : exercise.equipo.some((item) => available.has(item));
}
