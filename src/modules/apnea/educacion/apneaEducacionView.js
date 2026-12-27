/**
 * Vista educativa modular del módulo de Apneas (5 pestañas limpias):
 * 1) Guía paso a paso  2) CO2 vs. O2  3) Sensaciones  4) Tablas y niveles  5) Seguridad y test
 * Reutiliza voiceCoach.js para lectura opcional en voz alta y guarda progreso en MiAppGym_Apnea_Educacion.
 */
import {
  APNEA_CO2_O2_COMPARISON,
  APNEA_EDU_TABS,
  APNEA_GLOSSARY,
  APNEA_INTRO_PILLS,
  APNEA_MYTHS,
  APNEA_PROGRESSION_LEVELS,
  APNEA_QUIZ_QUESTIONS,
  APNEA_SAFETY_CHECKLIST,
  APNEA_SENSATIONS_MAP,
  buildEducationalPreviewTable,
  gradeApneaQuiz,
  loadApneaEducacionProgress,
  saveApneaEducacionProgress
} from './apneaEducacionData.js';
import { createVoiceCoach } from '../../../services/voiceCoach.js';
import { createElement } from '../../../ui/dom.js';
import { showToast } from '../../../ui/toast.js';

const EDU_CSS_HREF = './src/modules/apnea/educacion/apneaEducacion.css';

function ensureApneaEducacionStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.head.querySelector('link[data-apnea-educacion-css]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = EDU_CSS_HREF;
  link.dataset.apneaEducacionCss = 'true';
  document.head.append(link);
}

