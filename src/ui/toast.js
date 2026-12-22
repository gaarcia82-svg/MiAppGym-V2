let hideTimer;

export function showToast(message) {
  const toast = document.getElementById('app-toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}
