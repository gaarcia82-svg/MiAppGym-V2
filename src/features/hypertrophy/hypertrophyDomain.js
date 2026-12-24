/**
 * Reglas puras y modelos de datos del módulo Hipertrofia (Leap Fitness style):
 * iniciales/colores, planes predefinidos, 1RM (Epley), PRs y analíticas de Informe.
 */
import { toLocalISODate } from '../../domain/date.js';
import { normalizeText } from '../../domain/text.js';
import { isTimedExercise } from '../../domain/workout.js';

const AVATAR_COLORS = [
  '#EF5350', // coral
  '#29B6F6', // azul cielo
  '#FB8C00', // naranja
  '#2B4EE6', // azul vibrante
  '#26A69A', // verde agua
  '#7E57C2', // violeta
  '#EC407A'  // magenta
];

export const HYPERTROPHY_EQUIPMENTS = [
  'Todos',
  'Barra',
  'Mancuerna',
  'Máquina',
  'Polea',
  'Banda',
  'Peso corporal',
  'Kettlebell',
  'Otro'
];

export const HYPERTROPHY_PLANS = [
  {
    id: 'plan-fullbody-3d',
    nombre: 'Full Body · 3 días',
    nivel: 'Intermedio',
    frecuencia: '3 días/sem',
    objetivo: 'Fuerza e hipertrofia equilibrada en todo el cuerpo.',
    ejercicios: [
      { nombre: 'Sentadilla con barra', musculo: 'Piernas', equipo: 'Barra', series: 3, reps: 8, peso: 60, descansoSeg: 120, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Press de banca', musculo: 'Pecho', equipo: 'Barra', series: 3, reps: 8, peso: 50, descansoSeg: 90, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Remo en polea baja', musculo: 'Espalda', equipo: 'Polea', series: 3, reps: 10, peso: 45, descansoSeg: 90, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Press militar con mancuernas', musculo: 'Hombros', equipo: 'Mancuerna', series: 3, reps: 10, peso: 14, descansoSeg: 75, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Curl de bíceps con barra', musculo: 'Bíceps', equipo: 'Barra', series: 3, reps: 12, peso: 20, descansoSeg: 60, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Plancha abdominal', musculo: 'Core', equipo: 'Peso corporal', series: 3, reps: 45, peso: 0, descansoSeg: 45, modo: 'tiempo', tipo: 'tiempo' }
    ]
  },
  {
    id: 'plan-torso-fuerza',
    nombre: 'Torso · Empuje y Tirón',
    nivel: 'Intermedio',
    frecuencia: '2 días/sem',
    objetivo: 'Volumen completo de pecho, espalda, hombro y brazos.',
    ejercicios: [
      { nombre: 'Press inclinado con mancuernas', musculo: 'Pecho', equipo: 'Mancuerna', series: 4, reps: 10, peso: 20, descansoSeg: 90, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Jalón al pecho en polea', musculo: 'Espalda', equipo: 'Polea', series: 4, reps: 10, peso: 50, descansoSeg: 90, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Remo con mancuerna', musculo: 'Espalda', equipo: 'Mancuerna', series: 3, reps: 10, peso: 22, descansoSeg: 75, modo: 'unilateral', tipo: 'reps', unilateral: true },
      { nombre: 'Elevaciones laterales', musculo: 'Hombros', equipo: 'Mancuerna', series: 3, reps: 15, peso: 8, descansoSeg: 60, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Extensión de tríceps en polea', musculo: 'Tríceps', equipo: 'Polea', series: 3, reps: 12, peso: 25, descansoSeg: 60, modo: 'bilateral', tipo: 'reps' }
    ]
  },
  {
    id: 'plan-pierna-gluteo',
    nombre: 'Pierna y Glúteo',
    nivel: 'Intermedio',
    frecuencia: '2 días/sem',
    objetivo: 'Cuádriceps, isquiosurales, glúteos y gemelos.',
    ejercicios: [
      { nombre: 'Peso muerto rumano', musculo: 'Isquios', equipo: 'Barra', series: 4, reps: 8, peso: 70, descansoSeg: 120, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Prensa de piernas', musculo: 'Cuádriceps', equipo: 'Máquina', series: 4, reps: 10, peso: 110, descansoSeg: 90, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Empuje de cadera (Hip Thrust)', musculo: 'Glúteos', equipo: 'Barra', series: 3, reps: 10, peso: 60, descansoSeg: 90, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Zancada búlgara', musculo: 'Piernas', equipo: 'Mancuerna', series: 3, reps: 10, peso: 12, descansoSeg: 75, modo: 'unilateral', tipo: 'reps', unilateral: true },
      { nombre: 'Elevación de talones', musculo: 'Gemelos', equipo: 'Máquina', series: 4, reps: 15, peso: 40, descansoSeg: 45, modo: 'bilateral', tipo: 'reps' }
    ]
  },
  {
    id: 'plan-brazos-hombro',
    nombre: 'Bíceps, Tríceps y Hombro',
    nivel: 'Todos',
    frecuencia: '1–2 días/sem',
    objetivo: 'Especialización de deltoides, manguito rotador y brazos.',
    ejercicios: [
      { nombre: 'Rotadores externos con banda', musculo: 'Hombros', equipo: 'Banda', series: 3, reps: 12, peso: 0, descansoSeg: 45, modo: 'unilateral', tipo: 'reps', unilateral: true },
      { nombre: 'Elevaciones T-W-Y', musculo: 'Hombros', equipo: 'Peso corporal', series: 3, reps: 40, peso: 0, descansoSeg: 60, modo: 'tiempo', tipo: 'tiempo' },
      { nombre: 'Press de hombros con mancuerna', musculo: 'Hombros', equipo: 'Mancuerna', series: 3, reps: 10, peso: 14, descansoSeg: 90, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Curl de bíceps con barra', musculo: 'Bíceps', equipo: 'Barra', series: 3, reps: 10, peso: 22, descansoSeg: 60, modo: 'bilateral', tipo: 'reps' },
      { nombre: 'Fondos entre bancos', musculo: 'Tríceps', equipo: 'Peso corporal', series: 3, reps: 12, peso: 0, descansoSeg: 60, modo: 'bilateral', tipo: 'reps' }
    ]
  }
];

/** Genera 2 iniciales limpias a partir de un nombre de rutina o ejercicio. */
export function getInitials(name, fallback = 'HY') {
  const words = String(name || '')
    .replace(/[·\-_/()]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  const significant = words.filter((w) => !['de', 'del', 'la', 'el', 'y', 'con', 'en'].includes(w.toLowerCase()));
  const source = significant.length >= 2 ? significant : words;
  return `${source[0][0] || ''}${source[1][0] || ''}`.toUpperCase();
}

/** Asigna un color de avatar determinista pero variado para cada rutina. */
export function getRoutineBadgeColor(seed = '') {
  const text = String(seed || '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/** Infiera el equipo probable si el ejercicio aún no trae campo `equipo` guardado. */
export function inferEquipment(exercise) {
  if (exercise?.equipo && String(exercise.equipo).trim()) return String(exercise.equipo).trim();
  const n = normalizeText(exercise?.nombre || '');
  if (n.includes('barra') || n.includes('banca') || n.includes('peso muerto')) return 'Barra';
  if (n.includes('mancuerna')) return 'Mancuerna';
  if (n.includes('polea') || n.includes('jalon') || n.includes('cuerda')) return 'Polea';
  if (n.includes('maquina') || n.includes('prensa') || n.includes('extension de piernas')) return 'Máquina';
  if (n.includes('banda') || n.includes('goma')) return 'Banda';
  if (n.includes('kettlebell') || n.includes('pesa rusa')) return 'Kettlebell';
  return '';
}

export function formatExerciseTitleWithEquipment(exercise) {
  const name = String(exercise?.nombre || 'Ejercicio').trim();
  const eq = inferEquipment(exercise);
  if (!eq || normalizeText(name).includes(normalizeText(eq))) return name;
  return `${name} · ${eq}`;
}

export function formatRoutineExerciseCompact(exercise) {
  const sets = Math.max(1, Number(exercise?.series) || 3);
  const reps = Math.max(1, Number(exercise?.reps) || (isTimedExercise(exercise) ? 40 : 10));
  if (isTimedExercise(exercise)) {
    const mins = Math.floor(reps / 60);
    const secs = reps % 60;
    return `${sets}×${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${sets}×${reps}`;
}

/** Fórmula de Epley para estimar el 1RM a partir de peso y repeticiones. */
export function estimateOneRepMax(weight, reps) {
  const w = Number(weight);
  const r = Number(reps);
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r <= 0) return 0;
  if (r === 1) return Math.round(w * 10) / 10;
  return Math.round((w * (1 + r / 30)) * 10) / 10;
}

/** Calcula el mejor 1RM histórico registrado en sesiones de Hipertrofia para un ejercicio. */
export function getHistoricalExerciseStats(sessions, exerciseName) {
  const target = normalizeText(exerciseName);
  if (!target || !Array.isArray(sessions)) {
    return { best1RM: 0, maxWeight: 0, history: [] };
  }
  let best1RM = 0;
  let maxWeight = 0;
  const byDate = new Map();

  sessions.forEach((session) => {
    if (!Array.isArray(session?.detalleEjercicios)) return;
    session.detalleEjercicios.forEach((item) => {
      const cleanName = String(item.nombre || '').replace(/\s*·\s*lado\s+(izquierdo|derecho)$/i, '').trim();
      if (normalizeText(cleanName) !== target) return;
      if (item.tipo === 'tiempo') return;
      let sessionMax1RM = 0;
      let sessionMaxWeight = 0;
      let sessionVolume = 0;
      (Array.isArray(item.series) ? item.series : []).forEach((set) => {
        if (!set?.done) return;
        const w = Number(set.peso) || 0;
        const r = Number(set.reps) || 0;
        const e1rm = estimateOneRepMax(w, r);
        if (e1rm > sessionMax1RM) sessionMax1RM = e1rm;
        if (w > sessionMaxWeight) sessionMaxWeight = w;
        sessionVolume += w * r;
      });
      if (sessionMax1RM > best1RM) best1RM = sessionMax1RM;
      if (sessionMaxWeight > maxWeight) maxWeight = sessionMaxWeight;
      if (sessionMax1RM > 0 || sessionVolume > 0) {
        const key = session.fecha || 'Sin fecha';
        const prev = byDate.get(key) || { fecha: key, oneRM: 0, maxWeight: 0, volume: 0 };
        byDate.set(key, {
          fecha: key,
          oneRM: Math.max(prev.oneRM, sessionMax1RM),
          maxWeight: Math.max(prev.maxWeight, sessionMaxWeight),
          volume: prev.volume + sessionVolume
        });
      }
    });
  });

  const history = [...byDate.values()].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-12);
  return { best1RM, maxWeight, history };
}

/** Devuelve los nombres de ejercicios usados más recientemente en sesiones de Hipertrofia. */
export function getRecentExerciseNames(sessions, limit = 8) {
  if (!Array.isArray(sessions)) return [];
  const seen = new Set();
  const recent = [];
  for (const session of sessions) {
    if (!Array.isArray(session?.detalleEjercicios)) continue;
    for (const item of session.detalleEjercicios) {
      const clean = String(item.nombre || '').replace(/\s*·\s*lado\s+(izquierdo|derecho)$/i, '').trim();
      const norm = normalizeText(clean);
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);
      recent.push(clean);
      if (recent.length >= limit) return recent;
    }
  }
  return recent;
}

/** Mapea cualquier nombre de grupo muscular del usuario a zonas anatómicas del mapa SVG. */
export function mapMuscleToBodyZone(muscleName) {
  const m = normalizeText(muscleName);
  if (!m) return 'core';
  if (m.includes('pech') || m.includes('pector')) return 'chest';
  if (m.includes('hombr') || m.includes('deltoid') || m.includes('trapec')) return 'shoulders';
  if (m.includes('bicep') || m.includes('antebraz')) return 'biceps';
  if (m.includes('tricep')) return 'triceps';
  if (m.includes('espald') || m.includes('dorsal') || m.includes('lumbar')) return 'back';
  if (m.includes('glut') || m.includes('cadera')) return 'glutes';
  if (m.includes('isquio') || m.includes('femoral')) return 'hamstrings';
  if (m.includes('gemel') || m.includes('pantorrill')) return 'calves';
  if (m.includes('cuadric') || m.includes('piern')) return 'quads';
  if (m.includes('abdom') || m.includes('core') || m.includes('oblic')) return 'core';
  return 'core';
}

export function formatVolumeCompact(volume) {
  const num = Number(volume) || 0;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return String(Math.round(num));
}

function getMondayOfWeek(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

/** Calcula todas las analíticas de la pestaña Informe de Hipertrofia (con datos reales). */
export function buildHypertrophyReport(database = {}, { period = 'week', now = new Date() } = {}) {
  const allSessions = Array.isArray(database?.sesiones) ? database.sesiones : [];
  const hypertrophySessions = allSessions.filter((s) => s && s.disciplina === 'Hipertrofia');
  const sourceSessions = hypertrophySessions.length ? hypertrophySessions : allSessions;

  const totalWorkouts = sourceSessions.length;
  const totalMinutes = sourceSessions.reduce((sum, s) => sum + (Number(s.minutos) || 0), 0);
  const totalVolume = sourceSessions.reduce((sum, s) => sum + (Number(s.volumen) || 0), 0);

  // Últimas 4 semanas (de lunes a domingo)
  const currentMonday = getMondayOfWeek(now);
  const weeklyBars = [];
  for (let w = 3; w >= 0; w -= 1) {
    const start = new Date(currentMonday.getFullYear(), currentMonday.getMonth(), currentMonday.getDate() - w * 7);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    const startIso = toLocalISODate(start);
    const endIso = toLocalISODate(end);
    const count = sourceSessions.filter((s) => s.fecha >= startIso && s.fecha <= endIso).length;
    const monthLabel = start.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '').toUpperCase();
    weeklyBars.push({
      label: `${start.getDate()} ${monthLabel}`,
      count,
      startIso,
      endIso
    });
  }

  // Tira "Esta semana" (Lun..Dom)
  const todayIso = toLocalISODate(now);
  const dayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const weekDays = [];
  let weekMinutes = 0;
  let todayMinutes = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(currentMonday.getFullYear(), currentMonday.getMonth(), currentMonday.getDate() + i);
    const iso = toLocalISODate(d);
    const daySessions = sourceSessions.filter((s) => s.fecha === iso);
    const mins = daySessions.reduce((sum, s) => sum + (Number(s.minutos) || 0), 0);
    weekMinutes += mins;
    if (iso === todayIso) todayMinutes = mins;
    weekDays.push({
      iso,
      label: dayLabels[i],
      dayNumber: d.getDate(),
      isToday: iso === todayIso,
      trained: daySessions.length > 0,
      minutes: mins
    });
  }

  // Media semanal de minutos (últimas 4 semanas activas o 4)
  const fourWeeksAgo = new Date(currentMonday.getFullYear(), currentMonday.getMonth(), currentMonday.getDate() - 21);
  const fourWeeksIso = toLocalISODate(fourWeeksAgo);
  const recentMinutes = sourceSessions
    .filter((s) => s.fecha >= fourWeeksIso)
    .reduce((sum, s) => sum + (Number(s.minutos) || 0), 0);
  const weeklyAverageMinutes = Math.round(recentMinutes / 4);

  // Frecuencia muscular filtrada por período ('week' | 'month' | 'all')
  let cutoffIso = '';
  if (period === 'week') {
    cutoffIso = toLocalISODate(currentMonday);
  } else if (period === 'month') {
    const monthAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
    cutoffIso = toLocalISODate(monthAgo);
  }
  const zoneCounts = {
    chest: 0,
    shoulders: 0,
    biceps: 0,
    triceps: 0,
    back: 0,
    core: 0,
    glutes: 0,
    quads: 0,
    hamstrings: 0,
    calves: 0
  };
  sourceSessions.forEach((session) => {
    if (cutoffIso && (!session.fecha || session.fecha < cutoffIso)) return;
    if (!session.musculos || typeof session.musculos !== 'object') return;
    Object.entries(session.musculos).forEach(([muscle, count]) => {
      const zone = mapMuscleToBodyZone(muscle);
      zoneCounts[zone] = (zoneCounts[zone] || 0) + (Number(count) || 0);
      if (normalizeText(muscle).includes('piern')) {
        zoneCounts.hamstrings += Math.round((Number(count) || 0) * 0.5);
        zoneCounts.glutes += Math.round((Number(count) || 0) * 0.5);
      }
    });
  });
  const maxZoneCount = Math.max(0, ...Object.values(zoneCounts));

  // Peso actual y variación últimos 30 días
  const weights = (Array.isArray(database?.pesos) ? database.pesos : [])
    .filter((w) => w && Number.isFinite(Number(w.kg)) && Number(w.kg) > 0)
    .map((w) => ({ fecha: String(w.fecha || ''), kg: Number(w.kg) }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const latestWeight = weights.length ? weights[weights.length - 1] : null;
  let weightDelta30d = null;
  if (latestWeight && weights.length >= 2) {
    const cutoff30 = toLocalISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30));
    const baseline = weights.find((w) => w.fecha >= cutoff30) || weights[0];
    if (baseline && baseline !== latestWeight) {
      weightDelta30d = Math.round((latestWeight.kg - baseline.kg) * 10) / 10;
    }
  }

  return {
    totalWorkouts,
    totalMinutes,
    totalVolume,
    weeklyBars,
    weekDays,
    weekMinutes,
    todayMinutes,
    weeklyAverageMinutes,
    zoneCounts,
    maxZoneCount,
    weights: weights.slice(-16),
    latestWeight,
    weightDelta30d,
    recentSessions: sourceSessions.slice(0, 30)
  };
}
