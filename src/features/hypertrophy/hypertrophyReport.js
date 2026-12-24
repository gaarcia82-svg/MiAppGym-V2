/**
 * Pestaña "Informe" del módulo Hipertrofia (estética Leap Fitness):
 * Totales en azul, gráfico de barras semanal, tira "Esta semana",
 * siluetas anatómicas SVG frontal y trasera por frecuencia, Mi peso con gráfica y REGISTRO, e Historial.
 */
import { buildHypertrophyReport, formatVolumeCompact } from './hypertrophyDomain.js';
import { formatWorkoutClock } from '../../domain/workout.js';
import { createElement } from '../../ui/dom.js';
import { showToast } from '../../ui/toast.js';

function zoneFill(count, maxCount) {
  if (!count || !maxCount) return '#D1D5DB';
  const ratio = count / maxCount;
  if (ratio >= 0.7) return '#2B4EE6';
  if (ratio >= 0.35) return '#60A5FA';
  return '#BFDBFE';
}

function createFrontBodySvg(zoneCounts, maxCount) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 120 210');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Mapa muscular frontal');

  const base = '#E5E7EB';
  const add = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    svg.append(el);
    return el;
  };

  // Cabeza y cuello
  add('circle', { cx: 60, cy: 18, r: 11, fill: base });
  add('rect', { x: 55, y: 28, width: 10, height: 8, rx: 3, fill: base });
  // Torso silueta base
  add('path', { d: 'M38,40 L82,40 L76,104 L44,104 Z', fill: base });
  // Hombros
  const shFill = zoneFill(zoneCounts.shoulders, maxCount);
  add('ellipse', { cx: 33, cy: 48, rx: 9, ry: 11, fill: shFill });
  add('ellipse', { cx: 87, cy: 48, rx: 9, ry: 11, fill: shFill });
  // Pecho
  const chFill = zoneFill(zoneCounts.chest, maxCount);
  add('rect', { x: 41, y: 42, width: 18, height: 19, rx: 6, fill: chFill });
  add('rect', { x: 61, y: 42, width: 18, height: 19, rx: 6, fill: chFill });
  // Core / Abdomen
  const coreFill = zoneFill(zoneCounts.core, maxCount);
  add('rect', { x: 47, y: 64, width: 26, height: 34, rx: 6, fill: coreFill });
  // Bíceps / Brazos
  const biFill = zoneFill(zoneCounts.biceps, maxCount);
  add('rect', { x: 24, y: 58, width: 11, height: 28, rx: 5, fill: biFill });
  add('rect', { x: 85, y: 58, width: 11, height: 28, rx: 5, fill: biFill });
  add('rect', { x: 22, y: 88, width: 9, height: 28, rx: 4, fill: base });
  add('rect', { x: 89, y: 88, width: 9, height: 28, rx: 4, fill: base });
  // Cuádriceps
  const quadFill = zoneFill(zoneCounts.quads, maxCount);
  add('path', { d: 'M43,106 L58,106 L55,154 L41,154 Z', fill: quadFill });
  add('path', { d: 'M62,106 L77,106 L79,154 L65,154 Z', fill: quadFill });
  // Tibias / Gemelos frontales
  const calfFill = zoneFill(zoneCounts.calves, maxCount);
  add('rect', { x: 43, y: 158, width: 11, height: 42, rx: 5, fill: calfFill });
  add('rect', { x: 66, y: 158, width: 11, height: 42, rx: 5, fill: calfFill });

  return svg;
}

