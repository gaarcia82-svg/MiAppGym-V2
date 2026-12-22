/**
 * Catalogo de datos predeterminados de wods; lo importan los dominios o funcionalidades relacionados y no guarda datos del usuario.
 */
// ============================================================================
// WODS_DATOS.JS - Glosario, Enciclopedia (49 ejercicios con consejos y escalado)
// y los 42 WODs completos (21 Chicas + 21 Héroes) de tu carpeta.
// ============================================================================

export const WODS_GLOSARIO = [
  {
    sigla: 'WOD',
    titulo: 'Workout of the Day (Entrenamiento del día)',
    desc: 'Es la sesión completa que toca hacer hoy. En CrossFit existen WODs clásicos con nombre de persona («Chicas» y «Héroes») para medir tu progreso a lo largo de los meses.'
  },
  {
    sigla: 'AFAP / For Time',
    titulo: 'As Fast As Possible (Por tiempo)',
    desc: 'Tienes una lista cerrada de trabajo (ej. 3 rondas o 21-15-9) y el objetivo es terminarla en el menor tiempo posible manteniendo buena técnica. El reloj cuenta hacia arriba.'
  },
  {
    sigla: 'AMRAP',
    titulo: 'As Many Rounds/Reps As Possible',
    desc: 'Hacer tantas rondas y repeticiones como puedas antes de que el reloj llegue a cero (ej. AMRAP 20 min). Tu resultado se anota como «12 rondas + 8 reps».'
  },
  {
    sigla: 'EMOM',
    titulo: 'Every Minute On the Minute',
    desc: 'Al empezar cada minuto haces los ejercicios indicados; lo que sobre de ese minuto es tu descanso hasta que pite el siguiente minuto.'
  },
  {
    sigla: '21-15-9',
    titulo: 'Escalera descendente de repeticiones',
    desc: 'Primero haces 21 repeticiones de cada ejercicio de la lista, luego 15 de cada uno y por último 9 de cada uno. Cuando acabas las 9 últimas, paras el reloj.'
  },
  {
    sigla: 'Rx',
    titulo: 'As Prescribed (Tal cual viene escrito)',
    desc: 'Significa completar el WOD con los movimientos exactos y los pesos oficiales recomendados, sin adaptaciones.'
  },
  {
    sigla: 'Escalado',
    titulo: 'Adaptado a tu nivel de hoy',
    desc: 'Bajar peso, reducir rondas o usar una variante más accesible (ej. flexiones con rodillas o dominadas con goma) para mantener la intensidad sin lesionarte. Escalar es entrenar con cabeza.'
  },
  {
    sigla: 'Time Cap',
    titulo: 'Tiempo límite máximo',
    desc: 'El tope de minutos permitido para terminar un WOD por tiempo. Si llega al límite, paras y apuntas hasta dónde llegaste.'
  },
  {
    sigla: 'Kipping / Strict',
    titulo: 'Con impulso de cadera vs. Estricto',
    desc: 'Strict (estricto) usa solo fuerza muscular sin balanceo. Kipping coordina una ondulación de cadera para ahorrar brazos en WODs largos. Domina primero el estricto.'
  },
  {
    sigla: 'GHD / HSPU / OHS',
    titulo: 'Siglas frecuentes de ejercicios',
    desc: 'GHD = banco de hiperextensión/abdominales · HSPU = flexión en pino contra pared · OHS = sentadilla con la barra sujeta por encima de la cabeza · DU = doble salto de comba.'
  }
];

