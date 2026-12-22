import { createApneaSession } from '../domain/apnea.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { prependActivitySession } from './sessionRepository.js';

export function saveApneaSession(input) {
  const database = loadDatabase() ?? {};
  const session = createApneaSession(
    input,
    `apnea-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  );
  const personalBest = Number(input.personalBestSeconds);
  saveDatabase({
    ...database,
    ...(Number.isInteger(personalBest) && personalBest >= 15 && personalBest <= 600
      ? { apneaPB: personalBest }
      : {}),
    sesiones: prependActivitySession(database, session)
  });
  return session;
}
