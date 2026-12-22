/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra anatomy, segun el nombre del modulo.
 */
export const ANATOMY_CARDS = [
  { id: 'anat_piriforme', nombre: 'Piriforme', nombreEn: 'Piriformis', region: 'Cadera', grupoApp: 'Cadena Posterior', origen: 'Cara anterior del sacro', insercion: 'Borde superior del trocánter mayor del fémur', funcion: 'Rotación externa, abducción y extensión de la cadera' },
  { id: 'anat_gluteo_menor', nombre: 'Glúteo menor', nombreEn: 'Gluteus minimus', region: 'Cadera', grupoApp: 'Cadena Posterior', origen: 'Superficie externa del ilion (entre líneas glúteas anterior e inferior)', insercion: 'Trocánter mayor del fémur', funcion: 'Abducción de cadera, rotación interna (fibras anteriores) y estabilidad en el plano frontal' },
  { id: 'anat_gluteo_medio', nombre: 'Glúteo medio', nombreEn: 'Gluteus medius', region: 'Cadera', grupoApp: 'Cadena Posterior', origen: 'Superficie externa del ilion (cresta ilíaca y fosa glútea)', insercion: 'Cara lateral del trocánter mayor del fémur', funcion: 'Abducción de cadera y estabilización de la pelvis al caminar o apoyar una pierna' },
  { id: 'anat_gluteo_mayor', nombre: 'Glúteo mayor', nombreEn: 'Gluteus maximus', region: 'Cadera', grupoApp: 'Cadena Posterior', origen: 'Cresta ilíaca posterior, sacro y cóccix', insercion: 'Tracto iliotibial y tuberosidad glútea del fémur', funcion: 'Extensión potente de la cadera y rotación externa' },
  { id: 'anat_psoas', nombre: 'Psoas ilíaco', nombreEn: 'Iliopsoas', region: 'Cadera', grupoApp: 'Pierna Anterior', origen: 'Vértebras T12–L5 y fosa ilíaca interna', insercion: 'Trocánter menor del fémur', funcion: 'Flexión potente de la cadera y estabilización lumbar' },
  { id: 'anat_aductores', nombre: 'Aductores de cadera', nombreEn: 'Hip Adductors', region: 'Cadera', grupoApp: 'Pierna Anterior', origen: 'Rama inferior del pubis e isquion', insercion: 'Línea áspera del fémur', funcion: 'Aducción de la pierna y control de la guardia cerrada en BJJ' },
  { id: 'anat_cuadriceps', nombre: 'Cuádriceps', nombreEn: 'Quadriceps femoris', region: 'Pierna', grupoApp: 'Pierna Anterior', origen: 'Espina ilíaca anteroinferior y diáfisis del fémur', insercion: 'Tuberosidad tibial mediante el tendón rotuliano', funcion: 'Extensión de la rodilla y flexión de cadera (recto femoral)' },
  { id: 'anat_isquios', nombre: 'Isquiotibiales', nombreEn: 'Hamstrings', region: 'Pierna', grupoApp: 'Cadena Posterior', origen: 'Tuberosidad isquiática de la pelvis', insercion: 'Cabeza del peroné y cara medial de la tibia', funcion: 'Extensión de cadera y flexión de rodilla' },
  { id: 'anat_soleo', nombre: 'Sóleo', nombreEn: 'Soleus', region: 'Pierna', grupoApp: 'Cadena Posterior', origen: 'Cara posterior de la tibia y cabeza del peroné', insercion: 'Calcáneo mediante el tendón de Aquiles', funcion: 'Flexión plantar del tobillo con rodilla flexionada y estabilidad postural' },
  { id: 'anat_gastrocnemio', nombre: 'Gastrocnemio (Gemelos)', nombreEn: 'Gastrocnemius', region: 'Pierna', grupoApp: 'Cadena Posterior', origen: 'Cóndilos medial y lateral del fémur', insercion: 'Calcáneo mediante el tendón de Aquiles', funcion: 'Flexión plantar potente del tobillo en carrera y saltos' },
  { id: 'anat_tibial', nombre: 'Tibial anterior', nombreEn: 'Tibialis anterior', region: 'Pierna', grupoApp: 'Pierna Anterior', origen: 'Cóndilo lateral y mitad superior de la tibia', insercion: 'Base del primer metatarsiano y cuneiforme medial', funcion: 'Dorsiflexión del pie y absorción de impacto al caminar' },
  { id: 'anat_pectoral', nombre: 'Pectoral mayor', nombreEn: 'Pectoralis major', region: 'Hombro y Pecho', grupoApp: 'Empuje', origen: 'Clavícula medial, esternón y cartílagos costales 1–6', insercion: 'Cresta del tubérculo mayor del húmero', funcion: 'Aducción horizontal, flexión y rotación interna del hombro' },
  { id: 'anat_deltoides', nombre: 'Deltoides', nombreEn: 'Deltoid', region: 'Hombro y Pecho', grupoApp: 'Empuje', origen: 'Clavícula lateral, acromion y espina de la escápula', insercion: 'Tuberosidad deltoidea del húmero', funcion: 'Abducción, flexión y extensión del hombro' },
  { id: 'anat_manguito', nombre: 'Manguito rotador', nombreEn: 'Rotator Cuff', region: 'Hombro y Pecho', grupoApp: 'Empuje', origen: 'Fosas supraespinosa, infraespinosa y subescapular', insercion: 'Tubérculos mayor y menor del húmero', funcion: 'Estabilización de la cabeza humeral y rotación externa/interna' },
  { id: 'anat_serrato', nombre: 'Serrato anterior', nombreEn: 'Serratus anterior', region: 'Hombro y Pecho', grupoApp: 'Empuje', origen: 'Superficie externa de costillas 1 a 8', insercion: 'Borde medial anterior de la escápula', funcion: 'Protracción y rotación superior de la escápula' },
  { id: 'anat_dorsal', nombre: 'Dorsal ancho', nombreEn: 'Latissimus dorsi', region: 'Espalda', grupoApp: 'Tracción', origen: 'Apófisis espinosas T7–L5, fascia toracolumbar y cresta ilíaca', insercion: 'Surco intertubercular del húmero', funcion: 'Extensión, aducción y rotación interna del hombro' },
  { id: 'anat_trapecio', nombre: 'Trapecio', nombreEn: 'Trapezius', region: 'Espalda', grupoApp: 'Tracción', origen: 'Hueso occipital, ligamento nucal y apófisis C7–T12', insercion: 'Clavícula lateral, acromion y espina de la escápula', funcion: 'Elevación, retracción y depresión escapular' },
  { id: 'anat_romboides', nombre: 'Romboides', nombreEn: 'Rhomboids', region: 'Espalda', grupoApp: 'Tracción', origen: 'Apófisis espinosas C7–T5', insercion: 'Borde medial de la escápula', funcion: 'Retracción y estabilización de las escápulas' },
  { id: 'anat_erectores', nombre: 'Erectores espinales', nombreEn: 'Erector spinae', region: 'Espalda', grupoApp: 'Cadena Posterior', origen: 'Sacro, cresta ilíaca y apófisis lumbares', insercion: 'Costillas y apófisis torácicas/cervicales', funcion: 'Extensión de la columna y postura erguida' },
  { id: 'anat_biceps', nombre: 'Bíceps braquial', nombreEn: 'Biceps brachii', region: 'Brazo', grupoApp: 'Tracción', origen: 'Tubérculo supraglenoideo y apófisis coracoides', insercion: 'Tuberosidad del radio', funcion: 'Flexión del codo y supinación del antebrazo' },
  { id: 'anat_triceps', nombre: 'Tríceps braquial', nombreEn: 'Triceps brachii', region: 'Brazo', grupoApp: 'Empuje', origen: 'Tubérculo infraglenoideo y húmero posterior', insercion: 'Olécranon del cúbito', funcion: 'Extensión del codo' },
  { id: 'anat_antebrazo', nombre: 'Flexores de antebrazo', nombreEn: 'Forearm Flexors', region: 'Brazo', grupoApp: 'Tracción', origen: 'Epicóndilo medial del húmero, cúbito y radio', insercion: 'Carpo y falanges de los dedos', funcion: 'Flexión de muñeca y fuerza de agarre (kimono/barra)' },
  { id: 'anat_recto', nombre: 'Recto abdominal', nombreEn: 'Rectus abdominis', region: 'Core y Cuello', grupoApp: 'Core / Facial / Cuello', origen: 'Sínfisis y cresta del pubis', insercion: 'Apófisis xifoides y cartílagos costales 5–7', funcion: 'Flexión de columna y control anti-extensión pélvica' },
  { id: 'anat_oblicuos', nombre: 'Oblicuos', nombreEn: 'Obliques', region: 'Core y Cuello', grupoApp: 'Core / Facial / Cuello', origen: 'Costillas inferiores y cresta ilíaca', insercion: 'Línea alba y cresta ilíaca', funcion: 'Rotación, inclinación y control anti-rotación del tronco' },
  { id: 'anat_transverso', nombre: 'Transverso del abdomen', nombreEn: 'Transversus abdominis', region: 'Core y Cuello', grupoApp: 'Core / Facial / Cuello', origen: 'Cartílagos costales 7–12, fascia toracolumbar y cresta ilíaca', insercion: 'Línea alba y cresta del pubis', funcion: 'Faja natural profunda de estabilización lumbar' },
  { id: 'anat_ecom', nombre: 'Esternocleidomastoideo', nombreEn: 'Sternocleidomastoid', region: 'Core y Cuello', grupoApp: 'Core / Facial / Cuello', origen: 'Manubrio del esternón y clavícula medial', insercion: 'Apófisis mastoides del hueso temporal', funcion: 'Flexión cervical bilateral y rotación contralateral' }
];

