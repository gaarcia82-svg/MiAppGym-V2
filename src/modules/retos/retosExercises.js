/**
 * Diccionario central de ejercicios sin material y carrera para el módulo Retos.
 * Reutiliza automáticamente fotos existentes en catalogoEjercicios o calisteniaData.fotos
 * y aporta sustituciones inteligentes para la pestaña "Adaptar hoy".
 */
import { normalizeText } from '../../domain/text.js';
import { imageSourceForApp } from '../../features/catalog/exerciseMedia.js';

export const RETOS_EXERCISES = {
  // ---- 24 ejercicios base (Retos 1–12) ----
  sentadillas: {
    id: 'sentadillas',
    nombre: 'Sentadillas',
    imagen: '',
    tecnica: 'Pies al ancho de hombros, cadera atrás y abajo manteniendo pecho alto y rodillas alineadas.',
    grupoMuscular: 'Pierna',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['sentadilla', 'sentadillas']
  },
  flexiones: {
    id: 'flexiones',
    nombre: 'Flexiones',
    imagen: '',
    tecnica: 'Cuerpo recto en plancha, baja el pecho controlado con codos a 45° y empuja fuerte.',
    grupoMuscular: 'Tren superior',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'tren_superior'],
    aliases: ['flexion', 'flexiones', 'push up']
  },
  abdominales: {
    id: 'abdominales',
    nombre: 'Abdominales completos',
    imagen: '',
    tecnica: 'Sube enrollando el tronco con abdomen activo, sin tirar del cuello ni despegar talones.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['abdominales', 'crunch', 'crunches']
  },
  jumping_jacks: {
    id: 'jumping_jacks',
    nombre: 'Jumping jacks',
    imagen: '',
    tecnica: 'Abre pies y brazos en sincronía con aterrizaje suave de metatarso y ritmo constante.',
    grupoMuscular: 'Cardio',
    etiquetas: ['sin_material', 'con_saltos', 'espacio_pequeno', 'pierna'],
    aliases: ['jumping jacks']
  },
  burpees: {
    id: 'burpees',
    nombre: 'Burpees',
    imagen: './src/modules/retos/img/burpees.webp',
    tecnica: 'Baja a plancha firme, controla la extensión y salta arriba aterrizando suave.',
    grupoMuscular: 'Cuerpo completo',
    etiquetas: ['sin_material', 'con_saltos', 'espacio_pequeno', 'pierna', 'tren_superior'],
    aliases: ['burpees', 'burpee']
  },
  zancadas_atras: {
    id: 'zancadas_atras',
    nombre: 'Zancadas atrás alternas',
    imagen: '',
    tecnica: 'Paso largo atrás bajando la rodilla cerca del suelo, torso erguido y empuje con el talón delantero.',
    grupoMuscular: 'Pierna',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['zancada', 'zancadas']
  },
  plancha_baja: {
    id: 'plancha_baja',
    nombre: 'Plancha baja',
    imagen: '',
    tecnica: 'Antebrazos bajo los hombros, glúteos y abdomen firmes sin hundir la zona lumbar.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'isometrico', 'core', 'tren_superior'],
    aliases: ['plancha isometrica', 'plancha abdominal', 'plancha']
  },
  fondos_silla: {
    id: 'fondos_silla',
    nombre: 'Fondos en silla o flexión cerrada',
    imagen: '',
    tecnica: 'Hombros lejos de orejas, flexiona codos hacia atrás controlando la bajada y extiende firme.',
    grupoMuscular: 'Tren superior',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'apoyo_silla', 'tren_superior'],
    aliases: ['fondos', 'fondos en banco']
  },
  escaladores: {
    id: 'escaladores',
    nombre: 'Escaladores',
    imagen: '',
    tecnica: 'En plancha alta lleva rodillas alternas al pecho rápido manteniendo la cadera estable.',
    grupoMuscular: 'Cardio y core',
    etiquetas: ['sin_material', 'espacio_pequeno', 'core', 'tren_superior'],
    aliases: ['escaladores', 'mountain climbers']
  },
  puente_gluteo: {
    id: 'puente_gluteo',
    nombre: 'Puentes de glúteo',
    imagen: '',
    tecnica: 'Talones cerca de glúteos, eleva la cadera apretando arriba sin arquear en exceso la lumbar.',
    grupoMuscular: 'Glúteo',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['puente de gluteo']
  },
  elevaciones_gemelo: {
    id: 'elevaciones_gemelo',
    nombre: 'Elevaciones de gemelo',
    imagen: '',
    tecnica: 'Sube alto sobre la punta de los pies, pausa arriba un instante y baja controlado.',
    grupoMuscular: 'Pierna',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['elevacion de talon', 'gemelo']
  },
  plancha_lateral: {
    id: 'plancha_lateral',
    nombre: 'Plancha lateral',
    imagen: '',
    tecnica: 'Codo justo bajo el hombro, cadera elevada en línea recta y oblicuo bien activo.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'isometrico', 'bilateral', 'core', 'tren_superior'],
    aliases: ['plancha lateral']
  },
  elevaciones_piernas: {
    id: 'elevaciones_piernas',
    nombre: 'Elevaciones de piernas',
    imagen: '',
    tecnica: 'Tumbado boca arriba, sube y baja las piernas juntas pegando la zona lumbar al suelo.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['leg raises', 'elevaciones de piernas']
  },
  dead_bug: {
    id: 'dead_bug',
    nombre: 'Dead bug',
    imagen: '',
    tecnica: 'Extiende brazo y pierna contrarios lentamente manteniendo toda la espalda baja pegada al suelo.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['dead bug']
  },
  sentadilla_lenta: {
    id: 'sentadilla_lenta',
    nombre: 'Sentadillas lentas',
    imagen: '',
    tecnica: 'Baja en 3 segundos con control total, mantén tensión y sube firme sin rebote.',
    grupoMuscular: 'Pierna',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['sentadilla']
  },
  superman: {
    id: 'superman',
    nombre: 'Superman',
    imagen: '',
    tecnica: 'Boca abajo, eleva suavemente pecho y piernas alargando cuello y apretando glúteos.',
    grupoMuscular: 'Espalda y core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['superman']
  },
  toques_hombro: {
    id: 'toques_hombro',
    nombre: 'Toques de hombro en plancha',
    imagen: '',
    tecnica: 'En plancha alta con pies ligeramente abiertos, toca el hombro contrario sin balancear la cadera.',
    grupoMuscular: 'Core y hombros',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core', 'tren_superior'],
    aliases: ['toques de hombro']
  },
  sentadilla_salto: {
    id: 'sentadilla_salto',
    nombre: 'Sentadillas con salto',
    imagen: '',
    tecnica: 'Baja a sentadilla y salta explosivo extendiendo cadera, amortiguando al aterrizar.',
    grupoMuscular: 'Pierna y cardio',
    etiquetas: ['sin_material', 'con_saltos', 'espacio_pequeno', 'pierna'],
    aliases: ['sentadilla con salto']
  },
  walkout: {
    id: 'walkout',
    nombre: 'Walkouts (caminar con manos)',
    imagen: '',
    tecnica: 'Inclina el tronco, camina con las manos hasta plancha alta firme y vuelve de pie.',
    grupoMuscular: 'Cuerpo completo',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'tren_superior'],
    aliases: ['walkout']
  },
  sentadilla_pausa: {
    id: 'sentadilla_pausa',
    nombre: 'Sentadillas profundas con pausa',
    imagen: '',
    tecnica: 'Desciende profundo, mantén una pausa firme de 2–3 segundos abajo y sube controlado.',
    grupoMuscular: 'Pierna y movilidad',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['sentadilla']
  },
  plancha_alta: {
    id: 'plancha_alta',
    nombre: 'Plancha alta',
    imagen: '',
    tecnica: 'Manos bajo los hombros empujando el suelo, abdomen activo y línea recta de cabeza a talones.',
    grupoMuscular: 'Core y hombros',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'isometrico', 'core', 'tren_superior'],
    aliases: ['plancha']
  },
  gato_vaca: {
    id: 'gato_vaca',
    nombre: 'Gato-Vaca',
    imagen: '',
    tecnica: 'En cuadrupedia alterna redondear y extender la columna lentamente al ritmo de la respiración.',
    grupoMuscular: 'Movilidad',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['gato vaca']
  },
  carrera_continua: {
    id: 'carrera_continua',
    nombre: 'Carrera continua',
    imagen: '',
    tecnica: 'Postura erguida, cadencia cómoda y respiración rítmica buscando un paso sostenible.',
    grupoMuscular: 'Carrera',
    etiquetas: ['carrera', 'sin_material', 'pierna'],
    aliases: ['carrera']
  },
  sprint_carrera: {
    id: 'sprint_carrera',
    nombre: 'Sprint / Tramo rápido',
    imagen: '',
    tecnica: 'Braceo enérgico, pisada reactiva y torso ligeramente inclinado manteniendo técnica limpia.',
    grupoMuscular: 'Carrera',
    etiquetas: ['carrera', 'sin_material', 'pierna'],
    aliases: ['sprint']
  },

  // ---- 21 ejercicios adicionales (Retos 13–88) ----
  flexion_inclinada: {
    id: 'flexion_inclinada',
    nombre: 'Flexiones inclinadas',
    imagen: '',
    tecnica: 'Apoya manos en superficie elevada, baja pecho en bloque y empuja fuerte.',
    grupoMuscular: 'Tren superior',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'apoyo_silla', 'tren_superior'],
    aliases: ['flexiones inclinadas', 'flex-inclinada']
  },
  flexion_diamante: {
    id: 'flexion_diamante',
    nombre: 'Flexiones diamante',
    imagen: '',
    tecnica: 'Manos juntas bajo el pecho, codos pegados al tronco y abdomen firme.',
    grupoMuscular: 'Tren superior',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'tren_superior'],
    aliases: ['flexiones diamante']
  },
  flexion_pike: {
    id: 'flexion_pike',
    nombre: 'Flexiones en pica',
    imagen: '',
    tecnica: 'Cadera alta en V invertida, lleva la coronilla hacia el suelo entre las manos.',
    grupoMuscular: 'Hombros',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'tren_superior'],
    aliases: ['pike push ups', 'flexiones en pica']
  },
  flexion_ancha: {
    id: 'flexion_ancha',
    nombre: 'Flexiones abiertas',
    imagen: '',
    tecnica: 'Manos algo más anchas que los hombros, baja controlado sin hundir la zona lumbar.',
    grupoMuscular: 'Pecho',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'tren_superior'],
    aliases: ['flexiones abiertas']
  },
  sentadilla_sumo: {
    id: 'sentadilla_sumo',
    nombre: 'Sentadillas sumo',
    imagen: '',
    tecnica: 'Pies anchos y puntas hacia fuera, rodillas siguiendo la línea de los pies.',
    grupoMuscular: 'Pierna y glúteo',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['sentadilla sumo']
  },
  sentadilla_pared: {
    id: 'sentadilla_pared',
    nombre: 'Sentadilla en pared',
    imagen: '',
    tecnica: 'Espalda plana en pared, rodillas a 90 grados y mantén la respiración constante.',
    grupoMuscular: 'Pierna',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'isometrico', 'pierna'],
    aliases: ['wall sit', 'sentadilla isometrica en pared']
  },
  zancada_salto: {
    id: 'zancada_salto',
    nombre: 'Zancadas con salto',
    imagen: '',
    tecnica: 'Alterna pierna en el aire aterrizando suave con la rodilla trasera cerca del suelo.',
    grupoMuscular: 'Pierna y cardio',
    etiquetas: ['sin_material', 'con_saltos', 'espacio_pequeno', 'pierna'],
    aliases: ['zancadas con salto']
  },
  zancada_lateral: {
    id: 'zancada_lateral',
    nombre: 'Zancadas laterales',
    imagen: '',
    tecnica: 'Da un paso lateral amplio, cadera atrás y mantén la otra pierna estirada.',
    grupoMuscular: 'Pierna y glúteo',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'bilateral', 'pierna'],
    aliases: ['zancada lateral']
  },
  puente_una_pierna: {
    id: 'puente_una_pierna',
    nombre: 'Puente de glúteo a una pierna',
    imagen: '',
    tecnica: 'Empuja con el talón de apoyo manteniendo las caderas niveladas arriba.',
    grupoMuscular: 'Glúteo',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'bilateral', 'pierna'],
    aliases: ['puente de gluteo isometrico a una pierna', 'puente una pierna']
  },
  crunch_bicicleta: {
    id: 'crunch_bicicleta',
    nombre: 'Abdominales bicicleta',
    imagen: '',
    tecnica: 'Lleva codo hacia rodilla contraria girando el tronco, sin tirar del cuello.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['bicicleta', 'abdominales bicicleta']
  },
  hollow_hold: {
    id: 'hollow_hold',
    nombre: 'Barquita (Hollow hold)',
    imagen: '',
    tecnica: 'Zona lumbar pegada al suelo, hombros y piernas ligeramente elevados.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'isometrico', 'core'],
    aliases: ['hollow hold', 'barquita']
  },
  giros_rusos: {
    id: 'giros_rusos',
    nombre: 'Giros rusos sin peso',
    imagen: '',
    tecnica: 'Tronco inclinado atrás con espalda larga, gira los hombros a ambos lados.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['giros rusos']
  },
  rodillas_altas: {
    id: 'rodillas_altas',
    nombre: 'Rodillas altas',
    imagen: '',
    tecnica: 'Eleva rodillas a la altura de la cadera con ritmo ágil y braceo activo.',
    grupoMuscular: 'Cardio',
    etiquetas: ['sin_material', 'con_saltos', 'espacio_pequeno', 'pierna'],
    aliases: ['rodillas altas']
  },
  sprawl: {
    id: 'sprawl',
    nombre: 'Medio burpee (Sprawl)',
    imagen: '',
    tecnica: 'Manos al suelo, pies atrás a plancha firme y vuelve arriba sin flexión ni salto alto.',
    grupoMuscular: 'Cuerpo completo',
    etiquetas: ['sin_material', 'espacio_pequeno', 'pierna', 'tren_superior'],
    aliases: ['sprawl', 'medio burpee']
  },
  patinadores: {
    id: 'patinadores',
    nombre: 'Patinadores alternos',
    imagen: '',
    tecnica: 'Salta lateralmente de una pierna a otra controlando el aterrizaje.',
    grupoMuscular: 'Cardio y pierna',
    etiquetas: ['sin_material', 'con_saltos', 'espacio_pequeno', 'pierna'],
    aliases: ['patinadores']
  },
  walkout_flexion: {
    id: 'walkout_flexion',
    nombre: 'Walkout con flexión',
    imagen: '',
    tecnica: 'Camina con las manos hasta plancha, haz una flexión y vuelve con pies firmes.',
    grupoMuscular: 'Cuerpo completo',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'tren_superior'],
    aliases: ['walkout con flexion']
  },
  angeles_suelo: {
    id: 'angeles_suelo',
    nombre: 'Ángeles en el suelo',
    imagen: '',
    tecnica: 'Tumbado boca abajo, desliza brazos en arco amplio activando las escápulas.',
    grupoMuscular: 'Espalda y movilidad',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno'],
    aliases: ['angeles en el suelo']
  },
  paso_oso: {
    id: 'paso_oso',
    nombre: 'Paso del oso en sitio',
    imagen: '',
    tecnica: 'Rodillas a dos dedos del suelo bajo las caderas, espalda recta y core firme.',
    grupoMuscular: 'Core y hombros',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'isometrico', 'core', 'tren_superior'],
    aliases: ['bear crawl', 'paso del oso']
  },
  patadas_tijera: {
    id: 'patadas_tijera',
    nombre: 'Patadas de tijera (Flutter kicks)',
    imagen: '',
    tecnica: 'Piernas casi rectas con movimientos cortos y rápidos sin arquear la lumbar.',
    grupoMuscular: 'Core',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'core'],
    aliases: ['flutter kicks', 'patadas de tijera']
  },
  skipping_suave: {
    id: 'skipping_suave',
    nombre: 'Trote suave en el sitio',
    imagen: '',
    tecnica: 'Apoyo ligero de metatarso, hombros relajados y respiración fluida.',
    grupoMuscular: 'Cardio suave',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno', 'pierna'],
    aliases: ['trote suave']
  },
  caminar_suave: {
    id: 'caminar_suave',
    nombre: 'Caminata de recuperación',
    imagen: '',
    tecnica: 'Camina erguido recuperando el aire por la nariz antes del siguiente tramo.',
    grupoMuscular: 'Carrera / Recuperación',
    etiquetas: ['carrera', 'sin_material', 'silencioso'],
    aliases: ['caminar suave']
  },
  descanso: {
    id: 'descanso',
    nombre: 'Descanso',
    imagen: '',
    tecnica: 'Respira profundo, suelta tensión y prepárate para la siguiente ronda.',
    grupoMuscular: 'Recuperación',
    etiquetas: ['sin_material', 'silencioso', 'espacio_pequeno'],
    aliases: []
  }
};