export const WODS_EJERCICIOS_BASE = [
  {
    id: 'wod-ej-deadlift',
    nombre: 'Deadlift (Peso muerto)',
    nivel: 'Estándar',
    zona: 'Cadena Posterior',
    img1: './assets/wods/deadlift-1.jpg',
    img2: './assets/wods/deadlift-2.jpg',
    comoHacerlo: 'Coloca los pies al ancho de la cadera con la barra pegada a las espinillas. Toma aire al abdomen, junta escápulas y empuja el suelo con las piernas manteniendo la espalda neutra hasta erguirte.',
    errores: 'Redondear la espalda baja, despegar la barra lejos del cuerpo o subir la cadera antes que los hombros.',
    escalado: 'Hazlo con mancuernas, kettlebell elevada sobre un disco o reduce el peso para dominar la bisagra de cadera.',
    respiracion: 'Inhala y compacta el abdomen antes de despegar; exhala al bloquear arriba.'
  },
  {
    id: 'wod-ej-press',
    nombre: 'Press (Press militar estricto)',
    nivel: 'Estándar',
    zona: 'Empuje',
    img1: './assets/wods/press-1.jpg',
    img2: './assets/wods/press-2.jpg',
    comoHacerlo: 'Desde los hombros con codos ligeramente adelantados, aprieta glúteos y abdomen. Empuja en línea recta pasando muy cerca de la cara y mete ligeramente la cabeza al bloquear arriba.',
    errores: 'Arquear las lumbares hacia atrás o impulsar con las rodillas (eso sería Push Press).',
    escalado: 'Usa una pica, barra ligera o mancuernas de pie o sentado.',
    respiracion: 'Toma aire antes de empujar y suéltalo arriba al estabilizar.'
  },
  {
    id: 'wod-ej-squat',
    nombre: 'Squat (Sentadilla libre)',
    nivel: 'Estándar',
    zona: 'Pierna Anterior',
    img1: './assets/wods/squat-1.jpg',
    img2: './assets/wods/squat-2.jpg',
    comoHacerlo: 'Pies al ancho de hombros. Empieza llevando la cadera atrás y abajo, empujando rodillas hacia fuera hasta que la cadera baje por debajo de la línea de las rodillas. Sube empujando con toda la planta.',
    errores: 'Levantar los talones, meter las rodillas hacia dentro o hundir el pecho.',
    escalado: 'Coloca un cajón o silla detrás para sentarte y levantarte, o eleva ligeramente los talones con unos discos finos.',
    respiracion: 'Inhala al descender; exhala en la segunda mitad de la subida.'
  },
  {
    id: 'wod-ej-front-squat',
    nombre: 'Front Squat (Sentadilla frontal)',
    nivel: 'Estándar',
    zona: 'Pierna Anterior',
    img1: './assets/wods/front-squat-1.jpg',
    img2: './assets/wods/front-squat-2.jpg',
    comoHacerlo: 'Apoya la barra sobre los hombros con las yemas de los dedos debajo y los codos lo más altos posible. Baja manteniendo el torso vertical y sube sin dejar caer los codos.',
    errores: 'Bajar los codos al fondo (la barra se escapa hacia delante) o cargar todo el peso en las muñecas.',
    escalado: 'Haz Goblet Squat con mancuerna/kettlebell o cruza los brazos sobre la barra si te molestan las muñecas.',
    respiracion: 'Aire profundo arriba antes de cada bajada.'
  },
  {
    id: 'wod-ej-goblet',
    nombre: 'Goblet Squat (Sentadilla goblet)',
    nivel: 'Estándar',
    zona: 'Pierna Anterior',
    img1: './assets/wods/goblet-1.jpg',
    img2: './assets/wods/goblet-2.jpg',
    comoHacerlo: 'Sujeta una mancuerna o kettlebell pegada al pecho con los codos apuntando al suelo. Baja en sentadilla profunda metiendo los codos entre las rodillas.',
    errores: 'Separar el peso del pecho o encorvar la zona dorsal.',
    escalado: 'Reduce el peso o haz sentadilla sin carga.',
    respiracion: 'Inhala bajando, exhala subiendo.'
  },
  {
    id: 'wod-ej-ohs',
    nombre: 'Overhead Squat (Sentadilla overhead)',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/ohs-1.jpg',
    img2: './assets/wods/ohs-2.jpg',
    comoHacerlo: 'Sujeta la barra por encima de la cabeza con agarre ancho, codos bloqueados y empujando hacia el techo. Baja en sentadilla manteniendo la barra siempre sobre la mitad del pie.',
    errores: 'Doblar los codos o dejar que la barra se vaya hacia delante.',
    escalado: 'Practícala primero con un palo de escoba/pica o haz Front Squat si te limita la movilidad de hombro.',
    respiracion: 'Abdomen firme todo el recorrido; respira corto arriba.'
  },
  {
    id: 'wod-ej-clean-jerk',
    nombre: 'Clean and Jerk (Cargada y envión)',
    nivel: 'Avanzado',
    zona: 'General',
    img1: './assets/wods/clean-jerk-1.jpg',
    img2: './assets/wods/clean-jerk-2.jpg',
    comoHacerlo: 'Despega como en peso muerto; al pasar las rodillas extiende cadera de golpe, encoge hombros y métete debajo recibiendo en sentadilla frontal. Ponte de pie y, tras un pequeño impulso de rodillas, empuja la barra por encima de la cabeza.',
    errores: 'Doblar los brazos antes de extender la cadera o no bloquear los codos arriba.',
    escalado: 'Haz Power Clean + Push Press con mancuernas o barra ligera sin bajar a sentadilla completa.',
    respiracion: 'Bloquea aire en el tirón y de nuevo antes del envión.'
  },
  {
    id: 'wod-ej-snatch',
    nombre: 'Snatch (Arrancada)',
    nivel: 'Avanzado',
    zona: 'General',
    img1: './assets/wods/snatch-1.jpg',
    img2: './assets/wods/snatch-2.jpg',
    comoHacerlo: 'Agarre ancho (la barra queda en el pliegue de la cadera estando de pie). Extiende piernas y cadera de forma explosiva manteniendo la barra pegada y recíbela directamente arriba con brazos bloqueados.',
    errores: 'Golpear la barra hacia fuera en vez de subirla pegada al cuerpo.',
    escalado: 'Haz Dumbbell Snatch (con una mancuerna) o Power Snatch con barra muy ligera.',
    respiracion: 'Toma aire abajo y suéltalo cuando estés firme de pie.'
  },
  {
    id: 'wod-ej-lunge',
    nombre: 'Walking Lunge (Zancada caminando)',
    nivel: 'Estándar',
    zona: 'Pierna Anterior',
    img1: './assets/wods/lunge-1.jpg',
    img2: './assets/wods/lunge-2.jpg',
    comoHacerlo: 'Da un paso amplio adelante, baja hasta que la rodilla trasera roce suavemente el suelo con ambas piernas formando ángulos de unos 90° y empuja con la pierna adelantada para avanzar.',
    errores: 'Golpear la rodilla trasera contra el suelo o caminar en línea estrecha perdiendo el equilibrio.',
    escalado: 'Haz zancadas atrás en el sitio o apóyate ligeramente en una pared/pica.',
    respiracion: 'Fluida y constante en cada paso.'
  },
  {
    id: 'wod-ej-box-jump',
    nombre: 'Box Jump (Salto al cajón)',
    nivel: 'Estándar',
    zona: 'Pierna Anterior',
    img1: './assets/wods/box-jump-1.jpg',
    img2: './assets/wods/box-jump-2.jpg',
    comoHacerlo: 'Balancea los brazos hacia atrás, flexiona rodillas y salta aterrizando suave con los dos pies completos sobre el cajón. Extiende del todo la cadera arriba y baja dando un paso.',
    errores: 'Dejar los talones colgando fuera del cajón o bajar saltando bruscamente (riesgo para el tendón de Aquiles).',
    escalado: 'Haz Step-ups (subir al cajón alternando piernas) o usa un escalón más bajo.',
    respiracion: 'Exhala al impulsarte; recupera el aire al bajar caminando.'
  },
  {
    id: 'wod-ej-burpee',
    nombre: 'Burpee',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/burpee-1.jpg',
    img2: './assets/wods/burpee-2.jpg',
    comoHacerlo: 'Baja las manos al suelo, lleva los pies atrás y apoya pecho y muslos en el suelo. Recoge los pies cerca de las manos y termina con un salto dando una palmada por encima de la cabeza.',
    errores: 'Hundir la zona lumbar al bajar o no extender la cadera en el salto.',
    escalado: 'Haz Step-back Burpees (llevando un pie detrás y luego el otro sin saltar) o sin bajar el pecho al suelo.',
    respiracion: 'Marca un ritmo constante: inhala al subir, exhala al bajar.'
  },
  {
    id: 'wod-ej-pullup',
    nombre: 'Strict Pullup (Dominada estricta)',
    nivel: 'Estándar',
    zona: 'Tracción',
    img1: './assets/wods/pullup-1.jpg',
    img2: './assets/wods/pullup-2.jpg',
    comoHacerlo: 'Cuélgate con manos al ancho de hombros y brazos estirados. Activa escápulas y tira con espalda y brazos hasta que la barbilla supere claramente la barra.',
    errores: 'Balancear las piernas o quedarse a mitad de bajada sin extender codos.',
    escalado: 'Usa banda elástica, haz dominadas excéntricas (subes de un salto y bajas en 4 segundos) o Remo invertido en TRX/barra.',
    respiracion: 'Exhala al subir; inhala bajando controlado.'
  },
  {
    id: 'wod-ej-kip-pullup',
    nombre: 'Kipping Pullup (Dominada con kipping)',
    nivel: 'Avanzado',
    zona: 'Tracción',
    img1: './assets/wods/kip-pullup-1.jpg',
    img2: './assets/wods/kip-pullup-2.jpg',
    comoHacerlo: 'Desde colgado, alterna posición hueca y arqueada con piernas juntas. Aprovecha el impulso de cadera para elevar el cuerpo y tirar de la barra hasta pasar la barbilla.',
    errores: 'Hacer kipping sin tener antes al menos 3-5 dominadas estrictas o caer a plomo colgando de los hombros.',
    escalado: 'Haz Ring Rows (remo invertido) o Jumping Pull-ups.',
    respiracion: 'Suelta aire en el tirón arriba.'
  },
  {
    id: 'wod-ej-pushup',
    nombre: 'Pushup (Flexión)',
    nivel: 'Estándar',
    zona: 'Empuje',
    img1: './assets/wods/pushup-1.jpg',
    img2: './assets/wods/pushup-2.jpg',
    comoHacerlo: 'Manos al ancho de hombros, cuerpo recto como una tabla y codos cerca de los costados (~45°). Baja hasta que el pecho toque el suelo y empuja hasta bloquear los codos.',
    errores: 'Abrir codos a 90° (molesta al hombro) o dejar la cadera colgando.',
    escalado: 'Apoya las manos en una superficie elevada (cajón/banco) o apoya las rodillas manteniendo el torso en bloque.',
    respiracion: 'Inhala al bajar; exhala al empujar.'
  },
  {
    id: 'wod-ej-situp',
    nombre: 'Situp (Abdominal)',
    nivel: 'Estándar',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/situp-1.jpg',
    img2: './assets/wods/situp-2.jpg',
    comoHacerlo: 'Tumbado boca arriba con brazos extendidos atrás. Contrae el abdomen y sube el torso hasta tocar delante de los pies (puedes juntar plantas de los pies en mariposa).',
    errores: 'Tirar con las manos de la nuca o golpear la espalda contra el suelo.',
    escalado: 'Coloca una toalla enrollada (o AbMat) en la zona lumbar o haz crunches cortos.',
    respiracion: 'Exhala al subir; inhala al bajar.'
  },
  {
    id: 'wod-ej-hspu',
    nombre: 'Handstand Pushup (Flexión en pino)',
    nivel: 'Avanzado',
    zona: 'Empuje',
    img1: './assets/wods/hspu-1.jpg',
    img2: './assets/wods/hspu-2.jpg',
    comoHacerlo: 'Ponte en pino contra la pared con manos a unos 30 cm de ella. Baja la cabeza de forma controlada formando un triángulo con tus manos (sin abrir codos) y empuja fuerte arriba.',
    errores: 'Dejar caer la cabeza de golpe o bajar los codos hacia los lados en vez de ligeramente adelante.',
    escalado: 'Haz Pike Push-ups (flexiones en V invertida en el suelo o con pies sobre un cajón) o Press con mancuernas.',
    respiracion: 'Inhala al bajar; bloquea y exhala al extender arriba.'
  },
  {
    id: 'wod-ej-t2b',
    nombre: 'Toes to Bar (Pies a la barra)',
    nivel: 'Estándar',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/t2b-1.jpg',
    img2: './assets/wods/t2b-2.jpg',
    comoHacerlo: 'Colgado de la barra, activa dorsales y contrae el abdomen para elevar las piernas hasta que ambos pies toquen la barra entre tus manos.',
    errores: 'Balancearse descontroladamente al bajar las piernas.',
    escalado: 'Haz Knees to Chest (rodillas al pecho) o elevaciones de piernas tumbado en el suelo.',
    respiracion: 'Exhala al subir los pies.'
  },
  {
    id: 'wod-ej-inv-row',
    nombre: 'Inverted Row (Remo invertido / TRX)',
    nivel: 'Estándar',
    zona: 'Tracción',
    img1: './assets/wods/inv-row-1.jpg',
    img2: './assets/wods/inv-row-2.jpg',
    comoHacerlo: 'Sujeta anillas, TRX o barra baja con el cuerpo recto e inclinado. Aprieta glúteos, junta escápulas y lleva el pecho hacia las manos sin doblar la cadera.',
    errores: 'Adelantar la cabeza para «tocar» o dejar caer el trasero.',
    escalado: 'Pon los pies más atrás (torso más vertical) para hacerlo más suave.',
    respiracion: 'Exhala al tirar; inhala al volver.'
  },
  {
    id: 'wod-ej-wall-ball',
    nombre: 'Wall Ball (Balón a la pared)',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/wall-ball-1.jpg',
    img2: './assets/wods/wall-ball-2.jpg',
    comoHacerlo: 'A un brazo de distancia de la pared con el balón frente a la cara. Haz una sentadilla completa y usa el impulso al subir para lanzar el balón al objetivo (~3 m); recógelo amortiguando directo a la siguiente sentadilla.',
    errores: 'Bajar las manos al recibir el balón o quedarse demasiado pegado a la pared.',
    escalado: 'Usa un balón más ligero, apunta más bajo o haz Thrusters con mancuernas ligeras.',
    respiracion: 'Exhala al lanzar el balón.'
  },
  {
    id: 'wod-ej-kb-swing',
    nombre: 'Kettlebell Swing',
    nivel: 'Estándar',
    zona: 'Cadena Posterior',
    img1: './assets/wods/kb-swing-1.jpg',
    img2: './assets/wods/kb-swing-2.jpg',
    comoHacerlo: 'Pies algo más anchos que hombros, brazos relajados. Lleva la cadera atrás cargando isquios y glúteos y extiéndela con explosividad para que la pesa vuele hacia delante sin tirar con los hombros.',
    errores: 'Convertirlo en una sentadilla o doblar la lumbar al bajar la pesa.',
    escalado: 'Haz Swing Ruso (solo hasta la altura del pecho) en vez de Americano (sobre la cabeza).',
    respiracion: 'Exhalación corta y fuerte al bloquear glúteos.'
  },
  {
    id: 'wod-ej-good-morning',
    nombre: 'Good Mornings (Buenos días)',
    nivel: 'Estándar',
    zona: 'Cadena Posterior',
    img1: './assets/wods/good-morning-1.jpg',
    img2: './assets/wods/good-morning-2.jpg',
    comoHacerlo: 'Con rodillas ligeramente desbloqueadas y espalda recta, echa la cadera hacia atrás inclinando el torso hasta notar tensión en los isquiotibiales; vuelve apretando glúteos.',
    errores: 'Redondear la espalda o bajar más de lo que permite tu flexibilidad.',
    escalado: 'Hazlo sin peso (manos detrás de la cabeza) o con una banda elástica.',
    respiracion: 'Inhala al inclinar; exhala al subir.'
  },
  {
    id: 'wod-ej-bear-crawl',
    nombre: 'Bear Crawl (Cuadrupedia / El Tigre)',
    nivel: 'Estándar',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/bear-crawl-1.jpg',
    img2: './assets/wods/bear-crawl-2.jpg',
    comoHacerlo: 'A cuatro patas con rodillas a pocos centímetros del suelo y espalda plana. Avanza coordinando mano derecha con pie izquierdo y viceversa en pasos cortos y controlados.',
    errores: 'Subir demasiado la cadera o tambalear la espalda de lado a lado.',
    escalado: 'Mantén la posición estática en el sitio 20-30 s o haz pasos más lentos.',
    respiracion: 'Continua, sin contener el aire.'
  },
  {
    id: 'wod-ej-crab-walk',
    nombre: 'Crab Walk (Caminata de cangrejo)',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/crab-walk-1.jpg',
    img2: './assets/wods/crab-walk-2.jpg',
    comoHacerlo: 'Sentado con manos detrás de ti y codos estirados, eleva la cadera despegando los glúteos del suelo y camina hacia delante, atrás o lateralmente.',
    errores: 'Encoger los hombros hacia las orejas o dejar caer la cadera.',
    escalado: 'Haz elevaciones de mesa (Table Top) en el sitio sin desplazarte.',
    respiracion: 'Suave y regular.'
  },
  {
    id: 'wod-ej-wall-walk',
    nombre: 'Wall Walk (Caminata en pared)',
    nivel: 'Estándar',
    zona: 'Empuje',
    img1: './assets/wods/wall-walk-1.jpg',
    img2: './assets/wods/wall-walk-2.jpg',
    comoHacerlo: 'Empieza tumbado boca abajo con pies contra la pared. Empuja a plancha, sube un pie y luego el otro por la pared mientras caminas con las manos hacia atrás hasta acercar el pecho; vuelve controlado.',
    errores: 'Perder la tensión abdominal (arquear lumbar) o dejarte caer al bajar.',
    escalado: 'Sube solo a media altura (45°) manteniendo el control del core.',
    respiracion: 'Pequeñas respiraciones controladas sin aguantar demasiado.'
  },
  {
    id: 'wod-ej-split-jerk',
    nombre: 'Split Jerk (Envión en tijera)',
    nivel: 'Avanzado',
    zona: 'General',
    img1: './assets/wods/split-jerk-1.jpg',
    img2: './assets/wods/split-jerk-2.jpg',
    comoHacerlo: 'Con barra en hombros, haz una pequeña flexión vertical de rodillas, empuja explosivo y separa pies en tijera (uno delante, otro detrás) bloqueando codos arriba. Junta primero el pie delantero y luego el trasero.',
    errores: 'Poner los pies en la misma línea (pierdes equilibrio lateral) o inclinarte hacia delante.',
    escalado: 'Haz Push Press o Push Jerk con mancuernas ligeras.',
    respiracion: 'Bloquea aire en el dip y exhala tras juntar los pies.'
  },
  {
    id: 'wod-ej-push-press',
    nombre: 'Push Press',
    nivel: 'Estándar',
    zona: 'Empuje',
    img1: './assets/wods/push-press-1.jpg',
    img2: './assets/wods/push-press-2.jpg',
    comoHacerlo: 'Desde hombros, flexiona ligeramente las rodillas con torso recto (dip) y extiende con fuerza piernas y cadera para impulsar la barra hasta bloquear arriba.',
    errores: 'Echar el torso hacia delante en el dip o hacer pausa abajo perdiendo el rebote.',
    escalado: 'Usa mancuernas o kettlebell para un agarre más cómodo.',
    respiracion: 'Toma aire antes del dip; exhala arriba.'
  },
  {
    id: 'wod-ej-floor-press',
    nombre: 'Floor Press (Press en suelo)',
    nivel: 'Estándar',
    zona: 'Empuje',
    img1: './assets/wods/floor-press-1.jpg',
    img2: './assets/wods/floor-press-2.jpg',
    comoHacerlo: 'Tumbado boca arriba en el suelo con rodillas flexionadas. Baja la barra o mancuernas hasta que los tríceps toquen suavemente el suelo, frena un instante y empuja arriba.',
    errores: 'Rebotar los codos contra el suelo o despegar los hombros.',
    escalado: 'Hazlo con mancuernas más ligeras o una mano cada vez.',
    respiracion: 'Inhala bajando; exhala al empujar.'
  },
  {
    id: 'wod-ej-kb-snatch',
    nombre: 'Kettlebell / DB Snatch (A 1 mano)',
    nivel: 'Avanzado',
    zona: 'General',
    img1: './assets/wods/kb-snatch-1.jpg',
    img2: './assets/wods/kb-snatch-2.jpg',
    comoHacerlo: 'Impulsa la kettlebell o mancuerna desde entre las piernas con la cadera, llévala pegada al torso y «mete el puño» hacia el techo para que repose suave sin golpear el antebrazo.',
    errores: 'Hacer un arco enorme hacia delante que acaba golpeando la muñeca.',
    escalado: 'Haz Dumbbell Clean & Press a una mano en dos tiempos.',
    respiracion: 'Exhala en el tirón y bloqueo arriba.'
  },
  {
    id: 'wod-ej-hollow-rock',
    nombre: 'Hollow Rock (Balanceo hueco)',
    nivel: 'Estándar',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/hollow-rock-1.jpg',
    img2: './assets/wods/hollow-rock-2.jpg',
    comoHacerlo: 'Tumbado boca arriba, pega la zona lumbar al suelo, despega hombros y piernas estiradas en forma de «plátano» y balancéate suavemente sin perder la curva.',
    errores: 'Arquear la espalda baja dejando hueco entre lumbar y suelo.',
    escalado: 'Dobla una o ambas rodillas hacia el pecho y lleva los brazos a los lados del cuerpo (Tuck Hollow).',
    respiracion: 'Corta y controlada manteniendo el abdomen duro.'
  },
  {
    id: 'wod-ej-mountain-climber',
    nombre: 'Mountain Climber (Escaladores)',
    nivel: 'Estándar',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/mountain-climber-1.jpg',
    img2: './assets/wods/mountain-climber-2.jpg',
    comoHacerlo: 'En posición de plancha alta con manos bajo los hombros, lleva alternativamente una rodilla y otra hacia el pecho manteniendo la cadera estable.',
    errores: 'Subir mucho el trasero o llevar los hombros detrás de las manos.',
    escalado: 'Hazlo más lento o apoya las manos en un banco elevado.',
    respiracion: 'Rítmica con cada zancada.'
  },
  {
    id: 'wod-ej-superman-rock',
    nombre: 'Superman Rock',
    nivel: 'Estándar',
    zona: 'Cadena Posterior',
    img1: './assets/wods/superman-rock-1.jpg',
    img2: './assets/wods/superman-rock-2.jpg',
    comoHacerlo: 'Boca abajo con brazos extendidos al frente, aprieta glúteos para despegar ligeramente pecho y muslos del suelo y balancéate con suavidad.',
    errores: 'Forzar el cuello mirando al frente (mira al suelo).',
    escalado: 'Mantén la posición quieta 15-20 s sin balancearte.',
    respiracion: 'No bloquees el aire; respira suave.'
  },
  {
    id: 'wod-ej-seat-roll',
    nombre: 'Seat Roll (Giro a plancha)',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/seat-roll-1.jpg',
    img2: './assets/wods/seat-roll-2.jpg',
    comoHacerlo: 'Empieza sentado con las manos apoyadas atrás; gira controlado hacia un lado pasando por posición de plancha y sigue girando hasta quedar sentado de nuevo.',
    errores: 'Hacer el giro rápido golpeando cadera o rodillas.',
    escalado: 'Apoya las rodillas durante la transición a plancha.',
    respiracion: 'Fluida durante todo el giro.'
  },
  {
    id: 'wod-ej-thruster',
    nombre: 'Thruster',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/thruster-1.jpg',
    img2: './assets/wods/thruster-2.jpg',
    comoHacerlo: 'Enlaza una sentadilla frontal completa con un press por encima de la cabeza en un solo movimiento fluido, usando la fuerza de las piernas para lanzar la carga arriba.',
    errores: 'Frenarte al llegar arriba y empujar solo con brazos.',
    escalado: 'Usa mancuernas ligeras o reduce el peso de la barra.',
    respiracion: 'Inhala abajo; exhala fuerte al empujar arriba.'
  },
  {
    id: 'wod-ej-sdhp',
    nombre: 'Sumo Deadlift High Pull',
    nivel: 'Estándar',
    zona: 'Tracción',
    img1: './assets/wods/sdhp-1.jpg',
    img2: './assets/wods/sdhp-2.jpg',
    comoHacerlo: 'Pies muy abiertos (postura sumo) y agarre estrecho en el centro. Extiende piernas y cadera de golpe y aprovecha el impulso para subir la barra hacia la clavícula con los codos siempre por encima de las muñecas.',
    errores: 'Tirar con brazos antes de extender la cadera o subir con espalda redondeada.',
    escalado: 'Hazlo con una kettlebell ligera en vez de barra.',
    respiracion: 'Exhala en el tirón explosivo.'
  },
  {
    id: 'wod-ej-ball-slam',
    nombre: 'Ball Slam (Lanzamiento de balón)',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/ball-slam-1.jpg',
    img2: './assets/wods/ball-slam-2.jpg',
    comoHacerlo: 'Sube el balón por encima de la cabeza extendiendo todo el cuerpo y lánzalo con fuerza contra el suelo entre tus pies flexionando cadera y abdomen.',
    errores: 'Doblar la espalda para recogerlo en vez de bajar la cadera.',
    escalado: 'Usa un balón medicinal más ligero (4-6 kg).',
    respiracion: 'Exhala explosivamente al golpear el suelo.'
  },
  {
    id: 'wod-ej-ring-swing',
    nombre: 'Ring Swing (Balanceo en anillas)',
    nivel: 'Estándar',
    zona: 'Tracción',
    img1: './assets/wods/ring-swing-1.jpg',
    img2: './assets/wods/ring-swing-2.jpg',
    comoHacerlo: 'Colgado de las anillas con brazos estirados, alterna de forma controlada posición hueca y arqueada empujando suavemente las anillas con los hombros activos.',
    errores: 'Doblar los codos o perder el control de los hombros.',
    escalado: 'Haz Kip Swing en barra fija o balanceos muy cortos.',
    respiracion: 'Regular y rítmica.'
  },
  {
    id: 'wod-ej-kip-swing',
    nombre: 'Kip Swing (Balanceo en barra)',
    nivel: 'Estándar',
    zona: 'Tracción',
    img1: './assets/wods/kip-swing-1.jpg',
    img2: './assets/wods/kip-swing-2.jpg',
    comoHacerlo: 'Colgado de la barra con piernas juntas, cambia suavemente entre pecho hacia delante (arco) y pecho atrás con pies delante (hueco) usando los hombros, no pateando las piernas.',
    errores: 'Doblar las rodillas o balancearte desde la cintura.',
    escalado: 'Haz retracciones escapulares colgado (Scap Pull-ups).',
    respiracion: 'Suave en cada cambio.'
  },
  {
    id: 'wod-ej-lsit',
    nombre: 'L-Sit (Escuadra isométrica)',
    nivel: 'Avanzado',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/lsit-1.jpg',
    img2: './assets/wods/lsit-2.jpg',
    comoHacerlo: 'Apoyado en paralelas, banco o colgado, empuja los hombros hacia abajo alejándolos de las orejas y mantén las piernas rectas formando una «L» con el torso.',
    errores: 'Hundir el cuello entre los hombros.',
    escalado: 'Dobla las rodillas al pecho (Tuck Sit) o apoya un talón en el suelo alternando.',
    respiracion: 'Respira corto sin soltar el abdomen.'
  },
  {
    id: 'wod-ej-ring-dips',
    nombre: 'Ring Dips (Fondos en anillas)',
    nivel: 'Avanzado',
    zona: 'Empuje',
    img1: './assets/wods/ring-dips-1.jpg',
    img2: './assets/wods/ring-dips-2.jpg',
    comoHacerlo: 'Sujeta las anillas pegadas al cuerpo con codos bloqueados. Baja controlado hasta que los hombros lleguen a la altura de las anillas y vuelve a empujar arriba.',
    errores: 'Abrir las anillas hacia los lados perdiendo estabilidad.',
    escalado: 'Haz fondos en paralelas fijas, fondos en banco o con banda elástica.',
    respiracion: 'Inhala bajando; exhala al empujar.'
  },
  {
    id: 'wod-ej-pistol',
    nombre: 'Pistol Squat (Sentadilla a 1 pierna)',
    nivel: 'Avanzado',
    zona: 'Pierna Anterior',
    img1: './assets/wods/pistol-1.jpg',
    img2: './assets/wods/pistol-2.jpg',
    comoHacerlo: 'Sobre una pierna con la otra extendida al frente, baja con control manteniendo el talón de apoyo pegado al suelo y vuelve a ponerte de pie.',
    errores: 'Dejar caer la rodilla hacia dentro o despegar el talón.',
    escalado: 'Agárrate a un TRX/poste para ayudarte, baja sentado a un cajón a 1 pierna o haz zancadas.',
    respiracion: 'Inhala bajando; exhala fuerte al subir.'
  },
  {
    id: 'wod-ej-du',
    nombre: 'Double Unders (Doble salto de comba)',
    nivel: 'Avanzado',
    zona: 'General',
    img1: './assets/wods/du-1.jpg',
    img2: './assets/wods/du-2.jpg',
    comoHacerlo: 'Codos cerca del cuerpo; da un salto ligeramente más alto de lo normal y gira rápido solo las muñecas para que la cuerda pase dos veces en cada salto.',
    errores: 'Encoger las piernas en el aire o separar demasiado los brazos.',
    escalado: 'Haz el doble de saltos simples (Single Unders) o saltos laterales sobre una línea.',
    respiracion: 'Corta y relajada.'
  },
  {
    id: 'wod-ej-muscleup',
    nombre: 'Muscle-up',
    nivel: 'Avanzado',
    zona: 'Tracción',
    img1: './assets/wods/muscleup-1.jpg',
    img2: './assets/wods/muscleup-2.jpg',
    comoHacerlo: 'Dominada explosiva hasta el pecho seguida de una transición rápida pasando hombros sobre la barra o anillas para terminar en un fondo completo.',
    errores: 'Intentar subir un brazo antes que el otro (ala de pollo).',
    escalado: 'Haz 1 dominada + 1 fondo (en banco/paralelas) por cada Muscle-up, o Baby Muscle-up con pies en el suelo en barra baja.',
    respiracion: 'Exhala al bloquear el fondo arriba.'
  },
  {
    id: 'wod-ej-rope',
    nombre: 'Rope Climb (Subir cuerda)',
    nivel: 'Avanzado',
    zona: 'Tracción',
    img1: './assets/wods/rope-1.jpg',
    img2: './assets/wods/rope-2.jpg',
    comoHacerlo: 'Agarra alto, sube rodillas y bloquea la cuerda con los pies (pinza en J o en S) para ponerte de pie usando las piernas. Baja controlando mano sobre mano.',
    errores: 'Tirar solo de brazos o deslizarte sin freno quemándote las manos.',
    escalado: 'Haz 2-3 dominadas con toalla colgada de la barra o remos tumbado subiendo por la cuerda.',
    respiracion: 'Constante en cada agarre.'
  },
  {
    id: 'wod-ej-hang-power-clean',
    nombre: 'Hang Power Clean (Cargada colgante)',
    nivel: 'Avanzado',
    zona: 'Cadena Posterior',
    img1: './assets/wods/hang-power-clean-1.jpg',
    img2: './assets/wods/hang-power-clean-2.jpg',
    comoHacerlo: 'Empieza con la barra por encima de las rodillas, proyecta la cadera de golpe y recíbela en los hombros en media sentadilla con codos altos.',
    errores: 'Llevar la barra en curva separada del cuerpo.',
    escalado: 'Hazlo con mancuernas o peso ligero.',
    respiracion: 'Inhala antes de extender; exhala al estabilizar.'
  },
  {
    id: 'wod-ej-knees-to-elbows',
    nombre: 'Knees to Elbows (Rodillas a codos)',
    nivel: 'Estándar',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/knees-to-elbows-1.jpg',
    img2: './assets/wods/knees-to-elbows-2.jpg',
    comoHacerlo: 'Colgado de la barra, eleva las rodillas con control hasta tocar los codos manteniendo los hombros activos.',
    errores: 'Balancearte sin control.',
    escalado: 'Sube las rodillas solo hasta la altura de la cadera o haz abdominales tumbado.',
    respiracion: 'Exhala al subir rodillas.'
  },
  {
    id: 'wod-ej-ghd-situp',
    nombre: 'Sit-ups (GHD)',
    nivel: 'Avanzado',
    zona: 'Core / Facial / Cuello',
    img1: './assets/wods/ghd-situp-1.jpg',
    img2: './assets/wods/ghd-situp-2.jpg',
    comoHacerlo: 'En banco GHD con cadera libre, desciende controlado hacia atrás y sube activando abdomen y flexores de cadera hasta tocar el apoyo de pies.',
    errores: 'Hacer muchas repeticiones sin adaptación previa (genera agujetas muy fuertes).',
    escalado: 'Sustitúyelos por Sit-ups normales en el suelo.',
    respiracion: 'Inhala bajando; exhala al subir.'
  },
  {
    id: 'wod-ej-back-extension',
    nombre: 'Back Extension (Extensión lumbar)',
    nivel: 'Estándar',
    zona: 'Cadena Posterior',
    img1: './assets/wods/back-extension-1.jpg',
    img2: './assets/wods/back-extension-2.jpg',
    comoHacerlo: 'En banco GHD o suelo (Superman), baja articulando desde la cadera y sube apretando glúteos hasta alinear tronco y piernas.',
    errores: 'Hiperextender demasiado atrás arqueando el cuello.',
    escalado: 'Haz Good Mornings sin peso o Superman en colchoneta.',
    respiracion: 'Inhala al bajar; exhala al subir.'
  },
  {
    id: 'wod-ej-bench',
    nombre: 'Bench Press (Press de banca)',
    nivel: 'Estándar',
    zona: 'Empuje',
    img1: './assets/wods/bench-1.jpg',
    img2: './assets/wods/bench-2.jpg',
    comoHacerlo: 'Pies firmes en el suelo y escápulas juntas sobre el banco. Baja la barra controlada hasta el centro del pecho y empuja arriba.',
    errores: 'Rebotar la barra en el pecho o despegar glúteos.',
    escalado: 'Reduce el peso o haz Floor Press con mancuernas.',
    respiracion: 'Inhala bajando; exhala al empujar.'
  },
  {
    id: 'wod-ej-run',
    nombre: 'Carrera / Remo',
    nivel: 'Estándar',
    zona: 'General',
    img1: './assets/wods/run-1.jpg',
    img2: './assets/wods/run-2.jpg',
    comoHacerlo: 'Mantén una postura erguida y un ritmo vivo pero sostenible para llegar a los ejercicios de fuerza sin ahogarte.',
    errores: 'Salir al sprint en la primera ronda y fundirte en la segunda.',
    escalado: 'Puedes cambiar 400 m de carrera por 500 m de remo, 1 km de bici estática o 2 min de comba/trote.',
    respiracion: 'Compasada con la zancada o la palada.'
  }
];

