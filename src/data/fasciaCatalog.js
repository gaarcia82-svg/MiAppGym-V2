/**
 * Catalogo de datos predeterminados de fasciaCatalog; lo importan los dominios o funcionalidades relacionados y no guarda datos del usuario.
 */
// ============================================================================
// FASCIA_DATOS.JS - Base de Datos de Liberación Miofascial y Cadenas
// Fuentes integradas:
//   - Estiramientos de Cadenas Musculares (Jorge Ramón Gomaríz)
//   - Las Cadenas Musculares Tomos I, IV, V y VI (Léopold y Michèle Busquet)
//   - Método G.D.S. Cadenas Antero-Laterales (Philippe Campignion)
//   - Fascia, Function, and Medical Applications (Lesondak, Stecco, Schleip, Baar)
//   - Fascia Training: A Whole-System Approach (Parisi, Myers, McGill, Wright)
//   - Músculos y Fascias (Anatomía descriptiva del miembro inferior)
// ============================================================================

// --- 1. CATÁLOGO DE PRÁCTICAS (65 GOMARÍZ + 15 COMPLEMENTARIAS) ---
export const FASCIA_PRACTICAS = [
  // ================= BLOQUE A: LAS 65 PRÁCTICAS DE GOMARÍZ =================
  {
    id: 'gom-01',
    num: 1,
    nombre: 'Práctica 1 · Cuádriceps boca abajo con retroversión',
    cadena: 'Cadena Anterior / Extensión',
    zona: 'Pierna Anterior',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca abajo con la cabeza girada hacia el lado contrario al que vas a estirar y ese brazo semiflexionado delante de la cara.',
      'Con la mano del mismo lado, sujeta el empeine o tobillo.',
      'ANTES de tirar del talón hacia el glúteo, bascula la pelvis hacia atrás (retroversión pélvica) acercando las ingles y el pubis al suelo para proteger la zona lumbar.',
      'Manteniendo el pubis pegado al suelo, acerca suavemente el talón hacia la nalga hasta notar un estiramiento limpio en la parte delantera del muslo.'
    ],
    respiracion: 'Respira tranquilo por la nariz y suelta el aire largo por la boca evitando arquear la zona lumbar.',
    variantes: 'Si no llegas al pie con la mano, rodea el tobillo con una cinta o cinturón.'
  },
  {
    id: 'gom-02',
    num: 2,
    nombre: 'Práctica 2 · Media luna boca abajo (Costado)',
    cadena: 'Cadena Cruzada / Lateral (AL-PL)',
    zona: 'Tronco y Costado',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca abajo con las piernas juntas y estiradas.',
      'Extiende un brazo por encima de la cabeza apoyado en el suelo y deja el otro brazo relajado a lo largo del cuerpo.',
      'Desplaza ambas piernas juntas hacia el lado contrario del brazo estirado, dibujando una media luna con todo el cuerpo.',
      'Busca crear espacio suave entre la mano de arriba y el pie del mismo lado sin levantar la cadera del suelo.'
    ],
    respiracion: 'Dirige la inspiración hacia las costillas del lado abierto y suelta el aire despacio como un suspiro.',
    variantes: 'Puedes cruzar el tobillo exterior por encima del otro para fijar mejor la pelvis.'
  },
  {
    id: 'gom-03',
    num: 3,
    nombre: 'Práctica 3 · Desperezo del gato en el suelo',
    cadena: 'Cadena Posterior y Brazos',
    zona: 'Espalda y Hombros',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Colócate a cuatro patas (cuadrupedia) con los dedos gordos de los pies juntos y las rodillas ligeramente separadas para dejar espacio al abdomen.',
      'Desliza las manos hacia delante por el suelo mientras llevas los glúteos hacia los talones.',
      'Deja caer el peso de la cabeza hacia el suelo (apoyando la frente si llegas) relajando por completo la nuca.',
      'Estira suavemente los brazos hasta la punta de los dedos, como si quisieras sacar las uñas igual que un gato al desperezarse.'
    ],
    respiracion: 'Siente cómo la respiración ensancha la espalda baja y separa las costillas por detrás.',
    variantes: 'Si molestan las rodillas o empeines, coloca una manta doblada debajo.'
  },
  {
    id: 'gom-04',
    num: 4,
    nombre: 'Práctica 4 · Desperezo lateral unilateral',
    cadena: 'Cadena Cruzada / Dorsal Ancho',
    zona: 'Espalda y Costado',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Parte de la posición de la Práctica 3 (sentado hacia los talones).',
      'Flexiona un brazo y apoya la frente sobre el dorso de esa mano.',
      'Estira el otro brazo hacia delante y desplaza ligeramente el tronco y esa mano hacia el lado contrario aprovechando el agarre del suelo.'
    ],
    respiracion: 'Lleva el aire hacia el costado estirado sintiendo cómo se abren los espacios entre costillas (espacios intercostales).',
    variantes: 'Gira ligeramente la palma de la mano estirada hacia arriba o hacia abajo para variar la tensión en el hombro.'
  },
  {
    id: 'gom-05',
    num: 5,
    nombre: 'Práctica 5 · Cadena posterior pierna tumbado (Manos en muslo)',
    cadena: 'Cadena Posterior / Estática',
    zona: 'Cadena Posterior',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con ambas piernas flexionadas y los pies apoyados en el suelo.',
      'Entrelaza las manos por detrás de un muslo y acércalo suavemente hacia el pecho.',
      'Sin separar el sacro del suelo, extiende esa pierna hacia el techo buscando alinear el talón con la cadera.',
      'Tira de los dedos del pie hacia ti (flexión dorsal) manteniendo la pierna en su eje (cadera, centro de rodilla y segundo dedo del pie en línea).'
    ],
    respiracion: 'Alarga cada exhalación por la boca dejando que el isquion (hueso del glúteo) pese hacia el suelo.',
    variantes: 'Si te tiembla mucho la pierna o se despega el sacro, flexiona ligeramente la rodilla.'
  },
  {
    id: 'gom-06',
    num: 6,
    nombre: 'Práctica 6 · Cadena posterior pierna con cinta en antepié',
    cadena: 'Cadena Posterior / Estática',
    zona: 'Cadena Posterior',
    material: 'Cinta / Cinturón',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 120,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y pasa una cinta o cinturón por la almohadilla del antepié (base de los dedos).',
      'Sujeta ambos extremos de la cinta con los codos apoyados en el suelo para no tensar los hombros.',
      'Extiende la pierna hacia la vertical alineando talón y cadera, manteniendo el isquion pesado hacia el suelo.'
    ],
    respiracion: 'Exhala largo en suspiro; en cada soltada de aire permite que el talón empuje un milímetro más hacia el techo.',
    variantes: 'Si mantienes bien el sacro apoyado, puedes deslizar y estirar suavemente la otra pierna en el suelo.'
  },
  {
    id: 'gom-07',
    num: 7,
    nombre: 'Práctica 7 · Ovillo global en descarga (Automasaje espinal)',
    cadena: 'Cadena Posterior / Neuromeníngea',
    zona: 'Espalda y Cuello',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba, lleva ambas rodillas hacia el pecho y rodéalas con un brazo.',
      'Coloca la otra mano detrás de la cabeza para sostener su peso sin que trabaje el cuello.',
      'Acerca suavemente la frente hacia las rodillas mientras la mano de la nuca alarga el cuello (nuca larga).'
    ],
    respiracion: 'Respira profundo hacia la columna dorsal y lumbar; el propio movimiento respiratorio masajea las vértebras.',
    variantes: 'Apoya la espalda muy despacio al terminar y observa cómo cambia el contacto con el suelo.'
  },
  {
    id: 'gom-08',
    num: 8,
    nombre: 'Práctica 8 · Liberación de psoas con tubo bajo el sacro',
    cadena: 'Cadena Anterior / Flexión',
    zona: 'Cadera y Psoas',
    material: 'Tubo / Rodillo (9 cm)',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 120,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y coloca un tubo de unos 9 cm de diámetro (envuelto en una toalla) justo debajo del sacro, nunca en las lumbares.',
      'Acerca una rodilla hacia el pecho sujetándola con ambas manos para fijar la pelvis en retroversión.',
      'Desliza el otro pie por el suelo hasta extender esa pierna por completo, proyectando el talón y los dedos lejos ("sacar los dedos por el calcetín").'
    ],
    respiracion: 'Suspiro largo relajando la ingle del lado estirado.',
    variantes: 'Para cambiar de lado, recoge primero la pierna estirada arrastrando el talón por el suelo antes de soltar la otra.'
  },
  {
    id: 'gom-09',
    num: 9,
    nombre: 'Práctica 9 · Torsión suave en descarga por gravedad',
    cadena: 'Cadenas Cruzadas (CCA / CCP)',
    zona: 'Tronco y Pelvis',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y los pies apoyados.',
      'Deja caer ambas piernas juntas hacia un lado por su propio peso (gravedad).',
      'Gira la cabeza y lleva los brazos suavemente hacia el lado contrario.'
    ],
    respiracion: 'Deja que la respiración recorra en diagonal desde el hombro abierto hasta la cadera contraria.',
    variantes: 'Puedes sujetar un codo con la mano contraria y tirar suavemente para liberar la zona de la escápula.'
  },
  {
    id: 'gom-10',
    num: 10,
    nombre: 'Práctica 10 · Bombeo de los discos intervertebrales',
    cadena: 'Cadena Posterior y Estática',
    zona: 'Columna Global',
    material: 'Sin material',
    tipo: 'Descompresión en descarga',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 180,
    pasos: [
      'Túmbate boca arriba con piernas flexionadas. Acerca las rodillas al pecho hasta notar que el sacro resbala hacia abajo y vuelve a apoyar los pies uno a uno sin arquear lumbares.',
      'Cruza los brazos sobre el pecho, busca con las manos las costillas bajas por detrás y deslízalas hacia la cabeza alternando ambos lados para alargar el tórax en el suelo.',
      'Toma la cabeza con ambas manos (cuello totalmente relajado), elévala un centímetro y apóyala más lejos creando espacio (nuca larga).'
    ],
    respiracion: 'Mantén la posición varios minutos respirando en calma; el suelo antideslizante sostiene la tracción longitudinal que rehidrata los discos.',
    variantes: 'Esta postura sirve de "preinstalación" para muchas otras prácticas globales.'
  },
  {
    id: 'gom-11',
    num: 11,
    nombre: 'Práctica 11 · Cuclillas profundas de descarga (Malasana)',
    cadena: 'Cadena Posterior y Apertura Pelvis',
    zona: 'Cadera, Lumbar y Tobillos',
    material: 'Taco de madera (opcional)',
    tipo: 'Estiramiento funcional',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Preparación: en cuclillas bajas, apoya una mano en el suelo y usa el otro brazo para abrir suavemente una rodilla hacia fuera; luego cambia de lado.',
      'Posición completa: baja la pelvis entre los talones dejando que la columna lumbar se redondee y descanse.'
    ],
    respiracion: 'Respira hacia el bajo vientre y el suelo pélvico permitiendo que la pelvis pese hacia la tierra.',
    variantes: 'Si te caes hacia atrás, coloca un taco o libro bajo los talones, o apoya las manos delante. Variante avanzada: manos detrás de la cabeza dejando caer su peso.'
  },
  {
    id: 'gom-12',
    num: 12,
    nombre: 'Práctica 12 · Antebrazo y palma en cuadrupedia',
    cadena: 'Cadena Anterior del Brazo / AL',
    zona: 'Brazos y Manos',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 60,
    pasos: [
      'Colócate en cuadrupedia (a cuatro patas) con las manos debajo de los hombros.',
      'Gira ambas manos hacia fuera (rotación externa) hasta que los dedos apunten hacia tus rodillas y apoya toda la palma en el suelo.',
      'Regula la intensidad desplazando el peso del cuerpo ligeramente hacia atrás (más intenso) o hacia delante (más suave).'
    ],
    respiracion: 'Exhala largo relajando los hombros lejos de las orejas y manteniendo los codos estirados sin bloquearlos con violencia.',
    variantes: 'Puedes hacerlo de una mano en una mano si hay mucha rigidez por agarres de BJJ o teclado.'
  },
  {
    id: 'gom-13',
    num: 13,
    nombre: 'Práctica 13 · Planta del pie y dedos apoyados de rodillas',
    cadena: 'Cadena Posterior / Plantar',
    zona: 'Pies y Tobillos',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 60,
    pasos: [
      'Arrodíllate en el suelo apoyando las yemas y almohadillas de los dedos de los pies doblados hacia delante.',
      'Deja caer progresivamente el peso de los glúteos hacia los talones.',
      'Fase 1: mantén los talones juntos para focalizar el estiramiento en el 1º y 2º dedo.',
      'Fase 2: separa los talones para llevar el estiramiento hacia los dedos externos y toda la fascia plantar.'
    ],
    respiracion: 'Suspiro lento sin apretar la mandíbula; regula la carga apoyando más o menos peso en las manos delante.',
    variantes: 'Empuja ligeramente con las manos contra el suelo para profundizar en el arco plantar.'
  },
  {
    id: 'gom-14',
    num: 14,
    nombre: 'Práctica 14 · Pectoral mayor en varios ángulos con bastón',
    cadena: 'Cadena Anterior / Cierre (AL-AM)',
    zona: 'Pecho y Hombros',
    material: 'Bastón (1 m)',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas. Sujeta los extremos de un bastón de 1 metro cruzado sobre el pecho.',
      'Extiende un brazo en diagonal hacia arriba y hacia el lado, mientras la otra mano empuja suavemente el bastón hacia esa mano para abrir el pecho.',
      'Deja caer ambas piernas flexionadas hacia el lado contrario del brazo extendido.'
    ],
    respiracion: 'Prolonga la exhalación haciendo descender las costillas del lado abierto.',
    variantes: 'Cambia el ángulo del brazo (más alto, medio o en cruz) para estirar las distintas fibras del pectoral mayor.'
  },
  {
    id: 'gom-15',
    num: 15,
    nombre: 'Práctica 15 · Escuadra en la pared (Cadena posterior global)',
    cadena: 'Cadena Posterior / Estática',
    zona: 'Cuerpo Completo',
    material: 'Pared',
    tipo: 'Postura global en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 240,
    pasos: [
      'Siéntate de lado pegado a la pared y gira para subir ambas piernas estiradas apoyadas en la pared mientras tumbas la espalda en el suelo.',
      'Ajusta la distancia de los glúteos a la pared para que el sacro quede totalmente apoyado en el suelo sin levantarse.',
      'Coloca la cabeza en "nuca larga", tira de los pies hacia ti (flexión dorsal) manteniendo las plantas paralelas y dirige los isquiones hacia el suelo.'
    ],
    respiracion: 'Exhala largo por la boca como empañando un cristal, bajando las costillas en cada ciclo.',
    variantes: 'Opción 1: brazos en cruz subiendo por el suelo. Opción 2: extensión de muñecas. Opción 3: flexionar un poco rodillas y rotarlas hacia fuera si tienden a meterse hacia dentro.'
  },
  {
    id: 'gom-16',
    num: 16,
    nombre: 'Práctica 16 · Trapecio superior con piernas en pared',
    cadena: 'Cadena Lateral / PL',
    zona: 'Cuello y Hombros',
    material: 'Pared',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y los pies apoyados en la pared.',
      'Extiende un brazo en el suelo cerca del tronco proyectando la mano hacia la pared.',
      'Con la otra mano en la cabeza, inclina y rota suavemente el cuello hacia el lado contrario al brazo estirado.'
    ],
    respiracion: 'Exhala despacio dejando que el hombro estirado baje hacia el suelo.',
    variantes: 'Gira la palma del brazo estirado hacia arriba para aumentar la tensión fascial.'
  },
  {
    id: 'gom-17',
    num: 17,
    nombre: 'Práctica 17 · Separación de escápulas ("Romper la camiseta")',
    cadena: 'Cadena Posterior / Dorsal',
    zona: 'Espalda Alta y Escápulas',
    material: 'Sin material',
    tipo: 'Estiramiento respiratorio',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 75,
    pasos: [
      'Sentado sobre los talones (o en una silla), cruza ambos brazos por delante del pecho sujetando tus escápulas (paletillas) con las manos.',
      'Redondea la espalda apoyando los codos sobre los muslos y deja que la cabeza cuelgue relajada hacia el suelo.'
    ],
    respiracion: 'Al inspirar profundamente hacia la espalda alta, tracciona suavemente con las manos separando las escápulas como si quisieras "romper la camiseta" por detrás.',
    variantes: 'Cambia el cruce de los brazos (el que estaba arriba pasa abajo) a mitad del tiempo.'
  },
  {
    id: 'gom-18',
    num: 18,
    nombre: 'Práctica 18 · Automasaje costal y estiramiento del diafragma',
    cadena: 'Cadena Visceral / Inspiradora',
    zona: 'Diafragma y Abdomen',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 120,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y la cabeza apoyada cómoda.',
      'Preparación: desliza las yemas de los dedos lentamente desde el centro (apófisis xifoides) hacia fuera siguiendo todo el reborde costal inferior, directamente sobre la piel.',
      'Estiramiento: introduce suavemente los dedos por debajo del reborde de las costillas y tracciona hacia fuera y arriba ampliando su diámetro.'
    ],
    respiracion: 'Mantén la apertura suave de las costillas mientras alargas al máximo la exhalación en suspiro.',
    variantes: 'Hazlo primero un lado y luego el otro si notas más rigidez en un hipocondrio.'
  },
  {
    id: 'gom-19',
    num: 19,
    nombre: 'Práctica 19 · Apertura de pecho con pelota bajo escápula',
    cadena: 'Cadena Anterior / Cierre (AL-AM)',
    zona: 'Hombros y Pecho',
    material: 'Pelota de espuma',
    tipo: 'Autoliberación y estiramiento',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 120,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y coloca una pelota de espuma (~10 cm) entre una escápula y el suelo, dejando el hombro al aire.',
      'Extiende ese brazo en su eje (hombro-codo-tercer dedo) y ve separándolo del tronco en pequeños trayectos por el suelo.',
      'Al llegar a 90° (en cruz), deja caer suavemente las piernas y la cabeza hacia el lado contrario mientras sigues subiendo el brazo.'
    ],
    respiracion: 'Suspiro largo ayudando con la otra mano a bajar las costillas en cada exhalación.',
    variantes: 'Extiende la muñeca hacia atrás o apoya la pierna del mismo lado estirada sobre un taburete.'
  },
  {
    id: 'gom-20',
    num: 20,
    nombre: 'Práctica 20 · Retroversión activa + Nuca larga',
    cadena: 'Cadena Posterior / Recta',
    zona: 'Columna Global',
    material: 'Sin material',
    tipo: 'Estiramiento activo en descarga',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas. Empuja suavemente con las plantas de los pies contra el suelo para llevar la pelvis a retroversión (acercar lumbares al suelo).',
      'Sujeta la cabeza con ambas manos, elévala ligeramente sin esfuerzo del cuello y tira suave hacia arriba haciendo "nuca larga" mientras juntas los codos.'
    ],
    respiracion: 'Coordina la tracción suave de ambos extremos (pelvis y cabeza) durante toda la exhalación y descansa al inspirar.',
    variantes: 'Realiza 5-6 ciclos lentos descansando entre cada repetición.'
  },
  {
    id: 'gom-21',
    num: 21,
    nombre: 'Práctica 21 · Nuca larga + Elevación de una pierna',
    cadena: 'Cadena Posterior / Cruzada',
    zona: 'Columna y Piernas',
    material: 'Sin material',
    tipo: 'Estiramiento activo en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Parte de la posición de la Práctica 20 (manos sosteniendo la cabeza en nuca larga y pelvis estable).',
      'Durante la exhalación, eleva una pierna hacia la vertical alineando el talón con la cadera y tirando del pie hacia ti.'
    ],
    respiracion: 'Exhala largo al subir el talón y baja la pierna despacio al inspirar.',
    variantes: 'Mantén una ligera flexión de rodilla si sientes demasiada tensión lumbar.'
  },
  {
    id: 'gom-22',
    num: 22,
    nombre: 'Práctica 22 · Posición de sirena inclinada (Glúteo y piramidal)',
    cadena: 'Cadena Lateral / Apertura (PL)',
    zona: 'Cadera y Glúteos',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Siéntate en el suelo con una pierna flexionada por delante de ti y la otra flexionada hacia el costado (posición 90/90).',
      'Inclina el tronco hacia delante orientando el esternón hacia la rodilla delantera y apoya la frente sobre tus manos o en el suelo.'
    ],
    respiracion: 'Respira profundamente hacia la cadera y el glúteo de la pierna adelantada.',
    variantes: 'Extiende hacia delante el brazo contrario a la pierna adelantada para sumar estiramiento dorsal.'
  },
  {
    id: 'gom-23',
    num: 23,
    nombre: 'Práctica 23 · Compás de piernas en descarga (Aductores)',
    cadena: 'Cadena Anterior / Cierre',
    zona: 'Cadera e Ingles',
    material: 'Pared / Sofá o soportes',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 180,
    pasos: [
      'Túmbate boca arriba frente a la pared (o frente al asiento de un sofá/cama) con el sacro bien apoyado en el suelo.',
      'Abre ambas piernas en compás (V) hasta notar un estiramiento suave en la cara interna de los muslos, sin llegar nunca a sensación de quemazón.',
      'Apoya los muslos en dos taburetes/cojines o deja que los talones descansen sobre el asiento del sofá para que no haya esfuerzo muscular.'
    ],
    respiracion: 'Exhala largo dirigiendo los isquiones hacia el suelo.',
    variantes: 'Para salir, recoge una pierna tras otra flexionando las rodillas antes de bajar.'
  },
  {
    id: 'gom-24',
    num: 24,
    nombre: 'Práctica 24 · Bombeo con toalla en suboccipitales',
    cadena: 'Cadena Posterior / Suboccipital',
    zona: 'Cuello y Cráneo',
    material: 'Toalla enrollada',
    tipo: 'Descompresión en descarga',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 180,
    pasos: [
      'Enrolla firmemente una toalla de lavabo y colócala justo en la base del cráneo (suboccipitales) tras realizar la preinstalación de bombeo (Práctica 10).',
      'Fase 1: mantén las piernas flexionadas y la nuca larga sobre el rulo de toalla unos minutos.',
      'Fase 2 (opcional): extiende brazos arriba en el suelo y desliza las piernas hasta estirarlas, alternando flexión dorsal y plantar de pies.'
    ],
    respiracion: 'Respiración lenta y silenciosa; ideal para descargar tensión visual y cervical.',
    variantes: 'Si notas demasiada presión en la nuca, desenrolla una vuelta de la toalla.'
  },
  {
    id: 'gom-25',
    num: 25,
    nombre: 'Práctica 25 · Descenso esternal y cadena inspiradora',
    cadena: 'Cadena Anterior / Inspiradora',
    zona: 'Tórax y Cuello',
    material: 'Toalla enrollada',
    tipo: 'Estiramiento respiratorio',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Sobre la posición de bombeo con la toalla bajo la nuca (Práctica 24), apoya ambas manos planas sobre la parte alta del esternón.',
      'Durante cada exhalación larga por la boca, acompaña suavemente con las manos el descenso del esternón y las costillas altas.'
    ],
    respiracion: 'Al inspirar deja subir el pecho libremente; al exhalar vacía a fondo. Opcional: inspira manteniendo suave el esternón abajo para estirar los escalenos.',
    variantes: 'Puedes hacerlo también sin la toalla.'
  },
  {
    id: 'gom-26',
    num: 26,
    nombre: 'Práctica 26 · Trapecio superior sobre toalla enrollada',
    cadena: 'Cadena Lateral / PL',
    zona: 'Cuello y Hombros',
    material: 'Toalla enrollada',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Manteniendo la toalla enrollada en la base del cráneo, extiende un brazo en el suelo en rotación externa (palma arriba) creciendo hacia los dedos.',
      'Sin despegar la cabeza de la toalla, inclínala y rótala suavemente hacia el lado contrario al brazo estirado.'
    ],
    respiracion: 'Suspiro largo dejando caer el hombro hacia el suelo.',
    variantes: 'Prueba distintos ángulos de apertura del brazo (30°, 45°).'
  },
  {
    id: 'gom-27',
    num: 27,
    nombre: 'Práctica 27 · Torsión cruzada con brazo en diagonal',
    cadena: 'Cadenas Cruzadas (CCA / CCP)',
    zona: 'Tronco y Cadera',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con una pierna estirada y flexiona la otra.',
      'Con la mano contraria, cruza la rodilla flexionada por encima de la pierna estirada sin que se despegue la pelvis del suelo.',
      'Extiende el otro brazo en diagonal hacia arriba y hacia el lado conectando la mano con la rodilla cruzada.'
    ],
    respiracion: 'Al exhalar desciende las costillas del lado del brazo extendido.',
    variantes: 'Gira la palma de la mano extendida hacia abajo y lleva la mirada hacia esa mano.'
  },
  {
    id: 'gom-28',
    num: 28,
    nombre: 'Práctica 28 · Paloma en el suelo (Psoas y glúteo)',
    cadena: 'Cadena Anterior y Posterior',
    zona: 'Cadera y Glúteos',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Desde sentado con una pierna flexionada delante y otra al lado, despliega la pierna trasera estirada hacia atrás orientando la cara anterior del muslo hacia el suelo.',
      'Inclina el tronco hacia delante apoyando el pecho sobre la pierna flexionada y la frente sobre tus manos.'
    ],
    respiracion: 'Respira amplio soltando la tensión de ambas caderas.',
    variantes: 'Extiende hacia delante el brazo del mismo lado de la pierna trasera para estirar toda la línea anterior.'
  },
  {
    id: 'gom-29',
    num: 29,
    nombre: 'Práctica 29 · Estiramiento lateral sobre la costura del chándal',
    cadena: 'Cadena Lateral / Cruzada',
    zona: 'Tronco y Costado',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate completamente de costado ("sobre la costura del pantalón") con el brazo inferior estirado bajo la cabeza y las piernas alineadas.',
      'Extiende el brazo superior por encima de la cabeza buscando acercar su palma a la palma de abajo, manteniendo la escápula libre.'
    ],
    respiracion: 'Abre todo el costado superior con cada inspiración tranquila.',
    variantes: 'Si cuesta mantener el equilibrio de lado, flexiona muy ligeramente la pierna de abajo.'
  },
  {
    id: 'gom-30',
    num: 30,
    nombre: 'Práctica 30 · Pierna extendida al frente tumbado de costado',
    cadena: 'Cadena Posterior / Lateral',
    zona: 'Cadena Posterior',
    material: 'Cinta / Cinturón (opcional)',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate de costado sobre el brazo inferior extendido y apoya la mano superior delante del pecho para estabilizarte.',
      'Lleva la pierna de arriba estirada hacia el frente (a 90° respecto al tronco o donde llegues sin redondear lumbar) y tira de la punta del pie hacia ti.'
    ],
    respiracion: 'Exhala largo sintiendo el estiramiento en el glúteo e isquiotibial lateral.',
    variantes: 'Usa una cinta alrededor del pie para sostener la pierna sin esfuerzo.'
  },
  {
    id: 'gom-31',
    num: 31,
    nombre: 'Práctica 31 · "La cabeza debajo del ala" (Torsión costal)',
    cadena: 'Cadenas Cruzadas / Dorsal',
    zona: 'Espalda Alta y Cuello',
    material: 'Toalla doblada (opcional)',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'De costado con el brazo inferior extendido, flexiona la pierna de arriba a 90° en cadera y rodilla apoyándola delante.',
      'Deja caer el pecho hacia el suelo y proyecta la cabeza hacia delante apoyando la oreja en el suelo por debajo del brazo estirado.'
    ],
    respiracion: 'Observa cómo se expande la zona dorsal entre los omóplatos al respirar.',
    variantes: 'Coloca una toalla doblada bajo la cabeza si notas tensión en el hombro o cuello.'
  },
  {
    id: 'gom-32',
    num: 32,
    nombre: 'Práctica 32 · Combinación pierna al frente + cabeza bajo el ala',
    cadena: 'Cadena Posterior y Cruzada',
    zona: 'Cuerpo Completo',
    material: 'Sin material',
    tipo: 'Estiramiento global',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Combina las Prácticas 30 y 31: tumbado de costado con la pierna superior extendida al frente y pie hacia ti, proyecta el tronco y la cabeza debajo del brazo inferior.'
    ],
    respiracion: 'Respiración profunda y pausada manteniendo ambos extremos en calma.',
    variantes: 'Realiza primero la Práctica 30 y 31 por separado antes de juntarlas.'
  },
  {
    id: 'gom-33',
    num: 33,
    nombre: 'Práctica 33 · Tienda de campaña global (Brazos + Rana en suelo)',
    cadena: 'Cadena Anterior / Cierre Global',
    zona: 'Cuerpo Completo',
    material: 'Sin material',
    tipo: 'Postura global en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 240,
    pasos: [
      'Parte de la "posición de bombeo" (Práctica 10) como mástil central.',
      'Junta las plantas de los pies dejando caer las rodillas hacia fuera sin arquear lumbares, y desliza los pies hacia abajo por etapas.',
      'Al mismo tiempo, abre los brazos en el suelo con palmas arriba (hombros en rotación externa) y deslízalos hacia arriba por etapas sin despegarlos del suelo.'
    ],
    respiracion: 'Cada 3-4 respiraciones en suspiro largo, desliza un centímetro más los brazos o los pies manteniendo el sacro apoyado.',
    variantes: 'Puedes trabajar primero solo los brazos, luego solo las piernas y finalmente ambos juntos.'
  },
  {
    id: 'gom-34',
    num: 34,
    nombre: 'Práctica 34 · Gemelos y sóleo en plano inclinado',
    cadena: 'Cadena Posterior',
    zona: 'Pierna Posterior',
    material: 'Plano inclinado / Libro',
    tipo: 'Estiramiento en carga suave',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Coloca los antepiés sobre una cuña o tabla inclinada apoyando los talones en el suelo.',
      'Mantén las rodillas alineadas (sin hiperextenderlas hacia atrás) y el tronco erguido.'
    ],
    respiracion: 'Respira tranquilo dejando que el peso caiga equilibrado hacia los talones.',
    variantes: 'Flexiona ligeramente las rodillas para focalizar el estiramiento en el sóleo profundo.'
  },
  {
    id: 'gom-35',
    num: 35,
    nombre: 'Práctica 35 · Escuadra apoyado en mesa (Cadena posterior)',
    cadena: 'Cadena Posterior',
    zona: 'Espalda y Piernas',
    material: 'Mesa',
    tipo: 'Estiramiento en descarga parcial',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'De pie frente a una mesa, apoya los antebrazos o manos sobre ella doblando el tronco desde las caderas hasta dejar la espalda plana.',
      'Mantén una ligera flexión de rodillas (en su eje, sin que roten hacia dentro), proyecta los isquiones hacia atrás/arriba y alarga los dedos de los pies sin agarrarte al suelo.'
    ],
    respiracion: 'Exhala largo bajando las costillas sin hundir la zona lumbar.',
    variantes: 'Puedes apoyar la frente sobre los brazos cruzados o extender los brazos adelante con palmas arriba.'
  },
  {
    id: 'gom-36',
    num: 36,
    nombre: 'Práctica 36 · Tríceps y cadena posterior del brazo en suelo',
    cadena: 'Cadena Posterior del Brazo',
    zona: 'Brazos y Hombros',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y eleva un brazo junto a la cabeza.',
      'Flexiona ese codo pasando el antebrazo por detrás de la cabeza.',
      'Con la otra mano sujeta los dedos de esa mano y tracciona suavemente.'
    ],
    respiracion: 'Siente la expansión en la axila y las costillas superiores al inspirar.',
    variantes: 'Si no llegas detrás de la cabeza, apoya el antebrazo sobre la frente.'
  },
  {
    id: 'gom-37',
    num: 37,
    nombre: 'Práctica 37 · Media luna boca arriba (Apertura lateral)',
    cadena: 'Cadena Lateral / Cruzada',
    zona: 'Tronco y Costado',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba, flexiona una pierna y ábrela hacia un lado.',
      'Desplaza la otra pierna (estirada) hacia el mismo lado de la pierna abierta.',
      'Extiende el brazo contrario junto a la cabeza arqueando suavemente el tronco en media luna supina.'
    ],
    respiracion: 'Lleva el aire hacia todo el costado abierto manteniendo ambas escápulas en el suelo.',
    variantes: 'Quédate unos segundos en el centro al terminar para notar la diferencia entre ambos lados.'
  },
  {
    id: 'gom-38',
    num: 38,
    nombre: 'Práctica 38 · Media luna supina + Tríceps',
    cadena: 'Cadena Lateral y Brazo',
    zona: 'Tronco y Brazos',
    material: 'Sin material',
    tipo: 'Estiramiento global',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Adopta la media luna boca arriba de la Práctica 37 y añade la flexión del codo por detrás de la cabeza tirando suavemente de los dedos (Práctica 36).'
    ],
    respiracion: 'Suspiro largo conectando el estiramiento desde el codo hasta el pie.',
    variantes: 'Mantén la cabeza centrada sin forzar el cuello.'
  },
  {
    id: 'gom-39',
    num: 39,
    nombre: 'Práctica 39 · Extensión de brazos con pies en pared',
    cadena: 'Cadena Anterior / Dorsal Ancho',
    zona: 'Espalda y Brazos',
    material: 'Pared',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con las piernas flexionadas y los pies apoyados en la pared.',
      'Extiende ambos brazos por encima de la cabeza en el suelo haciéndolos crecer mientras vacías el tórax.'
    ],
    respiracion: 'Exhala largo bajando las costillas para evitar que la espalda lumbar se arquee al subir los brazos.',
    variantes: 'Entrelaza los dedos girando palmas hacia fuera, o hazlo con un solo brazo mientras la otra mano ayuda a bajar las costillas.'
  },
  {
    id: 'gom-40',
    num: 40,
    nombre: 'Práctica 40 · Rana profunda contra la pared (Pelvis y periné)',
    cadena: 'Cadena Anterior / Cierre',
    zona: 'Cadera e Ingles',
    material: 'Pared',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 150,
    pasos: [
      'Acércate todo lo posible a la pared boca arriba (sin que el sacro se despegue del suelo) y apoya los pies altos.',
      'Separa todo lo que puedas los pies y deja caer las rodillas hacia fuera respetando tus límites.'
    ],
    respiracion: 'Lleva una respiración suave y profunda hacia el bajo vientre y el suelo pélvico (periné).',
    variantes: 'Para salir, junta primero las rodillas con ayuda de las manos y descansa un momento antes de girar de lado.'
  },
  {
    id: 'gom-41',
    num: 41,
    nombre: 'Práctica 41 · Brazos en candelabro en suelo (Pectoral menor)',
    cadena: 'Cadena Anterior / Inspiradora',
    zona: 'Hombros y Pecho',
    material: 'Pared',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 120,
    pasos: [
      'Túmbate boca arriba con las plantas de los pies apoyadas en la pared y el sacro pesado en el suelo.',
      'Abre los brazos en cruz y flexiona los codos a 90° (posición de candelabro), dejando que los antebrazos y dorsos de las manos busquen el suelo progresivamente.'
    ],
    respiracion: 'Exhala largo en suspiro haciendo descender el esternón y las costillas; no fuerces las muñecas contra el suelo si aún no llegan.',
    variantes: 'Si una mano queda lejos del suelo, coloca una toalla doblada debajo para que el hombro se relaje.'
  },
  {
    id: 'gom-42',
    num: 42,
    nombre: 'Práctica 42 · Apertura escapular tumbado con pies en pared',
    cadena: 'Cadena Posterior / Dorsal',
    zona: 'Espalda Alta y Escápulas',
    material: 'Pared',
    tipo: 'Estiramiento respiratorio',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Boca arriba con pies en pared y cabeza en "nuca larga", cruza los brazos sobre el pecho abrazando tus escápulas.',
      'Al inspirar, tracciona suavemente de las escápulas hacia fuera ensanchando la parte alta de la espalda.'
    ],
    respiracion: 'Intenta vaciar el aire en la exhalación manteniendo el ancho que ganaste entre las paletillas.',
    variantes: 'Alterna qué brazo queda por encima.'
  },
  {
    id: 'gom-43',
    num: 43,
    nombre: 'Práctica 43 · Sentado sobre empeines (Seiza adaptado)',
    cadena: 'Cadena Anterior / Tibial',
    zona: 'Pierna Anterior y Tobillos',
    material: 'Toalla enrollada',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Arrodíllate y siéntate suavemente sobre los talones con los empeines estirados en el suelo.',
      'Coloca un cojín o toalla enrollada debajo de los empeines y otro detrás de las rodillas (hueco poplíteo) si sientes tensión.'
    ],
    respiracion: 'Respira tranquilo manteniendo la columna erguida sin apretar glúteos.',
    variantes: 'Apoya las manos en el suelo a los lados para descargar peso si hay rigidez de tobillos.'
  },
  {
    id: 'gom-44',
    num: 44,
    nombre: 'Práctica 44 · Flexión de tobillo y espacio plantar en caballero',
    cadena: 'Cadena Posterior / Sóleo',
    zona: 'Pies y Tobillos',
    material: 'Sin material',
    tipo: 'Movilidad en carga suave',
    momento: 'Pre-entreno / Movilidad',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Colócate con una rodilla apoyada en el suelo y el otro pie adelantado bien alineado en su eje.',
      'Proyecta suavemente la rodilla adelantada hacia delante sin despegar el talón del suelo.',
      'Al mismo tiempo, crea espacio longitudinal entre el talón y los dedos del pie sin encogerlos.'
    ],
    respiracion: 'Respira fluido; opcionalmente intenta elevar ligeramente los dedos del pie adelantado manteniendo el apoyo del metatarso.',
    variantes: 'Excelente para desbloquear el tobillo (mortaja tibioperonea) antes de sentadillas o BJJ.'
  },
  {
    id: 'gom-45',
    num: 45,
    nombre: 'Práctica 45 · Elongación manual del arco plantar con la mano',
    cadena: 'Cadena Posterior / Plantar',
    zona: 'Pies y Tobillos',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'En posición de caballero (una rodilla en el suelo y el pie contrario adelantado), desliza una mano por debajo de la planta del pie adelantado.',
      'Tracciona suavemente con los dedos hacia delante como si quisieras alargar el pie "ganando un número de calzado".',
      'Proyecta ligeramente el peso del cuerpo hacia delante manteniendo pierna y pie alineados.'
    ],
    respiracion: 'Respira en calma y al terminar ponte de pie unos segundos para comparar la pisada de ambos pies.',
    variantes: 'Realiza un suave masaje transversal en la fascia plantar antes de estirar.'
  },
  {
    id: 'gom-46',
    num: 46,
    nombre: 'Práctica 46 · Torsión sentada en sirena (Pelvis y columna)',
    cadena: 'Cadenas Cruzadas (CCA / CCP)',
    zona: 'Tronco y Pelvis',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Siéntate en el suelo con una pierna flexionada delante y la otra al lado (sirena).',
      'Gira el tronco hacia el lado de la pierna adelantada apoyando una mano detrás en el suelo y acompaña el giro con la cabeza y la mirada.'
    ],
    respiracion: 'Crece hacia la coronilla al inspirar y profundiza suavemente en la torsión al exhalar.',
    variantes: 'Usa el otro brazo apoyado en la rodilla contraria para implicar también la cintura escapular.'
  },
  {
    id: 'gom-47',
    num: 47,
    nombre: 'Práctica 47 · Apertura dorsal sobre saquito de corcho / manta',
    cadena: 'Cadena Anterior / Dorsal',
    zona: 'Espalda Alta y Pecho',
    material: 'Taco de madera / Saquito firme',
    tipo: 'Apertura pasiva en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 240,
    pasos: [
      'Coloca un saquito firme (27x30x6 cm o manta doblada compacta) exclusivamente bajo la región dorsal y un taco/libro de ~6 cm bajo la cabeza.',
      'Túmbate boca arriba con las piernas flexionadas y abre los brazos en cruz hasta sentir una apertura agradable en el pecho.',
      'Si no molesta el cuello, retira el taco de la cabeza apoyándola en el suelo y estira lentamente las piernas.'
    ],
    respiracion: 'Respira amplio permitiendo que la gravedad abra el esternón sobre el soporte dorsal. Para salir, flexiona piernas y gírate despacio de lado.',
    variantes: 'Extiende las muñecas hacia atrás o gira suavemente la cabeza hacia un lado bajando las costillas al exhalar.'
  },
  {
    id: 'gom-48',
    num: 48,
    nombre: 'Práctica 48 · Suspensión lumbar en silla con apoyo de manos',
    cadena: 'Cadena Posterior / Lumbar',
    zona: 'Espalda y Lumbar',
    material: 'Silla y soporte / libros',
    tipo: 'Descompresión en descarga',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 60,
    pasos: [
      'Sentado en una silla con pies paralelos, apoya ambas manos sobre una mesa baja o pila de libros delante de ti.',
      'Descarga el peso sobre los brazos y despega ligeramente los glúteos del asiento manteniendo las rodillas flexionadas, la espalda redondeada y la cabeza colgando.'
    ],
    respiracion: 'Respira suave hacia la zona lumbar descomprimida y vuelve a sentarte despacio tras 20-30 segundos (repite 2-3 veces).',
    variantes: 'Ideal para aliviar sobrecarga lumbar tras estar mucho tiempo sentado o de pie.'
  },
  {
    id: 'gom-49',
    num: 49,
    nombre: 'Práctica 49 · Cadena cruzada en suelo con pie sujeto',
    cadena: 'Cadenas Cruzadas / Psoas-TFL',
    zona: 'Cadera, Costado y Tronco',
    material: 'Sin material',
    tipo: 'Estiramiento global',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Realiza primero la preinstalación pélvica (bombeo Práctica 10).',
      'Pasa un pie por debajo de la pierna contraria flexionada y sujétalo con la mano opuesta, dejando caer esa rodilla hacia el suelo sin arquear las lumbares.',
      'Extiende el brazo del mismo lado de la pierna atrapada por encima de la cabeza inclinando ligeramente el tronco al otro lado.'
    ],
    respiracion: 'Mantén una ligera vigilancia abdominal y respira abriendo el costado del brazo estirado.',
    variantes: 'Despliega la pierna flexionada superior y gira la cabeza hacia el brazo extendido.'
  },
  {
    id: 'gom-50',
    num: 50,
    nombre: 'Práctica 50 · Rotación externa de hombro y nuca larga',
    cadena: 'Cadena Anterior / Cuello (AL-PL)',
    zona: 'Hombros y Cuello',
    material: 'Pelota de espuma / Manta',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con piernas flexionadas, eleva un instante la pelvis para fijar bien la escápula contra el suelo y apoya la cabeza sobre una manta doblada o pelota blanda.',
      'Coloca ese brazo en escuadra (90°) dejando caer el antebrazo y dorso de la mano hacia el suelo.',
      'Con la otra mano, inclina y rota suavemente la cabeza hacia el lado contrario haciendo "nuca larga".'
    ],
    respiracion: 'Exhala despacio creando espacio entre la oreja y el hombro.',
    variantes: 'No fuerces el antebrazo si el hombro se levanta del suelo.'
  },
  {
    id: 'gom-51',
    num: 51,
    nombre: 'Práctica 51 · Enhebrar la aguja en cuadrupedia (Rotación dorsal)',
    cadena: 'Cadenas Cruzadas / Dorsal',
    zona: 'Espalda Alta y Hombros',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Colócate a cuatro patas con las rodillas separadas y los dedos gordos de los pies juntos.',
      'Desliza un brazo por debajo del pecho hacia el lado contrario haciéndolo crecer por el suelo hasta apoyar el hombro y el lateral de la cabeza.'
    ],
    respiracion: 'Respira profundo sintiendo el giro suave en la columna dorsal y la apertura entre escápulas.',
    variantes: 'Apoya la cabeza sobre un cojín si no llega cómoda al suelo.'
  },
  {
    id: 'gom-52',
    num: 52,
    nombre: 'Práctica 52 · Escuadra sentada unilateral con tracción de isquion',
    cadena: 'Cadena Posterior',
    zona: 'Cadena Posterior',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Siéntate en el suelo con una pierna estirada al frente y la otra flexionada cómoda.',
      'Con tu mano, tira manualmente del glúteo/isquion del lado estirado hacia atrás para asentar bien la pelvis.',
      'Manteniendo la columna erguida y alineada (sin chepa), tira de los dedos del pie hacia ti proyectando el talón lejos.'
    ],
    respiracion: 'Exhala largo sin tensar los hombros.',
    variantes: 'Puedes apoyar la espalda contra una pared para asegurar la alineación.'
  },
  {
    id: 'gom-53',
    num: 53,
    nombre: 'Práctica 53 · Abanico de brazo tumbado de costado',
    cadena: 'Cadena Anterior / Cierre (AL)',
    zona: 'Hombros y Pecho',
    material: 'Toalla doblada',
    tipo: 'Movilidad en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 120,
    pasos: [
      'Túmbate de costado con las piernas flexionadas, cabeza apoyada en un cojín/toalla y el brazo inferior extendido delante.',
      'Con el brazo superior palma hacia arriba, dibuja un arco lento por encima de la cabeza deteniéndote unos segundos en cada ángulo donde notes tirantez.'
    ],
    respiracion: 'En cada parada del brazo, realiza una exhalación larga descendiendo las costillas.',
    variantes: 'Si el brazo queda colgando en algún punto del recorrido, apóyalo sobre un cojín para que se suelte.'
  },
  {
    id: 'gom-54',
    num: 54,
    nombre: 'Práctica 54 · Respiración abdominal con nuca larga activa',
    cadena: 'Cadena Visceral / Diafragma',
    zona: 'Diafragma y Cuello',
    material: 'Sin material',
    tipo: 'Estiramiento respiratorio',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con piernas flexionadas y manos entrelazadas detrás de la cabeza manteniendo una suave tracción de "nuca larga".',
      'Inspira ampliando el abdomen hacia el techo y los lados, evitando que suba la parte alta del pecho.'
    ],
    respiracion: 'Exhala lento vaciando el abdomen y descansa al final para observar tu respiración natural.',
    variantes: 'Excelente para desbloquear el diafragma cuando hay rigidez cervical.'
  },
  {
    id: 'gom-55',
    num: 55,
    nombre: 'Práctica 55 · Descompresión suave de mandíbula (Maseteros / ATM)',
    cadena: 'Cadena Anterior / AL Craneal',
    zona: 'Cuello, Cráneo y ATM',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 60,
    pasos: [
      'Túmbate boca arriba o siéntate cómodo con la cabeza apoyada.',
      'Coloca las palmas de ambas manos a los lados de la mandíbula inferior y tracciona muy suavemente hacia abajo como queriendo entreabrir la boca con tus manos.',
      'Aplica la regla de oro: "poca fuerza, mucho tiempo", sin luchar contra los músculos masticadores.'
    ],
    respiracion: 'Respira despacio por la nariz dejando la lengua descansando suelta en la boca.',
    variantes: 'Realiza 3 series de 15-20 segundos descansando entre ellas.'
  },
  {
    id: 'gom-56',
    num: 56,
    nombre: 'Práctica 56 · Caminata lateral de manos en cuadrupedia',
    cadena: 'Cadena Lateral / Cruzada',
    zona: 'Tronco y Costado',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Colócate a cuatro patas (cuadrupedia) con caderas sobre rodillas.',
      'Camina con ambas manos hacia un lado manteniendo la pelvis quieta hasta abrir todo el costado contrario ("costura de la camiseta").'
    ],
    respiracion: 'Dirige 4-5 respiraciones amplias hacia las costillas del lado abierto antes de ir al otro lado.',
    variantes: 'Adelanta un poco más la mano exterior para intensificar el estiramiento del dorsal ancho.'
  },
  {
    id: 'gom-57',
    num: 57,
    nombre: 'Práctica 57 · Inclinación lateral sentado con bastón vertical',
    cadena: 'Cadena Lateral / Dorsal Ancho',
    zona: 'Tronco y Costado',
    material: 'Bastón (1,5 m)',
    tipo: 'Estiramiento guiado',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Sentado sobre los talones (o en una silla), apoya un bastón largo verticalmente en el suelo a un lado.',
      'Agarra el bastón lo más arriba que puedas con la mano de ese lado y déjate inclinar suavemente hacia ese lado creando un arco en el costado opuesto.'
    ],
    respiracion: 'Respira expandiendo el costado superior.',
    variantes: 'Realiza una pausa sentado en el centro para percibir la diferencia entre ambos hemicuerpos.'
  },
  {
    id: 'gom-58',
    num: 58,
    nombre: 'Práctica 58 · Tracción craneal (Galea) + Retroversión pélvica',
    cadena: 'Cadena Posterior / Estática',
    zona: 'Cuello, Cráneo y Columna',
    material: 'Taco de madera / Libro',
    tipo: 'Descompresión global',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Túmbate boca arriba con piernas flexionadas y un libro o taco plano debajo del sacro.',
      'Coloca ambas manos juntas en la parte superior del cráneo (cerca de la frente).',
      'Simultáneamente durante la exhalación: empuja suave con los pies el suelo (retroversión pélvica) y tracciona el tejido del cuero cabelludo hacia los ojos sin que resbalen los dedos.'
    ],
    respiracion: 'Sincroniza la doble tracción suave con la salida del aire.',
    variantes: 'Muy útil para liberar la aponeurosis epicraneal (extremo superior de la cadena estática posterior).'
  },
  {
    id: 'gom-59',
    num: 59,
    nombre: 'Práctica 59 · Suspensión inclinada de pie agarrado a barra',
    cadena: 'Cadena Posterior y Brazos',
    zona: 'Espalda y Hombros',
    material: 'Barra / Soporte fijo',
    tipo: 'Tracción en descarga parcial',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 60,
    pasos: [
      'De pie frente a una barra fija, espaldera o marco sólido a la altura del pecho, agárralo con ambas manos.',
      'Deja caer el peso de la pelvis hacia atrás manteniendo los brazos estirados y dejando colgar la cabeza libremente entre ellos.'
    ],
    respiracion: 'Respira profundo hacia las escápulas y la zona dorsal.',
    variantes: 'Flexiona ligeramente las rodillas para liberar tensión lumbar.'
  },
  {
    id: 'gom-60',
    num: 60,
    nombre: 'Práctica 60 · Suspensión en cuclillas agarrado a barra',
    cadena: 'Cadena Posterior Global',
    zona: 'Espalda, Cadera y Lumbar',
    material: 'Barra / Soporte fijo',
    tipo: 'Tracción en descarga parcial',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 60,
    pasos: [
      'Agarrado con ambas manos a una barra o espaldera baja, desciende hasta quedar en cuclillas dejando caer el peso hacia atrás y la cabeza relajada.'
    ],
    respiracion: 'Siente cómo se abren todas las vértebras lumbares y dorsales con cada respiración.',
    variantes: 'Alterna entre Práctica 59 y 60 según la altura del soporte.'
  },
  {
    id: 'gom-61',
    num: 61,
    nombre: 'Práctica 61 · Apertura global sobre tubo longitudinal (1 m)',
    cadena: 'Cadena Anterior / Cierre Global',
    zona: 'Espalda y Pecho',
    material: 'Tubo / Rodillo (9 cm)',
    tipo: 'Apertura pasiva en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 240,
    pasos: [
      'Coloca un tubo acolchado de 9 cm de diámetro y 1 metro de largo en el suelo y tumba toda tu columna vertebral sobre él (desde el sacro hasta la cabeza) con piernas flexionadas.',
      'Abre ambos brazos en cruz en el suelo hasta sentir apertura en el pecho y caída suave de los hombros a ambos lados del tubo.'
    ],
    respiracion: 'Exhala largo en suspiro dejando que la caja torácica abrace el tubo. Para salir, recoge brazos y déjate rodar despacio hacia un lado.',
    variantes: 'Añade extensión suave de muñecas hacia atrás para estirar toda la cadena anterior del brazo.'
  },
  {
    id: 'gom-62',
    num: 62,
    nombre: 'Práctica 62 · Tríceps y dorsal ancho tumbado con mano en cabeza',
    cadena: 'Cadena Lateral / Dorsal Ancho',
    zona: 'Brazos y Hombros',
    material: 'Sin material',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Túmbate boca arriba con piernas flexionadas, eleva un brazo y flexiona el codo apoyando la palma o dedos en el suelo junto a la cabeza.',
      'Con la mano contraria, sujeta ese codo y empújalo suavemente hacia el suelo y hacia atrás.'
    ],
    respiracion: 'Exhala largo descendiendo las costillas del mismo lado.',
    variantes: 'Haz una pausa al terminar cada brazo para comparar el apoyo del hombro.'
  },
  {
    id: 'gom-63',
    num: 63,
    nombre: 'Práctica 63 · Apertura de aductores deslizando en la pared',
    cadena: 'Cadena Anterior / Cierre',
    zona: 'Cadera e Ingles',
    material: 'Pared',
    tipo: 'Estiramiento en descarga',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 180,
    pasos: [
      'Siéntate frente a la pared con piernas abiertas, flexiónalas para acercar un poco más la pelvis y túmbate boca arriba dejando que la pared sostenga las piernas abiertas en V.',
      'Mantén la pelvis en retroversión (lumbares cerca del suelo) y respeta tu límite sin dolor.'
    ],
    respiracion: 'Suspiro largo soltando la musculatura interna de los muslos.',
    variantes: 'Si aparece cualquier molestia lumbar, aléjate unos centímetros de la pared.'
  },
  {
    id: 'gom-64',
    num: 64,
    nombre: 'Práctica 64 · Empuje de bastón de costado (Liberación escapular)',
    cadena: 'Cadena Lateral / Brazo',
    zona: 'Hombros y Escápulas',
    material: 'Bastón (1 m)',
    tipo: 'Estiramiento guiado',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 75,
    pasos: [
      'Túmbate de costado con piernas en escuadra (90°) y la cabeza sobre un cojín.',
      'Sujeta un bastón de 1 m por delante de la cara: la mano de abajo empuja el extremo inferior hacia la mano de arriba, que sujeta el otro extremo con el brazo estirado haciendo crecer la escápula hacia delante.'
    ],
    respiracion: 'Respira hacia la parte posterior del hombro y la escápula.',
    variantes: 'Puedes apoyar un bastón más largo sobre la cadera para variar el ángulo.'
  },
  {
    id: 'gom-65',
    num: 65,
    nombre: 'Práctica 65 · Automasaje y estiramiento plantar en taco de madera',
    cadena: 'Cadena Posterior / Plantar',
    zona: 'Pies y Tobillos',
    material: 'Taco de madera',
    tipo: 'Autoliberación y estiramiento',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Colócate descalzo de pie sobre un taco de madera de bordes redondeados (~6 cm de alto x 12 cm de ancho) masajeando la bóveda plantar.',
      'Desliza lentamente los talones hacia atrás hasta apoyar los bordes en el suelo mientras el antepié queda elevado en el taco.'
    ],
    respiracion: 'Respira relajado y camina unos pasos al terminar para notar el apoyo en el suelo.',
    variantes: 'Desliza el pie hacia delante para apoyar los dedos en el suelo y estirar el empeine.'
  },

  // ========= BLOQUE B: 15 PRÁCTICAS COMPLEMENTARIAS (PELOTA, RODILLO Y 3D) =========
  {
    id: 'ext-01',
    num: 66,
    nombre: 'Movilización articular controlada al 95 % (Sin estirar)',
    cadena: 'Global / Biotensegridad',
    zona: 'Cuerpo Completo',
    material: 'Sin material',
    tipo: 'Activación elástica 3D',
    momento: 'Pre-entreno (Obligatorio)',
    unilateral: false,
    duracionSeg: 180,
    pasos: [
      'Basado en Stu McGill (Fascia Training): antes de entrenar fuerza o combate, NO hagas estiramientos estáticos largos para no "dormir tus muelles elásticos".',
      'Realiza círculos suaves y fluidos de tobillos, rodillas, caderas, columna y hombros llegando solo al 95 % de tu rango de movimiento, sin quedarte parado al final.'
    ],
    respiracion: 'Respiración nasal rítmica y activa.',
    variantes: 'Combínalo con rebotes suaves antes de BJJ o levantamiento de pesas.'
  },
  {
    id: 'ext-02',
    num: 67,
    nombre: 'Rebotes elásticos cortos en antepié (<1,2 s · Efecto Catapulta)',
    cadena: 'Cadena Posterior / Tendón Aquiles',
    zona: 'Pies y Tobillos',
    material: 'Sin material',
    tipo: 'Activación elástica 3D',
    momento: 'Pre-entreno (Obligatorio)',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Basado en Tom Myers (Fascia Training): el almacenamiento elástico de la fascia ocurre en menos de 1,2 segundos.',
      'Realiza pequeños rebotes rítmicos y silenciosos sobre la almohadilla del antepié sin que los talones golpeen el suelo, como saltando a una comba imaginaria.'
    ],
    respiracion: 'Respiración ligera y elástica; detente antes de sentir fatiga muscular.',
    variantes: 'Alterna apoyos a dos pies, paso alterno y ligeros desplazamientos laterales.'
  },
  {
    id: 'ext-03',
    num: 68,
    nombre: 'Matriz de zancadas en 3 planos (Sagital, Frontal, Transverso)',
    cadena: 'Cadenas Cruzadas y Espirales',
    zona: 'Cadera y Piernas',
    material: 'Sin material',
    tipo: 'Activación elástica 3D',
    momento: 'Pre-entreno (Obligatorio)',
    unilateral: true,
    duracionSeg: 120,
    pasos: [
      'Basado en Todd Wright (Fascia Training): la fascia es una red tridimensional.',
      'Realiza 5 zancadas suaves hacia delante (plano sagital), 5 zancadas laterales (plano frontal) y 5 zancadas cruzadas atrás con giro (plano transverso) con cada pierna.'
    ],
    respiracion: 'Inspira al bajar y exhala al impulsar de vuelta al centro.',
    variantes: 'Añade un alcance de brazos hacia delante o arriba para implicar toda la línea funcional.'
  },
  {
    id: 'ext-04',
    num: 69,
    nombre: 'Matriz de sentadilla con alcance en 3 vectores',
    cadena: 'Cadenas Rectas y Cruzadas',
    zona: 'Cuerpo Completo',
    material: 'Sin material',
    tipo: 'Activación elástica 3D',
    momento: 'Pre-entreno (Obligatorio)',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Basado en Todd Wright: haz media sentadilla suave alcanzando con las manos al frente (carga línea posterior), sube alcanzando arriba/atrás (carga línea anterior) y repite con rotación a izquierda y derecha.'
    ],
    respiracion: 'Fluida y continua sin apneas.',
    variantes: 'Ideal como microsesión de 6 minutos a mitad del día.'
  },
  {
    id: 'ext-05',
    num: 70,
    nombre: 'Presión focal y deslizamiento plantar con pelota (3 min)',
    cadena: 'Cadena Posterior / Superficial',
    zona: 'Pies y Tobillos',
    material: 'Pelota de tenis / goma',
    tipo: 'Autoliberación miofascial',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 180,
    pasos: [
      'Basado en EJ Zebro y Andrea Hudy: pisa una pelota firme bajo el arco plantar.',
      'Aplica presión lenta y sostenida en los puntos densos (talón, arco interno y base de metatarsos) y mueve los dedos del pie mientras mantienes la presión.'
    ],
    respiracion: 'Suspiro largo; el pie es la puerta de entrada de toda la cadena posterior.',
    variantes: 'Hazlo sentado si de pie resulta demasiado intenso.'
  },
  {
    id: 'ext-06',
    num: 71,
    nombre: 'Presión lenta en gemelo y sóleo con pelota (Regla de 3 min)',
    cadena: 'Cadena Posterior',
    zona: 'Pierna Posterior',
    material: 'Pelota de tenis / goma',
    tipo: 'Autoliberación miofascial',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 180,
    pasos: [
      'Basado en EJ Zebro y Antonio Stecco: la fascia densificada resiste el estiramiento rápido, pero responde a 2-3 minutos de presión lenta que fluidifica el ácido hialurónico.',
      'Sentado en el suelo, apoya el gemelo sobre una pelota y mueve lentamente el tobillo en círculos mientras mantienes el punto.'
    ],
    respiracion: 'Exhalación larga para reducir el tono reflejo del tríceps sural.',
    variantes: 'Cruza la otra pierna encima suavemente si necesitas un poco más de presión.'
  },
  {
    id: 'ext-07',
    num: 72,
    nombre: 'Liberación suave del retináculo del tobillo y peroneos',
    cadena: 'Cadena Estática Lateral / AL-PL',
    zona: 'Pies y Tobillos',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Basado en Carla Stecco: los retináculos del tobillo son órganos propioceptivos clave.',
      'Sentado con el tobillo apoyado sobre la rodilla contraria, desliza con las yemas de los dedos la piel y fascia alrededor de ambos maléolos y a lo largo del borde externo de la pierna (peroneos) con presión suave.'
    ],
    respiracion: 'Tranquila; acompaña el deslizamiento moviendo el tobillo despacio.',
    variantes: 'Especialmente indicado tras esguinces antiguos o trabajo de guardia en BJJ.'
  },
  {
    id: 'ext-08',
    num: 73,
    nombre: 'Deslizamiento en cintilla iliotibial y tabique lateral',
    cadena: 'Cadena Estática Lateral (AL-PL)',
    zona: 'Cadera y Piernas',
    material: 'Tubo / Rodillo (9 cm)',
    tipo: 'Autoliberación miofascial',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 120,
    pasos: [
      'Basado en Philippe Campignion (GDS): la cintilla de Maissiat es un nudo de cruce entre cadenas.',
      'De costado sobre un rodillo blando o pelota, desliza muy despacio desde debajo de la cadera hasta encima de la rodilla sin aplastar el hueso, deteniéndote a respirar en las zonas densas.'
    ],
    respiracion: 'Exhalación lenta sin aguantar la respiración por dolor.',
    variantes: 'Inclina ligeramente el cuerpo hacia delante (tensor de la fascia lata) o hacia atrás (vasto externo).'
  },
  {
    id: 'ext-09',
    num: 74,
    nombre: 'Dispersión del punto revelador de la mano (4IG / Eminencia tenar)',
    cadena: 'Cadena Antero-Lateral (AL)',
    zona: 'Brazos y Manos',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Cualquier momento',
    unilateral: true,
    duracionSeg: 90,
    pasos: [
      'Basado en Philippe Campignion (Método G.D.S.): la mano es la entrada principal para liberar una cadena AL defensiva.',
      'Con el pulgar e índice de la mano contraria, presiona y masajea suavemente el primer espacio interóseo (entre pulgar e índice) y la eminencia tenar hasta que ceda la sensibilidad.'
    ],
    respiracion: 'Suspiro largo abriendo progresivamente la palma de la mano.',
    variantes: 'Imprescindible tras sesiones de agarre con kimono (Gi).'
  },
  {
    id: 'ext-10',
    num: 75,
    nombre: 'Autobombeo suave del occipucio y descompresión craneal',
    cadena: 'Cadena Estática / Neuromeníngea',
    zona: 'Cuello y Cráneo',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 120,
    pasos: [
      'Basado en Léopold Busquet (Tomo V): túmbate boca arriba y coloca las palmas bajo la escama del occipital con las yemas cerca de la primera vértebra cervical (C1).',
      'Engancha suavemente la piel (grip) y realiza una microtracción hacia ti durante 3 segundos, seguida de 3 segundos de pausa sin soltar el contacto.'
    ],
    respiracion: 'Ritmo lento y silencioso hasta notar calor o relajación profunda en la base del cráneo.',
    variantes: 'También puedes tirar muy suavemente de los lóbulos de las orejas hacia fuera y atrás (postura de tienda del cerebelo).'
  },
  {
    id: 'ext-11',
    num: 76,
    nombre: 'Relajación del suelo bucal, hioides y clavículas',
    cadena: 'Cadena Visceral y Flexión Cervical',
    zona: 'Cuello, Cráneo y ATM',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Cualquier momento',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Basado en Léopold Busquet (Tomo V, Técnica 38): boca arriba con boca cerrada, desliza las yemas de los índices por dentro del borde interno de la mandíbula (3 pases lentos).',
      'Desliza luego los pulgares suavemente a ambos lados de la tráquea hacia la horquilla esternal y por encima/debajo de ambas clavículas hacia los hombros.'
    ],
    respiracion: 'Exhalación tranquila; libera el encrucijado aerodigestivo y el hueso hioides.',
    variantes: 'Nunca presiones directamente sobre la tráquea ni la arteria carótida.'
  },
  {
    id: 'ext-12',
    num: 77,
    nombre: 'Descompresión suave de hipocondrio izquierdo (Ligamento gastrocólico)',
    cadena: 'Cadena Visceral / Cruzada',
    zona: 'Diafragma y Abdomen',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Basado en Michèle Busquet (Tomo VI): túmbate boca arriba con piernas flexionadas y cabeza ligeramente elevada para relajar el abdomen.',
      'Coloca las yemas de los dedos bajo el reborde costal izquierdo y arrastra suavemente el tejido cutáneo y superficial hacia el ombligo y hombro derecho sin provocar dolor.'
    ],
    respiracion: 'Exhala largo en suspiro acompañando el descenso de las costillas.',
    variantes: 'Si hay dolor agudo, fiebre o inflamación, no realizar y consultar al médico.'
  },
  {
    id: 'ext-13',
    num: 78,
    nombre: 'Descompresión suave en fosa ilíaca derecha (Raíz del mesenterio)',
    cadena: 'Cadena Visceral / Psoas',
    zona: 'Diafragma y Abdomen',
    material: 'Sin material',
    tipo: 'Liberación manual suave',
    momento: 'Post-entreno / Noche',
    unilateral: false,
    duracionSeg: 90,
    pasos: [
      'Basado en Michèle Busquet (Tomo VI): boca arriba con piernas flexionadas, sitúa las yemas de los dedos por dentro de la espina ilíaca derecha.',
      'Con la otra mano acerca tejido desde el costado izquierdo para dar holgura y estira suavemente los tejidos de la fosa ilíaca derecha hacia el ombligo.'
    ],
    respiracion: 'Respira suave hacia el bajo abdomen; ayuda a descargar tensiones reflejas en lumbar derecha.',
    variantes: 'Moviliza siempre el plano tisular sin hundir brusco.'
  },
  {
    id: 'ext-14',
    num: 79,
    nombre: 'Deslizamiento de fascia toracolumbar con pelota blanda',
    cadena: 'Cadena Posterior / Toracolumbar',
    zona: 'Espalda y Lumbar',
    material: 'Pelota de espuma',
    tipo: 'Autoliberación miofascial',
    momento: 'Post-entreno / Noche',
    unilateral: true,
    duracionSeg: 120,
    pasos: [
      'Basado en Antonio Stecco y Robert Schleip: la fascia toracolumbar transmite fuerzas entre glúteo y dorsal opuesto y es muy rica en receptores.',
      'Túmbate boca arriba con piernas flexionadas y coloca una pelota de espuma blanda a un lado de la columna lumbar (sobre la musculatura, nunca sobre las apófisis óseas) balanceando suave la pelvis.'
    ],
    respiracion: 'Suspiro largo para reducir la viscosidad del tejido.',
    variantes: 'Usa una pelota blanda o toalla enrollada; evita rodillos duros directamente sobre las lumbares.'
  },
  {
    id: 'ext-15',
    num: 80,
    nombre: 'Microsesión de carga tendinosa intermitente (Regla de 10 min)',
    cadena: 'Global / Tejido Conectivo',
    zona: 'Cuerpo Completo',
    material: 'Sin material',
    tipo: 'Carga conectiva (Keith Baar)',
    momento: 'Cualquier momento (separado 6 h)',
    unilateral: false,
    duracionSeg: 600,
    pasos: [
      'Basado en Keith Baar (Fascia, Function, and Medical Applications): las células de tendones y ligamentos alcanzan su pico de señalización de colágeno a los 10 minutos de carga y luego necesitan 6 horas de reposo.',
      'Realiza 10 minutos de isométricos suaves o saltitos elásticos ligeros (ej. elevación de talón isométrica + sentadilla en pared + colgado suave en barra) y deja al menos 6 horas antes de entrenar fuerte.'
    ],
    respiracion: 'Respira fluido durante todo el bloque sin llegar al agotamiento.',
    variantes: 'Puedes acompañar esta toma con vitamina C y colágeno/gelatina 45-60 min antes según la evidencia del capítulo 9.'
  },
  {
    id: 'pre-lumbar', nombre: 'Balanceo pélvico suave', cadena: 'Tronco',
    zona: 'Zona lumbar', material: 'Sin material', tipo: 'Movilidad suave',
    momento: 'Pre-entreno', unilateral: false, duracionSeg: 30,
    pasos: ['De pie o sentado, mueve la pelvis lentamente hacia delante y atrás dentro de un rango cómodo, sin forzar la espalda.'],
    respiracion: 'Respira con normalidad.'
  },
  {
    id: 'pre-hombros', nombre: 'Movilidad suave de hombros', cadena: 'Cintura escapular',
    zona: 'Hombros y antebrazos', material: 'Sin material', tipo: 'Movilidad suave',
    momento: 'Pre-entreno', unilateral: false, duracionSeg: 30,
    pasos: ['Con los brazos relajados, mueve los hombros suavemente hacia delante y atrás; abre y cierra las manos sin apretar.'],
    respiracion: 'Respira con normalidad.'
  },
  {
    id: 'pre-cuello', nombre: 'Relajar mandíbula y cuello', cadena: 'Cuello',
    zona: 'Nuca y mandíbula', material: 'Sin material', tipo: 'Relajación suave',
    momento: 'Pre-entreno', unilateral: false, duracionSeg: 30,
    pasos: ['Relaja los hombros y la mandíbula y realiza pequeños movimientos cómodos de cabeza, sin girarla hasta el límite.'],
    respiracion: 'Respira con normalidad y detente si aparece mareo.'
  },
  {
    id: 'pre-abdomen', nombre: 'Respiración costal cómoda', cadena: 'Tronco',
    zona: 'Respiración y costillas', material: 'Sin material', tipo: 'Respiración suave',
    momento: 'Pre-entreno', unilateral: false, duracionSeg: 30,
    pasos: ['Coloca las manos sobre las costillas y observa cómo se mueven al respirar, sin forzar ni contener el aire.'],
    respiracion: 'Mantén un ritmo cómodo.'
  },
  {
    id: 'pre-pies', nombre: 'Movilidad suave de tobillos', cadena: 'Pierna',
    zona: 'Pies y tobillos', material: 'Apoyo estable', tipo: 'Movilidad suave',
    momento: 'Pre-entreno', unilateral: true, duracionSeg: 30,
    pasos: ['Con una mano apoyada para mantener el equilibrio, mueve el tobillo lentamente dentro de un rango cómodo. Repite con el otro pie.'],
    respiracion: 'Respira con normalidad.'
  }
];

