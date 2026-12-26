# Mapa editable de MiAppGym V2

> Documento de trabajo para aprender la estructura y anotar mejoras. Puedes editar directamente las tablas, las descripciones y las casillas de «Pendiente».

## Alcance e inventario

Inventario actual: **90 módulos JavaScript** bajo `src/` y **26 archivos de pruebas**, además de los archivos de arranque, estilos, configuración y reglas. No incluye recursos que viven fuera de este repositorio.

La copia canónica de desarrollo es `MiAppGym-V2-GitHub`, vinculada al repositorio de GitHub. La aplicación arranca en `index.html`, cuyo módulo principal es `src/main.js`. El código se separa en datos (`data`), reglas de negocio (`domain`), interfaz (`features`), persistencia/integraciones (`services`) e infraestructura visual (`ui`). Las pruebas de `tests/` cubren principalmente dominio y repositorios.

## Calistenia de Parque

El módulo canónico incluye parques y material, ocho bloques de progresiones, calentamiento, rutinas predefinidas, desafío de 30 días, temporizador básico y seguimiento de adaptación de 90 días con dos fases de 45 días. Los parques, días completados y fechas de adaptación se guardan en `calisteniaData` dentro de la base local.

## Sincronización

**Estado experimental local:** los dispositivos ya inicializados intentan reconectar al arrancar; uno nuevo permanece local hasta que se conecte. Si las copias local y compartida divergen, se solicita confirmación y, al elegir la nube, se descarga primero una copia local. No se combinan datos automáticamente.

La sincronización compartida experimental usa Firebase Realtime Database, sin una cuenta Google y con un código incorporado al cliente. V2 sincroniza el JSON completo en un nodo separado (`código_v2`), dejando intacta la ruta que usa la app antigua. Antes de escribir, comprueba la revisión remota y usa una escritura condicional ETag; si la revisión cambió, pausa la sincronización y conserva la copia local. Los datos actuales de Firestore/Storage por UID no se importan automáticamente. Las reglas y el acceso de Realtime Database siguen pendientes de verificación.

El código de acceso está en la ruta de la petición y no constituye una contraseña segura: una persona que inspeccione el tráfico de la página puede obtenerlo. Cualquier persona que conozca o descubra ese código puede leer y modificar el conjunto compartido. No guardar datos privados en esta base compartida. La app antigua y V2 usan nodos distintos para evitar que ambas versiones se sobrescriban entre sí. Firestore y Cloud Storage por UID siguen en el repositorio como integración anterior, pero `main.js` ya no los utiliza para esta sincronización.

## Archivos de la aplicación (90 módulos)

