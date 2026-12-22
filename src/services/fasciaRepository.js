/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra fascia, segun el nombre del modulo.
 */
import { FASCIA_PRACTICAS, FASCIA_SESIONES } from '../data/fasciaCatalog.js';
import { toLocalISODate } from '../domain/date.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';

/** Comprueba y devuelve el bloque fasciaData sin descartar campos heredados. */
function readFasciaData(database) {
  const source = database.fasciaData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "fasciaData" no es válido.');
  }
  const favorites = source.favoritos ?? [];
  const entries = source.diario ?? [];
  if (!Array.isArray(favorites) || !Array.isArray(entries)) {
    throw new Error('Los favoritos o el diario local de Fascia no contienen listas válidas.');
  }
  return { ...source, favoritos: favorites, diario: entries };
}

/** Alterna una práctica favorita sin modificar fotos, diario ni autotest. */
export function toggleFasciaFavorite(practiceId) {
  if (!FASCIA_PRACTICAS.some((practice) => practice.id === practiceId)) {
    throw new Error('La práctica de Fascia seleccionada no existe.');
  }
  const database = loadDatabase() ?? {};
  const fasciaData = readFasciaData(database);
  const favorites = fasciaData.favoritos.includes(practiceId)
    ? fasciaData.favoritos.filter((id) => id !== practiceId)
    : [...fasciaData.favoritos, practiceId];
  saveDatabase({ ...database, fasciaData: { ...fasciaData, favoritos: favorites } });
  return favorites;
}

/** Registra una práctica o sesión fascial en el diario local heredado. */
export function saveFasciaEntry(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del registro de Fascia no son válidos.');
  }
  const practice = input.practiceId
    ? FASCIA_PRACTICAS.find((item) => item.id === input.practiceId)
    : null;
  const session = input.sessionId
    ? FASCIA_SESIONES.find((item) => item.id === input.sessionId)
    : null;
  if ((!practice && !session) || (practice && session)) {
    throw new Error('Selecciona una práctica o sesión de Fascia válida.');
  }
  const pre = Number(input.pre);
  const post = Number(input.post);
  if (!Number.isInteger(pre) || pre < 0 || pre > 10 || !Number.isInteger(post) || post < 0 || post > 10) {
    throw new Error('Las valoraciones de tensión deben estar entre 0 y 10.');
  }
  const notes = String(input.notas ?? '').trim();
  if (notes.length > 1000) throw new Error('Las notas no pueden superar los 1000 caracteres.');

  const database = loadDatabase() ?? {};
  const fasciaData = readFasciaData(database);
  const now = new Date();
  const entry = {
    id: `fd-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: now.getTime(),
    fecha: toLocalISODate(now),
    hora: now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    zona: practice?.zona ?? session.categoria,
    tipoTrabajo: practice ? practice.nombre : session.titulo,
    sensacion: String(input.sensacion ?? '').trim().slice(0, 160),
    pre,
    post,
    notas: notes,
    ...(practice ? { practiceId: practice.id } : { sessionId: session.id })
  };
  saveDatabase({ ...database, fasciaData: { ...fasciaData, diario: [entry, ...fasciaData.diario] } });
  return entry;
}

/** Elimina una entrada concreta y conserva el resto del diario y de fasciaData. */
export function deleteFasciaEntry(entryId) {
  const database = loadDatabase() ?? {};
  const fasciaData = readFasciaData(database);
  if (!fasciaData.diario.some((entry) => entry?.id === entryId)) {
    throw new Error('La entrada del diario de Fascia ya no existe.');
  }
  saveDatabase({
    ...database,
    fasciaData: { ...fasciaData, diario: fasciaData.diario.filter((entry) => entry.id !== entryId) }
  });
}
