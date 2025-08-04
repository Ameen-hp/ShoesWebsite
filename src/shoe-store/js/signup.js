// signup.js
import { auth, database } from './firebase-config.js';
import { createUserWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import { ref, set } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js';

const signupForm = document.getElementById('signupForm');

signupForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const role = document.getElementById('role').value;

  try {
    // Create user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save user data
    await set(ref(database, 'users/' + user.uid), {
      email,
      role
    });

    // Store a flag/message in localStorage
    localStorage.setItem("signupSuccess", "true");

    // Log to check
    console.log("Signup successful! Redirecting to login page...");

    // Redirect to login page
    window.location.href = "login.html";
  } catch (error) {
    alert("Error: " + error.message);
    console.error(error);
  }
});
