import { getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "fresh-ai-758a0.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "fresh-ai-758a0",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseClientConfigured() {
  return Boolean(firebaseConfig.apiKey);
}

export function getFirebaseClientAuth() {
  if (!firebaseConfig.apiKey) {
    throw new Error(
      "Firebase client is not configured. Add NEXT_PUBLIC_FIREBASE_API_KEY to .env.local from Firebase Console → Project Settings → Your apps."
    );
  }

  const app =
    getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  return getAuth(app);
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
