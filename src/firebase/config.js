import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCDAiXPYa0f8Z7kpgqkMrNRcqQgrRP9cXw",
  authDomain: "wardrobe---ai.firebaseapp.com",
  projectId: "wardrobe---ai",
  storageBucket: "wardrobe---ai.firebasestorage.app",
  messagingSenderId: "474896755096",
  appId: "1:474896755096:web:60b8e9534817feb98fa3ed"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
