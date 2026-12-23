/**
 * Servicio compartido de voz y avisos sonoros para móviles y escritorio.
 *
 * Centraliza:
 * - Desbloqueo de audio en móviles (speechSynthesis + AudioContext) al pulsar Iniciar.
 * - Selección inteligente de voz en español (es-ES -> es* -> respaldo del dispositivo).
 * - Pitido suave de respaldo mediante AudioContext si speechSynthesis no está disponible o falla.
 * - Reglas reutilizables de avisos: motivación cada 30 s (>10 s restantes), cuenta atrás 10..1
 *   y aviso final / cambio de fase, sin repetir el mismo segundo.
 * - Detención inmediata (speechSynthesis.cancel()), silencio y prueba de sonido.
 */

const BEEP_PROFILES = {
  countdown: { frequency: 660, duration: 0.09, peakGain: 0.11 },
  transition: { frequency: 740, duration: 0.12, peakGain: 0.12 },
  finish: { frequency: 988, duration: 0.28, peakGain: 0.18 },
  test: { frequency: 880, duration: 0.16, peakGain: 0.14 }
};

function getHostWindow(customHost) {
  if (customHost) return customHost;
  if (typeof window !== 'undefined') return window;
  return globalThis;
}

function normalizeLang(lang) {
  return String(lang ?? '').trim().toLowerCase().replace('_', '-');
}

/**
 * Selecciona la mejor voz en español disponible:
 * 1) Prioriza es-ES (preferentemente voz local del dispositivo).
 * 2) Si no existe, cualquier voz cuyo idioma empiece por "es".
 * 3) Si no hay ninguna, devuelve null para usar el respaldo automático con lang = "es-ES".
 */
export function selectSpanishVoice(voices) {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const exactEs = voices.filter((voice) => normalizeLang(voice?.lang) === 'es-es');
  if (exactEs.length > 0) {
    return exactEs.find((voice) => voice.localService) ?? exactEs[0];
  }

  const anySpanish = voices.filter((voice) => {
    const lang = normalizeLang(voice?.lang);
    return lang === 'es' || lang.startsWith('es-');
  });
  if (anySpanish.length > 0) {
    return anySpanish.find((voice) => voice.localService) ?? anySpanish[0];
  }

  return null;
}

/**
 * Calcula qué aviso corresponde en el segundo actual sin duplicar nunca el mismo segundo:
 * - Cada 30 s transcurridos (si quedan más de 10 s): "Vas bien, aguanta, te quedan X segundos".
 * - En los últimos 10 s (o `countdownFrom`): "10", "9", ..., "1".
 */
export function evaluateTimerVoiceCue({
  durationSeconds,
  remainingSeconds,
  lastAnnouncedSecond = null,
  lastMotivationBucket = 0,
  enableMotivation = true,
  countdownFrom = 10,
  minCountdownDuration = 0,
  excludeInitialSecond = false
}) {
  const duration = Number(durationSeconds);
  const remaining = Math.ceil(Number(remainingSeconds));

  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(remaining) || remaining <= 0) {
    return {
      type: null,
      text: '',
      beepKind: null,
      remaining: 0,
      lastAnnouncedSecond,
      lastMotivationBucket
    };
  }

  if (remaining === lastAnnouncedSecond) {
    return {
      type: null,
      text: '',
      beepKind: null,
      remaining,
      lastAnnouncedSecond,
      lastMotivationBucket
    };
  }

  const elapsed = Math.max(0, duration - remaining);
  const motivationBucket = Math.floor(elapsed / 30);

  if (enableMotivation && remaining > 10 && motivationBucket > lastMotivationBucket) {
    return {
      type: 'motivation',
      text: `Vas bien, aguanta, te quedan ${remaining} segundos`,
      beepKind: 'transition',
      remaining,
      lastAnnouncedSecond: remaining,
      lastMotivationBucket: motivationBucket
    };
  }

  if (
    countdownFrom > 0
    && duration >= minCountdownDuration
    && remaining >= 1
    && remaining <= countdownFrom
    && (!excludeInitialSecond || remaining < duration)
  ) {
    return {
      type: 'countdown',
      text: String(remaining),
      beepKind: 'countdown',
      remaining,
      lastAnnouncedSecond: remaining,
      lastMotivationBucket
    };
  }

  return {
    type: null,
    text: '',
    beepKind: null,
    remaining,
    lastAnnouncedSecond,
    lastMotivationBucket
  };
}

