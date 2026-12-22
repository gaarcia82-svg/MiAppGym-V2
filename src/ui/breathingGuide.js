export function drawBreathingGuide(canvas, progress) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { width, height } = canvas;
  const points = [
    { x: 35, y: height - 32 },
    { x: width * 0.28, y: 32 },
    { x: width * 0.52, y: 32 },
    { x: width * 0.76, y: height - 32 },
    { x: width - 35, y: height - 32 }
  ];
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#64748b';
  context.font = 'bold 12px sans-serif';
  context.fillText('INHALA', 50, height * 0.55);
  context.fillText('MANTÉN', width * 0.34, 22);
  context.fillText('EXHALA', width * 0.65, height * 0.55);
  context.fillText('PAUSA', width * 0.83, height - 12);
  context.strokeStyle = '#334155';
  context.lineWidth = 6;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
  context.stroke();
  const bounded = Math.min(1, Math.max(0, progress));
  const segment = Math.min(3, Math.floor(bounded * 4));
  const fraction = bounded >= 1 ? 1 : bounded * 4 - segment;
  const start = points[segment];
  const end = points[segment + 1];
  context.shadowColor = '#38bdf8';
  context.shadowBlur = 16;
  context.fillStyle = '#38bdf8';
  context.beginPath();
  context.arc(start.x + (end.x - start.x) * fraction, start.y + (end.y - start.y) * fraction, 10, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
}

export function breathingGuideProgress(phase, fraction) {
  const index = { inhale: 0, holdIn: 1, exhale: 2, holdOut: 3 }[phase];
  if (index === undefined) throw new Error('Fase respiratoria no válida.');
  return (index + Math.min(1, Math.max(0, fraction))) / 4;
}
