/**
 * Funciones compartidas para registrar sesiones en la base de actividad.
 */
/** Valida y antepone una sesión sin modificar el resto de la base local. */
export function prependActivitySession(database, session) {
  const sessions = database.sesiones ?? [];
  if (!Array.isArray(sessions)) {
    throw new Error('El campo local "sesiones" no contiene una lista válida.');
  }
  sessions.forEach((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error(`La sesión local ${index + 1} no es válida.`);
    }
  });
  return [session, ...sessions];
}
