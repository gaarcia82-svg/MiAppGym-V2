/** Interfaz modular de Hipopresivos; usa dominio y repositorios inyectados desde featureRegistry.js. */
import {
  HIPO_CILINDRO,
  HIPO_EJERCICIOS,
  HIPO_GLOSARIO,
  HIPO_PAUTAS,
  HIPO_PLAN_8_SEMANAS,
  HIPO_QUIZ,
  HIPO_TEORIA
} from '../data/hypopressiveData.js';
import {
  extractHypopressiveYoutubeId,
  getHypopressiveExercises,
  gradeHypopressiveQuiz,
  HIPO_LINK_CATEGORIES,
  normalizeHypopressiveUrl,
  readHypopressiveData
} from '../domain/hypopressive.js';
import { createHypopressiveTimeline, hypopressiveRemainingMs } from '../domain/hypopressivePractice.js';
import { createEditableIntervalConfig, mountIntervalSequenceWidget } from '../services/intervalSequenceEngine.js';
import { createVoiceCoach, syncVoiceToggleButton } from '../services/voiceCoach.js';
import { createElement } from '../ui/dom.js';
import { crearControlesFotoApp, guardarFotoApp, quitarFotoApp, resolverFotoApp } from '../services/appMediaAndSync.js';
import { confirmAction } from '../ui/confirmAction.js';
import { breathingGuideProgress, drawBreathingGuide } from '../ui/breathingGuide.js';
import { showToast } from '../ui/toast.js';

const el = (tag, className = '', text = '') => createElement(tag, className, text);

