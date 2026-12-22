/**
 * Catalogo de datos predeterminados de trainingDefaults; lo importan los dominios o funcionalidades relacionados y no guarda datos del usuario.
 */
export const DEFAULT_GROUPS = [
  'Empuje',
  'Tracción',
  'Pierna Anterior',
  'Cadena Posterior',
  'Core / Facial / Cuello',
  'General'
];

export const DEFAULT_EXERCISES = [
  { id: 'ej-1', nombre: 'Sentadilla · Barra de pesas', disciplina: 'Hipertrofia', musculo: 'Pierna Anterior', modo: 'bilateral', notas: 'Espalda neutra, bajar controlado.', img1: '', img2: '' },
  { id: 'ej-2', nombre: 'Press de banca · Barra de pesas', disciplina: 'Hipertrofia', musculo: 'Empuje', modo: 'bilateral', notas: 'Escápulas retraídas.', img1: '', img2: '' },
  { id: 'ej-3', nombre: 'Remo sentado (Agarre ancho) · Cable', disciplina: 'Hipertrofia', musculo: 'Tracción', modo: 'bilateral', notas: 'Tirar hacia el esternón.', img1: '', img2: '' },
  { id: 'ej-4', nombre: 'Zancada · Mancuerna (Por lado)', disciplina: 'Hipertrofia', musculo: 'Pierna Anterior', modo: 'unilateral', notas: 'Rodilla estable, torso erguido.', img1: '', img2: '' },
  { id: 'ej-5', nombre: 'Tirón frontal · Cable', disciplina: 'Hipertrofia', musculo: 'Tracción', modo: 'bilateral', notas: 'Codos hacia abajo y atrás.', img1: '', img2: '' },
  { id: 'ej-6', nombre: 'Peso muerto rumano · Mancuernas', disciplina: 'Hipertrofia', musculo: 'Cadena Posterior', modo: 'bilateral', notas: 'Bisagra de cadera, tensión en isquios.', img1: '', img2: '' },
  { id: 'ej-7', nombre: 'Plancha Isométrica RKC', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: 'Abdomen, glúteos y cuádriceps activos sin hundir lumbar.', img1: '', img2: '' },
  { id: 'ej-iso-lat', nombre: 'Plancha lateral isométrica (Por lado)', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Core / Facial / Cuello', modo: 'unilateral', notas: 'Codo bajo el hombro, cadera alineada.', img1: '', img2: '' },
  { id: 'ej-iso-deadbug', nombre: 'Dead Bug isométrico', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: 'Presiona palmas contra muslos pegando lumbar al suelo.', img1: '', img2: '' },
  { id: 'ej-iso-pallof', nombre: 'Press Pallof isométrico (Anti-rotación)', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Core / Facial / Cuello', modo: 'unilateral', notas: 'Brazos extendidos frente al esternón resistiendo el giro.', img1: '', img2: '' },
  { id: 'ej-iso-wallsit', nombre: 'Sentadilla isométrica en pared (Wall Sit)', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Pierna Anterior', modo: 'tiempo', notas: 'Rodillas a 90°, espalda apoyada, sin manos en muslos.', img1: '', img2: '' },
  { id: 'ej-iso-gluteo', nombre: 'Puente de glúteo isométrico a una pierna', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Cadena Posterior', modo: 'unilateral', notas: 'Pelvis nivelada sin que caiga el lado libre.', img1: '', img2: '' },
  { id: 'ej-iso-soleo', nombre: 'Elevación de talón isométrica (Sóleo / Aquiles)', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Cadena Posterior', modo: 'unilateral', notas: 'Rodilla ligeramente doblada cargando base del dedo gordo.', img1: '', img2: '' },
  { id: 'ej-iso-hang', nombre: 'Colgado en barra (Dead Hang)', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Tracción', modo: 'tiempo', notas: 'Descompresión de hombros y fuerza de agarre BJJ.', img1: '', img2: '' },
  { id: 'ej-iso-cervical', nombre: 'Isometría cervical suave (4 direcciones)', disciplina: 'Fuerza Funcional e Isométricos', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: 'Resistencia manual progresiva sin dolor.', img1: '', img2: '' },
  { id: 'ej-8', nombre: '90/90 Cadera (Por lado)', disciplina: 'Movilidad y Estiramientos', musculo: 'General', modo: 'unilateral', notas: 'Rotación interna y externa suave (Piriforme / Glúteo menor).', img1: '', img2: '' },
  { id: 'ej-bear', nombre: 'Bear Crawl / Cuadrupedia (Tigre)', disciplina: 'Movilidad y Estiramientos', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: 'Rodillas a 2 cm del suelo, espalda plana.', img1: '', img2: '' },
  { id: 'ej-9', nombre: 'Rodillo Miofascial Dorsal y Lumbar', disciplina: 'Liberación Miofascial', musculo: 'Tracción', modo: 'tiempo', notas: 'Pasadas lentas respirando profundo.', img1: '', img2: '' },
  { id: 'ej-10', nombre: 'Giro de lengua y contorno mandibular', disciplina: 'Yoga y Estilismo Facial', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: '10 giros a cada lado sin tensar cuello.', img1: '', img2: '' },
  { id: 'ej-hiit-1', nombre: 'Burpees', disciplina: 'Cardio y HIIT', musculo: 'General', modo: 'tiempo', notas: 'Ritmo constante, aterrizaje suave.', img1: '', img2: '' },
  { id: 'ej-hiit-2', nombre: 'Kettlebell Swing', disciplina: 'Cardio y HIIT', musculo: 'Cadena Posterior', modo: 'tiempo', notas: 'Bisagra de cadera explosiva.', img1: '', img2: '' },
  { id: 'ej-hiit-3', nombre: 'Escaladores (Mountain Climbers)', disciplina: 'Cardio y HIIT', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: 'Cadera estable, manos firmes.', img1: '', img2: '' },
  { id: 'ej-11', nombre: 'Asalto Técnico / Sparring', disciplina: 'BJJ', musculo: 'General', modo: 'tiempo', notas: 'Control de respiración y postura.', img1: '', img2: '' }
];

export const DEFAULT_ROUTINES = [
  {
    id: 'rut-gemini-a',
    nombre: 'Gemini A',
    completada: 0,
    kgTotales: 0,
    ejercicios: [
      { nombre: 'Sentadilla · Barra de pesas', musculo: 'Pierna Anterior', modo: 'bilateral', series: 3, reps: 8, peso: 70 },
      { nombre: 'Press de banca · Barra de pesas', musculo: 'Empuje', modo: 'bilateral', series: 3, reps: 8, peso: 70 },
      { nombre: 'Remo sentado (Agarre ancho) · Cable', musculo: 'Tracción', modo: 'bilateral', series: 3, reps: 8, peso: 55 },
      { nombre: 'Zancada · Mancuerna (Por lado)', musculo: 'Pierna Anterior', modo: 'unilateral', series: 3, reps: 8, peso: 16 },
      { nombre: 'Tirón frontal · Cable', musculo: 'Tracción', modo: 'bilateral', series: 3, reps: 12, peso: 45 },
      { nombre: 'Plancha Isométrica RKC', musculo: 'Core / Facial / Cuello', modo: 'tiempo', series: 3, reps: 40, peso: 0 }
    ]
  }
];

/** Gestiona clone Default Groups; forma parte del flujo de interfaz del modulo y se conecta con sus reglas o servicios relacionados. */
export function cloneDefaultGroups() {
  return [...DEFAULT_GROUPS];
}

/** Gestiona clone Default Exercises; forma parte del flujo de interfaz del modulo y se conecta con sus reglas o servicios relacionados. */
export function cloneDefaultExercises() {
  return DEFAULT_EXERCISES.map((exercise) => ({ ...exercise }));
}

/** Gestiona clone Default Routines; forma parte del flujo de interfaz del modulo y se conecta con sus reglas o servicios relacionados. */
export function cloneDefaultRoutines() {
  return DEFAULT_ROUTINES.map((routine) => ({
    ...routine,
    ejercicios: routine.ejercicios.map((exercise) => ({ ...exercise }))
  }));
}
