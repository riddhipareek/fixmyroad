// ============================================================
// FixMyRoad — Firebase Client SDK Configuration
// File: firebase/firebase-config.js
//
// This file initializes Firebase for the FRONTEND only.
// It uses the Firebase CLIENT SDK (loaded from CDN).
//
// ⚠️  DO NOT use this file on the backend (server.js).
//     The backend uses the Firebase ADMIN SDK instead.
//
// ⚠️  DO NOT commit real credentials to Git.
//     Replace the placeholder values below with your
//     actual Firebase project credentials.
//
// WHERE TO FIND YOUR CREDENTIALS:
//   Firebase Console → Project Settings → Your Apps → Web App
//   https://console.firebase.google.com
// ============================================================


// ----------------------------------------------------------
// 1. FIREBASE CONFIGURATION OBJECT
// ----------------------------------------------------------
// Replace every value below with the real values from your
// Firebase Console. All fields are required.
// ----------------------------------------------------------
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",              // e.g. "AIzaSyBxxxxxxxxxxxxxxxxxxxxxx"
  authDomain:        "YOUR_AUTH_DOMAIN",          // e.g. "fixmyroad.firebaseapp.com"
  projectId:         "YOUR_PROJECT_ID",           // e.g. "fixmyroad-a1b2c"
  storageBucket:     "YOUR_STORAGE_BUCKET",       // e.g. "fixmyroad.appspot.com"
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",  // e.g. "123456789012"
  appId:             "YOUR_APP_ID"                // e.g. "1:123456789012:web:abcdef123456"
};


// ----------------------------------------------------------
// 2. INITIALIZE FIREBASE
// ----------------------------------------------------------
// firebase.initializeApp() sets up the connection to your
// Firebase project. It must be called once before using
// any Firebase service (Auth, Firestore, etc.).
//
// This uses the Firebase Compat SDK (v8-style syntax) which
// works with plain <script> CDN tags in HTML — no bundler
// (Webpack/Vite) needed. Perfect for a hackathon project.
// ----------------------------------------------------------
const app = firebase.initializeApp(firebaseConfig);


// ----------------------------------------------------------
// 3. INITIALIZE FIREBASE SERVICES
// ----------------------------------------------------------

// Firebase Authentication — used for admin login
const auth = firebase.auth();

// Cloud Firestore — the database for pothole reports
const db = firebase.firestore();


// ----------------------------------------------------------
// 4. EXPORTS
// ----------------------------------------------------------
// Because this file runs in the browser via a <script> tag
// (not via Node.js require/import), we attach our exports
// to the window object so any other script loaded after
// this one can access them as global variables.
// ----------------------------------------------------------
window.firebaseApp  = app;
window.firebaseAuth = auth;
window.firebaseDb   = db;


// ----------------------------------------------------------
// 5. OPTIONAL: CONFIRM INITIALIZATION IN DEV MODE
// ----------------------------------------------------------
// This log helps you confirm Firebase connected correctly.
// You can delete this line before your final demo.
console.log("✅ Firebase initialized for project:", firebaseConfig.projectId);