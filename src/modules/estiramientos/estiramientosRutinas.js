/**
 * 8 rutinas preestablecidas del módulo Estiramientos (estilo Retos) y cálculo de duración real.
 */
import { ESTIRAMIENTOS_CATALOGO, getEstiramientoById } from './estiramientosCatalogo.js';

export const BILATERAL_SWITCH_SECONDS = 5;

const step = (id) => ({
  id,
  duracionSeg: getEstiramientoById(id)?.duracionBaseSeg ?? 30
});

export const ESTIRAMIENTOS_RUTINAS = [
  {
    id: 'rut-est-mananeros-6m',
    nombre: '6 Minutos Mañaneros',
    categoria: 'Suave',
    descripcion: 'Despierta la columna, abre el pecho y activa piernas suavemente al empezar el día.',
    duracionEstimada: '~6 min',
    ejercicios: [
      'abdomen_alargamiento_tumbado',
      'lumbar_rodillas_pecho',
      'lumbar_gato_vaca_dinamico',
      'pecho_manos_detras_espalda',
      'isquios_sentado_una_pierna',
      'gemelos_pared'
    ].map(step)
  },
  {
    id: 'rut-est-abrir-pecho',
    nombre: 'Abrir Pecho y Postura',
    categoria: 'Postural',
    descripcion: 'Abre pectorales, moviliza hombros y descarga cervicales tras horas sentado o entrenando empuje.',
    duracionEstimada: '~8 min',
    ejercicios: [
      'pecho_abrazo_dinamico',
      'pecho_puerta_bilateral',
      'pecho_pared_unilateral_codo',
      'hombro_toalla_espalda',
      'dorsal_traccion_punto_fijo',
      'pecho_abrir_corazon_tumbado',
      'cuello_inclinacion_lateral',
      'cuello_diagonal_escapula'
    ].map(step)
  },
  {
    id: 'rut-est-cadena-posterior',
    nombre: 'Cadena Posterior Segura',
    categoria: 'Descarga',
    descripcion: 'Descarga progresiva desde dorsal y lumbar hasta glúteos, isquios, gemelos y fascia plantar.',
    duracionEstimada: '~10 min',
    ejercicios: [
      'dorsal_mahoma',
      'lumbar_rodillas_pecho',
      'gluteo_piriforme_pnf',
      'isquios_tumbado_toalla',
      'isquios_pie_silla',
      'gemelos_pared',
      'soleo_pared_rodilla_doblada',
      'tibial_y_planta_pie'
    ].map(step)
  },
  {
    id: 'rut-est-calentamiento-express',
    nombre: 'Calentamiento Dinámico Express',
    categoria: 'Pre-entreno',
    descripcion: 'Secuencia activa sin rebotes para elevar temperatura y preparar articulaciones antes de entrenar.',
    duracionEstimada: '~6 min',
    ejercicios: [
      'tobillo_puntillas_talones_dinamico',
      'isquios_gusano_dinamico',
      'psoas_spiderman_dinamico',
      'psoas_lunge_giro_dinamico',
      'aductores_lunge_lateral_dinamico',
      'pecho_abrazo_dinamico',
      'hombro_limpiaparabrisas_dinamico'
    ].map(step)
  },
  {
    id: 'rut-est-antebrazos-agarre',
    nombre: 'Antebrazos, Agarre y Muñecas',
    categoria: 'Ideal BJJ / Pesas / PC',
    descripcion: 'Libera flexores, extensores y dedos tras agarres intensos, barra o trabajo prolongado en ordenador.',
    duracionEstimada: '~6 min',
    ejercicios: [
      'manos_dedos_dinamico',
      'antebrazo_palmas_oracion',
      'antebrazo_traccion_flexores_pie',
      'antebrazo_traccion_extensores_pie',
      'antebrazo_flexores_cuadrupedia',
      'antebrazo_extensores_cuadrupedia'
    ].map(step)
  },
  {
    id: 'rut-est-cadera-aductores',
    nombre: 'Cadera Libre y Aductores',
    categoria: 'Movilidad',
    descripcion: 'Trabajo profundo y cómodo para flexibilizar ingle, flexores de cadera y glúteos.',
    duracionEstimada: '~9 min',
    ejercicios: [
      'aductores_lunge_lateral_dinamico',
      'aductores_sumo_codos',
      'psoas_caballero',
      'gluteo_paloma_suelo',
      'aductores_rana',
      'aductores_mariposa',
      'aductores_pared_v'
    ].map(step)
  },
  {
    id: 'rut-est-lumbar-nocturna',
    nombre: 'Descarga Lumbar Nocturna',
    categoria: 'Relajación',
    descripcion: 'Rutina suave en suelo para soltar tensión lumbar y respirar profundo antes de descansar.',
    duracionEstimada: '~8 min',
    ejercicios: [
      'lumbar_gato_vaca_dinamico',
      'dorsal_mahoma',
      'lumbar_rodillas_pecho',
      'lumbar_giro_tumbado',
      'gluteo_piriforme_pnf',
      'psoas_caballero',
      'abdomen_alargamiento_tumbado'
    ].map(step)
  },
  {
    id: 'rut-est-pnf-completa',
    nombre: 'Sesión PNF Completa (Ganar Rango)',
    categoria: 'Avanzada',
    descripcion: 'Protocolo de contracción-relajación de cuerpo completo para ganar amplitud articular con seguridad.',
    duracionEstimada: '~10 min',
    ejercicios: [
      'pecho_pnf_puerta',
      'hombro_posterior_pnf',
      'triceps_tras_nuca_pnf',
      'isquios_pnf_antagonista',
      'aductores_pnf_mariposa',
      'gluteo_piriforme_pnf',
      'gemelos_pnf_toalla',
      'cuello_pnf_tumbado'
    ].map(step)
  }
];

/** Calcula la duración total real en segundos (incluyendo ambos lados + 5 s de cambio en bilaterales). */
export function calculateEstiramientosDuration(ejercicios = [], catalog = ESTIRAMIENTOS_CATALOGO) {
  return ejercicios.reduce((total, entry) => {
    const ex = getEstiramientoById(entry.id, catalog);
    const dur = Math.max(5, Math.round(Number(entry.duracionSeg ?? ex?.duracionBaseSeg ?? 30)));
    if (ex?.bilateral) {
      return total + dur * 2 + BILATERAL_SWITCH_SECONDS;
    }
    return total + dur;
  }, 0);
}

/** Clona una lista de ejercicios de rutina para editar tiempos sin mutar la plantilla original. */
export function cloneRoutineExercises(ejercicios = []) {
  return ejercicios.map((item) => ({
    id: item.id,
    duracionSeg: Math.max(5, Math.round(Number(item.duracionSeg) || 30))
  }));
}

export function formatEstiramientoClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const min = Math.floor(safe / 60);
  const sec = safe % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
