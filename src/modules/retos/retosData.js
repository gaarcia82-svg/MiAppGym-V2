/**
 * Catálogo completo de 88 Retos fijos sin material (76 peso corporal + 12 carrera),
 * generador de pasos, motor de adaptación ("Adaptar hoy"), récords PB y persistencia.
 */
import { toLocalISODate } from '../../domain/date.js';
import {
  RETOS_EXERCISES,
  RETOS_SUBSTITUTIONS,
  getRetoExercise,
  isBilateralRetoExercise
} from './retosExercises.js';

export const RETOS_STORAGE_KEY = 'MiAppGym_Retos';
export const RETOS_TARGET_TOTAL = 88;

export const RETOS_CATEGORIES = [
  'Todos',
  'Cuerpo completo',
  'Fuerza',
  'Cardio',
  'Core',
  'Carrera'
];

export const RETOS_DIFFICULTIES = ['Todas', 'Suave', 'Media', 'Intensa'];

export const RETOS_ADAPT_FILTERS = [
  { id: 'sin_saltos', label: '🔇 Sin saltos / Silencioso' },
  { id: 'espacio_pequeno', label: '📐 Espacio pequeño' },
  { id: 'sin_apoyo', label: '🪑 Sin equipo de apoyo' },
  { id: 'evitar_pierna', label: '🦵 Evitar pierna' },
  { id: 'evitar_hombro_pecho', label: '💪 Evitar hombro/pecho' }
];

const r = (exerciseId, reps, note = '') => ({ exerciseId, unidad: 'reps', cantidad: reps, ...(note ? { nota: note } : {}) });
const s = (exerciseId, seconds, note = '') => ({ exerciseId, unidad: 'segundos', cantidad: seconds, ...(note ? { nota: note } : {}) });
const m = (exerciseId, meters, note = '') => ({ exerciseId, unidad: 'metros', cantidad: meters, ...(note ? { nota: note } : {}) });

/**
 * 88 retos fijos originales: 76 de peso corporal + 12 de carrera.
 */
