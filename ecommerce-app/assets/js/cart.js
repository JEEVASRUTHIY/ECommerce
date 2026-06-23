import { getCart, updateCartQuantity, removeFromCart } from './storage.js';

// DOM Elements
const activeCartLayout = document.getElementById('active-cart-layout');
const emptyCartLayout = document.getElementById('empty-cart-layout');
const cartItemsList = document.getElementById('cart-items-list');

// Summary Elements
const subtotalEl = document.getElementById('cart-subtotal');
const shippingEl = document.getElementById('cart-shipping');
const discountRowEl = document.getElementById('discount-row');
const discountEl = document.getElementById('cart-discount');
const totalEl = document.getElementById('cart-total');

// Promo Code
const promoInput = document.getElementById('promo-input');
const promoApplyBtn = document.getElementById('promo-apply-btn');

// Promo State
let discountRate = 0.0; // 10% discount -> 0.10

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  setupPromoCode();
  
  // Recalculate if cart changes externally
  window.addEventListener('cart-updated', () => {
    renderCart();
  });
});

// Setup Promo Code Logic
function setupPromoCode() {
  if (!promoApplyBtn) return;
  
  promoApplyBtn.addEventListener('click', () => {
    const code = promoInput.value.trim().toUpperCase();
    if (code === 'AURA10') {
      discountRate = 0.10;
      discountRowEl.style.display = 'flex';
      promoInput.disabled = true;
      promoApplyBtn.disabled = true;
      promoApplyBtn.textContent = 'Applied';
      promoApplyBtn.style.backgroundColor = 'var(--success)';
      updateTotals();
      alert('Promo code AURA10 applied successfully! You received a 10% discount.');
    } else if (code === '') {
      alert('Please enter a promo code.');
    } else {
      alert('Invalid promo code. Try entering "AURA10".');
    }
  });
}

// Render Cart items
function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    activeCartLayout.style.display = 'none';
    emptyCartLayout.style.display = 'block';
    return;
  }

  activeCartLayout.style.display = 'grid';
  emptyCartLayout.style.display = 'none';

  cartItemsList.innerHTML = '';

  cart.forEach(item => {
    const itemRow = document.createElement('div');
    itemRow.className = 'cart-item';
    
    const itemSubtotal = item.price * item.quantity;

    itemRow.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80'">
      </div>
      <div class="cart-item-details">
        <span class="cart-item-category">${item.category}</span>
        <h3 class="cart-item-name">${item.name}</h3>
        <span class="cart-item-price">$${item.price.toFixed(2)}</span>
      </div>
      <div class="quantity-control">
        <button class="qty-btn qty-minus" data-id="${item.id}">-</button>
        <span class="qty-val">${item.quantity}</span>
        <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
      </div>
      <div class="cart-item-subtotal">$${itemSubtotal.toFixed(2)}</div>
      <button class="cart-item-remove" data-id="${item.id}" title="Remove item">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    `;

    // Bind quantity click actions
    itemRow.querySelector('.qty-minus').addEventListener('click', () => {
      updateCartQuantity(item.id, item.quantity - 1);
      renderCart();
    });

    itemRow.querySelector('.qty-plus').addEventListener('click', () => {
      updateCartQuantity(item.id, item.quantity + 1);
      renderCart();
    });

    // Bind remove button action
    itemRow.querySelector('.cart-item-remove').addEventListener('click', () => {
      if (confirm(`Remove "${item.name}" from your cart?`)) {
        removeFromCart(item.id);
        renderCart();
      }
    });

    cartItemsList.appendChild(itemRow);
  });

  updateTotals();
}

// Calculate Summary Totals
function updateTotals() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Free shipping above $150
  const shippingCharge = (subtotal >= 150 || subtotal === 0) ? 0.00 : 15.00;
  
  // Calculate discount
  const discountAmount = subtotal * discountRate;
  
  const grandTotal = subtotal + shippingCharge - discountAmount;

  // Update DOM
  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  shippingEl.textContent = shippingCharge === 0 ? 'FREE' : `$${shippingCharge.toFixed(2)}`;
  discountEl.textContent = `-$${discountAmount.toFixed(2)}`;
  totalEl.textContent = `$${grandTotal.toFixed(2)}`;
}
