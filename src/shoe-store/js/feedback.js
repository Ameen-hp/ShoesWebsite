// ../js/feedback.js

import {ref, push, onValue, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";
import { database } from "./firebase-config.js";

// Get references to DOM elements
const feedbackForm = document.getElementById('feedback-form');
const feedbackTextarea = document.getElementById('feedback-text');
const feedbackContainer = document.getElementById('feedback-container');

// Reference to the 'feedback' node in the database
const feedbackRef = ref(database, 'feedback');

// Function to handle form submission and save feedback
function saveFeedback(event) {
    event.preventDefault(); // Prevent the default form submission
    
    const feedbackText = feedbackTextarea.value.trim();

    if (feedbackText) {
        // Create a new feedback object
        const newFeedback = {
            text: feedbackText,
            timestamp: serverTimestamp() // Use Firebase's server timestamp
        };

        // Push the new feedback object to the database
        push(feedbackRef, newFeedback)
            .then(() => {
                feedbackTextarea.value = ''; // Clear the textarea on success
                alert('Thank you for your feedback!');
            })
            .catch((error) => {
                console.error("Error writing new feedback to Firebase Database", error);
                alert('Something went wrong. Please try again.');
            });
    }
}

// Function to fetch and display feedback in real-time
function displayFeedback() {
    // Listen for changes to the feedback data
    onValue(feedbackRef, (snapshot) => {
        const data = snapshot.val();
        feedbackContainer.innerHTML = ''; // Clear existing feedback

        if (data) {
            // Convert the object to an array and sort by timestamp (newest first)
            const feedbackArray = Object.values(data).sort((a, b) => b.timestamp - a.timestamp);
            
            feedbackArray.forEach(feedback => {
                // Create a card for each feedback item
                const feedbackCard = document.createElement('div');
                feedbackCard.className = 'bg-gray-100 p-6 rounded-lg shadow-md text-left transition-transform transform hover:scale-105 duration-300';
                
                const feedbackContent = document.createElement('p');
                feedbackContent.className = 'text-gray-700 italic mb-4';
                feedbackContent.textContent = `"${feedback.text}"`;
                
                const feedbackMeta = document.createElement('div');
                feedbackMeta.className = 'text-right text-sm text-gray-500';
                
                const timestamp = feedback.timestamp ? new Date(feedback.timestamp).toLocaleDateString() : 'Just now';
                
                const metaText = document.createTextNode(`- Anonymous on ${timestamp}`);
                feedbackMeta.appendChild(metaText);

                feedbackCard.appendChild(feedbackContent);
                feedbackCard.appendChild(feedbackMeta);
                feedbackContainer.appendChild(feedbackCard);
            });
        } else {
            feedbackContainer.innerHTML = '<p class="text-gray-500">No feedback yet. Be the first to share your thoughts!</p>';
        }
    });
}

// Add event listeners to run the functions
document.addEventListener('DOMContentLoaded', () => {
    displayFeedback();
});

feedbackForm.addEventListener('submit', saveFeedback);