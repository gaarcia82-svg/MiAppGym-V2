export function createHypopressiveTimeline(settings, exerciseCount, startIndex = 0) {
  const limits = {
    inhale: [1, 20], exhale: [2, 30], hold: [0, 30],
    recovery: [1, 60], cycles: [3, 4], reps: [1, 10]
  };
  for (const [key, [min, max]] of Object.entries(limits)) {
    if (!Number.isInteger(settings[key]) || settings[key] < min || settings[key] > max) {
      throw new Error('Introduce un número entero dentro de los límites indicados.');
    }
  }
  if (!Number.isInteger(exerciseCount) || !Number.isInteger(startIndex) || exerciseCount < 1 || startIndex < 0 || startIndex >= exerciseCount) {
    throw new Error('La secuencia de posturas no es válida.');
  }
  const timeline = [];
  for (let exerciseIndex = startIndex; exerciseIndex < exerciseCount; exerciseIndex += 1) {
    for (let repetition = 1; repetition <= settings.reps; repetition += 1) {
      for (let cycle = 1; cycle <= settings.cycles; cycle += 1) {
        timeline.push({ phase: 'inhale', duration: settings.inhale, exerciseIndex, repetition, cycle });
        timeline.push({ phase: 'exhale', duration: settings.exhale, exerciseIndex, repetition, cycle });
      }
      if (settings.hold > 0) timeline.push({ phase: 'vacuum', duration: settings.hold, exerciseIndex, repetition, cycle: settings.cycles });
      timeline.push({ phase: 'recovery', duration: settings.recovery, exerciseIndex, repetition, cycle: settings.cycles });
    }
  }
  return timeline;
}

export function hypopressiveRemainingMs(timeline, stepIndex, currentRemainingMs) {
  if (stepIndex >= timeline.length) return 0;
  return currentRemainingMs + timeline.slice(stepIndex + 1).reduce((sum, step) => sum + step.duration * 1000, 0);
}
