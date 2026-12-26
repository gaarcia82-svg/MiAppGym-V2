/**
 * Pruebas automatizadas del servicio compartido voiceCoach y su integración en temporizadores.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createVoiceCoach,
  evaluateTimerVoiceCue,
  selectSpanishVoice,
  syncVoiceToggleButton
} from '../src/services/voiceCoach.js';
import { createPillsFeature } from '../src/features/pillsFeature.js';
import { createYogaFeature } from '../src/features/yoga/yogaFeature.js';

function createFakeAudioHost({ withSpeech = true, voices = [], throwOnSpeak = false, triggerOnError = false } = {}) {
  const spoken = [];
  const beeps = [];
  let cancelCount = 0;
  let resumeCalls = 0;
  let audioResumes = 0;
  let silentBuffersPlayed = 0;

  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.voice = null;
      this.rate = 1;
      this.pitch = 1;
      this.volume = 1;
      this.onerror = null;
    }
  }

  class FakeAudioContext {
    constructor() {
      this.state = 'suspended';
      this.currentTime = 0;
      this.destination = {};
    }
    resume() {
      audioResumes += 1;
      this.state = 'running';
      return Promise.resolve();
    }
    createBuffer() {
      return { length: 1 };
    }
    createBufferSource() {
      return {
        buffer: null,
        connect() {},
        start() { silentBuffersPlayed += 1; }
      };
    }
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: { value: 0 },
        connect() {},
        start() { beeps.push({ frequency: osc.frequency.value }); },
        stop() {}
      };
      return osc;
    }
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect() {}
      };
    }
  }

  const host = {
    AudioContext: FakeAudioContext,
    SpeechSynthesisUtterance: withSpeech ? FakeUtterance : undefined,
    speechSynthesis: withSpeech
      ? {
        getVoices: () => voices,
        resume() { resumeCalls += 1; },
        cancel() { cancelCount += 1; },
        speak(utterance) {
          if (throwOnSpeak) throw new Error('TTS bloqueado');
          spoken.push({
            text: utterance.text,
            lang: utterance.lang,
            voice: utterance.voice?.name ?? null,
            volume: utterance.volume
          });
          if (triggerOnError && typeof utterance.onerror === 'function') {
            utterance.onerror(new Error('not-allowed'));
          }
        }
      }
      : undefined
  };

  return {
    host,
    spoken,
    beeps,
    get cancelCount() { return cancelCount; },
    get resumeCalls() { return resumeCalls; },
    get audioResumes() { return audioResumes; },
    get silentBuffersPlayed() { return silentBuffersPlayed; }
  };
}

test('selecciona primero voz es-ES local, luego cualquier voz es* y devuelve null como respaldo', () => {
  const esEsRemote = { name: 'Google español', lang: 'es-ES', localService: false };
  const esEsLocal = { name: 'Mónica', lang: 'es-ES', localService: true };
  const esMx = { name: 'Paulina', lang: 'es-MX', localService: true };
  const enUs = { name: 'Samantha', lang: 'en-US', localService: true };

  assert.equal(selectSpanishVoice([enUs, esMx, esEsRemote, esEsLocal]), esEsLocal);
  assert.equal(selectSpanishVoice([enUs, esMx]), esMx);
  assert.equal(selectSpanishVoice([enUs]), null);
  assert.equal(selectSpanishVoice([]), null);
});

test('desbloquea AudioContext y speechSynthesis en móviles al llamar a unlockVoice()', () => {
  const fake = createFakeAudioHost({
    voices: [{ name: 'Mónica', lang: 'es-ES', localService: true }]
  });
  const coach = createVoiceCoach({ host: fake.host });

  coach.unlockVoice();
  assert.equal(fake.audioResumes, 1);
  assert.equal(fake.silentBuffersPlayed, 1);
  assert.equal(fake.resumeCalls, 1);
  assert.equal(fake.spoken.length, 1);
  assert.equal(fake.spoken[0].text, '');
  assert.equal(fake.spoken[0].volume, 0);
  assert.equal(fake.spoken[0].voice, 'Mónica');

  // Llamadas posteriores no duplican el utterance silencioso.
  coach.unlockVoice();
  assert.equal(fake.spoken.length, 1);
});

test('aplica motivación cada 30 s (>10 s), cuenta atrás 10..1 sin repetir segundo y aviso final', () => {
  const fake = createFakeAudioHost({
    voices: [{ name: 'Mónica', lang: 'es-ES', localService: true }]
  });
  const coach = createVoiceCoach({ host: fake.host });

  // Simulamos un temporizador de 90 s con múltiples ticks dentro del mismo segundo.
  const duration = 90;
  for (let sec = 89; sec >= 1; sec -= 1) {
    coach.onTimerTick({ durationSeconds: duration, remainingSeconds: sec });
    coach.onTimerTick({ durationSeconds: duration, remainingSeconds: sec - 0.1 }); // mismo Math.ceil -> no duplica
  }
  coach.announceFinish('Tiempo terminado');

  assert.deepEqual(
    fake.spoken.map((entry) => entry.text),
    [
      'Vas bien, aguanta, te quedan 60 segundos',
      'Vas bien, aguanta, te quedan 30 segundos',
      '10', '9', '8', '7', '6', '5', '4', '3', '2', '1',
      'Tiempo terminado'
    ]
  );
  assert.ok(fake.spoken.every((entry) => entry.voice === 'Mónica' && entry.lang === 'es-ES'));

  // Comprueba que a los 30 s cuando quedan exactamente 10 s (40 s totales) no da motivación, sino cuenta atrás.
  const cueAtTen = evaluateTimerVoiceCue({
    durationSeconds: 40,
    remainingSeconds: 10,
    lastAnnouncedSecond: 11,
    lastMotivationBucket: 0
  });
  assert.equal(cueAtTen.type, 'countdown');
  assert.equal(cueAtTen.text, '10');
});

test('usa pitido suave de AudioContext cuando speechSynthesis falta o el móvil lo bloquea', () => {
  // Caso 1: sin speechSynthesis
  const noTts = createFakeAudioHost({ withSpeech: false });
  const coachNoTts = createVoiceCoach({ host: noTts.host });
  coachNoTts.onTimerTick({ durationSeconds: 15, remainingSeconds: 10 });
  coachNoTts.announceFinish('Tiempo terminado');
  assert.equal(noTts.beeps.length, 2);
  assert.equal(noTts.beeps[0].frequency, 660);
  assert.equal(noTts.beeps[1].frequency, 988);

  // Caso 2: el navegador móvil dispara onerror en el utterance
  const blockedTts = createFakeAudioHost({ withSpeech: true, triggerOnError: true });
  const coachBlocked = createVoiceCoach({ host: blockedTts.host });
  coachBlocked.onTimerTick({ durationSeconds: 15, remainingSeconds: 3 });
  coachBlocked.announcePhase('Exhala');
  assert.equal(blockedTts.beeps.length, 2);
  assert.equal(blockedTts.beeps[0].frequency, 660);
  assert.equal(blockedTts.beeps[1].frequency, 740);
});

test('permite silenciar, detener inmediatamente y probar sonido', () => {
  const fake = createFakeAudioHost({
    voices: [{ name: 'Lucía', lang: 'es-ES', localService: true }]
  });
  const coach = createVoiceCoach({ host: fake.host });
  const button = {
    textContent: '',
    attrs: {},
    setAttribute(name, value) { this.attrs[name] = value; }
  };

  syncVoiceToggleButton(button, coach.enabled);
  assert.equal(button.textContent, '🔊 Voz activada');
  assert.equal(button.attrs['aria-pressed'], 'true');

  coach.toggleEnabled();
  syncVoiceToggleButton(button, coach.enabled);
  assert.equal(button.textContent, '🔇 Voz silenciada');
  assert.equal(button.attrs['aria-pressed'], 'false');
  assert.equal(coach.speak('No debe sonar'), false);
  assert.equal(fake.spoken.length, 0);

  // Probar sonido siempre confirma audio y voz en español.
  const result = coach.testSound();
  assert.equal(result.beepPlayed, true);
  assert.equal(result.speechAvailable, true);
  assert.equal(result.voiceName, 'Lucía');
  assert.equal(fake.beeps.length, 1);
  assert.equal(fake.spoken.at(-1).text, 'Sonido y voz activados');

  const cancelsBefore = fake.cancelCount;
  coach.stop();
  assert.equal(fake.cancelCount, cancelsBefore + 1);
});

test('conecta voiceCoach en Píldora en descanso (modo por tiempo) y cancela al cerrar modal', () => {
  const saved = new Map(['window', 'document', 'Element', 'SpeechSynthesisUtterance']
    .map((key) => [key, globalThis[key]]));
  const fake = createFakeAudioHost({
    voices: [{ name: 'Mónica', lang: 'es-ES', localService: true }]
  });
  let intervalCb = null;
  let cleared = 0;
  const docListeners = {};
  const dialogListeners = {};
  class FakeEl {
    constructor(action = '', extra = {}) {
      this.dataset = action ? { action, ...extra } : { ...extra };
      this.textContent = '';
      this.disabled = false;
      this.hidden = false;
      this.value = '';
      this.checked = false;
      this.children = [];
      this.classList = { toggle() {} };
    }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = [...nodes]; }
    closest() { return this; }
    setAttribute() {}
    addEventListener() {}
    reportValidity() { return true; }
  }
  const toggleBtn = new FakeEl('toggle-pill-timer');
  const voiceBtn = new FakeEl('toggle-pill-voice');
  const timedModeBtn = new FakeEl('set-pill-mode', { mode: 'timed' });
  const secondsInput = new FakeEl();
  secondsInput.value = '40';
  const dialog = {
    querySelector: (sel) => (sel.includes('toggle-pill-timer') ? toggleBtn : sel.includes('toggle-pill-voice') ? voiceBtn : null),
    querySelectorAll: (sel) => (sel.includes('set-pill-mode') ? [new FakeEl('set-pill-mode', { mode: 'reps' }), timedModeBtn] : []),
    addEventListener: (type, fn) => { dialogListeners[type] = fn; },
    showModal() {},
    close() { dialogListeners.close?.(); }
  };
  const elements = {
    'pill-dialog': dialog,
    'pill-form': new FakeEl(),
    'pill-exercise-search': new FakeEl(),
    'pill-exercise-select': new FakeEl(),
    'pill-name': new FakeEl(),
    'pill-reps': new FakeEl(),
    'pill-minutes': new FakeEl(),
    'pill-bilateral': new FakeEl(),
    'pill-reps-fields': new FakeEl(),
    'pill-timer-fields': new FakeEl(),
    'pill-seconds': secondsInput,
    'pill-clock': new FakeEl(),
    'pill-timer-status': new FakeEl(),
    'pill-progress': new FakeEl(),
    'pill-submit': new FakeEl()
  };

  let fakeNow = 10000;
  const realDateNow = Date.now;
  Date.now = () => fakeNow;
  globalThis.Element = FakeEl;
  globalThis.SpeechSynthesisUtterance = fake.host.SpeechSynthesisUtterance;
  globalThis.document = {
    hidden: false,
    createElement: () => new FakeEl(),
    getElementById: (id) => elements[id],
    addEventListener: (type, fn) => { docListeners[type] = fn; }
  };
  globalThis.window = {
    ...fake.host,
    setInterval(cb) { intervalCb = cb; return 1; },
    clearInterval() { intervalCb = null; cleared += 1; }
  };

  try {
    createPillsFeature({ savePill() {}, runAction: (fn) => fn(), getExercises: () => [] });

    // Cambiar a modo Por tiempo con el botón segmentado y probar sonido
    docListeners.click({ target: timedModeBtn });
    docListeners.click({ target: new FakeEl('test-pill-voice') });
    assert.equal(fake.beeps.length, 1);
    assert.equal(fake.spoken.at(-1).text, 'Sonido y voz activados');

    // Iniciar temporizador de 40 s -> desbloquea audio y a los 30 s entra en cuenta atrás 10..1
    docListeners.click({ target: toggleBtn });
    assert.equal(fake.audioResumes >= 1, true);
    fakeNow += 30000;
    intervalCb();
    assert.equal(fake.spoken.at(-1).text, '10');

    // Al cerrar la modal se detiene el temporizador y se cancela speechSynthesis.
    const cancelsBeforeClose = fake.cancelCount;
    docListeners.click({ target: new FakeEl('close-pill') });
    assert.equal(cleared >= 1, true);
    assert.ok(fake.cancelCount > cancelsBeforeClose);
  } finally {
    Date.now = realDateNow;
    for (const [key, value] of saved) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});

test('conecta voiceCoach en Yoga con motivación 30 s, cuenta atrás 10..1, prueba de sonido y limpieza al salir', () => {
  const saved = new Map(['window', 'document', 'Element', 'HTMLElement', 'HTMLInputElement', 'MutationObserver', 'SpeechSynthesisUtterance']
    .map((key) => [key, globalThis[key]]));
  const fake = createFakeAudioHost({
    voices: [{ name: 'Mónica', lang: 'es-ES', localService: true }]
  });
  let intervalCb = null;
  const rootListeners = {};
  const docListeners = {};

  class FakeNode {
    constructor(tag = 'div') {
      this.tagName = tag.toUpperCase();
      this.children = [];
      this.dataset = {};
      this.className = '';
      this.textContent = '';
      this.value = '';
      this.hidden = false;
      this.classList = { toggle() {}, contains: () => true };
    }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = [...nodes]; }
    setAttribute() {}
    addEventListener(type, fn) {
      if (this === root) rootListeners[type] = fn;
    }
    closest() { return this; }
  }

  const root = new FakeNode('section');
  const detail = new FakeNode('div');
  const search = new FakeNode('input');
  const elements = {
    'mente-yoga-panel': root,
    'yoga-categories': new FakeNode('div'),
    'yoga-search': search,
    'yoga-posture-grid': new FakeNode('div'),
    'yoga-posture-detail': detail,
    'yoga-count': new FakeNode('span'),
    'yoga-timer-clock': new FakeNode('div'),
    'view-mente': new FakeNode('section')
  };

  let fakeNow = 20000;
  const realDateNow = Date.now;
  Date.now = () => fakeNow;
  globalThis.Element = FakeNode;
  globalThis.HTMLElement = FakeNode;
  globalThis.HTMLInputElement = class extends FakeNode {};
  globalThis.MutationObserver = class { observe() {} };
  globalThis.SpeechSynthesisUtterance = fake.host.SpeechSynthesisUtterance;
  globalThis.document = {
    hidden: false,
    createElement: (tag) => new FakeNode(tag),
    createTextNode: (text) => new FakeNode(text),
    getElementById: (id) => elements[id] ?? null,
    addEventListener: (type, fn) => { docListeners[type] = fn; }
  };
  globalThis.window = {
    ...fake.host,
    setInterval(cb) { intervalCb = cb; return 1; },
    clearInterval() { intervalCb = null; }
  };

  try {
    const yoga = createYogaFeature({ showScreen() {}, selectMentePanel() {} });
    yoga.render();

    const makeActionBtn = (action) => {
      const btn = new FakeNode('button');
      btn.dataset.yogaAction = action;
      return btn;
    };

    // Probar sonido en Yoga
    rootListeners.click({ target: makeActionBtn('test-voice') });
    assert.equal(fake.beeps.length, 1);
    assert.equal(fake.spoken.at(-1).text, 'Sonido y voz activados');

    // Iniciar postura (60 s por defecto): a los 30 s da motivación y en 10 s cuenta atrás
    rootListeners.click({ target: makeActionBtn('toggle-timer') });
    assert.match(fake.spoken.at(-1).text, /Postura Fácil/);

    fakeNow += 30000;
    intervalCb();
    assert.equal(fake.spoken.at(-1).text, 'Vas bien, aguanta, te quedan 30 segundos');

    fakeNow += 20000;
    intervalCb();
    assert.equal(fake.spoken.at(-1).text, '10');

    // Al ocultar la pestaña se detiene y cancela speechSynthesis
    const cancelsBeforeExit = fake.cancelCount;
    globalThis.document.hidden = true;
    docListeners.visibilitychange();
    assert.equal(intervalCb, null);
    assert.ok(fake.cancelCount > cancelsBeforeExit);
  } finally {
    Date.now = realDateNow;
    for (const [key, value] of saved) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
