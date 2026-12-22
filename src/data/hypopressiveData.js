/**
 * Catalogo de datos predeterminados de hypopressiveData; lo importan los dominios o funcionalidades relacionados y no guarda datos del usuario.
 */
// ============================================================================
// HIPO_DATOS.JS - Base de conocimiento de Hipopresivos (De 0 a Profesor)
// Basado en "Ejercicios Hipopresivos. Mucho más que abdominales" (T. Rial & P. Pinsach)
// ampliado con posturas clásicas de Low Pressure Fitness.
// ============================================================================

export const HIPO_CILINDRO = {
  diafragma: {
    titulo: '🪂 Techo: El Diafragma Torácico',
    estadoMalo: 'Tenso y bajo (como una tabla rígida por estrés, malas posturas o deporte sin estirarlo). Empuja tus órganos hacia abajo y bloquea el tránsito intestinal.',
    estadoBueno: 'Elástico y elevado (como un paracaídas libre). Al abrir costillas sin aire, sus pilares tiran suavemente hacia arriba y descomprimen tus vértebras lumbares.',
    clave: 'Un diafragma tenso hace que respires solo con el pecho y empuja la barriga hacia fuera.'
  },
  faja: {
    titulo: '🛡️ Paredes: La Faja Abdominal',
    estadoMalo: '«Colgajo abdominal»: al toser, reír o hacer un crunch, la barriga sale hacia fuera en lugar de sujetar. Deja desprotegida la columna lumbar.',
    estadoBueno: '«Faja inteligente»: transverso, oblicuos y recto actúan como una orquesta. Ante un esfuerzo o tos, se ciñe sola hacia dentro protegiendo espalda y órganos.',
    clave: 'En hipopresivos NUNCA metes la barriga a la fuerza: entra sola por el vacío al abrir costillas.'
  },
  suelo: {
    titulo: '⚓ Base: El Suelo Pélvico',
    estadoMalo: '«Pantano»: el músculo elevador del ano cede hacia abajo ante impactos, tos o abdominales clásicos. Causa pesadez, pérdidas de orina o prolapsos.',
    estadoBueno: '«Suelo firme y elástico»: actúa como muelle amortiguador que asciende de forma refleja ante los esfuerzos y mejora la vascularización y la función sexual.',
    clave: 'No necesita fuerza bruta voluntaria, sino tono de base y respuesta refleja automática.'
  }
};

