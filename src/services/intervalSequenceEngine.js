/**
 * Motor reutilizable de temporizador de intervalos por fases (tipo HIIT / Tabata).
 *
 * No define tiempos médicos ni límites fijos de seguridad: ejecuta en orden cualquier
 * secuencia de fases definida por el usuario con { etiqueta, duracionSegundos, color, avisoVoz }.
 */

const DEFAULT_PHASE_COLOR = '#2563eb';
const DEFAULT_TICK_MS = 250;
const DEFAULT_COUNTDOWN_THRESHOLD_SECONDS = 10;
const DEFAULT_COUNTDOWN_LAST_SECONDS = 5;

const SPANISH_COUNTDOWN_WORDS = {
  1: 'Uno',
  2: 'Dos',
  3: 'Tres',
  4: 'Cuatro',
  5: 'Cinco',
  6: 'Seis',
  7: 'Siete',
  8: 'Ocho',
  9: 'Nueve',
  10: 'Diez'
};

function getHostWindow(customHost) {
  if (customHost) return customHost;
  if (typeof window !== 'undefined') return window;
  return globalThis;
}

function getHostDocument(customDocument) {
  if (customDocument) return customDocument;
  if (typeof document !== 'undefined') return document;
  return null;
}

function roundSeconds(ms) {
  return Math.round(ms) / 1000;
}

function sanitizeInteger(value, fieldName, minValue) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < minValue) {
    throw new Error(`${fieldName} debe ser un número entero mayor o igual que ${minValue}.`);
  }
  return parsed;
}

/**
 * Formatea segundos en formato MM:SS o H:MM:SS si supera una hora.
 */
