/**
 * Composition root: crea funcionalidades, inyecta servicios y ordena los renderizadores.
 */
import { getDashboardStats } from '../domain/dashboard.js';
import { createAgendaFeature } from './agenda/agendaFeature.js';
import { createAnatomyFeature } from './anatomy/anatomyFeature.js';
import { createYogaFeature } from './yoga/yogaFeature.js';
import { createBreathingFeature } from './breathing/breathingFeature.js';
import { createApneaFeature } from './apneaFeature.js';
import { createCalisteniaFeature } from './calisteniaFeature.js';
import { createBjjFeature } from './bjj/bjjFeature.js';
import { createCatalogFeature } from './catalog/catalogFeature.js';
import { createCoreFeature } from './core/coreFeature.js';
import { createCoreTrainingFeature } from './core/coreTrainingFeature.js';
import { renderDashboard } from './dashboard/renderDashboard.js';
import { renderHomeDay } from './dashboard/renderHomeDay.js';
import { createHomeNavigationFeature } from './dashboard/homeNavigationFeature.js';
import { createTaskNavigationFeature } from './dashboard/taskNavigationFeature.js';
import { createDiaryFeature } from './diary/diaryFeature.js';
import { createIntimateFeature } from './intimate/intimateFeature.js';
import { createIntimateEducationFeature } from './intimate/intimateEducationFeature.js';
import { createHypopressiveFeature } from './hypopressiveFeature.js';
import { createFasciaFeature } from './fasciaFeature.js';
import { createMindNavigationFeature } from './mindNavigationFeature.js';
import { createHypertrophyFeature } from './hypertrophy/hypertrophyFeature.js';
import { createReportFeature } from './report/reportFeature.js';
import { createShiftsFeature } from './shifts/shiftsFeature.js';
import { createStudyFeature } from './study/studyFeature.js';
import { createWorkoutFeature } from './workout/workoutFeature.js';
import { createPillsFeature } from './pillsFeature.js';
import { createEstiramientosFeature } from '../modules/estiramientos/estiramientosView.js';
import { createRetosFeature } from '../modules/retos/retosView.js';
import { createTabataFeature } from './tabata/tabataFeature.js';
import { createWodsFeature } from './wodsFeature.js';
import { addAgendaNote, addAgendaReminder, copyAgendaTaskToPage, deleteAgendaNote, deleteAgendaPage, deleteAgendaReminder, moveAgendaTask, saveAgendaPage, toggleAgendaReminder } from '../services/agendaRepository.js';
import { addWeightRecord } from '../services/reportRepository.js';
import { addDiaryEntry } from '../services/diaryRepository.js';
import {
  addIntimateRecord,
  deleteIntimateRecord,
  saveIntimateCycle,
  saveIntimateNote,
  toggleIntimateDayRecord
} from '../services/intimateRepository.js';
import {
  addShiftAnnotation,
  deleteShiftAnnotation,
  saveShiftCycle,
  saveShiftOverride
} from '../services/shiftRepository.js';
import { loadTrainingData, saveTrainingData } from '../services/trainingRepository.js';
import { saveCompletedWorkout } from '../services/workoutRepository.js';
import { createPillSession } from '../domain/pillSession.js';
import { saveStudyBlock } from '../services/studyRepository.js';
import { saveBreathingSession } from '../services/breathingRepository.js';
import { saveApneaPersonalBest, saveApneaSession } from '../services/apneaRepository.js';
import {
  readCalisteniaData,
  removeCalisteniaPhoto,
  saveCalisteniaPark,
  selectCalisteniaPark,
  toggleCalisteniaChallengeDay,
  setCalisteniaAdaptation
} from '../services/calisteniaRepository.js';
import {
  deleteBjjClass,
  deleteBjjExtraLesson,
  deleteBjjReel,
  deleteBjjTechnique,
  logBjjPractice,
  saveBjjClass,
  saveBjjExtraLesson,
  saveBjjLessonProgress,
  saveBjjReel,
  saveBjjTechnique
} from '../services/bjjRepository.js';
import {
  deleteCustomHypopressiveExercise,
  deleteHypopressiveLink,
  saveCustomHypopressiveExercise,
  saveHypopressiveAssessment,
  saveHypopressiveLink,
  saveHypopressivePhoto,
  saveHypopressiveQuizScore,
  saveHypopressiveSession,
  saveHypopressiveWeek
} from '../services/hypopressiveRepository.js';
import {
  deleteFasciaEntry,
  saveFasciaEntry,
  toggleFasciaFavorite
} from '../services/fasciaRepository.js';
import {
  deleteCoreExercise,
  deleteCoreRoutine,
  removeCorePhoto,
  deleteCoreVideoLink,
  saveCoreAssessment,
  saveCoreExercise,
  saveCorePhoto,
  saveCoreRoutine,
  saveCoreVideoLink,
  saveCoreWorkoutSession,
  saveCoreQuizScore
} from '../services/coreRepository.js';
import { deleteAnatomyCard, removeAnatomyPhoto, saveAnatomyCard, saveAnatomyPhoto, setAnatomyStudyStatus } from '../services/anatomyRepository.js';
import { loadDatabase } from '../services/localDatabase.js';
import {
  downloadOpenExerciseImage,
  searchOpenExerciseLibrary
} from '../services/openExerciseLibrary.js';
import { createDictationService } from '../services/dictation.js';
import { createActionRunner } from '../ui/actionRunner.js';
import { getActiveScreen, onScreenChange } from '../ui/navigation.js';
import { showToast } from '../ui/toast.js';
import {
  deleteWodAttempt,
  saveCustomWod,
  saveWodAttempt,
  saveWodExercisePhoto
} from '../services/wodsRepository.js';

