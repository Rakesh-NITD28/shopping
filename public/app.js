// Data from API
let products = [];

async function fetchProducts() {
  try {
    const res = await fetch('/api/products');
    products = await res.json();
    renderProducts();
    updateWishlistUI(); // Since wishlist items rely on product data being loaded
  } catch (error) {
    console.error('Error fetching products:', error);
    showToast('Failed to load products', 'error');
  }
}

// State
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let currentCategory = 'all';
let currentSort = 'default';
let currentPriceFilter = 'all';
let searchQuery = '';
let isGridView = true;
let discount = 0;

// Init
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  fetchProducts(); // This will fetch and render products
  updateCartUI();
  // Wishlist UI update is moved inside fetchProducts
  
  // Scroll listener for Top button and Navbar
  window.addEventListener('scroll', () => {
    const scrollTopBtn = document.getElementById('scrollTop');
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  // Enter key for search
  document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
  });
  document.getElementById('mobileSearchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleMobileSearch();
  });
});

// Theme
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeBtn').textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  document.getElementById('themeBtn').textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

// Mobile Menu
function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('active');
}

// View Toggle
function setView(view) {
  isGridView = view === 'grid';
  document.getElementById('gridView').classList.toggle('active', isGridView);
  document.getElementById('listView').classList.toggle('active', !isGridView);
  const container = document.getElementById('productsGrid');
  if (isGridView) {
    container.classList.remove('list-view');
  } else {
    container.classList.add('list-view');
  }
}