/** Sustituciones limpias cuando el usuario activa filtros en "Adaptar hoy". */
export const RETOS_SUBSTITUTIONS = {
  sin_saltos: {
    burpees: 'walkout',
    jumping_jacks: 'skipping_suave',
    sentadilla_salto: 'sentadilla_lenta',
    zancada_salto: 'zancadas_atras',
    rodillas_altas: 'skipping_suave',
    patinadores: 'zancada_lateral',
    sprawl: 'walkout'
  },
  sin_apoyo: {
    fondos_silla: 'flexion_diamante',
    flexion_inclinada: 'flexiones'
  },
  evitar_pierna: {
    sentadillas: 'abdominales',
    sentadilla_lenta: 'dead_bug',
    sentadilla_pausa: 'superman',
    sentadilla_sumo: 'giros_rusos',
    sentadilla_pared: 'plancha_baja',
    sentadilla_salto: 'escaladores',
    zancadas_atras: 'crunch_bicicleta',
    zancada_salto: 'patadas_tijera',
    zancada_lateral: 'plancha_lateral',
    puente_gluteo: 'superman',
    puente_una_pierna: 'angeles_suelo',
    elevaciones_gemelo: 'hollow_hold',
    burpees: 'toques_hombro',
    sprawl: 'plancha_alta',
    jumping_jacks: 'angeles_suelo',
    rodillas_altas: 'crunch_bicicleta',
    patinadores: 'giros_rusos',
    skipping_suave: 'gato_vaca'
  },
  evitar_hombro_pecho: {
    flexiones: 'sentadillas',
    flexion_inclinada: 'sentadilla_lenta',
    flexion_diamante: 'puente_gluteo',
    flexion_pike: 'zancadas_atras',
    flexion_ancha: 'sentadilla_sumo',
    fondos_silla: 'puente_gluteo',
    burpees: 'sentadilla_lenta',
    sprawl: 'sentadillas',
    walkout: 'sentadilla_pausa',
    walkout_flexion: 'sentadilla_sumo',
    plancha_baja: 'dead_bug',
    plancha_alta: 'hollow_hold',
    plancha_lateral: 'giros_rusos',
    toques_hombro: 'crunch_bicicleta',
    escaladores: 'patadas_tijera',
    paso_oso: 'dead_bug'
  }
};