const CARD_FIELDS = ['nombre', 'nombreEn', 'region', 'origen', 'insercion', 'funcion'];

/** Valida y normaliza una tarjeta anatómica conservando sus campos adicionales. */
export function normalizeAnatomyCard(input, id = input?.id) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la tarjeta anatómica no son válidos.');
  }
  if ((typeof id !== 'string' && typeof id !== 'number') || !String(id).trim()) {
    throw new Error('El identificador de la tarjeta anatómica no es válido.');
  }
  const card = { ...input, id: String(id) };
  CARD_FIELDS.forEach((field) => {
    const value = card[field] === undefined || card[field] === null ? '' : card[field];
    if (typeof value !== 'string') throw new Error(`El campo "${field}" de la tarjeta debe ser texto.`);
    const normalized = value.trim();
    const maxLength = field === 'nombre' ? 100 : field === 'region' ? 80 : 1000;
    if (normalized.length > maxLength) throw new Error(`El campo "${field}" supera el límite de ${maxLength} caracteres.`);
    if (field === 'nombre' && !normalized) throw new Error('La tarjeta necesita un nombre.');
    if (field === 'region' && !normalized) throw new Error('La tarjeta necesita una región.');
    card[field] = normalized;
  });
  if (typeof card.grupoApp !== 'string' || !card.grupoApp.trim()) card.grupoApp = 'General';
  return card;
}