export const RETOS_CATALOG = [
  // ---- 1–12: Catálogo inicial ----
  {
    id: 'reto-01-bruma', numero: 1, nombre: 'Bruma', categoria: 'Cuerpo completo', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('sentadillas', 12), r('flexiones', 8), r('abdominales', 12), r('jumping_jacks', 20)]
  },
  {
    id: 'reto-02-centella', numero: 2, nombre: 'Centella', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: 'Escalera 30-20-10 · Por tiempo', escalera: [30, 20, 10], rondas: 3, tiempoEstimadoMin: 14,
    ejercicios: [r('burpees', 30), r('sentadillas', 30), r('zancadas_atras', 30)]
  },
  {
    id: 'reto-03-roble', numero: 3, nombre: 'Roble', categoria: 'Fuerza', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 12,
    ejercicios: [r('flexiones', 10), s('plancha_baja', 30), r('fondos_silla', 10), r('escaladores', 20)]
  },
  {
    id: 'reto-04-cima', numero: 4, nombre: 'Cima', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 15,
    ejercicios: [r('sentadillas', 15), r('zancadas_atras', 12), r('puente_gluteo', 15), r('elevaciones_gemelo', 20)]
  },
  {
    id: 'reto-05-acero', numero: 5, nombre: 'Acero', categoria: 'Core', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 11,
    ejercicios: [r('abdominales', 15), s('plancha_lateral', 25), r('elevaciones_piernas', 12), r('dead_bug', 12)]
  },
  {
    id: 'reto-06-pulso', numero: 6, nombre: 'Pulso', categoria: 'Cuerpo completo', subcategoria: 'Sin saltos', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 12,
    ejercicios: [r('sentadilla_lenta', 12), r('flexiones', 10), r('superman', 12), r('toques_hombro', 16)]
  },
  {
    id: 'reto-07-tormenta', numero: 7, nombre: 'Tormenta', categoria: 'Cuerpo completo', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 18,
    ejercicios: [r('burpees', 10), r('flexiones', 10), r('sentadilla_salto', 15), r('abdominales', 15)]
  },
  {
    id: 'reto-08-horizonte', numero: 8, nombre: 'Horizonte', categoria: 'Cardio', subcategoria: 'Resistencia', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 12 min', duracionSeg: 720, rondas: 1, tiempoEstimadoMin: 12,
    ejercicios: [r('sentadillas', 10), r('flexiones', 8), r('zancadas_atras', 12), r('jumping_jacks', 15)]
  },
  {
    id: 'reto-09-eje', numero: 9, nombre: 'Eje', categoria: 'Cuerpo completo', subcategoria: 'Movilidad', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('walkout', 6), r('sentadilla_pausa', 10, 'Pausa de 2 s'), s('plancha_alta', 30), r('gato_vaca', 10)]
  },
  {
    id: 'reto-10-vertigo', numero: 10, nombre: 'Vértigo', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '2 rondas · Por tiempo', rondas: 2, tiempoEstimadoMin: 11,
    ejercicios: [r('jumping_jacks', 50), r('escaladores', 40), r('sentadillas', 30), r('abdominales', 20), r('burpees', 10)]
  },
  {
    id: 'reto-11-kilometro-vivo', numero: 11, nombre: 'Kilómetro Vivo', categoria: 'Carrera', dificultad: 'Media',
    tipo: 'carrera', formato: 'for_time', formatoTexto: '1 ronda · Por tiempo (1000 m)', rondas: 1, tiempoEstimadoMin: 6,
    ejercicios: [m('carrera_continua', 1000, 'Ritmo constante o cronómetro libre')]
  },
  {
    id: 'reto-12-series-viento', numero: 12, nombre: 'Series de Viento', categoria: 'Carrera', dificultad: 'Intensa',
    tipo: 'carrera', formato: 'intervalos', formatoTexto: 'Intervalos · 6 rondas', rondas: 6, tiempoEstimadoMin: 12,
    ejercicios: [m('sprint_carrera', 200, 'O 45 s intensos'), s('caminar_suave', 60)]
  },

  // ---- A. Cuerpo completo (13–24) ----
  {
    id: 'reto-13-marea', numero: 13, nombre: 'Marea', categoria: 'Cuerpo completo', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('sentadillas', 10), r('flexion_inclinada', 8), r('puente_gluteo', 10), r('toques_hombro', 12)]
  },
  {
    id: 'reto-14-fragua', numero: 14, nombre: 'Fragua', categoria: 'Cuerpo completo', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('sentadillas', 12), r('flexiones', 10), r('abdominales', 15), r('sprawl', 10)]
  },
  {
    id: 'reto-15-lanza', numero: 15, nombre: 'Lanza', categoria: 'Cuerpo completo', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: 'Escalera 20-16-12-8-4 · Por tiempo', escalera: [20, 16, 12, 8, 4], rondas: 5, tiempoEstimadoMin: 14,
    ejercicios: [r('sentadillas', 20), r('flexiones', 20), r('abdominales', 20)]
  },
  {
    id: 'reto-16-relampago', numero: 16, nombre: 'Relámpago', categoria: 'Cuerpo completo', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 17,
    ejercicios: [r('burpees', 8), r('sentadilla_salto', 12), r('flexiones', 10), r('escaladores', 20)]
  },
  {
    id: 'reto-17-nucleo', numero: 17, nombre: 'Núcleo', categoria: 'Cuerpo completo', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 15 min', duracionSeg: 900, rondas: 1, tiempoEstimadoMin: 15,
    ejercicios: [r('sentadilla_sumo', 10), r('flexiones', 8), r('zancadas_atras', 12), s('plancha_baja', 20)]
  },
  {
    id: 'reto-18-ancla', numero: 18, nombre: 'Ancla', categoria: 'Cuerpo completo', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('walkout_flexion', 6), r('zancadas_atras', 12), r('puente_gluteo', 15), s('plancha_alta', 30)]
  },
  {
    id: 'reto-19-colmena', numero: 19, nombre: 'Colmena', categoria: 'Cuerpo completo', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'emom', formatoTexto: 'EMOM 12 min', duracionSeg: 720, rondas: 6, tiempoEstimadoMin: 12,
    emomBloques: [
      { etiqueta: 'Minuto impar', ejercicios: [r('sentadillas', 12), r('flexiones', 8)] },
      { etiqueta: 'Minuto par', ejercicios: [r('jumping_jacks', 20), r('crunch_bicicleta', 12)] }
    ],
    ejercicios: [r('sentadillas', 12), r('flexiones', 8), r('jumping_jacks', 20), r('crunch_bicicleta', 12)]
  },
  {
    id: 'reto-20-duna', numero: 20, nombre: 'Duna', categoria: 'Cuerpo completo', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 12,
    ejercicios: [r('sentadillas', 15), r('flexion_ancha', 10), r('superman', 12), r('giros_rusos', 16), r('jumping_jacks', 20)]
  },
  {
    id: 'reto-21-brasa', numero: 21, nombre: 'Brasa', categoria: 'Cuerpo completo', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 16,
    ejercicios: [r('burpees', 10), r('fondos_silla', 12), r('zancadas_atras', 16), r('elevaciones_piernas', 16)]
  },
  {
    id: 'reto-22-cumbre', numero: 22, nombre: 'Cumbre', categoria: 'Cuerpo completo', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: 'Pirámide 5-10-15-10-5 · Por tiempo', escalera: [5, 10, 15, 10, 5], rondas: 5, tiempoEstimadoMin: 15,
    ejercicios: [r('burpees', 5), r('flexiones', 5), r('sentadillas', 5)]
  },
  {
    id: 'reto-23-senda', numero: 23, nombre: 'Senda', categoria: 'Cuerpo completo', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 10 min', duracionSeg: 600, rondas: 1, tiempoEstimadoMin: 10,
    ejercicios: [r('sentadilla_lenta', 8), r('flexiones', 6), r('dead_bug', 10), s('skipping_suave', 16)]
  },
  {
    id: 'reto-24-volcan', numero: 24, nombre: 'Volcán', categoria: 'Cuerpo completo', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 20,
    ejercicios: [r('sprawl', 12), r('flexion_pike', 12), r('zancada_salto', 16), r('escaladores', 24), r('abdominales', 15)]
  },

  // ---- B. Fuerza — Tren superior (25–35) ----
  {
    id: 'reto-25-yunque', numero: 25, nombre: 'Yunque', categoria: 'Fuerza', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 12,
    ejercicios: [r('flexiones', 10), r('flexion_diamante', 8), r('superman', 12), s('plancha_alta', 20)]
  },
  {
    id: 'reto-26-escudo', numero: 26, nombre: 'Escudo', categoria: 'Fuerza', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('flexion_inclinada', 8), r('fondos_silla', 10), r('angeles_suelo', 12), r('toques_hombro', 16)]
  },
  {
    id: 'reto-27-martillo', numero: 27, nombre: 'Martillo', categoria: 'Fuerza', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 16,
    ejercicios: [r('flexion_ancha', 12), r('flexion_pike', 10), r('flexion_diamante', 10), s('plancha_baja', 30)]
  },
  {
    id: 'reto-28-viga', numero: 28, nombre: 'Viga', categoria: 'Fuerza', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 10 min', duracionSeg: 600, rondas: 1, tiempoEstimadoMin: 10,
    ejercicios: [r('flexiones', 8), r('fondos_silla', 10), r('toques_hombro', 14), r('superman', 10)]
  },
  {
    id: 'reto-29-muro', numero: 29, nombre: 'Muro', categoria: 'Fuerza', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('flexion_pike', 10), r('flexion_ancha', 12), r('walkout_flexion', 6), s('plancha_alta', 30)]
  },
  {
    id: 'reto-30-boveda', numero: 30, nombre: 'Bóveda', categoria: 'Fuerza', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: 'Escalera 15-12-9-6-3 · Por tiempo', rondas: 5, tiempoEstimadoMin: 14,
    secuenciaRondas: [
      [r('flexiones', 15), r('fondos_silla', 15), r('walkout', 8)],
      [r('flexiones', 12), r('fondos_silla', 12), r('walkout', 6)],
      [r('flexiones', 9), r('fondos_silla', 9), r('walkout', 5)],
      [r('flexiones', 6), r('fondos_silla', 6), r('walkout', 3)],
      [r('flexiones', 3), r('fondos_silla', 3), r('walkout', 2)]
    ],
    ejercicios: [r('flexiones', 15), r('fondos_silla', 15), r('walkout', 8)]
  },
  {
    id: 'reto-31-tension', numero: 31, nombre: 'Tensión', categoria: 'Fuerza', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 12,
    ejercicios: [r('flexiones', 10, 'Bajada lenta 3 s'), r('superman', 10, 'Pausa de 2 s'), s('plancha_baja', 25), r('angeles_suelo', 10)]
  },
  {
    id: 'reto-32-faro', numero: 32, nombre: 'Faro', categoria: 'Fuerza', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'emom', formatoTexto: 'EMOM 10 min', duracionSeg: 600, rondas: 5, tiempoEstimadoMin: 10,
    emomBloques: [
      { etiqueta: 'Minuto impar', ejercicios: [r('flexion_ancha', 10)] },
      { etiqueta: 'Minuto par', ejercicios: [r('fondos_silla', 12), r('toques_hombro', 10)] }
    ],
    ejercicios: [r('flexion_ancha', 10), r('fondos_silla', 12), r('toques_hombro', 10)]
  },
  {
    id: 'reto-33-pua', numero: 33, nombre: 'Púa', categoria: 'Fuerza', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 15,
    ejercicios: [r('flexion_pike', 12), r('flexion_diamante', 12), r('walkout_flexion', 8), r('superman', 15)]
  },
  {
    id: 'reto-34-rama', numero: 34, nombre: 'Rama', categoria: 'Fuerza', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('flexion_inclinada', 10), r('superman', 10), r('toques_hombro', 12), r('walkout', 10)]
  },
  {
    id: 'reto-35-bastion', numero: 35, nombre: 'Bastión', categoria: 'Fuerza', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 18,
    ejercicios: [r('flexiones', 15), r('fondos_silla', 12), r('flexion_pike', 10), r('toques_hombro', 20)]
  },

  // ---- C. Pierna y glúteo (36–46) ----
  {
    id: 'reto-36-roca', numero: 36, nombre: 'Roca', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('sentadilla_sumo', 16), r('zancada_lateral', 12, '6 por lado'), r('puente_gluteo', 15), s('sentadilla_pared', 30)]
  },
  {
    id: 'reto-37-resorte', numero: 37, nombre: 'Resorte', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('sentadilla_salto', 12), r('zancada_salto', 12), r('elevaciones_gemelo', 20), r('puente_una_pierna', 12, '6 por lado')]
  },
  {
    id: 'reto-38-pilar', numero: 38, nombre: 'Pilar', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 11,
    ejercicios: [r('sentadilla_lenta', 12), r('zancadas_atras', 10), r('puente_gluteo', 15), s('sentadilla_pared', 20)]
  },
  {
    id: 'reto-39-tranco', numero: 39, nombre: 'Tranco', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 16,
    ejercicios: [r('zancadas_atras', 16), r('zancada_lateral', 12, '6 por lado'), r('sentadillas', 16), r('elevaciones_gemelo', 24)]
  },
  {
    id: 'reto-40-muelle', numero: 40, nombre: 'Muelle', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 12 min', duracionSeg: 720, rondas: 1, tiempoEstimadoMin: 12,
    ejercicios: [r('sentadilla_sumo', 15), r('puente_gluteo', 12), r('patinadores', 12), r('elevaciones_gemelo', 20)]
  },
  {
    id: 'reto-41-zocalo', numero: 41, nombre: 'Zócalo', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 15,
    ejercicios: [s('sentadilla_pared', 45), r('sentadilla_pausa', 15), r('puente_una_pierna', 16, '8 por lado'), r('elevaciones_gemelo', 20)]
  },
  {
    id: 'reto-42-estela', numero: 42, nombre: 'Estela', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: 'Escalera 20-15-10-5 · Por tiempo', escalera: [20, 15, 10, 5], rondas: 4, tiempoEstimadoMin: 12,
    ejercicios: [r('sentadillas', 20), r('zancadas_atras', 20), r('puente_gluteo', 20)]
  },
  {
    id: 'reto-43-gacela', numero: 43, nombre: 'Gacela', categoria: 'Cardio', subcategoria: 'Pierna', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 15,
    ejercicios: [r('sentadilla_salto', 15), r('patinadores', 16), r('zancadas_atras', 16), r('elevaciones_gemelo', 30)]
  },
  {
    id: 'reto-44-basalto', numero: 44, nombre: 'Basalto', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 18,
    ejercicios: [r('sentadilla_sumo', 20), r('zancada_salto', 16), r('puente_una_pierna', 16, '8 por lado'), s('sentadilla_pared', 40)]
  },
  {
    id: 'reto-45-arista', numero: 45, nombre: 'Arista', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'emom', formatoTexto: 'EMOM 12 min', duracionSeg: 720, rondas: 4, tiempoEstimadoMin: 12,
    emomBloques: [
      { etiqueta: 'Minuto 1', ejercicios: [r('sentadillas', 18)] },
      { etiqueta: 'Minuto 2', ejercicios: [r('zancadas_atras', 14)] },
      { etiqueta: 'Minuto 3', ejercicios: [s('sentadilla_pared', 40)] }
    ],
    ejercicios: [r('sentadillas', 18), r('zancadas_atras', 14), s('sentadilla_pared', 40)]
  },
  {
    id: 'reto-46-talon', numero: 46, nombre: 'Talón', categoria: 'Fuerza', subcategoria: 'Pierna', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 11,
    ejercicios: [r('sentadilla_sumo', 12), r('puente_una_pierna', 10, '5 por lado'), r('elevaciones_gemelo', 25), r('zancada_lateral', 12, '6 por lado')]
  },

  // ---- D. Core y estabilidad (47–57) ----
  {
    id: 'reto-47-quilla', numero: 47, nombre: 'Quilla', categoria: 'Core', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 13,
    ejercicios: [s('hollow_hold', 25), r('giros_rusos', 16), r('elevaciones_piernas', 12), s('plancha_baja', 30)]
  },
  {
    id: 'reto-48-nudo', numero: 48, nombre: 'Nudo', categoria: 'Core', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('dead_bug', 12), s('plancha_lateral', 20), r('abdominales', 12), r('superman', 12)]
  },
  {
    id: 'reto-49-pendulo', numero: 49, nombre: 'Péndulo', categoria: 'Core', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('crunch_bicicleta', 20), r('patadas_tijera', 20), s('plancha_lateral', 30), r('abdominales', 15)]
  },
  {
    id: 'reto-50-cuerda', numero: 50, nombre: 'Cuerda', categoria: 'Core', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 10 min', duracionSeg: 600, rondas: 1, tiempoEstimadoMin: 10,
    ejercicios: [r('abdominales', 12), r('escaladores', 16), r('elevaciones_piernas', 12), r('toques_hombro', 16)]
  },
  {
    id: 'reto-51-coraza', numero: 51, nombre: 'Coraza', categoria: 'Core', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 16,
    ejercicios: [s('plancha_baja', 40), s('plancha_lateral', 30), s('hollow_hold', 30), r('patadas_tijera', 20)]
  },
  {
    id: 'reto-52-huso', numero: 52, nombre: 'Huso', categoria: 'Core', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 11,
    ejercicios: [r('giros_rusos', 16), r('crunch_bicicleta', 16), r('dead_bug', 12), s('paso_oso', 25)]
  },
  {
    id: 'reto-53-sello', numero: 53, nombre: 'Sello', categoria: 'Core', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: 'Escalera 20-16-12-8 · Por tiempo', escalera: [20, 16, 12, 8], rondas: 4, tiempoEstimadoMin: 12,
    ejercicios: [r('abdominales', 20), r('giros_rusos', 20), r('escaladores', 20)]
  },
  {
    id: 'reto-54-orbita', numero: 54, nombre: 'Órbita', categoria: 'Core', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 15,
    ejercicios: [r('elevaciones_piernas', 16), r('crunch_bicicleta', 24), r('toques_hombro', 20), s('paso_oso', 30)]
  },
  {
    id: 'reto-55-bisel', numero: 55, nombre: 'Bisel', categoria: 'Core', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'emom', formatoTexto: 'EMOM 8 min', duracionSeg: 480, rondas: 4, tiempoEstimadoMin: 8,
    emomBloques: [
      { etiqueta: 'Minuto impar', ejercicios: [s('plancha_baja', 30)] },
      { etiqueta: 'Minuto par', ejercicios: [r('dead_bug', 14), r('superman', 12)] }
    ],
    ejercicios: [s('plancha_baja', 30), r('dead_bug', 14), r('superman', 12)]
  },
  {
    id: 'reto-56-trama', numero: 56, nombre: 'Trama', categoria: 'Core', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('abdominales', 15), r('superman', 15), r('patadas_tijera', 20), s('plancha_alta', 30)]
  },
  {
    id: 'reto-57-vertice', numero: 57, nombre: 'Vértice', categoria: 'Core', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 19,
    ejercicios: [r('elevaciones_piernas', 15), r('giros_rusos', 20), s('hollow_hold', 30), r('escaladores', 30), s('plancha_lateral', 25)]
  },

  // ---- E. Cardio y acondicionamiento (58–68) ----
  {
    id: 'reto-58-chispa', numero: 58, nombre: 'Chispa', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'intervalos', formatoTexto: 'Intervalos · 4 rondas', rondas: 4, tiempoEstimadoMin: 8,
    ejercicios: [s('rodillas_altas', 30), s('jumping_jacks', 30), s('escaladores', 30), s('descanso', 30)]
  },
  {
    id: 'reto-59-rafaga', numero: 59, nombre: 'Ráfaga', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('burpees', 10), r('rodillas_altas', 20), r('patinadores', 20), r('jumping_jacks', 30)]
  },
  {
    id: 'reto-60-galope', numero: 60, nombre: 'Galope', categoria: 'Cardio', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 10 min', duracionSeg: 600, rondas: 1, tiempoEstimadoMin: 10,
    ejercicios: [r('jumping_jacks', 20), r('sprawl', 12), r('escaladores', 20), r('sentadillas', 12)]
  },
  {
    id: 'reto-61-onda', numero: 61, nombre: 'Onda', categoria: 'Cardio', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('jumping_jacks', 30), r('patinadores', 20), r('rodillas_altas', 16), r('sprawl', 8)]
  },
  {
    id: 'reto-62-huracan', numero: 62, nombre: 'Huracán', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '5 rondas · Por tiempo', rondas: 5, tiempoEstimadoMin: 19,
    ejercicios: [r('burpees', 12), r('escaladores', 30), r('sentadilla_salto', 20), r('jumping_jacks', 40)]
  },
  {
    id: 'reto-63-turbina', numero: 63, nombre: 'Turbina', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'emom', formatoTexto: 'EMOM 12 min', duracionSeg: 720, rondas: 4, tiempoEstimadoMin: 12,
    emomBloques: [
      { etiqueta: 'Minuto 1', ejercicios: [r('burpees', 12)] },
      { etiqueta: 'Minuto 2', ejercicios: [r('rodillas_altas', 35)] },
      { etiqueta: 'Minuto 3', ejercicios: [r('escaladores', 30)] }
    ],
    ejercicios: [r('burpees', 12), r('rodillas_altas', 35), r('escaladores', 30)]
  },
  {
    id: 'reto-64-fuego', numero: 64, nombre: 'Fuego', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: 'Escalera 10-8-6-4-2 · Por tiempo', rondas: 5, tiempoEstimadoMin: 13,
    secuenciaRondas: [
      [r('burpees', 10), r('sprawl', 10), r('zancada_salto', 20)],
      [r('burpees', 8), r('sprawl', 8), r('zancada_salto', 16)],
      [r('burpees', 6), r('sprawl', 6), r('zancada_salto', 12)],
      [r('burpees', 4), r('sprawl', 4), r('zancada_salto', 8)],
      [r('burpees', 2), r('sprawl', 2), r('zancada_salto', 4)]
    ],
    ejercicios: [r('burpees', 10), r('sprawl', 10), r('zancada_salto', 20)]
  },
  {
    id: 'reto-65-latigo', numero: 65, nombre: 'Látigo', categoria: 'Cardio', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 13,
    ejercicios: [r('patinadores', 24), r('escaladores', 20), r('crunch_bicicleta', 16), r('jumping_jacks', 30)]
  },
  {
    id: 'reto-66-cometa', numero: 66, nombre: 'Cometa', categoria: 'Cardio', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'intervalos', formatoTexto: 'Intervalos · 6 rondas', rondas: 6, tiempoEstimadoMin: 9,
    ejercicios: [s('jumping_jacks', 40), s('sentadillas', 20), s('descanso', 30)]
  },
  {
    id: 'reto-67-sismo', numero: 67, nombre: 'Sismo', categoria: 'Cardio', dificultad: 'Intensa',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 12,
    ejercicios: [r('rodillas_altas', 40), r('patinadores', 30), r('sprawl', 20), r('burpees', 10)]
  },
  {
    id: 'reto-68-aire', numero: 68, nombre: 'Aire', categoria: 'Cardio', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 8 min', duracionSeg: 480, rondas: 1, tiempoEstimadoMin: 8,
    ejercicios: [s('skipping_suave', 20), r('sentadillas', 10), r('jumping_jacks', 10), r('abdominales', 10)]
  },

  // ---- F. Sin saltos / Silenciosos y Movilidad (69–78) ----
  {
    id: 'reto-69-calma', numero: 69, nombre: 'Calma', categoria: 'Cuerpo completo', subcategoria: 'Silencioso', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('sentadilla_pausa', 10), r('walkout', 8), r('gato_vaca', 10), r('angeles_suelo', 12)]
  },
  {
    id: 'reto-70-sombra', numero: 70, nombre: 'Sombra', categoria: 'Cuerpo completo', subcategoria: 'Silencioso', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 13,
    ejercicios: [r('sentadilla_lenta', 12), r('flexiones', 10), r('toques_hombro', 16), r('zancadas_atras', 12)]
  },
  {
    id: 'reto-71-alba', numero: 71, nombre: 'Alba', categoria: 'Cuerpo completo', subcategoria: 'Movilidad', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 10,
    ejercicios: [r('gato_vaca', 10), r('walkout', 8), r('puente_gluteo', 12), r('dead_bug', 12), r('angeles_suelo', 10)]
  },
  {
    id: 'reto-72-silencio', numero: 72, nombre: 'Silencio', categoria: 'Cuerpo completo', subcategoria: 'Silencioso', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'amrap', formatoTexto: 'AMRAP 12 min', duracionSeg: 720, rondas: 1, tiempoEstimadoMin: 12,
    ejercicios: [r('sentadilla_sumo', 12), r('flexion_diamante', 10), r('superman', 12), s('paso_oso', 20)]
  },
  {
    id: 'reto-73-brisa', numero: 73, nombre: 'Brisa', categoria: 'Cuerpo completo', subcategoria: 'Silencioso', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 11,
    ejercicios: [r('zancada_lateral', 12, '6 por lado'), r('sentadilla_pausa', 10), r('puente_gluteo', 12), s('plancha_baja', 20)]
  },
  {
    id: 'reto-74-lino', numero: 74, nombre: 'Lino', categoria: 'Cuerpo completo', subcategoria: 'Movilidad', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 11,
    ejercicios: [r('angeles_suelo', 12), r('gato_vaca', 10), r('zancadas_atras', 12), s('sentadilla_pared', 30), r('dead_bug', 12)]
  },
  {
    id: 'reto-75-pausa', numero: 75, nombre: 'Pausa', categoria: 'Cuerpo completo', subcategoria: 'Silencioso', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 14,
    ejercicios: [r('sentadilla_pausa', 10, 'Pausa de 3 s'), r('flexiones', 10, 'Lentas'), r('puente_una_pierna', 12, '6 por lado'), s('plancha_alta', 30)]
  },
  {
    id: 'reto-76-firme', numero: 76, nombre: 'Firme', categoria: 'Core', subcategoria: 'Isométrico', dificultad: 'Media',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '4 rondas · Por tiempo', rondas: 4, tiempoEstimadoMin: 13,
    ejercicios: [s('sentadilla_pared', 30), s('plancha_baja', 30), s('plancha_lateral', 25), s('paso_oso', 25)]
  },
  {
    id: 'reto-77-cauce', numero: 77, nombre: 'Cauce', categoria: 'Cuerpo completo', subcategoria: 'Silencioso', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'for_time', formatoTexto: '3 rondas · Por tiempo', rondas: 3, tiempoEstimadoMin: 12,
    ejercicios: [r('walkout_flexion', 6), r('sentadilla_lenta', 12), r('gato_vaca', 10), r('superman', 12), r('giros_rusos', 16)]
  },
  {
    id: 'reto-78-sereno', numero: 78, nombre: 'Sereno', categoria: 'Cuerpo completo', subcategoria: 'Silencioso', dificultad: 'Suave',
    tipo: 'peso_corporal', formato: 'emom', formatoTexto: 'EMOM 10 min', duracionSeg: 600, rondas: 5, tiempoEstimadoMin: 10,
    emomBloques: [
      { etiqueta: 'Minuto impar', ejercicios: [r('sentadilla_pausa', 12), r('walkout', 6)] },
      { etiqueta: 'Minuto par', ejercicios: [r('dead_bug', 14), r('angeles_suelo', 10)] }
    ],
    ejercicios: [r('sentadilla_pausa', 12), r('walkout', 6), r('dead_bug', 14), r('angeles_suelo', 10)]
  },

  // ---- G. Carrera (79–88) — total 12 retos de carrera ----
  {
    id: 'reto-79-paso-firme', numero: 79, nombre: 'Paso Firme', categoria: 'Carrera', dificultad: 'Suave',
    tipo: 'carrera', formato: 'for_time', formatoTexto: '1 ronda · Por tiempo (2000 m)', rondas: 1, tiempoEstimadoMin: 12,
    ejercicios: [m('carrera_continua', 2000, 'Ritmo cómodo y fluido')]
  },
  {
    id: 'reto-80-tres-mil', numero: 80, nombre: 'Tres Mil', categoria: 'Carrera', dificultad: 'Media',
    tipo: 'carrera', formato: 'for_time', formatoTexto: '1 ronda · Por tiempo (3000 m)', rondas: 1, tiempoEstimadoMin: 17,
    ejercicios: [m('carrera_continua', 3000)]
  },
  {
    id: 'reto-81-cinco-kilometros', numero: 81, nombre: 'Cinco Kilómetros', categoria: 'Carrera', dificultad: 'Media',
    tipo: 'carrera', formato: 'for_time', formatoTexto: '1 ronda · Por tiempo (5000 m)', rondas: 1, tiempoEstimadoMin: 28,
    ejercicios: [m('carrera_continua', 5000)]
  },
  {
    id: 'reto-82-ocho-mil', numero: 82, nombre: 'Ocho Mil', categoria: 'Carrera', dificultad: 'Intensa',
    tipo: 'carrera', formato: 'for_time', formatoTexto: '1 ronda · Por tiempo (8000 m)', rondas: 1, tiempoEstimadoMin: 45,
    ejercicios: [m('carrera_continua', 8000, 'Carrera de resistencia')]
  },
  {
    id: 'reto-83-diez-mil', numero: 83, nombre: 'Diez Mil', categoria: 'Carrera', dificultad: 'Intensa',
    tipo: 'carrera', formato: 'for_time', formatoTexto: '1 ronda · Por tiempo (10 000 m)', rondas: 1, tiempoEstimadoMin: 56,
    ejercicios: [m('carrera_continua', 10000)]
  },
  {
    id: 'reto-84-doble-cuatrocientos', numero: 84, nombre: 'Doble Cuatrocientos', categoria: 'Carrera', dificultad: 'Intensa',
    tipo: 'carrera', formato: 'intervalos', formatoTexto: 'Intervalos · 5 rondas', rondas: 5, tiempoEstimadoMin: 16,
    ejercicios: [m('sprint_carrera', 400, 'Ritmo rápido'), s('caminar_suave', 90)]
  },
  {
    id: 'reto-85-escalera-pista', numero: 85, nombre: 'Escalera de Pista', categoria: 'Carrera', dificultad: 'Intensa',
    tipo: 'carrera', formato: 'intervalos', formatoTexto: 'Intervalos · 1 secuencia', rondas: 1, tiempoEstimadoMin: 14,
    ejercicios: [
      m('sprint_carrera', 100), s('caminar_suave', 60),
      m('sprint_carrera', 200), s('caminar_suave', 60),
      m('sprint_carrera', 400), s('caminar_suave', 60),
      m('sprint_carrera', 200), s('caminar_suave', 60),
      m('sprint_carrera', 100)
    ]
  },
  {
    id: 'reto-86-fartlek-libre', numero: 86, nombre: 'Fartlek Libre', categoria: 'Carrera', dificultad: 'Media',
    tipo: 'carrera', formato: 'intervalos', formatoTexto: 'Intervalos · 8 rondas', rondas: 8, tiempoEstimadoMin: 16,
    ejercicios: [s('sprint_carrera', 60, 'Ritmo vivo'), s('skipping_suave', 60, 'Trote suave')]
  },
  {
    id: 'reto-87-milla-rapida', numero: 87, nombre: 'Milla Rápida', categoria: 'Carrera', dificultad: 'Media',
    tipo: 'carrera', formato: 'for_time', formatoTexto: '1 ronda · Por tiempo (1600 m)', rondas: 1, tiempoEstimadoMin: 9,
    ejercicios: [m('carrera_continua', 1600, 'Ritmo alto y estable')]
  },
  {
    id: 'reto-88-cuesta-potencia', numero: 88, nombre: 'Cuesta o Potencia', categoria: 'Carrera', dificultad: 'Intensa',
    tipo: 'carrera', formato: 'intervalos', formatoTexto: 'Intervalos · 8 rondas', rondas: 8, tiempoEstimadoMin: 15,
    ejercicios: [m('sprint_carrera', 100, 'Sprint intenso o 20 s rápidos'), s('caminar_suave', 75)]
  }
];

