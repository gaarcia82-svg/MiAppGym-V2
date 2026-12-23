export function imageSourceForApp(source) {
  const value = String(source || '').trim();
  if (!value) return '';

  if (value.startsWith('data:image/')) return value;

  let url;
  try {
    url = new URL(value, window.location.href);
  } catch {
    return '';
  }

  if (!['http:', 'https:', 'blob:'].includes(url.protocol)) return '';
  if (url.hostname.toLowerCase().includes('firebase')) return '';
  if (url.origin === window.location.origin && /^biblioteca\//.test(value)) {
    return `../${value}`;
  }
  return value;
}
