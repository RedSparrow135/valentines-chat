// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBE8lfp3JMVMQEjL0E69uE-QlDpWlMcxtA",
  authDomain: "our-private-space-375e7.firebaseapp.com",
  projectId: "our-private-space-375e7",
  storageBucket: "our-private-space-375e7.firebasestorage.app",
  messagingSenderId: "235840003504",
  appId: "1:235840003504:web:3cae4d3997aadd1ad08a75"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 👉 Firestore realtime database
export const db = getFirestore(app);

export const auth = getAuth(app);