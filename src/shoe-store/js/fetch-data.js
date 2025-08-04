import { database } from './firebase-config.js';
import { ref, get } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

const sectionButtons = document.querySelectorAll(".category-btn");
const categoryList = document.getElementById("category-list");
const productList = document.getElementById("product-list");

let allProductsByCategoryType = {};
let currentSection = "mens"; // Default section

// Firebase path map (explicit to avoid 'kidss' issue)
const firebasePathMap = {
  men: "mens",
  womens: "womens",  // Changed 'women' to 'womens'
  kids: "kids"
};

// Highlight default button on load
document.querySelector(`[data-section="${currentSection}"]`)?.classList.add("active-category-btn");

// Load default section on startup
loadSection(currentSection);

// Handle section button clicks
sectionButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    sectionButtons.forEach(b => b.classList.remove("active-category-btn"));
    btn.classList.add("active-category-btn");

    let section = btn.dataset.section; // men, women, kids

    // Map section names ('men', 'women') to Firebase path names ('mens', 'womens')
    if (section === "women") {
      section = "womens"; // Update 'women' to 'womens'
    }
    
    // Update the current section
    currentSection = section;

    // Load section products
    loadSection(section);
  });
});

// Load section's products from Firebase
async function loadSection(section) {
  const firebasePath = firebasePathMap[section];
  if (!firebasePath) {
    console.error("Invalid section:", section);
    return;
  }

  categoryList.innerHTML = "<p class='text-sm text-gray-500 italic'>Loading categories...</p>";
  productList.innerHTML = "<p class='text-sm text-gray-500 italic'>Loading products...</p>";

  const sectionRef = ref(database, `products/${firebasePath}`);

  try {
    const snapshot = await get(sectionRef);
    if (!snapshot.exists()) {
      categoryList.innerHTML = "<p class='text-red-500 italic'>No categories found.</p>";
      productList.innerHTML = "<p class='text-red-500 italic'>No products found.</p>";
      return;
    }

    const rawProducts = snapshot.val();
    allProductsByCategoryType = {};

    // Group products by category type
    Object.entries(rawProducts).forEach(([id, product]) => {
      product.id = id;
      const category = product.category || "Uncategorized";
      if (!allProductsByCategoryType[category]) {
        allProductsByCategoryType[category] = [];
      }
      allProductsByCategoryType[category].push(product);
    });

    renderCategories(Object.keys(allProductsByCategoryType));
    const firstType = Object.keys(allProductsByCategoryType)[0];
    if (firstType) renderProducts(firstType);

  } catch (error) {
    console.error("Error loading section:", error);
    categoryList.innerHTML = "<p class='text-red-500 italic'>Error loading categories.</p>";
    productList.innerHTML = "<p class='text-red-500 italic'>Error loading products.</p>";
  }
}

// Render category-type buttons
function renderCategories(categories) {
  categoryList.innerHTML = "";
  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    // Updated hover color from blue-100 to red-100
    btn.className = "bg-white border border-gray-300 hover:bg-red-100 text-gray-800 font-medium py-2 px-4 rounded-lg shadow transition";
    btn.addEventListener("click", () => renderProducts(cat));
    categoryList.appendChild(btn);
  });
}

// Render product cards
function renderProducts(category) {
  const products = allProductsByCategoryType[category];
  productList.innerHTML = "";

  if (!products || products.length === 0) {
    productList.innerHTML = "<p class='text-gray-500 italic'>No products in this category.</p>";
    return;
  }

  products.forEach((product, i) => {
    const image = product.image || "https://via.placeholder.com/200x160";
    const name = product.name || `Product ${i + 1}`;
    const desc = product.description || "Comfortable and stylish.";
    const price = product.price || "N/A";

    const card = document.createElement("div");
    card.className = "fade-in bg-white p-4 rounded-xl shadow-md hover:shadow-xl transition transform hover:-translate-y-1";
    card.innerHTML = ` 
      <img src="${image}" class="w-full h-40 object-cover mb-3 rounded-lg" alt="${name}">
      <h3 class="text-lg font-semibold text-gray-800">${name}</h3>
      <p class="text-sm text-gray-500 mb-2 italic">${desc}</p>
      <p class="text-red-600 font-bold mb-2">Rs. ${price}</p>
      <button 
        onclick="window.location.href='buy-form.html?id=${product.id}&section=${encodeURIComponent(currentSection)}&category=${encodeURIComponent(category)}'"
        class="w-full bg-red-600 hover:bg-red-700 text-white py-2 mt-2 rounded-lg transition"
      >Buy Now</button>
    `;
    productList.appendChild(card);
  });
}
