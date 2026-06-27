import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBS6d9CMw89JGeLmfsxJBXfQlvc3FDgILw",
  authDomain: "revv-8aa8b.firebaseapp.com",
  databaseURL: "https://revv-8aa8b-default-rtdb.firebaseio.com",
  projectId: "revv-8aa8b",
  storageBucket: "revv-8aa8b.firebasestorage.app",
  messagingSenderId: "721618563785",
  appId: "1:721618563785:web:a8d025eefa2e8761579318"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;