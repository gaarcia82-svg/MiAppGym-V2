import { loadDatabase, saveDatabase } from './localDatabase.js';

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
  saveDatabase({
    ...database,
    [MEDIA_KEY]: {
      ...appMediaFotos,
      [moduleKey]: { ...modulePhotos, [idKey]: { ...slots, [slotKey]: normalizedUrl, removedSlots, updatedAt: Date.now() } }
    }
  }, storage);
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
      guardarFotoApp(modulo, id, slot, compressed.dataUrl);
      onChange();
    });
  });
  pickerLabel.append(input);
  wrapper.append(pickerLabel);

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