/** Sincroniza el texto y estado accesible de un botón interruptor de voz. */
export function syncVoiceToggleButton(button, enabled) {
  if (!button) return;
  const active = Boolean(enabled);
  button.textContent = active ? '🔊 Voz activada' : '🔇 Voz silenciada';
  if (typeof button.setAttribute === 'function') {
    button.setAttribute('aria-pressed', String(active));
  }
}

/**
 * Crea una instancia del servicio compartido de voz y respaldo sonoro.
 */
export function createVoiceCoach(options = {}) {
  const host = getHostWindow(options.host);
  const rate = Number.isFinite(options.rate) ? options.rate : 1.05;
  const pitch = Number.isFinite(options.pitch) ? options.pitch : 1;

  let enabled = options.enabled !== false;
  let audioContext = null;
  let cachedVoice = null;
  let speechUnlocked = false;
  let lastAnnouncedSecond = null;
  let lastMotivationBucket = 0;
  const enabledListeners = new Set();

  function getSpeechSynthesis() {
    return host?.speechSynthesis ?? null;
  }

  function getUtteranceClass() {
    if (typeof options.Utterance === 'function') return options.Utterance;
    if (typeof host?.SpeechSynthesisUtterance === 'function') return host.SpeechSynthesisUtterance;
    if (typeof globalThis.SpeechSynthesisUtterance === 'function') return globalThis.SpeechSynthesisUtterance;
    return null;
  }

  function refreshSpanishVoice() {
    const synth = getSpeechSynthesis();
    if (!synth || typeof synth.getVoices !== 'function') return null;
    try {
      cachedVoice = selectSpanishVoice(synth.getVoices());
    } catch {
      cachedVoice = null;
    }
    return cachedVoice;
  }

  const synthOnCreate = getSpeechSynthesis();
  if (synthOnCreate && typeof synthOnCreate.addEventListener === 'function') {
    synthOnCreate.addEventListener('voiceschanged', refreshSpanishVoice);
  }
  refreshSpanishVoice();

  function ensureAudioContext() {
    try {
      const AudioContextClass = options.AudioContext || host?.AudioContext || host?.webkitAudioContext;
      if (typeof AudioContextClass !== 'function') return null;
      audioContext ||= new AudioContextClass();
      if (audioContext.state === 'suspended' && typeof audioContext.resume === 'function') {
        void Promise.resolve(audioContext.resume()).catch(() => {});
      }
      return audioContext;
    } catch {
      return null;
    }
  }

  function playBeep(kind = 'transition') {
    try {
      const ctx = ensureAudioContext();
      if (!ctx || typeof ctx.createOscillator !== 'function' || typeof ctx.createGain !== 'function') {
        return false;
      }
      const profile = BEEP_PROFILES[kind] ?? BEEP_PROFILES.transition;
      const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = profile.frequency;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(profile.peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + profile.duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + profile.duration + 0.02);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Debe ejecutarse dentro del evento de clic/toque de "Iniciar" o "Probar sonido"
   * para desbloquear AudioContext y speechSynthesis en navegadores móviles (iOS/Android).
   */
  function unlockVoice({ silentSpeech = true } = {}) {
    const ctx = ensureAudioContext();
    if (ctx && typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      } catch {
        // Ignoramos si el navegador restringe el buffer silencioso; resume() sigue activo.
      }
    }

    const synth = getSpeechSynthesis();
    if (!synth) return;

    try {
      if (typeof synth.resume === 'function') synth.resume();
    } catch {
      // Sin efecto si el navegador no soporta resume() antes de hablar.
    }

    refreshSpanishVoice();

    const UtteranceClass = getUtteranceClass();
    if (
      silentSpeech
      && !speechUnlocked
      && UtteranceClass
      && typeof synth.speak === 'function'
      && typeof synth.getVoices === 'function'
    ) {
      try {
        const primer = new UtteranceClass('');
        primer.lang = 'es-ES';
        primer.volume = 0;
        if (cachedVoice) primer.voice = cachedVoice;
        synth.speak(primer);
        speechUnlocked = true;
      } catch {
        // Si falla el priming silencioso, el respaldo sonoro cubrirá el audio.
      }
    }
  }

  function cancelSpeechOnly() {
    const synth = getSpeechSynthesis();
    if (synth && typeof synth.cancel === 'function') {
      try {
        synth.cancel();
      } catch {
        // Ignoramos errores puntuales del motor nativo al cancelar.
      }
    }
  }

  function resetTimerCues() {
    lastAnnouncedSecond = null;
    lastMotivationBucket = 0;
  }

  function stop() {
    cancelSpeechOnly();
    resetTimerCues();
  }

  function speak(text, { interrupt = true, fallbackBeep = null, force = false } = {}) {
    if ((!enabled && !force) || !text) return false;
    const synth = getSpeechSynthesis();
    const UtteranceClass = getUtteranceClass();

    if (!synth || typeof synth.speak !== 'function' || !UtteranceClass) {
      if (fallbackBeep) playBeep(fallbackBeep);
      return false;
    }

    try {
      if (typeof synth.resume === 'function') synth.resume();
      if (interrupt) cancelSpeechOnly();

      const utterance = new UtteranceClass(String(text));
      utterance.lang = 'es-ES';
      utterance.rate = rate;
      utterance.pitch = pitch;

      const voice = cachedVoice ?? refreshSpanishVoice();
      if (voice) utterance.voice = voice;

      if (fallbackBeep) {
        utterance.onerror = () => {
          if (enabled || force) playBeep(fallbackBeep);
        };
      }

      synth.speak(utterance);
      speechUnlocked = true;
      return true;
    } catch {
      if (fallbackBeep) playBeep(fallbackBeep);
      return false;
    }
  }

  function onTimerTick({
    durationSeconds,
    remainingSeconds,
    enableMotivation = true,
    countdownFrom = 10,
    minCountdownDuration = 0,
    excludeInitialSecond = false
  }) {
    const cue = evaluateTimerVoiceCue({
      durationSeconds,
      remainingSeconds,
      lastAnnouncedSecond,
      lastMotivationBucket,
      enableMotivation,
      countdownFrom,
      minCountdownDuration,
      excludeInitialSecond
    });
    lastAnnouncedSecond = cue.lastAnnouncedSecond;
    lastMotivationBucket = cue.lastMotivationBucket;

    if (cue.type === 'motivation') {
      speak(cue.text, { interrupt: true, fallbackBeep: null });
    } else if (cue.type === 'countdown') {
      speak(cue.text, { interrupt: false, fallbackBeep: 'countdown' });
    }
    return cue;
  }

  function announcePhase(label, { resetCues = true } = {}) {
    if (resetCues) resetTimerCues();
    if (!label) return false;
    return speak(label, { interrupt: true, fallbackBeep: 'transition' });
  }

  function announceFinish(text = 'Tiempo terminado') {
    resetTimerCues();
    return speak(text, { interrupt: true, fallbackBeep: 'finish' });
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    if (!enabled) cancelSpeechOnly();
    enabledListeners.forEach((listener) => listener(enabled));
    return enabled;
  }

  function toggleEnabled() {
    return setEnabled(!enabled);
  }

  function onEnabledChange(listener) {
    if (typeof listener !== 'function') return () => {};
    enabledListeners.add(listener);
    return () => { enabledListeners.delete(listener); };
  }

  /** Prueba sonido y voz en español tras desbloquear el audio del dispositivo. */
  function testSound() {
    unlockVoice({ silentSpeech: false });
    const beepPlayed = playBeep('test');
    const speechAvailable = speak('Sonido y voz activados', {
      interrupt: true,
      fallbackBeep: null,
      force: true
    });
    return {
      speechAvailable,
      voiceName: cachedVoice?.name ?? null,
      beepPlayed
    };
  }

  function destroy() {
    stop();
    if (synthOnCreate && typeof synthOnCreate.removeEventListener === 'function') {
      synthOnCreate.removeEventListener('voiceschanged', refreshSpanishVoice);
    }
    enabledListeners.clear();
  }

  return {
    get enabled() {
      return enabled;
    },
    setEnabled,
    toggleEnabled,
    onEnabledChange,
    unlockVoice,
    selectSpanishVoice: refreshSpanishVoice,
    playBeep,
    speak,
    stop,
    cancel: stop,
    resetTimerCues,
    onTimerTick,
    announcePhase,
    announceFinish,
    testSound,
    destroy
  };
}