export function getRetoExercise(exerciseId) {
  return RETOS_EXERCISES[exerciseId] || null;
}

export function isBilateralRetoExercise(exercise) {
  return Array.isArray(exercise?.etiquetas) && exercise.etiquetas.includes('bilateral');
}

function safeRetoImageSource(source) {
  const value = String(source || '').trim();
  if (!value) return '';
  if (value.startsWith('data:image/')) return value;
  if (/^\.\/[a-zA-Z0-9_\-./]+$/.test(value) && !value.includes('..')) return value;
  if (typeof window !== 'undefined' && window.location?.href) {
    return imageSourceForApp(value);
  }
  return /^https?:\/\//i.test(value) ? value : '';
}

/**
 * Comprime una imagen elegida desde el dispositivo (máx. 900 px JPEG) para guardarla localmente.
 */
export function compressRetoExercisePhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      reject(new Error('Selecciona un archivo de imagen válido.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no contiene una imagen válida.'));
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

/**
 * Resuelve la foto del ejercicio priorizando:
 * 1) Foto propia subida en Retos (customPhotos o database.retosData.exercisePhotos).
 * 2) Catálogo general de la app (database.catalogoEjercicios) si el usuario ya tiene foto/GIF.
 * 3) Fotos subidas en Calistenia (database.calisteniaData.fotos).
 * 4) Ruta propia del diccionario (ej. ./src/modules/retos/img/burpees.webp).
 */
