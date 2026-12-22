/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra bjj, seg?n el nombre del modulo.
 */
import { BJJ_CURSOS_ES } from '../data/bjjCourses.js';

/** Genera una clave estable compatible con el progreso guardado por la app anterior. */
export function getBjjLessonKey(courseId, moduleIndex, lessonIndex) {
  if (!Number.isInteger(moduleIndex) || moduleIndex < 0 || !Number.isInteger(lessonIndex) || lessonIndex < 0) {
    throw new Error('El índice de la lección de BJJ no es válido.');
  }
  return `${courseId}_${moduleIndex}_${lessonIndex}`;
}

/** Genera una clave estable para una lección añadida por el usuario. */
export function getBjjExtraLessonKey(id) {
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('El identificador de la lección propia de BJJ no es válido.');
  }
  return `bjj_extra_${id}`;
}

/** Busca un curso del catálogo a partir de su identificador. */
export function findBjjCourse(courseId) {
  return BJJ_CURSOS_ES.find((course) => course.id === courseId) ?? null;
}

/** Busca una lección del catálogo a partir de su clave estable de progreso. */
export function findBjjLesson(key) {
  for (const course of BJJ_CURSOS_ES) {
    for (let moduleIndex = 0; moduleIndex < course.modulos.length; moduleIndex += 1) {
      const module = course.modulos[moduleIndex];
      for (let lessonIndex = 0; lessonIndex < module.clases.length; lessonIndex += 1) {
        const lessonKey = getBjjLessonKey(course.id, moduleIndex, lessonIndex);
        if (lessonKey === key) return { course, module, lesson: module.clases[lessonIndex], key: lessonKey };
      }
    }
  }
  return null;
}

/** Calcula el progreso del catálogo completo y valida la estructura del bloque local. */
export function getBjjProgressSummary(database) {
  const source = database?.bjjData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "bjjData" no es válido.');
  }
  const progress = source.progreso ?? {};
  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) {
    throw new Error('El progreso local de BJJ no tiene un formato válido.');
  }
  const extraLessons = source.clasesExtra ?? [];
  if (!Array.isArray(extraLessons)) {
    throw new Error('La lista local de lecciones propias de BJJ no es válida.');
  }
  let total = 0;
  let completed = 0;
  BJJ_CURSOS_ES.forEach((course) => {
    course.modulos.forEach((module, moduleIndex) => {
      module.clases.forEach((_lesson, lessonIndex) => {
        total += 1;
        const key = getBjjLessonKey(course.id, moduleIndex, lessonIndex);
        if (progress[key]?.done === true) completed += 1;
      });
    });
  });
  extraLessons.forEach((lesson, index) => {
    if (
      !lesson
      || typeof lesson !== 'object'
      || Array.isArray(lesson)
      || typeof lesson.id !== 'string'
      || !lesson.id.trim()
      || !findBjjCourse(lesson.cursoId)
      || typeof lesson.titulo !== 'string'
      || !lesson.titulo.trim()
    ) {
      throw new Error(`La lección propia de BJJ número ${index + 1} no es válida.`);
    }
    total += 1;
    if (progress[getBjjExtraLessonKey(lesson.id)]?.done === true) completed += 1;
  });
  return { total, completed, percentage: total ? Number(((completed / total) * 100).toFixed(1)) : 0 };
}