// --- 2. SESIONES GUIADAS (7 EJEMPLOS DE GOMARÍZ + 6 PROTOCOLOS TEMÁTICOS) ---
export const FASCIA_SESIONES = [
  // 7 Ejemplos de sesión del libro de Jorge Ramón Gomaríz
  {
    id: 'ses-gom-1',
    titulo: 'Sesión Gomaríz · Ejemplo 1 (Global Suave)',
    categoria: 'Gomaríz Oficial',
    duracionMin: 18,
    desc: 'Secuencia completa del libro: torsión, costado, cuádriceps, gato, antebrazo, pierna posterior, ovillo, sirena y tubo dorsal.',
    pasos: ['gom-09', 'gom-02', 'gom-01', 'gom-03', 'gom-12', 'gom-05', 'gom-07', 'gom-22', 'gom-61']
  },
  {
    id: 'ses-gom-2',
    titulo: 'Sesión Gomaríz · Ejemplo 2 (Cadera, Pies y Pared)',
    categoria: 'Gomaríz Oficial',
    duracionMin: 18,
    desc: 'Trabajo de costado, liberación de psoas con tubo, torsión, cuclillas, apertura escapular, fascia plantar y escuadra en pared.',
    pasos: ['gom-29', 'gom-08', 'gom-09', 'gom-11', 'gom-17', 'gom-13', 'gom-15']
  },
  {
    id: 'ses-gom-3',
    titulo: 'Sesión Gomaríz · Ejemplo 3 (Diafragma y Apertura)',
    categoria: 'Gomaríz Oficial',
    duracionMin: 20,
    desc: 'Enfoque en respiración, costado, candelabro en pared, diafragma manual, aductores y apertura dorsal sobre saquito.',
    pasos: ['gom-20', 'gom-62', 'gom-56', 'gom-41', 'gom-22', 'gom-06', 'gom-18', 'gom-23', 'gom-47']
  },
  {
    id: 'ses-gom-4',
    titulo: 'Sesión Gomaríz · Ejemplo 4 (Cuello, ATM y Pelvis)',
    categoria: 'Gomaríz Oficial',
    duracionMin: 20,
    desc: 'Integra apertura lateral, pectoral con bastón, torsión dorsal, cuclillas, tobillo, mandíbula (ATM) y toalla suboccipital.',
    pasos: ['gom-37', 'gom-14', 'gom-51', 'gom-11', 'gom-46', 'gom-44', 'gom-49', 'gom-55', 'gom-24', 'gom-25']
  },
  {
    id: 'ses-gom-5',
    titulo: 'Sesión Gomaríz · Ejemplo 5 (Cráneo, Escápula y Pelvis)',
    categoria: 'Gomaríz Oficial',
    duracionMin: 18,
    desc: 'Tracción craneal, paloma en suelo, nuca larga con pierna elevada, rana en pared, cuello y pelota bajo escápula.',
    pasos: ['gom-58', 'gom-46', 'gom-28', 'gom-21', 'gom-40', 'gom-16', 'gom-36', 'gom-19']
  },
  {
    id: 'ses-gom-6',
    titulo: 'Sesión Gomaríz · Ejemplo 6 (Hombros y Columna)',
    categoria: 'Gomaríz Oficial',
    duracionMin: 18,
    desc: 'Cadena posterior lateral, rotación de hombro, empuje de bastón, plano inclinado, suspensión en silla, bombeo discal y abanico de brazo.',
    pasos: ['gom-30', 'gom-50', 'gom-64', 'gom-34', 'gom-48', 'gom-10', 'gom-27', 'gom-53']
  },
  {
    id: 'ses-gom-7',
    titulo: 'Sesión Gomaríz · Ejemplo 7 (Descarga Total)',
    categoria: 'Gomaríz Oficial',
    duracionMin: 22,
    desc: 'Sesión profunda: desperezo lateral, respiración abdominal, cabeza bajo el ala, taco plantar, mesa, barra, aductores y apertura dorsal.',
    pasos: ['gom-04', 'gom-54', 'gom-31', 'gom-65', 'gom-35', 'gom-59', 'gom-27', 'gom-23', 'gom-41', 'gom-42', 'gom-47']
  },

  // 6 Protocolos Temáticos Integrados (Parisi, Busquet, Stecco y Gomaríz)
  {
    id: 'proto-pre3d',
    titulo: '⚡ Protocolo 1 · Activación Elástica 3D Pre-Entreno',
    categoria: 'Protocolo Temático',
    duracionMin: 8,
    desc: 'Para antes de pesas o BJJ: despierta los "muelles" fasciales sin estirar en estático para no perder fuerza ni explosividad (McGill / Wright).',
    pasos: ['ext-01', 'ext-02', 'ext-03', 'ext-04']
  },
  {
    id: 'proto-postbjj',
    titulo: '🥋 Protocolo 2 · Descarga Profunda Post-BJJ / Tatami',
    categoria: 'Protocolo Temático',
    duracionMin: 15,
    desc: 'Libera agarres de antebrazo/mano (AL), rotación interna de hombro, psoas, cadera 90/90 y descompresión lumbar tras luchar.',
    pasos: ['ext-09', 'gom-12', 'gom-10', 'gom-08', 'gom-22', 'gom-09', 'gom-15']
  },
  {
    id: 'proto-visceral',
    titulo: '🌿 Protocolo 3 · Diafragma, Costillas y Cadena Visceral',
    categoria: 'Protocolo Temático',
    duracionMin: 12,
    desc: 'Desbloquea el fuelle respiratorio y las tensiones abdominales que tiran de la zona lumbar y cervical (M. Busquet / Gomaríz).',
    pasos: ['gom-54', 'gom-18', 'ext-12', 'ext-13', 'gom-25', 'gom-09']
  },
  {
    id: 'proto-cuello-atm',
    titulo: '🧠 Protocolo 4 · Cuello, Mandíbula (ATM) y Cráneo',
    categoria: 'Protocolo Temático',
    duracionMin: 12,
    desc: 'Alivia el bruxismo, la tensión suboccipital y la sobrecarga cervical mediante descompresión suave (L. Busquet Tomo V).',
    pasos: ['ext-10', 'gom-24', 'ext-11', 'gom-55', 'gom-26', 'gom-58']
  },
  {
    id: 'proto-pies',
    num: 5,
    titulo: '🦶 Protocolo 5 · Pies, Tobillos y Cadena Estática',
    categoria: 'Protocolo Temático',
    duracionMin: 11,
    desc: 'Restaura la propriocepción del pie y el tobillo, base de toda la estática y del equilibrio en bipedestación (Stecco / Busquet Tomo IV).',
    pasos: ['ext-05', 'ext-07', 'gom-44', 'gom-45', 'gom-13', 'gom-34']
  },
  {
    id: 'proto-cadena-al',
    titulo: '🛡️ Protocolo 6 · Descompresión Cadena Antero-Lateral (AL)',
    categoria: 'Protocolo Temático',
    duracionMin: 14,
    desc: 'Para hombros enrollados hacia dentro y postura de protección: entra suave por la mano y el brazo antes de abrir tórax y cadera (Campignion G.D.S.).',
    pasos: ['ext-09', 'gom-12', 'gom-53', 'gom-19', 'gom-02', 'ext-08']
  }
];

