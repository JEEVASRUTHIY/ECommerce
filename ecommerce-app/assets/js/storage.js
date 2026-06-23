// LocalStorage Keys
const PRODUCTS_KEY = 'shop_products';
const CART_KEY = 'shop_cart';

// Premium Seed Products
const DEFAULT_PRODUCTS = [
  {
    "id": "prod_001",
    "name": "Chronos Minimalist Watch",
    "price": 149.99,
    "description": "A refined timepiece combining Scandinavian design with high-quality components. Features a genuine leather strap and a clean wooden-texture accent dial.",
    "category": "Accessories",
    "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    "rating": 4.8,
    "reviews": 124,
    "inStock": true
  },
  {
    "id": "prod_002",
    "name": "Aero Sound Pro Headphones",
    "price": 299.99,
    "description": "Experience absolute acoustic precision. Active hybrid noise cancelling, 40-hour battery life, and ultra-plush memory foam earcups for all-day comfort.",
    "category": "Electronics",
    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    "rating": 4.9,
    "reviews": 312,
    "inStock": true
  },
  {
    "id": "prod_003",
    "name": "Omni Smart Home Speaker",
    "price": 89.99,
    "description": "Smart, voice-activated speaker with immersive 360-degree sound projection. Blends beautifully into any room aesthetic with a minimalist fabric finish.",
    "category": "Electronics",
    "image": "https://images.unsplash.com/photo-1543512214-318c7553f230?w=600&auto=format&fit=crop&q=80",
    "rating": 4.6,
    "reviews": 88,
    "inStock": true
  },
  {
    "id": "prod_004",
    "name": "Nomad Canvas Backpack",
    "price": 119.50,
    "description": "Handcrafted heavy-duty waxed canvas backpack with Italian leather trim. Features an integrated laptop sleeve and convenient side pockets for water bottles.",
    "category": "Apparel",
    "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
    "rating": 4.7,
    "reviews": 142,
    "inStock": true
  },
  {
    "id": "prod_005",
    "name": "Tactile Mechanical Keyboard",
    "price": 179.99,
    "description": "A high-performance mechanical keyboard featuring hot-swappable tactile switches, dynamic RGB backlighting, and a premium solid aluminum frame.",
    "category": "Electronics",
    "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
    "rating": 4.8,
    "reviews": 210,
    "inStock": true
  },
  {
    "id": "prod_006",
    "name": "Horizon Smart Sunglasses",
    "price": 129.00,
    "description": "Stylish polarized sunglasses equipped with micro-speakers and Bluetooth connectivity. Enjoy music and take calls discreetly while shielding your eyes.",
    "category": "Accessories",
    "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80",
    "rating": 4.5,
    "reviews": 64,
    "inStock": true
  }
];

// Initialize database
export function initializeStorage() {
  if (!localStorage.getItem(PRODUCTS_KEY)) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem(CART_KEY)) {
    localStorage.setItem(CART_KEY, JSON.stringify([]));
  }
}

// Get all products
export function getProducts() {
  initializeStorage();
  try {
    return JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || DEFAULT_PRODUCTS;
  } catch (e) {
    console.error("Error parsing products from localStorage", e);
    return DEFAULT_PRODUCTS;
  }
}

// Save a new or edited product
export function saveProduct(product) {
  const products = getProducts();
  const index = products.findIndex(p => p.id === product.id);
  if (index !== -1) {
    products[index] = product;
  } else {
    products.push(product);
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  return products;
}

// Delete product
export function deleteProduct(productId) {
  let products = getProducts();
  products = products.filter(p => p.id !== productId);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  return products;
}

// Get cart items
export function getCart() {
  initializeStorage();
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    console.error("Error parsing cart from localStorage", e);
    return [];
  }
}

// Save cart items
export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  // Dispatch custom event to notify other scripts that cart has changed
  window.dispatchEvent(new CustomEvent('cart-updated'));
}

// Add to Cart
export function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existingItemIndex = cart.findIndex(item => item.id === product.id);

  if (existingItemIndex !== -1) {
    cart[existingItemIndex].quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: quantity
    });
  }

  saveCart(cart);
}

// Update item quantity
export function updateCartQuantity(productId, quantity) {
  let cart = getCart();
  const itemIndex = cart.findIndex(item => item.id === productId);

  if (itemIndex !== -1) {
    if (quantity <= 0) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex].quantity = quantity;
    }
    saveCart(cart);
  }
  return cart;
}

// Remove from cart
export function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  return cart;
}

// Clear cart
export function clearCart() {
  saveCart([]);
}

// Get total count of items
export function getCartCount() {
  const cart = getCart();
  return cart.reduce((total, item) => total + item.quantity, 0);
}

// Get subtotal price
export function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}
