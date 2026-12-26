/**
 * Reproductor unificado de Estiramientos:
 * sirve para 1 ejercicio individual, una rutina completa o una sesión de deporte.
 * Incluye bilateral automático (Izquierda → 5 s cambio → Derecha), modo PNF de 3 fases
 * y guía por voz mediante el servicio compartido voiceCoach.js.
 */
import {
  ESTIRAMIENTOS_CATALOGO,
  formatFuenteBadge,
  getEstiramientoById,
  tipoLabel
} from './estiramientosCatalogo.js';
import { BILATERAL_SWITCH_SECONDS, formatEstiramientoClock } from './estiramientosRutinas.js';
import { compressEstiramientoPhoto, resolveEstiramientoImage } from './estiramientosStorage.js';
import { createVoiceCoach } from '../../services/voiceCoach.js';
import { createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

/** Divide una duración PNF en las 3 fases exactas (10 s / 5 s / 15 s para 30 s, proporcional si cambia). */
export function buildPnfPhases(totalSeconds) {
  const safe = Math.max(12, Math.round(Number(totalSeconds) || 30));
  if (safe === 30) {
    return [
      { id: 'pnf-1', numero: 1, titulo: '1. Estira suave', duracionSeg: 10, voz: 'Fase 1: estira suave', color: '#2B4EE6' },
      { id: 'pnf-2', numero: 2, titulo: '2. Contrae suave sin mover', duracionSeg: 5, voz: 'Fase 2: contrae suave sin mover', color: '#D97706' },
      { id: 'pnf-3', numero: 3, titulo: '3. Suelta y profundiza', duracionSeg: 15, voz: 'Fase 3: suelta y profundiza', color: '#16A34A' }
    ];
  }
  const p1 = Math.max(4, Math.round(safe * (10 / 30)));
  const p2 = Math.max(3, Math.round(safe * (5 / 30)));
  const p3 = Math.max(5, safe - p1 - p2);
  return [
    { id: 'pnf-1', numero: 1, titulo: '1. Estira suave', duracionSeg: p1, voz: 'Fase 1: estira suave', color: '#2B4EE6' },
    { id: 'pnf-2', numero: 2, titulo: '2. Contrae suave sin mover', duracionSeg: p2, voz: 'Fase 2: contrae suave sin mover', color: '#D97706' },
    { id: 'pnf-3', numero: 3, titulo: '3. Suelta y profundiza', duracionSeg: p3, voz: 'Fase 3: suelta y profundiza', color: '#16A34A' }
  ];
}

/**
 * Construye la cola cronológica completa de bloques ejecutables a partir de [{ id, duracionSeg }].
 * Expande automáticamente ejercicios bilaterales (izquierdo -> 5s cambio -> derecho)
 * y ejercicios PNF en sus 3 fases guiadas.
 */
export function buildEstiramientosQueue(items = [], catalog = ESTIRAMIENTOS_CATALOGO) {
  const queue = [];
  const validItems = items
    .map((entry) => {
      const ex = getEstiramientoById(entry.id, catalog);
      if (!ex) return null;
      return {
        exercise: ex,
        duracionSeg: Math.max(5, Math.round(Number(entry.duracionSeg ?? ex.duracionBaseSeg ?? 30)))
      };
    })
    .filter(Boolean);

  const totalLogical = validItems.length;

  const pushSideSteps = (exercise, duracionSeg, logicalIndex, sideLabel) => {
    if (exercise.tipo === 'pnf') {
      const phases = buildPnfPhases(duracionSeg);
      phases.forEach((phase) => {
        queue.push({
          kind: 'stretch',
          exercise,
          logicalIndex,
          totalLogical,
          side: sideLabel,
          pnfPhase: phase,
          duracionSeg: phase.duracionSeg,
          avisoVoz: phase.numero === 1
            ? `${exercise.nombre}${sideLabel ? `, ${sideLabel}` : ''}. ${phase.voz}`
            : phase.voz
        });
      });
    } else {
      queue.push({
        kind: 'stretch',
        exercise,
        logicalIndex,
        totalLogical,
        side: sideLabel,
        pnfPhase: null,
        duracionSeg,
        avisoVoz: `${exercise.nombre}${sideLabel ? `, ${sideLabel}` : ''}. ${duracionSeg} segundos`
      });
    }
  };

  validItems.forEach(({ exercise, duracionSeg }, idx) => {
    const logicalIndex = idx + 1;
    if (exercise.bilateral) {
      pushSideSteps(exercise, duracionSeg, logicalIndex, 'Lado izquierdo');
      queue.push({
        kind: 'switch',
        exercise,
        logicalIndex,
        totalLogical,
        side: 'Cambio de lado',
        pnfPhase: null,
        duracionSeg: BILATERAL_SWITCH_SECONDS,
        avisoVoz: 'Cambia de lado'
      });
      pushSideSteps(exercise, duracionSeg, logicalIndex, 'Lado derecho');
    } else {
      pushSideSteps(exercise, duracionSeg, logicalIndex, '');
    }
  });

  return queue;
}

export function createEstiramientosPlayer({
  root,
  runAction,
  getCatalog = () => ESTIRAMIENTOS_CATALOGO,
  getFotos = () => ({}),
  onSavePhoto = () => {},
  onComplete = () => {}
}) {
  const voiceCoach = createVoiceCoach();
  const overlay = createElement('section', 'es-player');
  overlay.hidden = true;
  overlay.setAttribute('aria-label', 'Reproductor de estiramientos');
  root.append(overlay);

  let session = null;
  let timerId = null;

  function clearTicker() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function currentStep() {
    if (!session) return null;
    return session.queue[session.stepIndex] || null;
  }

  function updateClockDom() {
    if (!session) return;
    const clockEl = overlay.querySelector('[data-es-clock]');
    if (clockEl) clockEl.textContent = formatEstiramientoClock(session.remainingSeg);
    const barEl = overlay.querySelector('[data-es-progress-fill]');
    if (barEl) {
      const donePct = session.queue.length
        ? Math.min(100, Math.round(((session.stepIndex + (1 - session.remainingSeg / Math.max(1, session.stepDurationSeg))) / session.queue.length) * 100))
        : 0;
      barEl.style.width = `${donePct}%`;
    }
  }

  function announceCurrentStep() {
    const step = currentStep();
    if (!step) return;
    voiceCoach.resetTimerCues();
    if (voiceCoach.enabled && step.avisoVoz) {
      voiceCoach.announcePhase(step.avisoVoz);
    } else {
      voiceCoach.playBeep('phase');
    }
  }

  function enterStep(index) {
    if (!session) return;
    if (index >= session.queue.length) {
      finishSession(true);
      return;
    }
    session.stepIndex = index;
    const step = currentStep();
    session.stepDurationSeg = step.duracionSeg;
    session.remainingSeg = step.duracionSeg;
    session.stepDeadline = Date.now() + step.duracionSeg * 1000;
    announceCurrentStep();
    renderPlayer();
  }

  function tick() {
    if (!session || session.paused || session.completed) return;
    const rem = Math.max(0, Math.ceil((session.stepDeadline - Date.now()) / 1000));
    if (rem === session.remainingSeg) return;
    const delta = Math.max(0, session.remainingSeg - rem);
    session.totalElapsedSeg += delta;
    session.remainingSeg = rem;
    updateClockDom();

    if (rem === 0) {
      enterStep(session.stepIndex + 1);
      return;
    }

    const step = currentStep();
    if (step?.kind === 'switch') {
      if (rem <= 3 && voiceCoach.enabled) {
        voiceCoach.speak(String(rem), { interrupt: false, fallbackBeep: 'countdown' });
      }
      return;
    }

    voiceCoach.onTimerTick({
      durationSeconds: session.stepDurationSeg,
      remainingSeconds: rem,
      enableMotivation: session.stepDurationSeg >= 40,
      countdownFrom: 10,
      minCountdownDuration: 10,
      excludeInitialSecond: true
    });
  }

  function startTicker() {
    clearTicker();
    timerId = setInterval(tick, 250);
  }

  function pauseSession() {
    if (!session || session.paused || session.completed) return;
    session.paused = true;
    session.remainingMs = Math.max(0, session.stepDeadline - Date.now());
    session.remainingSeg = Math.max(1, Math.ceil(session.remainingMs / 1000));
    clearTicker();
    voiceCoach.stop();
    renderPlayer();
  }

  function resumeSession() {
    if (!session || !session.paused || session.completed) return;
    session.paused = false;
    session.stepDeadline = Date.now() + Math.max(1000, session.remainingMs || session.remainingSeg * 1000);
    voiceCoach.unlockVoice({ silentSpeech: true });
    startTicker();
    renderPlayer();
  }

  function adjustCurrentSeconds(delta) {
    if (!session || session.completed) return;
    const nextRem = Math.max(5, Math.min(600, session.remainingSeg + delta));
    session.remainingSeg = nextRem;
    session.remainingMs = nextRem * 1000;
    session.stepDurationSeg = Math.max(session.stepDurationSeg, nextRem);
    if (!session.paused) {
      session.stepDeadline = Date.now() + nextRem * 1000;
    }
    voiceCoach.resetTimerCues();
    updateClockDom();
  }

  function skipToNextExercise() {
    if (!session || session.completed) return;
    const cur = currentStep();
    if (!cur) return;
    const nextDiffIdx = session.queue.findIndex(
      (item, idx) => idx > session.stepIndex && item.logicalIndex > cur.logicalIndex
    );
    if (nextDiffIdx === -1) {
      finishSession(true);
      return;
    }
    voiceCoach.stop();
    enterStep(nextDiffIdx);
  }

  function finishSession(completed = true) {
    if (!session) return;
    clearTicker();
    session.completed = true;
    session.paused = true;

    const summary = {
      titulo: session.titulo,
      duracionSeg: Math.max(1, session.totalElapsedSeg),
      totalEjercicios: session.totalLogical,
      completed,
      timestamp: Date.now()
    };

    if (completed) {
      if (voiceCoach.enabled) voiceCoach.announceFinish('Sesión de estiramientos completada, muy bien');
      else voiceCoach.playBeep('finish');
    } else {
      voiceCoach.stop();
    }

    renderCompletedSummary(summary);
    onComplete(summary);
  }

  function renderCompletedSummary(summary) {
    overlay.replaceChildren();
    const inner = createElement('div', 'es-player-inner');
    const card = createElement('article', 'es-hero-card');
    card.append(
      createElement('span', 'es-badge', 'Sesión completada'),
      createElement('h3', 'es-hero-name', `✨ ${summary.titulo}`),
      createElement('div', 'es-big-clock', formatEstiramientoClock(summary.duracionSeg)),
      createElement('p', 'muted', `${summary.totalEjercicios} ${summary.totalEjercicios === 1 ? 'ejercicio' : 'ejercicios'} completados`)
    );
    const doneBtn = createElement('button', 'es-btn-primary', 'Volver a Estiramientos');
    doneBtn.type = 'button';
    doneBtn.dataset.esPlayerAction = 'close-final';
    inner.append(card, doneBtn);
    overlay.append(inner);
  }

  function renderPlayer() {
    if (!session || session.completed) return;
    const step = currentStep();
    if (!step) return;
    const ex = step.exercise;
    const imgSrc = resolveEstiramientoImage(ex, getFotos());

    overlay.replaceChildren();
    const inner = createElement('div', 'es-player-inner');

    // Cabecera
    const top = createElement('header', 'es-player-top');
    const exitBtn = createElement('button', 'btn-ghost-sm', '← Salir');
    exitBtn.type = 'button';
    exitBtn.dataset.esPlayerAction = 'exit';

    const headCenter = createElement('div', '');
    headCenter.style.textAlign = 'center';
    headCenter.append(
      createElement('strong', '', session.titulo),
      createElement('div', 'muted', `Ejercicio ${step.logicalIndex} de ${step.totalLogical}${step.side ? ` · ${step.side}` : ''}`)
    );

    const voiceBtn = createElement('button', 'btn-ghost-sm', voiceCoach.enabled ? '🔊 Voz' : '🔇 Voz');
    voiceBtn.type = 'button';
    voiceBtn.dataset.esPlayerAction = 'toggle-voice';
    top.append(exitBtn, headCenter, voiceBtn);

    const progTrack = createElement('div', 'es-progress-track');
    const progFill = createElement('div', 'es-progress-fill');
    progFill.dataset.esProgressFill = 'true';
    progTrack.append(progFill);

    // Tarjeta principal
    const hero = createElement('article', 'es-hero-card');

    if (step.kind === 'switch') {
      const switchBanner = createElement('div', 'es-switch-banner', '🔄 Cambia al lado derecho · Prepárate');
      hero.append(switchBanner);
    }

    const mediaBox = createElement('div', 'es-hero-media');
    if (imgSrc) {
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = ex.nombre;
      img.addEventListener('error', () => {
        mediaBox.replaceChildren(
          createElement('span', 'es-camera-icon', '📷'),
          createElement('strong', '', formatFuenteBadge(ex.fuente)),
          createElement('small', 'muted', 'Sin foto cargada aún')
        );
      }, { once: true });
      mediaBox.append(img);
    } else {
      mediaBox.append(
        createElement('span', 'es-camera-icon', '📷'),
        createElement('strong', '', formatFuenteBadge(ex.fuente)),
        createElement('small', 'muted', 'Toca para añadir foto desde tu galería')
      );
    }

    // Permitir subir foto tocando el recuadro
    const hiddenFile = document.createElement('input');
    hiddenFile.type = 'file';
    hiddenFile.accept = 'image/*';
    hiddenFile.hidden = true;
    hiddenFile.addEventListener('change', () => {
      const file = hiddenFile.files?.[0];
      if (!file) return;
      runAction(async () => {
        const dataUrl = await compressEstiramientoPhoto(file);
        onSavePhoto(ex.id, dataUrl);
        renderPlayer();
      });
    });
    mediaBox.append(hiddenFile);
    mediaBox.addEventListener('click', () => hiddenFile.click());

    hero.append(mediaBox);

    const badges = createElement('div', 'es-badges');
    badges.style.justifyContent = 'center';
    badges.append(createElement('span', 'es-badge', tipoLabel(ex.tipo)));
    if (step.side) badges.append(createElement('span', 'es-badge es-badge-accent', step.side));
    hero.append(badges);

    hero.append(createElement('h3', 'es-hero-name', ex.nombre));
    if (ex.tecnico) hero.append(createElement('small', 'muted', `(${ex.tecnico})`));

    // Indicador de 3 fases en modo PNF
    if (ex.tipo === 'pnf' && step.pnfPhase) {
      const pnfStrip = createElement('div', 'es-pnf-strip');
      [
        [1, '1. Estira suave'],
        [2, '2. Contrae suave'],
        [3, '3. Suelta y profundiza']
      ].forEach(([num, label]) => {
        const pill = createElement('span', `es-pnf-step${step.pnfPhase.numero === num ? ' active' : ''}`, label);
        pnfStrip.append(pill);
      });
      hero.append(pnfStrip);
    }

    const clockEl = createElement('div', 'es-big-clock', formatEstiramientoClock(session.remainingSeg));
    clockEl.dataset.esClock = 'true';
    hero.append(clockEl);

    if (session.paused) {
      hero.append(createElement('span', 'es-badge', '⏸ Pausado'));
    }

    hero.append(createElement('p', 'es-hero-resena', ex.resena || ''));

    // Controles táctiles
    const controls = createElement('div', 'es-controls');

    const adjustRow = createElement('div', 'es-controls-row');
    const minus10 = createElement('button', 'btn-outline-full', '−10 s');
    minus10.type = 'button';
    minus10.dataset.esPlayerAction = 'minus-10';
    const plus10 = createElement('button', 'btn-outline-full', '+10 s');
    plus10.type = 'button';
    plus10.dataset.esPlayerAction = 'plus-10';
    adjustRow.append(minus10, plus10);

    const mainRow = createElement('div', 'es-controls-row');
    const pauseBtn = createElement('button', 'es-btn-primary', session.paused ? '▶ Reanudar' : '⏸ Pausar');
    pauseBtn.type = 'button';
    pauseBtn.dataset.esPlayerAction = 'toggle-pause';

    const nextBtn = createElement('button', 'btn-outline-full', step.logicalIndex < step.totalLogical ? 'Siguiente ⏭' : 'Finalizar ✓');
    nextBtn.type = 'button';
    nextBtn.dataset.esPlayerAction = 'next';
    mainRow.append(pauseBtn, nextBtn);

    const soundBtn = createElement('button', 'btn-ghost-sm', '🔔 Probar sonido');
    soundBtn.type = 'button';
    soundBtn.dataset.esPlayerAction = 'test-sound';

    controls.append(adjustRow, mainRow, soundBtn);
    inner.append(top, progTrack, hero, controls);
    overlay.append(inner);
    updateClockDom();
  }

  function start({ titulo, items }) {
    stop();
    const queue = buildEstiramientosQueue(items, getCatalog());
    if (!queue.length) throw new Error('No hay estiramientos válidos para iniciar.');

    voiceCoach.setEnabled(true);
    voiceCoach.unlockVoice({ silentSpeech: false });

    const totalLogical = queue[queue.length - 1].totalLogical;
    session = {
      titulo: titulo || 'Estiramientos',
      queue,
      totalLogical,
      stepIndex: 0,
      stepDurationSeg: queue[0].duracionSeg,
      remainingSeg: queue[0].duracionSeg,
      remainingMs: queue[0].duracionSeg * 1000,
      stepDeadline: Date.now() + queue[0].duracionSeg * 1000,
      totalElapsedSeg: 0,
      paused: false,
      completed: false
    };

    overlay.hidden = false;
    announceCurrentStep();
    startTicker();
    renderPlayer();
  }

  function stop() {
    clearTicker();
    voiceCoach.stop();
    session = null;
    overlay.hidden = true;
    overlay.replaceChildren();
  }

  function handleVisibilityChange() {
    if (document.hidden && session && !session.paused && !session.completed) {
      pauseSession();
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);

  overlay.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-es-player-action]');
    if (!btn) return;
    const action = btn.dataset.esPlayerAction;

    runAction(() => {
      if (action === 'toggle-pause') {
        if (session?.paused) resumeSession();
        else pauseSession();
      } else if (action === 'minus-10') {
        adjustCurrentSeconds(-10);
      } else if (action === 'plus-10') {
        adjustCurrentSeconds(10);
      } else if (action === 'next') {
        skipToNextExercise();
      } else if (action === 'toggle-voice') {
        voiceCoach.toggleEnabled();
        renderPlayer();
      } else if (action === 'test-sound') {
        voiceCoach.testSound();
      } else if (action === 'close-final') {
        stop();
      } else if (action === 'exit') {
        const wasRunning = session && !session.paused && !session.completed;
        if (wasRunning) pauseSession();
        confirmAction('¿Salir de la sesión de estiramientos actual?', () => stop(), runAction);
      }
    });
  });

  return {
    start,
    stop,
    isRunning: () => Boolean(session),
    destroy() {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stop();
      voiceCoach.destroy();
      overlay.remove();
    }
  };
}
