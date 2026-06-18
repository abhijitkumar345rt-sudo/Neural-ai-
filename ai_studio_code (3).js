import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, serverTimestamp, orderBy } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBvB9rlVQLTTYZ8WsyKw-iW4io-d5Aq0dg",
    authDomain: "neural-ai-14863.firebaseapp.com",
    projectId: "neural-ai-14863",
    storageBucket: "neural-ai-14863.firebasestorage.app",
    messagingSenderId: "943339858997",
    appId: "1:943339858997:web:53f39b3354bf70a493d57c",
    measurementId: "G-N35T8063Q9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, serverTimestamp, orderBy };