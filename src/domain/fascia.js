/**
 * Reglas puras del recomendador fascial; no diagnostican ni sustituyen una valoración sanitaria.
 */
import { FASCIA_AUTOTEST_OPCIONES, FASCIA_PRACTICAS, FASCIA_SESIONES } from '../data/fasciaCatalog.js';

const PRE_PRACTICES = {
  'sig-lumbar': 'pre-lumbar',
  'sig-hombros': 'pre-hombros',
  'sig-cuello': 'pre-cuello',
  'sig-abdomen': 'pre-abdomen',
  'sig-pies': 'pre-pies'
};

export function recommendFasciaSession({ momentoId, senalId = '', senalesIds, senalesDeAlarma = false }) {
  if (senalesDeAlarma) return { requiereValoracion: true, opcion: null, sesion: null };

  const momentOption = FASCIA_AUTOTEST_OPCIONES.find(
    (item) => item.id === momentoId && item.grupo === 'momento'
  );
  if (!momentOption) throw new Error('Selecciona un momento reconocido por el recomendador.');

  const ids = senalesIds ?? (senalId ? [senalId] : []);
  if (!Array.isArray(ids)) throw new Error('Las señales seleccionadas no son válidas.');
  const signalOptions = ids.map((id) => {
    const signal = FASCIA_AUTOTEST_OPCIONES.find((item) => item.id === id && item.grupo === 'senal');
    if (!signal) throw new Error('Selecciona una señal reconocida por el recomendador.');
    return signal;
  });
  const signalOption = signalOptions[0] || null;

  const option = momentOption.id === 'obj-pre' ? momentOption : (signalOption || momentOption);

  let session = FASCIA_SESIONES.find((item) => item.id === option.protocoloId);
  if (!session) throw new Error(`No se encontró la sesión recomendada "${option.protocoloId}".`);

  if (momentOption.id === 'obj-pre' && signalOptions.length) {
    const targeted = signalOptions.map((item) => {
      const id = PRE_PRACTICES[item.id];
      if (!id) throw new Error(`No hay una práctica previa para la señal "${item.id}".`);
      return id;
    });
    const steps = [...new Set([...targeted, ...session.pasos.filter((id) => id !== 'ext-02')])];
    const seconds = steps.reduce((total, id) => {
      const practice = FASCIA_PRACTICAS.find((item) => item.id === id);
      if (!practice) throw new Error(`No se encontró la práctica recomendada "${id}".`);
      return total + practice.duracionSeg * (practice.unilateral ? 2 : 1);
    }, 0);
    session = {
      ...session,
      titulo: 'Activación suave adaptada a tus sensaciones',
      desc: 'Comienza con las zonas seleccionadas y sigue con movilidad general sin saltos. Evita cualquier movimiento que provoque dolor.',
      duracionMin: Math.ceil(seconds / 60),
      pasos: steps
    };
  }

  const alternativas = momentOption.id === 'obj-pre' ? [] : signalOptions.slice(1).map((signal) => {
    const alternative = FASCIA_SESIONES.find((item) => item.id === signal.protocoloId);
    if (!alternative) throw new Error(`No se encontró la sesión recomendada "${signal.protocoloId}".`);
    return { opcion: signal, sesion: alternative };
  });

  return {
    requiereValoracion: false,
    opcion: option,
    senal: signalOption,
    senales: signalOptions,
    sesion: session,
    alternativas
  };
}
