/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra coreVideos, seg?n el nombre del modulo.
 */
/** Valida y normaliza un enlace guardado en la videoteca de Core. */
export function normalizeCoreVideoLink(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del enlace de Core no son válidos.');
  }
  const { id } = input;
  const title = input.titulo ?? input.title;
  const category = input.cat ?? input.category ?? 'Técnica';
  const note = input.nota ?? input.note ?? '';
  if (typeof id !== 'string' || !id.trim() || id.length > 120) {
    throw new Error('El identificador del enlace de Core no es válido.');
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 300) {
    throw new Error('Escribe un título válido para el enlace de Core.');
  }
  if (typeof category !== 'string' || !category.trim() || category.length > 100) {
    throw new Error('La categoría del enlace de Core no es válida.');
  }
  if (typeof note !== 'string' || note.length > 2000) {
    throw new Error('La nota del enlace de Core no es válida.');
  }
  if (typeof input.url !== 'string' || !input.url.trim() || input.url.length > 2048) {
    throw new Error('Escribe una dirección web válida para el enlace de Core.');
  }

  const rawUrl = input.url.trim();
  if (/^[a-z][a-z\d+.-]*:/i.test(rawUrl) && !/^https?:\/\//i.test(rawUrl)) {
    throw new Error('El enlace de Core debe ser una dirección HTTP o HTTPS segura.');
  }
  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  let parsedUrl;
  try {
    parsedUrl = new URL(normalizedUrl);
  } catch {
    throw new Error('La dirección del enlace de Core no es válida.');
  }
  if (!['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname
    || parsedUrl.username || parsedUrl.password) {
    throw new Error('El enlace de Core debe ser una dirección HTTP o HTTPS segura.');
  }

  return {
    ...input,
    id: id.trim(),
    titulo: title.trim(),
    url: parsedUrl.href,
    cat: category.trim(),
    nota: note.trim(),
    fecha: typeof input.fecha === 'string' ? input.fecha : ''
  };
}

/** Devuelve el identificador de un vídeo de YouTube compatible para incrustarlo. */
export function extractCoreYoutubeId(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const hostname = url.hostname.toLowerCase();
  let candidate = '';
  if (hostname === 'youtu.be') {
    candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
  } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(hostname)) {
    if (url.pathname === '/watch') candidate = url.searchParams.get('v') ?? '';
    else candidate = url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] ?? '';
  }
  return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

/** Devuelve los enlaces locales de Core y detecta registros malformados o duplicados. */
export function readCoreVideoLinks(database) {
  const links = database?.coreData?.enlaces ?? [];
  if (!Array.isArray(links)) {
    throw new Error('La videoteca local de Core no contiene una lista válida.');
  }
  const ids = new Set();
  return links.map((link) => {
    const normalized = normalizeCoreVideoLink(link);
    if (ids.has(normalized.id)) {
      throw new Error(`El identificador "${normalized.id}" está duplicado en la videoteca de Core.`);
    }
    ids.add(normalized.id);
    return normalized;
  });
}