export const HIPO_TEORIA = [
  {
    id: 't-que-es',
    icono: '🌊',
    titulo: '¿Qué significa «hipopresivo» y cómo funciona?',
    resumen: 'Hipo (baja) + Presivo (presión): el efecto desatascador en tu abdomen.',
    contenido:
      'Casi todos los ejercicios convencionales (levantar pesas, correr, saltar o hacer abdominales clásicos) son HIPERPRESIVOS: aumentan la presión dentro de tu abdomen.\n\n' +
      'Los hipopresivos (Low Pressure Fitness) hacen exactamente lo contrario: combinan una postura de estiramiento muy precisa con una apertura de costillas sin aire (apnea espiratoria). Esto crea una presión negativa —igual que un desatascador de lavabo— que succiona suavemente las vísceras hacia arriba y le da a tu faja abdominal y suelo pélvico la orden refleja de ir «hacia dentro y hacia arriba».'
  },
  {
    id: 't-beneficios',
    icono: '✨',
    titulo: '¿Por qué son tan buenos? (Beneficios reales)',
    resumen: 'Estética, columna sana, suelo pélvico, deporte y bienestar.',
    contenido:
      '• Reducción de cintura: al devolver tono de reposo a la faja, la cintura se reduce de forma visible (de 2 a 10 cm en 2-3 meses) sin depender solo de perder peso.\n' +
      '• Adiós dolores de espalda: la postura y el estiramiento de los pilares del diafragma separan los espacios entre vértebras (descompresión lumbar y cervical).\n' +
      '• Prevención de hernias y suelo pélvico: protegen frente a hernias abdominales, inguinales, discales y vaginales; frenan pérdidas de orina y ayudan a cerrar la diástasis tras el embarazo.\n' +
      '• Rendimiento deportivo: relajan el diafragma (muy tenso en corredores, ciclistas o luchadores), amplían la capacidad torácica y mejoran la tolerancia al CO₂.\n' +
      '• Digestión y circulación: alivian el estreñimiento al movilizar vísceras y mejoran el retorno venoso (menos pesadez de piernas).\n' +
      '• Sexualidad: aumentan la irrigación sanguínea y la sensibilidad/control del suelo pélvico tanto en mujeres como en hombres.'
  },
  {
    id: 't-abdominales',
    icono: '⚠️',
    titulo: 'Mitos: ¿Por qué NO son abdominales clásicos?',
    resumen: 'Qué ocurre cuando haces crunches y por qué pueden sacar más barriga.',
    contenido:
      '• Mito 1 («Queman grasa de la barriga»): Falso. La grasa no se quema de forma localizada; se pierde con alimentación y gasto energético global.\n' +
      '• Mito 2 («Dejan el vientre plano»): Si tu faja tiene poco tono, al subir el tronco el diafragma aprieta el "globo" desde arriba y tu ombligo sale hacia fuera. Entrenas a la barriga a abombarse.\n' +
      '• Mito 3 («Protegen la espalda»): Flexionar repetidamente la columna bajo presión comprime los discos intervertebrales.\n' +
      '• Diferencia clave: Los abdominales clásicos entrenan fuerza fásica (levantarte rápido del suelo, útil en deportes puntuales). Los hipopresivos entrenan tono postural y reflejo (sostener todo el día).'
  },
  {
    id: 't-origen',
    icono: '🏛️',
    titulo: 'Origen: Yoga (Uddiyana Bandha) + Posturología',
    resumen: 'De la India milenaria y el culturismo al método moderno.',
    contenido:
      'La apertura costal sin aire la practican los yoguis desde hace miles de años con el nombre de Uddiyana Bandha («elevar»), y en los años 70-80 los culturistas la popularizaron como «vacío abdominal» (abdominal vacuum).\n\n' +
      'La gran aportación moderna (iniciada en rehabilitación posparto por Marcel Caufriez y divulgada en el fitness por Tamara Rial y Piti Pinsach) fue unir ese gesto respiratorio a unas pautas posturales estrictas de reeducación global.'
  },
  {
    id: 't-seguridad',
    icono: '🩺',
    titulo: 'Seguridad, precauciones y mejores momentos',
    resumen: 'Reglas de oro antes de empezar cualquier sesión.',
    contenido:
      '• Hipertensión arterial: las apneas pueden alterar la tensión. Consulta a tu médico y prioriza el trabajo postural con apneas muy suaves o sin apnea.\n' +
      '• Embarazo: contraindicada la apnea espiratoria sistemática. Solo pautas posturales suaves bajo supervisión.\n' +
      '• Hernias activas (abdominal, inguinal o discal): consulta antes con médico o fisioterapeuta para graduar la succión.\n' +
      '• Antes de entrenar: ve al baño (vejiga vacía), evita hacerlos con el estómago lleno (espera ~2 h tras comer), hidrátate bien y evita hacerlos justo antes de acostarte porque activan el sistema nervioso.'
  }
];

export const HIPO_GLOSARIO = [
  { termino: 'Estiramiento axial (Autoelongación)', def: 'Crecer hacia el techo desde la coronilla para descomprimir la columna vertebral.' },
  { termino: 'Elongación cervical (Doble mentón)', def: 'Recoger suavemente la barbilla hacia atrás y arriba, alargando la nuca.' },
  { termino: 'Descoaptación escapular', def: 'Separar las escápulas empujando codos hacia fuera y manos con tensión suave, sin encoger hombros.' },
  { termino: 'Inclinación axial', def: 'Adelantar todo el cuerpo en bloque (como una tabla) desplazando el peso a la punta de los pies sin despegar talones.' },
  { termino: 'Apnea espiratoria', def: 'Pausa sin respirar tras haber vaciado por completo el aire de los pulmones.' },
  { termino: 'Apertura costal (Falsa inspiración)', def: 'Gesto de abrir las costillas y elevar el esternón estando en apnea, sin dejar entrar aire.' },
  { termino: 'Ángulo de Charpy', def: 'Ángulo que forman tus costillas justo debajo del esternón; los hipopresivos ayudan a flexibilizarlo y abrirlo.' },
  { termino: 'Tono vs. Fuerza', def: 'Fuerza es apretar voluntariamente un segundo; tono es la firmeza automática que sostiene tus órganos 24 horas.' },
  { termino: 'Diástasis de rectos', def: 'Separación excesiva (>2,5 cm) entre los lados derecho e izquierdo del recto abdominal por distensión de la línea alba.' }
];

