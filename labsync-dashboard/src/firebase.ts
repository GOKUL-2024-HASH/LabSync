import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBTAOgZ4q2znq1QkGGzkXhsQRwC5X9og2U",
  authDomain: "labsync-prototype.firebaseapp.com",
  projectId: "labsync-prototype",
  storageBucket: "labsync-prototype.firebasestorage.app",
  messagingSenderId: "754306214494",
  appId: "1:754306214494:web:1b3ac63ac15c0ce8f6e2cf"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);