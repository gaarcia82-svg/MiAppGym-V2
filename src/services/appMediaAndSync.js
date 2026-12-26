import { DATABASE_KEY, loadDatabase, saveDatabase } from './localDatabase.js';

const MEDIA_KEY = 'appMediaFotos';

function decodeImage(fileOrDataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = fileOrDataUrl instanceof Blob ? URL.createObjectURL(fileOrDataUrl) : '';
    if (!objectUrl && typeof fileOrDataUrl === 'string' && /^https?:/i.test(fileOrDataUrl)) {
      try {
        if (new URL(fileOrDataUrl, window.location.href).origin !== window.location.origin) image.crossOrigin = 'anonymous';
      } catch { /* image.onerror comunica fuentes inválidas */ }
    }
    image.onload = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo abrir la imagen seleccionada.'));
    };
    image.src = objectUrl || String(fileOrDataUrl);
  });
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('El navegador no pudo comprimir la imagen.'));
        return;
      }
      resolve(blob);
    }, type, quality);
  });
}

function blobDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo preparar la imagen comprimida.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(blob);
  });
}

/** Comprime una imagen antes de persistirla localmente y sincronizar la base. */
export async function comprimirFotoApp(file, {
  maxAncho = 600,
  calidad = 0.7,
  maxKB = 80
} = {}) {
  if (!(file instanceof Blob) || !String(file.type || '').startsWith('image/')) {
    throw new TypeError('Selecciona un archivo de imagen válido.');
  }
  if (!Number.isFinite(maxAncho) || maxAncho < 1 || !Number.isFinite(maxKB) || maxKB < 1) {
    throw new TypeError('Los límites de compresión no son válidos.');
  }

  const image = await decodeImage(file);
  if (!image.naturalWidth || !image.naturalHeight) throw new Error('La imagen no tiene dimensiones válidas.');
  let scale = Math.min(1, maxAncho / Math.max(image.naturalWidth, image.naturalHeight));
  let width = Math.max(1, Math.round(image.naturalWidth * scale));
  let height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Este navegador no permite preparar imágenes.');

  const targetBytes = maxKB * 1024;
  let preferredType = 'image/webp';
  let qualityValue = Math.min(0.95, Math.max(0.2, calidad));
  let blob;
  for (let attempt = 0; attempt < 18; attempt += 1) {
    canvas.width = width;
    canvas.height = height;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    blob = await canvasBlob(canvas, preferredType, qualityValue);
    if (blob.type !== preferredType) {
      preferredType = 'image/jpeg';
      blob = await canvasBlob(canvas, preferredType, qualityValue);
    }
    if (blob.size <= targetBytes) {
      return { dataUrl: await blobDataUrl(blob), blob };
    }
    if (qualityValue > 0.28) qualityValue = Math.max(0.24, qualityValue - 0.12);
    else {
      width = Math.max(120, Math.floor(width * 0.82));
      height = Math.max(120, Math.floor(height * 0.82));
      if (width === 120 && height === 120) break;
    }
  }

  throw new Error(`No se pudo reducir la foto a ${maxKB} KB. Prueba con otra imagen.`);
}