| Archivo | Qué hace y con qué se relaciona |
| --- | --- |
| [`src/data/bjjCourses.js`](../../src/data/bjjCourses.js) | Catálogo de cursos, bloques y lecciones de BJJ; domain/bjj.js y la feature BJJ lo usan para presentar formación y avance. |
| [`src/data/coreExercises.js`](../../src/data/coreExercises.js) | Biblioteca inicial de ejercicios de core; domain/core.js la combina con los ejercicios personalizados guardados. |
| [`src/data/coreRoutines.js`](../../src/data/coreRoutines.js) | Rutinas de core incluidas de serie; domain/coreTraining.js las presenta junto a las rutinas del usuario. |
| [`src/data/fasciaCatalog.js`](../../src/data/fasciaCatalog.js) | Catálogo educativo de prácticas, sesiones y autoevaluación de fascia; lo consume la feature de fascia. |
| [`src/data/hypopressiveData.js`](../../src/data/hypopressiveData.js) | Material de aprendizaje y posturas de hipopresivos; la feature lo muestra y services guarda el progreso. |
| [`src/data/openExerciseMuscles.js`](../../src/data/openExerciseMuscles.js) | Relación entre ejercicios de la biblioteca abierta y músculos; ayuda a filtrar/etiquetar resultados. |
| [`src/data/trainingDefaults.js`](../../src/data/trainingDefaults.js) | Valores de respaldo para grupos, catálogo y rutinas de fuerza; trainingRepository los usa si faltan datos locales. |
| [`src/data/wods.js`](../../src/data/wods.js) | Catálogo inicial de WODs y ejercicios funcionales que domain/wods.js normaliza para la pantalla. |
| [`src/domain/agenda.js`](../../src/domain/agenda.js) | Reglas y transformaciones de negocio de agenda; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/anatomy.js`](../../src/domain/anatomy.js) | Reglas y transformaciones de negocio de anatomy; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/apnea.js`](../../src/domain/apnea.js) | Construye y valida las tablas y sesiones de apnea. |
| [`src/domain/bjj.js`](../../src/domain/bjj.js) | Reglas y transformaciones de negocio de bjj; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/breathing.js`](../../src/domain/breathing.js) | Reglas y transformaciones de negocio de breathing; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/core.js`](../../src/domain/core.js) | Reglas y transformaciones de negocio de core; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/coreTraining.js`](../../src/domain/coreTraining.js) | Reglas y transformaciones de negocio de coreTraining; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/coreVideos.js`](../../src/domain/coreVideos.js) | Reglas y transformaciones de negocio de coreVideos; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/dashboard.js`](../../src/domain/dashboard.js) | Reglas y transformaciones de negocio de dashboard; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/date.js`](../../src/domain/date.js) | Reglas y transformaciones de negocio de date; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/diary.js`](../../src/domain/diary.js) | Reglas y transformaciones de negocio de diary; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/fascia.js`](../../src/domain/fascia.js) | Selecciona rutinas orientativas según momento, sensaciones y señales de alarma. |
| [`src/domain/homeDay.js`](../../src/domain/homeDay.js) | Calcula el resumen diario de la portada. |
| [`src/domain/intimate.js`](../../src/domain/intimate.js) | Reglas y transformaciones de negocio de intimate; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/hypopressive.js`](../../src/domain/hypopressive.js) | Normaliza datos heredados, posturas, enlaces y resultados del test; la feature lo usa antes de guardar con los servicios. |
| [`src/domain/report.js`](../../src/domain/report.js) | Reglas y transformaciones de negocio de report; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/shifts.js`](../../src/domain/shifts.js) | Reglas y transformaciones de negocio de shifts; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/study.js`](../../src/domain/study.js) | Reglas y transformaciones de negocio de study; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/text.js`](../../src/domain/text.js) | Reglas y transformaciones de negocio de text; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/wods.js`](../../src/domain/wods.js) | Reglas y transformaciones de negocio de wods; lo usan la feature correspondiente y/o su repositorio. |
| [`src/domain/workout.js`](../../src/domain/workout.js) | Reglas y transformaciones de negocio de workout; lo usan la feature correspondiente y/o su repositorio. |
| [`src/features/agenda/agendaFeature.js`](../../src/features/agenda/agendaFeature.js) | Interfaz y eventos del modulo agendaFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/anatomy/anatomyFeature.js`](../../src/features/anatomy/anatomyFeature.js) | Interfaz y eventos del modulo anatomyFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/apneaFeature.js`](../../src/features/apneaFeature.js) | Interfaz y temporizador de apnea. |
| [`src/features/bjj/bjjFeature.js`](../../src/features/bjj/bjjFeature.js) | Interfaz de BJJ; genera el catálogo al abrir la pantalla y actualiza sus datos al volver a ella. |
| [`src/features/breathing/breathingFeature.js`](../../src/features/breathing/breathingFeature.js) | Interfaz y eventos del modulo breathingFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/catalog/catalogFeature.js`](../../src/features/catalog/catalogFeature.js) | Interfaz y eventos del modulo catalogFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/calisteniaFeature.js`](../../src/features/calisteniaFeature.js) | Interfaz de parques, progresiones y seguimiento de calistenia. |
| [`src/features/calistenia/calisteniaData.js`](../../src/features/calistenia/calisteniaData.js) | Datos de rutinas y progresiones de calistenia. |
| [`src/features/core/coreFeature.js`](../../src/features/core/coreFeature.js) | Interfaz y eventos del modulo coreFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/core/coreTrainingFeature.js`](../../src/features/core/coreTrainingFeature.js) | Interfaz y eventos del modulo coreTrainingFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/dashboard/homeNavigationFeature.js`](../../src/features/dashboard/homeNavigationFeature.js) | Crea el directorio completo de módulos de Inicio, presentado de forma plegable; usa navegación y selección de paneles inyectadas. |
| [`src/features/dashboard/taskNavigationFeature.js`](../../src/features/dashboard/taskNavigationFeature.js) | Preselecciona paneles internos de Mente y Agenda desde los hubs de tareas; el shell conserva la responsabilidad de cambiar de pantalla. |
| [`src/features/dashboard/renderDashboard.js`](../../src/features/dashboard/renderDashboard.js) | Renderiza las estadísticas que calcula domain/dashboard.js. |
| [`src/features/dashboard/renderHomeDay.js`](../../src/features/dashboard/renderHomeDay.js) | Presenta el resumen diario en la portada. |
| [`src/features/diary/diaryFeature.js`](../../src/features/diary/diaryFeature.js) | Interfaz y eventos del modulo diaryFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/fasciaFeature.js`](../../src/features/fasciaFeature.js) | Interfaz y eventos del modulo fasciaFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/featureRegistry.js`](../../src/features/featureRegistry.js) | Composition root: importa cada feature y repositorio, inyecta dependencias y centraliza el renderizado. |
| [`src/features/hypopressiveFeature.js`](../../src/features/hypopressiveFeature.js) | Presenta academia interactiva, pautas/test, posturas, práctica temporizada, plan de ocho semanas y videoteca; delega persistencia al repositorio inyectado. |
| [`src/features/intimate/intimateFeature.js`](../../src/features/intimate/intimateFeature.js) | Interfaz y eventos del modulo intimateFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/mindNavigationFeature.js`](../../src/features/mindNavigationFeature.js) | Interfaz y eventos del modulo mindNavigationFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/pillsFeature.js`](../../src/features/pillsFeature.js) | Gestiona la interfaz y el registro de la Píldora. |
| [`src/features/report/reportFeature.js`](../../src/features/report/reportFeature.js) | Interfaz y eventos del modulo reportFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/routines/routinesFeature.js`](../../src/features/routines/routinesFeature.js) | Interfaz y eventos del modulo routinesFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/shifts/shiftsFeature.js`](../../src/features/shifts/shiftsFeature.js) | Interfaz y eventos del modulo shiftsFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/study/studyFeature.js`](../../src/features/study/studyFeature.js) | Interfaz y eventos del modulo studyFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/themeFeature.js`](../../src/features/themeFeature.js) | Interfaz y eventos del modulo themeFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/wodsFeature.js`](../../src/features/wodsFeature.js) | Interfaz y eventos del modulo wodsFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/features/workout/workoutFeature.js`](../../src/features/workout/workoutFeature.js) | Interfaz y eventos del modulo workoutFeature; se conecta con reglas de domain/ y persistencia de services/ mediante featureRegistry.js. |
| [`src/main.js`](../../src/main.js) | Arranca la app: lee la base local, crea el registro de funcionalidades, conecta tema/navegacion y vuelve a renderizar cuando cambia el almacenamiento. |
| [`src/services/agendaRepository.js`](../../src/services/agendaRepository.js) | Crea, actualiza y elimina recordatorios en la base local; agendaFeature.js lo recibe por inyección. |
| [`src/services/anatomyRepository.js`](../../src/services/anatomyRepository.js) | Guarda y borra tarjetas anatómicas y sus fotos; anatomyFeature.js lo usa para persistir cambios. |
| [`src/services/apneaRepository.js`](../../src/services/apneaRepository.js) | Guarda sesiones y marca personal de apnea. |
| [`src/services/bjjRepository.js`](../../src/services/bjjRepository.js) | Persiste progreso, técnicas, clases y prácticas de BJJ; bjjFeature.js conecta estas acciones con la interfaz. |
| [`src/services/breathingRepository.js`](../../src/services/breathingRepository.js) | Guarda sesiones respiratorias y las añade al historial general; breathingFeature.js solicita el guardado. |
| [`src/services/calisteniaRepository.js`](../../src/services/calisteniaRepository.js) | Guarda parques, desafío y adaptación de calistenia. |
| [`src/services/coreRepository.js`](../../src/services/coreRepository.js) | Persiste pruebas, ejercicios, vídeos, fotos, rutinas y sesiones de core sobre la base local. |
| [`src/services/diaryRepository.js`](../../src/services/diaryRepository.js) | Añade y consulta entradas del Diario; diaryFeature.js se lo proporciona al formulario. |
| [`src/services/dictation.js`](../../src/services/dictation.js) | Servicio de dictado de voz reutilizable por formularios como Diario e Intimo. |
| [`src/services/fasciaRepository.js`](../../src/services/fasciaRepository.js) | Guarda prácticas, entradas y favoritos del diario de fascia. |
| [`src/services/sharedRealtimeSync.js`](../../src/services/sharedRealtimeSync.js) | Lee, escribe y escucha la copia compartida V2 en Firebase Realtime Database. |
| [`src/services/appMediaAndSync.js`](../../src/services/appMediaAndSync.js) | Compresión y gestión compartida de fotos; persiste en la base local y se replica mediante la única conexión RTDB del arranque. |
| [`src/services/hypopressiveRepository.js`](../../src/services/hypopressiveRepository.js) | Guarda semanas, posturas/fotos propias, enlaces, evaluaciones y sesiones en hipoData o en el historial común. |
| [`src/services/intervalTicker.js`](../../src/services/intervalTicker.js) | Gestiona ticks de temporizadores y limpieza para modulos con intervalos. |
| [`src/services/intimateRepository.js`](../../src/services/intimateRepository.js) | Persiste ciclo, notas y registros privados; intimateFeature.js utiliza sus operaciones. |
| [`src/services/localDatabase.js`](../../src/services/localDatabase.js) | Abstrae lectura/escritura y avisos de cambio del almacenamiento local; es la base de los repositorios. |
| [`src/services/localBackup.js`](../../src/services/localBackup.js) | Exporta los almacenes locales conocidos. |
| [`src/services/openExerciseLibrary.js`](../../src/services/openExerciseLibrary.js) | Busca y descarga imágenes de la biblioteca abierta para el catálogo de ejercicios. |
| [`src/services/reportRepository.js`](../../src/services/reportRepository.js) | Guarda registros de peso y entrega datos locales al módulo de informes. |
| [`src/services/sessionRepository.js`](../../src/services/sessionRepository.js) | Ayudantes de persistencia compartidos para el historial de sesiones. |
| [`src/services/shiftRepository.js`](../../src/services/shiftRepository.js) | Guarda ciclos, cambios puntuales y anotaciones del calendario de turnos. |
| [`src/services/speech.js`](../../src/services/speech.js) | Servicio de síntesis de voz del navegador para instrucciones habladas. |
| [`src/services/studyRepository.js`](../../src/services/studyRepository.js) | Guarda bloques de estudio y los incorpora al historial de actividad. |
| [`src/services/syncCoordinator.js`](../../src/services/syncCoordinator.js) | Decide la acción inicial de sincronización entre datos locales y remotos. |
| [`src/services/trainingRepository.js`](../../src/services/trainingRepository.js) | Lee y guarda grupos, ejercicios, rutinas y pesos, conservando el resto de la base. |
| [`src/services/wodsRepository.js`](../../src/services/wodsRepository.js) | Gestiona WODs personalizados, intentos y fotos asociadas. |
| [`src/services/workoutRepository.js`](../../src/services/workoutRepository.js) | Guarda entrenamientos completados y métricas de rutina en la base e historial. |
| [`src/ui/actionRunner.js`](../../src/ui/actionRunner.js) | Ejecuta acciones de interfaz y canaliza errores a la capa que los presenta. |
| [`src/ui/breathingGuide.js`](../../src/ui/breathingGuide.js) | Dibuja la guía visual compartida de respiración. |
| [`src/ui/confirmAction.js`](../../src/ui/confirmAction.js) | Solicita confirmación antes de acciones de la interfaz. |
| [`src/ui/dom.js`](../../src/ui/dom.js) | Ayudantes compartidos para crear nodos y botones DOM desde las features. |
| [`src/ui/navigation.js`](../../src/ui/navigation.js) | Conecta los controles de navegacion con las pantallas del HTML. |
| [`src/ui/toast.js`](../../src/ui/toast.js) | Muestra avisos breves en la aplicación. |

## Pruebas automatizadas (26 archivos)

| Archivo | Qué comprueba |
| --- | --- |
| [`tests/agenda.test.js`](../../tests/agenda.test.js) | Pruebas del modulo `agenda`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/anatomy.test.js`](../../tests/anatomy.test.js) | Pruebas del modulo `anatomy`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/apnea.test.js`](../../tests/apnea.test.js) | Reglas y persistencia de apnea. |
| [`tests/bjjRepository.test.js`](../../tests/bjjRepository.test.js) | Pruebas del modulo `bjjRepository`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/bodyworkRepository.test.js`](../../tests/bodyworkRepository.test.js) | Pruebas del modulo `bodyworkRepository`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/breathing.test.js`](../../tests/breathing.test.js) | Pruebas del modulo `breathing`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/calistenia.test.js`](../../tests/calistenia.test.js) | Progresión y persistencia de calistenia. |
| [`tests/confirmAction.test.js`](../../tests/confirmAction.test.js) | Confirmación de acciones. |
| [`tests/core.test.js`](../../tests/core.test.js) | Pruebas del modulo `core`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/coreRepository.test.js`](../../tests/coreRepository.test.js) | Pruebas del modulo `coreRepository`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/coreTraining.test.js`](../../tests/coreTraining.test.js) | Pruebas del modulo `coreTraining`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/dashboard.test.js`](../../tests/dashboard.test.js) | Pruebas del modulo `dashboard`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/diaryRepository.test.js`](../../tests/diaryRepository.test.js) | Pruebas del modulo `diaryRepository`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/fascia.test.js`](../../tests/fascia.test.js) | Recomendaciones de fascia y señales de alarma. |
| [`tests/homeDay.test.js`](../../tests/homeDay.test.js) | Cálculos del resumen diario. |
| [`tests/intimate.test.js`](../../tests/intimate.test.js) | Pruebas del modulo `intimate`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/localBackup.test.js`](../../tests/localBackup.test.js) | Exportación de datos locales. |
| [`tests/openExerciseLibrary.test.js`](../../tests/openExerciseLibrary.test.js) | Pruebas del modulo `openExerciseLibrary`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/pills.test.js`](../../tests/pills.test.js) | Registro de Píldoras. |
| [`tests/report.test.js`](../../tests/report.test.js) | Pruebas del modulo `report`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/shifts.test.js`](../../tests/shifts.test.js) | Pruebas del modulo `shifts`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/study.test.js`](../../tests/study.test.js) | Pruebas del modulo `study`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/syncCoordinator.test.js`](../../tests/syncCoordinator.test.js) | Decisiones de sincronización inicial. |
| [`tests/trainingRepository.test.js`](../../tests/trainingRepository.test.js) | Pruebas del modulo `trainingRepository`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/wodsRepository.test.js`](../../tests/wodsRepository.test.js) | Pruebas del modulo `wodsRepository`; cubren sus reglas de dominio y/o operaciones del repositorio. |
| [`tests/workout.test.js`](../../tests/workout.test.js) | Pruebas del modulo `workout`; cubren sus reglas de dominio y/o operaciones del repositorio. |

## Archivos de arranque y configuración

| Archivo | Función |
| --- | --- |
| [`index.html`](../../index.html) | Estructura de las pantallas y contenedores de la interfaz; carga el manifiesto, CSS y `src/main.js`. |
| [`estilos.css`](../../estilos.css) | Estilos base y componentes generales que consume el HTML. |
| [`styles.css`](../../styles.css) | Estilos adicionales de pantallas/componentes; también está enlazado desde `index.html`. |
| [`manifest.json`](../../manifest.json) | Metadatos de instalación como aplicación web progresiva (nombre, inicio y colores). |
| [`package.json`](../../package.json) | Configura módulos ES y el comando `npm test` con el runner integrado de Node. |

## Relaciones principales

La portada resume actividad semanal y tareas desde la base local. Solo muestra un turno cuando existe una configuración explícita. Los entrenamientos nuevos guardan su identificador de rutina y las series realizadas para poder mostrar referencias y comparar sesiones de la misma rutina; los registros antiguos sin esos datos no se comparan. Las marcas WOD nuevas guardan duración objetivo y descanso para limitar las comparaciones a ajustes equivalentes.

```text
index.html → src/main.js → featureRegistry.js → features/
                                  ├→ domain/ (reglas de negocio)
                                  ├→ services/ (persistencia e integraciones)
                                  └→ ui/ (ayudantes comunes)