export const HIPO_QUIZ = [
  {
    pregunta: '1. ¿Qué debe hacer tu barriga durante la apertura costal en un hipopresivo bien hecho?',
    opciones: [
      'Meterla voluntariamente haciendo fuerza máxima con los abdominales',
      'Entrar sola de forma refleja al abrir las costillas sin aire',
      'Empujar hacia fuera para notar tensión'
    ],
    correcta: 1,
    explicacion: 'Exacto: nunca se aprieta el abdomen a la fuerza. La relajación abdominal tras exhalar permite abrir costillas y crear el vacío.'
  },
  {
    pregunta: '2. En el test de la tos (mano bajo el ombligo), ¿qué indica una «faja competente»?',
    opciones: [
      'Que la barriga empuja tu mano hacia fuera',
      'Que la barriga no se abomba o se recoge hacia dentro automáticamente',
      'Que te duele la zona lumbar'
    ],
    correcta: 1,
    explicacion: 'Correcto: una faja sana se ciñe sola para proteger la columna y dirigir las fuerzas lejos del suelo pélvico.'
  },
  {
    pregunta: '3. ¿Cuál es el ritmo respiratorio base recomendado en el libro antes de la apnea?',
    opciones: [
      'Inspirar 2 segundos y exhalar 4 segundos (3 ciclos) + apnea abriendo costillas',
      'Inspirar 10 segundos y aguantar con los pulmones llenos 1 minuto',
      'Respirar muy rápido 30 veces seguidas'
    ],
    correcta: 0,
    explicacion: '¡Bien! La exhalación dura el doble que la inspiración (2s / 4s o 3s / 6s), y la apnea se hace en vacío sin perder la postura.'
  },
  {
    pregunta: '4. ¿Es mejor aguantar 45 segundos de apnea perdiendo la postura o 6-10 segundos impecables?',
    opciones: [
      '45 segundos siempre, como en buceo',
      '6 a 10 segundos cómodos manteniendo postura y cadencia durante toda la sesión',
      'No importa la postura mientras no respires'
    ],
    correcta: 1,
    explicacion: 'Nivel profesor: los hipopresivos no son una competición de buceo. Si pierdes postura o ritmo, pierdes el estímulo correcto.'
  },
  {
    pregunta: '5. Si tras exhalar NO consigues abrir las costillas porque se te cuela aire, ¿qué truco usas?',
    opciones: [
      'Apretar más fuerte la barriga',
      'Taparte la nariz en pinza con boca cerrada tras exhalar e intentar abrir costillas',
      'Hacer 50 crunches antes'
    ],
    correcta: 1,
    explicacion: 'Perfecto: cerrar boca y tapar la nariz impide que entre aire y te enseña a sentir el gesto real de falsa inspiración.'
  }
];

