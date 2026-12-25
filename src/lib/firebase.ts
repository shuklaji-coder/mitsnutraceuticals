import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: 'AIzaSyD7wA34Di2E-L00fenbyJ47OovU92BIa3g',
  authDomain: 'mits-website-11334.firebaseapp.com',
  projectId: 'mits-website-11334',
  storageBucket: 'mits-website-11334.firebasestorage.app',
  messagingSenderId: '781131346315',
  appId: '1:781131346315:web:81e037a20f32843a2eff8e',
  measurementId: 'G-99CBL19V59',
};

/**
 * Shared Firebase app instance (reuses existing instance across Vite HMR reloads).
 */
export const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

/**
 * Firebase Auth, Firestore database, and Storage instances.
 */
export const auth: Auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db: Firestore = getFirestore(app);
export const storage: FirebaseStorage = getStorage(app);

let analyticsInstance: Analytics | null = null;

/**
 * Resolves to the Firebase Analytics instance when supported in the current browser environment.
 */
export const analyticsReady: Promise<Analytics | null> =
  typeof window === 'undefined'
    ? Promise.resolve(null)
    : isSupported()
        .then((supported) => {
          if (!supported) return null;
          analyticsInstance = getAnalytics(app);
          return analyticsInstance;
        })
        .catch(() => null);

/**
 * Safely logs a Firebase Analytics event once analytics is initialized.
 */
export async function trackAnalyticsEvent(
  eventName: string,
  eventParams?: Record<string, unknown>,
): Promise<void> {
  const analytics = analyticsInstance ?? (await analyticsReady);
  if (analytics) {
    logEvent(analytics, eventName, eventParams);
  }
}