export function formatRetoClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(safe / 3600);
  const min = Math.floor((safe % 3600) / 60);
  const sec = safe % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function formatRetoTarget(step) {
  if (!step) return '';
  if (step.unidad === 'segundos') return `${step.cantidad} s`;
  if (step.unidad === 'metros') return `${step.cantidad} m`;
  return `${step.cantidad} repeticiones`;
}

export function formatRetoTargetShort(step) {
  if (!step) return '';
  if (step.unidad === 'segundos') return `${step.cantidad} s`;
  if (step.unidad === 'metros') return `${step.cantidad} m`;
  return `${step.cantidad} reps`;
}

function substituteExerciseId(exerciseId, activeFilters) {
  let currentId = exerciseId;
  const reasons = [];

  for (const filterId of activeFilters) {
    const exercise = getRetoExercise(currentId);
    if (!exercise) continue;
    const tags = exercise.etiquetas || [];
    const needsSub = (
      (filterId === 'sin_saltos' && tags.includes('con_saltos'))
      || (filterId === 'sin_apoyo' && tags.includes('apoyo_silla'))
      || (filterId === 'evitar_pierna' && tags.includes('pierna'))
      || (filterId === 'evitar_hombro_pecho' && tags.includes('tren_superior'))
    );
    if (needsSub && RETOS_SUBSTITUTIONS[filterId]?.[currentId]) {
      currentId = RETOS_SUBSTITUTIONS[filterId][currentId];
      reasons.push(filterId);
    }
  }
  return { exerciseId: currentId, substituted: currentId !== exerciseId, reasons };
}