export const HIPO_PAUTAS = {
  posturales: [
    {
      id: 'p1',
      nombre: '1. Estiramiento axial (Autoelongación)',
      metafora: 'Imagina que quieres empujar un techo bajito con la coronilla.',
      como: 'Crece desde la base de la columna sin encoger hombros. Siente cómo se alarga tu cintura y sube ligeramente tu ombligo.',
      truco: 'Pon una mano encima de tu cabeza, presiona suavemente hacia abajo y vence esa fuerza creciendo hacia arriba.'
    },
    {
      id: 'p2',
      nombre: '2. Elongación cervical (Doble mentón)',
      metafora: 'Como si te tiraran de una coleta alta hacia arriba y atrás.',
      como: 'Recoge ligeramente el mentón hacia atrás manteniendo la mirada al horizonte (sin bajar la vista al suelo).',
      truco: 'Sujeta la base de la nuca con una mano y empuja suavemente con la cabeza hacia atrás y arriba.'
    },
    {
      id: 'p3',
      nombre: '3. Activación escapular (Descoaptación)',
      metafora: 'Querer separar los brazos de los hombros y empujar dos paredes laterales con los codos.',
      como: 'Hombros bajos (lejos de las orejas), pecho abierto y tensión suave en manos y codos. Notarás que tus costillas ya quieren abrirse solas.',
      truco: 'Evita poner tensión excesiva: busca una activación cómoda que puedas sostener 15-20 minutos.'
    },
    {
      id: 'p4',
      nombre: '4. Inclinación axial (Adelantar el eje)',
      metafora: 'Los zapatos mágicos de Michael Jackson: te inclinas en bloque como una tabla.',
      como: 'Rodillas ligeramente desbloqueadas (tapan las puntas de los pies). Adelanta todo el cuerpo hasta notar el peso en la parte delantera del pie sin levantar talones ni doblar la cintura.',
      truco: 'Ponte frente a una pared, apoya solo la frente en ella y palpa tu barriga: notarás cómo tu faja se activa sola.'
    }
  ],
  trucosCostillas: [
    {
      titulo: '1. Si entra aire sin querer al abrir costillas',
      texto: 'Tras exhalar, cierra la boca y tápate la nariz con la mano en pinza (o pinza de natación las primeras 4-5 sesiones). Espera 1 segundo y haz el gesto de inspirar sin aire.'
    },
    {
      titulo: '2. Si no entiendes cómo mover costillas y esternón',
      texto: 'Haz los "2 pases mágicos" frente al espejo en apnea: desliza una mano del pubis al esternón diciendo «vente para acá, esternón» y separa índice y pulgar bajo el esternón diciendo «ábrete Sésamo».'
    },
    {
      titulo: '3. Si tu barriga queda dura tras exhalar y te frena',
      texto: 'Al vaciar el aire el abdomen se tensa al final. Espera 1 segundo completo para soltar esa tensión abdominal ANTES de abrir costillas.'
    },
    {
      titulo: '4. Si notas molestia o bloqueo bajo las costillas (Diafragma rígido)',
      texto: 'Haz el automasaje de 3 minutos tumbado boca arriba con rodillas flexionadas y un poco de crema: (a) al exhalar mete suavemente las yemas bajo las costillas empezando por el lado izquierdo (el derecho tiene el hígado, ve más suave); (b) tira suavemente hacia fuera abriendo el arco; (c) desliza dibujando el arco costal al soltar el aire.'
    }
  ]
};

