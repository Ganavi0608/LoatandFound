import { initializeApp } from "https://www.gstatic.com/firebasejs/10.3.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.3.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.3.0/firebase-auth.js";

const firebaseConfig = {
 apiKey: "AIzaSyAlSkasWEAc0G5ywau6dJGpr1rkvSIne2Q",
  authDomain: "campuslostfound-d5615.firebaseapp.com",
  projectId: "campuslostfound-d5615",
  storageBucket: "campuslostfound-d5615.firebasestorage.app",
  messagingSenderId: "301083982778",
  appId: "1:301083982778:web:15fe529757b6e659cc3b83"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
