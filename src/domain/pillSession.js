/** Construye el registro de sesión que comparten Agenda, Inicio e Informe para una píldora. */
export function createPillSession({ name, repetitions, minutes, seconds }, now = new Date(), id = null) {
  const resolvedId = id
    ?? globalThis.crypto?.randomUUID?.()
    ?? `pill-${now.getTime()}-${Math.random().toString(36).slice(2)}`;
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const elapsedSeconds = Number(seconds) || 0;
  const elapsedMinutes = Number(minutes) || 0;
  const reps = Number(repetitions) || 0;

  return {
    id: resolvedId,
    fecha: date,
    hora: time,
    disciplina: 'Píldora Rápida',
    subtipo: 'Descanso activo',
    nombre: elapsedSeconds ? `${name} · ${elapsedSeconds} s` : `${reps} ${name}`,
    minutos: elapsedMinutes,
    segundos: elapsedSeconds || elapsedMinutes * 60,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: elapsedSeconds ? `${elapsedSeconds} segundos durante un descanso activo.` : `${reps} repeticiones durante un descanso activo.`
  };
}
