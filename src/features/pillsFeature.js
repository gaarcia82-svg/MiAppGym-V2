/** Encapsula el registro de ejercicios breves realizados durante descansos. */
export function createPillsFeature({ savePill, runAction }) {
  const dialog = document.getElementById('pill-dialog');
  const form = document.getElementById('pill-form');
  const name = document.getElementById('pill-name');
  const repetitions = document.getElementById('pill-reps');
  const minutes = document.getElementById('pill-minutes');

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'open-pill') dialog.showModal();
    if (action === 'close-pill') dialog.close();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    runAction(() => {
      savePill({ name: name.value.trim(), repetitions: Number(repetitions.value), minutes: Number(minutes.value) });
      dialog.close();
    });
  });
}