/**
 * Adapta un reto a los filtros seleccionados en "Adaptar hoy".
 * Devuelve { compatible, reto, substitutionsCount }.
 */
export function adaptRetoForFilters(reto, activeFilters = []) {
  const filters = Array.isArray(activeFilters) ? activeFilters : [];
  if (!filters.length) {
    return { compatible: true, reto, substitutionsCount: 0 };
  }

  // Espacio pequeño o evitar pierna excluye retos puros de carrera
  if (reto.tipo === 'carrera' && (filters.includes('espacio_pequeno') || filters.includes('evitar_pierna') || filters.includes('sin_saltos'))) {
    return { compatible: false, reto, substitutionsCount: 0 };
  }

  let substitutionsCount = 0;
  const mapStep = (step) => {
    const res = substituteExerciseId(step.exerciseId, filters);
    if (res.substituted) substitutionsCount += 1;
    return {
      ...step,
      exerciseId: res.exerciseId,
      originalExerciseId: res.substituted ? step.exerciseId : undefined
    };
  };

  const adapted = {
    ...reto,
    ejercicios: reto.ejercicios.map(mapStep),
    ...(Array.isArray(reto.secuenciaRondas)
      ? { secuenciaRondas: reto.secuenciaRondas.map((round) => round.map(mapStep)) }
      : {}),
    ...(Array.isArray(reto.emomBloques)
      ? { emomBloques: reto.emomBloques.map((blk) => ({ ...blk, ejercicios: blk.ejercicios.map(mapStep) })) }
      : {})
  };

  return { compatible: true, reto: adapted, substitutionsCount };
}

