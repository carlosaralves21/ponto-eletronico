// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDdwSS5NsLdmzxVe5SnK79wkvlTkY5xAFA",
  authDomain: "pontoeletronicocarlos.firebaseapp.com",
  projectId: "pontoeletronicocarlos",
  storageBucket: "pontoeletronicocarlos.firebasestorage.app",
  messagingSenderId: "807174962515",
  appId: "1:807174962515:web:2a80827b6df47dcb65b5a6",
  measurementId: "G-807K7XDVBF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);