// --- 3. MAPA DE LOS 9 CUADRANTES ABDOMINALES (MICHÈLE BUSQUET · TOMO VI) ---
export const FASCIA_CUADRANTES = [
  {
    id: 'c1',
    num: 1,
    nombre: 'Hipocondrio Derecho',
    organos: 'Lóbulo derecho del hígado, vesícula biliar y ángulo cólico derecho.',
    cadena: 'Cadena Cruzada Anterior Izquierda (y Cadena AL derecha)',
    sintomaTipico: 'Hombro derecho enrollado, tensión costal derecha o pesadez digestiva.',
    practicasIds: ['gom-18', 'gom-02', 'ext-09']
  },
  {
    id: 'c2',
    num: 2,
    nombre: 'Epigastrio',
    organos: 'Lóbulo izquierdo del hígado y parte del estómago.',
    cadena: 'Cadena de Flexión / Cadena Antero-Mediana (AM)',
    sintomaTipico: 'Cifosis dorsal, esternón hundido, respiración alta bloqueada o tensión en nuca.',
    practicasIds: ['gom-18', 'gom-25', 'gom-47']
  },
  {
    id: 'c3',
    num: 3,
    nombre: 'Hipocondrio Izquierdo',
    organos: 'Estómago (curvatura mayor), bazo, cola del páncreas y ángulo cólico izquierdo.',
    cadena: 'Cadena Cruzada Anterior Derecha (ligamento gastrocólico)',
    sintomaTipico: 'Tensión bajo costillas izquierdas, hombro izquierdo adelantado.',
    practicasIds: ['ext-12', 'gom-18', 'gom-56']
  },
  {
    id: 'c4',
    num: 4,
    nombre: 'Costado Derecho',
    organos: 'Colon ascendente y fascia de Toldt derecha.',
    cadena: 'Cadena Cruzada / Lateral Derecha (AL)',
    sintomaTipico: 'Tirantez lumbar derecha o sensación de acortamiento en el costado.',
    practicasIds: ['gom-02', 'gom-56', 'gom-29']
  },
  {
    id: 'c5',
    num: 5,
    nombre: 'Zona Umbilical (Centro)',
    organos: 'Colon transverso, duodeno, cabeza del páncreas y asas del intestino delgado.',
    cadena: 'Centro de convergencia de todas las Cadenas Cruzadas y de Flexión (L3)',
    sintomaTipico: 'Lumbalgia crónica en barra a nivel L3, rigidez al girar el tronco.',
    practicasIds: ['gom-10', 'gom-09', 'gom-54']
  },
  {
    id: 'c6',
    num: 6,
    nombre: 'Costado Izquierdo',
    organos: 'Colon descendente y fascia de Toldt izquierda.',
    cadena: 'Cadena Cruzada / Postero-Lateral Izquierda (PL)',
    sintomaTipico: 'Tensión en flanco izquierdo y sacroilíaca izquierda.',
    practicasIds: ['gom-02', 'gom-37', 'gom-27']
  },
  {
    id: 'c7',
    num: 7,
    nombre: 'Fosa Ilíaca Derecha',
    organos: 'Ciego, unión ileocecal, raíz del mesenterio (trompa/ovario derecho en mujer).',
    cadena: 'Cadena Cruzada Anterior Derecha / Psoas Derecho',
    sintomaTipico: 'Tirantez en ingle derecha, falsa pierna corta o sobrecarga lumbar derecha.',
    practicasIds: ['ext-13', 'gom-08', 'gom-49']
  },
  {
    id: 'c8',
    num: 8,
    nombre: 'Hipogastrio',
    organos: 'Asas intestinales, vejiga y uraco (útero en la mujer).',
    cadena: 'Cadena de Flexión / Línea Alba Subumbilical',
    sintomaTipico: 'Retroversión pélvica, pubalgia o presión en suelo pélvico.',
    practicasIds: ['gom-54', 'gom-40', 'gom-10']
  },
  {
    id: 'c9',
    num: 9,
    nombre: 'Fosa Ilíaca Izquierda',
    organos: 'Colon sigmoide, colon ilíaco (trompa/ovario izquierdo en mujer).',
    cadena: 'Cadena Cruzada Anterior Izquierda / Psoas Izquierdo',
    sintomaTipico: 'Dolor referido en articulación sacroilíaca izquierda o ingle izquierda.',
    practicasIds: ['gom-08', 'gom-27', 'gom-22']
  }
];

