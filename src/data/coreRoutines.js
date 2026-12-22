/**
 * Catalogo de datos predeterminados de coreRoutines; lo importan los dominios o funcionalidades relacionados y no guarda datos del usuario.
 */
/** Rutinas base del módulo Core, con los identificadores estables del catálogo. */
export const CORE_BASE_ROUTINES = [
  {
    id: 'cr-transverso',
    nombre: '🛡️ Transverso y Faja Profunda',
    enfoque: 'Transverso',
    nivel: '1 - Aprendiz',
    desc: 'Despierta tu corsé natural profundo, mejora tu postura y protege la columna lumbar sin impacto.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-vacuum', 'core-deadbug', 'core-bear-plank', 'core-plank']
  },
  {
    id: 'cr-oblicuos',
    nombre: '🔄 Oblicuos y Cintura Fuerte',
    enfoque: 'Oblicuos',
    nivel: '2 - Intermedio',
    desc: 'Combina anti-inclinación lateral, anti-rotación y giro controlado sin dañar el cuello ni la lumbar.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-sideplank', 'core-shoulder-taps', 'core-sideplank-rot', 'core-oblique-crunch']
  },
  {
    id: 'cr-mcgill',
    nombre: '🧱 Espalda Blindada (Big 3 de McGill)',
    enfoque: 'Espalda Sana',
    nivel: '1 - Aprendiz',
    desc: 'El protocolo de Stuart McGill: resistencia postural de 360° con carga mínima.',
    trabajoSeg: 25,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-mcgill-curlup', 'core-sideplank', 'core-birddog', 'core-glute-bridge']
  },
  {
    id: 'cr-inferior',
    nombre: '📐 Control Pélvico e Inferior',
    enfoque: 'Inferior / Retroversión',
    nivel: '2 - Intermedio',
    desc: 'Secuencia progresiva de control pélvico, oblicuos y flexión superior.',
    trabajoSeg: 35,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-pelvic-tilt', 'core-reverse-crunch', 'core-oblique-crunch', 'core-curl-90']
  },
  {
    id: 'cr-completo',
    nombre: '🥋 Core Funcional Completo',
    enfoque: 'Core Global',
    nivel: '2 - Intermedio',
    desc: 'Combina patrones de estabilidad y movimiento para transferir fuerza al deporte.',
    trabajoSeg: 35,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-hollow-hold', 'core-sideplank-dip', 'core-birddog', 'core-climbers', 'core-wipers']
  },
  {
    id: 'cr-aprendiz',
    nombre: '🌱 Nivel 1 · Escuela de Aprendiz',
    enfoque: 'Progresión',
    nivel: '1 - Aprendiz',
    desc: 'Aprende el control pélvico, la activación de glúteos y la respiración cómoda.',
    trabajoSeg: 25,
    descansoSeg: 20,
    rondas: 2,
    ejercicios: ['core-pelvic-tilt', 'core-deadbug', 'core-glute-bridge', 'core-birddog', 'core-plank']
  },
  {
    id: 'cr-maestro',
    nombre: '🔥 Nivel 3 · Desafío de Maestro',
    enfoque: 'Progresión',
    nivel: '3 - Maestro',
    desc: 'Desafío de control corporal para quien domina las variantes anteriores.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-plank-rkc', 'core-hollow-rock', 'core-star-plank', 'core-commandos', 'core-flutter-kicks']
  }
];