/** Une el atlas base con tarjetas propias, modificaciones, ocultaciones e imágenes locales. */
export function readAnatomyData(database) {
  const source = database ?? {};
  const custom = readCardList(source.anatomiaPersonalizadas, 'anatomiaPersonalizadas');
  const hidden = readIdList(source.anatomiaOcultas, 'anatomiaOcultas');
  const overrides = readObjectMap(source.anatomiaEditadas, 'anatomiaEditadas');
  const photos = readStringMap(source.anatomiaFotos, 'anatomiaFotos');
  const baseCards = ANATOMY_CARDS
    .filter((card) => !hidden.has(card.id))
    .map((card) => normalizeAnatomyCard({ ...card, ...(overrides[card.id] || {}) }, card.id));
  const cards = [...custom, ...baseCards];
  const ids = new Set();
  cards.forEach((card) => {
    if (ids.has(card.id)) throw new Error(`La tarjeta anatómica "${card.id}" está duplicada.`);
    ids.add(card.id);
  });
  Object.entries(photos).forEach(([id, photo]) => {
    if (!ids.has(id)) return;
    if (typeof photo !== 'string' || !photo.startsWith('data:image/')) {
      throw new Error(`La imagen local de la tarjeta "${id}" no es válida.`);
    }
  });
  return {
    cards,
    photos: Object.fromEntries(Object.entries(photos).filter(([id]) => ids.has(id)))
  };
}

