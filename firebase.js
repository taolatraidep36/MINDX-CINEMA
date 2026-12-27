
import {
    initializeApp,
    getApps,
    getApp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCeAhvzwptvrOy5YsJQDMVpq_5iXcbYn6U",
    authDomain: "viettleclone.firebaseapp.com",
    projectId: "viettleclone",
    storageBucket: "viettleclone.firebasestorage.app",
    messagingSenderId: "697119664804",
    appId: "1:697119664804:web:b9cf6b139ed24f69881431",
    measurementId: "G-NMCCEHD322"
};

export const app = getApps().length
    ? getApp()
    : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
