// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyDIT1h_QRbW6CvSoEvHSi4OvrIkzOog2TI",
  authDomain: "car-app-4d9c7.firebaseapp.com",
  projectId: "car-app-4d9c7",
  storageBucket: "car-app-4d9c7.firebasestorage.app",
  messagingSenderId: "672305555045",
  appId: "1:672305555045:web:25ef5a972f28cc5a64c88c",
  measurementId: "G-PL2QRTF63R"
};

export const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };





