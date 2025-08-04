// // auth-check.js
// import { auth } from './firebase-config.js';
// import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';

// onAuthStateChanged(auth, (user) => {
//   if (!user) {
//     // If user not logged in, redirect to login page
//     window.location.href = '../login.html';
//   } else {
//     console.log("✅ Logged in as:", user.email);
//   }
// });