// --- 4. TARJETAS DE ESTUDIO TEÓRICO (FLASHCARDS DE LOS 9 LIBROS) ---
export const FASCIA_TEORIA_CARDS = [
  {
    id: 'teo-01',
    categoria: 'Biología Fascial',
    titulo: 'Biotensegridad (Biotensegrity)',
    frente: '¿Por qué la columna vertebral no es una pila rígida de ladrillos?',
    reverso: 'Porque el cuerpo funciona por biotensegridad (islas de compresión flotando en un mar de tensión continua). Los huesos empujan hacia fuera y la red miofascial reparte la tensión en todas direcciones sin aplastar las articulaciones.'
  },
  {
    id: 'teo-02',
    categoria: 'Biología Fascial',
    titulo: 'Ácido Hialurónico (Hyaluronan) y Densificación',
    frente: '¿Qué ocurre cuando sientes una zona "pegada" o rígida tras estar sentado o entrenar?',
    reverso: 'Entre las capas de fascia profunda hay ácido hialurónico que actúa como lubricante. La inmovilidad, el frío o la acidez muscular (pH 6,6 tras esfuerzo intenso) vuelven ese gel más viscoso y pegajoso (densificación), frenando el deslizamiento e irritando los receptores nerviosos.'
  },
  {
    id: 'teo-03',
    categoria: 'Biología Fascial',
    titulo: 'La Fascia como Órgano Sensorial',
    frente: '¿Dónde hay más terminaciones nerviosas sensoriales: en el músculo o en la fascia?',
    reverso: 'En la fascia: se estiman hasta 250 millones de terminaciones nerviosas (6 veces más que en el músculo), incluyendo propioceptores (Ruffini, Pacini) e interoceptores. Por eso el dolor fascial suele sentirse punzante o ardiente, mientras el muscular es más sordo.'
  },
  {
    id: 'teo-04',
    categoria: 'Entrenamiento',
    titulo: 'Efecto Catapulta (<1,2 segundos)',
    frente: '¿Cómo generan potencia explosiva los saltadores, luchadores y canguros?',
    reverso: 'Mediante el ciclo de estiramiento-acortamiento rápido (<1,2 s). Las fibras musculares trabajan casi sin cambiar de longitud (isométricas) mientras la fascia y los tendones se estiran como una goma y devuelven la energía elástica al instante.'
  },
  {
    id: 'teo-05',
    categoria: 'Entrenamiento',
    titulo: 'Por qué NO estirar estático antes de entrenar fuerte',
    frente: '¿Qué pasa si haces estiramientos largos (1-3 min) justo antes de levantar pesas o luchar?',
    reverso: 'Según Stu McGill, el estiramiento estático prolongado relaja la rigidez útil de los "muelles" fasciales y adormece temporalmente el sistema nervioso, reduciendo tu explosividad y estabilidad. Antes de entrenar usa movilidad dinámica al 95 %.'
  },
  {
    id: 'teo-06',
    categoria: 'Entrenamiento',
    titulo: 'Regla de Keith Baar (10 min de carga + 6 h de descanso)',
    frente: '¿Cuánto tiempo necesita un tendón o ligamento para estimular nuevo colágeno?',
    reverso: 'Las células de los tendones alcanzan su señal máxima de síntesis de colágeno (vía ERK1/2) a los 10 minutos de carga suave y luego se vuelven resistentes durante 6 horas. Por eso las microsesiones de 10 minutos separadas por 6 horas son más eficaces que horas seguidas.'
  },
  {
    id: 'teo-07',
    categoria: 'Entrenamiento',
    titulo: 'Ventana de Remodelación (48–72 horas)',
    frente: '¿Por qué a veces sientes agujetas suaves 1 o 2 días después de usar pelota o descarga profunda?',
    reverso: 'Según Antonio Stecco, la presión profunda fragmenta las cadenas densificadas de ácido hialurónico y activa una respuesta inflamatoria limpia y autorresolutiva que regenera el tejido en 48–72 horas.'
  },
  {
    id: 'teo-08',
    categoria: 'Cadenas Busquet',
    titulo: 'Las 3 Leyes del Cuerpo (Equilibrio, Economía, Confort)',
    frente: '¿Por qué el cuerpo adopta posturas torcidas o contracturas?',
    reverso: 'El cuerpo siempre prioriza el Equilibrio (mirada horizontal) y el Confort (no dolor) por encima de la Economía. Si hay una tensión interna o visceral, las cadenas musculares compensan para proteger esa zona aunque gasten más energía.'
  },
  {
    id: 'teo-09',
    categoria: 'Cadenas Busquet',
    titulo: 'Sistema Antigravitacional (Fascias + Presiones Internas)',
    frente: '¿Qué nos mantiene erguidos todo el día sin agotar los músculos?',
    reverso: 'La cadena estática posterior (fascias y ligamentos desde el cráneo hasta la planta del pie) apoyada por delante sobre dos globos hidráulicos: la presión intratorácica y la presión intraabdominal. Los músculos solo corrigen a pequeñas ráfagas.'
  },
  {
    id: 'teo-10',
    categoria: 'Cadenas Busquet',
    titulo: 'Ligamentos Activos y Hueso Hioides',
    frente: '¿Qué función tienen los músculos profundos pegados a las articulaciones y el hueso hioides?',
    reverso: 'Los músculos profundos (poplíteo, obturadores, transverso espinoso) actúan como "ligamentos activos" guiando el centrado articular. En el cuello, el hueso hioides actúa como un ombligo cervical suspendido que equilibra las cadenas de flexión y cruzadas.'
  },
  {
    id: 'teo-11',
    categoria: 'Cadenas Busquet',
    titulo: 'Falsa pierna corta vs. Verdadera pierna corta',
    frente: '¿Por qué en la camilla una pierna parece más corta sin que el hueso mida menos?',
    reverso: 'Según Léopold Busquet (Tomo IV), un ilíaco en cierre + posterioridad acorta funcionalmente la pierna (hasta ~1 cm) por el ángulo del fémur y rodilla en valgo; un ilíaco en apertura + anterioridad la alarga funcionalmente. No se corrige con alza, sino liberando la cadena.'
  },
  {
    id: 'teo-12',
    categoria: 'Cadenas Busquet',
    titulo: 'Relación Continente-Contenido (Cadena Visceral)',
    frente: '¿Cómo puede una tensión digestiva provocar lumbalgia o dolor cervical?',
    reverso: 'El peritoneo y los mesos unen las vísceras con el diafragma y la pared abdominal. Si hay tensión o congestión interna, las cadenas musculares se enrollan o despliegan para darle confort, y el nervio frénico transmite reflejos hasta las vértebras cervicales (C3-C5).'
  },
  {
    id: 'teo-13',
    categoria: 'Método G.D.S.',
    titulo: 'Cadenas Relacionales (AL vs. PL)',
    frente: '¿Qué diferencia la cadena Antero-Lateral (AL) de la Postero-Lateral (PL)?',
    reverso: 'PL abre y proyecta el cuerpo hacia el mundo exterior (extensión y rotación externa). AL repliega y protege el cuerpo hacia dentro (rotación interna de hombros y caderas, cierre de costillas). En exceso, AL comprime el abdomen y dispara dolor reflejo en PL.'
  },
  {
    id: 'teo-14',
    categoria: 'Método G.D.S.',
    titulo: 'Regla del Triángulo y "No forzar cadenas defensivas"',
    frente: '¿Por qué no conviene abrir a la fuerza los hombros de alguien muy cerrado (AL)?',
    reverso: 'Porque AL es una cadena de protección; forzar su apertura genera inseguridad y más defensa refleja. Primero se entra suavemente por sus extremos (mano/pie), se calma la cadena causal y luego se armoniza con sus dos antagonistas (triángulo).'
  }
];

