import { createApneaTable } from '../domain/apnea.js';
import { createIntervalTicker } from '../services/intervalTicker.js';
import { createSpeechService } from '../services/speech.js';
import { createButton } from '../ui/dom.js';

function format(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function createApneaFeature({ saveSession, getDatabase, runAction }) {
  const root = document.getElementById('mente-apnea-panel');
  const typeInput = document.getElementById('apnea-type');
  const pbInput = document.getElementById('apnea-pb');
  const intensityInput = document.getElementById('apnea-intensity');
  const intensityValue = document.getElementById('apnea-intensity-value');
  const preparationInput = document.getElementById('apnea-preparation');
  const phase = document.getElementById('apnea-phase');
  const clock = document.getElementById('apnea-clock');
  const next = document.getElementById('apnea-next');
  const runner = document.getElementById('apnea-runner');
  const marks = document.getElementById('apnea-marks');
  const speech = createSpeechService();
  let table = null;
  let step = 0;
  let rest = false;
  let remaining = 0;
  let elapsed = 0;
  let startedAt = 0;
  let breathMarks = [];
  let running = false;

  const ticker = createIntervalTicker(tick);

  function render() {
    clock.textContent = format(remaining);
    if (!table) {
      phase.textContent = 'Configura tu tabla y pulsa comenzar';
      next.textContent = 'La tabla se adapta a tu marca personal.';
      return;
    }
    if (step === 0) {
      const [inhale, exhale] = table.preparation.split('-').map(Number);
      const cycle = inhale + exhale;
      const position = table.preparationSeconds - remaining;
      phase.textContent = `Preparación diafragmática · ${position % cycle < inhale ? 'INHALA' : 'EXHALA'}`;
      next.textContent = `Ritmo ${table.preparation} · Después comienza Tabla ${table.type}`;
      return;
    }
    const round = step - 1;
    const item = table.rounds[round];
    if (!item) return;
    phase.textContent = `Tabla ${table.type} · Ronda ${step}/6 · ${rest ? 'DESCANSO' : 'APNEA'}`;
    next.textContent = rest
      ? `Siguiente apnea: ${format(item.holdSeconds)}`
      : `Descanso siguiente: ${format(table.rounds[Math.min(round + 1, 5)].restSeconds)}`;
  }

  function advance() {
    if (step === 0) {
      if (table.rounds.length) {
        step = 1;
        rest = true;
        remaining = table.rounds[0].restSeconds;
        speech.speak('Descanso');
      }
      render();
      return;
    }
    if (rest) {
      rest = false;
      remaining = table.rounds[step - 1].holdSeconds;
      speech.speak('Retén el aire');
    } else {
      if (step >= table.rounds.length) {
        stop(true);
        return;
      }
      step += 1;
      rest = true;
      remaining = table.rounds[step - 1].restSeconds;
      speech.speak('Descanso');
    }
    render();
  }

  function tick() {
    if (!running) return;
    const now = Date.now();
    elapsed = Math.floor((now - startedAt) / 1000);
    remaining = Math.max(0, remaining - 1);
    if (remaining <= 0) advance();
    else render();
  }

  function start(type) {
    table = createApneaTable({
      type,
      personalBestSeconds: pbInput.value,
      intensity: intensityInput.value,
      preparation: preparationInput.value
    });
    step = table.preparationSeconds > 0 ? 0 : 1;
    rest = step === 1;
    remaining = step === 0 ? table.preparationSeconds : table.rounds[0].restSeconds;
    elapsed = 0;
    startedAt = Date.now();
    breathMarks = [];
    marks.textContent = '';
    running = true;
    runner.hidden = false;
    speech.setEnabled(true);
    ticker.start();
    render();
  }

  function stop(save = false) {
    if (!running) return;
    running = false;
    ticker.stop();
    if (save && table && elapsed >= 1) {
      saveSession({
        type: table.type,
        elapsedSeconds: elapsed,
        roundsCompleted: step,
        personalBestSeconds: table.personalBestSeconds,
        preparation: table.preparation
      });
    }
  }

  intensityInput?.addEventListener('input', () => {
    intensityValue.textContent = `${intensityInput.value}%`;
  });

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-apnea-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    runAction(() => {
      if (button.dataset.apneaAction === 'start-co2') start('CO2');
      if (button.dataset.apneaAction === 'start-o2') start('O2');
      if (button.dataset.apneaAction === 'stop') stop(false);
      if (button.dataset.apneaAction === 'save') {
        stop(true);
        if (table) runner.hidden = true;
      }
      if (button.dataset.apneaAction === 'mark-breath') {
        if (!running) throw new Error('Inicia la tabla antes de marcar las ganas de respirar.');
        breathMarks.push(format(remaining));
        marks.textContent = `Ganas de respirar: ${breathMarks.map((item, index) => `${index + 1} (${item})`).join(', ')}`;
      }
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && running) tick();
  });

  function restorePersonalBest() {
    if (running || table) return;
    const database = getDatabase?.();
    const savedPb = Number(database?.apneaPB);
    if (Number.isInteger(savedPb) && savedPb >= 15 && savedPb <= 600) {
      pbInput.value = String(savedPb);
    }
  }

  restorePersonalBest();
  return { render };
}