function isMediaMap(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function getMediaEntry(database, modulo, id) {
  return database?.[MEDIA_KEY]?.[String(modulo)]?.[String(id)];
}

/** Devuelve primero foto compartida/subida, luego dato legado (si no se borró) y por último catálogo fijo. */
export function resolverFotoApp({ database, modulo, id, slot = 'default', fotoFija = '', fotoLegada = '' }) {
  const entry = getMediaEntry(database, modulo, id);
  const shared = typeof entry === 'string' ? entry : entry?.[slot];
  if (typeof shared === 'string' && shared.trim()) return shared.trim();
  const isRemoved = Array.isArray(entry?.removedSlots) && entry.removedSlots.includes(slot);
  if (!isRemoved && typeof fotoLegada === 'string' && fotoLegada.trim()) return fotoLegada.trim();
  if (typeof fotoFija === 'string' && fotoFija.trim()) return fotoFija.trim();
  return '';
}

/** Guarda la foto en la copia local; main.js la replica usando su conexión RTDB única. */
export function guardarFotoApp(modulo, id, slot, dataUrl, storage = window.localStorage) {
  const moduleKey = String(modulo || '').trim();
  const idKey = String(id || '').trim();
  const slotKey = String(slot || 'default').trim();
  const validSource = typeof dataUrl === 'string'
    && /^(?:data:image\/(?:webp|jpeg|png|gif);base64,|https?:\/\/)/i.test(dataUrl.trim());
  if (!moduleKey || !idKey || !slotKey || !validSource) {
    throw new TypeError('La foto o su identificador no son válidos.');
  }
  const normalizedUrl = dataUrl.trim();
  const database = loadDatabase(storage) ?? {};
  const appMediaFotos = isMediaMap(database[MEDIA_KEY]) ? database[MEDIA_KEY] : {};
  const modulePhotos = isMediaMap(appMediaFotos[moduleKey]) ? appMediaFotos[moduleKey] : {};
  const current = modulePhotos[idKey];
  const slots = isMediaMap(current) ? current : (typeof current === 'string' ? { default: current } : {});
  const removedSlots = Array.isArray(slots.removedSlots) ? slots.removedSlots.filter((item) => item !== slotKey) : [];
  const nextDatabase = {
    ...database,
    [MEDIA_KEY]: {
      ...appMediaFotos,
      [moduleKey]: { ...modulePhotos, [idKey]: { ...slots, [slotKey]: normalizedUrl, removedSlots, updatedAt: Date.now() } }
    }
  };
  try {
    saveDatabase(nextDatabase, storage);
  } catch (error) {
    // Si localStorage está al límite, libera la copia rotativa opcional y reintenta una vez.
    try {
      storage.removeItem?.(`${DATABASE_KEY}_prev`);
      saveDatabase(nextDatabase, storage);
      return;
    } catch {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`No se pudo guardar la foto en este dispositivo (memoria local llena o bloqueada): ${detail}`);
    }
  }
}

/** Quita una foto sin tocar el resto de slots, módulos ni registros. */
export function quitarFotoApp(modulo, id, slot = 'default', storage = window.localStorage) {
  const database = loadDatabase(storage) ?? {};
  const appMediaFotos = isMediaMap(database[MEDIA_KEY]) ? { ...database[MEDIA_KEY] } : {};
  const moduleKey = String(modulo);
  const idKey = String(id);
  const modulePhotos = isMediaMap(appMediaFotos[moduleKey]) ? { ...appMediaFotos[moduleKey] } : {};
  const current = modulePhotos[idKey];
  const slots = isMediaMap(current) ? { ...current } : {};
  const removedSlots = new Set(Array.isArray(slots.removedSlots) ? slots.removedSlots : []);
  removedSlots.add(String(slot));
  modulePhotos[idKey] = { ...slots, [String(slot)]: '', removedSlots: [...removedSlots], updatedAt: Date.now() };
  if (Object.keys(modulePhotos).length) appMediaFotos[moduleKey] = modulePhotos;
  else delete appMediaFotos[moduleKey];
  saveDatabase({ ...database, [MEDIA_KEY]: appMediaFotos }, storage);
}

/** Extrae una imagen (Blob/File o URL) desde un evento nativo `paste`. */
export function extraerImagenDeEventoPaste(event) {
  const clipboard = event?.clipboardData;
  if (!clipboard) return null;
  const items = Array.from(clipboard.items || []);
  for (const item of items) {
    if (String(item?.type || '').startsWith('image/')) {
      const file = item.getAsFile?.();
      if (file) return { file };
    }
  }
  const files = Array.from(clipboard.files || []);
  const imageFile = files.find((file) => String(file?.type || '').startsWith('image/'));
  if (imageFile) return { file: imageFile };

  const text = String(clipboard.getData?.('text/plain') || '').trim();
  if (/^(?:data:image\/(?:webp|jpeg|png|gif);base64,|https?:\/\/)/i.test(text)) {
    return { url: text };
  }
  return null;
}