/** Prepara los campos editables con valores seguros para una tarjeta nueva o existente. */
export function normalizeAnatomyFields(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const nameEn = source.nombreEn === undefined || source.nombreEn === null ? '' : source.nombreEn;
  if (typeof nameEn !== 'string' || nameEn.length > 120) {
    throw new Error('El nombre en inglés debe ser texto de hasta 120 caracteres.');
  }
  const card = normalizeAnatomyCard({
    nombre: source.nombre,
    nombreEn: nameEn.trim() || 'Tarjeta de repaso',
    region: source.region,
    origen: source.origen === undefined || source.origen === '' ? 'Sin especificar' : source.origen,
    insercion: source.insercion === undefined || source.insercion === '' ? 'Sin especificar' : source.insercion,
    funcion: source.funcion === undefined || source.funcion === '' ? 'Sin especificar' : source.funcion,
    grupoApp: source.grupoApp || 'General'
  }, 'anatomia-temporal');
  const { nombre, nombreEn: normalizedNameEn, region, origen, insercion, funcion } = card;
  return { nombre, nombreEn: normalizedNameEn, region, origen, insercion, funcion };
}

/** Crea una tarjeta propia con identificador y grupo de ejercicios coherentes. */
export function createAnatomyCard(input, id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('El identificador de la tarjeta anatómica no es válido.');
  }
  return {
    id,
    esPersonalizada: true,
    grupoApp: 'General',
    ...normalizeAnatomyFields(input)
  };
}

/** Valida una lista de tarjetas antes de fusionarla con las entradas base. */
function readCardList(value, field) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error(`El campo local "${field}" no contiene una lista válida.`);
  return value.map((card, index) => {
    try {
      return normalizeAnatomyCard(card);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`La tarjeta ${index + 1} de "${field}" no es válida: ${detail}`);
    }
  });
}

/** Valida la lista local de identificadores ocultos y elimina duplicados. */
function readIdList(value, field) {
  if (value === undefined || value === null) return new Set();
  if (!Array.isArray(value)) throw new Error(`El campo local "${field}" no contiene una lista válida.`);
  const ids = value.map((id) => {
    if ((typeof id !== 'string' && typeof id !== 'number') || !String(id).trim()) {
      throw new Error(`El campo local "${field}" contiene un identificador no válido.`);
    }
    return String(id);
  });
  return new Set(ids);
}

/** Valida el mapa local de ediciones sin perder sus claves adicionales. */
function readObjectMap(value, field) {
  if (value === undefined || value === null) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`El campo local "${field}" no contiene un objeto válido.`);
  }
  Object.entries(value).forEach(([id, record]) => {
    if (!id || !record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error(`El campo local "${field}" contiene un registro no válido.`);
    }
  });
  return value;
}

/** Valida que el mapa local de imágenes contenga referencias de texto. */
function readStringMap(value, field) {
  if (value === undefined || value === null) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`El campo local "${field}" no contiene un objeto válido.`);
  }
  Object.entries(value).forEach(([id, image]) => {
    if (!id || typeof image !== 'string') {
      throw new Error(`El campo local "${field}" contiene una imagen no válida.`);
    }
  });
  return value;
}