data/ → domain/ → features/; services/ lee/escribe la base local
```

La interfaz depende de `featureRegistry.js` para recibir funciones de guardado y lectura, en vez de acoplarse directamente a cada repositorio. Los módulos de `domain/` idealmente no manipulan el DOM ni acceden al almacenamiento.

## Prácticas y segundo plano

- Respiración ofrece técnicas de calma, foco y energía y anuncia los cambios de fase. El método **Wim Hof** existía en la aplicación anterior (`mente_extra.js` y `datos.js`), pero **no está implementado en esta V2**; no debe confundirse con las tablas de Apnea. Su recuperación queda pendiente de diseño y revisión de seguridad.
- Apnea ofrece explicación de CO₂ y O₂, ritmo y duración de preparación configurables y una marca personal guardada en la base. La guía visual acompaña la preparación, el descanso y la retención; la voz puede silenciarse. En el descanso el ritmo es orientativo y nunca debe forzarse. La práctica se pausa al ocultar la página o salir de la sección y no debe continuarse conteniendo el aire durante la pausa.
- La Píldora permite registrar repeticiones o completar un temporizador por segundos antes del registro.
- En Fascia, el recomendador admite varias señales: antes de entrenar añade movilidad suave para cada zona; después de entrenar o por la noche ofrece una rutina independiente para cada sensación seleccionada. El tiempo de cada ejercicio se puede editar, y los unilaterales se repiten por ambos lados. El mapa de nueve regiones es orientativo y no diagnóstico.
- Hipopresivos muestra la guía visual y el tiempo de cada fase y pausa la práctica al ocultar la página o salir de la sección, por seguridad. La pausa sin aire es opcional; se debe detener la práctica si aparece malestar.
- Los navegadores pueden suspender las pestañas en segundo plano: no se garantiza que la voz ni los avisos suenen mientras se usa otra aplicación. Los temporizadores basados en la hora recuperan su posición al volver, siempre que la página siga abierta.

## Mejoras que quiero estudiar (editable)

Marca o reescribe estas ideas según tu prioridad:

- [ ] **Respiración:** decidir si recuperar el método Wim Hof de la aplicación anterior y revisar sus precauciones antes de incorporarlo.
- [ ] **Unificar estilos:** decidir si `estilos.css` y `styles.css` deben seguir separados; ambos se cargan hoy.
- [ ] **Clarificar sincronización:** revisar el acceso, los conflictos y el estado local/nube de la integración actual con Realtime Database.
- [ ] **Copias de seguridad:** comprobar que exportación/restauración incluya todas las claves y datos que se desean conservar.
- [ ] **Cobertura:** ampliar pruebas de interfaz y de errores de persistencia, manteniendo casos para compatibilidad con datos antiguos.
- [ ] **Accesibilidad:** revisar foco, etiquetas, teclado y anuncios de estado en todos los módulos.
- [ ] **Documentar contratos de datos:** añadir ejemplos de estructura para cada sección almacenada y cómo se migra sin perder campos desconocidos.
- [ ] **Prioridad personal:** escribe aquí qué mejora quieres hacer primero y por qué.

## Cosas fuera de este árbol

En la carpeta hermana `Almacen/` se conservan `app-v2/`, `ArchivosAntiguos/`, `biblioteca/` y la documentación histórica `docs/`. Son referencias, no versiones para editar o publicar. `MiAppGym-V2/` es otra copia histórica con Git que aún no se ha podido trasladar porque otro proceso la está utilizando.

La versión local canónica contiene cambios de sincronización compartida que **no están publicados**. La protección de conflictos reduce el riesgo de sobrescritura silenciosa, pero no sustituye la verificación de reglas y permisos de Firebase. La versión publicada conserva la integración anterior con Google. No se debe tratar la base compartida como privada.

Mover archivos no mueve los datos guardados en el navegador: el almacenamiento depende del origen (protocolo, dominio y puerto). La exportación histórica de la base principal no incluye necesariamente los almacenes independientes de rutinas, historial y biblioteca; no se debe considerar completa ni eliminar la versión antigua antes de verificar la recuperación de todos los datos elegidos.

La copia local en Ajustes descarga los valores originales de la base principal y los cuatro almacenes antiguos conocidos que existan en ese navegador y origen. Desde la misma sección se puede restaurar un archivo JSON validado: se muestra el origen y la fecha, se enumeran los almacenes a reemplazar/eliminar, se ofrece descargar una copia del estado actual y se intenta revertir las escrituras locales si falla la aplicación. La restauración es local: no modifica la nube y desactiva la reconexión automática para que los datos restaurados no se sobrescriban al recargar.
