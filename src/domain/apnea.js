import { toLocalISODate } from './date.js';

export const APNEA_TYPES = ['CO2', 'O2'];

export function createApneaTable({ type, personalBestSeconds, intensity = 50, preparation = '4-6', preparationSeconds = 120 }) {
  if (!APNEA_TYPES.includes(type)) throw new Error('El tipo de tabla de apnea no es válido.');
  const timing = /^(\d+)-(\d+)$/.exec(preparation);
  if (preparation !== '0' && (!timing || timing.slice(1).some((value) => Number(value) < 1 || Number(value) > 20))) {
    throw new Error('El ritmo de preparación no es válido.');
  }
  const duration = Number(preparationSeconds);
  if (!Number.isInteger(duration) || duration < 0 || duration > 600) throw new Error('La preparación debe durar entre 0 y 600 segundos.');
  const pb = Math.max(15, Math.min(600, Number(personalBestSeconds) || 90));
  const pct = Math.max(30, Math.min(80, Number(intensity) || 50)) / 100;
  const rounds = Array.from({ length: 6 }, (_, index) => ({
    restSeconds: type === 'CO2' ? Math.max(15, 120 - index * 18) : 90,
    holdSeconds: type === 'CO2'
      ? Math.max(15, Math.round(pb * pct))
      : Math.max(15, Math.round(pb * (0.40 + index * 0.07)))
  }));
  return {
    type,
    personalBestSeconds: pb,
    intensity: Math.round(pct * 100),
    preparation,
    preparationSeconds: preparation === '0' ? 0 : duration,
    rounds
  };
}

export function createApneaSession({ type, elapsedSeconds, roundsCompleted, personalBestSeconds, preparation }, id, now = new Date()) {
  if (!APNEA_TYPES.includes(type) || !Number.isInteger(elapsedSeconds) || elapsedSeconds < 1) {
    throw new Error('La sesión de apnea no es válida.');
  }
  return {
    id,
    fecha: toLocalISODate(now),
    hora: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    disciplina: 'Apnea',
    subtipo: `Tabla ${type}`,
    nombre: `Apnea · Tabla ${type}`,
    minutos: Math.max(1, Math.round(elapsedSeconds / 60)),
    segundos: elapsedSeconds,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: `Rondas completadas: ${roundsCompleted || 0} · PB ${personalBestSeconds || 90}s · Preparación ${preparation || '4-6'}`
  };
}