export function formatIntervalTime(seconds) {
  const safeSeconds = Math.max(0, Math.ceil(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Normaliza y valida la estructura básica de una fase sin imponer límites médicos.
 */
export function normalizeIntervalPhase(phase, index = 0) {
  if (!phase || typeof phase !== 'object') {
    throw new Error(`La fase en la posición ${index + 1} debe ser un objeto.`);
  }

  const duration = Number(phase.duracionSegundos);
  if (!Number.isFinite(duration) || duration < 0) {
    throw new Error(`La duración de la fase ${index + 1} debe ser un número finito mayor o igual que 0.`);
  }

  const etiqueta = String(phase.etiqueta ?? '').trim() || `Fase ${index + 1}`;
  const color = String(phase.color ?? '').trim() || DEFAULT_PHASE_COLOR;
  const avisoVoz = phase.avisoVoz === undefined
    ? etiqueta
    : String(phase.avisoVoz ?? '').trim();

  return {
    etiqueta,
    duracionSegundos: duration,
    color,
    avisoVoz
  };
}

/**
 * Crea una configuración editable de ejemplo con bloque de preparación (Fases A y B)
 * y fases principales (Fases C y D), totalmente personalizable por el usuario.
 */
export function createEditableIntervalConfig(overrides = {}) {
  const defaults = {
    repeticionesPreparacion: 4,
    rondas: 3,
    fasesPreparacion: [
      { etiqueta: 'Inhala', duracionSegundos: 4, color: '#0ea5e9', avisoVoz: 'Inhala' },
      { etiqueta: 'Exhala', duracionSegundos: 6, color: '#6366f1', avisoVoz: 'Exhala' }
    ],
    fases: [
      { etiqueta: 'Mantén', duracionSegundos: 12, color: '#f59e0b', avisoVoz: 'Mantén' },
      { etiqueta: 'Recupera', duracionSegundos: 15, color: '#10b981', avisoVoz: 'Recupera' }
    ]
  };

  return {
    repeticionesPreparacion: overrides.repeticionesPreparacion ?? defaults.repeticionesPreparacion,
    rondas: overrides.rondas ?? defaults.rondas,
    fasesPreparacion: (overrides.fasesPreparacion ?? defaults.fasesPreparacion).map((phase) => ({ ...phase })),
    fases: (overrides.fases ?? defaults.fases).map((phase) => ({ ...phase }))
  };
}

/**
 * Construye la cola completa de pasos en orden y calcula el tiempo total de la secuencia.
 *
 * Admite:
 * - Un array directo de fases: `[fase1, fase2, ...]` (1 ronda).
 * - Un objeto de configuración:
 *   `{ rondas, repeticionesPreparacion, fasesPreparacion, fases }`
 *   (también acepta `fasesPrincipales` como alias de `fases`).
 */
export function buildIntervalQueue(config) {
  const normalizedInput = Array.isArray(config)
    ? { fases: config, rondas: 1, repeticionesPreparacion: 0, fasesPreparacion: [] }
    : config;

  if (!normalizedInput || typeof normalizedInput !== 'object') {
    throw new Error('La configuración de intervalos debe ser un objeto o una lista de fases.');
  }

  const rawPrepPhases = normalizedInput.fasesPreparacion ?? [];
  const rawMainPhases = normalizedInput.fases ?? normalizedInput.fasesPrincipales ?? [];

  if (!Array.isArray(rawPrepPhases) || !Array.isArray(rawMainPhases)) {
    throw new Error('Las listas de fases deben ser arrays.');
  }

  const totalRondas = sanitizeInteger(normalizedInput.rondas ?? 1, 'El número de rondas', 1);
  const defaultPrepReps = rawPrepPhases.length > 0 ? 1 : 0;
  const repeticionesPreparacion = sanitizeInteger(
    normalizedInput.repeticionesPreparacion ?? defaultPrepReps,
    'Las repeticiones de preparación',
    0
  );

  const prepPhases = rawPrepPhases.map((phase, index) => normalizeIntervalPhase(phase, index));
  const mainPhases = rawMainPhases.map((phase, index) => normalizeIntervalPhase(phase, prepPhases.length + index));

  const pasos = [];
  let acumuladoMs = 0;

  for (let ronda = 1; ronda <= totalRondas; ronda += 1) {
    for (let rep = 1; rep <= repeticionesPreparacion; rep += 1) {
      for (const phase of prepPhases) {
        if (phase.duracionSegundos <= 0) continue;
        const duracionMs = Math.round(phase.duracionSegundos * 1000);
        const inicioMs = acumuladoMs;
        acumuladoMs += duracionMs;
        pasos.push({
          indicePaso: pasos.length,
          ronda,
          totalRondas,
          bloque: 'preparacion',
          repeticionPreparacion: rep,
          totalRepeticionesPreparacion: repeticionesPreparacion,
          etiqueta: phase.etiqueta,
          duracionSegundos: phase.duracionSegundos,
          duracionMs,
          color: phase.color,
          avisoVoz: phase.avisoVoz,
          inicioAcumuladoSegundos: roundSeconds(inicioMs),
          finAcumuladoSegundos: roundSeconds(acumuladoMs)
        });
      }
    }

    for (const phase of mainPhases) {
      if (phase.duracionSegundos <= 0) continue;
      const duracionMs = Math.round(phase.duracionSegundos * 1000);
      const inicioMs = acumuladoMs;
      acumuladoMs += duracionMs;
      pasos.push({
        indicePaso: pasos.length,
        ronda,
        totalRondas,
        bloque: 'principal',
        repeticionPreparacion: null,
        totalRepeticionesPreparacion: repeticionesPreparacion,
        etiqueta: phase.etiqueta,
        duracionSegundos: phase.duracionSegundos,
        duracionMs,
        color: phase.color,
        avisoVoz: phase.avisoVoz,
        inicioAcumuladoSegundos: roundSeconds(inicioMs),
        finAcumuladoSegundos: roundSeconds(acumuladoMs)
      });
    }
  }

  if (pasos.length === 0) {
    throw new Error('La secuencia debe incluir al menos una fase con duración mayor que 0 segundos.');
  }

  return {
    pasos,
    duracionTotalSegundos: roundSeconds(acumuladoMs),
    duracionTotalMs: acumuladoMs,
    totalRondas,
    totalPasos: pasos.length,
    repeticionesPreparacion
  };
}

/**
 * Crea una instancia del motor de temporizador de intervalos con síntesis de voz en español,
 * cuenta atrás final para fases de 10 s o más, control Iniciar/Pausar/Reanudar/Detener
 * y limpieza garantizada al pausar, detener o salir.
 */
export function createIntervalSequenceEngine(initialConfig, options = {}) {
  const host = getHostWindow(options.host);
  const doc = getHostDocument(options.document);
  const now = typeof options.now === 'function' ? options.now : () => Date.now();
  const tickMs = Number.isFinite(options.tickMs) && options.tickMs > 0
    ? options.tickMs
    : DEFAULT_TICK_MS;
  const umbralCuentaAtrasSegundos = Number.isFinite(options.umbralCuentaAtrasSegundos)
    ? options.umbralCuentaAtrasSegundos
    : DEFAULT_COUNTDOWN_THRESHOLD_SECONDS;
  const ultimosSegundosCuentaAtras = Number.isInteger(options.ultimosSegundosCuentaAtras) && options.ultimosSegundosCuentaAtras >= 0
    ? options.ultimosSegundosCuentaAtras
    : DEFAULT_COUNTDOWN_LAST_SECONDS;
  const avisoFin = options.avisoFin === undefined ? 'Secuencia completada' : String(options.avisoFin ?? '').trim();

  let queue = buildIntervalQueue(initialConfig);
  let estado = 'idle'; // 'idle' | 'running' | 'paused' | 'completed'
  let indicePaso = 0;
  let remainingPhaseMs = queue.pasos[0].duracionMs;
  let phaseDeadline = 0;
  let intervalId = null;
  let vozActiva = options.vozActiva !== false;
  let ultimoSegundoAnunciado = null;
  let destroyed = false;

  const listeners = new Set();
  if (typeof options.onUpdate === 'function') listeners.add(options.onUpdate);

  function getSpeechSynthesis() {
    return host?.speechSynthesis ?? null;
  }

  function getUtteranceConstructor() {
    if (typeof options.Utterance === 'function') return options.Utterance;
    if (typeof host?.SpeechSynthesisUtterance === 'function') return host.SpeechSynthesisUtterance;
    if (typeof globalThis.SpeechSynthesisUtterance === 'function') return globalThis.SpeechSynthesisUtterance;
    return null;
  }

  function cancelarVoz() {
    const synth = getSpeechSynthesis();
    if (synth && typeof synth.cancel === 'function') {
      synth.cancel();
    }
  }

  function hablar(texto, { interrumpir = true } = {}) {
    if (!vozActiva || !texto) return;
    const synth = getSpeechSynthesis();
    const UtteranceClass = getUtteranceConstructor();
    if (!synth || typeof synth.speak !== 'function' || !UtteranceClass) return;

    if (interrumpir) cancelarVoz();
    const utterance = new UtteranceClass(String(texto));
    utterance.lang = 'es-ES';
    utterance.rate = 1.05;
    utterance.pitch = 1;
    synth.speak(utterance);
  }

  function detenerIntervalo() {
    if (intervalId !== null) {
      host.clearInterval(intervalId);
      intervalId = null;
    }
  }

  function calcularMsRestantesPosteriores(stepIndex) {
    let total = 0;
    for (let i = stepIndex + 1; i < queue.pasos.length; i += 1) {
      total += queue.pasos[i].duracionMs;
    }
    return total;
  }

  function getState() {
    const completed = estado === 'completed';
    const pasoActual = completed ? queue.pasos[queue.pasos.length - 1] : queue.pasos[indicePaso];
    const currentPhaseMs = completed ? 0 : Math.max(0, remainingPhaseMs);
    const totalRemainingMs = completed
      ? 0
      : currentPhaseMs + calcularMsRestantesPosteriores(indicePaso);
    const segundosRestantes = completed ? 0 : Math.ceil(currentPhaseMs / 1000);
    const tiempoTotalRestanteSegundos = completed ? 0 : Math.ceil(totalRemainingMs / 1000);
    const progresoFase = completed
      ? 1
      : pasoActual.duracionMs > 0
        ? Math.min(1, Math.max(0, 1 - currentPhaseMs / pasoActual.duracionMs))
        : 1;
    const progresoTotal = queue.duracionTotalMs > 0
      ? Math.min(1, Math.max(0, 1 - totalRemainingMs / queue.duracionTotalMs))
      : 1;
    const rondaActual = pasoActual.ronda;
    const totalRondas = queue.totalRondas;

    return {
      estado,
      indicePaso: completed ? queue.pasos.length - 1 : indicePaso,
      totalPasos: queue.totalPasos,
      pasoActual,
      etiquetaActual: completed ? 'Completado' : pasoActual.etiqueta,
      colorActual: pasoActual.color,
      segundosRestantes,
      progresoFase,
      progresoTotal,
      rondaActual,
      totalRondas,
      textoProgresoRonda: `Ronda ${rondaActual} de ${totalRondas}`,
      tiempoTotalSegundos: queue.duracionTotalSegundos,
      tiempoTotalRestanteSegundos,
      textoTiempoTotal: formatIntervalTime(queue.duracionTotalSegundos),
      textoTiempoTotalRestante: formatIntervalTime(tiempoTotalRestanteSegundos),
      vozActiva,
      pasos: queue.pasos
    };
  }

  function emitUpdate() {
    const snapshot = getState();
    listeners.forEach((listener) => listener(snapshot));
    return snapshot;
  }

  function anunciarEntradaPaso(paso) {
    ultimoSegundoAnunciado = null;
    if (paso.avisoVoz) {
      hablar(paso.avisoVoz, { interrumpir: true });
    }
    if (typeof options.onPhaseChange === 'function') {
      options.onPhaseChange(paso, getState());
    }
  }

  function comprobarCuentaAtrasFinal(paso, segundosRestantes) {
    if (paso.duracionSegundos < umbralCuentaAtrasSegundos) return;
    if (ultimosSegundosCuentaAtras <= 0) return;
    if (segundosRestantes < 1 || segundosRestantes > ultimosSegundosCuentaAtras) return;
    if (segundosRestantes >= paso.duracionSegundos) return;
    if (segundosRestantes === ultimoSegundoAnunciado) return;

    ultimoSegundoAnunciado = segundosRestantes;
    const palabra = SPANISH_COUNTDOWN_WORDS[segundosRestantes] ?? String(segundosRestantes);
    hablar(palabra, { interrumpir: false });
  }

  function completarSecuencia() {
    detenerIntervalo();
    estado = 'completed';
    remainingPhaseMs = 0;
    ultimoSegundoAnunciado = null;
    const snapshot = emitUpdate();
    if (avisoFin) {
      hablar(avisoFin, { interrumpir: true });
    }
    if (typeof options.onComplete === 'function') {
      options.onComplete(snapshot);
    }
  }

  function tick() {
    if (estado !== 'running') return;
    const currentTime = now();
    remainingPhaseMs = Math.max(0, phaseDeadline - currentTime);

    if (remainingPhaseMs <= 0) {
      if (indicePaso + 1 >= queue.pasos.length) {
        completarSecuencia();
        return;
      }

      indicePaso += 1;
      const siguientePaso = queue.pasos[indicePaso];
      remainingPhaseMs = siguientePaso.duracionMs;
      phaseDeadline = currentTime + remainingPhaseMs;
      anunciarEntradaPaso(siguientePaso);
      emitUpdate();
      return;
    }

    const pasoActual = queue.pasos[indicePaso];
    const segundosRestantes = Math.ceil(remainingPhaseMs / 1000);
    comprobarCuentaAtrasFinal(pasoActual, segundosRestantes);
    emitUpdate();
  }

  function iniciarIntervalo() {
    if (intervalId !== null) return;
    intervalId = host.setInterval(tick, tickMs);
  }

  function iniciar() {
    if (destroyed) throw new Error('No se puede iniciar un motor destruido.');
    detenerIntervalo();
    cancelarVoz();

    indicePaso = 0;
    const primerPaso = queue.pasos[0];
    remainingPhaseMs = primerPaso.duracionMs;
    phaseDeadline = now() + remainingPhaseMs;
    estado = 'running';

    anunciarEntradaPaso(primerPaso);
    iniciarIntervalo();
    return emitUpdate();
  }

  function pausar() {
    detenerIntervalo();
    cancelarVoz();
    if (estado !== 'running') return getState();

    remainingPhaseMs = Math.max(0, phaseDeadline - now());
    estado = 'paused';
    return emitUpdate();
  }

  function reanudar() {
    if (destroyed) throw new Error('No se puede reanudar un motor destruido.');
    if (estado !== 'paused') return getState();

    phaseDeadline = now() + remainingPhaseMs;
    estado = 'running';
    iniciarIntervalo();
    return emitUpdate();
  }

  function alternarPausa() {
    if (estado === 'running') return pausar();
    if (estado === 'paused') return reanudar();
    return getState();
  }

  function detener() {
    detenerIntervalo();
    cancelarVoz();
    estado = 'idle';
    indicePaso = 0;
    remainingPhaseMs = queue.pasos[0].duracionMs;
    phaseDeadline = 0;
    ultimoSegundoAnunciado = null;
    return emitUpdate();
  }

  function actualizarConfiguracion(nuevaConfig) {
    const nuevaCola = buildIntervalQueue(nuevaConfig);
    detenerIntervalo();
    cancelarVoz();
    queue = nuevaCola;
    estado = 'idle';
    indicePaso = 0;
    remainingPhaseMs = queue.pasos[0].duracionMs;
    phaseDeadline = 0;
    ultimoSegundoAnunciado = null;
    return emitUpdate();
  }

  function setVozActiva(activa) {
    vozActiva = Boolean(activa);
    if (!vozActiva) cancelarVoz();
    return emitUpdate();
  }

  function suscribir(listener) {
    if (typeof listener !== 'function') {
      throw new Error('El suscriptor debe ser una función.');
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function onVisibilityChange() {
    if (doc?.hidden && estado === 'running') {
      pausar();
    }
  }

  function onPageExit() {
    detenerIntervalo();
    cancelarVoz();
    if (estado === 'running') {
      remainingPhaseMs = Math.max(0, phaseDeadline - now());
      estado = 'paused';
      emitUpdate();
    }
  }

  if (doc && typeof doc.addEventListener === 'function') {
    doc.addEventListener('visibilitychange', onVisibilityChange);
  }
  if (host && typeof host.addEventListener === 'function') {
    host.addEventListener('pagehide', onPageExit);
    host.addEventListener('beforeunload', onPageExit);
  }

  function destruir() {
    if (destroyed) return;
    destroyed = true;
    detenerIntervalo();
    cancelarVoz();
    if (doc && typeof doc.removeEventListener === 'function') {
      doc.removeEventListener('visibilitychange', onVisibilityChange);
    }
    if (host && typeof host.removeEventListener === 'function') {
      host.removeEventListener('pagehide', onPageExit);
      host.removeEventListener('beforeunload', onPageExit);
    }
    listeners.clear();
  }

  return {
    getState,
    iniciar,
    start: iniciar,
    pausar,
    pause: pausar,
    reanudar,
    resume: reanudar,
    alternarPausa,
    togglePause: alternarPausa,
    detener,
    stop: detener,
    actualizarConfiguracion,
    updateConfig: actualizarConfiguracion,
    setVozActiva,
    setVoiceEnabled: setVozActiva,
    suscribir,
    subscribe: suscribir,
    destruir,
    destroy: destruir
  };
}

function createDomElement(doc, tag, className = '', text = '') {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}

function createDomButton(doc, label, action, className = '') {
  const button = createDomElement(doc, 'button', className, label);
  button.type = 'button';
  button.dataset.intervalAction = action;
  return button;
}

function createPhaseEditorRow(doc, title, phase, groupKey, phaseIndex) {
  const row = createDomElement(doc, 'fieldset', 'interval-phase-editor');
  row.style.border = '1px solid var(--border, #cbd5e1)';
  row.style.borderRadius = '10px';
  row.style.padding = '0.65rem';
  row.style.margin = '0';

  const legend = createDomElement(doc, 'legend', '', title);
  legend.style.fontWeight = '700';
  legend.style.fontSize = '0.85rem';
  row.append(legend);

  const grid = createDomElement(doc, 'div', 'interval-phase-grid');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(120px, 1fr))';
  grid.style.gap = '0.5rem';

  function field(labelText, type, fieldName, value, extra = {}) {
    const label = createDomElement(doc, 'label', '');
    label.style.display = 'flex';
    label.style.flexDirection = 'column';
    label.style.gap = '0.2rem';
    label.style.fontSize = '0.8rem';
    label.append(createDomElement(doc, 'span', '', labelText));
    const input = doc.createElement('input');
    input.type = type;
    input.value = String(value);
    input.dataset.intervalGroup = groupKey;
    input.dataset.intervalIndex = String(phaseIndex);
    input.dataset.intervalField = fieldName;
    if (type === 'color') {
      input.style.minHeight = '2.25rem';
      input.style.padding = '0.15rem';
    }
    Object.entries(extra).forEach(([key, val]) => {
      input.setAttribute(key, String(val));
    });
    label.append(input);
    return label;
  }

  grid.append(
    field('Etiqueta', 'text', 'etiqueta', phase.etiqueta),
    field('Duración (s)', 'number', 'duracionSegundos', phase.duracionSegundos, { min: '0', step: '1' }),
    field('Color', 'color', 'color', phase.color || DEFAULT_PHASE_COLOR),
    field('Aviso voz', 'text', 'avisoVoz', phase.avisoVoz ?? phase.etiqueta)
  );

  row.append(grid);
  return row;
}

/**
 * Monta en un contenedor DOM la interfaz completa del temporizador de intervalos:
 * - Pantalla con etiqueta de fase actual, segundos restantes, color de la fase y progreso
 *   (`Ronda X de Y` y tiempo total restante).
 * - Botones de Iniciar, Pausar/Reanudar y Detener.
 * - Panel opcional editable por el usuario (preparación, fases A-D, rondas).
 */
export function mountIntervalSequenceWidget(container, options = {}) {
  if (!container) {
    throw new Error('Se requiere un contenedor DOM válido para montar el temporizador.');
  }

  const doc = options.document ?? container.ownerDocument ?? getHostDocument();
  const editable = options.editable !== false;
  const initialConfig = options.config ?? createEditableIntervalConfig();
  const engine = createIntervalSequenceEngine(initialConfig, options);

  const root = createDomElement(doc, 'section', 'card interval-sequence-widget');
  root.style.display = 'grid';
  root.style.gap = '0.85rem';
  root.style.padding = '1rem';
  root.style.borderRadius = '14px';
  root.style.border = '2px solid var(--interval-phase-color, #2563eb)';

  if (options.titulo || options.descripcion) {
    const intro = createDomElement(doc, 'div', 'interval-sequence-intro');
    if (options.titulo) {
      const heading = createDomElement(doc, 'h3', '', options.titulo);
      heading.style.margin = '0';
      intro.append(heading);
    }
    if (options.descripcion) {
      const desc = createDomElement(doc, 'p', 'muted', options.descripcion);
      desc.style.margin = '0.25rem 0 0';
      intro.append(desc);
    }
    root.append(intro);
  }

  const header = createDomElement(doc, 'div', 'interval-sequence-header');
  header.style.display = 'flex';
  header.style.justifyContent = 'space-between';
  header.style.alignItems = 'center';
  header.style.flexWrap = 'wrap';
  header.style.gap = '0.5rem';

  const roundBadge = createDomElement(doc, 'span', 'interval-round-progress');
  roundBadge.dataset.intervalRole = 'round-progress';
  roundBadge.style.fontWeight = '700';
  roundBadge.style.fontSize = '0.9rem';

  const totalRemainingText = createDomElement(doc, 'span', 'interval-total-remaining');
  totalRemainingText.dataset.intervalRole = 'total-remaining';
  totalRemainingText.style.fontSize = '0.9rem';

  header.append(roundBadge, totalRemainingText);

  const display = createDomElement(doc, 'div', 'interval-phase-display');
  display.setAttribute('aria-live', 'polite');
  display.style.display = 'grid';
  display.style.justifyItems = 'center';
  display.style.gap = '0.35rem';
  display.style.padding = '1rem';
  display.style.borderRadius = '12px';
  display.style.border = '2px solid var(--interval-phase-color, #2563eb)';
  display.style.textAlign = 'center';

  const colorDot = createDomElement(doc, 'span', 'interval-phase-color-indicator');
  colorDot.dataset.intervalRole = 'phase-color';
  colorDot.style.display = 'inline-block';
  colorDot.style.width = '14px';
  colorDot.style.height = '14px';
  colorDot.style.borderRadius = '999px';

  const phaseHeader = createDomElement(doc, 'div', 'interval-phase-title-row');
  phaseHeader.style.display = 'inline-flex';
  phaseHeader.style.alignItems = 'center';
  phaseHeader.style.gap = '0.45rem';

  const phaseLabel = createDomElement(doc, 'strong', 'interval-phase-label');
  phaseLabel.dataset.intervalRole = 'phase-label';
  phaseLabel.style.fontSize = '1.35rem';

  phaseHeader.append(colorDot, phaseLabel);

  const phaseSeconds = createDomElement(doc, 'div', 'interval-phase-seconds');
  phaseSeconds.dataset.intervalRole = 'phase-seconds';
  phaseSeconds.style.fontSize = '2.75rem';
  phaseSeconds.style.fontWeight = '800';
  phaseSeconds.style.lineHeight = '1.1';

  const phaseProgress = doc.createElement('progress');
  phaseProgress.max = 100;
  phaseProgress.value = 0;
  phaseProgress.dataset.intervalRole = 'phase-progress';
  phaseProgress.style.width = '100%';

  const totalProgress = doc.createElement('progress');
  totalProgress.max = 100;
  totalProgress.value = 0;
  totalProgress.dataset.intervalRole = 'total-progress';
  totalProgress.style.width = '100%';

  display.append(phaseHeader, phaseSeconds, phaseProgress, totalProgress);

  const controls = createDomElement(doc, 'div', 'interval-sequence-controls');
  controls.style.display = 'flex';
  controls.style.flexWrap = 'wrap';
  controls.style.alignItems = 'center';
  controls.style.gap = '0.5rem';

  const startButton = createDomButton(doc, 'Iniciar', 'start', 'btn-primary-full');
  const pauseButton = createDomButton(doc, 'Pausar', 'toggle-pause', 'btn-outline-full');
  const stopButton = createDomButton(doc, 'Detener', 'stop', 'btn-ghost-sm');
  [startButton, pauseButton].forEach((btn) => { btn.style.flex = '1 1 110px'; });

  const voiceToggleLabel = createDomElement(doc, 'label', 'interval-voice-toggle');
  voiceToggleLabel.style.display = 'inline-flex';
  voiceToggleLabel.style.alignItems = 'center';
  voiceToggleLabel.style.gap = '0.35rem';
  voiceToggleLabel.style.margin = '0 0 0 auto';
  const voiceCheckbox = doc.createElement('input');
  voiceCheckbox.type = 'checkbox';
  voiceCheckbox.checked = engine.getState().vozActiva;
  voiceCheckbox.dataset.intervalAction = 'toggle-voice';
  voiceCheckbox.style.width = 'auto';
  voiceCheckbox.style.margin = '0';
  voiceToggleLabel.append(voiceCheckbox, createDomElement(doc, 'span', '', 'Voz'));

  controls.append(startButton, pauseButton, stopButton, voiceToggleLabel);

  const errorBanner = createDomElement(doc, 'p', 'interval-sequence-error');
  errorBanner.setAttribute('role', 'alert');
  errorBanner.hidden = true;
  errorBanner.style.color = '#dc2626';
  errorBanner.style.margin = '0';

  root.append(header, display, controls, errorBanner);

  let form = null;
  if (editable && !Array.isArray(initialConfig)) {
    form = createDomElement(doc, 'form', 'interval-sequence-config');
    form.style.display = 'grid';
    form.style.gap = '0.65rem';

    const countersRow = createDomElement(doc, 'div', 'interval-sequence-counters');
    countersRow.style.display = 'grid';
    countersRow.style.gridTemplateColumns = 'repeat(auto-fit, minmax(160px, 1fr))';
    countersRow.style.gap = '0.5rem';

    const prepRepsLabel = createDomElement(doc, 'label', '');
    prepRepsLabel.style.display = 'flex';
    prepRepsLabel.style.flexDirection = 'column';
    prepRepsLabel.style.gap = '0.2rem';
    prepRepsLabel.append(createDomElement(doc, 'span', '', 'Repeticiones bloque preparación'));
    const prepRepsInput = doc.createElement('input');
    prepRepsInput.type = 'number';
    prepRepsInput.min = '0';
    prepRepsInput.step = '1';
    prepRepsInput.value = String(initialConfig.repeticionesPreparacion ?? (initialConfig.fasesPreparacion?.length ? 1 : 0));
    prepRepsInput.dataset.intervalField = 'repeticionesPreparacion';
    prepRepsLabel.append(prepRepsInput);

    const roundsLabel = createDomElement(doc, 'label', '');
    roundsLabel.style.display = 'flex';
    roundsLabel.style.flexDirection = 'column';
    roundsLabel.style.gap = '0.2rem';
    roundsLabel.append(createDomElement(doc, 'span', '', 'Número total de rondas'));
    const roundsInput = doc.createElement('input');
    roundsInput.type = 'number';
    roundsInput.min = '1';
    roundsInput.step = '1';
    roundsInput.value = String(initialConfig.rondas ?? 1);
    roundsInput.dataset.intervalField = 'rondas';
    roundsLabel.append(roundsInput);

    countersRow.append(prepRepsLabel, roundsLabel);
    form.append(countersRow);

    const prepList = initialConfig.fasesPreparacion ?? [];
    const mainList = initialConfig.fases ?? initialConfig.fasesPrincipales ?? [];
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    prepList.forEach((phase, idx) => {
      const letter = letters[idx] ?? String(idx + 1);
      form.append(createPhaseEditorRow(doc, `Fase ${letter} (Preparación)`, phase, 'fasesPreparacion', idx));
    });

    mainList.forEach((phase, idx) => {
      const letter = letters[prepList.length + idx] ?? String(prepList.length + idx + 1);
      form.append(createPhaseEditorRow(doc, `Fase ${letter}`, phase, 'fases', idx));
    });

    root.append(form);
  }

  function render(state) {
    root.style.setProperty('--interval-phase-color', state.colorActual);
    root.style.borderColor = state.colorActual;
    display.style.borderColor = state.colorActual;
    colorDot.style.backgroundColor = state.colorActual;
    phaseSeconds.style.color = state.colorActual;

    phaseLabel.textContent = state.etiquetaActual;
    phaseSeconds.textContent = `${state.segundosRestantes} s`;
    roundBadge.textContent = state.textoProgresoRonda;
    totalRemainingText.textContent = `Tiempo total restante: ${state.textoTiempoTotalRestante}`;

    phaseProgress.value = Math.round(state.progresoFase * 100);
    totalProgress.value = Math.round(state.progresoTotal * 100);

    const isRunning = state.estado === 'running';
    const isPaused = state.estado === 'paused';
    const isIdle = state.estado === 'idle';

    startButton.disabled = isRunning;
    pauseButton.disabled = !isRunning && !isPaused;
    pauseButton.textContent = isPaused ? 'Reanudar' : 'Pausar';
    stopButton.disabled = isIdle;
    voiceCheckbox.checked = state.vozActiva;
  }

  function readFormConfig() {
    if (!form) return null;
    const inputs = Array.from(form.querySelectorAll('input'));
    const nextConfig = {
      repeticionesPreparacion: 0,
      rondas: 1,
      fasesPreparacion: [],
      fases: []
    };

    inputs.forEach((input) => {
      const field = input.dataset.intervalField;
      const group = input.dataset.intervalGroup;
      if (!group) {
        nextConfig[field] = Number(input.value);
        return;
      }
      const idx = Number(input.dataset.intervalIndex);
      nextConfig[group][idx] ||= {};
      nextConfig[group][idx][field] = field === 'duracionSegundos'
        ? Number(input.value)
        : input.value;
    });

    return nextConfig;
  }

  function applyFormConfig() {
    if (!form) return true;
    try {
      const nextConfig = readFormConfig();
      engine.actualizarConfiguracion(nextConfig);
      errorBanner.textContent = '';
      errorBanner.hidden = true;
      return true;
    } catch (error) {
      errorBanner.textContent = error.message;
      errorBanner.hidden = false;
      return false;
    }
  }

  function onClick(event) {
    const target = event.target?.closest?.('[data-interval-action]');
    if (!target) return;
    const action = target.dataset.intervalAction;
    if (action === 'start') {
      if (form && engine.getState().estado !== 'running' && !applyFormConfig()) return;
      if (typeof options.onStart === 'function') options.onStart();
      engine.iniciar();
    } else if (action === 'toggle-pause') {
      if (engine.getState().estado === 'paused' && typeof options.onStart === 'function') {
        options.onStart();
      }
      engine.alternarPausa();
    } else if (action === 'stop') {
      engine.detener();
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    if (engine.getState().estado === 'idle') applyFormConfig();
  }

  function onChange(event) {
    const target = event.target;
    if (!target) return;
    if (target.dataset?.intervalAction === 'toggle-voice') {
      engine.setVozActiva(target.checked);
      return;
    }
    if (form && form.contains(target) && engine.getState().estado === 'idle') {
      applyFormConfig();
    }
  }

  const unsubscribe = engine.suscribir(render);
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  if (form) form.addEventListener('submit', onSubmit);

  if (typeof container.replaceChildren === 'function') {
    container.replaceChildren(root);
  } else {
    container.appendChild(root);
  }
  render(engine.getState());

  function destroy() {
    unsubscribe();
    root.removeEventListener('click', onClick);
    root.removeEventListener('change', onChange);
    if (form) form.removeEventListener('submit', onSubmit);
    engine.destruir();
    if (typeof root.remove === 'function') root.remove();
  }

  return {
    engine,
    element: root,
    applyFormConfig,
    destroy,
    destruir: destroy
  };
}
