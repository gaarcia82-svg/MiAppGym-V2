/**
 * Puente de bajo acoplamiento entre Estiramientos (68 ejercicios) y Anatomía (93 tarjetas).
 * Normaliza texto (sin tildes/mayúsculas) y resuelve sinónimos anatómicos en ambos sentidos.
 */
import { ANATOMY_CARDS, readAnatomyData } from '../../domain/anatomy.js';
import { normalizeText } from '../../domain/text.js';
import { resolverFotoApp } from '../../services/appMediaAndSync.js';
import { ESTIRAMIENTOS_CATALOGO } from './estiramientosCatalogo.js';
import { getAllEstiramientos, loadEstiramientosState } from './estiramientosStorage.js';

/**
 * Grupos de equivalencias anatómicas en español (sin tildes ni mayúsculas).
 * Si un nombre normalizado coincide con una clave, puede enlazarse con cualquiera de sus equivalentes.
 */
const SYNONYM_MAP = {
  // Cuello y tronco
  escalenos: ['musculos escalenos', 'escalenos'],
  'musculos escalenos': ['escalenos', 'musculos escalenos'],
  romboides: ['romboides mayor y menor', 'romboides'],
  'romboides mayor y menor': ['romboides', 'romboides mayor y menor'],
  'recto del abdomen': ['recto abdominal', 'recto del abdomen'],
  'recto abdominal': ['recto del abdomen', 'recto abdominal'],
  oblicuos: ['oblicuo externo del abdomen', 'oblicuo interno del abdomen', 'oblicuo externo', 'oblicuo interno'],
  'oblicuo externo': ['oblicuo externo del abdomen', 'oblicuos'],
  'oblicuo externo del abdomen': ['oblicuo externo', 'oblicuos'],
  'oblicuo interno': ['oblicuo interno del abdomen', 'oblicuos'],
  'oblicuo interno del abdomen': ['oblicuo interno', 'oblicuos'],

  // Antebrazo y mano
  'palmar mayor': ['flexor radial del carpo', 'palmar mayor'],
  'flexor radial del carpo': ['palmar mayor', 'flexor radial del carpo'],
  'flexores de los dedos': ['flexor superficial de los dedos', 'flexor profundo de los dedos', 'flexores de los dedos'],
  'flexor superficial de los dedos': ['flexores de los dedos', 'flexor superficial de los dedos'],
  'flexor profundo de los dedos': ['flexores de los dedos', 'flexor profundo de los dedos'],
  'extensores de los dedos': ['extensor comun de los dedos', 'extensores de los dedos'],
  'extensor comun de los dedos': ['extensores de los dedos', 'extensor comun de los dedos'],

  // Cadera, glúteo y muslo
  piramidal: ['piriforme', 'piramidal'],
  piriforme: ['piramidal', 'piriforme'],
  psoas: ['psoas mayor', 'iliaco', 'psoas iliaco'],
  'psoas iliaco': ['psoas mayor', 'iliaco', 'psoas'],
  'psoas mayor': ['psoas iliaco', 'psoas', 'psoas mayor'],
  iliaco: ['psoas iliaco', 'psoas', 'iliaco'],
  gluteo: ['gluteo mayor', 'gluteo medio', 'gluteo menor', 'gluteo'],
  'gluteo mayor': ['gluteo', 'gluteo mayor'],
  'gluteo medio': ['gluteo', 'gluteo medio'],
  'gluteo menor': ['gluteo', 'gluteo menor'],
  aductores: ['aductor mayor', 'aductor largo', 'aductor corto', 'gracil', 'pectineo'],
  'aductor mayor': ['aductores', 'aductor mayor'],
  'aductor largo': ['aductores', 'aductor largo'],
  'aductor corto': ['aductores', 'aductor corto'],
  cuadriceps: ['recto femoral', 'vasto medial', 'vasto lateral', 'vasto intermedio', 'cuadriceps'],
  'recto femoral': ['cuadriceps', 'recto femoral'],
  'vasto medial': ['cuadriceps', 'vasto medial'],
  'vasto lateral': ['cuadriceps', 'vasto lateral'],
  'vasto intermedio': ['cuadriceps', 'vasto intermedio'],
  isquiotibiales: [
    'biceps femoral',
    'biceps femoral cabeza larga',
    'biceps femoral cabeza corta',
    'semitendinoso',
    'semimembranoso',
    'isquiotibiales'
  ],
  'biceps femoral': ['biceps femoral cabeza larga', 'biceps femoral cabeza corta', 'isquiotibiales'],
  'biceps femoral cabeza larga': ['biceps femoral', 'isquiotibiales'],
  'biceps femoral cabeza corta': ['biceps femoral', 'isquiotibiales'],
  semitendinoso: ['isquiotibiales', 'semitendinoso'],
  semimembranoso: ['isquiotibiales', 'semimembranoso'],

  // Pierna y pie
  gemelos: ['gastrocnemio gemelos', 'gastrocnemio', 'gemelos'],
  gastrocnemio: ['gastrocnemio gemelos', 'gemelos', 'gastrocnemio'],
  'gastrocnemio gemelos': ['gastrocnemio', 'gemelos', 'gastrocnemio gemelos']
};

