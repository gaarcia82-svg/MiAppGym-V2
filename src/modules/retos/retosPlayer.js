/**
 * Reproductor en vivo de Retos: foto protagonista ampliable, cronómetro/cuenta atrás,
 * soporte bilateral, avisos de voz (voiceCoach), vista previa del siguiente ejercicio y resumen con PB.
 */
import {
  buildRetoSteps,
  formatRetoClock,
  formatRetoTarget,
  formatRetoTargetShort,
  isNewPersonalBest
} from './retosData.js';
import { compressRetoExercisePhoto, resolveRetoExerciseImage } from './retosExercises.js';
import { createVoiceCoach } from '../../services/voiceCoach.js';
import { createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

function exerciseInitials(name) {
  const words = String(name || 'EJ').replace(/[^\p{L}\p{N}\s]+/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'EJ';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function createRetosPlayer({
  root,
  runAction,
  getDatabase,
  getHistory,
  getCustomPhotos = () => ({}),
  onSaveExercisePhoto = () => {},
  onSaveAttempt
}) {
  const voiceCoach = createVoiceCoach();
  const overlay = createElement('section', 'rt-player');
  overlay.hidden = true;
  overlay.setAttribute('aria-label', 'Ejecución de reto en vivo');
  root.append(overlay);

  // Modal de zoom para ver la foto del ejercicio más grande
  const zoomDialog = document.createElement('dialog');
  zoomDialog.className = 'editor-dialog rt-modal';
  const zoomHead = createElement('div', 'flex-between');
  const zoomTitle = createElement('h3', '', '');
  const zoomClose = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  zoomClose.type = 'button';
  zoomClose.addEventListener('click', () => zoomDialog.close());
  zoomHead.append(zoomTitle, zoomClose);
  const zoomBody = createElement('div', 'list-stack mt-1');
  zoomDialog.append(zoomHead, zoomBody);
  root.append(zoomDialog);

  let session = null;
  let mainTimerId = null;
  let stepTimerId = null;

  function clearTimers() {
    if (mainTimerId) {
      clearInterval(mainTimerId);
      mainTimerId = null;
    }
    if (stepTimerId) {
      clearInterval(stepTimerId);
      stepTimerId = null;
    }
  }

  function renderHeroMedia(container, exercise, database) {
    container.replaceChildren();
    const imgSrc = resolveRetoExerciseImage(exercise, database, getCustomPhotos());
    if (imgSrc) {
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = exercise.nombre || 'Ejercicio';
      img.addEventListener('error', () => {
        container.replaceChildren(
          createElement('span', 'rt-hero-initials', exerciseInitials(exercise.nombre)),
          createElement('small', 'muted', 'Sin foto · Toca para añadir o ver guía')
        );
      }, { once: true });
      container.append(img);
    } else {
      container.append(
        createElement('span', 'rt-hero-initials', exerciseInitials(exercise.nombre)),
        createElement('small', 'muted', 'Sin foto · Toca para añadir o ver guía')
      );
    }
  }

  function renderMiniThumb(exercise, database) {
    const box = createElement('div', 'rt-thumb');
    const imgSrc = resolveRetoExerciseImage(exercise, database, getCustomPhotos());
    if (imgSrc) {
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = exercise.nombre || 'Ejercicio';
      img.addEventListener('error', () => {
        box.replaceChildren(document.createTextNode(exerciseInitials(exercise.nombre)));
      }, { once: true });
      box.append(img);
    } else {
      box.textContent = exerciseInitials(exercise.nombre);
    }
    return box;
  }

  function currentStep() {
    if (!session || !session.steps.length) return null;
    return session.steps[session.stepIndex % session.steps.length];
  }

  function nextStepPreview() {
    if (!session || !session.steps.length) return null;
    if (session.reto.formato === 'amrap') {
      return session.steps[(session.stepIndex + 1) % session.steps.length];
    }
    return session.steps[session.stepIndex + 1] || null;
  }

  function stopStepCountdown() {
    if (stepTimerId) {
      clearInterval(stepTimerId);
      stepTimerId = null;
    }
    if (session) session.stepTimerRunning = false;
  }

  function initStepTimerForCurrent() {
    stopStepCountdown();
    const step = currentStep();
    if (!session || !step) return;
    if (step.unidad === 'segundos') {
      session.stepDurationSeg = Math.max(1, Number(step.cantidad) || 30);
      session.stepRemainingSeg = session.stepDurationSeg;
      session.stepTimerRunning = false;
    } else {
      session.stepDurationSeg = 0;
      session.stepRemainingSeg = 0;
      session.stepTimerRunning = false;
    }
  }

  function startStepCountdown() {
    if (!session || session.paused || session.stepRemainingSeg <= 0) return;
    stopStepCountdown();
    voiceCoach.unlockVoice({ silentSpeech: true });
    session.stepTimerRunning = true;
    session.stepStartedAt = Date.now();
    session.stepInitialRem = session.stepRemainingSeg;

    stepTimerId = setInterval(() => {
      if (!session || session.paused || !session.stepTimerRunning) return;
      const elapsed = Math.floor((Date.now() - session.stepStartedAt) / 1000);
      const rem = Math.max(0, session.stepInitialRem - elapsed);
      if (rem === session.stepRemainingSeg) return;
      session.stepRemainingSeg = rem;
      updateClocksOnly();
      if (rem === 0) {
        stopStepCountdown();
        voiceCoach.announceFinish('Tiempo terminado');
        renderPlayer();
      } else {
        voiceCoach.onTimerTick({
          durationSeconds: session.stepDurationSeg,
          remainingSeconds: rem,
          excludeInitialSecond: true
        });
      }
    }, 250);
    renderPlayer();
  }

  function getElapsedSeconds() {
    if (!session) return 0;
    const liveMs = session.paused ? 0 : Math.max(0, Date.now() - session.startedAt);
    return Math.floor((session.elapsedMs + liveMs) / 1000);
  }

  function updateClocksOnly() {
    if (!session) return;
    const elapsed = getElapsedSeconds();
    const mainClockEl = overlay.querySelector('[data-rt-main-clock]');
    if (mainClockEl) {
      if (session.countdownTotalSeg > 0) {
        const rem = Math.max(0, session.countdownTotalSeg - elapsed);
        mainClockEl.textContent = formatRetoClock(rem);
      } else {
        mainClockEl.textContent = formatRetoClock(elapsed);
      }
    }
    const stepClockEl = overlay.querySelector('[data-rt-step-clock]');
    if (stepClockEl) {
      stepClockEl.textContent = formatRetoClock(session.stepRemainingSeg);
    }
  }

  function startMainTicker() {
    if (mainTimerId) clearInterval(mainTimerId);
    mainTimerId = setInterval(() => {
      if (!session || session.paused || session.summaryMode) return;
      const elapsed = getElapsedSeconds();
      updateClocksOnly();

      if (session.countdownTotalSeg > 0) {
        const rem = Math.max(0, session.countdownTotalSeg - elapsed);
        if (rem !== session.lastMainRem) {
          session.lastMainRem = rem;
          if (rem === 0) {
            voiceCoach.announceFinish('Reto completado, buen trabajo');
            openSummary();
            return;
          }
          if (!session.stepTimerRunning) {
            voiceCoach.onTimerTick({
              durationSeconds: session.countdownTotalSeg,
              remainingSeconds: rem,
              excludeInitialSecond: true
            });
          }
        }
      }
    }, 250);
  }

  function pauseSession() {
    if (!session || session.paused || session.summaryMode) return;
    session.elapsedMs += Math.max(0, Date.now() - session.startedAt);
    session.paused = true;
    clearTimers();
    session.stepTimerRunning = false;
    voiceCoach.stop();
    renderPlayer();
  }

  function resumeSession() {
    if (!session || !session.paused || session.summaryMode) return;
    session.paused = false;
    session.startedAt = Date.now();
    voiceCoach.unlockVoice({ silentSpeech: true });
    startMainTicker();
    renderPlayer();
  }

  function advanceStep() {
    if (!session || session.summaryMode) return;
    const step = currentStep();
    stopStepCountdown();
    if (step && step.unidad === 'reps') {
      session.repsDone += Number(step.cantidad) || 0;
    }

    if (session.reto.formato === 'amrap') {
      const nextIdx = session.stepIndex + 1;
      if (nextIdx % session.steps.length === 0) {
        session.amrapRounds += 1;
      }
      session.stepIndex = nextIdx;
      initStepTimerForCurrent();
      const next = currentStep();
      if (next && voiceCoach.enabled) voiceCoach.announcePhase(next.exercise.nombre);
      renderPlayer();
      return;
    }

    if (session.stepIndex + 1 >= session.steps.length) {
      voiceCoach.announceFinish('Reto completado, buen trabajo');
      openSummary();
      return;
    }

    session.stepIndex += 1;
    initStepTimerForCurrent();
    const next = currentStep();
    if (next && voiceCoach.enabled) voiceCoach.announcePhase(next.exercise.nombre);
    renderPlayer();
  }

  function openSummary() {
    if (!session) return;
    if (!session.paused) {
      session.elapsedMs += Math.max(0, Date.now() - session.startedAt);
      session.paused = true;
    }
    clearTimers();
    session.summaryMode = true;

    const totalSec = session.countdownTotalSeg > 0
      ? Math.min(session.countdownTotalSeg, Math.max(1, Math.round(session.elapsedMs / 1000)))
      : Math.max(1, Math.round(session.elapsedMs / 1000));
    const roundsDone = session.reto.formato === 'amrap'
      ? session.amrapRounds
      : (currentStep()?.roundIndex || session.reto.rondas || 1);

    session.draftAttempt = {
      id: globalThis.crypto?.randomUUID?.() ? `reto-run-${globalThis.crypto.randomUUID()}` : `reto-run-${Date.now()}`,
      retoId: session.reto.id,
      retoNombre: session.reto.nombre,
      formato: session.reto.formato,
      duracionSeg: totalSec,
      rondasCompletadas: roundsDone,
      repsTotales: session.repsDone,
      sensacion: 'Bien',
      adaptado: Boolean(session.adapted),
      timestamp: Date.now()
    };
    session.isPB = isNewPersonalBest(session.draftAttempt, getHistory?.() || []);
    renderSummary();
  }

  function renderSummary() {
    if (!session?.draftAttempt) return;
    const attempt = session.draftAttempt;
    overlay.replaceChildren();
    const inner = createElement('div', 'rt-player-inner');

    const card = createElement('div', 'rt-hero-card');
    card.append(
      createElement('span', 'rt-badge', 'Resumen del reto'),
      createElement('h3', 'rt-hero-name', `🏁 ${attempt.retoNombre}`)
    );

    if (session.isPB) {
      card.append(createElement('div', 'rt-pb-banner', '🏆 ¡Nuevo Récord Personal (PB)!'));
    }

    const statsText = attempt.formato === 'amrap'
      ? `${attempt.rondasCompletadas} rondas · ${formatRetoClock(attempt.duracionSeg)}`
      : `${formatRetoClock(attempt.duracionSeg)} · ${attempt.rondasCompletadas} ${attempt.rondasCompletadas === 1 ? 'ronda' : 'rondas'}`;
    card.append(createElement('div', 'rt-hero-target', statsText));
    if (attempt.repsTotales > 0) {
      card.append(createElement('p', 'muted', `${attempt.repsTotales} repeticiones acumuladas`));
    }

    card.append(createElement('strong', '', '¿Cómo te has sentido hoy?'));
    const feelingGrid = createElement('div', 'rt-feeling-grid');
    ['Fácil', 'Bien', 'Muy dura', 'Molestia'].forEach((label) => {
      const btn = createElement('button', `rt-feeling-btn${attempt.sensacion === label ? ' active' : ''}`, label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        attempt.sensacion = label;
        renderSummary();
      });
      feelingGrid.append(btn);
    });
    card.append(feelingGrid);

    const saveBtn = createElement('button', 'rt-btn-primary mt-1', '✓ Guardar resultado');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', () => runAction(() => {
      const toSave = { ...attempt };
      stop();
      onSaveAttempt(toSave);
    }));

    const discardBtn = createElement('button', 'btn-outline-full', 'Salir sin guardar');
    discardBtn.type = 'button';
    discardBtn.addEventListener('click', () => stop());

    inner.append(card, saveBtn, discardBtn);
    overlay.append(inner);
  }

  function renderPlayer() {
    if (!session) return;
    if (session.summaryMode) {
      renderSummary();
      return;
    }
    const step = currentStep();
    if (!step) return;
    const db = getDatabase?.() ?? {};

    overlay.replaceChildren();
    const inner = createElement('div', 'rt-player-inner');

    // Barra superior
    const top = createElement('header', 'rt-player-top');
    const exitBtn = createElement('button', 'btn-ghost-sm', '← Salir');
    exitBtn.type = 'button';
    exitBtn.dataset.rtAction = 'exit';

    const titleWrap = createElement('div', '');
    titleWrap.style.textAlign = 'center';
    const progressText = session.reto.formato === 'amrap'
      ? `AMRAP · Ronda ${session.amrapRounds + 1} · Ej. ${(session.stepIndex % session.steps.length) + 1} de ${session.steps.length}`
      : (step.blockLabel || `Ronda ${step.roundIndex} de ${step.totalRounds} · Ej. ${step.indexInRound} de ${step.totalInRound}`);
    titleWrap.append(
      createElement('strong', '', session.reto.nombre),
      createElement('div', 'muted', progressText)
    );

    const clockPill = createElement('span', 'rt-clock-pill', '00:00');
    clockPill.dataset.rtMainClock = 'true';
    top.append(exitBtn, titleWrap, clockPill);

    // Tarjeta protagonista del ejercicio actual
    const heroCard = createElement('article', 'rt-hero-card');
    const mediaBox = createElement('div', 'rt-hero-media');
    mediaBox.title = 'Toca para ampliar';
    renderHeroMedia(mediaBox, step.exercise, db);
    mediaBox.addEventListener('click', () => {
      zoomTitle.textContent = step.exercise.nombre;
      zoomBody.replaceChildren();
      const photos = getCustomPhotos();
      const imgSrc = resolveRetoExerciseImage(step.exercise, db, photos);
      if (imgSrc) {
        const bigImg = document.createElement('img');
        bigImg.src = imgSrc;
        bigImg.alt = step.exercise.nombre;
        bigImg.style.width = '100%';
        bigImg.style.maxHeight = '55vh';
        bigImg.style.objectFit = 'contain';
        bigImg.style.borderRadius = '14px';
        bigImg.addEventListener('error', () => { bigImg.hidden = true; }, { once: true });
        zoomBody.append(bigImg);
      }
      zoomBody.append(
        createElement('p', '', step.exercise.tecnica || 'Ejecuta con control y respiración constante.'),
        createElement('small', 'muted', `Grupo: ${step.exercise.grupoMuscular}`)
      );

      const uploadLabel = createElement('label', 'btn-outline-full', photos[step.exercise.id] ? '📷 Cambiar foto de este ejercicio' : '📷 Añadir foto a este ejercicio');
      uploadLabel.style.textAlign = 'center';
      uploadLabel.style.cursor = 'pointer';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.hidden = true;
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        runAction(async () => {
          const dataUrl = await compressRetoExercisePhoto(file);
          onSaveExercisePhoto(step.exercise.id, dataUrl);
          zoomDialog.close();
          renderPlayer();
        });
      });
      uploadLabel.append(fileInput);
      zoomBody.append(uploadLabel);

      if (photos[step.exercise.id]) {
        const removeBtn = createElement('button', 'btn-ghost-sm', '🗑️ Quitar foto propia');
        removeBtn.type = 'button';
        removeBtn.addEventListener('click', () => runAction(() => {
          onSaveExercisePhoto(step.exercise.id, '');
          zoomDialog.close();
          renderPlayer();
        }));
        zoomBody.append(removeBtn);
      }

      zoomDialog.showModal();
    });

    heroCard.append(mediaBox);
    if (step.originalExerciseId) {
      heroCard.append(createElement('span', 'rt-badge', '✨ Adaptado para hoy'));
    }
    heroCard.append(
      createElement('h3', 'rt-hero-name', step.exercise.nombre),
      createElement('div', 'rt-hero-target', formatRetoTarget(step))
    );

    if (step.bilateral) {
      heroCard.append(createElement('div', 'rt-bilateral-box', '↔ Bilateral · Haz Izquierda y Derecha'));
    }
    if (step.nota) {
      heroCard.append(createElement('small', 'rt-badge', step.nota));
    }
    heroCard.append(createElement('p', 'rt-hero-tech', step.exercise.tecnica || ''));

    // Temporizador propio del ejercicio cuando es por segundos
    if (step.unidad === 'segundos') {
      const stepTimerBox = createElement('div', 'rt-step-timer-box');
      const left = createElement('div', '');
      left.style.textAlign = 'left';
      const stepClockEl = createElement('div', 'rt-step-timer-clock', formatRetoClock(session.stepRemainingSeg));
      stepClockEl.dataset.rtStepClock = 'true';
      left.append(
        createElement('small', 'muted', 'Temporizador del ejercicio'),
        stepClockEl
      );
      const runStepBtn = createElement(
        'button',
        'hy-pill-primary',
        session.stepTimerRunning ? '⏸ Pausar' : (session.stepRemainingSeg === 0 ? '↺ Reiniciar' : '▶ Iniciar tiempo')
      );
      runStepBtn.type = 'button';
      runStepBtn.style.border = '0';
      runStepBtn.style.background = '#2B4EE6';
      runStepBtn.style.color = '#fff';
      runStepBtn.style.borderRadius = '999px';
      runStepBtn.style.padding = '0.5rem 0.95rem';
      runStepBtn.style.fontWeight = '800';
      runStepBtn.style.cursor = 'pointer';
      runStepBtn.dataset.rtAction = 'toggle-step-timer';
      stepTimerBox.append(left, runStepBtn);
      heroCard.append(stepTimerBox);
    }

    // Vista previa del siguiente ejercicio
    const next = nextStepPreview();
    let nextCard = null;
    if (next) {
      nextCard = createElement('div', 'rt-next-preview');
      nextCard.append(renderMiniThumb(next.exercise, db));
      const nextInfo = createElement('div', '');
      nextInfo.append(
        createElement('small', 'muted', 'Siguiente ejercicio'),
        createElement('div', '', `${next.exercise.nombre} · ${formatRetoTargetShort(next)}`)
      );
      nextCard.append(nextInfo);
    }

    // Controles táctiles inferiores
    const controls = createElement('div', 'rt-controls-stack');
    const doneBtn = createElement('button', 'rt-btn-primary', '✓ HECHO / SIGUIENTE');
    doneBtn.type = 'button';
    doneBtn.dataset.rtAction = 'next-step';
    controls.append(doneBtn);

    const row1 = createElement('div', 'rt-controls-row');
    const pauseBtn = createElement('button', 'btn-outline-full', session.paused ? '▶ Reanudar' : '⏸ Pausar');
    pauseBtn.type = 'button';
    pauseBtn.dataset.rtAction = 'toggle-pause';

    const secondBtn = createElement(
      'button',
      'btn-outline-full',
      session.reto.formato === 'amrap' ? `＋1 Ronda (${session.amrapRounds})` : '🏁 Finalizar'
    );
    secondBtn.type = 'button';
    secondBtn.dataset.rtAction = session.reto.formato === 'amrap' ? 'add-amrap-round' : 'finish';
    row1.append(pauseBtn, secondBtn);

    const row2 = createElement('div', 'rt-controls-row');
    const voiceBtn = createElement('button', 'btn-ghost-sm', voiceCoach.enabled ? '🔊 Voz activa' : '🔇 Voz silenciada');
    voiceBtn.type = 'button';
    voiceBtn.dataset.rtAction = 'toggle-voice';

    const extraBtn = createElement(
      'button',
      'btn-ghost-sm',
      session.reto.formato === 'amrap' ? '🏁 Finalizar ahora' : '🔔 Probar sonido'
    );
    extraBtn.type = 'button';
    extraBtn.dataset.rtAction = session.reto.formato === 'amrap' ? 'finish' : 'test-sound';
    row2.append(voiceBtn, extraBtn);

    controls.append(row1, row2);
    inner.append(top, heroCard);
    if (nextCard) inner.append(nextCard);
    inner.append(controls);
    overlay.append(inner);
    updateClocksOnly();
  }

  function start(reto, { adapted = false } = {}) {
    stop();
    const steps = buildRetoSteps(reto);
    if (!steps.length) throw new Error('Este reto no contiene ejercicios configurados.');

    voiceCoach.setEnabled(true);
    voiceCoach.unlockVoice({ silentSpeech: false });

    const countdownTotalSeg = (reto.formato === 'amrap' || reto.formato === 'emom')
      ? Math.max(60, Number(reto.duracionSeg) || 600)
      : 0;

    session = {
      reto,
      adapted,
      steps,
      stepIndex: 0,
      amrapRounds: 0,
      repsDone: 0,
      countdownTotalSeg,
      lastMainRem: countdownTotalSeg,
      elapsedMs: 0,
      startedAt: Date.now(),
      paused: false,
      summaryMode: false,
      stepDurationSeg: 0,
      stepRemainingSeg: 0,
      stepTimerRunning: false,
      draftAttempt: null,
      isPB: false
    };

    initStepTimerForCurrent();
    overlay.hidden = false;
    startMainTicker();
    voiceCoach.announcePhase(`Comienza ${reto.nombre}. ${steps[0].exercise.nombre}`);
    renderPlayer();
  }

  function stop() {
    clearTimers();
    voiceCoach.stop();
    session = null;
    overlay.hidden = true;
    overlay.replaceChildren();
    if (zoomDialog.open) zoomDialog.close();
  }

  function handleVisibilityChange() {
    if (document.hidden && session && !session.paused && !session.summaryMode) {
      pauseSession();
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);

  overlay.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const btn = event.target.closest('[data-rt-action]');
    if (!btn) return;
    const action = btn.dataset.rtAction;

    runAction(() => {
      if (action === 'next-step') advanceStep();
      if (action === 'toggle-pause') {
        if (session?.paused) resumeSession();
        else pauseSession();
      }
      if (action === 'toggle-step-timer') {
        if (!session) return;
        if (session.stepTimerRunning) {
          stopStepCountdown();
          voiceCoach.stop();
          renderPlayer();
        } else {
          if (session.stepRemainingSeg <= 0) session.stepRemainingSeg = session.stepDurationSeg;
          startStepCountdown();
        }
      }
      if (action === 'add-amrap-round' && session) {
        session.amrapRounds += 1;
        if (voiceCoach.enabled) voiceCoach.speak(`Ronda ${session.amrapRounds} completada`);
        renderPlayer();
      }
      if (action === 'toggle-voice') {
        voiceCoach.toggleEnabled();
        renderPlayer();
      }
      if (action === 'test-sound') {
        voiceCoach.testSound();
      }
      if (action === 'finish') {
        openSummary();
      }
      if (action === 'exit') {
        const wasRunning = session && !session.paused;
        if (wasRunning) pauseSession();
        confirmAction('¿Salir del reto en curso sin guardar?', () => stop(), runAction);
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
      zoomDialog.remove();
    }
  };
}