export function resolveRetoExerciseImage(exerciseOrId, database = {}, customPhotos = null) {
  const exercise = typeof exerciseOrId === 'string' ? getRetoExercise(exerciseOrId) : exerciseOrId;
  if (!exercise) return '';

  const ownPhoto = customPhotos?.[exercise.id] || database?.retosData?.exercisePhotos?.[exercise.id];
  if (ownPhoto) {
    const safeOwn = safeRetoImageSource(ownPhoto);
    if (safeOwn) return safeOwn;
  }

  const targets = [exercise.nombre, ...(exercise.aliases || [])]
    .map((v) => normalizeText(v))
    .filter(Boolean);

  const catalog = Array.isArray(database?.catalogoEjercicios) ? database.catalogoEjercicios : [];
  const sharedExPhotos = database?.appMediaFotos?.ejercicios || {};
  const photoFromCatalog = (item) => {
    const shared = sharedExPhotos?.[item?.id];
    const sharedImg = typeof shared === 'string' ? shared : (shared?.img1 || shared?.img2 || '');
    return sharedImg || item?.img1 || item?.img2 || '';
  };
  const withMedia = catalog.filter((item) => item && photoFromCatalog(item));
  for (const target of targets) {
    const exact = withMedia.find((item) => normalizeText(item.nombre) === target);
    if (exact) return safeRetoImageSource(photoFromCatalog(exact));
  }
  for (const target of targets) {
    if (target.length < 5) continue;
    const partial = withMedia.find((item) => {
      const cand = normalizeText(item.nombre);
      return cand && (cand.includes(target) || target.includes(cand));
    });
    if (partial) return safeRetoImageSource(photoFromCatalog(partial));
  }

  const calisteniaFotos = database?.calisteniaData?.fotos;
  const sharedCalPhotos = database?.appMediaFotos?.calistenia || {};
  for (const alias of exercise.aliases || []) {
    const shared = sharedCalPhotos?.[alias];
    const sharedImg = typeof shared === 'string' ? shared : (shared?.default || '');
    if (sharedImg) return safeRetoImageSource(sharedImg);
    if (calisteniaFotos?.[alias]) return safeRetoImageSource(calisteniaFotos[alias]);
  }

  return safeRetoImageSource(exercise.imagen || '');
}
