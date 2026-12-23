import { createElement } from '../../ui/dom.js';

const phases = [
  {
    title: '1. Menstruación',
    timing: 'Empieza el día 1 del ciclo, cuando comienza el sangrado.',
    body: 'Se desprende el revestimiento del útero. La menstruación coincide con el inicio de la fase folicular: el calendario las separa para que sea más fácil leerlo.',
    energy: 'El dolor, el sangrado o dormir peor pueden bajar la energía o afectar al ánimo; también hay personas que apenas notan cambios.',
    desire: 'El deseo puede bajar por molestias, mantenerse o subir. El sangrado no permite deducir si alguien quiere intimidad.'
  },
  {
    title: '2. Fase folicular',
    timing: 'Desde el primer día de regla hasta la ovulación; por eso se solapa con la menstruación.',
    body: 'Maduran folículos en el ovario y aumenta el estrógeno. Su duración varía entre personas y entre ciclos.',
    energy: 'Al remitir las molestias menstruales, algunas personas notan más energía o mejor ánimo; no es una respuesta garantizada.',
    desire: 'En algunas personas el deseo empieza a aumentar al acercarse la ovulación; en otras no cambia o sigue otro patrón.'
  },
  {
    title: '3. Ovulación',
    timing: 'El ovario libera un óvulo. No ocurre necesariamente el día 14: suele estimarse en relación con la siguiente regla y puede variar.',
    body: 'El calendario solo ofrece una aproximación. No confirma la ovulación ni sirve por sí solo para evitar un embarazo.',
    energy: 'Puede haber cambios sutiles —por ejemplo, en el moco cervical—, pero no existe una señal emocional o de energía universal.',
    desire: 'Algunos estudios encuentran que el aumento del deseo es algo más frecuente alrededor de esta fase, pero hay mucha variación individual.'
  },
  {
    title: '4. Fase lútea',
    timing: 'Después de ovular y hasta la siguiente menstruación.',
    body: 'La progesterona aumenta durante parte de la fase; si no hay embarazo, las hormonas descienden antes de la regla.',
    energy: 'En los días premenstruales algunas personas experimentan cansancio, cambios de sueño, ansiedad o irritabilidad; otras no tienen estos síntomas.',
    desire: 'El deseo puede cambiar o no. Estar más distante, irritable o menos receptiva no se puede atribuir con seguridad a una fase del ciclo.'
  }
];

const sources = [
  {
    label: 'Cleveland Clinic · fases del ciclo menstrual',
    href: 'https://my.clevelandclinic.org/health/body/10132-menstrual-cycle'
  },
  {
    label: 'NHS · síndrome premenstrual y variabilidad de síntomas',
    href: 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/'
  },
  {
    label: 'Estudio sobre deseo sexual y variabilidad individual (2025)',
    href: 'https://pubmed.ncbi.nlm.nih.gov/41216822/'
  }
];

/** Presenta educación sobre el ciclo sin convertir tendencias poblacionales en predicciones personales. */
export function createIntimateEducationFeature(container) {
  const heading = createElement('h3', '', 'Entender el ciclo y sus posibles cambios');
  const intro = createElement('p', 'muted', 'Guía orientativa, no una predicción de cómo se sentirá o comportará una persona. Cada ciclo y cada cuerpo pueden ser distintos.');
  const disclosure = document.createElement('details');
  disclosure.className = 'intimate-education-disclosure';
  const summary = document.createElement('summary');
  summary.textContent = 'Ver explicación de las cuatro fases';
  const phaseList = createElement('div', 'intimate-education-phases');

  phases.forEach((phase) => {
    const article = createElement('article', 'intimate-education-phase');
    article.append(
      createElement('h4', '', phase.title),
      createElement('p', 'intimate-education-timing', phase.timing),
      createElement('p', '', phase.body),
      createElement('p', '', `Energía y ánimo: ${phase.energy}`),
      createElement('p', '', `Deseo e intimidad: ${phase.desire}`)
    );
    phaseList.append(article);
  });

  const note = createElement('p', 'intimate-education-note', 'El ciclo no permite saber si alguien está receptiva ni sustituye una conversación y el consentimiento en el momento. Si los síntomas son intensos o interfieren con la vida diaria, conviene consultarlo con un profesional sanitario.');
  const sourceHeading = createElement('h4', '', 'Fuentes');
  const sourceList = createElement('ul', 'intimate-education-sources');
  sources.forEach((source) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = source.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = source.label;
    item.append(link);
    sourceList.append(item);
  });

  disclosure.append(summary, phaseList, note, sourceHeading, sourceList);
  return {
    render() {
      container.replaceChildren(heading, intro, disclosure);
    }
  };
}