/** Lee una imagen copiada del portapapeles (Recortes Win+Shift+S o "Copiar imagen"). */
export async function leerFotoDelPortapapeles() {
  const clip = globalThis.navigator?.clipboard;
  if (!clip || typeof clip.read !== 'function') {
    return { needsManualPaste: true };
  }
  let items;
  try {
    items = await clip.read();
  } catch (error) {
    // En Firefox o contextos sin permiso explícito, ofrecemos Ctrl+V directo.
    const name = String(error?.name || '');
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return { needsManualPaste: true };
    }
    throw new Error('No se pudo leer el portapapeles. Prueba pulsando Ctrl + V sobre el recuadro de la foto.');
  }

  for (const item of items || []) {
    const types = Array.isArray(item?.types) ? item.types : [];
    const imageType = types.find((t) => String(t).startsWith('image/'));
    if (imageType) {
      const blob = await item.getType(imageType);
      if (blob && blob.size > 0) return { file: blob };
    }
  }

  for (const item of items || []) {
    const types = Array.isArray(item?.types) ? item.types : [];
    if (types.includes('text/plain')) {
      const textBlob = await item.getType('text/plain');
      const text = String(await textBlob.text()).trim();
      if (/^(?:data:image\/(?:webp|jpeg|png|gif);base64,|https?:\/\/)/i.test(text)) {
        return { url: text };
      }
    }
  }

  throw new Error('No hay ninguna imagen copiada en el portapapeles. Copia una imagen o haz un recorte (Win+Shift+S) y vuelve a pulsar Pegar.');
}

/** Convierte el contenido pegado (Blob/File o URL) en una foto comprimida lista para guardar. */
export async function prepararFotoPegada(payload, compressOptions = {}) {
  if (!payload) {
    throw new Error('No se encontró ninguna imagen en el portapapeles.');
  }
  if (payload.file) {
    const { dataUrl } = await comprimirFotoApp(payload.file, compressOptions);
    return dataUrl;
  }
  if (typeof payload.url === 'string' && payload.url.trim()) {
    const url = payload.url.trim();
    if (url.startsWith('data:image/')) {
      const blob = await (await fetch(url)).blob();
      const { dataUrl } = await comprimirFotoApp(blob, compressOptions);
      return dataUrl;
    }
    if (/^https?:\/\//i.test(url)) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const blob = await res.blob();
          if (String(blob.type || '').startsWith('image/')) {
            const { dataUrl } = await comprimirFotoApp(blob, compressOptions);
            return dataUrl;
          }
        }
      } catch {
        // Si el sitio bloquea CORS, guardamos la URL segura directamente.
      }
      return url;
    }
  }
  throw new Error('El contenido pegado no es una imagen válida.');
}

/** Habilita pegar con Ctrl+V y arrastrar/soltar imágenes directamente sobre un elemento. */
export function conectarPegadoEnElemento(element, onDataUrl, { runAction = (fn) => fn(), compressOptions = {} } = {}) {
  if (!element || typeof element.addEventListener !== 'function') return;
  if (!element.hasAttribute?.('tabindex')) element.tabIndex = 0;

  element.addEventListener('paste', (event) => {
    const payload = extraerImagenDeEventoPaste(event);
    if (!payload) return;
    event.preventDefault();
    void runAction(async () => {
      const dataUrl = await prepararFotoPegada(payload, compressOptions);
      await onDataUrl(dataUrl);
    });
  });

  element.addEventListener('dragover', (event) => {
    if (event.dataTransfer?.types?.includes('Files')) {
      event.preventDefault();
    }
  });

  element.addEventListener('drop', (event) => {
    const file = Array.from(event.dataTransfer?.files || []).find((f) => String(f?.type || '').startsWith('image/'));
    if (!file) return;
    event.preventDefault();
    void runAction(async () => {
      const dataUrl = await prepararFotoPegada({ file }, compressOptions);
      await onDataUrl(dataUrl);
    });
  });
}

