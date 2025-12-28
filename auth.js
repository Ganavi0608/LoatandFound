import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.3.0/firebase-auth.js";

// SIGNUP
const signupBtn = document.getElementById("signupBtn");
if (signupBtn) {
  signupBtn.onclick = () => {
    createUserWithEmailAndPassword(
      auth,
      signupEmail.value,
      signupPassword.value
    )
    .then(() => location.href = "dashboard.html")
    .catch(err => alert(err.message));
  };
}

// LOGIN
const loginBtn = document.getElementById("loginBtn");
if (loginBtn) {
  loginBtn.onclick = () => {
    signInWithEmailAndPassword(
      auth,
      loginEmail.value,
      loginPassword.value
    )
    .then(() => location.href = "dashboard.html")
    .catch(err => alert(err.message));
  };
}

// LOGOUT
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.onclick = () => {
    signOut(auth).then(() => location.href = "login.html");
  };
}
