import { database } from './firebase-config.js';
import { ref, onValue, update } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js';

// Get the container for the orders
const ordersContainer = document.getElementById('ordersContainer');
// Reference to the 'orders' node in the Firebase database
const ordersRef = ref(database, 'orders/');

/**
 * Creates and shows a custom alert/message box.
 * @param {string} message The message to display.
 * @param {string} type The type of message (success, error, info).
 */
function showMessage(message, type = 'info') {
    const modal = document.createElement('div');
    modal.className = `fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50`;
    
    let bgColor = 'bg-gray-100';
    let titleColor = 'text-gray-800';
    let icon = `<i class="fas fa-info-circle text-gray-500 mr-2"></i>`;

    if (type === 'success') {
        bgColor = 'bg-green-100';
        titleColor = 'text-green-800';
        icon = `<i class="fas fa-check-circle text-green-500 mr-2"></i>`;
    } else if (type === 'error') {
        bgColor = 'bg-red-100';
        titleColor = 'text-red-800';
        icon = `<i class="fas fa-exclamation-triangle text-red-500 mr-2"></i>`;
    }

    modal.innerHTML = `
        <div class="relative p-6 sm:p-8 w-11/12 md:w-1/2 lg:w-1/3 ${bgColor} rounded-xl shadow-xl transform transition-all duration-300 scale-105">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-xl font-bold ${titleColor} flex items-center">${icon}${type.toUpperCase()}</h3>
                <button class="text-gray-400 hover:text-gray-600 close-modal">
                    <i class="fas fa-times text-2xl"></i>
                </button>
            </div>
            <p class="text-gray-700 text-base mb-6">${message}</p>
            <div class="text-right">
                <button class="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-full close-modal transition-colors">OK</button>
            </div>
        </div>
    `;

    modal.querySelector('.close-modal').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    document.body.appendChild(modal);
}

// Function to handle the "Confirm Order" action
async function confirmOrder(orderId, userEmail, button) {
    // You would replace this with a real API call to a server-side function
    // that handles sending the email.
    // Example: Firebase Cloud Function, a dedicated backend, etc.
    const apiEndpoint = 'https://your-backend-api.com/send-email';

    try {
        button.disabled = true;
        button.innerHTML = `<i class="fas fa-sync-alt fa-spin mr-2"></i>Sending...`;

        // Simulate an API call
        const response = await fetch(apiEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                orderId: orderId,
                email: userEmail,
                subject: 'Your Kaka Footwear order has been confirmed!',
                message: `Hello, your order with ID ${orderId} has been confirmed and is now being processed. Thank you for your purchase from Kaka Footwear!`,
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to send email');
        }

        const result = await response.json();
        console.log("✅ Email sent response:", result);
        
        // Update the order status in Firebase (optional but good practice)
        await update(child(ordersRef, orderId), { status: 'confirmed' });

        showMessage('Email sent and order confirmed successfully!', 'success');
        
        // Disable the button and change its appearance to show it's done
        button.innerHTML = `<i class="fas fa-check-circle mr-2"></i>Confirmed`;
        button.className = 'bg-green-600 text-white font-bold py-2 px-4 rounded-full cursor-not-allowed transition-colors';

    } catch (error) {
        console.error("❌ Error confirming order:", error);
        showMessage('Failed to confirm order and send email. Please try again.', 'error');
        button.disabled = false;
        button.innerHTML = `<i class="fas fa-check-circle mr-2"></i>Confirm`;
    }
}


// Listen for real-time updates to orders
onValue(ordersRef, (snapshot) => {
    // Clear the container before re-rendering
    ordersContainer.innerHTML = '';
    
    if (snapshot.exists()) {
        snapshot.forEach((childSnapshot) => {
            const orderId = childSnapshot.key;
            const order = childSnapshot.val();
            
            const card = document.createElement('div');
            card.className = "bg-white rounded-xl shadow-lg p-5 space-y-2 border-l-4 border-red-600 fade-in";
            
            // Check if the order is already confirmed
            const isConfirmed = order.status === 'confirmed';

            card.innerHTML = `
                <h3 class="text-xl font-bold text-black">${order.fullName}</h3>
                <p><span class="font-semibold text-gray-600">Email:</span> ${order.email || 'N/A'}</p>
                <p><span class="font-semibold text-gray-600">Phone:</span> ${order.phone}</p>
                <p><span class="font-semibold text-gray-600">Address:</span> ${order.address}</p>
                <p><span class="font-semibold text-gray-600">Payment Method:</span> ${order.payment}</p>
                <p><span class="font-semibold text-gray-600">Product:</span> ${order.productName}</p>
                <p><span class="font-semibold text-gray-600">Price:</span> ${order.productPrice}</p>
                <p><span class="font-semibold text-gray-600">Ordered At:</span> ${new Date(order.createdAt).toLocaleString()}</p>
                <div class="pt-2">
                    <button id="confirmBtn-${orderId}" data-order-id="${orderId}" data-email="${order.email}" class="${isConfirmed ? 'bg-green-600 text-white cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white'} font-bold py-2 px-4 rounded-full transition-colors transform hover:scale-105">
                        <i class="${isConfirmed ? 'fas fa-check-circle' : 'fas fa-check-double'} mr-2"></i>${isConfirmed ? 'Confirmed' : 'Confirm Order'}
                    </button>
                </div>
            `;
            
            ordersContainer.appendChild(card);
            
            // Add a listener to the newly created button
            const confirmBtn = document.getElementById(`confirmBtn-${orderId}`);
            if (confirmBtn && !isConfirmed) {
                confirmBtn.addEventListener('click', () => {
                    confirmOrder(orderId, order.email, confirmBtn);
                });
            }
        });
    } else {
        ordersContainer.innerHTML = `
            <p class="text-gray-500 col-span-full text-center">No orders found.</p>
        `;
    }
});