export const HIPO_EJERCICIOS = [
  // --- LAS 7 DIOSAS DE INICIACIÓN (DEL LIBRO) ---
  {
    id: 'hipo-venus',
    orden: 1,
    nivel: 'Iniciación',
    nombre: 'Venus',
    mitologia: 'Diosa de la belleza y el eros · Postura base de pie',
    img1: './assets/hipo/venus-1.jpg',
    img2: './assets/hipo/venus-2.jpg',
    postura: 'De pie, pies paralelos al ancho de caderas (cabe una mano entre tus pies). Rodillas ligeramente flexionadas, pelvis neutra. Brazos estirados a los lados en rotación interna (palmas mirando atrás), algo separados del cuerpo empujando hacia el suelo y ligeramente atrás. Cuerpo inclinado en bloque hacia delante.',
    sensacion: 'Tensión activa en la espalda alta/brazos, sensación de crecer y hundimiento suave bajo las costillas en apnea.',
    errores: 'Bloquear las rodillas del todo, sacar glúteos atrás o inclinar solo el tronco en vez de todo el cuerpo.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria con apertura costal (4-10s). Repetir 3 veces.'
  },
  {
    id: 'hipo-atenea',
    orden: 2,
    nivel: 'Iniciación',
    nombre: 'Atenea',
    mitologia: 'Diosa de la sabiduría (Minerva) · De pie brazos medios',
    img1: './assets/hipo/atenea-1.jpg',
    img2: './assets/hipo/atenea-2.jpg',
    postura: 'Misma base de pie que Venus (pies paralelos, rodillas suaves, autoelongación, doble mentón). Coloca las manos frente a tus caderas o pecho con las muñecas flexionadas: los talones de las manos empujan hacia delante y los codos tiran hacia los lados. Eje adelantado en bloque.',
    sensacion: 'Fuerte activación escapular (serratos) que facilita abrir la caja torácica mucho más que en Venus.',
    errores: 'Subir los hombros hacia las orejas o adelantar la cabeza al empujar con las manos.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria (4-10s). Repetir 3 veces.'
  },
  {
    id: 'hipo-artemisa',
    orden: 3,
    nivel: 'Iniciación',
    nombre: 'Artemisa',
    mitologia: 'Diosa de la caza (Diana) · Flexión de tronco de pie',
    img1: './assets/hipo/artemisa-1.jpg',
    img2: './assets/hipo/artemisa-2.jpg',
    postura: 'Desde Atenea, flexiona un poco más las rodillas, inclina la columna larga hacia delante y apoya el talón de tus manos justo por encima de las rodillas (dedos mirándose entre sí). Codos a 90° empujando hacia fuera. Mentón bien recogido hacia el cuello estirando las cervicales.',
    sensacion: 'Es una de las posturas donde con mayor claridad notarás la succión de los órganos internos y el ascenso del suelo pélvico.',
    errores: 'Redondear la espalda dorsal (hacer chepa) o mirar al frente tensando las cervicales.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria (4-10s). Repetir 3 veces.'
  },
  {
    id: 'hipo-aura',
    orden: 4,
    nivel: 'Iniciación',
    nombre: 'Aura',
    mitologia: 'Diosa de la brisa · De rodillas',
    img1: './assets/hipo/aura-1.jpg',
    img2: './assets/hipo/aura-2.jpg',
    postura: 'De rodillas sobre colchoneta (pon un cojín fino si molestan) con los dedos de los pies apoyados en el suelo (tobillos en flexión). Crece hacia el techo, brazos y manos delante como en Atenea (talón de mano al frente, codos hacia fuera) e inclina todo el cuerpo en bloque desde las rodillas hacia delante.',
    sensacion: 'Trabajo postural intenso en muslos, espalda y faja abdominal manteniendo la línea recta de rodilla a oreja.',
    errores: 'Sentarse hacia los talones o arquear la zona lumbar al inclinarse.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria (4-10s). Repetir 3 veces.'
  },
  {
    id: 'hipo-maya',
    orden: 5,
    nivel: 'Iniciación',
    nombre: 'Maya',
    mitologia: 'Titánide madre de Hermes · Cuadrupedia baja',
    img1: './assets/hipo/maya-1.jpg',
    img2: './assets/hipo/maya-2.jpg',
    postura: 'De rodillas con los muslos totalmente verticales (cadera encima de rodillas) y dedos de los pies apoyados. Apoya antebrazos y manos en el suelo mirándose entre sí (puntas de los dedos casi tocándose). Apoya la parte alta de la frente en el suelo cerca de las manos. Alarga columna, recoge barbilla y separa codos hacia fuera.',
    sensacion: 'Al tener la gravedad a favor, notarás casi sin esfuerzo cómo el abdomen se hunde solo y la espalda descansa.',
    errores: 'Llevar la cadera demasiado atrás hacia los talones o encoger los hombros.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria (4-10s). Repetir 3 veces.'
  },
  {
    id: 'hipo-hestia',
    orden: 6,
    nivel: 'Iniciación',
    nombre: 'Hestia',
    mitologia: 'Diosa del hogar (Vesta) · Sentado (Sedestación)',
    img1: './assets/hipo/hestia-1.jpg',
    img2: './assets/hipo/hestia-2.jpg',
    postura: 'Sentado/a en el suelo (con piernas cruzadas o rodillas ligeramente dobladas y pies en flexión) con la espalda muy recta creciendo hacia el techo. Si cuesta mantenerla recta, siéntate sobre un cojín/libro o apoya la espalda en una pared. Codos a 90° a la altura de caderas con palmas hacia abajo y dedos mirándose (o talón de manos sobre rodillas).',
    sensacion: 'Gran reto postural para los músculos erectores de la espalda; al principio «protestan», pero libera muchísima tensión dorsal.',
    errores: 'Dejar caer la lumbar hacia atrás redondeando la espalda baja.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria (4-10s). Repetir 3 veces.'
  },
  {
    id: 'hipo-demeter',
    orden: 7,
    nivel: 'Iniciación',
    nombre: 'Deméter',
    mitologia: 'Diosa de la fertilidad (Ceres) · Tumbado boca arriba',
    img1: './assets/hipo/demeter-1.jpg',
    img2: './assets/hipo/demeter-2.jpg',
    postura: 'Tumbado/a boca arriba, rodillas ligeramente flexionadas o extendidas con pies en flexión (en el libro: pierna izquierda cruzada sobre la derecha). Brazos estirados por encima de la cabeza (mano derecha sobre izquierda sin agarrarse). Empuja con talones de pies y talones de manos en direcciones opuestas. Mentón suavemente recogido.',
    sensacion: 'Estiramiento global muy agradable donde es facilísimo percibir la reducción de la cintura y el vacío abdominal.',
    errores: 'Despegar exageradamente la zona lumbar del suelo al subir los brazos o tensar la garganta.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria (4-10s). Repetir 3 veces.'
  },

  // --- POSTURAS ADICIONALES Y AVANZADAS (LIBRO + LOW PRESSURE FITNESS) ---
  {
    id: 'hipo-gaia',
    orden: 8,
    nivel: 'Avanzado',
    nombre: 'Gaia (Cuadrupedia alta)',
    mitologia: 'Diosa de la Madre Tierra · Low Pressure Fitness',
    img1: './assets/hipo/gaia-1.jpg',
    img2: './assets/hipo/gaia-2.jpg',
    postura: 'En cuadrupedia con rodillas bajo las caderas y pies en flexión. Manos apoyadas en el suelo bajo los hombros con los dedos mirándose entre sí y codos semiflexionados empujando hacia fuera. Columna larga, mirada entre las manos y peso ligeramente adelantado hacia las manos.',
    sensacion: 'Estabilidad global de tronco y fuerte apertura costal en descarga visceral.',
    errores: 'Hundir la zona lumbar (hiperlordosis) o bloquear codos hacia atrás.',
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria abriendo costillas. Repetir 3 veces.'
  },
  {
    id: 'hipo-persefone',
    orden: 9,
    nivel: 'Avanzado',
    nombre: 'Perséfone (Zancada / Asimétrica)',
    mitologia: 'Diosa de la primavera · Equilibrio y asimetría LPF',
    img1: './assets/hipo/persefone-1.jpg',
    img2: './assets/hipo/persefone-2.jpg',
    postura: 'Posición asimétrica con una pierna adelantada (rodilla alineada, sin pasar la puntera) y la trasera extendida atrás apoyando el metatarso. Tronco inclinado siguiendo la línea de la pierna trasera, brazos en posición Atenea (bajos, medios o altos) con descoaptación escapular.',
    sensacion: 'Desafía el equilibrio y estira la cadena anterior (psoas) mientras activa la faja.',
    errores: 'Rotar la cadera hacia un lado o perder la línea recta entre pierna trasera y tronco.',
    respiracion: '3 ciclos + apnea por un lado; luego cambia la pierna adelantada.'
  },
  {
    id: 'hipo-freya',
    orden: 10,
    nivel: 'Avanzado',
    nombre: 'Freya en pared',
    mitologia: 'Diosa nórdica · Apoyo activo en pared (del libro)',
    img1: './assets/hipo/freya-1.jpg',
    img2: './assets/hipo/freya-2.jpg',
    postura: 'De pie frente a una pared, pies paralelos con un pie adelantado (sin girar punteras). Línea recta desde el tobillo atrasado hasta la oreja. Apoya los talones de las manos en la pared a la altura de hombros, antebrazos perpendiculares, codos a 90° empujando hacia fuera y dedos mirándose.',
    sensacion: 'El empuje suave contra la pared potencia muchísimo la apertura costal y el trabajo escapular.',
    errores: 'Elevar hombros o dejar que la rodilla delantera sobrepase el pie.',
    respiracion: '3 ciclos + apnea; luego cambia la pierna adelantada sin dejar de empujar suave.'
  },
  {
    id: 'hipo-afrodita',
    orden: 11,
    nivel: 'Avanzado',
    nombre: 'Afrodita (Puente en apnea)',
    mitologia: 'Diosa del amor · Activación pélvica y sexual (del libro)',
    img1: './assets/hipo/afrodita-1.jpg',
    img2: './assets/hipo/afrodita-2.jpg',
    postura: 'Tumbado/a boca arriba con rodillas flexionadas y solo los talones apoyados algo separados. Brazos abiertos en diagonal con muñecas flexionadas empujando una pared imaginaria.',
    sensacion: 'Fuerte activación de la cadena posterior, gran irrigación pélvica y percepción profunda del suelo pélvico.',
    errores: 'Subir la pelvis de golpe antes de abrir las costillas o arquear la lumbar en exceso.',
    respiracion: 'Inspira, exhala, haz apnea abriendo costillas y eleva muy despacio la pelvis. Baja vértebra a vértebra al volver a inspirar.'
  },
  {
    id: 'hipo-demeter-asim',
    orden: 12,
    nivel: 'Avanzado',
    nombre: 'Deméter asimétrico',
    mitologia: 'Cadenas cruzadas en suelo (del libro)',
    img1: './assets/hipo/demeter-asim-1.jpg',
    img2: './assets/hipo/demeter-asim-2.jpg',
    postura: 'Boca arriba con rodillas extendidas, pierna izquierda cruzada sobre la derecha y pies en flexión empujando una pared imaginaria. Brazos juntos arriba con mano derecha sobre izquierda empujando hacia el techo/pared contraria.',
    sensacion: 'Estiramiento fascial cruzado intenso; multiplica la sensación de alivio y cierre de sesión.',
    errores: 'Relajar el empuje de talones al cambiar el cruce de piernas y manos.',
    respiracion: '3 repeticiones por un cruce y 3 repeticiones cambiando pierna y mano.'
  },
  {
    id: 'hipo-aura-pareja',
    orden: 13,
    nivel: 'En pareja',
    nombre: 'Aura en pareja (brazos medios)',
    mitologia: 'Frente a frente con apoyo mutuo (del libro)',
    img1: './assets/hipo/aura-pareja-1.jpg',
    img2: './assets/hipo/aura-pareja-2.jpg',
    postura: 'De rodillas frente a frente con dedos de los pies apoyados. Manos, codos y hombros a la misma altura apoyando entre sí los talones de las manos (no los dedos). Ambos inclináis el eje hacia delante con postura de fotografía.',
    sensacion: 'El apoyo mutuo permite una mayor inclinación y hace más fácil abrir las costillas.',
    errores: 'Empujar demasiado fuerte desequilibrando a la pareja o subir los hombros.',
    respiracion: 'Sincronizad el mismo ritmo (2s in / 4s out) y la misma apnea.'
  },
  {
    id: 'hipo-aura-asim-pareja',
    orden: 14,
    nivel: 'En pareja',
    nombre: 'Aura asimétrico en pareja',
    mitologia: 'Una rodilla arriba frente a frente (del libro)',
    img1: './assets/hipo/aura-asim-pareja-1.jpg',
    img2: './assets/hipo/aura-asim-pareja-2.jpg',
    postura: 'Desde Aura en pareja, al exhalar levantáis la rodilla izquierda apoyando el pie en el suelo (ángulo de 90°, tibia vertical). Extender codos y elevar brazos apoyando talones de manos entre sí.',
    sensacion: 'Fuerte activación dorsal que dispara la apertura costal con facilidad.',
    errores: 'Perder el ángulo recto de la pierna adelantada o arquear la espalda.',
    respiracion: '3 ciclos + apnea y cambiar la rodilla apoyada.'
  },
  {
    id: 'hipo-atenea-hestia',
    orden: 15,
    nivel: 'En pareja',
    nombre: 'Atenea y Hestia (combinado)',
    mitologia: 'Una persona de pie, la otra sentada (del libro)',
    img1: './assets/hipo/atenea-hestia-1.jpg',
    img2: './assets/hipo/atenea-hestia-2.jpg',
    postura: 'Una persona de pie en Atenea (inclinada delante, brazos bajos adelantados) y la otra sentada en Hestia (brazos elevados). Los talones de las manos de ambos se apoyan y empujan suavemente. Luego cambiáis roles.',
    sensacion: 'Sensación de apoyo estable que potencia la autoelongación de ambos.',
    errores: 'Mirar hacia la pareja en lugar de mantener la mirada al horizonte.',
    respiracion: '3 ciclos + apnea sincronizada.'
  }
];

