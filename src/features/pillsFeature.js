import { createVoiceCoach, syncVoiceToggleButton } from '../services/voiceCoach.js';

export function submitPill(input, savePill) {
  const name = input.name.trim();
  if (!name) throw new Error('Escribe el nombre del ejercicio.');
  if (input.timed) {
    const raw = String(input.seconds).trim();
    const seconds = Number(raw);
    if (!raw || !Number.isInteger(seconds) || seconds < 1 || seconds > 10800) {
      throw new Error('Introduce una duración entera entre 1 y 10800 segundos.');
    }
    if (!input.completed) throw new Error('Completa el temporizador antes de registrar la píldora.');
    return savePill({ name, repetitions: 0, minutes: Math.max(1, Math.round(seconds / 60)), seconds });
  }
  const repetitions = Number(input.repetitions);
  const minutes = Number(input.minutes);
  if (!Number.isInteger(repetitions) || repetitions < 1 || repetitions > 9999 ||
      !Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
    throw new Error('Introduce repeticiones y minutos válidos.');
  }
  return savePill({ name, repetitions, minutes, seconds: 0 });
}

/** Encapsula el registro de ejercicios breves realizados durante descansos. */
export function createPillsFeature({ savePill, runAction }) {
  const dialog = document.getElementById('pill-dialog');
  const form = document.getElementById('pill-form');
  const name = document.getElementById('pill-name');
  const repetitions = document.getElementById('pill-reps');
  const minutes = document.getElementById('pill-minutes');
  const mode = document.getElementById('pill-mode');
  const modeLabel = document.getElementById('pill-mode-label');
  const repetitionsFields = document.getElementById('pill-reps-fields');
  const timerFields = document.getElementById('pill-timer-fields');
  const secondsInput = document.getElementById('pill-seconds');
  const clock = document.getElementById('pill-clock');
  const status = document.getElementById('pill-timer-status');
  const toggle = dialog.querySelector('[data-action="toggle-pill-timer"]');
  const voiceToggle = dialog.querySelector('[data-action="toggle-pill-voice"]');
  const voiceCoach = createVoiceCoach();
  let duration = Number(secondsInput.value);
  let remaining = duration;
  let deadline = 0;
  let interval = null;
  let completed = false;

  syncVoiceToggleButton(voiceToggle, voiceCoach.enabled);

  function renderTimer() {
    const total = Math.max(0, Math.ceil(remaining));
    clock.textContent = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    status.textContent = completed ? 'Tiempo completado' : interval ? 'En curso' : 'Listo';
    toggle.textContent = interval ? '⏸ Pausar' : '▶ Iniciar';
    toggle.disabled = completed;
    secondsInput.disabled = mode.value !== '1' || interval !== null;
  }

  function stopTimer() {
    if (interval !== null) {
      remaining = Math.max(0, (deadline - Date.now()) / 1000);
      window.clearInterval(interval);
      interval = null;
    }
    voiceCoach.stop();
    renderTimer();
  }

  function resetTimer() {
    stopTimer();
    completed = false;
    const raw = secondsInput.value.trim();
    const seconds = Number(raw);
    if (!raw || !Number.isInteger(seconds) || seconds < 1 || seconds > 10800) {
      renderTimer();
      status.textContent = 'Introduce una duración entera válida.';
      return;
    }
    duration = seconds;
    remaining = seconds;
    renderTimer();
  }

  function toggleTimer() {
    if (interval !== null) {
      stopTimer();
      return;
    }
    if (!secondsInput.reportValidity()) return;
    if (remaining >= duration) {
      voiceCoach.resetTimerCues();
    }
    voiceCoach.unlockVoice({ silentSpeech: remaining > 10 });
    if (remaining <= 10 && remaining > 0) {
      voiceCoach.onTimerTick({ durationSeconds: duration, remainingSeconds: remaining });
    }
    deadline = Date.now() + remaining * 1000;
    interval = window.setInterval(() => {
      remaining = Math.max(0, (deadline - Date.now()) / 1000);
      if (remaining <= 0) {
        if (interval !== null) {
          window.clearInterval(interval);
          interval = null;
        }
        completed = true;
        voiceCoach.announceFinish('Tiempo terminado');
      } else {
        voiceCoach.onTimerTick({
          durationSeconds: duration,
          remainingSeconds: remaining
        });
      }
      renderTimer();
    }, 250);
    renderTimer();
  }

  mode.addEventListener('input', () => {
    resetTimer();
    const timed = mode.value === '1';
    modeLabel.textContent = timed ? 'Tiempo' : 'Repeticiones';
    repetitionsFields.hidden = timed;
    repetitions.disabled = timed;
    minutes.disabled = timed;
    timerFields.hidden = !timed;
    secondsInput.disabled = !timed;
  });
  secondsInput.addEventListener('change', resetTimer);
  dialog.addEventListener('cancel', stopTimer);
  dialog.addEventListener('close', stopTimer);

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'open-pill') dialog.showModal();
    if (action === 'close-pill') { stopTimer(); dialog.close(); }
    if (action === 'toggle-pill-timer') toggleTimer();
    if (action === 'reset-pill-timer') resetTimer();
    if (action === 'toggle-pill-voice') {
      voiceCoach.toggleEnabled();
      syncVoiceToggleButton(voiceToggle, voiceCoach.enabled);
    }
    if (action === 'test-pill-voice') {
      voiceCoach.testSound();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    runAction(() => {
      submitPill({
        name: name.value,
        timed: mode.value === '1',
        repetitions: repetitions.value,
        minutes: minutes.value,
        seconds: secondsInput.value,
        completed
      }, savePill);
      resetTimer();
      dialog.close();
    });
  });
}
