/**
 * Gestor de audio ambiental para respiración. Reproduce lluvia/bosque en bucle y controla volumen con fade.
 */
export function createAudioAmbientService() {
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'auto';

  const presets = {
    'forest-rain': {
      label: 'Lluvia en el bosque',
      sources: [
        './assets/audio/forest-rain.mp3',
        './assets/audio/forest-rain.ogg'
      ]
    },
    'rain-woods': {
      label: 'Bosque lluvioso',
      sources: [
        './assets/audio/rain-woods.mp3',
        './assets/audio/rain-woods.ogg'
      ]
    },
    none: {
      label: 'Ninguno',
      sources: []
    }
  };

  let presetId = 'forest-rain';
  let volume = 0.45;
  let fadeFrame = null;

  function setPreset(nextPreset) {
    presetId = presets[nextPreset] ? nextPreset : 'forest-rain';
    const preset = presets[presetId];
    const source = preset.sources[0] || '';
    if (!source || audio.src.endsWith(source)) return;
    audio.src = source;
  }

  async function start({ preset = presetId, initialVolume = volume } = {}) {
    setPreset(preset);
    if (presetId === 'none') return;
    setVolume(initialVolume);
    try {
      await audio.play();
    } catch {
      // Si falla por permisos de autoplay, se ignora sin bloquear el módulo.
    }
  }

  function stop({ fadeOutMs = 220 } = {}) {
    if (fadeFrame) cancelAnimationFrame(fadeFrame);
    if (fadeOutMs <= 0 || audio.paused) {
      audio.pause();
      audio.currentTime = 0;
      return;
    }
    const startVolume = audio.volume;
    const started = performance.now();
    const loop = (now) => {
      const progress = Math.min(1, (now - started) / fadeOutMs);
      audio.volume = Math.max(0, startVolume * (1 - progress));
      if (progress >= 1) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = volume;
        fadeFrame = null;
        return;
      }
      fadeFrame = requestAnimationFrame(loop);
    };
    fadeFrame = requestAnimationFrame(loop);
  }

  function pause({ fadeOutMs = 200 } = {}) {
    if (fadeFrame) cancelAnimationFrame(fadeFrame);
    if (fadeOutMs <= 0 || audio.paused) {
      audio.pause();
      return;
    }
    const startVolume = audio.volume;
    const started = performance.now();
    const loop = (now) => {
      const progress = Math.min(1, (now - started) / fadeOutMs);
      audio.volume = Math.max(0, startVolume * (1 - progress));
      if (progress >= 1) {
        audio.pause();
        audio.volume = volume;
        fadeFrame = null;
        return;
      }
      fadeFrame = requestAnimationFrame(loop);
    };
    fadeFrame = requestAnimationFrame(loop);
  }

  async function resume() {
    if (presetId === 'none') return;
    audio.volume = volume;
    try {
      await audio.play();
    } catch {
      // Ignorado: en algunos móviles puede requerir nueva interacción.
    }
  }

  function setVolume(nextVolume) {
    const parsed = Number(nextVolume);
    volume = Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : volume;
    if (!audio.paused) audio.volume = volume;
  }

  function destroy() {
    if (fadeFrame) cancelAnimationFrame(fadeFrame);
    audio.pause();
    audio.src = '';
  }

  setPreset(presetId);
  return {
    presets,
    get presetId() { return presetId; },
    get volume() { return volume; },
    start,
    stop,
    pause,
    resume,
    setVolume,
    setPreset,
    destroy
  };
}
