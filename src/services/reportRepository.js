/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra report, seg?n el nombre del modulo.
 */
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { toLocalISODate } from '../domain/date.js';

/** A?ade add Weight Record; ofrece este comportamiento a las funcionalidades que lo reciben desde el registro central. */
export function addWeightRecord({ kg, date = new Date() }) {
  const value = Number(kg);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error('Introduce un peso mayor que cero.');
  }

  const database = loadDatabase() ?? {};
  const weights = database.pesos ?? [];
  if (!Array.isArray(weights)) {
    throw new Error('El campo local "pesos" no contiene una lista válida.');
  }
  weights.forEach((record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error('El historial local de peso contiene un registro no válido.');
    }
    const storedWeight = Number(record.kg);
    if (!Number.isFinite(storedWeight) || storedWeight <= 0) {
      throw new Error('El historial local de peso contiene un valor no válido.');
    }
  });

  const record = { fecha: toLocalISODate(date), kg: value };
  saveDatabase({ ...database, pesos: [...weights, record] });
  return record;
}