/**
 * Expande un reto en la lista ordenada de pasos ejecutables por el reproductor.
 */
export function buildRetoSteps(reto) {
  const steps = [];
  const pushStep = (rawStep, roundIndex, totalRounds, indexInRound, totalInRound, blockLabel = '') => {
    const ex = getRetoExercise(rawStep.exerciseId) || {
      id: rawStep.exerciseId,
      nombre: rawStep.exerciseId,
      imagen: '',
      tecnica: '',
      grupoMuscular: 'General',
      etiquetas: []
    };
    steps.push({
      ...rawStep,
      exercise: ex,
      bilateral: isBilateralRetoExercise(ex),
      roundIndex,
      totalRounds,
      indexInRound,
      totalInRound,
      blockLabel
    });
  };

  if (Array.isArray(reto.secuenciaRondas) && reto.secuenciaRondas.length) {
    const totalRounds = reto.secuenciaRondas.length;
    reto.secuenciaRondas.forEach((roundItems, rIdx) => {
      roundItems.forEach((item, iIdx) => pushStep(item, rIdx + 1, totalRounds, iIdx + 1, roundItems.length));
    });
    return steps;
  }

  if (Array.isArray(reto.escalera) && reto.escalera.length) {
    const totalRounds = reto.escalera.length;
    reto.escalera.forEach((qty, rIdx) => {
      reto.ejercicios.forEach((item, iIdx) => {
        pushStep({ ...item, cantidad: qty }, rIdx + 1, totalRounds, iIdx + 1, reto.ejercicios.length);
      });
    });
    return steps;
  }

  if (reto.formato === 'emom' && Array.isArray(reto.emomBloques) && reto.emomBloques.length) {
    const totalMinutes = Math.max(1, Math.round((reto.duracionSeg || 600) / 60));
    for (let minute = 0; minute < totalMinutes; minute += 1) {
      const blk = reto.emomBloques[minute % reto.emomBloques.length];
      blk.ejercicios.forEach((item, iIdx) => {
        pushStep(item, minute + 1, totalMinutes, iIdx + 1, blk.ejercicios.length, `Minuto ${minute + 1} · ${blk.etiqueta}`);
      });
    }
    return steps;
  }

  if (reto.formato === 'amrap') {
    reto.ejercicios.forEach((item, iIdx) => {
      pushStep(item, 1, 0, iIdx + 1, reto.ejercicios.length);
    });
    return steps;
  }

  const totalRounds = Math.max(1, Number(reto.rondas) || 1);
  for (let round = 1; round <= totalRounds; round += 1) {
    reto.ejercicios.forEach((item, iIdx) => {
      pushStep(item, round, totalRounds, iIdx + 1, reto.ejercicios.length);
    });
  }
  return steps;
}

