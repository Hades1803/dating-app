import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyClITsdGzJL2Wu8xfcVDmQ71OT0iCo6NpE",
  authDomain: "dating-app-3c481.firebaseapp.com",
  projectId: "dating-app-3c481",
  storageBucket: "dating-app-3c481.firebasestorage.app",
  messagingSenderId: "606456688337",
  appId: "1:606456688337:web:ba1a4322f384af04721ff0",
  measurementId: "G-22E2TM1E3D"
};


const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;