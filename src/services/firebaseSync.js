/**
 * Conecta la base local con Firebase; est? integrado desde el punto de entrada.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  doc,
  getFirestore,
  onSnapshot,
  setDoc
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAAVwfL479CR3QH-Zz8GMD74HENvFYuci0',
  authDomain: 'miappgym-v2.firebaseapp.com',
  projectId: 'miappgym-v2',
  storageBucket: 'miappgym-v2.firebasestorage.app',
  messagingSenderId: '223399890532',
  appId: '1:223399890532:web:b686d5dd09f7f84fd55971'
};

const COLLECTION = 'miappgym_v2';
const DOCUMENT_ID = 'principal';

let db = null;
let lastRemoteTimestamp = 0;

function getDb() {
  if (!db) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
  return db;
}

/** Envía una copia de la base local a Firestore. */
export async function pushDatabaseToCloud(database) {
  const updatedAt = Date.now();
  lastRemoteTimestamp = updatedAt;
  const ref = doc(getDb(), COLLECTION, DOCUMENT_ID);
  await setDoc(ref, {
    payload: JSON.stringify(database),
    updatedAt
  });
}

/** Escucha cambios desde otros dispositivos y avisa si hay datos más nuevos. */
export function listenToCloudDatabase(onRemoteUpdate, onError = () => {}) {
  const ref = doc(getDb(), COLLECTION, DOCUMENT_ID);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.data();
      if (!data || typeof data.payload !== 'string') return;
      if (data.updatedAt && data.updatedAt <= lastRemoteTimestamp) return;
      lastRemoteTimestamp = data.updatedAt || Date.now();
      try {
        const parsed = JSON.parse(data.payload);
        onRemoteUpdate(parsed);
      } catch (error) {
        onError(error);
      }
    },
    onError
  );
}