function cleanAnatomyKey(text) {
  return normalizeText(text)
    .replace(/[()·,./\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandKeys(text) {
  const base = cleanAnatomyKey(text);
  if (!base) return [];
  const keys = new Set([base]);
  const mapped = SYNONYM_MAP[base];
  if (mapped) mapped.forEach((alias) => keys.add(cleanAnatomyKey(alias)));

  // También quita paréntesis aclaratorios para buscar el núcleo (ej. "gastrocnemio (gemelos)" -> "gastrocnemio")
  const withoutParens = cleanAnatomyKey(String(text || '').replace(/\([^)]*\)/g, ' '));
  if (withoutParens && withoutParens !== base) {
    keys.add(withoutParens);
    (SYNONYM_MAP[withoutParens] || []).forEach((alias) => keys.add(cleanAnatomyKey(alias)));
  }
  return [...keys];
}

function getAnatomySource(database = null) {
  try {
    if (database && typeof database === 'object') {
      return readAnatomyData(database);
    }
  } catch {
    // Respaldo seguro al catálogo base.
  }
  return { cards: ANATOMY_CARDS, photos: {} };
}

/**
 * Busca la tarjeta anatómica correspondiente a un nombre de músculo en español.
 * Devuelve la ficha enriquecida con la foto local si existe, o null si no hay coincidencia.
 */
export function buscarTarjetaMusculo(nombreMusculo, database = null) {
  const queryKeys = expandKeys(nombreMusculo);
  if (!queryKeys.length) return null;

  const { cards, photos } = getAnatomySource(database);
  const querySet = new Set(queryKeys);

  // 1) Coincidencia exacta o por sinónimo directo
  for (const card of cards) {
    const cardKeys = expandKeys(card.nombre);
    if (cardKeys.some((k) => querySet.has(k))) {
      return {
        ...card,
        imagen: resolverFotoApp({ database, modulo: 'anatomia', id: card.id, fotoFija: card.imagen || '', fotoLegada: photos?.[card.id] || '' })
      };
    }
  }

  // 2) Coincidencia exacta por nombre base sin paréntesis
  const baseQuery = cleanAnatomyKey(nombreMusculo);
  for (const card of cards) {
    const cardBase = cleanAnatomyKey(String(card.nombre || '').replace(/\([^)]*\)/g, ' '));
    if (cardBase && baseQuery && cardBase === baseQuery) {
      return {
        ...card,
        imagen: resolverFotoApp({ database, modulo: 'anatomia', id: card.id, fotoFija: card.imagen || '', fotoLegada: photos?.[card.id] || '' })
      };
    }
  }

  return null;
}

/**
 * Devuelve todos los estiramientos del catálogo asociados a un músculo de Anatomía.
 */
export function buscarEstiramientosPorMusculo(nombreMusculo, catalog = null) {
  const queryKeys = expandKeys(nombreMusculo);
  if (!queryKeys.length) return [];
  const querySet = new Set(queryKeys);
  const sourceCatalog = Array.isArray(catalog)
    ? catalog
    : getAllEstiramientos(loadEstiramientosState());

  return sourceCatalog.filter((ex) => {
    const rawNames = [
      ...(Array.isArray(ex.musculosAnatomia) ? ex.musculosAnatomia : []),
      ...String(ex.tecnico || '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
    ];
    for (const raw of rawNames) {
      const exKeys = expandKeys(raw);
      if (exKeys.some((k) => querySet.has(k))) return true;
    }
    return false;
  });
}

/**
 * Calcula estadísticas reales de enlace entre los 68 estiramientos y las 93 tarjetas de Anatomía.
 */
export function calcularCoberturaAnatomia(catalog = ESTIRAMIENTOS_CATALOGO, database = null) {
  const { cards } = getAnatomySource(database);
  let enlazados = 0;
  const musculosSinTarjeta = new Set();

  catalog.forEach((ex) => {
    const lista = Array.isArray(ex.musculosAnatomia) ? ex.musculosAnatomia : [];
    let hasMatch = false;
    lista.forEach((m) => {
      if (buscarTarjetaMusculo(m, database)) hasMatch = true;
      else musculosSinTarjeta.add(m);
    });
    if (hasMatch) enlazados += 1;
  });

  const tarjetasConEstiramientos = cards.filter((card) => buscarEstiramientosPorMusculo(card.nombre, catalog).length > 0).length;

  return {
    totalEstiramientos: catalog.length,
    enlazados,
    porcentaje: catalog.length ? Math.round((enlazados / catalog.length) * 1000) / 10 : 0,
    musculosSinTarjeta: [...musculosSinTarjeta],
    tarjetasConEstiramientos,
    totalTarjetas: cards.length
  };
}
