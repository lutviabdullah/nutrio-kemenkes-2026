// Firebase Web SDK v13 Service Layer (Auth, Firestore Enterprise Pipelines, Real-Time Sync, & Rules-Compliant Transactions)

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebaseClient.js';

function createUnconfiguredError() {
  const err = new Error('Firebase is not configured. Set VITE_FIREBASE_API_KEY in .env.local.');
  err.code = 'auth/not-configured';
  return err;
}

export function getJakartaDayId(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value || '2026';
  const month = parts.find((p) => p.type === 'month')?.value || '01';
  const day = parts.find((p) => p.type === 'day')?.value || '01';
  return `${year}-${month}-${day}`;
}

export function sanitizeProfilePayload(profile = {}, fallbackName = 'Sahabat Nutrio') {
  const rawName = String(profile?.full_name ?? fallbackName ?? 'Sahabat Nutrio').trim();
  const full_name = (rawName || 'Sahabat Nutrio').slice(0, 120);
  const university = String(profile?.university ?? '').trim().slice(0, 160);
  const faculty = String(profile?.faculty ?? '').trim().slice(0, 160);
  const semRaw = profile?.semester;
  let semester = null;
  if (semRaw !== null && semRaw !== undefined && semRaw !== '') {
    const parsed = Number(semRaw);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 20) {
      semester = parsed;
    }
  }
  return { full_name, university, faculty, semester };
}

export function formatFirebaseAuthError(error, lang = 'id') {
  const isEn = lang === 'en';
  const code = String(error?.code || '');
  const map = {
    'auth/invalid-credential': isEn
      ? 'Email or password does not match. Please double-check and try again.'
      : 'Email atau kata sandi belum cocok. Silakan periksa kembali.',
    'auth/wrong-password': isEn
      ? 'Incorrect password. Please try again.'
      : 'Kata sandi belum tepat. Silakan coba lagi.',
    'auth/user-not-found': isEn
      ? 'No account found for this email yet. Switch to Sign up to create one.'
      : 'Akun dengan email ini belum terdaftar. Pilih tab Daftar untuk membuat akun.',
    'auth/email-already-in-use': isEn
      ? 'This email is already registered. Please sign in instead.'
      : 'Email ini sudah terdaftar. Silakan masuk lewat tab Masuk.',
    'auth/weak-password': isEn
      ? 'Password should be at least 6 characters.'
      : 'Kata sandi minimal 6 karakter agar lebih aman.',
    'auth/invalid-email': isEn
      ? 'Please enter a valid email address.'
      : 'Format alamat email belum valid.',
    'auth/too-many-requests': isEn
      ? 'Too many attempts right now. Please wait a moment and retry.'
      : 'Terlalu banyak percobaan. Tunggu sebentar lalu coba kembali.',
    'auth/popup-closed-by-user': isEn
      ? 'Google sign-in popup was closed before finishing.'
      : 'Jendela masuk Google ditutup sebelum selesai.',
    'auth/unauthorized-domain': isEn
      ? 'This domain is not yet listed under Firebase Authorized Domains.'
      : 'Domain ini belum terdaftar di Authorized Domains proyek Firebase.',
    'auth/operation-not-allowed': isEn
      ? 'This sign-in method is not enabled in Firebase Authentication yet.'
      : 'Metode masuk ini belum diaktifkan di Firebase Authentication.',
    'auth/network-request-failed': isEn
      ? 'Network unavailable. Core Nutrio features remain usable offline.'
      : 'Koneksi internet tidak tersedia. Fitur utama Nutrio tetap berjalan luring.',
    'auth/not-configured': isEn
      ? 'Firebase API key is not configured yet. Add VITE_FIREBASE_API_KEY to your .env.local file.'
      : 'API key Firebase belum dikonfigurasi. Tambahkan VITE_FIREBASE_API_KEY di file .env.local.',
  };
  if (map[code]) return map[code];
  return error?.message || (isEn ? 'Unable to reach Firebase right now.' : 'Gagal terhubung ke Firebase.');
}

// Firestore Enterprise Pipelines (firebase/firestore/pipelines)
export async function fetchCatalogViaPipeline() {
  if (!db || !isFirebaseConfigured) return null;
  try {
    const { execute, field } = await import('firebase/firestore/pipelines');
    const snapshot = await execute(
      db.pipeline().collection('food_catalog').sort(field('nutrition_score').descending())
    );
    const rows = (snapshot?.results || [])
      .map((res) => ({ id: res.id, ...(typeof res.data === 'function' ? res.data() : {}) }))
      .filter((row) => Boolean(row.id));
    return rows.length ? rows : null;
  } catch {
    return null;
  }
}

export async function fetchPublishedEducationViaPipeline() {
  if (!db || !isFirebaseConfigured) return null;
  try {
    const { execute, field } = await import('firebase/firestore/pipelines');
    const snapshot = await execute(
      db
        .pipeline()
        .collection('education')
        .where(field('is_published').equal(true))
        .sort(field('sort_order').ascending())
    );
    const rows = (snapshot?.results || [])
      .map((res) => ({ id: res.id, ...(typeof res.data === 'function' ? res.data() : {}) }))
      .filter((row) => Boolean(row.title));
    return rows.length ? rows : null;
  } catch {
    return null;
  }
}

