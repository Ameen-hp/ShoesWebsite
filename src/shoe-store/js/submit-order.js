import { database } from './firebase-config.js';
import { ref, get, child, push } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js';

// Get URL query parameter
function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// Fetch product details
async function loadProductDetails() {
  const id = getQueryParam('id');
  const rawSection = getQueryParam('section');
  const category = getQueryParam('category');

  const sectionMap = {
    men: 'mens',
    women: 'womens',
    womens: 'womens',
    kids: 'kids'
  };

  const section = sectionMap[rawSection];

  if (!id || !section || !category) {
    console.error("❌ Missing query params. id:", id, "section:", section, "category:", category);
    alert("❌ Missing product information in URL.");
    return;
  }

  const validSections = ['mens', 'womens', 'kids'];
  if (!validSections.includes(section)) {
    console.error(`❌ Invalid section: ${section}`);
    alert(`❌ Invalid section provided: ${section}`);
    return;
  }

  try {
    const sectionRef = child(ref(database), `products/${section}`);
    const sectionSnapshot = await get(sectionRef);

    if (!sectionSnapshot.exists()) {
      console.error(`❌ No data found in section "${section}"`);
      alert(`❌ No products available in ${section}`);
      return;
    }

    const sectionData = sectionSnapshot.val();
    let product = null;

    Object.entries(sectionData).forEach(([key, value]) => {
      if (key === id) {
        product = { ...value, id: key };
      }
    });

    if (!product) {
      console.error(`❌ Product ID "${id}" not found in section "${section}"`);
      alert("❌ Product not found.");
      return;
    }

    window.selectedProduct = {
      ...product,
      section,
      category
    };

    // Populate UI
    document.getElementById('product-name').value = product.name || "Unnamed Product";
    document.getElementById('product-price').value = product.price || "PKR 0";
    const img = document.getElementById('product-image');
    if (img) img.src = product.image || "";

    console.log("✅ Product loaded successfully:", window.selectedProduct);

  } catch (error) {
    console.error("❌ Error loading product details:", error);
    alert("❌ Error loading product. Please try again.");
  }
}

// Handle form submission
function handleOrderSubmit() {
  const form = document.getElementById('order-form');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!window.selectedProduct || !window.selectedProduct.id) {
      console.error("❌ Product not fully loaded or missing ID:", window.selectedProduct);
      alert("❌ Please wait while product details load.");
      return;
    }

    const fullName = document.getElementById('full-name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim(); // Get the email value
    const address = document.getElementById('address').value.trim();
    const payment = document.getElementById('payment').value;

    if (!fullName || !phone || !email || !address || !payment) {
      console.error("❌ Missing form fields:", { fullName, phone, email, address, payment });
      alert("❌ Please complete all form fields.");
      return;
    }

    const order = {
      fullName,
      phone,
      email, // Add email to the order object
      address,
      payment,
      productId: window.selectedProduct.id,
      productName: window.selectedProduct.name,
      productPrice: window.selectedProduct.price,
      productSection: window.selectedProduct.section,
      productCategory: window.selectedProduct.category,
      createdAt: new Date().toISOString()
    };

    try {
      console.log("📤 Pushing order to Firebase:", order);
      await push(ref(database, 'orders'), order);
      console.log("✅ Order pushed successfully!");
      alert("✅ Your order has been placed successfully.");
      form.reset();
      window.location.href = 'home.html';
    } catch (err) {
      console.error("❌ Failed to submit order to Firebase:", err);
      alert("❌ Order submission failed. Please try again.");
    }
  });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadProductDetails();
  handleOrderSubmit();
});
