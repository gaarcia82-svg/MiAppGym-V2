/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra core, segun el nombre del modulo.
 */
import {
  CORE_LAYERS,
  CORE_QUIZ,
  CORE_THEORY,
  filterCoreExercises,
  gradeCoreQuiz,
  readCoreLibraryData
} from '../../domain/core.js';
import { extractCoreYoutubeId, readCoreVideoLinks } from '../../domain/coreVideos.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';
import { crearControlesFotoApp, resolverFotoApp } from '../../services/appMediaAndSync.js';

const CORE_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_CORE_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_CORE_GIF_BYTES = 350000;
const MAX_CORE_IMAGE_SIDE = 540;

/** Encapsula la academia, la biblioteca y la videoteca local de Core. */
export function createCoreFeature({
  saveAssessment,
  saveQuizScore,
  saveExercise,
  deleteExercise,
  savePhoto,
  removePhoto,
  saveVideoLink,
  deleteVideoLink,
  runAction
}) {
  const root = document.getElementById('view-core');
  const academyPanel = document.getElementById('core-panel-academia');
  const libraryPanel = document.getElementById('core-panel-biblioteca');
  const trainingPanel = document.getElementById('core-panel-rutinas');
  const videosPanel = document.getElementById('core-panel-videos');
  const layerList = document.getElementById('core-layer-list');
  const layerDetail = document.getElementById('core-layer-detail');
  const theoryList = document.getElementById('core-theory-list');
  const assessmentForm = document.getElementById('core-assessment-form');
  const assessmentFeedback = document.getElementById('core-assessment-feedback');
  const assessmentHistory = document.getElementById('core-assessment-history');
  const quizForm = document.getElementById('core-quiz-form');
  const quizQuestions = document.getElementById('core-quiz-questions');
  const quizScore = document.getElementById('core-quiz-score');
  const quizFeedback = document.getElementById('core-quiz-feedback');
  const librarySearch = document.getElementById('core-library-search');
  const libraryZone = document.getElementById('core-library-zone');
  const libraryLevel = document.getElementById('core-library-level');
  const libraryEquipment = document.getElementById('core-library-equipment');
  const newExerciseForm = document.getElementById('core-new-exercise-form');
  const libraryFeedback = document.getElementById('core-library-feedback');
  const libraryCount = document.getElementById('core-library-count');
  const exerciseList = document.getElementById('core-exercise-list');
  const videoForm = document.getElementById('core-video-form');
  const videoFeedback = document.getElementById('core-video-feedback');
  const videoList = document.getElementById('core-video-list');
  let database = {};
  let activeTab = 'academia';
  let selectedLayer = CORE_LAYERS[0].id;
  let quizAnswers = Array(CORE_QUIZ.length).fill(null);
  let quizResult = null;

  /** Dibuja los selectores de capa y el panel descriptivo activo. */
  function renderLayers() {
    layerList.replaceChildren();
    CORE_LAYERS.forEach((layer) => {
      const button = createButton(layer.title, 'quick-chip', {
        'data-core-action': 'select-layer',
        'data-layer-id': layer.id,
        'aria-pressed': String(layer.id === selectedLayer)
      });
      button.classList.toggle('active', layer.id === selectedLayer);
      layerList.append(button);
    });

    const activeLayer = CORE_LAYERS.find((layer) => layer.id === selectedLayer);
    layerDetail.replaceChildren(
      createElement('h4', '', activeLayer.title),
      createElement('p', 'muted', activeLayer.summary),
      createElement('p', '', activeLayer.practice)
    );
  }

  /** Renderiza la guía teórica con nodos de texto seguros. */
  function renderTheory() {
    theoryList.replaceChildren();
    CORE_THEORY.forEach((item, index) => {
      const details = createElement('details', 'guia-box');
      if (index === 0) details.open = true;
      const summary = createElement('summary', '', item.title);
      details.append(
        summary,
        createElement('p', 'muted', item.summary),
        createElement('p', '', item.detail)
      );
      theoryList.append(details);
    });
  }

  /** Muestra los últimos resultados guardados en el contrato heredado coreData. */
  function renderAssessmentHistory() {
    assessmentHistory.replaceChildren();
    const coreData = database.coreData ?? {};
    const tests = coreData.tests ?? [];
    if (!Array.isArray(tests)) throw new Error('El historial local del autotest de Core no es válido.');
    if (!tests.length) {
      assessmentHistory.append(createElement('p', 'muted', 'Todavía no hay resultados guardados.'));
      return;
    }

    tests.slice(0, 5).forEach((test) => {
      if (!test || typeof test !== 'object' || Array.isArray(test)) {
        throw new Error('Hay un resultado inválido en el historial local de Core.');
      }
      const row = createElement('article', 'item-row');
      const title = createElement('strong', '', `${test.fecha || 'Sin fecha'} · ${test.nivelSug || 'Nivel sin definir'}`);
      const values = createElement('small', 'muted', `Plancha ${test.plancha ?? 0} s · Lateral ${test.lateral ?? 0} s`);
      const advice = createElement('p', 'muted', test.consejo || '');
      row.append(title, values, advice);
      assessmentHistory.append(row);
    });
  }

  /** Dibuja el cuestionario y conserva las respuestas mientras se interactúa con la app. */
  function renderQuiz() {
    quizQuestions.replaceChildren();
    CORE_QUIZ.forEach((question, questionIndex) => {
      const fieldset = createElement('fieldset', 'core-quiz-question');
      const legend = createElement('legend', '', question.question);
      fieldset.append(legend);
      question.options.forEach((option, optionIndex) => {
        const label = createElement('label', 'core-quiz-opt');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `core-question-${questionIndex}`;
        input.value = String(optionIndex);
        input.checked = quizAnswers[questionIndex] === optionIndex;
        label.append(input, createElement('span', '', option));
        fieldset.append(label);
      });

      if (quizResult) {
        const result = quizResult.results[questionIndex];
        const feedback = createElement(
          'p',
          result.correct ? 'core-answer-correct' : 'core-answer-incorrect',
          question.explanation
        );
        fieldset.append(feedback);
      }
      quizQuestions.append(fieldset);
    });

    const storedScore = database.coreData?.quizScore;
    quizScore.textContent = Number.isInteger(storedScore)
      ? `Última nota: ${storedScore}/${CORE_QUIZ.length}`
      : `${CORE_QUIZ.length} preguntas`;
    if (quizResult) {
      quizFeedback.textContent = `Resultado: ${quizResult.score}/${CORE_QUIZ.length}.`;
    }
  }

  /** Dibuja una tarjeta del catálogo con instrucciones y enlaces de consulta. */
  function renderExerciseCard(exercise) {
    const article = createElement('article', 'card core-library-exercise');
    const heading = createElement('div', 'flex-between core-library-heading');
    const title = createElement('h4', '', exercise.nombre);
    const badge = createElement('span', 'badge-blue', exercise.equipo);
    const metadata = createElement(
      'small',
      'muted',
      `${exercise.zona} · ${exercise.funcion} · ${exercise.nivel} · ${
        exercise.modo === 'unilateral' ? 'Por lado' : exercise.modo === 'tiempo' ? 'Por tiempo' : 'Repeticiones'
      }`
    );
    const headingText = createElement('div');
    headingText.append(title, metadata);
    heading.append(headingText, badge);
    article.append(heading);

    const savedPhotos = database.coreData?.fotos?.[exercise.id] ?? {};
    const visiblePhotos = createElement('div', 'ej-photos-grid core-library-photos');
    [1, 2].forEach((slot) => {
      const slotName = `img${slot}`;
      const source = exercise[slotName] || '';
      const fixed = source && !source.startsWith('data:image/') ? source : '';
      const legacy = savedPhotos[slotName] || (source.startsWith('data:image/') ? source : '');
      const resolved = resolverFotoApp({ database, modulo: 'core', id: exercise.id, slot: slotName, fotoFija: fixed, fotoLegada: legacy });
      if (!resolved || resolved.startsWith('./assets/core/')) return;
      const image = document.createElement('img');
      image.className = 'core-library-image';
      image.src = resolved;
      image.alt = `${exercise.nombre}, imagen ${slot}`;
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), { once: true });
      visiblePhotos.append(image);
    });
    if (visiblePhotos.childElementCount) article.append(visiblePhotos);

    const photoEditor = createElement('details', 'guia-box mt-1 core-photo-editor');
    const photoSummary = createElement('summary', '', 'Añadir o cambiar fotos');
    const photoControls = createElement('div', 'form-grid mt-1');
    [1, 2].forEach((slot) => {
      const slotName = `img${slot}`;
      const source = exercise[slotName] || '';
      const fixed = source && !source.startsWith('data:image/') ? source : '';
      const legacy = savedPhotos[slotName] || (source.startsWith('data:image/') ? source : '');
      photoControls.append(crearControlesFotoApp({
        modulo: 'core', id: exercise.id, slot: slotName, database,
        fotoFija: fixed, fotoLegada: legacy,
        removeLegacy: () => removePhoto(exercise.id, slotName),
        alt: `${exercise.nombre}, foto ${slot}`,
        runAction,
        onChange: renderLibrary,
        className: 'app-photo-controls photo-upload-box'
      }));
    });
    photoEditor.append(photoSummary, photoControls);
    article.append(photoEditor);

    article.append(createElement('p', '', exercise.comoHacerlo));
    if (exercise.errores) {
      article.append(createElement('p', 'core-library-warning', `Evita: ${exercise.errores}`));
    }
    if (exercise.respiracion) {
      const breathingTip = /apnea|retener|aguantar|mantener el aire/i.test(exercise.respiracion)
        ? 'Respira con comodidad; no fuerces ni retengas el aire.'
        : exercise.respiracion;
      article.append(createElement('p', 'muted', `Respiración: ${breathingTip}`));
    }
    if (exercise.progresion) {
      article.append(createElement('p', 'muted', `Progresión: ${exercise.progresion}`));
    }

    const query = encodeURIComponent(exercise.buscarFoto || exercise.nombre);
    const links = createElement('div', 'core-library-links');
    const imageSearch = createElement('a', 'btn-pill', 'Buscar fotos');
    imageSearch.href = `https://www.google.com/search?tbm=isch&q=${query}`;
    imageSearch.target = '_blank';
    imageSearch.rel = 'noopener noreferrer';
    const videoSearch = createElement('a', 'btn-ghost-sm', 'Buscar vídeos');
    videoSearch.href = `https://www.youtube.com/results?search_query=${query}`;
    videoSearch.target = '_blank';
    videoSearch.rel = 'noopener noreferrer';
    links.append(imageSearch, videoSearch);
    article.append(links);

    if (exercise.id.startsWith('core-custom-')) {
      article.append(createButton('Eliminar ejercicio propio', 'btn-ghost-sm', {
        'data-core-action': 'delete-exercise',
        'data-exercise-id': exercise.id,
        'aria-label': `Eliminar ${exercise.nombre}`
      }));
    }
    return article;
  }

  /** Aplica filtros sobre los ejercicios base y los ejercicios propios locales. */
  function renderLibrary() {
    const exercises = readCoreLibraryData(database);
    const filtered = filterCoreExercises(exercises, {
      query: librarySearch.value,
      zone: libraryZone.value,
      level: libraryLevel.value,
      equipment: libraryEquipment.value
    });
    libraryCount.textContent = `Mostrando ${filtered.length} de ${exercises.length} ejercicios.`;
    exerciseList.replaceChildren();
    if (!filtered.length) {
      exerciseList.append(createElement('p', 'muted', 'No hay ejercicios que coincidan con los filtros.'));
      return;
    }
    filtered.forEach((exercise) => exerciseList.append(renderExerciseCard(exercise)));
  }

  /** Muestra la pestaña activa sin duplicar la lógica de los módulos. */
  function renderTabs() {
    academyPanel.hidden = activeTab !== 'academia';
    libraryPanel.hidden = activeTab !== 'biblioteca';
    trainingPanel.hidden = activeTab !== 'rutinas';
    videosPanel.hidden = activeTab !== 'videos';
    root.querySelectorAll('[data-core-action="select-tab"]').forEach((button) => {
      const selected = button.dataset.coreTab === activeTab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  /** Renderiza la videoteca conservando los enlaces y apuntes locales de Core. */
  function renderVideos() {
    const links = readCoreVideoLinks(database);
    videoList.replaceChildren();
    if (!links.length) {
      videoList.append(createElement('p', 'muted', 'Aún no has guardado enlaces de Core.'));
      return;
    }

    links.forEach((link) => {
      const card = createElement('article', 'card core-video-card');
      card.dataset.coreVideoCard = link.id;
      const heading = createElement('div', 'flex-between core-library-heading');
      const titleGroup = createElement('div');
      titleGroup.append(
        createElement('span', 'badge-blue', link.cat),
        createElement('h4', '', link.titulo)
      );
      const openLink = createElement('a', 'btn-ghost-sm', '🔗 Abrir enlace');
      openLink.href = link.url;
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      heading.append(titleGroup, openLink);

      const url = createElement('a', 'core-video-url', link.url);
      url.href = link.url;
      url.target = '_blank';
      url.rel = 'noopener noreferrer';
      card.append(heading, url);
      if (link.nota) card.append(createElement('p', 'muted', `📝 ${link.nota}`));

      const actions = createElement('div', 'core-library-links mt-1');
      const youtubeId = extractCoreYoutubeId(link.url);
      if (youtubeId) {
        actions.append(createButton('▶ Ver aquí', 'btn-pill', {
          'data-core-action': 'toggle-video',
          'data-video-id': link.id,
          'data-youtube-id': youtubeId
        }));
      }
      actions.append(createButton('Eliminar enlace', 'btn-ghost-sm', {
        'data-core-action': 'delete-video',
        'data-video-id': link.id
      }));
      card.append(actions);

      const player = createElement('div', 'core-video-player');
      player.dataset.coreVideoPlayer = '';
      player.hidden = true;
      card.append(player);
      videoList.append(card);
    });
  }

  /** Actualiza la respuesta marcada sin descartar el resto del cuestionario. */
  function handleQuizChange(event) {
    if (!(event.target instanceof HTMLInputElement) || !event.target.checked) return;
    const match = /^core-question-(\d+)$/.exec(event.target.name);
    if (!match) return;
    quizAnswers[Number(match[1])] = event.target.value;
  }

  /** Guarda y presenta la valoración orientativa del formulario. */
  function handleAssessmentSubmit(event) {
    event.preventDefault();
    const formData = new FormData(assessmentForm);
    runAction(() => {
      const assessment = saveAssessment({
        plankSeconds: Number(formData.get('plankSeconds')),
        lateralSeconds: Number(formData.get('lateralSeconds')),
        control: formData.get('control'),
        birdDog: formData.get('birdDog')
      });
      assessmentFeedback.textContent = `${assessment.nivelSug}: ${assessment.consejo}`;
      assessmentForm.reset();
    });
  }

  /** Corrige el cuestionario y persiste únicamente su última puntuación. */
  function handleQuizSubmit(event) {
    event.preventDefault();
    runAction(() => {
      const result = gradeCoreQuiz(quizAnswers);
      saveQuizScore(result.score);
      quizResult = result;
      renderQuiz();
    });
  }

  /** Persiste una imagen procesada y refresca las vistas que muestran el ejercicio. */
  function persistExercisePhoto(input, source) {
    const slot = `img${input.dataset.photoSlot}`;
    savePhoto(input.dataset.corePhotoFor, slot, source);
    libraryFeedback.textContent = `Se guardó la foto ${input.dataset.photoSlot} del ejercicio.`;
    renderLibrary();
  }

  /** Lee, valida y reduce las imágenes antes de guardarlas en el almacenamiento local. */
  function handlePhotoChange(event) {
    if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-core-photo-for]')) return;
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    input.value = '';

    runAction(() => {
      if (!['1', '2'].includes(input.dataset.photoSlot)) {
        throw new Error('El espacio de foto de Core no es válido.');
      }
      if (!CORE_IMAGE_TYPES.includes(file.type)) {
        throw new Error('Selecciona una imagen PNG, JPEG, WebP o GIF.');
      }
      if (file.size > MAX_CORE_IMAGE_BYTES) {
        throw new Error('La imagen original supera el límite de 8 MB.');
      }

      const reader = new FileReader();
      reader.onerror = () => runAction(() => { throw new Error('No se pudo leer el archivo de imagen.'); });
      reader.onload = () => {
        const source = reader.result;
        if (typeof source !== 'string') {
          runAction(() => { throw new Error('El archivo no produjo una imagen válida.'); });
          return;
        }
        if (file.type === 'image/gif' && file.size <= MAX_CORE_GIF_BYTES) {
          runAction(() => persistExercisePhoto(input, source));
          return;
        }

        const image = new Image();
        image.onerror = () => runAction(() => { throw new Error('No se pudo procesar la imagen seleccionada.'); });
        image.onload = () => runAction(() => {
          if (!image.naturalWidth || !image.naturalHeight) {
            throw new Error('La imagen seleccionada no tiene dimensiones válidas.');
          }
          const scale = Math.min(1, MAX_CORE_IMAGE_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(image.naturalWidth * scale);
          canvas.height = Math.round(image.naturalHeight * scale);
          const context = canvas.getContext('2d');
          if (!context) throw new Error('El navegador no pudo preparar la imagen.');
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          persistExercisePhoto(input, canvas.toDataURL('image/jpeg', 0.75));
        });
        image.src = source;
      };
      reader.readAsDataURL(file);
    });
  }

  /** Valida y guarda un ejercicio personalizado usando el contrato local Core. */
  function handleNewExerciseSubmit(event) {
    event.preventDefault();
    const formData = new FormData(newExerciseForm);
    runAction(() => {
      const exercise = saveExercise({
        nombre: formData.get('nombre'),
        buscarFoto: formData.get('buscarFoto'),
        zona: formData.get('zona'),
        funcion: formData.get('funcion'),
        nivel: formData.get('nivel'),
        equipo: formData.get('equipo'),
        modo: formData.get('modo'),
        comoHacerlo: formData.get('comoHacerlo'),
        errores: formData.get('errores'),
        respiracion: 'Respira con comodidad; no fuerces ni retengas el aire.'
      });
      newExerciseForm.reset();
      libraryFeedback.textContent = `Se añadió "${exercise.nombre}" a tu biblioteca.`;
      renderLibrary();
    });
  }

  /** Valida y guarda un enlace de vídeo o artículo en la videoteca local. */
  function handleVideoSubmit(event) {
    event.preventDefault();
    const formData = new FormData(videoForm);
    runAction(() => {
      const link = saveVideoLink({
        titulo: formData.get('titulo'),
        url: formData.get('url'),
        cat: formData.get('cat'),
        nota: formData.get('nota')
      });
      videoForm.reset();
      videoFeedback.textContent = `Se guardó "${link.titulo}" en tu videoteca.`;
      renderVideos();
    });
  }

  /** Alterna el reproductor incrustado sin usar HTML dinámico. */
  function toggleVideoPlayer(button) {
    const card = button.closest('[data-core-video-card]');
    const player = card?.querySelector('[data-core-video-player]');
    if (!player) return;
    if (!player.hidden) {
      player.replaceChildren();
      player.hidden = true;
      button.textContent = '▶ Ver aquí';
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${button.dataset.youtubeId}`;
    iframe.title = 'Vídeo guardado en la videoteca de Core';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.loading = 'lazy';
    player.append(iframe);
    player.hidden = false;
    button.textContent = '✕ Cerrar vídeo';
  }

  /** Gestiona pestañas, reproductores, enlaces, capas y ejercicios propios. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-core-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    if (button.dataset.coreAction === 'select-tab') {
      activeTab = button.dataset.coreTab;
      renderTabs();
      if (activeTab === 'biblioteca') renderLibrary();
      if (activeTab === 'videos') renderVideos();
      return;
    }
    if (button.dataset.coreAction === 'toggle-video') {
      toggleVideoPlayer(button);
      return;
    }
    if (button.dataset.coreAction === 'delete-video') {
      confirmAction('¿Eliminar este enlace de la videoteca de Core?', () => {
        deleteVideoLink(button.dataset.videoId);
        videoFeedback.textContent = 'Se eliminó el enlace de Core.';
        renderVideos();
      }, runAction);
      return;
    }
    if (button.dataset.coreAction === 'select-layer') {
      const layer = CORE_LAYERS.find((item) => item.id === button.dataset.layerId);
      if (!layer) throw new Error('La capa seleccionada no existe.');
      selectedLayer = layer.id;
      renderLayers();
      return;
    }
    if (button.dataset.coreAction === 'delete-exercise') {
      confirmAction('¿Eliminar este ejercicio propio de Core?', () => {
        deleteExercise(button.dataset.exerciseId);
        libraryFeedback.textContent = 'Se eliminó el ejercicio propio.';
        renderLibrary();
      }, runAction);
      return;
    }
    if (button.dataset.coreAction === 'remove-photo') {
      confirmAction('¿Quitar esta foto del ejercicio?', () => {
        removePhoto(button.dataset.exerciseId, button.dataset.photoSlot);
        libraryFeedback.textContent = 'Se quitó la foto del ejercicio.';
        renderLibrary();
      }, runAction);
    }
  }

  root.addEventListener('click', handleClick);
  root.addEventListener('change', handlePhotoChange);
  assessmentForm.addEventListener('submit', handleAssessmentSubmit);
  quizForm.addEventListener('change', handleQuizChange);
  quizForm.addEventListener('submit', handleQuizSubmit);
  newExerciseForm.addEventListener('submit', handleNewExerciseSubmit);
  videoForm.addEventListener('submit', handleVideoSubmit);
  [librarySearch, libraryZone, libraryLevel, libraryEquipment].forEach((control) => {
    control.addEventListener(control === librarySearch ? 'input' : 'change', renderLibrary);
  });

  return {
    /** Renderiza Core con el contenido y los datos de la base local actual. */
    render(nextDatabase) {
      database = nextDatabase ?? {};
      renderTabs();
      renderLayers();
      renderTheory();
      renderAssessmentHistory();
      renderQuiz();
      renderLibrary();
      renderVideos();
    },
    onHide() {
      root.querySelectorAll('iframe').forEach((frame) => {
        const container = frame.parentElement;
        frame.remove();
        if (container) container.hidden = true;
      });
    }
  };
}
