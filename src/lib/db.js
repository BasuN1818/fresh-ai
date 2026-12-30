import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

let cachedDb = null;

function getFirebaseApp() {
  if (getApps().length > 0) return getApps()[0];

  let serviceAccount = null;
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  } else {
    const serviceAccountPath = join(process.cwd(), "firebase-service-account.json");
    if (!existsSync(serviceAccountPath)) {
      throw new Error(
        "Firebase is not configured: firebase-service-account.json is missing and FIREBASE_SERVICE_ACCOUNT_JSON is not set."
      );
    }
    serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));
  }

  return initializeApp({
    credential: cert(serviceAccount),
  });
}

export function isFirebaseConfigured() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) return true;
  return existsSync(join(process.cwd(), "firebase-service-account.json"));
}

export async function getAdminAuth() {
  const { getAuth } = await import("firebase-admin/auth");
  return getAuth(getFirebaseApp());
}

export function getDb() {
  if (cachedDb) return cachedDb;
  cachedDb = getFirestore(getFirebaseApp());
  return cachedDb;
}

const dbProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      const db = getDb();
      const value = db[prop];
      return typeof value === "function" ? value.bind(db) : value;
    },
  }
);

export default dbProxy;
