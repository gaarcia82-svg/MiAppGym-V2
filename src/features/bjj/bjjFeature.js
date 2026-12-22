/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra bjj, segun el nombre del modulo.
 */
import { BJJ_CURSOS_ES } from '../../data/bjjCourses.js';
import { getBjjExtraLessonKey, getBjjLessonKey, getBjjProgressSummary } from '../../domain/bjj.js';
import { toLocalISODate } from '../../domain/date.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

/** Encapsula cursos, apuntes, biblioteca de técnicas y diario local de BJJ. */
export function createBjjFeature({
  saveLessonProgress,
  saveExtraLesson,
  deleteExtraLesson,
  saveTechnique,
  deleteTechnique,
  saveReel,
  deleteReel,
  saveClass,
  deleteClass,
  logPractice,
  runAction,
  showScreen
}) {
  const root = document.getElementById('view-bjj');
  const search = document.getElementById('bjj-search');
  const courseList = document.getElementById('bjj-courses');
  const progressText = document.getElementById('bjj-progress-text');
  const progressBar = document.getElementById('bjj-progress-bar');
  const techniqueList = document.getElementById('bjj-techniques');
  const reelList = document.getElementById('bjj-reels');
  const diaryList = document.getElementById('bjj-diary');
  const diarySummary = document.getElementById('bjj-diary-summary');
  const feedback = document.getElementById('bjj-feedback');
  const videoFolderInfo = document.getElementById('bjj-video-folder-info');
  const videoDialog = document.getElementById('bjj-video-dialog');
  const videoPlayer = document.getElementById('bjj-video-player');
  const videoTitle = document.getElementById('bjj-video-title');
  let database = {};
  let activeTab = 'courses';
  let selectedLessonKey = '';
  let activeVideoUrl = '';
  let localVideoFolderName = '';
  let localVideoFiles = [];
  let needsRender = true;
  const expandedCourses = new Set();
  const expandedModules = new Set();

  /** Devuelve el botón de BJJ con atributos propios de este módulo. */
  function createBjjButton(label, action, className = 'btn-ghost-sm', attributes = {}) {
    return createButton(label, className, { ...attributes, 'data-bjj-action': action });
  }

  /** Crea un enlace web seguro para una URL que ya se ha validado al guardarla. */
  function createVideoLink(url, label) {
    if (!/^https?:\/\//i.test(url || '')) return null;
    const link = createElement('a', 'btn-pill', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  /** Renderiza el avance del catálogo y de las lecciones propias guardadas. */
  function renderProgressSummary() {
    const summary = getBjjProgressSummary(database);
    progressText.textContent = `${summary.completed} / ${summary.total} lecciones completadas (${summary.percentage.toLocaleString('es-ES')}%)`;
    progressBar.style.width = `${summary.percentage}%`;
    progressBar.setAttribute('aria-valuenow', String(summary.percentage));
  }

  /** Crea el editor local de apuntes y referencias de vídeo de una lección. */
  function renderLessonEditor(key, record) {
    const details = createElement('form', 'card bjj-lesson-editor');
    details.dataset.bjjForm = 'lesson-detail';
    details.dataset.lessonKey = key;
    details.append(createElement('strong', '', 'Apuntes y vídeo de la lección'));

    const notesLabel = createElement('label', '', 'Apuntes técnicos');
    const notes = document.createElement('textarea');
    notes.name = 'notas';
    notes.rows = 3;
    notes.maxLength = 2000;
    notes.value = record.notas ?? '';
    notesLabel.append(notes);

    const urlLabel = createElement('label', '', 'Enlace de vídeo (opcional)');
    const videoUrl = document.createElement('input');
    videoUrl.type = 'url';
    videoUrl.name = 'videoUrl';
    videoUrl.maxLength = 1000;
    videoUrl.value = record.videoUrl ?? '';
    urlLabel.append(videoUrl);

    const fileLabel = createElement('label', '', 'Nombre de archivo local (opcional)');
    const fileName = document.createElement('input');
    fileName.type = 'text';
    fileName.name = 'videoFile';
    fileName.maxLength = 255;
    fileName.value = record.videoFile ?? '';
    fileLabel.append(fileName);

    const filePickerLabel = createElement('label', 'btn-outline-full bjj-video-picker', 'Abrir vídeo local');
    const filePicker = document.createElement('input');
    filePicker.type = 'file';
    filePicker.accept = 'video/*';
    filePicker.dataset.bjjVideoFile = key;
    filePickerLabel.append(filePicker);
    details.append(
      notesLabel,
      urlLabel,
      fileLabel,
      filePickerLabel,
      createElement('small', 'muted', 'El navegador no conserva el archivo: vuelve a seleccionarlo al abrir la app.'),
      createButton('Guardar apuntes', 'btn-primary-full', { type: 'submit' })
    );
    if (record.videoFile) {
      details.append(createBjjButton('▶ Buscar en carpeta vinculada', 'open-folder-video', 'btn-ghost-sm', {
        'data-video-filename': record.videoFile,
        'data-video-title': findLessonTitle(key)
      }));
    }
    const link = createVideoLink(videoUrl.value, 'Abrir enlace');
    if (link) details.append(link);
    return details;
  }

  /** Resuelve el título guardado de una lección de catálogo o creada por el usuario. */
  function findLessonTitle(key) {
    const extra = readBjjList('clasesExtra').find((lesson) => getBjjExtraLessonKey(lesson.id) === key);
    if (extra) return extra.titulo;
    for (const course of BJJ_CURSOS_ES) {
      for (let moduleIndex = 0; moduleIndex < course.modulos.length; moduleIndex += 1) {
        const module = course.modulos[moduleIndex];
        for (let lessonIndex = 0; lessonIndex < module.clases.length; lessonIndex += 1) {
          if (getBjjLessonKey(course.id, moduleIndex, lessonIndex) === key) return module.clases[lessonIndex];
        }
      }
    }
    return 'Vídeo de BJJ';
  }

  /** Añade una fila común para lecciones del catálogo y lecciones propias. */
  function appendLessonRow(container, courseDetails, courseId, moduleKey, key, title, record) {
    const isComplete = record.done === true;
    const row = createElement('div', 'item-row bjj-lesson-row');
    const label = createElement('label', 'bjj-lesson-label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isComplete;
    checkbox.dataset.bjjLessonKey = key;
    checkbox.setAttribute('aria-label', `Marcar como completada: ${title}`);
    const lessonName = createElement('span', isComplete ? 'bjj-lesson-done' : '', title);
    label.append(checkbox, lessonName);
    const controls = createElement('div', 'bjj-lesson-actions');
    controls.append(
      createBjjButton('Apuntes', 'open-lesson', 'btn-ghost-sm', {
        'data-lesson-key': key,
        'aria-expanded': String(selectedLessonKey === key)
      }),
      createBjjButton('Practicar', 'log-practice', 'btn-ghost-sm', {
        'data-practice-name': title,
        'data-practice-source': 'Curso BJJ'
      })
    );
    if (key.startsWith('bjj_extra_')) {
      controls.append(createBjjButton('Eliminar', 'delete-extra-lesson', 'btn-ghost-sm', {
        'data-record-id': key.slice('bjj_extra_'.length)
      }));
    }
    row.append(label, controls);
    container.append(row);
    if (selectedLessonKey === key) {
      expandedCourses.add(courseId);
      expandedModules.add(moduleKey);
      courseDetails.open = true;
      container.open = true;
      container.append(renderLessonEditor(key, record));
    }
  }

  /** Crea el formulario local para añadir una lección al curso seleccionado. */
  function createExtraLessonForm(courseId) {
    const form = createElement('form', 'card bjj-extra-lesson-form');
    form.dataset.bjjForm = 'custom-lesson';
    form.dataset.courseId = courseId;
    const label = createElement('label', '', 'Añadir una lección propia');
    const title = document.createElement('input');
    title.name = 'titulo';
    title.maxLength = 140;
    title.required = true;
    title.placeholder = 'Nombre de la nueva lección o técnica';
    label.append(title);
    form.append(label, createButton('Añadir lección', 'btn-outline-full mt-1', { type: 'submit' }));
    return form;
  }

  /** Renderiza cursos, módulos, lecciones propias y coincidencias de búsqueda. */
  function renderCourses() {
    const bjjData = database.bjjData ?? {};
    const progress = bjjData.progreso ?? {};
    const extraLessons = readBjjList('clasesExtra');
    const query = search.value.trim().toLocaleLowerCase('es');
    courseList.replaceChildren();

    BJJ_CURSOS_ES.forEach((course) => {
      const courseMatches = Boolean(query) && course.titulo.toLocaleLowerCase('es').includes(query);
      const courseDetails = createElement('details', 'card bjj-course');
      courseDetails.dataset.bjjCourse = course.id;
      courseDetails.open = expandedCourses.has(course.id) || courseMatches;
      const courseSummary = createElement('summary', '', course.titulo);
      courseDetails.append(courseSummary);
      let courseTotal = 0;
      let courseCompleted = 0;
      let hasVisibleModules = false;
      const courseExtras = extraLessons.filter((lesson) => lesson.cursoId === course.id);

      course.modulos.forEach((module, moduleIndex) => {
        const moduleMatches = Boolean(query) && module.titulo.toLocaleLowerCase('es').includes(query);
        const moduleDetails = createElement('details', 'bjj-module');
        const moduleKey = `${course.id}_${moduleIndex}`;
        moduleDetails.dataset.bjjModule = moduleKey;
        moduleDetails.open = expandedModules.has(moduleKey) || courseMatches;
        const moduleSummary = createElement('summary', '', module.titulo);
        moduleDetails.append(moduleSummary);
        let visibleLessons = 0;

        module.clases.forEach((lesson, lessonIndex) => {
          const key = getBjjLessonKey(course.id, moduleIndex, lessonIndex);
          const record = progress[key] ?? {};
          courseTotal += 1;
          if (record.done === true) courseCompleted += 1;
          if (!courseMatches && !moduleMatches && !`${lesson} ${record.notas ?? ''}`.toLocaleLowerCase('es').includes(query)) {
            return;
          }
          visibleLessons += 1;
          appendLessonRow(moduleDetails, courseDetails, course.id, moduleKey, key, lesson, record);
        });

        if (visibleLessons && query && !courseMatches) moduleDetails.open = true;
        if (visibleLessons) {
          hasVisibleModules = true;
          courseDetails.append(moduleDetails);
        }
      });

      const customModuleKey = `${course.id}_extra`;
      const customMatches = courseExtras.filter((lesson) => (
        courseMatches
        || !query
        || `${lesson.titulo} ${progress[getBjjExtraLessonKey(lesson.id)]?.notas ?? ''}`
          .toLocaleLowerCase('es')
          .includes(query)
      ));
      courseExtras.forEach((lesson) => {
        const key = getBjjExtraLessonKey(lesson.id);
        const record = progress[key] ?? {};
        courseTotal += 1;
        if (record.done === true) courseCompleted += 1;
      });
      if (!query || courseMatches || customMatches.length) {
        const customModule = createElement('details', 'bjj-module');
        customModule.dataset.bjjModule = customModuleKey;
        customModule.open = expandedModules.has(customModuleKey) || courseMatches || (Boolean(query) && customMatches.length > 0);
        customModule.append(createElement(
          'summary',
          '',
          `Clases añadidas por mí · ${courseExtras.length}`
        ));
        customMatches.forEach((lesson) => {
          const key = getBjjExtraLessonKey(lesson.id);
          const record = progress[key] ?? {};
          appendLessonRow(customModule, courseDetails, course.id, customModuleKey, key, lesson.titulo, record);
        });
        if (!courseExtras.length) {
          customModule.append(createElement('p', 'muted', 'Todavía no has añadido lecciones propias.'));
        }
        courseDetails.append(customModule);
        hasVisibleModules = hasVisibleModules || customMatches.length > 0 || !query || courseMatches;
      }

      if (query && (courseMatches || hasVisibleModules)) courseDetails.open = true;
      if (!query || courseMatches || hasVisibleModules) {
        courseDetails.querySelector('summary').append(
          createElement('small', 'muted', ` · ${courseCompleted}/${courseTotal} lecciones`)
        );
        courseList.append(courseDetails);
      }
      if (!query || courseMatches || hasVisibleModules) courseDetails.append(createExtraLessonForm(course.id));
    });
    if (!courseList.childElementCount) {
      courseList.append(createElement('p', 'muted', 'No hay lecciones que coincidan con la búsqueda.'));
    }
    renderProgressSummary();
  }

  /** Renderiza las técnicas anotadas en Zfight y sus acciones locales. */
  function renderTechniques() {
    const records = readBjjList('zfight');
    const query = search.value.trim().toLocaleLowerCase('es');
    techniqueList.replaceChildren();
    const matches = records.filter((record) => (
      `${record.titulo} ${record.posicion} ${record.notas}`.toLocaleLowerCase('es').includes(query)
    ));
    if (!matches.length) {
      techniqueList.append(createElement('p', 'muted', 'Todavía no hay técnicas guardadas.'));
      return;
    }
    matches.forEach((record) => {
      const card = createElement('article', 'card');
      const heading = createElement('div', 'flex-between');
      heading.append(
        createElement('strong', '', record.titulo),
        createElement('span', 'badge-blue', record.posicion || 'Sin posición')
      );
      card.append(
        heading,
        createElement('small', 'muted', `Zfight Dénia · ${record.fecha || 'Sin fecha'}`)
      );
      if (record.notas) card.append(createElement('p', '', record.notas));
      const actions = createElement('div', 'btn-row-2 mt-1');
      const link = createVideoLink(record.video, '▶ Abrir vídeo');
      if (link) actions.append(link);
      actions.append(
        createBjjButton('Practicar', 'log-practice', 'btn-ghost-sm', {
          'data-practice-name': record.titulo,
          'data-practice-source': 'Zfight Dénia'
        }),
        createBjjButton('Eliminar', 'delete-technique', 'btn-ghost-sm', { 'data-record-id': record.id })
      );
      card.append(actions);
      techniqueList.append(card);
    });
  }

  /** Renderiza los enlaces guardados de Reels con URL externa validada. */
  function renderReels() {
    const records = readBjjList('reels');
    const query = search.value.trim().toLocaleLowerCase('es');
    reelList.replaceChildren();
    const matches = records.filter((record) => (
      `${record.titulo} ${record.tag} ${record.notas}`.toLocaleLowerCase('es').includes(query)
    ));
    if (!matches.length) {
      reelList.append(createElement('p', 'muted', 'Todavía no hay Reels o clips guardados.'));
      return;
    }
    matches.forEach((record) => {
      const card = createElement('article', 'card');
      const heading = createElement('div', 'flex-between');
      heading.append(
        createElement('strong', '', record.titulo),
        createElement('span', 'badge-blue', `#${record.tag || 'General'}`)
      );
      card.append(heading);
      if (record.notas) card.append(createElement('p', '', record.notas));
      const actions = createElement('div', 'btn-row-2 mt-1');
      const link = createVideoLink(record.url, '📱 Abrir clip');
      if (link) actions.append(link);
      actions.append(
        createBjjButton('Practicar', 'log-practice', 'btn-ghost-sm', {
          'data-practice-name': record.titulo,
          'data-practice-source': 'Reel BJJ'
        }),
        createBjjButton('Eliminar', 'delete-reel', 'btn-ghost-sm', { 'data-record-id': record.id })
      );
      card.append(actions);
      reelList.append(card);
    });
  }

  /** Renderiza el historial de clases, resumen mensual y acciones de borrado. */
  function renderDiary() {
    const records = readBjjList('diario');
    const query = search.value.trim().toLocaleLowerCase('es');
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const year = String(now.getFullYear());
    const currentMonth = records.filter((record) => record.fecha?.startsWith(month)).length;
    const currentYear = records.filter((record) => record.fecha?.startsWith(year)).length;
    diarySummary.textContent = `Este mes: ${currentMonth} clases · Este año: ${currentYear} · Total: ${records.length}`;
    diaryList.replaceChildren();
    const matches = records.filter((record) => (
      `${record.tipo} ${record.posicion} ${record.vinculo} ${record.notas}`.toLocaleLowerCase('es').includes(query)
    ));
    if (!matches.length) {
      diaryList.append(createElement('p', 'muted', 'Todavía no hay clases guardadas.'));
      return;
    }
    matches.forEach((record) => {
      const card = createElement('article', 'card');
      const heading = createElement('div', 'flex-between');
      heading.append(
        createElement('strong', '', `${record.fecha || 'Sin fecha'} · ${record.hora || ''}`),
        createElement('span', 'badge-blue', `${record.tipo || 'Clase'} · ${Number(record.minutos) || 0} min`)
      );
      card.append(heading);
      if (record.posicion) card.append(createElement('p', 'muted', `🎯 ${record.posicion}`));
      if (record.vinculo) card.append(createElement('p', 'muted', `Referencia: ${record.vinculo}`));
      if (record.notas) card.append(createElement('p', '', record.notas));
      card.append(createBjjButton('Eliminar', 'delete-class', 'btn-ghost-sm', { 'data-record-id': record.id }));
      diaryList.append(card);
    });
  }

  /** Devuelve la lista local pedida y comunica errores de formato de forma explícita. */
  function readBjjList(property) {
    const bjjData = database.bjjData ?? {};
    const records = bjjData[property] ?? [];
    if (!Array.isArray(records)) throw new Error(`La lista local BJJ "${property}" no es válida.`);
    records.forEach((record, index) => {
      if (!record || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error(`El registro ${index + 1} de "${property}" no es válido.`);
      }
    });
    return records;
  }

  /** Sincroniza el panel activo y el estado accesible de sus pestañas. */
  function renderTabs() {
    root.querySelectorAll('[data-bjj-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.bjjPanel !== activeTab;
    });
    root.querySelectorAll('[data-bjj-tab]').forEach((tab) => {
      const selected = tab.dataset.bjjTab === activeTab;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-pressed', String(selected));
    });
  }

  /** Renderiza los cuatro paneles preservando búsqueda y selección de curso. */
  function render() {
    renderTabs();
    renderCourses();
    renderTechniques();
    renderReels();
    renderDiary();
    needsRender = false;
  }

  /** Cambia de pestaña, abre apuntes, registra práctica o elimina un registro. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-bjj-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    const action = button.dataset.bjjAction;
    if (action === 'select-tab') {
      activeTab = button.dataset.bjjTab;
      renderTabs();
      return;
    }
    if (action === 'open-lesson') {
      selectedLessonKey = selectedLessonKey === button.dataset.lessonKey ? '' : button.dataset.lessonKey;
      renderCourses();
      return;
    }
    if (action === 'go-home') {
      showScreen('inicio');
      return;
    }
    if (action === 'close-video') {
      videoDialog.close();
      return;
    }
    if (action === 'pick-video-folder') {
      void selectVideoFolder();
      return;
    }
    if (action === 'open-folder-video') {
      void openVideoFromFolder(button.dataset.videoFilename, button.dataset.videoTitle);
      return;
    }
    if (action === 'log-practice') {
      runAction(() => {
        logPractice({ nombre: button.dataset.practiceName, fuente: button.dataset.practiceSource });
        feedback.textContent = 'Práctica BJJ guardada en Agenda e Informe.';
      });
      return;
    }
    const deleteActions = {
      'delete-extra-lesson': { remove: deleteExtraLesson, label: 'esta lección propia' },
      'delete-technique': { remove: deleteTechnique, label: 'esta técnica' },
      'delete-reel': { remove: deleteReel, label: 'este clip' },
      'delete-class': { remove: deleteClass, label: 'esta clase' }
    };
    const deletion = deleteActions[action];
    if (!deletion) return;
    confirmAction(`¿Eliminar ${deletion.label} de BJJ?`, () => {
      deletion.remove(button.dataset.recordId);
      if (action === 'delete-extra-lesson') {
        selectedLessonKey = '';
        feedback.textContent = 'Lección propia eliminada.';
      }
    }, runAction);
  }

  /** Conserva abiertos cursos y módulos cuando una operación vuelve a renderizar la página. */
  function handleDetailsToggle(event) {
    if (!event.isTrusted) return;
    const details = event.target;
    if (!(details instanceof HTMLDetailsElement)) return;
    if (details.dataset.bjjCourse) {
      if (details.open) expandedCourses.add(details.dataset.bjjCourse);
      else expandedCourses.delete(details.dataset.bjjCourse);
    }
    if (details.dataset.bjjModule) {
      if (details.open) expandedModules.add(details.dataset.bjjModule);
      else expandedModules.delete(details.dataset.bjjModule);
    }
  }

  /** Persiste el estado marcado de una lección y repinta al recibir el cambio local. */
  function handleChange(event) {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.matches('[data-bjj-lesson-key]')) {
      runAction(() => saveLessonProgress(input.dataset.bjjLessonKey, { done: input.checked }));
    }
    if (input instanceof HTMLInputElement && input.matches('[data-bjj-video-file]')) {
      handleLocalVideo(input);
    }
  }

  /** Guarda apuntes y enlaces del formulario de una lección seleccionada. */
  function handleLessonSubmit(form) {
    const formData = new FormData(form);
    runAction(() => {
      saveLessonProgress(form.dataset.lessonKey, {
        notas: formData.get('notas'),
        videoFile: formData.get('videoFile'),
        videoUrl: formData.get('videoUrl')
      });
      feedback.textContent = 'Apuntes de la lección guardados en este dispositivo.';
    });
  }

  /** Guarda una técnica de academia y deja preparado el formulario para otra entrada. */
  function handleTechniqueSubmit(form) {
    const formData = new FormData(form);
    runAction(() => {
      saveTechnique({
        titulo: formData.get('titulo'),
        posicion: formData.get('posicion'),
        fecha: formData.get('fecha'),
        video: formData.get('video'),
        notas: formData.get('notas')
      });
      form.reset();
      setDefaultDates();
      feedback.textContent = 'Técnica guardada en Zfight Dénia.';
    });
  }

  /** Guarda un Reel o clip con sus notas en la biblioteca local de BJJ. */
  function handleReelSubmit(form) {
    const formData = new FormData(form);
    runAction(() => {
      saveReel({
        titulo: formData.get('titulo'),
        tag: formData.get('tag'),
        url: formData.get('url'),
        notas: formData.get('notas')
      });
      form.reset();
      feedback.textContent = 'Clip guardado en la biblioteca BJJ.';
    });
  }

  /** Registra asistencia y permite que la sesión aparezca en Agenda e Informe. */
  function handleClassSubmit(form) {
    const formData = new FormData(form);
    runAction(() => {
      saveClass({
        fecha: formData.get('fecha'),
        tipo: formData.get('tipo'),
        minutos: formData.get('minutos'),
        posicion: formData.get('posicion'),
        vinculo: formData.get('vinculo'),
        notas: formData.get('notas')
      });
      form.reset();
      setDefaultDates();
      feedback.textContent = 'Clase guardada en el diario y en Agenda e Informe.';
    });
  }

  /** Guarda una lección propia en el curso y mantiene ese curso expandido. */
  function handleExtraLessonSubmit(form) {
    const formData = new FormData(form);
    const courseId = form.dataset.courseId;
    expandedCourses.add(courseId);
    expandedModules.add(`${courseId}_extra`);
    runAction(() => {
      saveExtraLesson(courseId, formData.get('titulo'));
      form.reset();
      feedback.textContent = 'Lección propia añadida al curso.';
    });
  }

  /** Enruta los envíos de los formularios del módulo sin usar funciones globales. */
  function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.matches('[data-bjj-form="lesson-detail"]')) {
      event.preventDefault();
      handleLessonSubmit(form);
    } else if (form.matches('[data-bjj-form="custom-lesson"]')) {
      event.preventDefault();
      handleExtraLessonSubmit(form);
    } else if (form.id === 'bjj-technique-form') {
      event.preventDefault();
      handleTechniqueSubmit(form);
    } else if (form.id === 'bjj-reel-form') {
      event.preventDefault();
      handleReelSubmit(form);
    } else if (form.id === 'bjj-class-form') {
      event.preventDefault();
      handleClassSubmit(form);
    }
  }

  /** Guarda el nombre del archivo local y abre su reproducción temporal en el navegador. */
  function handleLocalVideo(input) {
    const file = input.files?.[0];
    if (!file) return;
    input.value = '';
    runAction(() => {
      if (!file.type.startsWith('video/')) throw new Error('Selecciona un archivo de vídeo.');
      saveLessonProgress(input.dataset.bjjVideoFile, { videoFile: file.name });
      playVideoFile(file, file.name);
    });
  }

  /** Solicita una carpeta y construye un índice recursivo de sus archivos locales. */
  async function selectVideoFolder() {
    if (typeof window.showDirectoryPicker !== 'function') {
      feedback.textContent = 'Este navegador no permite vincular carpetas; usa «Abrir vídeo local».';
      return;
    }
    try {
      const directory = await window.showDirectoryPicker({ mode: 'read' });
      const files = [];
      await indexVideoDirectory(directory, files);
      localVideoFolderName = directory.name;
      localVideoFiles = files;
      videoFolderInfo.textContent = `Carpeta vinculada: ${directory.name} · ${files.length} archivos. Se volverá a seleccionar al reabrir la app.`;
      feedback.textContent = 'Carpeta de vídeos vinculada para esta sesión.';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      runAction(() => { throw error; });
    }
  }

  /** Recorre directorios y subdirectorios sin guardar handles fuera de esta sesión. */
  async function indexVideoDirectory(directory, files) {
    for await (const entry of directory.values()) {
      if (entry.kind === 'directory') {
        await indexVideoDirectory(entry, files);
      } else if (entry.kind === 'file') {
        files.push({ name: entry.name, handle: entry });
      }
    }
  }

  /** Busca el archivo vinculado por nombre exacto o coincidencia parcial única. */
  async function openVideoFromFolder(fileName, title) {
    if (!localVideoFolderName) {
      feedback.textContent = 'Vincula primero la carpeta que contiene los vídeos.';
      return;
    }
    const query = fileName.trim().toLocaleLowerCase('es');
    let matches = localVideoFiles.filter((file) => file.name.toLocaleLowerCase('es') === query);
    if (!matches.length) {
      matches = localVideoFiles.filter((file) => file.name.toLocaleLowerCase('es').includes(query));
    }
    if (!matches.length) {
      feedback.textContent = `No se encontró «${fileName}» en la carpeta vinculada.`;
      return;
    }
    if (matches.length > 1) {
      feedback.textContent = `Hay varios archivos que coinciden con «${fileName}»; guarda el nombre completo.`;
      return;
    }
    try {
      const file = await matches[0].handle.getFile();
      if (!file.type.startsWith('video/')) {
        throw new Error('El archivo encontrado no es un vídeo reproducible.');
      }
      playVideoFile(file, title || file.name);
    } catch (error) {
      runAction(() => { throw error; });
    }
  }

  /** Reproduce un archivo local liberando antes cualquier URL temporal anterior. */
  function playVideoFile(file, title) {
    if (activeVideoUrl) URL.revokeObjectURL(activeVideoUrl);
    activeVideoUrl = URL.createObjectURL(file);
    videoTitle.textContent = title;
    videoPlayer.src = activeVideoUrl;
    videoDialog.showModal();
    videoPlayer.play().catch((error) => {
      const detail = error instanceof Error ? error.message : String(error);
      feedback.textContent = `No se pudo iniciar el vídeo: ${detail}`;
    });
  }

  /** Cierra el reproductor temporal y libera la URL creada para el archivo local. */
  function closeVideoDialog() {
    videoPlayer.pause();
    videoPlayer.removeAttribute('src');
    videoPlayer.load();
    if (activeVideoUrl) URL.revokeObjectURL(activeVideoUrl);
    activeVideoUrl = '';
  }

  /** Coloca hoy en los formularios de fecha que aún no tienen un valor. */
  function setDefaultDates() {
    root.querySelectorAll('input[type="date"]').forEach((input) => {
      if (!input.value) input.value = toLocalISODate(new Date());
    });
  }

  /** Filtra los cuatro catálogos al cambiar el texto de búsqueda. */
  function handleSearch() {
    renderCourses();
    renderTechniques();
    renderReels();
    renderDiary();
  }

  /** Cambia de panel después de que el componente principal haya sido inicializado. */
  function initialize() {
    root.addEventListener('click', handleClick);
    root.addEventListener('change', handleChange);
    root.addEventListener('submit', handleSubmit);
    root.addEventListener('toggle', handleDetailsToggle, true);
    search.addEventListener('input', handleSearch);
    videoDialog.addEventListener('close', closeVideoDialog);
    if (typeof window.showDirectoryPicker !== 'function') {
      const directoryButton = root.querySelector('[data-bjj-action="pick-video-folder"]');
      if (directoryButton instanceof HTMLButtonElement) directoryButton.disabled = true;
      videoFolderInfo.textContent = 'Este navegador no permite vincular carpetas; puedes abrir los vídeos uno a uno.';
    }
    setDefaultDates();
  }

  initialize();
  const visibilityObserver = new MutationObserver(() => {
    if (root.classList.contains('active') && needsRender) runAction(render);
  });
  visibilityObserver.observe(root, { attributes: true, attributeFilter: ['class'] });

  return {
    /** Renderiza BJJ desde la fotografía actual de la base local. */
    render(nextDatabase) {
      database = nextDatabase ?? {};
      needsRender = true;
      if (root.classList.contains('active')) render();
    }
  };
}