function formatClock(seconds) {
  const safe = Math.max(0, Math.round(Number(seconds) || 0));
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

export function createApneaEducacionView({
  container,
  getPersonalBest = () => 90,
  onBackToPractice = () => {},
  onLaunchPractice = () => {},
  runAction = (fn) => fn()
}) {
  if (!container) return { render() {}, stopVoice() {}, destroy() {} };
  ensureApneaEducacionStyles();

  const voiceCoach = createVoiceCoach();
  let progress = loadApneaEducacionProgress();
  let activeTab = progress.tabActiva || 'guia';
  let calcType = 'CO2';
  let calcPb = Math.max(15, Math.min(600, Number(getPersonalBest?.()) || 90));
  let calcIntensity = 50;
  let quizAnswers = {};
  let quizResult = null;
  let speaking = false;

  const root = createElement('section', 'apnea-edu-root');
  root.setAttribute('aria-label', 'Academia educativa de Apneas');
  container.replaceChildren(root);

  function persist() {
    progress = saveApneaEducacionProgress({ ...progress, tabActiva: activeTab });
  }

  function stopVoice() {
    if (!speaking) return;
    voiceCoach.stop();
    speaking = false;
  }

  function speakText(text) {
    voiceCoach.setEnabled(true);
    voiceCoach.unlockVoice({ silentSpeech: false });
    voiceCoach.stop();
    voiceCoach.announcePhase(text);
    speaking = true;
  }

  function toggleLessonRead(id) {
    const set = new Set(progress.leccionesLeidas);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    progress = { ...progress, leccionesLeidas: [...set] };
    persist();
    render();
  }

  function toggleChecklist(id) {
    const set = new Set(progress.checklistMarcado);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    progress = { ...progress, checklistMarcado: [...set] };
    persist();
    render();
  }

  function buildHeader() {
    const header = createElement('div', 'ae-header');
    const titleBox = createElement('div', '');
    const readCount = progress.leccionesLeidas.length;
    const totalLessons = APNEA_INTRO_PILLS.length;
    titleBox.append(
      createElement('h3', '', '🎓 Academia de Apnea (en seco)'),
      createElement('p', '', 'De cero a práctica consciente: cómo funciona tu cuerpo y cómo entrenar con seguridad.')
    );

    const actions = createElement('div', 'ae-nav-actions');
    actions.append(createElement('span', 'ae-progress-pill', `Leído: ${readCount}/${totalLessons}`));

    const backPractice = createElement('button', 'ae-btn-soft', '🌊 Ir a Tablas');
    backPractice.type = 'button';
    backPractice.addEventListener('click', () => {
      stopVoice();
      onBackToPractice();
    });

    const homeBtn = createElement('button', 'ae-btn-ghost', '← Inicio');
    homeBtn.type = 'button';
    homeBtn.dataset.navigate = 'inicio';
    homeBtn.addEventListener('click', () => stopVoice());

    actions.append(backPractice, homeBtn);
    header.append(titleBox, actions);
    return header;
  }

  function buildTabsBar() {
    const nav = createElement('nav', 'ae-tabs');
    nav.setAttribute('aria-label', 'Secciones educativas de Apnea');
    APNEA_EDU_TABS.forEach((tab) => {
      const btn = createElement('button', `ae-tab${activeTab === tab.id ? ' active' : ''}`, tab.label);
      btn.type = 'button';
      btn.setAttribute('aria-selected', String(activeTab === tab.id));
      btn.addEventListener('click', () => {
        stopVoice();
        activeTab = tab.id;
        persist();
        render();
      });
      nav.append(btn);
    });
    return nav;
  }

  function renderGuiaTab(body) {
    APNEA_INTRO_PILLS.forEach((pill) => {
      const isRead = progress.leccionesLeidas.includes(pill.id);
      const card = createElement('article', 'ae-card');
      const head = createElement('div', 'ae-head-row');
      head.append(
        createElement('span', 'ae-badge', pill.etiqueta),
        createElement('span', `ae-badge${isRead ? ' ok' : ''}`, isRead ? '✓ Comprendido' : 'Pendiente')
      );
      card.append(head, createElement('h4', '', pill.titulo));
      pill.parrafos.forEach((txt) => card.append(createElement('p', '', txt)));

      const row = createElement('div', 'ae-actions');
      const readBtn = createElement('button', 'ae-btn-soft', isRead ? '✓ Marcar pendiente' : '✓ Marcar como leído');
      readBtn.type = 'button';
      readBtn.addEventListener('click', () => toggleLessonRead(pill.id));

      const voiceBtn = createElement('button', 'ae-btn-ghost', '🔊 Escuchar resumen');
      voiceBtn.type = 'button';
      voiceBtn.addEventListener('click', () => runAction(() => speakText(pill.resumenVoz)));

      const stopBtn = createElement('button', 'ae-btn-ghost', '⏹ Silenciar');
      stopBtn.type = 'button';
      stopBtn.addEventListener('click', () => stopVoice());

      row.append(readBtn, voiceBtn, stopBtn);
      card.append(row);
      body.append(card);
    });

    // Glosario rápido entre paréntesis
    const glossCard = createElement('section', 'ae-card');
    glossCard.append(
      createElement('h4', '', '📖 Glosario rápido (términos clave)'),
      createElement('p', 'ae-muted', 'Toca cada concepto para ver su explicación en lenguaje sencillo.')
    );
    APNEA_GLOSSARY.forEach((entry) => {
      const det = document.createElement('details');
      det.className = 'ae-accordion';
      det.append(createElement('summary', '', entry.termino), createElement('p', '', entry.definicion));
      glossCard.append(det);
    });
    const cta = createElement('button', 'ae-btn-primary', '🌊 Probar preparación y Tabla CO₂ suave');
    cta.type = 'button';
    cta.addEventListener('click', () => {
      stopVoice();
      onLaunchPractice({ type: 'CO2', intensity: 40, preparation: '4-6', preparationSeconds: 120 });
    });
    glossCard.append(cta);
    body.append(glossCard);
  }

  function renderCo2O2Tab(body) {
    // Esquema visual sencillo de CO2 vs O2 durante una apnea
    const visual = createElement('section', 'ae-card');
    visual.append(
      createElement('h4', '', '📊 Qué ocurre por dentro en una apnea tranquila'),
      createElement('p', 'ae-muted', 'Durante los primeros momentos, el CO₂ sube rápido y dispara las ganas de respirar mientras el O₂ sigue todavía en zona amplia.')
    );
    const bars = createElement('div', 'ae-visual-bars');
    [
      ['Avisador (CO₂)', 78, '#2B4EE6', 'Sube antes → te avisa con margen'],
      ['Reserva (O₂)', 88, '#0D9488', 'Baja despacio en reposo']
    ].forEach(([label, pct, color, note]) => {
      const row = createElement('div', 'ae-bar-row');
      const track = createElement('div', 'ae-bar-track');
      const fill = createElement('div', 'ae-bar-fill');
      fill.style.width = `${pct}%`;
      fill.style.background = color;
      track.append(fill);
      row.append(createElement('span', '', label), track);
      bars.append(row, createElement('small', 'ae-muted', note));
    });
    visual.append(bars);
    body.append(visual);

    const grid = createElement('div', 'ae-grid-2');
    APNEA_CO2_O2_COMPARISON.forEach((gas) => {
      const card = createElement('article', 'ae-card ae-gas-card');
      card.style.borderTopColor = gas.color;
      const top = createElement('div', 'ae-head-row');
      const sigla = createElement('span', 'ae-gas-sigla', gas.sigla);
      sigla.style.color = gas.color;
      top.append(sigla, createElement('span', 'ae-badge', gas.sigla === 'CO₂' ? 'Tolerancia' : 'Resistencia'));
      card.append(
        top,
        createElement('h4', '', gas.nombre),
        createElement('p', '', `💡 Analogía: ${gas.analogia}`),
        createElement('p', '', gas.queHace),
        createElement('p', '', `📋 En práctica: ${gas.comoSeEntrena}`),
        createElement('p', 'ae-muted', gas.consejo)
      );
      const launch = createElement('button', 'ae-btn-soft', `▶ Abrir Tabla ${gas.sigla === 'CO₂' ? 'CO₂' : 'O₂'} en el reproductor`);
      launch.type = 'button';
      launch.addEventListener('click', () => {
        stopVoice();
        onLaunchPractice({ type: gas.id === 'o2' ? 'O2' : 'CO2', intensity: gas.id === 'o2' ? 50 : 45 });
      });
      card.append(launch);
      grid.append(card);
    });
    body.append(grid);

    // Mitos vs. realidad
    const mythsCard = createElement('section', 'ae-card');
    mythsCard.append(createElement('h4', '', '🚫 Mitos frecuentes y errores de principiante'));
    APNEA_MYTHS.forEach((item) => {
      const det = document.createElement('details');
      det.className = 'ae-accordion';
      det.open = item.id === 'mito_hiperventilar';
      det.append(
        createElement('summary', '', item.mito),
        createElement('p', '', item.realidad)
      );
      mythsCard.append(det);
    });
    body.append(mythsCard);
  }

  function renderSensacionesTab(body) {
    const intro = createElement('section', 'ae-card');
    intro.append(
      createElement('h4', '', '🧭 Mapa de sensaciones: qué es normal y cuándo parar'),
      createElement('p', '', 'Saber de antemano qué vas a notar quita el miedo inicial y te ayuda a distinguir un aviso normal de una señal de alarma real.')
    );
    const readAudio = createElement('button', 'ae-btn-soft', '🔊 Escuchar guía de sensaciones');
    readAudio.type = 'button';
    readAudio.addEventListener('click', () => runAction(() => {
      speakText(
        'Fase 1: calma y pulso estable. Fase 2: primer aviso suave de tragar saliva. ' +
        'Fase 3: contracciones diafragmáticas involuntarias por el dióxido de carbono. ' +
        'Señales de alarma: mareo fuerte, visión túnel u hormigueo intenso; en ese caso para de inmediato y respira normal.'
      );
    }));
    intro.append(readAudio);
    body.append(intro);

    APNEA_SENSATIONS_MAP.forEach((stage) => {
      const isAlarm = stage.nivel === 'alarma';
      const card = createElement('article', `ae-card ae-sensation-card${isAlarm ? ' is-alarm' : ''}`);
      card.style.borderLeftColor = stage.color;
      const badgeClass = isAlarm ? 'danger' : stage.nivel === 'atencion' ? 'warn' : 'ok';
      card.append(
        createElement('span', `ae-badge ${badgeClass}`, stage.fase),
        createElement('h4', '', stage.titulo),
        createElement('p', '', `Qué notas: ${stage.queNotas}`),
        createElement('p', '', `Qué hacer: ${stage.queHacer}`)
      );
      body.append(card);
    });

    const cta = createElement('button', 'ae-btn-primary', '✋ Practicar marcando tus primeras ganas de respirar');
    cta.type = 'button';
    cta.addEventListener('click', () => {
      stopVoice();
      onLaunchPractice({ type: 'CO2', intensity: 40, preparation: '4-6', preparationSeconds: 120 });
    });
    body.append(cta);
  }

  function renderTablasTab(body) {
    // Calculadora orientativa de tablas en seco
    const calcCard = createElement('section', 'ae-card');
    calcCard.append(
      createElement('h4', '', '🧮 Calculadora orientativa de tablas (en seco)'),
      createElement('p', 'ae-muted', 'Parte de tu última prueba de contención guardada (o escribe un tiempo cómodo en segundos) para ver cómo se reparten descansos y pausas.')
    );

    const form = createElement('div', 'ae-calc-form');

    const typeField = createElement('label', 'ae-field', 'Tipo de tabla');
    const typeSelect = document.createElement('select');
    typeSelect.append(
      new Option('CO₂ · Tolerancia (descansos decrecientes)', 'CO2'),
      new Option('O₂ · Resistencia (apneas progresivas)', 'O2')
    );
    typeSelect.value = calcType;
    typeSelect.addEventListener('change', () => { calcType = typeSelect.value; render(); });
    typeField.append(typeSelect);

    const pbField = createElement('label', 'ae-field', 'Referencia cómoda en reposo (s)');
    const pbInput = document.createElement('input');
    pbInput.type = 'number';
    pbInput.min = '15';
    pbInput.max = '600';
    pbInput.step = '5';
    pbInput.value = String(calcPb);
    pbInput.addEventListener('change', () => {
      calcPb = Math.max(15, Math.min(600, Math.round(Number(pbInput.value) || 90)));
      render();
    });
    pbField.append(pbInput);

    const intField = createElement('label', 'ae-field', 'Intensidad CO₂ (%)');
    const intInput = document.createElement('input');
    intInput.type = 'number';
    intInput.min = '30';
    intInput.max = '75';
    intInput.step = '5';
    intInput.value = String(calcIntensity);
    intInput.disabled = calcType === 'O2';
    intInput.addEventListener('change', () => {
      calcIntensity = Math.max(30, Math.min(75, Math.round(Number(intInput.value) || 50)));
      render();
    });
    intField.append(intInput);

    form.append(typeField, pbField, intField);
    calcCard.append(form);

    const preview = buildEducationalPreviewTable({
      type: calcType,
      personalBestSeconds: calcPb,
      intensity: calcIntensity
    });

    const tableWrap = createElement('div', 'ae-table-wrap');
    const tableEl = document.createElement('table');
    tableEl.className = 'ae-table';
    tableEl.innerHTML = '<thead><tr><th>Ronda</th><th>Descanso (respirando suave)</th><th>Apnea orientativa</th></tr></thead>';
    const tbody = document.createElement('tbody');
    preview.rounds.forEach((r, idx) => {
      const tr = document.createElement('tr');
      tr.append(
        createElement('td', '', `Ronda ${idx + 1}`),
        createElement('td', '', formatClock(r.restSeconds)),
        createElement('td', '', formatClock(r.holdSeconds))
      );
      tbody.append(tr);
    });
    tableEl.append(tbody);
    tableWrap.append(tableEl);

    calcCard.append(
      tableWrap,
      createElement('p', 'ae-muted', `Duración estimada con 2 min de preparación: ${formatClock(preview.totalSeconds)}`),
      createElement('div', 'ae-notice', `⚠️ ${preview.avisoEducativo}`)
    );

    const useBtn = createElement('button', 'ae-btn-primary', `🚀 Cargar esta tabla ${calcType} en el reproductor`);
    useBtn.type = 'button';
    useBtn.addEventListener('click', () => {
      stopVoice();
      onLaunchPractice({
        type: calcType,
        pb: calcPb,
        intensity: calcIntensity,
        preparation: '4-6',
        preparationSeconds: 120
      });
    });
    calcCard.append(useBtn);
    body.append(calcCard);

    // 4 niveles de progresión
    const levelsTitle = createElement('section', 'ae-card');
    levelsTitle.append(
      createElement('h4', '', '📈 Progresión de novel a experto'),
      createElement('p', 'ae-muted', 'Sube de escalón solo cuando el anterior te resulte cómodo y repetible durante varias semanas.')
    );
    body.append(levelsTitle);

    APNEA_PROGRESSION_LEVELS.forEach((lvl) => {
      const card = createElement('article', 'ae-card');
      card.append(
        createElement('span', 'ae-badge', lvl.nivel),
        createElement('h4', '', lvl.titulo),
        createElement('p', '', `Objetivo: ${lvl.objetivo}`),
        createElement('p', '', `Práctica sugerida: ${lvl.practica}`),
        createElement('p', 'ae-muted', `Frecuencia orientativa: ${lvl.frecuencia}`)
      );
      const goBtn = createElement('button', 'ae-btn-soft', `▶ Abrir práctica sugerida (${lvl.preset.type} · ${lvl.preset.intensity}%)`);
      goBtn.type = 'button';
      goBtn.addEventListener('click', () => {
        stopVoice();
        onLaunchPractice({ ...lvl.preset, pb: calcPb });
      });
      card.append(goBtn);
      body.append(card);
    });
  }

  function renderSeguridadTab(body) {
    // Checklist de reglas de oro
    const checkCard = createElement('section', 'ae-card');
    const checkedCount = progress.checklistMarcado.length;
    const head = createElement('div', 'ae-head-row');
    head.append(
      createElement('h4', '', '🛡️ Reglas de oro (innegociables)'),
      createElement('span', `ae-badge ${checkedCount === APNEA_SAFETY_CHECKLIST.length ? 'ok' : 'warn'}`, `${checkedCount}/${APNEA_SAFETY_CHECKLIST.length} confirmadas`)
    );
    checkCard.append(head);

    const list = createElement('div', 'ae-checklist');
    APNEA_SAFETY_CHECKLIST.forEach((rule) => {
      const lbl = createElement('label', 'ae-check-item');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = progress.checklistMarcado.includes(rule.id);
      cb.addEventListener('change', () => toggleChecklist(rule.id));
      lbl.append(cb, createElement('span', '', rule.texto));
      list.append(lbl);
    });
    checkCard.append(list);
    body.append(checkCard);

    // Mini-test de 5 preguntas
    const quizCard = createElement('section', 'ae-card');
    const qHead = createElement('div', 'ae-head-row');
    qHead.append(createElement('h4', '', '✅ Mini-test rápido (5 preguntas)'));
    if (progress.ultimoTest) {
      qHead.append(
        createElement(
          'span',
          `ae-badge ${progress.ultimoTest.score >= 4 ? 'ok' : 'warn'}`,
          `Última nota: ${progress.ultimoTest.score}/${progress.ultimoTest.total}`
        )
      );
    }
    quizCard.append(qHead, createElement('p', 'ae-muted', 'Comprueba en 1 minuto si dominas los conceptos clave y las reglas de seguridad.'));

    const form = document.createElement('form');
    form.className = 'ae-stack';
    APNEA_QUIZ_QUESTIONS.forEach((q) => {
      const box = createElement('div', 'ae-quiz-q');
      box.append(createElement('strong', '', q.pregunta));
      q.opciones.forEach((optText, idx) => {
        const optLbl = createElement('label', 'ae-quiz-opt');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = q.id;
        radio.value = String(idx);
        radio.checked = quizAnswers[q.id] === idx;
        radio.addEventListener('change', () => { quizAnswers[q.id] = idx; });
        optLbl.append(radio, createElement('span', '', optText));
        box.append(optLbl);
      });

      const fb = quizResult?.details?.find((d) => d.id === q.id);
      if (fb) {
        box.append(
          createElement(
            'div',
            `ae-quiz-feedback ${fb.correct ? 'ok' : 'err'}`,
            `${fb.correct ? '✓ Correcta' : '✕ Revisa'} · ${fb.explicacion}`
          )
        );
      }
      form.append(box);
    });

    const submitBtn = createElement('button', 'ae-btn-primary', 'Corregir mini-test');
    submitBtn.type = 'submit';
    form.append(submitBtn);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      runAction(() => {
        quizResult = gradeApneaQuiz(quizAnswers);
        progress = {
          ...progress,
          ultimoTest: {
            score: quizResult.score,
            total: quizResult.total,
            fecha: new Date().toISOString().slice(0, 10)
          }
        };
        persist();
        showToast(
          quizResult.passed
            ? `✓ ¡Muy bien! ${quizResult.score}/${quizResult.total} aciertos`
            : `Resultado: ${quizResult.score}/${quizResult.total} · repasa las respuestas marcadas`
        );
        render();
      });
    });

    quizCard.append(form);
    body.append(quizCard);
  }

  function render() {
    const latestPb = Number(getPersonalBest?.());
    if (Number.isFinite(latestPb) && latestPb >= 15 && latestPb <= 600 && !root.querySelector('input[type="number"]')) {
      calcPb = Math.round(latestPb);
    }

    root.replaceChildren();
    root.append(buildHeader(), buildTabsBar());
    const body = createElement('div', 'ae-stack');
    if (activeTab === 'guia') renderGuiaTab(body);
    else if (activeTab === 'co2_o2') renderCo2O2Tab(body);
    else if (activeTab === 'sensaciones') renderSensacionesTab(body);
    else if (activeTab === 'tablas') renderTablasTab(body);
    else renderSeguridadTab(body);
    root.append(body);
  }

  render();

  return {
    render,
    stopVoice,
    destroy() {
      stopVoice();
      root.remove();
    }
  };
}
