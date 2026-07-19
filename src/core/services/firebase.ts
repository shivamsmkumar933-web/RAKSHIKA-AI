import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "rakshika-ai-db3a1",
  appId: "1:238641180247:web:413057155350f8e932bd12",
  apiKey: "AIzaSyDm_deVOK6QMrLaLXzqLtHrasQJD0pjGq4",
  authDomain: "rakshika-ai-db3a1.firebaseapp.com",
  storageBucket: "rakshika-ai-db3a1.firebasestorage.app",
  messagingSenderId: "238641180247"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with the custom database ID
const dbId = "ai-studio-03f54425-c2f0-471a-8607-24d714ed8491";
export const db = getFirestore(app, dbId);

// Initialize Auth
export const auth = getAuth(app);
export default app;