/** Pantalla encapsulada de academia, práctica y progreso; persiste mediante repositorios inyectados. */
export function createHypopressiveFeature({
  saveWeek,
  saveCustomExercise,
  deleteCustomExercise,
  savePhoto,
  saveLink,
  deleteLink,
  saveQuizScore,
  saveAssessment,
  saveSession,
  runAction
}) {
  const root = document.getElementById('mente-hypopressive-panel');
  const content = document.getElementById('hypopressive-content');
  const back = el('button', 'btn-ghost-sm hypopressive-back', '← Volver a Mente y estudio');
  back.type = 'button';
  back.dataset.menteTab = 'breathing';
  root.prepend(back);
  let database = {};
  let activeTab = 'academia';
  let selectedLayer = 'diafragma';
  let levelFilter = 'Todas';
  let searchText = '';
  let linkFilter = '';
  let sequence = ['hipo-venus'];
  let exerciseIndex = 0;
  let timeline = [];
  let stepIndex = 0;
  let remainingMs = 0;
  let elapsedPracticeMs = 0;
  let intervalElapsedSec = 0;
  let timer = null;
  let phaseDeadline = 0;
  let lastTick = 0;
  let practiceNotice = '';
  const practiceSettings = {
    'practice-inhale': 2,
    'practice-exhale': 4,
    'practice-hold': 5,
    'practice-recovery': 10,
    'practice-cycles': 3,
    'practice-reps': 3
  };
  let voiceEnabled = true;
  let voiceInUse = false;
  const voiceCoach = createVoiceCoach({ enabled: voiceEnabled });
  let intervalSlot = null;
  let intervalWidget = null;

  function pauseIntervalWidget() {
    if (intervalWidget?.engine.getState().estado === 'running') {
      intervalWidget.engine.pausar();
    }
  }

  function ensureIntervalWidget() {
    if (intervalSlot) return intervalSlot;
    intervalSlot = el('div', 'mt-1');
    intervalSlot.id = 'hypopressive-interval-engine';
    intervalWidget = mountIntervalSequenceWidget(intervalSlot, {
      titulo: '⏱️ Temporizador de intervalos por fases',
      descripcion: 'Configura libremente repeticiones de preparación, fases A–D y rondas con guía por voz.',
      config: createEditableIntervalConfig({
        repeticionesPreparacion: 4,
        rondas: 3,
        fasesPreparacion: [
          { etiqueta: 'Inhala', duracionSegundos: 2, color: '#0ea5e9', avisoVoz: 'Inhala' },
          { etiqueta: 'Exhala', duracionSegundos: 4, color: '#6366f1', avisoVoz: 'Exhala' }
        ],
        fases: [
          { etiqueta: 'Mantén / Pausa', duracionSegundos: 10, color: '#f59e0b', avisoVoz: 'Mantén' },
          { etiqueta: 'Recupera', duracionSegundos: 10, color: '#10b981', avisoVoz: 'Recupera' }
        ]
      }),
      onStart: () => {
        if (timer) pausePractice('Pausado al iniciar el temporizador de intervalos.');
      }
    });
    intervalWidget.engine.suscribir((state) => {
      if (!state) return;
      if (state.estado === 'running' || state.estado === 'paused' || state.estado === 'completed') {
        const doneSec = Math.max(0, Math.round((Number(state.tiempoTotalSegundos) || 0) - (Number(state.tiempoTotalRestanteSegundos) || 0)));
        if (doneSec > intervalElapsedSec) {
          intervalElapsedSec = doneSec;
          updatePracticeDisplay();
        }
      }
    });
    return intervalSlot;
  }

  function totalElapsedSeconds() {
    return Math.floor(elapsedPracticeMs / 1000) + intervalElapsedSec;
  }

  function plannedPracticeSeconds() {
    try {
      const preview = timeline.length ? timeline : createHypopressiveTimeline(practiceConfig(), sequence.length, exerciseIndex);
      return Math.max(1, preview.reduce((sum, item) => sum + item.duration, 0));
    } catch {
      return 60;
    }
  }

  const getExercises = () => getHypopressiveExercises(database);
  const activeExercise = () => getExercises().find((exercise) => exercise.id === sequence[exerciseIndex]) ?? HIPO_EJERCICIOS[0];
  const practiceConfig = () => ({
    inhale: practiceSettings['practice-inhale'], exhale: practiceSettings['practice-exhale'],
    hold: practiceSettings['practice-hold'], recovery: practiceSettings['practice-recovery'],
    cycles: practiceSettings['practice-cycles'], reps: practiceSettings['practice-reps']
  });
  const currentStep = () => timeline[stepIndex];
  const clockText = (ms) => {
    const seconds = Math.ceil(Math.max(0, ms) / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  };
  const phaseLabels = { inhale: 'Inhala', exhale: 'Exhala', vacuum: 'Vacío / Apnea', recovery: 'Suelta / Inspira suavemente' };
  const phaseVoices = { inhale: 'Inhala', exhale: 'Exhala', vacuum: 'Vacío, mantén', recovery: 'Suelta e inspira' };

  /** Crea controles con atributos de acción para usar delegación de eventos. */
  function actionButton(label, action, data = {}, className = 'btn-outline-full') {
    const button = el('button', className, label);
    button.type = 'button';
    button.dataset.hypopressiveAction = action;
    Object.entries(data).forEach(([key, value]) => { button.dataset[key] = String(value); });
    return button;
  }

  /** Muestra un aviso de estado accesible en la sección actual. */
  function statusMessage(text, kind = 'muted') {
    const message = el('p', `hypopressive-status ${kind}`, text);
    message.setAttribute('role', 'status');
    message.setAttribute('aria-live', 'polite');
    return message;
  }

  /** Alterna los tres bloques del globo abdominal interactivo de la academia. */
  function renderAcademy() {
    const panel = el('div', 'hypopressive-layout');
    const mapCard = el('section', 'card hypopressive-cylinder');
    mapCard.append(el('h3', '', 'Mapa interactivo del globo abdominal'));
    mapCard.append(el('p', 'muted', 'Selecciona una capa para explorar su papel dentro del cilindro de presión.'));
    const map = el('div', 'hypo-cylinder-map');
    Object.entries(HIPO_CILINDRO).forEach(([key, layer]) => {
      const button = actionButton(layer.titulo, 'select-layer', { layer: key }, `hypo-cylinder-layer ${selectedLayer === key ? 'active' : ''}`);
      button.setAttribute('aria-pressed', String(selectedLayer === key));
      map.append(button);
    });
    const layer = HIPO_CILINDRO[selectedLayer] ?? HIPO_CILINDRO.diafragma;
    const detail = el('article', 'hypo-layer-detail');
    detail.append(el('h4', '', layer.titulo), el('p', '', layer.clave));
    const states = el('div', 'form-grid');
    const low = el('div', 'hypo-state hypo-state-low');
    low.append(el('strong', '', 'Cuando está tenso o pierde coordinación'), el('p', '', layer.estadoMalo));
    const good = el('div', 'hypo-state hypo-state-good');
    good.append(el('strong', '', 'Cuando se mueve con libertad'), el('p', '', layer.estadoBueno));
    states.append(low, good);
    detail.append(states);
    mapCard.append(map, detail);
    const lessons = el('div', 'hypopressive-lessons');
    HIPO_TEORIA.forEach((topic) => {
      const item = el('details', 'card');
      item.append(el('summary', '', `${topic.icono} ${topic.titulo}`), el('p', '', topic.resumen), el('p', '', topic.contenido));
      lessons.append(item);
    });
    const glossary = el('details', 'card');
    glossary.append(el('summary', '', `📖 Glosario (${HIPO_GLOSARIO.length} términos)`));
    HIPO_GLOSARIO.forEach((term) => glossary.append(el('p', '', `${term.termino}: ${term.def}`)));
    lessons.append(glossary);
    panel.append(mapCard, lessons);
    content.replaceChildren(panel);
  }

  /** Presenta las cuatro pautas, trucos y cuestionario autocorregible del material heredado. */
  function renderHowAndQuiz() {
    const panel = el('div', 'hypopressive-layout');
    const guide = el('section', 'card');
    guide.append(el('h3', '', 'Las cuatro pautas posturales'));
    HIPO_PAUTAS.posturales.forEach((item) => {
      const detail = el('details', 'guia-box');
      detail.append(el('summary', '', item.nombre), el('p', '', item.metafora), el('p', '', item.como), el('p', 'muted', `Truco: ${item.truco}`));
      guide.append(detail);
    });
    guide.append(el('h3', 'mt-1', 'Trucos para abrir costillas'));
    HIPO_PAUTAS.trucosCostillas.forEach((item) => {
      const detail = el('details', 'guia-box');
      detail.append(el('summary', '', item.titulo), el('p', '', item.texto));
      guide.append(detail);
    });

    const quiz = el('form', 'card hypopressive-quiz');
    quiz.dataset.hypopressiveForm = 'quiz';
    quiz.append(el('h3', '', 'Test de comprensión'));
    HIPO_QUIZ.forEach((question, index) => {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'hypopressive-question';
      const legend = document.createElement('legend');
      legend.textContent = question.pregunta;
      fieldset.append(legend);
      question.opciones.forEach((option, optionIndex) => {
        const label = el('label', 'hypopressive-option');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `question-${index}`;
        input.value = String(optionIndex);
        input.required = optionIndex === 0;
        label.append(input, el('span', '', option));
        fieldset.append(label);
      });
      quiz.append(fieldset);
    });
    quiz.append(actionButton('Corregir test', 'submit-quiz', {}, 'btn-primary-full'));
    const previous = readHypopressiveData(database).quizScore;
    if (previous && typeof previous === 'object') quiz.append(statusMessage(`Último resultado: ${previous.score}/${previous.total} · ${previous.fecha}`));

    const evaluation = el('details', 'card');
    evaluation.append(el('summary', '', 'Autoevaluación personal (opcional)'));
    evaluation.append(el('p', 'muted', 'Es un registro personal, no un diagnóstico ni una medición clínica.'));
    const form = document.createElement('form');
    form.dataset.hypopressiveForm = 'assessment';
    const fields = el('div', 'form-grid');
    [
      ['faja', 'Faja abdominal (0–3)'], ['suelo', 'Suelo pélvico (0–3)'],
      ['diafragmaIzq', 'Diafragma izquierdo (0–3)'], ['diafragmaDer', 'Diafragma derecho (0–3)']
    ].forEach(([name, labelText]) => {
      const label = el('label', '', labelText);
      const select = document.createElement('select');
      select.name = name;
      for (let value = 0; value <= 3; value += 1) {
        const option = document.createElement('option'); option.value = String(value); option.textContent = String(value); select.append(option);
      }
      label.append(select); fields.append(label);
    });
    [['cinturaReposo', 'Cintura en reposo (cm)'], ['cinturaHipopresiva', 'Cintura tras práctica (cm)'], ['cadera', 'Cadera (cm)'], ['altura', 'Altura (cm)']].forEach(([name, title]) => {
      const label = el('label', '', title); const input = document.createElement('input');
      input.type = 'number'; input.min = '0'; input.max = '300'; input.step = '0.1'; input.name = name; label.append(input); fields.append(label);
    });
    form.append(fields, actionButton('Guardar autoevaluación', 'submit-assessment', {}, 'btn-primary-full'));
    evaluation.append(form);
    const history = el('div', 'list-stack mt-1');
    readHypopressiveData(database).evaluaciones.slice(0, 10).forEach((item) => {
      history.append(el('div', 'item-row', `${item.fecha}: faja ${item.faja}, suelo ${item.suelo}, diafragma ${item.diafragmaIzq}/${item.diafragmaDer}${item.cinturaReposo ? ` · cintura ${item.cinturaReposo} cm` : ''}`));
    });
    evaluation.append(history);
    panel.append(guide, quiz, evaluation);
    content.replaceChildren(panel);
  }

  /** Filtra diosas, avanzadas, pareja y posturas personales; cada tarjeta mantiene fotos y práctica. */
  function renderPostures() {
    const panel = el('div', 'hypopressive-layout');
    const tools = el('section', 'card');
    const search = document.createElement('input'); search.type = 'search'; search.maxLength = 100;
    search.placeholder = 'Buscar postura, nombre o explicación'; search.value = searchText; search.dataset.hypopressiveSearch = 'true';
    tools.append(el('h3', '', 'Catálogo de posturas'), search);
    const filters = el('div', 'quick-strip mt-1');
    ['Todas', 'Iniciación', 'Avanzado', 'En pareja'].forEach((level) => {
      const button = actionButton(level === 'Iniciación' ? '🌱 Siete diosas' : level, 'filter-level', { level }, `quick-chip ${levelFilter === level ? 'active' : ''}`);
      button.setAttribute('aria-pressed', String(levelFilter === level)); filters.append(button);
    });
    tools.append(filters);
    const create = el('details', 'guia-box mt-1');
    create.append(el('summary', '', 'Añadir una postura propia'));
    const form = document.createElement('form'); form.dataset.hypopressiveForm = 'exercise';
    const grid = el('div', 'form-grid');
    const name = document.createElement('input'); name.name = 'nombre'; name.required = true; name.maxLength = 100; name.placeholder = 'Nombre';
    const level = document.createElement('select'); level.name = 'nivel';
    ['Iniciación', 'Avanzado', 'En pareja'].forEach((value) => { const option = document.createElement('option'); option.value = value; option.textContent = value; level.append(option); });
    grid.append(name, level);
    const posture = document.createElement('textarea'); posture.name = 'postura'; posture.required = true; posture.maxLength = 3000; posture.rows = 3; posture.placeholder = 'Explicación paso a paso';
    const feeling = document.createElement('input'); feeling.name = 'sensacion'; feeling.maxLength = 1000; feeling.placeholder = 'Qué deberías notar (opcional)';
    const errors = document.createElement('input'); errors.name = 'errores'; errors.maxLength = 1000; errors.placeholder = 'Errores a evitar (opcional)';
    form.append(grid, posture, feeling, errors, actionButton('Guardar postura', 'submit-exercise', {}, 'btn-primary-full'));
    create.append(form); tools.append(create);

    const list = el('div', 'list-stack');
    const data = readHypopressiveData(database);
    const filtered = getExercises().filter((exercise) => (
      (levelFilter === 'Todas' || exercise.nivel === levelFilter)
      && `${exercise.nombre} ${exercise.mitologia ?? ''} ${exercise.postura} ${exercise.nivel}`.toLocaleLowerCase().includes(searchText.toLocaleLowerCase())
    ));
    filtered.forEach((exercise) => {
      const card = el('article', 'card hypopressive-posture-card');
      const head = el('div', 'flex-between');
      const title = el('div'); title.append(el('h3', '', exercise.nombre), el('p', 'muted', exercise.mitologia ?? ''));
      head.append(title, el('span', 'badge-blue', exercise.nivel)); card.append(head);
      const photoRow = el('div', 'hypopressive-photo-grid');
      [1, 2].forEach((slot) => {
        const url = resolverFotoApp({
          database,
          modulo: 'hipopresivos',
          id: exercise.id,
          slot: `img${slot}`,
          fotoFija: exercise[`img${slot}`] || '',
          fotoLegada: data.fotos[exercise.id]?.[`img${slot}`] || ''
        });
        const wrapper = el('div', 'hypo-photo-slot');
        if (url) {
          const image = document.createElement('img'); image.src = url; image.alt = `${exercise.nombre}, imagen ${slot}`; image.loading = 'lazy';
          image.addEventListener('error', () => { image.hidden = true; wrapper.append(el('p', 'muted', 'No se pudo cargar esta imagen. Puedes cambiarla abajo.')); }, { once: true });
          wrapper.append(image);
        } else wrapper.append(el('div', 'hypo-photo-empty', `Foto ${slot}: todavía sin imagen`));
        photoRow.append(wrapper);
      });
      card.append(photoRow, el('p', '', `Postura: ${exercise.postura}`));
      if (exercise.sensacion) card.append(el('p', 'hypopressive-good', `Qué notar: ${exercise.sensacion}`));
      if (exercise.errores) card.append(el('p', 'hypopressive-caution', `Evita: ${exercise.errores}`));
      if (exercise.respiracion) card.append(el('p', 'muted', `Respiración: ${exercise.respiracion}`));
      const photos = el('details', 'guia-box'); photos.append(el('summary', '', 'Añadir o cambiar fotos'));
      const photoFields = el('div', 'form-grid');
      [1, 2].forEach((slot) => {
        const label = el('label', '', `Foto ${slot}: cargar archivo o indicar URL`);
        const link = document.createElement('input'); link.type = 'url'; link.placeholder = 'https://...';
        link.value = data.fotos[exercise.id]?.[`img${slot}`]?.startsWith('http') ? data.fotos[exercise.id][`img${slot}`] : '';
        link.dataset.photoUrl = exercise.id; link.dataset.photoSlot = String(slot);
        label.append(link, actionButton('Guardar URL', 'save-photo-url', { exerciseId: exercise.id, slot }, 'btn-ghost-sm'));
        photoFields.append(label, crearControlesFotoApp({
          modulo: 'hipopresivos', id: exercise.id, slot: `img${slot}`, database,
          fotoFija: exercise[`img${slot}`] || '', fotoLegada: data.fotos[exercise.id]?.[`img${slot}`] || '',
          removeLegacy: () => savePhoto(exercise.id, Number(String(slot).replace('img', '')), ''),
          alt: `${exercise.nombre}, foto ${slot}`, runAction, onChange: renderPostures
        }));
      });
      photos.append(photoFields); card.append(photos, actionButton('▶ Practicar esta postura', 'practice-exercise', { exerciseId: exercise.id }, 'btn-primary-full'));
      if (exercise.id.startsWith('hipo-custom-')) card.append(actionButton('Eliminar postura propia', 'delete-exercise', { exerciseId: exercise.id }, 'btn-ghost-sm'));
      list.append(card);
    });
    if (!filtered.length) list.append(statusMessage('No hay posturas que coincidan con el filtro.'));
    panel.append(tools, list);
    content.replaceChildren(panel);
  }

  /** Dibuja el entrenador cíclico y carga una secuencia que puede venir de una postura o una semana. */
  function renderPractice() {
    const panel = el('div', 'card hypopressive-practice');
    panel.append(el('h3', '', 'Práctica guiada'));
    panel.append(el('p', 'muted', 'Respira con comodidad, sin hiperventilar. La apnea es opcional: suelta y respira en cualquier momento, sin esperar al reloj. Detente ante cualquier malestar. La práctica se pausa al salir.'));
    const sequenceRow = el('div', 'quick-strip');
    sequence.forEach((id, index) => {
      const item = getExercises().find((exercise) => exercise.id === id);
      if (item) sequenceRow.append(actionButton(`${index + 1}. ${item.nombre}`, 'select-exercise', { index }, `quick-chip ${index === exerciseIndex ? 'active' : ''}`));
    });
    panel.append(el('h4', '', 'Secuencia activa'), sequenceRow);
    const selectorLabel = el('label', '', 'Añadir postura a la secuencia');
    const selector = document.createElement('select'); selector.dataset.practiceSelector = 'true';
    getExercises().forEach((exercise) => { const option = document.createElement('option'); option.value = exercise.id; option.textContent = `${exercise.nombre} · ${exercise.nivel}`; selector.append(option); });
    selectorLabel.append(selector, actionButton('Añadir', 'add-exercise-to-sequence', {}, 'btn-ghost-sm'));
    panel.append(selectorLabel);
    const active = activeExercise();
    const description = el('details', 'guia-box'); description.append(el('summary', '', `Postura actual: ${active.nombre}`), el('p', '', active.postura));
    panel.append(description);
    const settings = el('div', 'form-grid hypopressive-timing');
    [['practice-inhale', 'Inhalar (s)', 1, 20], ['practice-exhale', 'Exhalar (s)', 2, 30], ['practice-cycles', 'Respiraciones preparatorias (3 o 4)', 3, 4], ['practice-hold', 'Vacío / apnea opcional (s; 0 = sin apnea)', 0, 30], ['practice-recovery', 'Recuperación (s)', 1, 60], ['practice-reps', 'Repeticiones por postura', 1, 10]].forEach(([id, labelText, min, max]) => {
      const label = el('label', '', labelText); const input = document.createElement('input');
      input.id = id; input.type = 'number'; input.min = String(min); input.max = String(max); input.value = String(practiceSettings[id]); input.dataset.practiceSetting = id;
      input.disabled = Boolean(currentStep());
      label.append(input); settings.append(label);
    });
    const orb = el('div', 'hipo-orb');
    const clock = el('span');
    clock.dataset.practiceClock = 'true';
    orb.append(clock);
    const status = statusMessage('');
    status.dataset.practiceStatus = 'true';
    const stage = el('div', 'hypopressive-stage');
    stage.append(orb);
    const guide = document.createElement('canvas');
    guide.width = 600; guide.height = 180;
    guide.dataset.practiceGuide = 'true';
    guide.setAttribute('aria-label', 'Guía visual de respiración, vacío opcional y recuperación');
    const total = el('div', 'hypopressive-total');
    const totalLabel = el('strong'); totalLabel.dataset.practiceTotal = 'true';
    const progress = document.createElement('progress'); progress.dataset.practiceProgress = 'true';
    progress.setAttribute('aria-label', 'Progreso de la práctica');
    const repetitions = el('span', 'muted'); repetitions.dataset.practiceRepetitions = 'true';
    total.append(totalLabel, progress, repetitions);
    panel.append(settings, stage, guide, status, total);
    const controls = el('div', 'btn-row-2 mt-1');
    controls.append(actionButton(timer ? '⏸ Pausar' : currentStep() ? '▶ Reanudar' : '▶ Iniciar', 'toggle-practice', {}, 'btn-primary-full'));
    if (currentStep()?.phase === 'vacuum') controls.append(actionButton('Soltar y recuperar ahora', 'release-vacuum', {}, 'btn-outline-full'));
    controls.append(actionButton('Siguiente postura', 'next-exercise', {}, 'btn-outline-full'));
    controls.append(actionButton('Reiniciar', 'reset-practice', {}, 'btn-ghost-sm'));
    const voiceBtn = actionButton('', 'toggle-voice', {}, 'btn-ghost-sm');
    syncVoiceToggleButton(voiceBtn, voiceEnabled);
    controls.append(voiceBtn);
    controls.append(actionButton('🔔 Probar sonido', 'test-voice', {}, 'btn-ghost-sm'));
    const saveButton = actionButton('Guardar práctica', 'save-session', {}, 'btn-primary-full');
    controls.append(saveButton);
    panel.append(controls);
    const savedSessions = (Array.isArray(database?.sesiones) ? database.sesiones : [])
      .filter((item) => item?.disciplina === 'Hipopresivos')
      .slice(0, 5);
    const historyCard = el('section', 'card mt-1');
    historyCard.append(el('h4', '', 'Últimas prácticas guardadas'));
    if (!savedSessions.length) {
      historyCard.append(el('p', 'muted', 'Todavía no has guardado ninguna práctica de Hipopresivos.'));
    } else {
      const histList = el('div', 'list-stack');
      savedSessions.forEach((item) => {
        histList.append(el('div', 'item-row', `${item.fecha || ''} ${item.hora || ''} · ${item.nombre || 'Hipopresivos'} (${clockText((Number(item.segundos) || (Number(item.minutos) || 1) * 60) * 1000)})`));
      });
      historyCard.append(histList);
    }
    const practiceLayout = el('div', 'hypopressive-layout');
    practiceLayout.append(panel, ensureIntervalWidget(), historyCard);
    content.replaceChildren(practiceLayout);
    updatePracticeDisplay();
  }

  /** Vuelve utilizable el programa progresivo mostrando dosis, ejercicios y carga al entrenador. */
  function renderPlan() {
    const panel = el('div', 'hypopressive-plan');
    panel.append(el('p', 'migration-note', 'La progresión es orientativa. No hace falta completar todas las semanas ni aumentar la pausa si no te resulta cómoda. Pulsa «Cargar semana» para llevar su secuencia al entrenador.'));
    const data = readHypopressiveData(database);
    HIPO_PLAN_8_SEMANAS.forEach((week) => {
      const card = el('article', 'card hypopressive-week-card');
      const top = el('div', 'flex-between'); top.append(el('h3', '', week.titulo));
      const label = el('label', 'inline-check'); const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.checked = Boolean(data.semanasHechas[week.sem]); checkbox.dataset.weekDone = String(week.sem);
      label.append(checkbox, el('span', '', 'Hecha')); top.append(label); card.append(top);
      card.append(el('p', '', week.desc), el('p', 'muted', `Propuesta: ${week.dosis} · Pausa sugerida máxima: ${week.apneaSug} s`));
      const names = week.ejercicios.map((id) => getExercises().find((exercise) => exercise.id === id)?.nombre ?? id);
      card.append(el('p', '', `Secuencia: ${names.join(' → ')}`));
      card.append(actionButton('▶ Cargar semana en la práctica', 'load-week', { week: week.sem }, 'btn-primary-full'));
      panel.append(card);
    });
    content.replaceChildren(panel);
  }

  /** Administra una biblioteca de recursos, con reproducción integrada cuando el enlace es de YouTube. */
  function renderVideos() {
    const panel = el('div', 'hypopressive-layout');
    const form = document.createElement('form'); form.className = 'card'; form.dataset.hypopressiveForm = 'link';
    form.append(el('h3', '', 'Añadir vídeo o recurso web'));
    const title = document.createElement('input'); title.name = 'titulo'; title.required = true; title.maxLength = 160; title.placeholder = 'Título del recurso';
    const url = document.createElement('input'); url.name = 'url'; url.type = 'url'; url.required = true; url.maxLength = 2048; url.placeholder = 'https://…';
    const category = document.createElement('select'); category.name = 'categoria';
    HIPO_LINK_CATEGORIES.forEach((value) => { const option = document.createElement('option'); option.value = value; option.textContent = value; category.append(option); });
    const note = document.createElement('textarea'); note.name = 'nota'; note.maxLength = 1000; note.placeholder = 'Apunte o minuto clave (opcional)';
    form.append(title, category, url, note, actionButton('Guardar enlace', 'submit-link', {}, 'btn-primary-full'));
    const saved = readHypopressiveData(database).enlaces;
    const filter = document.createElement('select'); filter.dataset.linkFilter = 'true';
    [['', 'Todas las categorías'], ...HIPO_LINK_CATEGORIES.map((item) => [item, item])].forEach(([value, label]) => { const option = document.createElement('option'); option.value = value; option.textContent = label; filter.append(option); });
    const list = el('div', 'list-stack');
    filter.value = linkFilter;
    const visible = saved.filter((item) => !linkFilter || item.categoria === linkFilter);
    visible.forEach((item) => {
      const card = el('article', 'card hypopressive-link-card');
      card.append(el('span', 'badge-blue', item.categoria), el('h3', '', item.titulo), el('p', 'muted', item.url));
      if (item.nota) card.append(el('p', '', item.nota));
      let safeUrl;
      try { safeUrl = normalizeHypopressiveUrl(item.url); } catch { safeUrl = ''; }
      const ytId = safeUrl ? extractHypopressiveYoutubeId(safeUrl) : null;
      if (ytId && /^[A-Za-z0-9_-]{11}$/.test(ytId)) {
        card.append(actionButton('▶ Ver aquí', 'toggle-youtube', { id: item.id, youtubeId: ytId }, 'btn-pill'));
        const frameSlot = el('div', 'hypo-yt-frame'); frameSlot.hidden = true; frameSlot.dataset.youtubeSlot = item.id;
        card.append(frameSlot);
      }
      if (safeUrl) {
        const external = document.createElement('a'); external.href = safeUrl; external.target = '_blank'; external.rel = 'noopener noreferrer'; external.textContent = 'Abrir sitio'; external.className = 'btn-ghost-sm'; card.append(external);
      } else card.append(statusMessage('Este enlace guardado no es válido y no se abrirá.', 'hypopressive-caution'));
      card.append(actionButton('Eliminar', 'delete-link', { id: item.id }, 'btn-ghost-sm'));
      list.append(card);
    });
    const listCard = el('section', 'card'); listCard.append(el('h3', '', 'Videoteca personal'), filter, list);
    panel.append(form, listCard); content.replaceChildren(panel);
  }

  /** Renderiza la subpestaña seleccionada y conserva los filtros en memoria. */
  function renderActiveTab() {
    root.querySelectorAll('[data-hypopressive-tab]').forEach((button) => {
      const selected = button.dataset.hypopressiveTab === activeTab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    ({ academia: renderAcademy, como: renderHowAndQuiz, posturas: renderPostures, practica: renderPractice, plan: renderPlan, videos: renderVideos })[activeTab]();
  }

  function updatePracticeDisplay() {
    if (activeTab !== 'practica') return;
    const clock = content.querySelector('[data-practice-clock]');
    const status = content.querySelector('[data-practice-status]');
    const orb = content.querySelector('.hipo-orb');
    const guide = content.querySelector('[data-practice-guide]');
    const saveButton = content.querySelector('[data-hypopressive-action="save-session"]');
    const step = currentStep();
    const preview = timeline.length ? timeline : createHypopressiveTimeline(practiceConfig(), sequence.length, exerciseIndex);
    const totalMs = preview.reduce((sum, item) => sum + item.duration * 1000, 0);
    const currentMs = step ? (timer ? Math.max(0, phaseDeadline - performance.now()) : remainingMs) : 0;
    const leftMs = timeline.length ? hypopressiveRemainingMs(timeline, stepIndex, currentMs) : totalMs;
    const totalLabel = content.querySelector('[data-practice-total]');
    const progress = content.querySelector('[data-practice-progress]');
    const repetitions = content.querySelector('[data-practice-repetitions]');
    const completedReps = timeline.slice(0, stepIndex).filter((item) => item.phase === 'recovery').length;
    const totalReps = preview.filter((item) => item.phase === 'recovery').length;
    if (clock) clock.textContent = step ? `${Math.ceil(currentMs / 1000)} s` : timeline.length ? 'FIN' : 'LISTO';
    if (status) status.textContent = step
      ? `${activeExercise().nombre} · respiración ${step.cycle}/${practiceSettings['practice-cycles']} · repetición ${step.repetition}/${practiceSettings['practice-reps']} · ${phaseLabels[step.phase]}${timer ? '' : ' · Pausado'}${practiceNotice ? ` · ${practiceNotice}` : ''}`
      : `${activeExercise().nombre} · ${timeline.length ? 'Práctica terminada' : 'Preparado'}${practiceNotice ? ` · ${practiceNotice}` : ''}`;
    if (totalLabel) totalLabel.textContent = `Tiempo previsto: ${clockText(totalMs)} · Restante: ${clockText(leftMs)}`;
    if (progress) { progress.max = totalMs; progress.value = totalMs - leftMs; }
    if (repetitions) repetitions.textContent = `Repeticiones completadas: ${completedReps}/${totalReps} · Postura ${exerciseIndex + 1}/${sequence.length}`;
    if (orb) orb.className = `hipo-orb phase-${step?.phase ?? 'idle'}`;
    if (guide) {
      const guidePhase = step?.phase === 'vacuum' ? 'holdOut' : step?.phase === 'exhale' ? 'exhale' : 'inhale';
      const fraction = step ? 1 - currentMs / (step.duration * 1000) : 0;
      drawBreathingGuide(guide, breathingGuideProgress(guidePhase, fraction));
    }
    if (saveButton) {
      const recordedSec = totalElapsedSeconds();
      saveButton.textContent = recordedSec >= 1
        ? `💾 Guardar práctica (${clockText(recordedSec * 1000)})`
        : `💾 Guardar práctica (${clockText(plannedPracticeSeconds() * 1000)} aprox.)`;
      saveButton.disabled = false;
    }
  }

  function stopPracticeVoice() {
    if (!voiceInUse) return;
    voiceCoach.stop();
    voiceInUse = false;
  }

  function speakPractice(text, { finish = false } = {}) {
    if (!voiceEnabled) return;
    if (finish) voiceCoach.announceFinish(text);
    else voiceCoach.announcePhase(text, { resetCues: false });
    voiceInUse = true;
  }

  function tickPractice() {
    if (!timer) return;
    const now = performance.now();
    elapsedPracticeMs += Math.max(0, Math.min(now, phaseDeadline) - lastTick);
    lastTick = now;
    remainingMs = Math.max(0, phaseDeadline - now);
    if (remainingMs === 0) {
      stepIndex += 1;
      const step = currentStep();
      if (!step) {
        clearInterval(timer); timer = null;
        speakPractice('Tiempo terminado', { finish: true });
      } else {
        exerciseIndex = step.exerciseIndex;
        remainingMs = step.duration * 1000;
        phaseDeadline = now + remainingMs;
        speakPractice(phaseVoices[step.phase]);
      }
      renderPractice();
    } else {
      const step = currentStep();
      if (step && voiceEnabled) {
        const totalMs = timeline.reduce((sum, item) => sum + item.duration * 1000, 0);
        const futureMs = timeline.slice(stepIndex + 1).reduce((sum, item) => sum + item.duration * 1000, 0);
        const overallRemainingMs = remainingMs + futureMs;
        const cue = voiceCoach.onTimerTick({
          durationSeconds: totalMs / 1000,
          remainingSeconds: overallRemainingMs / 1000,
          enableMotivation: true,
          countdownFrom: 10,
          excludeInitialSecond: true
        });
        if (cue.type) voiceInUse = true;
      }
      updatePracticeDisplay();
    }
  }

  function pausePractice(notice = '') {
    if (timer) {
      tickPractice();
      if (timer) { clearInterval(timer); timer = null; }
    }
    if (currentStep()?.phase === 'vacuum') {
      stepIndex += 1;
      remainingMs = currentStep().duration * 1000;
      notice = 'Apnea interrumpida: suelta y respira. Al reanudar comienza la recuperación.';
    }
    stopPracticeVoice();
    practiceNotice = notice;
    if (activeTab === 'practica') renderPractice();
  }

  function togglePractice() {
    if (timer) { pausePractice(); return; }
    pauseIntervalWidget();
    if (!currentStep()) {
      if (timeline.length) exerciseIndex = timeline[0].exerciseIndex;
      content.querySelectorAll('[data-practice-setting]').forEach((input) => {
        if (!input.checkValidity() || !Number.isInteger(input.valueAsNumber)) throw new Error('Introduce un número entero dentro de los límites indicados.');
        practiceSettings[input.id] = input.valueAsNumber;
      });
      timeline = createHypopressiveTimeline(practiceConfig(), sequence.length, exerciseIndex);
      stepIndex = 0;
      remainingMs = currentStep().duration * 1000;
    }
    practiceNotice = '';
    lastTick = performance.now();
    phaseDeadline = lastTick + remainingMs;
    voiceCoach.unlockVoice({ silentSpeech: false });
    voiceCoach.resetTimerCues();
    timer = setInterval(tickPractice, 250);
    speakPractice(phaseVoices[currentStep().phase]);
    renderPractice();
  }

  function releaseVacuum() {
    if (timer) tickPractice();
    if (currentStep()?.phase !== 'vacuum') return;
    stepIndex += 1;
    remainingMs = currentStep().duration * 1000;
    if (timer) {
      lastTick = performance.now();
      phaseDeadline = lastTick + remainingMs;
      speakPractice(phaseVoices.recovery);
    } else stopPracticeVoice();
    practiceNotice = 'Recupera la respiración con comodidad.';
    renderPractice();
  }

  /** Carga de forma reducida una imagen local para no llenar el almacenamiento del navegador. */
  function readCompressedImage(file) {
    return new Promise((resolve, reject) => {
      if (!file?.type.startsWith('image/')) { reject(new Error('Selecciona un archivo de imagen.')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('El archivo no contiene una imagen que se pueda abrir.'));
        image.onload = () => {
          const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
          canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  /** Atiende clics de toda la subaplicación mediante atributos data, sin handlers inline. */
  function handleClick(event) {
    const tab = event.target.closest('[data-hypopressive-tab]');
    if (tab) {
      if (tab.dataset.hypopressiveTab !== 'practica') {
        pausePractice('Pausado al salir de la práctica.');
        pauseIntervalWidget();
      }
      activeTab = tab.dataset.hypopressiveTab;
      renderActiveTab();
      return;
    }
    const button = event.target.closest('[data-hypopressive-action]');
    if (!button) return;
    const { hypopressiveAction: action } = button.dataset;
    if (action === 'select-layer') { selectedLayer = button.dataset.layer; renderActiveTab(); }
    else if (action === 'filter-level') { levelFilter = button.dataset.level; renderPostures(); }
    else if (action === 'practice-exercise') { resetPracticeState(); sequence = [button.dataset.exerciseId]; exerciseIndex = 0; activeTab = 'practica'; renderActiveTab(); }
    else if (action === 'select-exercise') { resetPracticeState(false); exerciseIndex = Number(button.dataset.index); renderPractice(); }
    else if (action === 'add-exercise-to-sequence') {
      const id = content.querySelector('[data-practice-selector]')?.value;
      if (id && !sequence.includes(id)) { resetPracticeState(false); sequence = [...sequence, id]; }
      renderPractice();
    } else if (action === 'toggle-practice') togglePractice();
    else if (action === 'release-vacuum') releaseVacuum();
    else if (action === 'reset-practice') { resetPracticeState(); renderPractice(); }
    else if (action === 'next-exercise') { resetPracticeState(false); exerciseIndex = (exerciseIndex + 1) % sequence.length; renderPractice(); }
    else if (action === 'toggle-voice') { voiceEnabled = !voiceEnabled; voiceCoach.setEnabled(voiceEnabled); if (!voiceEnabled) voiceInUse = false; renderPractice(); }
    else if (action === 'test-voice') { voiceCoach.testSound(); voiceInUse = true; }
    else if (action === 'save-session') {
      if (timer) {
        tickPractice();
        if (timer) { clearInterval(timer); timer = null; }
      }
      pauseIntervalWidget();
      stopPracticeVoice();
      const recordedSec = totalElapsedSeconds();
      const secondsToSave = recordedSec >= 1 ? recordedSec : plannedPracticeSeconds();
      const exerciseNames = sequence
        .map((id) => getExercises().find((item) => item.id === id)?.nombre)
        .filter(Boolean);
      const finalExercises = exerciseNames.length ? exerciseNames : [activeExercise().nombre];
      saveSession({ seconds: secondsToSave, exercises: finalExercises });
      elapsedPracticeMs = 0;
      intervalElapsedSec = 0;
      timeline = [];
      stepIndex = 0;
      remainingMs = 0;
      practiceNotice = `✓ Práctica guardada (${finalExercises.join(', ')} · ${clockText(secondsToSave * 1000)})`;
      showToast('✓ Práctica de Hipopresivos guardada');
      renderPractice();
    }
    else if (action === 'load-week') {
      const week = HIPO_PLAN_8_SEMANAS.find((item) => item.sem === Number(button.dataset.week));
      if (week) { resetPracticeState(false); sequence = week.ejercicios.slice(); exerciseIndex = 0; activeTab = 'practica'; renderActiveTab(); }
    } else if (action === 'submit-quiz') button.closest('form')?.requestSubmit();
    else if (action === 'submit-assessment') button.closest('form')?.requestSubmit();
    else if (action === 'submit-exercise') button.closest('form')?.requestSubmit();
    else if (action === 'submit-link') button.closest('form')?.requestSubmit();
    else if (action === 'delete-exercise') confirmAction('¿Eliminar esta postura personal y sus fotos?', () => { deleteCustomExercise(button.dataset.exerciseId); renderPostures(); }, runAction);
    else if (action === 'save-photo-url') {
      const input = content.querySelector(`[data-photo-url="${CSS.escape(button.dataset.exerciseId)}"][data-photo-slot="${button.dataset.slot}"]`);
      if (input) runAction(() => {
        const slotNum = Number(button.dataset.slot);
        const slotKey = `img${slotNum}`;
        const url = String(input.value || '').trim();
        savePhoto(button.dataset.exerciseId, slotNum, url);
        if (url) guardarFotoApp('hipopresivos', button.dataset.exerciseId, slotKey, url);
        else quitarFotoApp('hipopresivos', button.dataset.exerciseId, slotKey);
        renderPostures();
      });
    } else if (action === 'delete-link') runAction(() => { deleteLink(button.dataset.id); renderVideos(); });
    else if (action === 'toggle-youtube') {
      const slot = content.querySelector(`[data-youtube-slot="${CSS.escape(button.dataset.id)}"]`);
      if (slot) {
        if (!slot.hidden) { slot.replaceChildren(); slot.hidden = true; button.textContent = '▶ Ver aquí'; }
        else { const frame = document.createElement('iframe'); frame.src = `https://www.youtube-nocookie.com/embed/${button.dataset.youtubeId}`; frame.title = 'Vídeo de Hipopresivos'; frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'; frame.allowFullscreen = true; slot.append(frame); slot.hidden = false; button.textContent = 'Cerrar vídeo'; }
      }
    }
  }

  /** Procesa los formularios y persiste las decisiones a través del servicio inyectado. */
  function handleSubmit(event) {
    const form = event.target.closest('[data-hypopressive-form]');
    if (!form) return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    if (form.dataset.hypopressiveForm === 'exercise') runAction(() => { saveCustomExercise(values); form.reset(); renderPostures(); });
    else if (form.dataset.hypopressiveForm === 'link') runAction(() => { saveLink(values); form.reset(); renderVideos(); });
    else if (form.dataset.hypopressiveForm === 'quiz') runAction(() => {
      const answers = HIPO_QUIZ.map((_, index) => values[`question-${index}`]);
      const result = gradeHypopressiveQuiz(answers, HIPO_QUIZ);
      saveQuizScore(result.score, HIPO_QUIZ.length);
      const feedback = el('div', 'card hypopressive-quiz-result');
      feedback.append(el('h3', '', `Resultado: ${result.score}/${HIPO_QUIZ.length}`));
      result.results.forEach((item, index) => feedback.append(el('p', item.correct ? 'hypopressive-good' : 'hypopressive-caution', `${item.correct ? 'Correcta' : 'Revisa'} · ${HIPO_QUIZ[index].explicacion}`)));
      (content.querySelector('[data-hypopressive-form="quiz"]') ?? form).append(feedback);
    });
    else if (form.dataset.hypopressiveForm === 'assessment') runAction(() => { saveAssessment(values); renderHowAndQuiz(); });
  }

  /** Persiste checkboxes de semanas y archivos de foto sin guardar el File en la base. */
  function handleChange(event) {
    const target = event.target;
    if (target.matches('[data-practice-setting]')) {
      const value = Number(target.value);
      if (!Number.isInteger(value) || !target.checkValidity()) {
        target.value = String(practiceSettings[target.id]);
        runAction(() => { throw new Error('Introduce un número entero dentro de los límites indicados.'); });
      } else {
        practiceSettings[target.id] = value;
        if (timeline.length && !currentStep()) {
          exerciseIndex = timeline[0].exerciseIndex; timeline = []; stepIndex = 0;
          renderPractice();
        } else updatePracticeDisplay();
      }
    }
    else if (target.matches('[data-week-done]')) runAction(() => { saveWeek(Number(target.dataset.weekDone), target.checked); database = { ...database, hipoData: { ...readHypopressiveData(database), semanasHechas: { ...readHypopressiveData(database).semanasHechas, [target.dataset.weekDone]: target.checked } } }; });
    else if (target.matches('[data-hypopressive-photo]') && target.files?.[0]) {
      const { hypopressivePhoto: exerciseId, photoSlot } = target.dataset;
      readCompressedImage(target.files[0]).then((source) => runAction(() => { savePhoto(exerciseId, Number(photoSlot), source); renderPostures(); })).catch((error) => runAction(() => { throw error; }));
    } else if (target.matches('[data-link-filter]')) { linkFilter = target.value; renderVideos(); }
  }

  /** Actualiza la búsqueda sin reconstruir el input mientras la persona escribe. */
  function handleInput(event) {
    if (!event.target.matches('[data-hypopressive-search]')) return;
    const position = event.target.selectionStart;
    searchText = event.target.value;
    renderPostures();
    const input = content.querySelector('[data-hypopressive-search]'); input?.focus(); input?.setSelectionRange(position, position);
  }

  /** Detiene el estado temporal y deja la siguiente práctica preparada desde el inicio. */
  function resetPracticeState(clearElapsed = true) {
    if (timer) { tickPractice(); if (timer) clearInterval(timer); }
    timer = null;
    stopPracticeVoice();
    timeline = []; stepIndex = 0; remainingMs = 0;
    practiceNotice = '';
    if (clearElapsed) {
      elapsedPracticeMs = 0;
      intervalElapsedSec = 0;
    }
  }

  root.addEventListener('click', (event) => runAction(() => handleClick(event)));
  root.addEventListener('submit', handleSubmit);
  root.addEventListener('change', handleChange);
  root.addEventListener('input', handleInput);
  function stopEmbeddedVideos() {
    content.querySelectorAll('[data-youtube-slot]').forEach((slot) => {
      if (!slot.hidden) {
        slot.replaceChildren();
        slot.hidden = true;
      }
    });
  }

  function pauseWhenHidden() {
    if (timer) pausePractice('Pausado al salir; reanuda cuando estés preparado.');
    else stopPracticeVoice();
    pauseIntervalWidget();
    stopEmbeddedVideos();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') pauseWhenHidden();
  });
  const visibilityObserver = new MutationObserver(() => {
    if (root.hidden || !document.getElementById('view-mente').classList.contains('active')) pauseWhenHidden();
  });
  visibilityObserver.observe(root, { attributes: true, attributeFilter: ['hidden'] });
  visibilityObserver.observe(document.getElementById('view-mente'), { attributes: true, attributeFilter: ['class'] });

  return {
    /** Recibe la fotografía actual de la base y repinta la subpestaña activa. */
    render(nextDatabase) {
      database = nextDatabase ?? {};
      renderActiveTab();
    },
    onHide: pauseWhenHidden
  };
}
