/**
 * Gestor de sonido ambiente para respiración inmersiva.
 * Genera lluvia suave y ambiente de bosque mediante Web Audio API (100 % offline,
 * sin archivos MP3 externos que fallen con 404) con fade suave y control de volumen en vivo.
 */
export function createAudioAmbientService() {
  const presets = {
    'forest-rain': {
      label: 'Lluvia en el bosque',
      cutoffHz: 1150,
      lfoHz: 0.14,
      lfoDepth: 260,
      gainScale: 0.24
    },
    'rain-woods': {
      label: 'Bosque lluvioso',
      cutoffHz: 680,
      lfoHz: 0.08,
      lfoDepth: 190,
      gainScale: 0.3
    },
    none: {
      label: 'Ninguno',
      cutoffHz: 0,
      lfoHz: 0,
      lfoDepth: 0,
      gainScale: 0
    }
  };

  let presetId = 'forest-rain';
  let volume = 0.45;
  let context = null;
  let activeNodes = null;
  let playing = false;
  let stopTimer = null;

  function ensureContext() {
    const host = typeof window !== 'undefined' ? window : globalThis;
    const AudioContextClass = host?.AudioContext || host?.webkitAudioContext || null;
    if (typeof AudioContextClass !== 'function') return null;
    if (!context) context = new AudioContextClass();
    if (context.state === 'suspended' && typeof context.resume === 'function') {
      void Promise.resolve(context.resume()).catch(() => {});
    }
    return context;
  }

  function createNoiseBuffer(ctx, brownian = false) {
    const sampleRate = ctx.sampleRate || 44100;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(2, length, sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        if (brownian) {
          lastOut = (lastOut + 0.03 * white) / 1.03;
          data[i] = lastOut * 2.4;
        } else {
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.96300 * b1 + white * 0.2965164;
          b2 = 0.57000 * b2 + white * 1.0526913;
          data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
        }
      }
    }
    return buffer;
  }

  function teardownNodes() {
    if (stopTimer) {
      clearTimeout(stopTimer);
      stopTimer = null;
    }
    if (!activeNodes) return;
    try {
      activeNodes.source.stop();
      activeNodes.lfo.stop();
      activeNodes.source.disconnect();
      activeNodes.lfo.disconnect();
      activeNodes.filter.disconnect();
      activeNodes.gain.disconnect();
    } catch {
      // Ignora desconexiones de nodos ya detenidos.
    }
    activeNodes = null;
    playing = false;
  }

  function buildGraph(ctx, preset) {
    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, presetId === 'rain-woods');
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = preset.cutoffHz;
    filter.Q.value = 0.7;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = preset.lfoHz;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = preset.lfoDepth;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const targetGain = Math.max(0.0001, volume * preset.gainScale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(targetGain, now + 0.32);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    lfo.start(now);

    return { source, filter, lfo, lfoGain, gain, preset };
  }

  function setPreset(nextPreset) {
    const normalized = presets[nextPreset] ? nextPreset : 'forest-rain';
    const changed = normalized !== presetId;
    presetId = normalized;
    if (changed && playing) {
      if (presetId === 'none') stop({ fadeOutMs: 180 });
      else void start({ preset: presetId, initialVolume: volume });
    }
  }

  function unlock() {
    ensureContext();
  }

  async function start({ preset = presetId, initialVolume = volume } = {}) {
    presetId = presets[preset] ? preset : 'forest-rain';
    setVolume(initialVolume);
    teardownNodes();
    if (presetId === 'none') return;
    try {
      const ctx = ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      activeNodes = buildGraph(ctx, presets[presetId]);
      playing = true;
    } catch {
      playing = false;
    }
  }

  function fadeOutAndTeardown(fadeOutMs) {
    if (!activeNodes || !context) {
      teardownNodes();
      return;
    }
    if (stopTimer) {
      clearTimeout(stopTimer);
      stopTimer = null;
    }
    const ms = Math.max(0, Number(fadeOutMs) || 0);
    if (ms === 0) {
      teardownNodes();
      return;
    }
    try {
      const now = context.currentTime;
      const gainParam = activeNodes.gain.gain;
      gainParam.cancelScheduledValues(now);
      gainParam.setValueAtTime(Math.max(0.0001, gainParam.value), now);
      gainParam.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
      playing = false;
      stopTimer = setTimeout(() => {
        teardownNodes();
      }, ms + 30);
    } catch {
      teardownNodes();
    }
  }

  function stop({ fadeOutMs = 220 } = {}) {
    fadeOutAndTeardown(fadeOutMs);
  }

  function pause({ fadeOutMs = 180 } = {}) {
    fadeOutAndTeardown(fadeOutMs);
  }

  async function resume() {
    if (presetId === 'none') return;
    await start({ preset: presetId, initialVolume: volume });
  }

  function setVolume(nextVolume) {
    const parsed = Number(nextVolume);
    volume = Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : volume;
    if (activeNodes && context && playing) {
      const now = context.currentTime;
      const target = Math.max(0.0001, volume * activeNodes.preset.gainScale);
      activeNodes.gain.gain.setTargetAtTime(target, now, 0.05);
    }
  }

  function destroy() {
    teardownNodes();
    if (context && typeof context.close === 'function') {
      void context.close().catch(() => {});
      context = null;
    }
  }

  return {
    presets,
    get presetId() { return presetId; },
    get volume() { return volume; },
    get isPlaying() { return playing; },
    unlock,
    start,
    stop,
    pause,
    resume,
    setVolume,
    setPreset,
    destroy
  };
}