export const FASCIA_CADENAS = [
  {
    id: 'superficial-posterior',
    modelo: 'Meridianos miofasciales · Anatomy Trains',
    nombre: 'Línea superficial posterior',
    musculos: 'Planta del pie, gemelos, isquiotibiales, ligamento sacrotuberoso y erectores de la columna.',
    funcion: 'Contribuye a extender el cuerpo y a sostener la postura erguida; transmite tensión a lo largo de la parte posterior.'
  },
  {
    id: 'superficial-anterior',
    modelo: 'Meridianos miofasciales · Anatomy Trains',
    nombre: 'Línea superficial anterior',
    musculos: 'Tibial anterior, cuádriceps, recto abdominal, esternocleidomastoideo y tejidos anteriores del tórax.',
    funcion: 'Participa en la flexión del tronco y la cadera, y ayuda a controlar la extensión y el equilibrio entre la parte anterior y posterior.'
  },
  {
    id: 'lateral',
    modelo: 'Meridianos miofasciales · Anatomy Trains',
    nombre: 'Línea lateral',
    musculos: 'Peroneos, tensor de la fascia lata, glúteos medio y menor, oblicuos e intercostales.',
    funcion: 'Ayuda a estabilizar el cuerpo en el plano lateral, mantener el equilibrio y coordinar la inclinación del tronco.'
  },
  {
    id: 'espiral',
    modelo: 'Meridianos miofasciales · Anatomy Trains',
    nombre: 'Línea espiral',
    musculos: 'Esplenios, romboides, oblicuos, fascia toracolumbar, glúteos y músculos de la pierna en trayectos cruzados.',
    funcion: 'Describe conexiones diagonales que participan en la rotación del tronco, la estabilidad y la coordinación durante la marcha.'
  },
  {
    id: 'funcionales',
    modelo: 'Meridianos miofasciales · Anatomy Trains',
    nombre: 'Líneas funcionales anterior y posterior',
    musculos: 'Pectoral mayor, dorsal ancho, oblicuos, recto abdominal y músculos del muslo del lado contrario.',
    funcion: 'Representan transferencias diagonales de fuerza entre brazo, tronco y pierna, útiles para entender gestos como lanzar o golpear.'
  },
  {
    id: 'frontal-profunda',
    modelo: 'Meridianos miofasciales · Anatomy Trains',
    nombre: 'Línea frontal profunda',
    musculos: 'Músculos profundos del pie, tibial posterior, aductores, psoas, diafragma, suelo pélvico y flexores profundos del cuello.',
    funcion: 'Se propone como una vía de soporte interno y coordinación entre respiración, pelvis, cadera y estabilidad del tronco.'
  }
];