/** Centraliza la creación, dependencias y renderizado de los módulos de la app. */
export function createFeatureRegistry({ dashboardContainer, showScreen, reportError, clearError }) {
  const runAction = createActionRunner({ reportError, clearError });
  const getTrainingData = () => loadTrainingData();
  const catalogFeature = createCatalogFeature({
    getTrainingData,
    saveTrainingData,
    searchOpenLibrary: searchOpenExerciseLibrary,
    downloadOpenImage: downloadOpenExerciseImage,
    runAction
  });
  const mindNavigationFeature = createMindNavigationFeature();
  const yogaFeature = createYogaFeature({
    showScreen,
    selectMentePanel: mindNavigationFeature.select,
    getDatabase: loadDatabase,
    runAction
  });
  const homeNavigationFeature = createHomeNavigationFeature({
    root: document.getElementById('home-navigation'),
    showScreen,
    selectMentePanel: mindNavigationFeature.select,
    selectAgendaPanel: (panel) => agendaFeature.select(panel)
  });
  const anatomyFeature = createAnatomyFeature({
    getDatabase: loadDatabase,
    saveCard: saveAnatomyCard,
    deleteCard: deleteAnatomyCard,
    savePhoto: saveAnatomyPhoto,
    removePhoto: removeAnatomyPhoto,
    setStudyStatus: setAnatomyStudyStatus,
    selectMentePanel: mindNavigationFeature.select,
    showScreen,
    showExercisesByMuscle(muscle) {
      showScreen('ejercicios');
      catalogFeature.filterByMuscle(muscle);
    },
    practiceStretch(stretchId) {
      estiramientosFeature.practiceExercise(stretchId);
    },
    runAction
  });
  const workoutFeature = createWorkoutFeature({
    getTrainingData,
    saveWorkout: saveCompletedWorkout,
    /** Abre la anatomía relacionada manteniendo disponible la vuelta al entrenamiento. */
    showAnatomy(muscle) {
      anatomyFeature.showForMuscle(muscle, { returnToWorkout: true });
    },
    showScreen,
    runAction
  });
  catalogFeature.setSoloWorkoutStarter(workoutFeature.startSolo);
  createPillsFeature({
    runAction,
    savePill({ name, repetitions, minutes, seconds }) {
      saveCompletedWorkout({
        routineId: null,
        session: createPillSession({ name, repetitions, minutes, seconds })
      });
      showToast('✓ Píldora registrada');
    }
  });
  const routinesFeature = createHypertrophyFeature({
    getTrainingData,
    saveTrainingData,
    getDatabase: loadDatabase,
    saveWeight(input) {
      return addWeightRecord(input);
    },
    startWorkout: workoutFeature.start,
    startSoloWorkout: workoutFeature.startSolo,
    startPlanWorkout: workoutFeature.startPlan,
    runAction
  });
  const dictation = createDictationService({ reportError });
  const agendaFeature = createAgendaFeature({
    addNote: addAgendaNote,
    addReminder: addAgendaReminder,
    copyTaskToPage: copyAgendaTaskToPage,
    deletePage: deleteAgendaPage,
    deleteNote: deleteAgendaNote,
    dictate: dictation.start,
    moveTask: moveAgendaTask,
    savePage: saveAgendaPage,
    notify: showToast,
    toggleReminder: toggleAgendaReminder,
    deleteReminder: deleteAgendaReminder,
    showScreen,
    runAction
  });
  createTaskNavigationFeature({
    root: document.getElementById('app-container'),
    selectMentePanel: mindNavigationFeature.select,
    selectAgendaPanel: agendaFeature.select
  });
  const reportFeature = createReportFeature({
    saveWeight(input) {
      const result = addWeightRecord(input);
      showToast('✓ Peso actualizado');
      return result;
    },
    runAction
  });
  const diaryFeature = createDiaryFeature({
    saveEntry(input) {
      const result = addDiaryEntry(input);
      showToast('✓ Entrada guardada en el diario');
      return result;
    },
    dictate: dictation.start,
    runAction
  });
  const shiftsFeature = createShiftsFeature({
    saveOverride: saveShiftOverride,
    saveCycle: saveShiftCycle,
    addAnnotation: addShiftAnnotation,
    deleteAnnotation: deleteShiftAnnotation,
    runAction
  });
  const intimateFeature = createIntimateFeature({
    saveCycle: saveIntimateCycle,
    saveNote: saveIntimateNote,
    addRecord: addIntimateRecord,
    toggleDayRecord: toggleIntimateDayRecord,
    deleteRecord: deleteIntimateRecord,
    dictate: dictation.start,
    runAction
  });
  const intimateEducationFeature = createIntimateEducationFeature(document.getElementById('intimate-education'));
  const studyFeature = createStudyFeature({
    saveBlock: saveStudyBlock,
    runAction
  });
  const breathingFeature = createBreathingFeature({
    saveSession: saveBreathingSession,
    runAction
  });
  const apneaFeature = createApneaFeature({
    saveSession: saveApneaSession,
    savePersonalBest: saveApneaPersonalBest,
    getDatabase: loadDatabase,
    runAction
  });
  const calisteniaFeature = createCalisteniaFeature({
    getDatabase: loadDatabase,
    savePark: saveCalisteniaPark,
    selectPark: selectCalisteniaPark,
    toggleChallengeDay: toggleCalisteniaChallengeDay,
    setAdaptation: setCalisteniaAdaptation,
    removePhoto: removeCalisteniaPhoto,
    runAction
  });
  const bjjFeature = createBjjFeature({
    saveLessonProgress: saveBjjLessonProgress,
    saveExtraLesson: saveBjjExtraLesson,
    deleteExtraLesson: deleteBjjExtraLesson,
    saveTechnique: saveBjjTechnique,
    deleteTechnique: deleteBjjTechnique,
    saveReel: saveBjjReel,
    deleteReel: deleteBjjReel,
    saveClass: saveBjjClass,
    deleteClass: deleteBjjClass,
    logPractice: logBjjPractice,
    runAction,
    showScreen
  });
  const hypopressiveFeature = createHypopressiveFeature({
    saveWeek: saveHypopressiveWeek,
    saveCustomExercise: saveCustomHypopressiveExercise,
    deleteCustomExercise: deleteCustomHypopressiveExercise,
    savePhoto: saveHypopressivePhoto,
    saveLink: saveHypopressiveLink,
    deleteLink: deleteHypopressiveLink,
    saveQuizScore: saveHypopressiveQuizScore,
    saveAssessment: saveHypopressiveAssessment,
    saveSession: saveHypopressiveSession,
    runAction
  });
  const fasciaFeature = createFasciaFeature({
    toggleFavorite: toggleFasciaFavorite,
    saveEntry: saveFasciaEntry,
    deleteEntry: deleteFasciaEntry,
    runAction
  });
  const coreFeature = createCoreFeature({
    saveAssessment: saveCoreAssessment,
    saveQuizScore: saveCoreQuizScore,
    saveExercise: saveCoreExercise,
    deleteExercise: deleteCoreExercise,
    savePhoto: saveCorePhoto,
    removePhoto: removeCorePhoto,
    saveVideoLink: saveCoreVideoLink,
    deleteVideoLink: deleteCoreVideoLink,
    runAction
  });
  const coreTrainingFeature = createCoreTrainingFeature({
    saveRoutine: saveCoreRoutine,
    deleteRoutine: deleteCoreRoutine,
    saveSession: saveCoreWorkoutSession,
    runAction
  });
  const wodsFeature = createWodsFeature({
    saveCustomWod,
    saveAttempt: saveWodAttempt,
    deleteAttempt: deleteWodAttempt,
    saveExercisePhoto: saveWodExercisePhoto,
    runAction,
    showScreen
  });
  const tabataFeature = createTabataFeature({ runAction });
  const retosFeature = createRetosFeature({ runAction });
  const estiramientosFeature = createEstiramientosFeature({
    runAction,
    getDatabase: loadDatabase,
    showScreen,
    openInAnatomy(cardId) {
      anatomyFeature.openCard(cardId);
    }
  });

  /** Actualiza el resumen principal con la base local ya leída. */
  function renderDashboardFeature({ database, trainingData }) {
    renderDashboard(dashboardContainer, getDashboardStats(database));
    renderHomeDay(document.getElementById('home-day-summary'), database, trainingData.routines, {
      startWorkout: (id) => runAction(() => workoutFeature.start(id)),
      openBreathing() {
        mindNavigationFeature.select('breathing');
        showScreen('mente');
      }
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) runAction(() => {
      const database = loadDatabase();
      renderDashboardFeature({ database, trainingData: loadTrainingData(database) });
    });
  });

  /** Renderiza catálogo y grupos con el conjunto normalizado de entrenamiento. */
  function renderCatalogFeature({ trainingData }) {
    catalogFeature.render(trainingData);
  }

  /** Renderiza la lista y el detalle de rutinas disponibles. */
  function renderRoutinesFeature({ trainingData }) {
    routinesFeature.render(trainingData);
  }

  /** Actualiza calendario y tareas usando los datos locales de la agenda. */
  function renderAgendaFeature({ database }) {
    agendaFeature.render(database);
  }

  /** Renderiza las entradas nocturnas desde la base local. */
  function renderDiaryFeature({ database }) {
    diaryFeature.render(database);
  }

  /** Renderiza la cadencia y las anotaciones del calendario de turnos. */
  function renderShiftsFeature({ database }) {
    shiftsFeature.render(database);
  }

  /** Renderiza el ciclo y los registros privados dentro de una única pestaña Íntimo. */
  function renderIntimateFeature({ database }) {
    intimateFeature.render(database);
    intimateEducationFeature.render();
  }

  /** Renderiza el historial de estudio dentro de Mente con la base local actual. */
  function renderStudyFeature({ database }) {
    studyFeature.render(database);
  }

  /** Renderiza la selección respiratoria sin alterar los datos de estudio. */
  function renderBreathingFeature() {
    breathingFeature.render();
  }

  function renderCalisteniaFeature() {
    calisteniaFeature.render();
  }

  function renderApneaFeature() {
    apneaFeature.render();
  }

  /** Renderiza cursos, biblioteca de técnicas y actividad local del módulo BJJ. */
  function renderBjjFeature({ database }) {
    bjjFeature.render(database);
  }

  /** Renderiza posturas y progreso del bloque local de Hipopresivos. */
  function renderHypopressiveFeature({ database }) {
    hypopressiveFeature.render(database);
  }

  /** Renderiza prácticas, favoritos y diario desde el bloque local de Fascia. */
  function renderFasciaFeature({ database }) {
    fasciaFeature.render(database);
  }

  /** Renderiza la academia de Core junto a su historial y nota local. */
  function renderCoreFeature({ database }) {
    coreFeature.render(database);
    coreTrainingFeature.render(database);
  }

  /** Renderiza el catálogo, temporizador e historial local de CrossFit/WODs. */
  function renderWodsFeature({ database }) {
    wodsFeature.render(database);
  }

  /** Renderiza la configuración y estado del Temporizador Tábata / HIIT. */
  function renderTabataFeature() {
    tabataFeature.render();
  }

  /** Renderiza el catálogo, adaptador y récords PB del módulo Retos. */
  function renderRetosFeature() {
    retosFeature.render();
  }

  /** Renderiza el catálogo, rutinas, deportes y favoritos del módulo Estiramientos. */
  function renderEstiramientosFeature() {
    estiramientosFeature.render();
  }

  /** Renderiza la tarjeta anatómica desde la misma fotografía local que el resto. */
  function renderAnatomyFeature({ database }) {
    anatomyFeature.render(database);
  }

  /** Renderiza el catálogo visual y temporizador propio de Yoga. */
  function renderYogaFeature() {
    yogaFeature.render();
  }

  /** Mantiene sincronizado el estado de las pestañas internas de Mente. */
  function renderMindNavigationFeature() {
    mindNavigationFeature.render();
  }

  /** Actualiza métricas, filtros, peso e historial de sesiones. */
  function renderReportFeature({ database }) {
    reportFeature.render(database);
  }

  const screenRenderers = {
    inicio: [renderDashboardFeature],
    ejercicios: [renderCatalogFeature],
    rutinas: [renderRoutinesFeature],
    agenda: [renderAgendaFeature, renderDiaryFeature, renderShiftsFeature, renderIntimateFeature],
    mente: [
      renderMindNavigationFeature,
      renderBreathingFeature,
      renderApneaFeature,
      renderHypopressiveFeature,
      renderFasciaFeature,
      renderAnatomyFeature,
      renderYogaFeature,
      renderStudyFeature
    ],
    calistenia: [renderCalisteniaFeature],
    bjj: [renderBjjFeature],
    core: [renderCoreFeature],
    wods: [renderWodsFeature],
    tabata: [renderTabataFeature],
    retos: [renderRetosFeature],
    estiramientos: [renderEstiramientosFeature],
    informe: [renderReportFeature]
  };

  const screenHideHandlers = {
    rutinas: [() => routinesFeature.onHide?.()],
    mente: [() => breathingFeature.onHide?.(), () => hypopressiveFeature.onHide?.()],
    core: [() => coreTrainingFeature.onHide?.(), () => coreFeature.onHide?.()],
    wods: [() => wodsFeature.onHide?.()],
    tabata: [() => tabataFeature.onHide?.()],
    retos: [() => retosFeature.onHide?.()],
    estiramientos: [() => estiramientosFeature.onHide?.()]
  };

  let latestContext = null;
  const dirtyScreens = new Set(Object.keys(screenRenderers));

  /** Ejecuta los renderizadores de una pantalla aislando errores por módulo. */
  function renderScreen(screenId) {
    if (!latestContext) return;
    const list = screenRenderers[screenId];
    if (!list) return;
    dirtyScreens.delete(screenId);
    list.forEach((renderFeature) => {
      try {
        renderFeature(latestContext);
      } catch (error) {
        reportError(error);
      }
    });
  }

  onScreenChange(({ previous, current }) => {
    if (previous && previous !== current) {
      screenHideHandlers[previous]?.forEach((handler) => {
        try { handler(); } catch { /* limpieza defensiva */ }
      });
    }
    if (dirtyScreens.has(current)) {
      renderScreen(current);
    }
  });

  return {
    /** Actualiza la fotografía de la base y renderiza solo la pantalla activa (el resto se pinta al entrar). */
    render(database) {
      latestContext = {
        database,
        trainingData: loadTrainingData(database)
      };
      Object.keys(screenRenderers).forEach((screenId) => dirtyScreens.add(screenId));
      renderScreen(getActiveScreen());
    }
  };
}