export const HIPO_PLAN_8_SEMANAS = [
  { sem: 1, titulo: 'Semana 1 · Despertar pautas', dosis: '2-3 días/sem · 20 min', apneaSug: 5, ejercicios: ['hipo-venus'], desc: 'Domina las 4 pautas posturales, la respiración costal y el masaje de diafragma con Venus.' },
  { sem: 2, titulo: 'Semana 2 · Sumamos Atenea', dosis: '2-3 días/sem · 20 min', apneaSug: 6, ejercicios: ['hipo-venus', 'hipo-atenea'], desc: '3 reps de Venus + 3 reps de Atenea con ritmo 2s in / 4s out y apnea cómoda de 5-6s.' },
  { sem: 3, titulo: 'Semana 3 · Sumamos Artemisa', dosis: '2-3 días/sem · 20 min', apneaSug: 7, ejercicios: ['hipo-venus', 'hipo-atenea', 'hipo-artemisa'], desc: 'Encadena Venus → Atenea → Artemisa sin descanso entre ellas. Aquí notarás la succión visceral.' },
  { sem: 4, titulo: 'Semana 4 · Sumamos Aura', dosis: '2-3 días/sem · 25 min', apneaSug: 8, ejercicios: ['hipo-venus', 'hipo-atenea', 'hipo-artemisa', 'hipo-aura'], desc: 'Bajas a colchoneta de rodillas tras Artemisa. Secuencia fluida de 4 diosas.' },
  { sem: 5, titulo: 'Semana 5 · Sumamos Maya', dosis: '4-7 días/sem · 25 min', apneaSug: 9, ejercicios: ['hipo-venus', 'hipo-atenea', 'hipo-artemisa', 'hipo-aura', 'hipo-maya'], desc: 'Aumenta frecuencia semanal. Maya te hará sentir la entrada refleja del abdomen y alivio lumbar.' },
  { sem: 6, titulo: 'Semana 6 · El reto Hestia', dosis: '4-7 días/sem · 25 min', apneaSug: 10, ejercicios: ['hipo-venus', 'hipo-atenea', 'hipo-artemisa', 'hipo-aura', 'hipo-maya', 'hipo-hestia'], desc: 'Añade la postura sentada (usa cojín o pared al principio si tira mucho la espalda).' },
  { sem: 7, titulo: 'Semana 7 · Las 7 Diosas (+ Deméter)', dosis: '5-7 días/sem · 30 min', apneaSug: 10, ejercicios: ['hipo-venus', 'hipo-atenea', 'hipo-artemisa', 'hipo-aura', 'hipo-maya', 'hipo-hestia', 'hipo-demeter'], desc: '¡Secuencia completa de pie hasta el suelo! Termina con el estiramiento global de Deméter.' },
  { sem: 8, titulo: 'Semana 8 · Maestría y Re-evaluación', dosis: '5-7 días/sem · 30 min', apneaSug: 12, ejercicios: ['hipo-venus', 'hipo-atenea', 'hipo-artemisa', 'hipo-aura', 'hipo-maya', 'hipo-hestia', 'hipo-demeter'], desc: 'Alarga la apnea cómodamente manteniendo la postura perfecta. Al acabar, repite tu Hoja de Evaluación y compara resultados.' }
];