// --- 5. OPCIONES DEL AUTOTEST INTELIGENTE ---
export const FASCIA_AUTOTEST_OPCIONES = [
  {
    id: 'obj-pre',
    grupo: 'momento',
    etiqueta: '⚡ Voy a entrenar ahora (Fuerza / BJJ / Boxeo)',
    protocoloId: 'proto-pre3d',
    consejo: 'Prioriza movilidad dinámica al 95 % y rebotes cortos (<1,2 s). Evita estiramientos pasivos largos ahora.'
  },
  {
    id: 'obj-post',
    grupo: 'momento',
    etiqueta: '🧘 Acabo de entrenar / Descarga nocturna',
    protocoloId: 'proto-postbjj',
    consejo: 'Momento ideal para estiramientos globales en descarga (1-3 min) con exhalación larga en suspiro.'
  },
  {
    id: 'obj-noche',
    grupo: 'momento',
    etiqueta: '🌙 Descarga nocturna',
    protocoloId: 'proto-postbjj',
    consejo: 'Busca movimientos suaves y una respiración cómoda, sin forzar.'
  },
  {
    id: 'sig-lumbar',
    grupo: 'senal',
    etiqueta: '🧱 Zona lumbar cargada o sensación de compresión',
    protocoloId: 'ses-gom-6',
    consejo: 'Trabaja siempre en descarga (bombeo discal y suspensión en silla) sin forzar flexiones de pie con peso.'
  },
  {
    id: 'sig-hombros',
    grupo: 'senal',
    etiqueta: '🛡️ Hombros cerrados hacia delante / Antebrazos cargados (AL)',
    protocoloId: 'proto-cadena-al',
    consejo: 'Empieza liberando la mano y el antebrazo antes de abrir el pectoral en candelabro.'
  },
  {
    id: 'sig-cuello',
    grupo: 'senal',
    etiqueta: '🧠 Tensión en nuca, mandíbula apretada (ATM) o estrés',
    protocoloId: 'proto-cuello-atm',
    consejo: 'Usa la toalla enrollada en suboccipitales y aplica "poca fuerza, mucho tiempo" en la mandíbula.'
  },
  {
    id: 'sig-abdomen',
    grupo: 'senal',
    etiqueta: '🌬️ Respiración bloqueada / Costillas cerradas / Pesadez abdominal',
    protocoloId: 'proto-visceral',
    consejo: 'Libera el reborde costal con suspiros largos y revisa el mapa de los 9 cuadrantes abdominales.'
  },
  {
    id: 'sig-pies',
    grupo: 'senal',
    etiqueta: '🦶 Planta del pie tensa, tobillo rígido o rodillas en valgo/varo',
    protocoloId: 'proto-pies',
    consejo: 'Dedica 3 minutos con pelota bajo el arco plantar y desbloquea el tobillo en posición de caballero.'
  }
];