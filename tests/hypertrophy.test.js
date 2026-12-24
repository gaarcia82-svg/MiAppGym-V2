/**
 * Pruebas automatizadas del módulo Hipertrofia (1RM Epley, PRs, iniciales, planes e Informe).
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HYPERTROPHY_PLANS,
  buildHypertrophyReport,
  estimateOneRepMax,
  formatExerciseTitleWithEquipment,
  formatRoutineExerciseCompact,
  formatVolumeCompact,
  getHistoricalExerciseStats,
  getInitials,
  getRoutineBadgeColor,
  mapMuscleToBodyZone
} from '../src/features/hypertrophy/hypertrophyDomain.js';
import { createWorkoutRecord } from '../src/domain/workout.js';

test('calcula 1RM estimado con la fórmula de Epley y detecta mejor marca histórica', () => {
  assert.equal(estimateOneRepMax(70, 8), 88.7);
  assert.equal(estimateOneRepMax(100, 1), 100);
  assert.equal(estimateOneRepMax(0, 10), 0);

  const sessions = [
    {
      fecha: '2026-12-10',
      disciplina: 'Hipertrofia',
      detalleEjercicios: [
        {
          nombre: 'Press de banca',
          tipo: 'reps',
          series: [{ done: true, peso: 70, reps: 8 }, { done: true, peso: 75, reps: 6 }]
        }
      ]
    },
    {
      fecha: '2026-12-18',
      disciplina: 'Hipertrofia',
      detalleEjercicios: [
        {
          nombre: 'Press de banca',
          tipo: 'reps',
          series: [{ done: true, peso: 80, reps: 6 }]
        }
      ]
    }
  ];

  const stats = getHistoricalExerciseStats(sessions, 'Press de banca');
  assert.equal(stats.best1RM, 96);
  assert.equal(stats.maxWeight, 80);
  assert.equal(stats.history.length, 2);
});

test('genera iniciales, colores deterministas, vista compacta y planes predefinidos válidos', () => {
  assert.equal(getInitials('Gemini A'), 'GA');
  assert.equal(getInitials('Bíceps y hombro'), 'BH');
  assert.equal(getInitials('Elevaciones T-W-Y'), 'ET');
  assert.equal(getRoutineBadgeColor('rut-1'), getRoutineBadgeColor('rut-1'));

  assert.equal(
    formatExerciseTitleWithEquipment({ nombre: 'Press de banca', equipo: 'Barra' }),
    'Press de banca · Barra'
  );
  assert.equal(
    formatRoutineExerciseCompact({ series: 3, reps: 8, tipo: 'reps' }),
    '3×8'
  );
  assert.equal(
    formatRoutineExerciseCompact({ series: 3, reps: 40, tipo: 'tiempo' }),
    '3×00:40'
  );
  assert.ok(HYPERTROPHY_PLANS.length >= 4);
  HYPERTROPHY_PLANS.forEach((plan) => {
    assert.ok(plan.nombre && plan.ejercicios.length >= 4);
  });
});

test('genera estadísticas reales de Informe: totales, semana, mapa muscular y variación de peso a 30 días', () => {
  const now = new Date(2026, 11, 24, 14, 0); // Jueves 24 dic 2026
  const db = {
    sesiones: [
      {
        id: 1,
        fecha: '2026-12-24',
        hora: '10:00',
        disciplina: 'Hipertrofia',
        nombre: 'Gemini A',
        minutos: 45,
        segundos: 2700,
        volumen: 6290,
        musculos: { Pecho: 6, Piernas: 4 }
      },
      {
        id: 2,
        fecha: '2026-12-21',
        hora: '09:30',
        disciplina: 'Hipertrofia',
        nombre: 'Gemini B',
        minutos: 55,
        segundos: 3300,
        volumen: 5400,
        musculos: { Espalda: 5, Hombros: 3 }
      }
    ],
    pesos: [
      { fecha: '2026-12-01', kg: 83.2 },
      { fecha: '2026-12-24', kg: 84.6 }
    ]
  };

  const report = buildHypertrophyReport(db, { period: 'week', now });
  assert.equal(report.totalWorkouts, 2);
  assert.equal(report.totalMinutes, 100);
  assert.equal(report.totalVolume, 11690);
  assert.equal(formatVolumeCompact(245600), '245.6K');
  assert.equal(report.todayMinutes, 45);
  assert.equal(report.weekDays.length, 7);
  assert.equal(report.weekDays.find((d) => d.isToday)?.label, 'Jue');
  assert.equal(report.zoneCounts.chest, 6);
  assert.equal(report.zoneCounts.back, 5);
  assert.equal(report.zoneCounts.quads, 4);
  assert.equal(report.latestWeight.kg, 84.6);
  assert.equal(report.weightDelta30d, 1.4);
  assert.equal(mapMuscleToBodyZone('Cuádriceps'), 'quads');
});

test('guarda notas rápidas por ejercicio en el historial sin romper la compatibilidad de createWorkoutRecord', () => {
  const record = createWorkoutRecord({
    name: 'Gemini A',
    elapsedSeconds: 120,
    exercises: [
      {
        nombre: 'Press de banca',
        musculo: 'Pecho',
        modo: 'bilateral',
        routineGroup: { note: 'Subir 2,5 kg la próxima vez' },
        sets: [{ done: true, peso: 70, reps: 8 }]
      }
    ]
  }, new Date(2026, 11, 24, 12, 0));

  assert.equal(record.detalleEjercicios[0].nota, 'Subir 2,5 kg la próxima vez');
  assert.equal(record.volumen, 560);
});
