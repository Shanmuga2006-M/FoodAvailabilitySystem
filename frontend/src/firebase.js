import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

// ── Firebase config (replace with your own values in .env) ──
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

// Detect placeholder / missing config
const isConfigured =
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes('YOUR_') &&
  !firebaseConfig.apiKey.includes('your_');

let app = null;
let auth = null;

if (isConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
  } catch (err) {
    console.warn('Firebase init failed:', err.message);
  }
}

if (!isConfigured || !auth) {
  console.info(
    '%c🔧 FoodShare running in DEMO MODE — Firebase not configured. ' +
    'Add real credentials to .env to enable authentication.',
    'color: #eab308; font-weight: bold;'
  );
}

// ── Auth helpers (graceful no-ops when Firebase isn't configured) ──
export const signUpWithEmail = (email, password) => {
  if (auth) return createUserWithEmailAndPassword(auth, email, password);
  return Promise.reject(new Error('DEMO_MODE'));
};

export const signInWithEmail = (email, password) => {
  if (auth) return signInWithEmailAndPassword(auth, email, password);
  return Promise.reject(new Error('DEMO_MODE'));
};

export const signOutUser = () => {
  if (auth) return signOut(auth);
  return Promise.resolve();
};

export { auth, onAuthStateChanged };
