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
    speak(text) {
      if (!enabled || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance !== 'function') {
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(text));
      utterance.lang = 'es-ES';
      utterance.rate = 1.15;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };
}
