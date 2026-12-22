/**
 * Adapta el reconocimiento de voz para dictar texto en formularios.
 */
/** Crea un servicio de dictado que informa los fallos asíncronos al punto de entrada. */
export function createDictationService({ reportError }) {
  /** Inicia el reconocimiento en español y añade el resultado al campo indicado. */
  function start(input) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) throw new Error('Tu navegador no soporta dictado por voz nativo.');

    const recognition = new Recognition();
    recognition.lang = 'es-ES';
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (!transcript) return;
      input.value = [input.value.trim(), transcript].filter(Boolean).join(' ');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    recognition.onerror = (event) => {
      const detail = event.error ? ` (${event.error})` : '';
      reportError(new Error(`No se pudo completar el dictado por voz${detail}.`));
    };
    recognition.start();
  }

  return { start };
}