/** Construye controles homogéneos de foto para cualquier tarjeta/ejercicio. */
export function crearControlesFotoApp({
  modulo,
  id,
  slot = 'default',
  database,
  fotoFija = '',
  fotoLegada = '',
  alt = 'Foto de referencia',
  label = 'Añadir foto',
  runAction = (action) => action(),
  onChange = () => {},
  removeLegacy = () => {},
  mostrarVistaPrevia = true,
  className = 'app-photo-controls'
}) {
  const wrapper = document.createElement('div');
  wrapper.className = className;
  wrapper.title = 'Puedes subir una foto, pulsar 📋 Pegar o hacer clic aquí y pulsar Ctrl + V';
  const entry = getMediaEntry(database, modulo, id);
  const canonicalPhoto = typeof entry === 'string' ? entry : entry?.[slot];
  const isRemoved = Array.isArray(entry?.removedSlots) && entry.removedSlots.includes(slot);
  const hasRemovablePhoto = Boolean(
    (typeof canonicalPhoto === 'string' && canonicalPhoto.trim())
    || (!isRemoved && typeof fotoLegada === 'string' && fotoLegada.trim())
  );
  const source = resolverFotoApp({ database, modulo, id, slot, fotoFija, fotoLegada });
  if (source && mostrarVistaPrevia) {
    const image = document.createElement('img');
    image.src = source;
    image.alt = alt;
    image.loading = 'lazy';
    image.addEventListener('error', () => image.remove(), { once: true });
    wrapper.append(image);
  }

  const persistAndRefresh = (dataUrl) => {
    guardarFotoApp(modulo, id, slot, dataUrl);
    onChange();
  };

  conectarPegadoEnElemento(wrapper, persistAndRefresh, { runAction });

  const primaryRow = document.createElement('div');
  primaryRow.className = 'app-photo-primary-row';

  const pickerLabel = document.createElement('label');
  pickerLabel.className = 'btn-outline-full app-photo-picker';
  pickerLabel.append(document.createTextNode(source ? 'Cambiar foto' : label));
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.setAttribute('aria-label', `${source ? 'Cambiar' : 'Añadir'} foto: ${alt}`);
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    void runAction(async () => {
      const compressed = await comprimirFotoApp(file);
      persistAndRefresh(compressed.dataUrl);
    });
  });
  pickerLabel.append(input);

  const pasteHint = document.createElement('small');
  pasteHint.className = 'muted app-photo-paste-hint';
  pasteHint.hidden = true;

  const pasteBtn = document.createElement('button');
  pasteBtn.type = 'button';
  pasteBtn.className = 'btn-outline-full app-photo-paste-btn';
  pasteBtn.textContent = '📋 Pegar';
  pasteBtn.title = 'Pegar imagen copiada de internet o recortada con Recortes (Win+Shift+S)';
  pasteBtn.setAttribute('aria-label', `Pegar foto desde el portapapeles: ${alt}`);
  pasteBtn.addEventListener('click', () => {
    void runAction(async () => {
      const payload = await leerFotoDelPortapapeles();
      if (payload?.needsManualPaste) {
        wrapper.focus?.();
        pasteHint.textContent = 'Pulsa ahora Ctrl + V para pegar la imagen copiada.';
        pasteHint.hidden = false;
        return;
      }
      pasteHint.hidden = true;
      const dataUrl = await prepararFotoPegada(payload);
      persistAndRefresh(dataUrl);
    });
  });

  primaryRow.append(pickerLabel, pasteBtn);
  wrapper.append(primaryRow, pasteHint);

  if (source) {
    const actions = document.createElement('div');
    actions.className = 'app-photo-actions';
    if (source) {
      const download = document.createElement('button');
      download.type = 'button';
      download.className = 'btn-ghost-sm';
      download.textContent = 'Descargar .webp';
      download.addEventListener('click', () => {
        void runAction(() => descargarFotoWebpApp(source, `${String(id).replace(/[^a-z0-9_-]/gi, '-')}.webp`));
      });
      actions.append(download);
    }
    if (hasRemovablePhoto) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn-ghost-sm';
      remove.textContent = 'Quitar';
      remove.addEventListener('click', () => {
        void runAction(() => {
          removeLegacy();
          quitarFotoApp(modulo, id, slot);
          onChange();
        });
      });
      actions.append(remove);
    }
    wrapper.append(actions);
  }
  return wrapper;
}

/** Convierte cualquier foto guardada a WebP y la descarga en el dispositivo. */
export async function descargarFotoWebpApp(source, filename = 'foto.webp') {
  if (typeof source !== 'string' || !source.trim()) throw new TypeError('No hay una foto descargable.');
  const image = await decodeImage(source);
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No se pudo preparar el archivo WebP.');
  context.drawImage(image, 0, 0);
  let blob = await canvasBlob(canvas, 'image/webp', 0.9);
  if (blob.type !== 'image/webp') blob = await canvasBlob(canvas, 'image/jpeg', 0.9);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const extension = blob.type === 'image/webp' ? '.webp' : '.jpg';
  const baseName = String(filename).replace(/\.(?:webp|jpe?g)$/i, '');
  link.download = `${baseName}${extension}`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return blob;
}
