import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDmupQfSoIzFv2MDZyQgUNX_GSYfJcZeCo',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'nutrioproject.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'nutrioproject',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'nutrioproject.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '192994596011',
  appId: env.VITE_FIREBASE_APP_ID || '1:192994596011:web:7548e7e2ba003316ee53ee',
};

export const FIRESTORE_DATABASE_ID = env.VITE_FIREBASE_DATABASE_ID || 'nutrio';
export const FIREBASE_AI_DEFAULT_MODEL = env.VITE_FIREBASE_AI_MODEL || 'gemini-4-hydrogen';

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

function initFirestoreSafely() {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      FIRESTORE_DATABASE_ID
    );
  } catch {
    return getFirestore(app, FIRESTORE_DATABASE_ID);
  }
}

export const db = initFirestoreSafely();

if (env.VITE_FIREBASE_USE_EMULATORS === 'true' && !globalThis.__NUTRIO_EMULATORS_CONNECTED__) {
  try {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    globalThis.__NUTRIO_EMULATORS_CONNECTED__ = true;
  } catch {
    // Emulators already attached during HMR
  }
}

let appCheckInstance = null;
let aiContextPromise = null;

export async function initOptionalAppCheck() {
  const siteKey = (env.VITE_FIREBASE_APPCHECK_SITE_KEY || '').trim();
  if (!siteKey || appCheckInstance || typeof window === 'undefined') {
    return appCheckInstance;
  }
  try {
    if (env.DEV && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      globalThis.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
    const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import('firebase/app-check');
    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
    return appCheckInstance;
  } catch {
    return null;
  }
}

export function getFirebaseAIContext() {
  if (!aiContextPromise) {
    aiContextPromise = import('firebase/ai')
      .then(({ getAI, getGenerativeModel, GoogleAIBackend, Schema }) => {
        const ai = getAI(app, { backend: new GoogleAIBackend() });
        return {
          ai,
          getGenerativeModel,
          Schema,
          defaultModel: FIREBASE_AI_DEFAULT_MODEL,
        };
      })
      .catch((err) => {
        aiContextPromise = null;
        throw err;
      });
  }
  return aiContextPromise;
}