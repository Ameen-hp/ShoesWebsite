import { auth } from './firebase-config.js';  // Import Firebase authentication from firebase-config.js
import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import { getDatabase, ref, get } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js';  // Import Firebase Realtime Database

// Get form elements and listen for form submission
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();  // Prevent page reload

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    // Attempt to sign in with provided email and password
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Log user in successfully
    console.log('Login successful:', user);
    alert("Login successful!");

    // Get user role from Firebase Realtime Database
    const db = getDatabase();
    const userRef = ref(db, 'users/' + user.uid);  // Reference to user's data
    const snapshot = await get(userRef);

    if (snapshot.exists()) {
      const userData = snapshot.val();
      // Redirect based on user role
      if (userData.role === 'host') {
        window.location.href = "admin.html";  // Redirect hosts to admin page
      } else {
        window.location.href = "home.html";  // Redirect users to home page
      }
    } else {
      console.error("User data not found in database.");
      alert("User data not found.");
    }
  } catch (error) {
    // Handle any errors (e.g., wrong email/password)
    alert("Error: " + error.message);  // Show error message to the user
    console.error("Error during login:", error);
  }
});
