/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra diary, segun el nombre del modulo.
 */
/** Valida y devuelve las entradas del diario sin modificar los datos locales. */
export function readDiaryEntries(database) {
  const entries = database?.diario;
  if (entries === undefined || entries === null) return [];
  if (!Array.isArray(entries)) {
    throw new Error('El campo local "diario" no contiene una lista válida.');
  }
  entries.forEach((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error('El diario local contiene una entrada no válida.');
    }
  });
  return entries;
}
