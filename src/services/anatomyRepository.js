/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra anatomy, segun el nombre del modulo.
 */
import {
  createAnatomyCard,
  normalizeAnatomyFields,
  readAnatomyData
} from '../domain/anatomy.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';

/** Guarda una tarjeta propia o registra los cambios de una tarjeta base. */
export function saveAnatomyCard(input, existingId = '') {
  const database = loadDatabase() ?? {};
  const { cards } = readAnatomyData(database);
  const fields = normalizeAnatomyFields(input);

  if (existingId) {
    const current = cards.find((card) => card.id === existingId);
    if (!current) throw new Error('La tarjeta anatómica que quieres editar ya no existe.');
    const custom = [...(database.anatomiaPersonalizadas ?? [])];
    const customIndex = custom.findIndex((card) => String(card.id) === existingId);
    if (customIndex >= 0) {
      custom[customIndex] = { ...custom[customIndex], ...fields };
      saveDatabase({ ...database, anatomiaPersonalizadas: custom });
    } else {
      const edits = { ...(database.anatomiaEditadas ?? {}), [existingId]: fields };
      saveDatabase({ ...database, anatomiaEditadas: edits });
    }
    return { ...current, ...fields };
  }

  const id = `anat_custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  if (cards.some((card) => card.id === id)) {
    throw new Error('No se pudo generar un identificador único para la tarjeta.');
  }
  const card = createAnatomyCard(fields, id);
  saveDatabase({
    ...database,
    anatomiaPersonalizadas: [card, ...(database.anatomiaPersonalizadas ?? [])]
  });
  return card;
}

/** Elimina una tarjeta propia u oculta una entrada base y quita sus datos asociados. */
export function deleteAnatomyCard(id) {
  const database = loadDatabase() ?? {};
  const { cards } = readAnatomyData(database);
  if (!cards.some((card) => card.id === id)) {
    throw new Error('La tarjeta anatómica que quieres eliminar ya no existe.');
  }

  const custom = [...(database.anatomiaPersonalizadas ?? [])];
  const customIndex = custom.findIndex((card) => String(card.id) === id);
  const hidden = new Set((database.anatomiaOcultas ?? []).map(String));
  if (customIndex >= 0) custom.splice(customIndex, 1);
  else hidden.add(id);

  const edits = { ...(database.anatomiaEditadas ?? {}) };
  const photos = { ...(database.anatomiaFotos ?? {}) };
  delete edits[id];
  delete photos[id];
  saveDatabase({
    ...database,
    anatomiaPersonalizadas: custom,
    anatomiaOcultas: [...hidden],
    anatomiaEditadas: edits,
    anatomiaFotos: photos
  });
}

/** Guarda una imagen local validada y limitada para evitar saturar el almacenamiento. */
export function saveAnatomyPhoto(id, dataUrl) {
  const database = loadDatabase() ?? {};
  const { cards } = readAnatomyData(database);
  if (!cards.some((card) => card.id === id)) {
    throw new Error('No se encontró la tarjeta a la que pertenece la imagen.');
  }
  if (typeof dataUrl !== 'string' || !/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(dataUrl)) {
    throw new Error('El archivo debe ser una imagen PNG, JPEG, WebP o GIF.');
  }
  if (dataUrl.length > 2800000) {
    throw new Error('La imagen supera el límite local de 2 MB.');
  }
  saveDatabase({
    ...database,
    anatomiaFotos: { ...(database.anatomiaFotos ?? {}), [id]: dataUrl }
  });
}

/** Cambia el estado de repaso de una ficha anatómica en la base local. */
/** Quita una imagen propia sin alterar el contenido ni el progreso de la ficha. */
export function removeAnatomyPhoto(id) {
  const database = loadDatabase() ?? {};
  const { cards } = readAnatomyData(database);
  if (!cards.some((card) => card.id === id)) throw new Error('No se encontró la tarjeta anatómica.');
  const photos = { ...(database.anatomiaFotos ?? {}) };
  if (!Object.hasOwn(photos, id)) return;
  delete photos[id];
  saveDatabase({ ...database, anatomiaFotos: photos });
}

export function setAnatomyStudyStatus(id, status) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('El identificador de la ficha anatómica no es válido.');
  }
  if (status !== 'dominado' && status !== 'repasar') {
    throw new Error('El estado de estudio anatómico no es válido.');
  }
  const database = loadDatabase() ?? {};
  const { cards } = readAnatomyData(database);
  if (!cards.some((card) => card.id === id)) {
    throw new Error('No se encontró la ficha anatómica cuyo progreso quieres cambiar.');
  }
  saveDatabase({
    ...database,
    anatomiaProgreso: { ...(database.anatomiaProgreso ?? {}), [id]: status }
  });
}
