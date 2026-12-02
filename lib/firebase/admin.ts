import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

function createAdminApp(): App {
  if (getApps().length) {
    return getApps()[0];
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin SDK environment variables. Check .env.local against .env.example."
    );
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

let cachedApp: App | null = null;

function getAdminApp(): App {
  if (!cachedApp) {
    cachedApp = createAdminApp();
  }
  return cachedApp;
}

/**
 * Wraps each SDK singleton in a Proxy so it's only actually constructed (and
 * only throws if env vars are missing) the first time a property on it is
 * accessed — not at module import time. That lets the app build/boot even
 * before a real Firebase project is wired up; only requests that genuinely
 * touch Firestore/Auth/Storage fail, with a clear error, until it is.
 */
function lazy<T extends object>(factory: () => T): T {
  let instance: T | null = null;
  function ensure(): T {
    if (!instance) instance = factory();
    return instance;
  }

  return new Proxy({} as T, {
    get(_target, prop) {
      const inst = ensure() as Record<PropertyKey, unknown>;
      const value = inst[prop];
      return typeof value === "function" ? value.bind(inst) : value;
    },
  });
}

export const adminAuth: Auth = lazy(() => getAuth(getAdminApp()));
export const adminDb: Firestore = lazy(() => getFirestore(getAdminApp()));
export const adminStorage: Storage = lazy(() => getStorage(getAdminApp()));
