import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  setDoc
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {
  getBytes,
  getStorage,
  ref,
  uploadBytes
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';
import { applyRemoteIfUnchanged } from './syncCoordinator.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAAVwfL479CR3QH-Zz8GMD74HENvFYuci0',
  authDomain: 'miappgym-v2.firebaseapp.com',
  projectId: 'miappgym-v2',
  storageBucket: 'miappgym-v2.firebasestorage.app',
  messagingSenderId: '223399890532',
  appId: '1:223399890532:web:b686d5dd09f7f84fd55971'
};

const COLLECTION = 'miappgym_v2';
const CLIENT_KEY = 'miappgym-v2:client-id';
const SYNCED_KEY_PREFIX = 'miappgym-v2:synced-user:';

let app;
let db;
let storage;
let auth;
let writeQueue = Promise.resolve();
const lastRevisionByUser = new Map();

function getApp() {
  if (!app) app = initializeApp(firebaseConfig);
  return app;
}

function getDb() {
  if (!db) db = getFirestore(getApp());
  return db;
}

function getStorageService() {
  if (!storage) storage = getStorage(getApp());
  return storage;
}

function getAuthService() {
  if (!auth) auth = getAuth(getApp());
  return auth;
}

function createId(prefix) {
  return window.crypto?.randomUUID?.()
    || `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getClientId() {
  let id = window.localStorage.getItem(CLIENT_KEY);
  if (!id) {
    id = createId('client');
    window.localStorage.setItem(CLIENT_KEY, id);
  }
  return id;
}

function getUserDocument(user) {
  if (!user?.uid) throw new TypeError('Se necesita una cuenta autenticada para sincronizar.');
  return doc(getDb(), COLLECTION, user.uid);
}

function getUserFile(user, revision) {
  return ref(getStorageService(), `${COLLECTION}/${user.uid}/${revision}.json`);
}

function isDatabase(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getSyncedKey(uid) {
  return `${SYNCED_KEY_PREFIX}${uid}`;
}

function assertCurrentUser(user) {
  if (!user?.uid || getAuthService().currentUser?.uid !== user.uid) {
    throw new Error('La cuenta activa cambió; vuelve a iniciar la sincronización.');
  }
}

/** Observa la cuenta Firebase activa y permite entrar con Google. */
export function observeFirebaseAuth(onChange, onError) {
  return onAuthStateChanged(getAuthService(), onChange, onError);
}

export function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(getAuthService(), provider);
}

export function signOutFromFirebase() {
  return signOut(getAuthService());
}

/** Indica si esta instalación ya enlazó datos con la cuenta indicada. */
export function hasSyncedAccount(uid) {
  return window.localStorage.getItem(getSyncedKey(uid)) === 'true';
}

/** Marca el enlace solo después de adoptar o guardar una copia correctamente. */
export function markAccountSynced(uid) {
  window.localStorage.setItem(getSyncedKey(uid), 'true');
}

/** Guarda la base como archivo y evita el límite de tamaño de documento de Firestore. */
export function pushDatabaseToCloud(database, user) {
  if (!isDatabase(database)) {
    return Promise.reject(new TypeError('Solo se puede sincronizar una base de datos válida.'));
  }

  const write = writeQueue.catch(() => undefined).then(async () => {
    assertCurrentUser(user);
    const revision = createId('revision');
    const payload = JSON.stringify(database);
    await uploadBytes(
      getUserFile(user, revision),
      new Blob([payload], { type: 'application/json' })
    );
    assertCurrentUser(user);
    await setDoc(getUserDocument(user), {
      revision,
      updatedAt: Date.now(),
      clientId: getClientId()
    });
    lastRevisionByUser.set(user.uid, revision);
    markAccountSynced(user.uid);
  });
  writeQueue = write;
  return write;
}

/** Descarga la revisión vigente de una cuenta autenticada. */
export async function pullDatabaseFromCloud(user) {
  assertCurrentUser(user);
  const snapshot = await getDoc(getUserDocument(user));
  if (!snapshot.exists()) return null;

  const revision = snapshot.data()?.revision;
  if (typeof revision !== 'string' || !revision) {
    throw new Error('La referencia de sincronización de Firebase no es válida.');
  }

  const bytes = await getBytes(getUserFile(user, revision), 20 * 1024 * 1024);
  assertCurrentUser(user);
  const database = JSON.parse(new TextDecoder().decode(bytes));
  if (!isDatabase(database)) {
    throw new Error('Los datos recibidos de Firebase no son una base válida.');
  }
  lastRevisionByUser.set(user.uid, revision);
  return { database, revision };
}

/** Escucha nuevas revisiones guardadas por los otros dispositivos de la cuenta. */
export function listenToCloudDatabase(
  user,
  onRemoteUpdate,
  onError = () => {},
  {
    captureLocalState = () => null,
    getCurrentLocalState = () => null,
    onLocalConflict = async () => {}
  } = {}
) {
  const document = getUserDocument(user);
  let newestRevision = null;
  let processing = Promise.resolve();

  return onSnapshot(
    document,
    (snapshot) => {
      if (!snapshot.exists()) return;
      const revision = snapshot.data()?.revision;
      if (typeof revision !== 'string' || !revision) {
        onError(new Error('La referencia de sincronización de Firebase no es válida.'));
        return;
      }

      newestRevision = revision;
      let localStateAtStart;
      try {
        localStateAtStart = captureLocalState();
      } catch (error) {
        onError(error);
        return;
      }

      processing = processing.then(async () => {
        if (revision === lastRevisionByUser.get(user.uid)) return;
        const bytes = await getBytes(getUserFile(user, revision), 20 * 1024 * 1024);
        const database = JSON.parse(new TextDecoder().decode(bytes));
        if (!isDatabase(database)) {
          throw new Error('Los datos recibidos de Firebase no son una base válida.');
        }
        if (newestRevision !== revision) return;

        const applied = await applyRemoteIfUnchanged({
          remoteDatabase: database,
          localStateAtStart,
          getCurrentLocalState,
          applyRemote: onRemoteUpdate,
          onLocalConflict
        });
        if (applied) lastRevisionByUser.set(user.uid, revision);
      }).catch(onError);
    },
    onError
  );
}
