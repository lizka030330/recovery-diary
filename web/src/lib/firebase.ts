import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';

const env = import.meta.env;
const useEmulators = env.VITE_USE_EMULATORS !== 'false';

export const app = initializeApp({
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? 'demo-r5',
  apiKey: env.VITE_FIREBASE_API_KEY ?? 'demo-key',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? 'demo-r5.firebaseapp.com',
  appId: env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
// Сторінки Google і листи Firebase — мовою пристрою (українською, якщо вона в системі).
auth.useDeviceLanguage();
export const db = getFirestore(app);
export const functions = getFunctions(app, 'europe-central2');

if (useEmulators) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
}
