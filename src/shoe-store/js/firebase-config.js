// Import required Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBayrJ6murIXs4PN6Axtibwh0LRk8U3aOg",
    authDomain: "shoes-store-1fd65.firebaseapp.com",
    databaseURL: "https://shoes-store-1fd65-default-rtdb.firebaseio.com",
    projectId: "shoes-store-1fd65",
    storageBucket: "shoes-store-1fd65.firebasestorage.app",
    messagingSenderId: "498062175086",
    appId: "1:498062175086:web:4b10bdc8066a7e849d2f7f"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);  // This is where the app is initialized
const auth = getAuth(app);
const database = getDatabase(app);  // Ensure Firebase Realtime Database is also initialized here

export { auth, database };
