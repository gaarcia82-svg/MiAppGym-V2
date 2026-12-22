/**
 * Encapsula la sintesis de voz del navegador para avisos hablados.
 */
export function createSpeechService() {
  let enabled = true;

  return {
    get enabled() {
      return enabled;
    },
    setEnabled(value) {
      enabled = Boolean(value);
      if (!enabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    },
    speak(text, { language = 'es-ES', interrupt = true } = {}) {
      if (!enabled || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance !== 'function') {
        return;
      }

      if (interrupt) window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(text));
      utterance.lang = language;
      utterance.rate = 1.15;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };
}

/** Anuncia los últimos cinco segundos en inglés, como en la cuenta atrás original. */
export function announceEnglishCountdown(speech, seconds) {
  const words = { 5: 'Five', 4: 'Four', 3: 'Three', 2: 'Two', 1: 'One' };
  const word = words[seconds];
  if (word) speech.speak(word, { language: 'en-US', interrupt: false });
}

/** Proporciona pitidos breves y diferenciables para cambios de fase y finalizaciones. */
export function createSoundCueService() {
  let context = null;

  function beep(kind = 'transition') {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context ||= new AudioContextClass();
      if (context.state === 'suspended') void context.resume().catch(() => {});
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const ending = kind === 'finish';
      oscillator.type = 'sine';
      oscillator.frequency.value = ending ? 1046 : 740;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(ending ? 0.2 : 0.12, context.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + (ending ? 0.32 : 0.12));
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + (ending ? 0.34 : 0.14));
    } catch (error) {
      console.warn('No se pudo reproducir el aviso sonoro:', error);
    }
  }

  return { beep };
}