// LOS 42 WODS COMPLETOS (21 CHICAS + 21 HÉROES)
export const WODS_CATALOGO_DEFECTO = [
  // --- 21 CHICAS (THE GIRLS) ---
  { id: 'wod-barbara', nombre: 'Bárbara', grupo: 'Girls', formato: 'Rondas + Descanso', minutos: 35, rondas: 5, descansoSeg: 180, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-pullup', 'wod-ej-pushup', 'wod-ej-situp', 'wod-ej-squat'], prescripcion: '5 rondas (con 3 min de descanso entre rondas):\n• 20 Pull-ups (dominadas)\n• 30 Push-ups (flexiones)\n• 40 Sit-ups (abdominales)\n• 50 Squats (sentadillas)' },
  { id: 'wod-chelsea', nombre: 'Chelsea', grupo: 'Girls', formato: 'EMOM', minutos: 30, rondas: 30, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-pullup', 'wod-ej-pushup', 'wod-ej-squat'], prescripcion: 'EMOM 30 minutos (hacer dentro de cada minuto):\n• 5 Pull-ups\n• 10 Push-ups\n• 15 Squats' },
  { id: 'wod-mary', nombre: 'Mary', grupo: 'Girls', formato: 'AMRAP', minutos: 20, rondas: 0, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-hspu', 'wod-ej-pistol', 'wod-ej-pullup'], prescripcion: 'AMRAP 20 minutos (máximas rondas):\n• 5 Handstand push-ups (pinos)\n• 10 Pistol Squats (sentadillas a 1 pierna)\n• 15 Pull-ups' },
  { id: 'wod-cindy', nombre: 'Cindy', grupo: 'Girls', formato: 'AMRAP', minutos: 20, rondas: 0, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-pullup', 'wod-ej-pushup', 'wod-ej-squat'], prescripcion: 'AMRAP 20 minutos:\n• 5 Pull-ups\n• 10 Push-ups\n• 15 Squats' },
  { id: 'wod-annie', nombre: 'Annie', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 15, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-du', 'wod-ej-situp'], prescripcion: 'Por tiempo (50-40-30-20-10):\n• Double unders (doble salto de comba)\n• Sit-ups' },
  { id: 'wod-nicole', nombre: 'Nicole', grupo: 'Girls', formato: 'AMRAP', minutos: 20, rondas: 0, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-pullup'], prescripcion: 'AMRAP 20 minutos:\n• 400 m carrera\n• Máximas repeticiones seguidas de Pull-ups (anota el total)' },
  { id: 'wod-angie', nombre: 'Angie', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 30, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-pullup', 'wod-ej-pushup', 'wod-ej-situp', 'wod-ej-squat'], prescripcion: 'Por tiempo (completa cada ejercicio antes de pasar al siguiente):\n• 100 Pull-ups\n• 100 Push-ups\n• 100 Sit-ups\n• 100 Squats' },
  { id: 'wod-eva', nombre: 'Eva', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 45, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 24, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-kb-swing', 'wod-ej-pullup'], prescripcion: '5 rondas por tiempo:\n• 800 m carrera\n• 30 Kettlebell swings\n• (Opcional Rx clásico: 30 Pull-ups)' },
  { id: 'wod-helen', nombre: 'Helen', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 15, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 24, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-kb-swing', 'wod-ej-pullup'], prescripcion: '3 rondas por tiempo:\n• 400 m carrera\n• 21 Kettlebell swings\n• 12 Pull-ups' },
  { id: 'wod-kelly', nombre: 'Kelly', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 35, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 9, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-box-jump', 'wod-ej-wall-ball'], prescripcion: '5 rondas por tiempo:\n• 400 m carrera\n• 30 Box jumps (cajón 24")\n• 30 Wall balls (balón a la pared)' },
  { id: 'wod-karen', nombre: 'Karen', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 15, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 9, chalecoDefecto: 0, ejercicios: ['wod-ej-wall-ball'], prescripcion: 'Por tiempo:\n• 150 Wall balls' },
  { id: 'wod-amanda', nombre: 'Amanda', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 20, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 60, chalecoDefecto: 0, ejercicios: ['wod-ej-muscleup', 'wod-ej-snatch'], prescripcion: 'Por tiempo (9-7-5):\n• Muscle-ups\n• Snatch' },
  { id: 'wod-jackie', nombre: 'Jackie', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 15, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 20, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-thruster', 'wod-ej-pullup'], prescripcion: 'Por tiempo:\n• 1000 m remo\n• 50 Thrusters (barra sola 20 kg)\n• 30 Pull-ups' },
  { id: 'wod-diane', nombre: 'Diane', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 12, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 100, chalecoDefecto: 0, ejercicios: ['wod-ej-deadlift', 'wod-ej-hspu'], prescripcion: 'Por tiempo (21-15-9):\n• Peso muerto (Deadlift)\n• Handstand push-ups' },
  { id: 'wod-fran', nombre: 'Fran', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 10, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 42.5, chalecoDefecto: 0, ejercicios: ['wod-ej-thruster', 'wod-ej-pullup'], prescripcion: 'Por tiempo (21-15-9):\n• Thrusters\n• Pull-ups' },
  { id: 'wod-elizabeth', nombre: 'Elizabeth', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 15, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 60, chalecoDefecto: 0, ejercicios: ['wod-ej-clean-jerk', 'wod-ej-ring-dips'], prescripcion: 'Por tiempo (21-15-9):\n• Cleans\n• Ring dips (fondos en anillas)' },
  { id: 'wod-nancy', nombre: 'Nancy', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 20, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 42.5, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-ohs'], prescripcion: '5 rondas por tiempo:\n• 400 m carrera\n• 15 Overhead squats' },
  { id: 'wod-lynne', nombre: 'Lynne', grupo: 'Girls', formato: 'Rondas + Descanso', minutos: 25, rondas: 5, descansoSeg: 180, rxDefecto: 'Rx', pesoDefecto: 80, chalecoDefecto: 0, ejercicios: ['wod-ej-bench', 'wod-ej-pullup'], prescripcion: '5 rondas a máximas repeticiones (descansa lo necesario):\n• Press Banca con tu peso corporal\n• Pull-ups' },
  { id: 'wod-isabel', nombre: 'Isabel', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 10, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 60, chalecoDefecto: 0, ejercicios: ['wod-ej-snatch'], prescripcion: 'Por tiempo:\n• 30 Snatches' },
  { id: 'wod-linda', nombre: 'Linda', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 35, rondas: 10, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 80, chalecoDefecto: 0, ejercicios: ['wod-ej-deadlift', 'wod-ej-bench', 'wod-ej-clean-jerk'], prescripcion: 'Por tiempo (10-9-8-7-6-5-4-3-2-1):\n• Deadlift (1,5x tu peso corporal; en tu guía pone 1/2)\n• Press Banca (1x tu peso corporal)\n• Clean (3/4 de tu peso corporal)' },
  { id: 'wod-grace', nombre: 'Grace', grupo: 'Girls', formato: 'AFAP / For Time', minutos: 10, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 60, chalecoDefecto: 0, ejercicios: ['wod-ej-clean-jerk'], prescripcion: 'Por tiempo:\n• 30 Clean and jerks' },

  // --- 21 HÉROES (THE HEROES) ---
  { id: 'wod-jt', nombre: 'JT', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 20, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-hspu', 'wod-ej-ring-dips', 'wod-ej-pushup'], prescripcion: 'Por tiempo (21-15-9):\n• Handstand push-ups\n• Fondos en anillas (Ring dips)\n• Push-ups' },
  { id: 'wod-michael', nombre: 'Michael', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 30, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-back-extension', 'wod-ej-situp'], prescripcion: '3 rondas por tiempo:\n• 800 m corriendo\n• 50 Back extensions (lumbares)\n• 50 Sit-ups' },
  { id: 'wod-tommy-v', nombre: 'Tommy V', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 30, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 52.5, chalecoDefecto: 0, ejercicios: ['wod-ej-thruster', 'wod-ej-rope'], prescripcion: 'Por tiempo:\n• 21 Thruster + 12 Rope climb (4 m)\n• 15 Thruster + 9 Rope climb\n• 9 Thruster + 6 Rope climb' },
  { id: 'wod-joshie', nombre: 'Joshie', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 25, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 18, chalecoDefecto: 0, ejercicios: ['wod-ej-kb-snatch', 'wod-ej-pullup'], prescripcion: '3 rondas por tiempo:\n• 21 Snatch con mancuerna (brazo derecho)\n• 21 Pull-ups\n• 21 Snatch con mancuerna (brazo izquierdo)\n• 21 Pull-ups' },
  { id: 'wod-badger', nombre: 'Badger', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 35, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 42.5, chalecoDefecto: 0, ejercicios: ['wod-ej-clean-jerk', 'wod-ej-pullup', 'wod-ej-run'], prescripcion: '3 rondas por tiempo:\n• 30 Squat clean\n• 30 Pull-ups\n• 800 m carrera' },
  { id: 'wod-daniel', nombre: 'Daniel', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 30, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 42.5, chalecoDefecto: 0, ejercicios: ['wod-ej-pullup', 'wod-ej-run', 'wod-ej-thruster'], prescripcion: 'Por tiempo:\n• 50 Pull-ups · 400 m carrera · 21 Thrusters\n• 800 m carrera\n• 21 Thrusters · 400 m carrera · 50 Pull-ups' },
  { id: 'wod-murph', nombre: 'Murph', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 60, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 10, ejercicios: ['wod-ej-run', 'wod-ej-pullup', 'wod-ej-pushup', 'wod-ej-squat'], prescripcion: 'Por tiempo (opcional chaleco 10 kg; puedes partir las reps en 20 rondas de 5-10-15):\n• 1 milla carrera (1,6 km)\n• 100 Pull-ups · 200 Push-ups · 300 Squats\n• 1 milla carrera (1,6 km)' },
  { id: 'wod-jason', nombre: 'Jason', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 35, rondas: 4, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-squat', 'wod-ej-muscleup'], prescripcion: 'Por tiempo:\n• 100 Squats · 5 Muscle-ups\n• 75 Squats · 10 Muscle-ups\n• 50 Squats · 15 Muscle-ups\n• 25 Squats · 20 Muscle-ups' },
  { id: 'wod-josh', nombre: 'Josh', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 25, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 42.5, chalecoDefecto: 0, ejercicios: ['wod-ej-ohs', 'wod-ej-pullup'], prescripcion: 'Por tiempo:\n• 21 Overhead squat + 42 Pull-ups\n• 15 Overhead squat + 30 Pull-ups\n• 9 Overhead squat + 18 Pull-ups' },
  { id: 'wod-mcghee', nombre: 'McGhee', grupo: 'Heroes', formato: 'AMRAP', minutos: 30, rondas: 0, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 100, chalecoDefecto: 0, ejercicios: ['wod-ej-deadlift', 'wod-ej-pushup', 'wod-ej-box-jump'], prescripcion: 'AMRAP 30 minutos:\n• 5 Deadlift\n• 13 Push-ups\n• 9 Box jumps (24")' },
  { id: 'wod-nate', nombre: 'Nate', grupo: 'Heroes', formato: 'AMRAP', minutos: 20, rondas: 0, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 32, chalecoDefecto: 0, ejercicios: ['wod-ej-muscleup', 'wod-ej-hspu', 'wod-ej-kb-swing'], prescripcion: 'AMRAP 20 minutos:\n• 2 Muscle-ups (tu hoja tenía errata «22»)\n• 4 Handstand push-ups\n• 8 Kettlebell swings' },
  { id: 'wod-griff', nombre: 'Griff', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 25, rondas: 1, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-run'], prescripcion: 'Por tiempo:\n• 800 m carrera\n• 400 m carrera hacia atrás\n• 800 m carrera\n• 400 m carrera hacia atrás' },
  { id: 'wod-ryan', nombre: 'Ryan', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 35, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-muscleup', 'wod-ej-burpee'], prescripcion: '5 rondas por tiempo:\n• 7 Muscle-ups\n• 21 Burpees' },
  { id: 'wod-erin', nombre: 'Erin', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 30, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 18, chalecoDefecto: 0, ejercicios: ['wod-ej-split-jerk', 'wod-ej-pullup'], prescripcion: '5 rondas por tiempo:\n• 15 Dumbbell split cleans (con mancuernas)\n• 21 Pull-ups' },
  { id: 'wod-mr-joshua', nombre: 'Mr. Joshua', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 30, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 110, chalecoDefecto: 0, ejercicios: ['wod-ej-run', 'wod-ej-situp', 'wod-ej-deadlift'], prescripcion: '5 rondas por tiempo:\n• 400 m carrera\n• 30 Sit-ups (GHD)\n• 15 Deadlift' },
  { id: 'wod-dt', nombre: 'DT', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 20, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 70, chalecoDefecto: 0, ejercicios: ['wod-ej-deadlift', 'wod-ej-hang-power-clean', 'wod-ej-split-jerk'], prescripcion: '5 rondas por tiempo:\n• 12 Deadlift\n• 9 Hang power clean\n• 6 Push jerk' },
  { id: 'wod-danny', nombre: 'Danny', grupo: 'Heroes', formato: 'AMRAP', minutos: 20, rondas: 0, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 52.5, chalecoDefecto: 0, ejercicios: ['wod-ej-box-jump', 'wod-ej-push-press', 'wod-ej-pullup'], prescripcion: 'AMRAP 20 minutos:\n• 30 Box jumps\n• 20 Push press\n• 30 Pull-ups' },
  { id: 'wod-hansen', nombre: 'Hansen', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 30, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 32, chalecoDefecto: 0, ejercicios: ['wod-ej-kb-swing', 'wod-ej-burpee', 'wod-ej-ghd-situp'], prescripcion: '5 rondas por tiempo:\n• 30 Kettlebell swings\n• 30 Burpees\n• 30 Sit-ups (GHD)' },
  { id: 'wod-tyler', nombre: 'Tyler', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 30, rondas: 5, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 42.5, chalecoDefecto: 0, ejercicios: ['wod-ej-muscleup', 'wod-ej-sdhp'], prescripcion: '5 rondas por tiempo:\n• 7 Muscle-ups\n• 21 Sumo deadlift high pull' },
  { id: 'wod-stephen', nombre: 'Stephen', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 35, rondas: 6, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 42.5, chalecoDefecto: 0, ejercicios: ['wod-ej-ghd-situp', 'wod-ej-back-extension', 'wod-ej-knees-to-elbows', 'wod-ej-deadlift'], prescripcion: 'Por tiempo (30-25-20-15-10-5):\n• Sit-ups (GHD)\n• Back extension\n• Knees to elbows (rodillas a codos)\n• Deadlift (en tu guía pone 40)' },
  { id: 'wod-garrett', nombre: 'Garrett', grupo: 'Heroes', formato: 'AFAP / For Time', minutos: 25, rondas: 3, descansoSeg: 0, rxDefecto: 'Rx', pesoDefecto: 0, chalecoDefecto: 0, ejercicios: ['wod-ej-squat', 'wod-ej-hspu', 'wod-ej-pullup'], prescripcion: '3 rondas por tiempo:\n• 75 Squats\n• 25 Ring Handstand push-up (puedes escalar a HSPU en pared o flexiones en pica)\n• 25 Pull-ups' }
];
