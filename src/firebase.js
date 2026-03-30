import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA5DrZzp8CMnxP8eL9dL7atJd3PtIAovBE",
  authDomain: "foundit-c5c39.firebaseapp.com",
  projectId: "foundit-c5c39",
  storageBucket: "foundit-c5c39.firebasestorage.app",
  messagingSenderId: "996307042948",
  appId: "1:996307042948:web:713116da4952945f74b8d1"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);