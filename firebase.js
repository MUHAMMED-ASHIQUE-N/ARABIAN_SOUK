// src/firebase/firebase.js
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA_mKW0wQvbHzLaOvHEk66rF8faVZ_gxFA",
  authDomain: "arabian-souk.firebaseapp.com",
  projectId: "arabian-souk",
  storageBucket: "arabian-souk.firebasestorage.app",
  messagingSenderId: "531993505011",
  appId: "1:531993505011:web:3b9b602e1c7df1c1741b86",
  measurementId: "G-8Z1MGBWB43",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase services
const auth = getAuth(app);           // For authentication
const db = getFirestore(app);        // For Firestore
const storage = getStorage(app);     // For Storage

// Export them to use in your app
export { app, analytics, auth, db, storage };



