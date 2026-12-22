/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra text, seg?n el nombre del modulo.
 */
/** Normaliza texto para comparar cadenas sin distinguir tildes ni mayúsculas. */
export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Comprueba que cada término de búsqueda aparezca en el texto normalizado. */
export function matchesSearch(text, query) {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  const normalizedText = normalizeText(text);
  return terms.every((term) => normalizedText.includes(term));
}