function createBackBodySvg(zoneCounts, maxCount) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 120 210');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Mapa muscular posterior');

  const base = '#E5E7EB';
  const add = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    svg.append(el);
    return el;
  };

  add('circle', { cx: 60, cy: 18, r: 11, fill: base });
  add('rect', { x: 55, y: 28, width: 10, height: 8, rx: 3, fill: base });
  add('path', { d: 'M38,40 L82,40 L76,104 L44,104 Z', fill: base });
  // Hombros posteriores
  const shFill = zoneFill(zoneCounts.shoulders, maxCount);
  add('ellipse', { cx: 33, cy: 48, rx: 9, ry: 11, fill: shFill });
  add('ellipse', { cx: 87, cy: 48, rx: 9, ry: 11, fill: shFill });
  // Espalda / Dorsales
  const backFill = zoneFill(zoneCounts.back, maxCount);
  add('path', { d: 'M41,41 L79,41 L73,82 L47,82 Z', fill: backFill });
  // Tríceps
  const triFill = zoneFill(zoneCounts.triceps, maxCount);
  add('rect', { x: 24, y: 58, width: 11, height: 28, rx: 5, fill: triFill });
  add('rect', { x: 85, y: 58, width: 11, height: 28, rx: 5, fill: triFill });
  add('rect', { x: 22, y: 88, width: 9, height: 28, rx: 4, fill: base });
  add('rect', { x: 89, y: 88, width: 9, height: 28, rx: 4, fill: base });
  // Glúteos
  const glutFill = zoneFill(zoneCounts.glutes, maxCount);
  add('ellipse', { cx: 51, cy: 98, rx: 10, ry: 11, fill: glutFill });
  add('ellipse', { cx: 69, cy: 98, rx: 10, ry: 11, fill: glutFill });
  // Isquios
  const hamFill = zoneFill(zoneCounts.hamstrings, maxCount);
  add('rect', { x: 43, y: 112, width: 14, height: 42, rx: 6, fill: hamFill });
  add('rect', { x: 63, y: 112, width: 14, height: 42, rx: 6, fill: hamFill });
  // Gemelos
  const calfFill = zoneFill(zoneCounts.calves, maxCount);
  add('ellipse', { cx: 49, cy: 175, rx: 7, ry: 19, fill: calfFill });
  add('ellipse', { cx: 71, cy: 175, rx: 7, ry: 19, fill: calfFill });

  return svg;
}

function createWeightChartSvg(weights) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 320 90');
  svg.setAttribute('class', 'hy-weight-chart');
  svg.setAttribute('preserveAspectRatio', 'none');

  if (!weights.length) return svg;

  const defs = document.createElementNS(ns, 'defs');
  const grad = document.createElementNS(ns, 'linearGradient');
  grad.setAttribute('id', 'hy-weight-area-grad');
  grad.setAttribute('x1', '0');
  grad.setAttribute('y1', '0');
  grad.setAttribute('x2', '0');
  grad.setAttribute('y2', '1');
  const s1 = document.createElementNS(ns, 'stop');
  s1.setAttribute('offset', '0%');
  s1.setAttribute('stop-color', '#2B4EE6');
  s1.setAttribute('stop-opacity', '0.26');
  const s2 = document.createElementNS(ns, 'stop');
  s2.setAttribute('offset', '100%');
  s2.setAttribute('stop-color', '#2B4EE6');
  s2.setAttribute('stop-opacity', '0');
  grad.append(s1, s2);
  defs.append(grad);
  svg.append(defs);

  const values = weights.map((w) => w.kg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.5, max - min);

  const pts = weights.map((w, idx) => {
    const x = weights.length === 1 ? 160 : (idx / (weights.length - 1)) * 304 + 8;
    const y = 76 - ((w.kg - min) / span) * 58;
    return [x, y];
  });

  if (pts.length === 1) {
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '8');
    line.setAttribute('x2', '312');
    line.setAttribute('y1', String(pts[0][1]));
    line.setAttribute('y2', String(pts[0][1]));
    line.setAttribute('stroke', '#2B4EE6');
    line.setAttribute('stroke-width', '2.5');
    svg.append(line);
  } else {
    const linePoints = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const areaPath = `M ${pts[0][0].toFixed(1)},86 L ${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L ')} L ${pts[pts.length - 1][0].toFixed(1)},86 Z`;

    const area = document.createElementNS(ns, 'path');
    area.setAttribute('d', areaPath);
    area.setAttribute('fill', 'url(#hy-weight-area-grad)');
    const poly = document.createElementNS(ns, 'polyline');
    poly.setAttribute('points', linePoints);
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', '#2B4EE6');
    poly.setAttribute('stroke-width', '2.8');
    poly.setAttribute('stroke-linecap', 'round');
    poly.setAttribute('stroke-linejoin', 'round');
    svg.append(area, poly);
  }

  return svg;
}