// Standard Real-Time Subscriptions (required for live UI updates & persistent IndexedDB offline cache)
export function subscribeAuthState(onChange, onError) {
  if (!auth || !isFirebaseConfigured) {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled && typeof onChange === 'function') onChange(null);
    });
    return () => {
      cancelled = true;
    };
  }
  return onAuthStateChanged(auth, onChange, onError);
}

export function subscribeCatalog(onUpdate, onError) {
  if (!db || !isFirebaseConfigured) return () => {};
  const catalogQuery = query(collection(db, 'food_catalog'), orderBy('nutrition_score', 'desc'));
  return onSnapshot(
    catalogQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate({ rows: [], status: 'empty' });
        return;
      }
      const rows = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onUpdate({
        rows,
        status: snapshot.metadata.fromCache ? 'cached' : 'firestore',
      });
    },
    onError
  );
}

export function subscribeUserProfile(uid, fallbackName, onUpdate, onError) {
  if (!db || !isFirebaseConfigured) return () => {};
  return onSnapshot(
    doc(db, 'profiles', uid),
    (snapshot) => {
      const data = snapshot.exists() ? snapshot.data() : {};
      onUpdate(sanitizeProfilePayload(data, fallbackName));
    },
    onError
  );
}

export function subscribeTodayMealLogs(uid, onUpdate, onError) {
  if (!db || !isFirebaseConfigured) return () => {};
  const dayId = getJakartaDayId();
  const logsQuery = query(collection(db, 'users', uid, 'meal_logs'), where('day_id', '==', dayId));
  return onSnapshot(
    logsQuery,
    (snapshot) => {
      const logs = snapshot.docs
        .map((d) => ({ logId: d.id, ...d.data() }))
        .sort(
          (a, b) =>
            (b.created_at?.toMillis?.() ?? Number.MAX_SAFE_INTEGER) -
            (a.created_at?.toMillis?.() ?? Number.MAX_SAFE_INTEGER)
        );
      onUpdate(logs);
    },
    onError
  );
}

export async function saveUserProfileToFirestore(uid, profile, currentAuthUser = auth?.currentUser) {
  if (!db || !isFirebaseConfigured) throw createUnconfiguredError();
  const payload = sanitizeProfilePayload(profile, currentAuthUser?.displayName || 'Sahabat Nutrio');
  await setDoc(doc(db, 'profiles', uid), payload);
  if (currentAuthUser && currentAuthUser.displayName !== payload.full_name) {
    await updateProfile(currentAuthUser, { displayName: payload.full_name });
  }
  return payload;
}

export async function recordMealLogTransaction(uid, itemId, servings = 1) {
  if (!db || !isFirebaseConfigured) {
    return { synced: false, reason: 'firebase-not-configured' };
  }
  const safeServings = Number(servings);
  if (!uid || !itemId || !Number.isInteger(safeServings) || safeServings < 1 || safeServings > 10) {
    return { synced: false, reason: 'local-only-fraction' };
  }

  const foodRef = doc(db, 'food_catalog', itemId);
  const logRef = doc(collection(db, 'users', uid, 'meal_logs'));
  const dayId = getJakartaDayId();

  let recorded = false;
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(foodRef);
    if (!snap.exists()) {
      return;
    }
    const food = snap.data();
    const unitPriceMinor = Number(food.base_price_minor ?? food.base_price ?? 0);
    const calories = Number(food.calories_kcal ?? 0);
    const protein = Number(food.protein_g ?? 0);
    const fiber = Number(food.fiber_g ?? 0);
    const currencyCode = food.currency_code || 'IDR';

    if (
      !Number.isFinite(unitPriceMinor) ||
      unitPriceMinor < 0 ||
      !Number.isFinite(calories) ||
      !Number.isFinite(protein) ||
      !Number.isFinite(fiber)
    ) {
      return;
    }

    tx.set(logRef, {
      food_id: itemId,
      food_name: String(food.name || 'Menu Nutrio'),
      servings: safeServings,
      calories_kcal: calories * safeServings,
      protein_g: protein * safeServings,
      fiber_g: fiber * safeServings,
      unit_price_minor: unitPriceMinor,
      amount_minor: unitPriceMinor * safeServings,
      currency_code: currencyCode,
      day_id: dayId,
      created_at: serverTimestamp(),
    });
    recorded = true;
  });

  return { synced: recorded, reason: recorded ? 'ok' : 'not-in-firestore-catalog' };
}

export async function signInWithEmail(email, password) {
  if (!auth || !isFirebaseConfigured) throw createUnconfiguredError();
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signUpWithEmail(fullName, email, password) {
  if (!auth || !isFirebaseConfigured) throw createUnconfiguredError();
  const sanitized = sanitizeProfilePayload({ full_name: fullName });
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: sanitized.full_name });
  try {
    await setDoc(doc(db, 'profiles', cred.user.uid), sanitized);
    return { user: cred.user, profileWarning: false };
  } catch {
    return { user: cred.user, profileWarning: true };
  }
}

export async function signInWithGoogle() {
  if (!auth || !isFirebaseConfigured) throw createUnconfiguredError();
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  try {
    const ref = doc(db, 'profiles', cred.user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, sanitizeProfilePayload({ full_name: cred.user.displayName || 'Sahabat Nutrio' }));
    }
  } catch {
    // Profile sync can be retried later
  }
  return cred.user;
}

export async function signOutUser() {
  if (!auth || !isFirebaseConfigured) return undefined;
  return firebaseSignOut(auth);
}
