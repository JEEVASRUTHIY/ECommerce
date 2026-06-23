import { getProducts, saveProduct, deleteProduct, addToCart } from './storage.js';

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const searchInput = document.getElementById('search-input');
const categoryTabsContainer = document.getElementById('category-tabs');
const sortSelect = document.getElementById('sort-select');

// Modal Elements
const addModal = document.getElementById('add-product-modal');
const openModalBtn = document.getElementById('open-add-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelFormBtn = document.getElementById('cancel-form-btn');
const addProductForm = document.getElementById('add-product-form');

// State
let products = [];
let activeCategory = 'all';
let searchQuery = '';
let activeSort = 'featured';

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  products = getProducts();

  // Read initial category filter from URL (if any, e.g. ?category=Electronics)
  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  if (categoryParam) {
    activeCategory = categoryParam;
    updateActiveCategoryTab(categoryParam);
  }

  renderProducts();
  setupEventListeners();
});

// Setup Listeners
function setupEventListeners() {
  // Search
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderProducts();
  });

  // Category Tabs
  categoryTabsContainer.addEventListener('click', (e) => {
    const targetBtn = e.target.closest('.tab-btn');
    if (!targetBtn) return;

    // Reset URL category parameter quietly when toggling manually
    window.history.replaceState({}, '', window.location.pathname);

    // Update active state
    categoryTabsContainer.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    targetBtn.classList.add('active');

    activeCategory = targetBtn.dataset.category;
    renderProducts();
  });

  // Sorting
  sortSelect.addEventListener('change', (e) => {
    activeSort = e.target.value;
    renderProducts();
  });

  // Modal Open/Close
  openModalBtn.addEventListener('click', () => {
    addModal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Lock background scroll
  });

  const closeModal = () => {
    addModal.classList.remove('open');
    document.body.style.overflow = '';
    addProductForm.reset();
  };

  closeModalBtn.addEventListener('click', closeModal);
  cancelFormBtn.addEventListener('click', closeModal);
  
  // Close modal when clicking outside container
  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) {
      closeModal();
    }
  });

  // Add Product Form Submit
  addProductForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('prod-name').value.trim();
    const price = parseFloat(document.getElementById('prod-price').value);
    const category = document.getElementById('prod-category').value;
    const image = document.getElementById('prod-image').value.trim();
    const description = document.getElementById('prod-desc').value.trim();

    if (!name || isNaN(price) || !category || !image || !description) {
      showToast('Please fill all fields correctly.', 'info');
      return;
    }

    const newProduct = {
      id: `prod_${Date.now()}`,
      name,
      price,
      category,
      image,
      description,
      rating: 5.0, // default rating
      reviews: 0,
      inStock: true
    };

    saveProduct(newProduct);
    products = getProducts(); // Refresh state

    showToast(`"${name}" has been added successfully!`, 'success');
    closeModal();
    renderProducts();
  });
}

// Helper to update visual class on tab buttons if filter set via URL
function updateActiveCategoryTab(category) {
  categoryTabsContainer.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.dataset.category.toLowerCase() === category.toLowerCase()) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// Filtering & Sorting Calculation
function getProcessedProducts() {
  let filtered = [...products];

  // 1. Filter by category
  if (activeCategory !== 'all') {
    filtered = filtered.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());
  }

  // 2. Filter by search query
  if (searchQuery) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchQuery) || 
      p.category.toLowerCase().includes(searchQuery) ||
      p.description.toLowerCase().includes(searchQuery)
    );
  }

  // 3. Sort
  if (activeSort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (activeSort === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (activeSort === 'rating-desc') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  return filtered;
}

// Render Products Grid
function renderProducts() {
  const processedList = getProcessedProducts();
  productsGrid.innerHTML = '';

  if (processedList.length === 0) {
    productsGrid.innerHTML = `
      <div class="empty-catalog">
        <i class="fa-solid fa-box-open"></i>
        <h3>No Products Found</h3>
        <p>Try adjusting your filters, searching for something else, or adding a new product!</p>
      </div>
    `;
    return;
  }

  processedList.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    // Ratings stars generation
    let starsHtml = '';
    const fullStars = Math.floor(product.rating);
    const hasHalf = product.rating % 1 >= 0.5;
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        starsHtml += '<i class="fa-solid fa-star"></i>';
      } else if (i === fullStars + 1 && hasHalf) {
        starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
      } else {
        starsHtml += '<i class="fa-regular fa-star"></i>';
      }
    }

    card.innerHTML = `
      <div class="product-img-wrapper">
        <span class="product-badge badge-new">${product.category}</span>
        <button class="delete-product-btn" data-id="${product.id}" title="Delete Product">
          <i class="fa-solid fa-trash-can"></i>
        </button>
        <img src="${product.image}" alt="${product.name}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80'">
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-rating">
          <span class="stars">${starsHtml}</span>
          <span>(${product.reviews} reviews)</span>
        </div>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          <button class="add-to-cart-btn" data-id="${product.id}" title="Add to Cart">
            <i class="fa-solid fa-cart-plus"></i>
          </button>
        </div>
      </div>
    `;

    // Add to cart click event
    card.querySelector('.add-to-cart-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(product, 1);
      showToast(`Added "${product.name}" to cart!`, 'success');
    });

    // Delete product click event
    card.querySelector('.delete-product-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm(`Are you sure you want to delete "${product.name}"? This cannot be undone.`)) {
        deleteProduct(product.id);
        products = getProducts(); // Refresh local list
        showToast(`Deleted "${product.name}"`, 'info');
        renderProducts();
      }
    });

    productsGrid.appendChild(card);
  });
}

// Toast System
export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-info';
  
  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Trigger fadeout and remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.5s ease';
    setTimeout(() => {
      toast.remove();
    }, 500);
  }, 3000);
}
