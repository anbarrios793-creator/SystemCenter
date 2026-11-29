import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCPmcTWhWRgHjDbjZPQmWPVSdOH8PlpXxM",
  authDomain: "systemcenter-4e1c1.firebaseapp.com",
  projectId: "systemcenter-4e1c1",
  storageBucket: "systemcenter-4e1c1.firebasestorage.app",
  messagingSenderId: "1055657282316",
  appId: "1:1055657282316:web:0dd94ccdd1d4b8f67e9729"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
