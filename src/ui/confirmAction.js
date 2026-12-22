/** Pide confirmación sin bloquear el hilo de la interfaz ni ejecutar acciones al cancelar. */
export function confirmAction(message, action, runAction) {
  const dialog = document.getElementById('live-confirm-dialog');
  if (dialog.open) throw new Error('Ya hay una confirmación pendiente.');
  document.getElementById('live-confirm-message').textContent = message;
  dialog.returnValue = '';
  dialog.showModal();
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'confirm') runAction(action);
  }, { once: true });
}