// Render Products
function renderProducts() {
  const container = document.getElementById('productsGrid');
  const emptyState = document.getElementById('emptyState');
  const resultsCount = document.getElementById('resultsCount');
  
  let filtered = products.filter(p => {
    const matchCat = currentCategory === 'all' || p.category === currentCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    let matchPrice = true;
    if (currentPriceFilter === '0-50') matchPrice = p.price <= 50;
    else if (currentPriceFilter === '50-150') matchPrice = p.price > 50 && p.price <= 150;
    else if (currentPriceFilter === '150-500') matchPrice = p.price > 150 && p.price <= 500;
    else if (currentPriceFilter === '500+') matchPrice = p.price > 500;
    
    return matchCat && matchSearch && matchPrice;
  });

  // Sort
  if (currentSort === 'price-low') filtered.sort((a, b) => a.price - b.price);
  else if (currentSort === 'price-high') filtered.sort((a, b) => b.price - a.price);
  else if (currentSort === 'rating') filtered.sort((a, b) => b.rating - a.rating);
  else if (currentSort === 'newest') filtered.sort((a, b) => (b.isNew === a.isNew) ? 0 : b.isNew ? 1 : -1);

  resultsCount.textContent = `Showing ${filtered.length} products`;

  if (filtered.length === 0) {
    container.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  container.style.display = 'grid';
  emptyState.style.display = 'none';
  
  container.innerHTML = filtered.map(p => `
    <div class="product-card">
      ${p.isNew ? '<div class="product-badge">NEW</div>' : ''}
      <button class="product-wishlist ${wishlist.some(w => w.id === p.id) ? 'active' : ''}" onclick="toggleWishlistItem(${p.id})">
        ${wishlist.some(w => w.id === p.id) ? '❤️' : '🤍'}
      </button>
      <div class="product-img-wrap" onclick="showProductDetails(${p.id})">
        <div class="product-img">${p.image}</div>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-title" onclick="showProductDetails(${p.id})">${p.name}</div>
        <div class="product-rating">
          <span class="stars">★★★★★</span>
          <span class="reviews">(${p.reviews})</span>
        </div>
        <div class="product-bottom">
          <div>
            <span class="product-price">$${p.price}</span>
            ${p.oldPrice ? `<span class="product-old-price">$${p.oldPrice}</span>` : ''}
          </div>
          <button class="add-to-cart-btn" onclick="addToCart(${p.id})">🛒 Add</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Filters & Search
function filterByCategory(cat) {
  currentCategory = cat;
  searchQuery = '';
  document.getElementById('searchInput').value = '';
  document.getElementById('mobileSearchInput').value = '';
  
  document.querySelectorAll('.cat-pill').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`cat-${cat}`)?.classList.add('active');
  
  if(cat !== 'all') {
    document.getElementById('productsSection').scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  
  renderProducts();
}

function sortProducts() {
  currentSort = document.getElementById('sortSelect').value;
  renderProducts();
}

function applyPriceFilter() {
  currentPriceFilter = document.getElementById('priceFilter').value;
  renderProducts();
}

function handleSearch() {
  searchQuery = document.getElementById('searchInput').value.trim();
  renderProducts();
  document.getElementById('productsSection').scrollIntoView({behavior: 'smooth'});
}

function handleMobileSearch() {
  searchQuery = document.getElementById('mobileSearchInput').value.trim();
  toggleMobileMenu();
  renderProducts();
  document.getElementById('productsSection').scrollIntoView({behavior: 'smooth'});
}

function scrollToProducts() {
  document.getElementById('productsSection').scrollIntoView({behavior: 'smooth'});
}

// Cart Logic
function toggleCart() {
  document.getElementById('cartOverlay').classList.toggle('active');
  document.getElementById('cartSidebar').classList.toggle('active');
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);
  
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  
  saveCart();
  updateCartUI();
  showToast(`${product.name} added to cart`, 'success');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

function updateQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
      updateCartUI();
    }
  }
}

function clearCart() {
  cart = [];
  discount = 0;
  saveCart();
  updateCartUI();
  document.getElementById('couponInput').value = '';
  document.getElementById('couponMsg').style.display = 'none';
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCount').textContent = count;
  
  const container = document.getElementById('cartItems');
  const empty = document.getElementById('cartEmpty');
  const footer = document.getElementById('cartFooter');
  
  if (cart.length === 0) {
    container.style.display = 'none';
    footer.style.display = 'none';
    empty.style.display = 'flex';
    return;
  }
  
  empty.style.display = 'none';
  container.style.display = 'flex';
  footer.style.display = 'block';
  
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.image}</div>
      <div class="cart-item-info">
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-price">$${item.price}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  document.getElementById('cartSubtotal').textContent = `$${subtotal.toFixed(2)}`;
  
  const discountRow = document.getElementById('discountRow');
  if (discount > 0) {
    const discountAmt = subtotal * discount;
    discountRow.style.display = 'flex';
    document.getElementById('discountAmt').textContent = `-$${discountAmt.toFixed(2)}`;
    document.getElementById('cartTotal').textContent = `$${(subtotal - discountAmt).toFixed(2)}`;
  } else {
    discountRow.style.display = 'none';
    document.getElementById('cartTotal').textContent = `$${subtotal.toFixed(2)}`;
  }
}

// Coupon
function applyCoupon() {
  const code = document.getElementById('couponInput').value.trim().toUpperCase();
  const msg = document.getElementById('couponMsg');
  
  if (code === 'SAVE10') {
    discount = 0.1;
    msg.textContent = '10% discount applied!';
    msg.style.color = 'var(--success)';
  } else if (code === 'LUXE20') {
    discount = 0.2;
    msg.textContent = '20% discount applied!';
    msg.style.color = 'var(--success)';
  } else {
    discount = 0;
    msg.textContent = 'Invalid coupon code';
    msg.style.color = 'var(--danger)';
  }
  msg.style.display = 'block';
  updateCartUI();
}

// Wishlist Logic
function toggleWishlist() {
  document.getElementById('wishlistOverlay').classList.toggle('active');
  document.getElementById('wishlistSidebar').classList.toggle('active');
}

function toggleWishlistItem(productId) {
  const product = products.find(p => p.id === productId);
  const exists = wishlist.find(w => w.id === productId);
  
  if (exists) {
    wishlist = wishlist.filter(w => w.id !== productId);
    showToast(`${product.name} removed from wishlist`, 'success');
  } else {
    wishlist.push(product);
    showToast(`${product.name} added to wishlist`, 'success');
  }
  
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  updateWishlistUI();
  renderProducts(); // update heart icons
}

function updateWishlistUI() {
  document.getElementById('wishlistCount').textContent = wishlist.length;
  const container = document.getElementById('wishlistItems');
  const empty = document.getElementById('wishlistEmpty');
  
  if (wishlist.length === 0) {
    container.style.display = 'none';
    empty.style.display = 'flex';
    return;
  }
  
  empty.style.display = 'none';
  container.style.display = 'flex';
  
  container.innerHTML = wishlist.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.image}</div>
      <div class="cart-item-info">
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-price">$${item.price}</div>
        <button class="add-to-cart-btn" style="margin-top:0.5rem" onclick="addToCart(${item.id}); toggleWishlistItem(${item.id})">Move to Cart</button>
        <button class="remove-btn" onclick="toggleWishlistItem(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');
}

// Toast
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : '❌'}</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Newsletter
function subscribeNewsletter() {
  const input = document.getElementById('emailInput');
  const msg = document.getElementById('newsletterMsg');
  
  if (input.value.includes('@')) {
    msg.textContent = 'Thanks for subscribing!';
    msg.style.color = 'var(--success)';
    input.value = '';
  } else {
    msg.textContent = 'Please enter a valid email';
    msg.style.color = 'var(--danger)';
  }
  msg.style.display = 'block';
  setTimeout(() => msg.style.display = 'none', 3000);
}

// Product Modal
function showProductDetails(productId) {
  const p = products.find(p => p.id === productId);
  const modal = document.getElementById('productModal');
  const content = document.getElementById('modalContent');
  
  content.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:2rem; padding:2rem;">
      <div style="flex:1; min-width:250px; background:var(--bg-color); border-radius:var(--radius-lg); display:flex; align-items:center; justify-content:center; font-size:8rem; padding:2rem;">
        ${p.image}
      </div>
      <div style="flex:1; min-width:250px; display:flex; flex-direction:column; justify-content:center;">
        <div class="product-badge" style="position:static; display:inline-block; margin-bottom:1rem; width:fit-content;">${p.category.toUpperCase()}</div>
        <h2 style="font-size:2rem; margin-bottom:0.5rem;">${p.name}</h2>
        <div class="product-rating" style="font-size:1.1rem; margin-bottom:1rem;">
          <span class="stars">★★★★★</span>
          <span class="reviews">(${p.reviews} Reviews) • ${p.rating}/5.0</span>
        </div>
        <div style="font-size:2rem; font-weight:800; color:var(--primary); margin-bottom:1.5rem;">
          $${p.price}
          ${p.oldPrice ? `<span style="font-size:1.2rem; color:var(--text-muted); text-decoration:line-through; margin-left:1rem; font-weight:normal;">$${p.oldPrice}</span>` : ''}
        </div>
        <p style="color:var(--text-muted); margin-bottom:2rem;">
          Experience premium quality with the ${p.name}. Built with industry-leading materials and cutting-edge technology to ensure the best experience possible. Free shipping included!
        </p>
        <div style="display:flex; gap:1rem;">
          <button class="btn-primary" style="flex:1; display:flex; justify-content:center; gap:0.5rem;" onclick="addToCart(${p.id}); closeModal(); toggleCart()">
            🛒 Add to Cart
          </button>
          <button class="btn-secondary" style="width:50px; padding:0; display:flex; justify-content:center; align-items:center; font-size:1.5rem;" onclick="toggleWishlistItem(${p.id})">
            ${wishlist.some(w => w.id === p.id) ? '❤️' : '🤍'}
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.getElementById('modalOverlay').classList.add('active');
  modal.classList.add('active');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
  document.getElementById('productModal').classList.remove('active');
}

// Checkout Flow
function proceedToCheckout() {
  if (cart.length === 0) return;
  toggleCart();
  document.getElementById('checkoutOverlay').classList.add('active');
  document.getElementById('checkoutModal').classList.add('active');
  
  // reset steps
  document.getElementById('checkoutStep1').style.display = 'block';
  document.getElementById('checkoutStep2').style.display = 'none';
  document.getElementById('checkoutStep3').style.display = 'none';
  updateCheckoutIndicators(1);
}

function closeCheckout() {
  document.getElementById('checkoutOverlay').classList.remove('active');
  document.getElementById('checkoutModal').classList.remove('active');
}

function updateCheckoutIndicators(step) {
  document.getElementById('step1Indicator').classList.toggle('active', step >= 1);
  document.getElementById('step2Indicator').classList.toggle('active', step >= 2);
  document.getElementById('step3Indicator').classList.toggle('active', step >= 3);
}

function goToPayment() {
  const reqFields = ['firstName', 'lastName', 'checkoutEmail', 'address', 'city', 'zip'];
  const isValid = reqFields.every(id => document.getElementById(id).value.trim() !== '');
  
  if (!isValid) {
    showToast('Please fill all required fields', 'error');
    return;
  }
  
  document.getElementById('checkoutStep1').style.display = 'none';
  document.getElementById('checkoutStep2').style.display = 'block';
  updateCheckoutIndicators(2);
}

function goToDetails() {
  document.getElementById('checkoutStep2').style.display = 'none';
  document.getElementById('checkoutStep1').style.display = 'block';
  updateCheckoutIndicators(1);
}

function selectPayment(method) {
  document.querySelectorAll('.payment-option').forEach(el => el.classList.remove('active'));
  document.getElementById(method === 'card' ? 'payCard' : method === 'upi' ? 'payUPI' : 'payCOD').classList.add('active');
  
  document.getElementById('cardDetails').style.display = method === 'card' ? 'grid' : 'none';
  document.getElementById('upiDetails').style.display = method === 'upi' ? 'grid' : 'none';
  document.getElementById('codDetails').style.display = method === 'cod' ? 'block' : 'none';
}

async function placeOrder() {
  const method = document.querySelector('input[name="payment"]:checked').value;
  
  if (method === 'card') {
    if (!document.getElementById('cardNum').value || !document.getElementById('cardExpiry').value || !document.getElementById('cardCvv').value) {
      showToast('Please fill card details', 'error');
      return;
    }
  } else if (method === 'upi') {
    if (!document.getElementById('upiId').value) {
      showToast('Please enter UPI ID', 'error');
      return;
    }
  }

  const userDetails = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    email: document.getElementById('checkoutEmail').value,
    phone: document.getElementById('phone').value,
    address: document.getElementById('address').value,
    city: document.getElementById('city').value,
    zip: document.getElementById('zip').value,
    country: document.getElementById('country').value
  };

  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userDetails,
        paymentMethod: method,
        cart,
        discount
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to place order');
    }

    document.getElementById('checkoutStep2').style.display = 'none';
    document.getElementById('checkoutStep3').style.display = 'block';
    updateCheckoutIndicators(3);
    
    // Use order ID from backend
    document.getElementById('orderId').textContent = data.orderId;
    
    // Clear cart after successful order
    cart = [];
    discount = 0;
    saveCart();
    updateCartUI();
  } catch (error) {
    console.error('Error placing order:', error);
    showToast(error.message, 'error');
  }
}

// Input formatting
function formatCard(input) {
  let val = input.value.replace(/\D/g, '');
  let formatted = '';
  for(let i = 0; i < val.length; i++) {
    if(i > 0 && i % 4 === 0) formatted += ' ';
    formatted += val[i];
  }
  input.value = formatted;
}

function formatExpiry(input) {
  let val = input.value.replace(/\D/g, '');
  if (val.length > 2) {
    val = val.substring(0,2) + '/' + val.substring(2,4);
  }
  input.value = val;
}