export function createHypertrophyReportController({ root, runAction, saveWeight, onUpdated }) {
  let period = 'week';

  // Modal de registro de peso
  const weightDialog = document.createElement('dialog');
  weightDialog.className = 'editor-dialog hy-sheet';
  weightDialog.setAttribute('aria-labelledby', 'hy-weight-dialog-title');
  const weightForm = document.createElement('form');
  const wHead = createElement('div', 'flex-between');
  const wTitle = createElement('h3', '', 'Registrar peso');
  wTitle.id = 'hy-weight-dialog-title';
  const wClose = createElement('button', 'btn-ghost-sm', '✕');
  wClose.type = 'button';
  wClose.addEventListener('click', () => weightDialog.close());
  wHead.append(wTitle, wClose);

  const wLabel = createElement('label', 'mt-1', 'Peso actual (kg)');
  const wInput = document.createElement('input');
  wInput.type = 'number';
  wInput.step = '0.1';
  wInput.min = '20';
  wInput.max = '350';
  wInput.required = true;
  wInput.placeholder = 'Ej. 84.6';
  wLabel.append(wInput);

  const wBtns = createElement('div', 'btn-row-2 mt-1');
  const wCancel = createElement('button', 'btn-outline-full', 'Cancelar');
  wCancel.type = 'button';
  wCancel.addEventListener('click', () => weightDialog.close());
  const wSubmit = createElement('button', 'btn-primary-full', 'Guardar peso');
  wSubmit.type = 'submit';
  wSubmit.style.background = '#2B4EE6';
  wBtns.append(wCancel, wSubmit);
  weightForm.append(wHead, wLabel, wBtns);
  weightDialog.append(weightForm);
  root.append(weightDialog);

  weightForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      saveWeight({ kg: Number(wInput.value) });
      weightDialog.close();
      showToast('✓ Peso registrado');
      onUpdated?.();
    });
  });

  // Modal de detalle de sesión / historial completo
  const historyDialog = document.createElement('dialog');
  historyDialog.className = 'editor-dialog hy-sheet';
  historyDialog.setAttribute('aria-labelledby', 'hy-history-dialog-title');
  const hHead = createElement('div', 'flex-between');
  const hTitle = createElement('h3', '', 'Detalle de entrenamiento');
  hTitle.id = 'hy-history-dialog-title';
  const hClose = createElement('button', 'btn-ghost-sm', '✕');
  hClose.type = 'button';
  hClose.addEventListener('click', () => historyDialog.close());
  hHead.append(hTitle, hClose);
  const hBody = createElement('div', 'list-stack mt-1');
  hBody.style.maxHeight = '62vh';
  hBody.style.overflowY = 'auto';
  historyDialog.append(hHead, hBody);
  root.append(historyDialog);

  function openSessionDetail(session) {
    hTitle.textContent = session.nombre || 'Entrenamiento';
    hBody.replaceChildren();
    hBody.append(
      createElement(
        'p',
        'muted',
        `${session.fecha || ''} ${session.hora || ''} · ${formatWorkoutClock(session.segundos || (session.minutos || 0) * 60)} · ${Math.round(Number(session.volumen) || 0).toLocaleString('es-ES')} kg`
      )
    );
    if (session.notas) hBody.append(createElement('p', '', session.notas));
    const exercises = Array.isArray(session.detalleEjercicios) ? session.detalleEjercicios : [];
    if (!exercises.length) {
      hBody.append(createElement('p', 'muted', 'Sin desglose de series guardado en esta sesión.'));
    } else {
      exercises.forEach((ex) => {
        const block = createElement('div', 'hy-card');
        block.style.marginBottom = '0';
        block.append(createElement('strong', '', `${ex.nombre}${ex.lado ? ` (${ex.lado})` : ''}`));
        if (ex.nota) block.append(createElement('small', 'muted', `Nota: ${ex.nota}`));
        const doneSets = (Array.isArray(ex.series) ? ex.series : []).filter((s) => s.done);
        if (!doneSets.length) {
          block.append(createElement('div', 'muted', 'Sin series completadas'));
        } else {
          doneSets.forEach((set, idx) => {
            const text = ex.tipo === 'tiempo'
              ? `Serie ${idx + 1}: ${set.reps} s`
              : `Serie ${idx + 1}: ${set.peso} kg × ${set.reps} reps`;
            block.append(createElement('div', '', text));
          });
        }
        hBody.append(block);
      });
    }
    historyDialog.showModal();
  }

  function openAllHistory(sessions) {
    hTitle.textContent = `Historial (${sessions.length})`;
    hBody.replaceChildren();
    if (!sessions.length) {
      hBody.append(createElement('p', 'muted', 'Todavía no tienes entrenamientos registrados.'));
    } else {
      sessions.forEach((session) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hy-picker-row catalog-row';
        btn.style.gridTemplateColumns = '1fr auto';
        const left = createElement('div', '');
        left.append(
          createElement('strong', '', session.nombre || 'Entrenamiento'),
          createElement(
            'div',
            'muted',
            `${session.fecha || ''} ${session.hora || ''} · ${formatWorkoutClock(session.segundos || (session.minutos || 0) * 60)} · ${Math.round(Number(session.volumen) || 0).toLocaleString('es-ES')} kg`
          )
        );
        btn.append(left, createElement('span', 'muted', '›'));
        btn.addEventListener('click', () => openSessionDetail(session));
        hBody.append(btn);
      });
    }
    historyDialog.showModal();
  }

  function render(container, database) {
    container.replaceChildren();
    const report = buildHypertrophyReport(database, { period });

    // 1. Tarjeta Total + Entrenamientos por semana
    const totalCard = createElement('section', 'hy-card');
    totalCard.append(createElement('h3', '', 'Total'));
    const kpiGrid = createElement('div', 'hy-kpi-grid');
    [
      ['Entrenamientos', String(report.totalWorkouts)],
      ['Tiempo (min)', String(report.totalMinutes)],
      ['Volumen (kg)', formatVolumeCompact(report.totalVolume)]
    ].forEach(([label, value]) => {
      const box = createElement('div', '');
      box.append(createElement('span', 'hy-kpi-label', label), createElement('span', 'hy-kpi-value', value));
      kpiGrid.append(box);
    });
    totalCard.append(kpiGrid, createElement('span', 'hy-kpi-label', 'Entrenamientos por semana'));

    const maxWeek = Math.max(1, ...report.weeklyBars.map((b) => b.count));
    const barChart = createElement('div', 'hy-bar-chart');
    report.weeklyBars.forEach((bar) => {
      const col = createElement('div', 'hy-bar-col');
      const fill = createElement('div', 'hy-bar-fill');
      fill.style.height = bar.count > 0 ? `${Math.max(16, Math.round((bar.count / maxWeek) * 86))}px` : '8px';
      if (bar.count === 0) fill.style.opacity = '0.25';
      fill.title = `${bar.label}: ${bar.count} entrenamientos`;
      col.append(fill, createElement('span', 'hy-bar-label', bar.label));
      barChart.append(col);
    });
    totalCard.append(barChart);

    // 2. Tarjeta "Esta semana"
    const weekCard = createElement('section', 'hy-card');
    weekCard.append(createElement('h3', '', 'Esta semana'));
    const strip = createElement('div', 'hy-week-strip');
    report.weekDays.forEach((d) => {
      const cell = createElement('div', `hy-week-day${d.isToday ? ' today' : ''}${d.trained ? ' trained' : ''}`);
      cell.append(createElement('span', '', d.label), createElement('strong', '', String(d.dayNumber)));
      strip.append(cell);
    });
    const weekKpis = createElement('div', 'btn-row-2');
    const todayBox = createElement('div', '');
    todayBox.append(createElement('span', 'hy-kpi-label', 'Hoy (min)'), createElement('span', 'hy-kpi-value', String(report.todayMinutes)));
    const avgBox = createElement('div', '');
    avgBox.append(createElement('span', 'hy-kpi-label', 'Media semanal (min)'), createElement('span', 'hy-kpi-value', String(report.weeklyAverageMinutes)));
    weekKpis.append(todayBox, avgBox);
    weekCard.append(strip, weekKpis);

    // 3. Mapa corporal "Frecuencia de ejercicio"
    const bodyCard = createElement('section', 'hy-card');
    const bodyHead = createElement('div', 'flex-between');
    bodyHead.append(createElement('h3', '', 'Frecuencia de ejercicio'));
    const periodSelect = document.createElement('select');
    periodSelect.className = 'hy-filter-select';
    periodSelect.append(
      new Option('Esta semana', 'week'),
      new Option('Últimos 30 días', 'month'),
      new Option('Todo', 'all')
    );
    periodSelect.value = period;
    periodSelect.addEventListener('change', () => {
      period = periodSelect.value;
      render(container, database);
    });
    bodyHead.append(periodSelect);

    const mapWrap = createElement('div', 'hy-body-map');
    mapWrap.append(
      createFrontBodySvg(report.zoneCounts, report.maxZoneCount),
      createBackBodySvg(report.zoneCounts, report.maxZoneCount)
    );
    const legend = createElement('div', 'hy-legend-bar');
    legend.append(createElement('span', '', 'Alta'), createElement('div', 'hy-legend-gradient'), createElement('span', '', 'Baja'));
    bodyCard.append(bodyHead, mapWrap, legend);

    // 4. Tarjeta "Mi peso"
    const weightCard = createElement('section', 'hy-card');
    const wRow = createElement('div', 'flex-between');
    const wLeft = createElement('div', '');
    wLeft.append(
      createElement('h3', '', 'Mi peso'),
      createElement('span', 'hy-kpi-label', 'Actual (kg)')
    );
    const currentVal = report.latestWeight ? report.latestWeight.kg.toFixed(1).replace('.', ',') : '--';
    const wNum = createElement('span', 'hy-kpi-value', currentVal);
    wLeft.append(wNum);
    if (report.weightDelta30d !== null) {
      const sign = report.weightDelta30d > 0 ? '+' : '';
      wLeft.append(createElement('small', 'muted', `Últimos 30 días: ${sign}${report.weightDelta30d.toFixed(1).replace('.', ',')} kg`));
    }
    const regBtn = createElement('button', 'hy-pill-primary', 'REGISTRO');
    regBtn.type = 'button';
    regBtn.addEventListener('click', () => {
      wInput.value = report.latestWeight ? String(report.latestWeight.kg) : '';
      weightDialog.showModal();
    });
    wRow.append(wLeft, regBtn);
    weightCard.append(wRow);
    if (report.weights.length) {
      weightCard.append(createWeightChartSvg(report.weights));
    } else {
      weightCard.append(createElement('p', 'muted mt-1', 'Pulsa REGISTRO para añadir tu primer pesaje.'));
    }

    // 5. Tarjeta "Historial"
    const histCard = createElement('section', 'hy-card');
    const histHead = createElement('div', 'flex-between');
    histHead.append(createElement('h3', '', 'Historial'));
    const allBtn = createElement('button', 'hy-link-btn', 'Ver todos');
    allBtn.type = 'button';
    allBtn.addEventListener('click', () => openAllHistory(report.recentSessions));
    histHead.append(allBtn);
    histCard.append(histHead);

    if (!report.recentSessions.length) {
      histCard.append(createElement('p', 'muted', 'Cuando completes un entrenamiento de Hipertrofia aparecerá aquí.'));
    } else {
      report.recentSessions.slice(0, 4).forEach((session) => {
        const row = createElement('div', 'hy-preview-row');
        row.style.cursor = 'pointer';
        const left = createElement('div', '');
        left.append(
          createElement('strong', '', session.nombre || 'Entrenamiento'),
          createElement(
            'div',
            'muted',
            `${session.fecha || ''} · ${formatWorkoutClock(session.segundos || (session.minutos || 0) * 60)} · ${Math.round(Number(session.volumen) || 0).toLocaleString('es-ES')} kg`
          )
        );
        row.append(left, createElement('span', 'hy-link-btn', 'Detalle ›'));
        row.addEventListener('click', () => openSessionDetail(session));
        histCard.append(row);
      });
    }

    container.append(totalCard, weekCard, bodyCard, weightCard, histCard);
  }

  return {
    render,
    destroy() {
      weightDialog.remove();
      historyDialog.remove();
    }
  };
}
