/**
 * 8 perfiles completos de estiramientos por deporte:
 * Antes (dinámicos de activación) y Después (estáticos / PNF de descarga).
 */
import { getEstiramientoById } from './estiramientosCatalogo.js';

const step = (id) => ({
  id,
  duracionSeg: getEstiramientoById(id)?.duracionBaseSeg ?? 30
});

export const ESTIRAMIENTOS_DEPORTES = [
  {
    id: 'dep-correr',
    nombre: 'Correr',
    icono: '🏃',
    descripcion: 'Activa tobillo, cadera y cadena posterior antes de correr; descarga gemelo, sóleo, isquios y glúteo al terminar.',
    antes: [
      'tobillo_puntillas_talones_dinamico',
      'isquios_gusano_dinamico',
      'psoas_lunge_giro_dinamico',
      'isquios_avestruz_dinamico',
      'gluteo_sentadilla_4_dinamica'
    ].map(step),
    despues: [
      'gemelos_pared',
      'soleo_pared_rodilla_doblada',
      'isquios_tumbado_toalla',
      'cuadriceps_pie_apoyo',
      'psoas_caballero',
      'gluteo_piriforme_pnf',
      'tibial_y_planta_pie'
    ].map(step)
  },
  {
    id: 'dep-pesas',
    nombre: 'Pesas / Hipertrofia',
    icono: '🏋️',
    descripcion: 'Movilidad escapular, hombros y cadera para levantar seguro y descarga completa tras la sesión de cargas.',
    antes: [
      'pecho_abrazo_dinamico',
      'hombro_toalla_espalda',
      'hombro_lata_dinamico',
      'psoas_spiderman_dinamico',
      'aductores_lunge_lateral_dinamico',
      'gluteo_puente_dinamico'
    ].map(step),
    despues: [
      'pecho_puerta_bilateral',
      'dorsal_colgado_barra',
      'biceps_pared_giro',
      'triceps_tras_nuca_pnf',
      'antebrazo_traccion_flexores_pie',
      'cuadriceps_tumbado_lado',
      'isquios_tumbado_toalla'
    ].map(step)
  },
  {
    id: 'dep-bjj',
    nombre: 'BJJ (Jiu-Jitsu Brasileño)',
    icono: '🥋',
    descripcion: 'Prepara cuello, agarre, columna y caderas para el tatami y libera tensión cervical, de antebrazos y cadera al salir.',
    antes: [
      'cuello_rotacion_dinamica',
      'manos_dedos_dinamico',
      'lumbar_gato_vaca_dinamico',
      'psoas_spiderman_dinamico',
      'lumbar_escorpion_dinamico',
      'aductores_lunge_lateral_dinamico'
    ].map(step),
    despues: [
      'cuello_inclinacion_lateral',
      'cuello_flexion_nuca',
      'antebrazo_flexores_cuadrupedia',
      'antebrazo_extensores_cuadrupedia',
      'pecho_abrir_corazon_tumbado',
      'aductores_rana',
      'gluteo_paloma_suelo',
      'lumbar_giro_tumbado'
    ].map(step)
  },
  {
    id: 'dep-futbol',
    nombre: 'Fútbol',
    icono: '⚽',
    descripcion: 'Activa aductores, tobillo e isquios antes del partido y recupera ingle, cuádriceps y pantorrilla después.',
    antes: [
      'tobillo_puntillas_talones_dinamico',
      'aductores_lunge_lateral_dinamico',
      'psoas_lunge_giro_dinamico',
      'isquios_avestruz_dinamico',
      'gluteo_sentadilla_4_dinamica'
    ].map(step),
    despues: [
      'aductores_mariposa',
      'aductores_pnf_mariposa',
      'isquios_sentado_una_pierna',
      'cuadriceps_caballero_tobillo',
      'psoas_caballero',
      'gemelos_pared',
      'soleo_pared_rodilla_doblada'
    ].map(step)
  },
  {
    id: 'dep-bici',
    nombre: 'Bici (Ciclismo)',
    icono: '🚴',
    descripcion: 'Desbloquea cadera, lumbar y cuello antes de pedalear y abre flexores, pecho y antebrazos tras la ruta.',
    antes: [
      'lumbar_gato_vaca_dinamico',
      'psoas_spiderman_dinamico',
      'gluteo_puente_dinamico',
      'pecho_aberturas_dinamicas',
      'cuello_rotacion_dinamica'
    ].map(step),
    despues: [
      'psoas_caballero',
      'cuadriceps_tumbado_lado',
      'gluteo_piriforme_pnf',
      'isquios_tumbado_toalla',
      'gemelos_pared',
      'pecho_puerta_bilateral',
      'cuello_diagonal_escapula',
      'antebrazo_palmas_oracion'
    ].map(step)
  },
  {
    id: 'dep-padel',
    nombre: 'Pádel',
    icono: '🎾',
    descripcion: 'Activa desplazamientos laterales, muñeca y hombro antes del partido y descarga codo, hombro posterior y gemelo.',
    antes: [
      'tobillo_puntillas_talones_dinamico',
      'aductores_lunge_lateral_dinamico',
      'psoas_lunge_giro_dinamico',
      'hombro_limpiaparabrisas_dinamico',
      'hombro_lata_dinamico',
      'manos_dedos_dinamico'
    ].map(step),
    despues: [
      'antebrazo_traccion_extensores_pie',
      'antebrazo_traccion_flexores_pie',
      'hombro_posterior_pnf',
      'pecho_pared_unilateral_codo',
      'triceps_codo_pared',
      'gemelos_pared',
      'gluteo_giro_sentado'
    ].map(step)
  },
  {
    id: 'dep-calistenia',
    nombre: 'Calistenia / Parque',
    icono: '🧗',
    descripcion: 'Prepara muñecas, hombros y cadena posterior para barras y suelo; descarga dorsal, brazos y abdomen al acabar.',
    antes: [
      'manos_dedos_dinamico',
      'hombro_toalla_espalda',
      'pecho_abrazo_dinamico',
      'isquios_gusano_dinamico',
      'psoas_spiderman_dinamico'
    ].map(step),
    despues: [
      'dorsal_colgado_barra',
      'pecho_puerta_bilateral',
      'biceps_apoyo_posterior',
      'triceps_tras_nuca_pnf',
      'antebrazo_flexores_cuadrupedia',
      'abdomen_cobra_suave'
    ].map(step)
  },
  {
    id: 'dep-oficina',
    nombre: 'Post-Oficina / Conducción',
    icono: '💻',
    descripcion: 'Pausa activa para cuello, muñecas y espalda; descarga postural tras muchas horas sentado o conduciendo.',
    antes: [
      'cuello_rotacion_dinamica',
      'pecho_aberturas_dinamicas',
      'manos_dedos_dinamico',
      'lumbar_gato_vaca_dinamico'
    ].map(step),
    despues: [
      'pecho_manos_detras_espalda',
      'cuello_inclinacion_lateral',
      'cuello_diagonal_escapula',
      'romboides_brazos_frente',
      'psoas_caballero',
      'gluteo_piriforme_pnf',
      'lumbar_rodillas_pecho'
    ].map(step)
  }
];