export function normalizeRetoAttempt(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const timestamp = Number(src.timestamp) || Date.now();
  const date = new Date(timestamp);
  return {
    id: typeof src.id === 'string' && src.id ? src.id : `reto-run-${timestamp}`,
    retoId: String(src.retoId || ''),
    retoNombre: String(src.retoNombre || 'Reto'),
    formato: String(src.formato || 'for_time'),
    duracionSeg: Math.max(1, Math.round(Number(src.duracionSeg) || 1)),
    rondasCompletadas: Math.max(0, Math.round(Number(src.rondasCompletadas) || 0)),
    repsTotales: Math.max(0, Math.round(Number(src.repsTotales) || 0)),
    sensacion: String(src.sensacion || 'Bien'),
    adaptado: Boolean(src.adaptado),
    fecha: typeof src.fecha === 'string' && src.fecha ? src.fecha : toLocalISODate(date),
    hora: typeof src.hora === 'string' && src.hora
      ? src.hora
      : `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
    timestamp
  };
}

/** Determina si un intento nuevo mejora el récord personal (PB) respecto a intentos previos. */
export function isNewPersonalBest(attempt, previousAttempts = []) {
  const same = previousAttempts.filter((item) => item.retoId === attempt.retoId);
  if (!same.length) return true;
  if (attempt.formato === 'amrap') {
    const bestPrevRounds = Math.max(...same.map((a) => Number(a.rondasCompletadas) || 0));
    const bestPrevReps = Math.max(...same.filter((a) => (Number(a.rondasCompletadas) || 0) === bestPrevRounds).map((a) => Number(a.repsTotales) || 0));
    if (attempt.rondasCompletadas > bestPrevRounds) return true;
    return attempt.rondasCompletadas === bestPrevRounds && attempt.repsTotales > bestPrevReps;
  }
  const bestPrevSec = Math.min(...same.map((a) => Number(a.duracionSeg) || Infinity));
  return attempt.duracionSeg < bestPrevSec;
}

/** Agrupa récords PB, número de veces completado y evolución frente al intento anterior. */
export function computeRetoRecords(history = []) {
  const byReto = new Map();
  const sorted = [...history]
    .map(normalizeRetoAttempt)
    .sort((a, b) => b.timestamp - a.timestamp);

  sorted.forEach((entry) => {
    if (!entry.retoId) return;
    if (!byReto.has(entry.retoId)) byReto.set(entry.retoId, []);
    byReto.get(entry.retoId).push(entry);
  });

  const records = {};
  byReto.forEach((attempts, retoId) => {
    const latest = attempts[0];
    const previous = attempts[1] || null;
    const isAmrap = latest.formato === 'amrap';
    let best = attempts[0];
    attempts.forEach((cand) => {
      if (isAmrap) {
        if (cand.rondasCompletadas > best.rondasCompletadas
          || (cand.rondasCompletadas === best.rondasCompletadas && cand.repsTotales > best.repsTotales)) {
          best = cand;
        }
      } else if (cand.duracionSeg < best.duracionSeg) {
        best = cand;
      }
    });

    let deltaText = 'Primera marca registrada';
    if (previous) {
      if (isAmrap) {
        const diff = latest.rondasCompletadas - previous.rondasCompletadas;
        deltaText = diff > 0 ? `+${diff} rondas vs anterior` : (diff < 0 ? `${diff} rondas vs anterior` : 'Igual que la vez anterior');
      } else {
        const diff = latest.duracionSeg - previous.duracionSeg;
        deltaText = diff < 0
          ? `${formatRetoClock(Math.abs(diff))} más rápido`
          : (diff > 0 ? `+${formatRetoClock(diff)} vs anterior` : 'Mismo tiempo que la anterior');
      }
    }

    records[retoId] = {
      retoId,
      retoNombre: latest.retoNombre,
      formato: latest.formato,
      count: attempts.length,
      best,
      latest,
      previous,
      deltaText,
      pbLabel: isAmrap
        ? `${best.rondasCompletadas} rondas`
        : formatRetoClock(best.duracionSeg)
    };
  });

  return records;
}

export function createRetoGeneralSession(attempt, now = new Date()) {
  const norm = normalizeRetoAttempt(attempt);
  const fecha = toLocalISODate(now);
  const hora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return {
    id: `reto-ses-${norm.timestamp}`,
    fecha,
    hora,
    disciplina: 'Retos',
    subtipo: norm.retoNombre,
    nombre: `Reto · ${norm.retoNombre}`,
    minutos: Math.max(1, Math.round(norm.duracionSeg / 60)),
    segundos: norm.duracionSeg,
    volumen: 0,
    musculos: {},
    valoracion: norm.sensacion,
    notas: `${norm.rondasCompletadas} rondas · ${formatRetoClock(norm.duracionSeg)} · Sensación: ${norm.sensacion}`
  };
}

export function loadRetosStorage() {
  try {
    const raw = globalThis.localStorage?.getItem(RETOS_STORAGE_KEY);
    if (!raw) return { history: [], exercisePhotos: {} };
    const parsed = JSON.parse(raw);
    const photos = parsed?.exercisePhotos && typeof parsed.exercisePhotos === 'object' && !Array.isArray(parsed.exercisePhotos)
      ? parsed.exercisePhotos
      : {};
    return {
      history: Array.isArray(parsed?.history) ? parsed.history.map(normalizeRetoAttempt) : [],
      exercisePhotos: photos
    };
  } catch {
    return { history: [], exercisePhotos: {} };
  }
}

export function saveRetosStorage(payload) {
  try {
    globalThis.localStorage?.setItem(RETOS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Evita fallo en navegación privada.
  }
}

export function getCatalogStats() {
  const bodyweight = RETOS_CATALOG.filter((item) => item.tipo === 'peso_corporal').length;
  const running = RETOS_CATALOG.filter((item) => item.tipo === 'carrera').length;
  return { total: RETOS_CATALOG.length, bodyweight, running };
}

export { RETOS_EXERCISES };
