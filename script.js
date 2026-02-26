// Production Database with FontAwesome Badges
const products = [
    { id: 1, name: "Premium Cotton Crewneck", category: "crewneck", price: 4500, rating: 4.8, reviews: 124, badge: '<i class="fa-solid fa-fire"></i> Bestseller', badgeClass: "", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80" },
    { id: 2, name: "Executive Black Fit Polo", category: "polo", price: 7200, rating: 4.9, reviews: 89, badge: '<i class="fa-solid fa-wand-magic-sparkles"></i> New', badgeClass: "badge-new", image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=80" },
    { id: 3, name: "Urban Graphic Print Tee", category: "graphic", price: 5500, rating: 4.5, reviews: 45, badge: "", badgeClass: "", image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=500&q=80" },
    { id: 4, name: "Breathable Activewear Polo", category: "polo", price: 6800, rating: 4.7, reviews: 210, badge: '<i class="fa-solid fa-tags"></i> Sale', badgeClass: "", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80" },
    { id: 5, name: "Vintage Wash Oversized", category: "crewneck", price: 5000, rating: 4.6, reviews: 67, badge: "", badgeClass: "", image: "https://images.unsplash.com/photo-1618517351616-38fb9c52e047?w=500&q=80" },
    { id: 6, name: "Classic Navy Blue Polo", category: "polo", price: 8500, rating: 5.0, reviews: 32, badge: '<i class="fa-solid fa-gem"></i> Premium', badgeClass: "badge-premium", image: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=500&q=80" }
];

let cartArray = [];
let currentSelectedProduct = null;
let isSignedIn = false; 
let pendingCheckout = false; 
let activeCategory = 'all';

const formatPrice = (price) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(price);

// Generate Accurate FontAwesome Stars based on rating
const generateStars = (rating) => {
    let starsHTML = '';
    for (let i = 1; i <= 5; i++) {
        if (rating >= i) {
            starsHTML += '<i class="fa-solid fa-star"></i>';
        } else if (rating >= i - 0.5) {
            starsHTML += '<i class="fa-solid fa-star-half-stroke"></i>';
        } else {
            starsHTML += '<i class="fa-regular fa-star"></i>';
        }
    }
    return starsHTML;
};

// --- Sync Category Selection ---
function updateCategory(category) {
    activeCategory = category;
    document.getElementById('category-select').value = category;
    const radio = document.querySelector(`input[name="filter"][value="${category}"]`);
    if(radio) radio.checked = true;
    applyFilters();
}

// --- Combined Search & Category Filtering ---
function applyFilters() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = ''; 
    const searchQuery = document.getElementById('search-input').value.toLowerCase().trim();

    const filteredProducts = products.filter(p => {
        const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery) || p.category.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <i class="fa-solid fa-circle-exclamation" style="font-size: 40px; color: #cbd5e1; margin-bottom: 15px;"></i>
                <h3>No products found</h3>
                <p>Try searching for something else or clearing your filters.</p>
            </div>`;
        return;
    }

    filteredProducts.forEach(product => {
        const badgeHTML = product.badge ? `<div class="product-badge ${product.badgeClass}">${product.badge}</div>` : '';
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            ${badgeHTML}
            <div class="product-image" onclick="openProductModal(${product.id})">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <span class="product-category">${product.category}</span>
            <div class="product-title">${product.name}</div>
            <div class="product-rating">
                ${generateStars(product.rating)} <span class="review-count">(${product.reviews})</span>
            </div>
            <div class="product-price">${formatPrice(product.price)}</div>
            <button class="view-btn" onclick="openProductModal(${product.id})">View Details</button>
        `;
        grid.appendChild(card);
    });
}

// --- Universal Modals ---
function closeModal(modalId) { document.getElementById(modalId).classList.add('hidden'); }

document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', function(e) { if (e.target === this) closeModal(this.id); });
});

// --- Product Modal Logic ---
function openProductModal(productId) {
    currentSelectedProduct = products.find(p => p.id === productId);
    if (!currentSelectedProduct) return;

    document.getElementById('modal-img').src = currentSelectedProduct.image;
    document.getElementById('modal-category').innerText = currentSelectedProduct.category;
    document.getElementById('modal-title').innerText = currentSelectedProduct.name;
    document.getElementById('modal-price').innerText = formatPrice(currentSelectedProduct.price);
    document.getElementById('modal-rating').innerHTML = `${generateStars(currentSelectedProduct.rating)} <span class="review-count" style="color: gray; font-size:13px; margin-left:8px;">(${currentSelectedProduct.reviews} verified reviews)</span>`;
    
    document.getElementById('modal-quantity').value = 1;
    document.getElementById('product-modal').classList.remove('hidden');
}

document.getElementById('modal-add-btn').onclick = () => {
    if(!currentSelectedProduct) return;
    const qty = parseInt(document.getElementById('modal-quantity').value) || 1;
    addToCart(currentSelectedProduct, qty);
    closeModal('product-modal');
};

// --- Cart Logic ---
function toggleCart() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer.classList.contains('hidden')) {
        drawer.classList.remove('hidden');
        overlay.classList.remove('hidden');
    } else {
        drawer.classList.add('hidden');
        overlay.classList.add('hidden');
    }
}

function addToCart(product, quantity) {
    const existingItem = cartArray.find(item => item.product.id === product.id);
    if (existingItem) existingItem.quantity += quantity;
    else cartArray.push({ product: product, quantity: quantity });
    
    updateCartUI();
    showToast(`<i class="fa-solid fa-circle-check"></i> Added ${quantity}x ${product.name} to cart!`);
}

function removeFromCart(productId) {
    cartArray = cartArray.filter(item => item.product.id !== productId);
    updateCartUI();
}

function getCartTotal() { return cartArray.reduce((total, item) => total + (item.product.price * item.quantity), 0); }

function updateCartUI() {
    const cartContainer = document.getElementById('cart-items-container');
    const badge = document.getElementById('cart-badge');
    
    cartContainer.innerHTML = '';
    let totalItems = cartArray.reduce((sum, item) => sum + item.quantity, 0);

    if (cartArray.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart-state">
                <i class="fa-solid fa-bag-shopping" style="font-size: 50px; color: #cbd5e1; margin-bottom: 15px;"></i><br>
                <span>Your cart is empty.</span>
            </div>`;
    } else {
        cartArray.forEach(item => {
            cartContainer.insertAdjacentHTML('beforeend', `
                <div class="cart-item">
                    <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.product.name}</div>
                        <div class="cart-item-price">${formatPrice(item.product.price)}</div>
                        <span class="cart-item-qty">Qty: ${item.quantity}</span>
                    </div>
                    <button class="remove-item-btn" onclick="removeFromCart(${item.product.id})" title="Remove">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `);
        });
    }
    
    badge.innerText = totalItems;
    document.getElementById('cart-total-price').innerText = formatPrice(getCartTotal());
}

// --- Auth & Payment API Simulation ---
function proceedToCheckout() {
    if (cartArray.length === 0) return showToast("<i class='fa-solid fa-circle-exclamation'></i> Your cart is empty!");
    toggleCart(); 
    
    if (!isSignedIn) {
        pendingCheckout = true;
        document.getElementById('auth-modal').classList.remove('hidden');
    } else {
        openPaymentGateway();
    }
}

function openAuth() {
    if(isSignedIn) showToast("<i class='fa-solid fa-circle-info'></i> You are already signed in.");
    else { pendingCheckout = false; document.getElementById('auth-modal').classList.remove('hidden'); }
}

function handleLogin(e) {
    e.preventDefault();
    const btn = document.getElementById('auth-submit-btn');
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Authenticating...';
    btn.classList.add('btn-loading');

    setTimeout(() => {
        isSignedIn = true;
        document.getElementById('account-btn').innerHTML = '<i class="fa-solid fa-user-check"></i> <span class="action-text">My Account</span>'; 
        closeModal('auth-modal');
        btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Sign In';
        btn.classList.remove('btn-loading');
        showToast("<i class='fa-solid fa-circle-check'></i> Successfully signed in!");
        
        if (pendingCheckout) setTimeout(openPaymentGateway, 400); 
    }, 1200);
}

function openPaymentGateway() {
    document.getElementById('checkout-total').innerText = formatPrice(getCartTotal());
    document.getElementById('payment-modal').classList.remove('hidden');
}

function handlePayment(e) {
    e.preventDefault();
    const btn = document.getElementById('pay-btn');
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...';
    btn.classList.add('btn-loading');

    setTimeout(() => {
        closeModal('payment-modal');
        btn.innerHTML = '<i class="fa-solid fa-lock"></i> Pay Securely';
        btn.classList.remove('btn-loading');
        
        cartArray = [];
        updateCartUI();
        document.getElementById('payment-form').reset();
        showToast("<i class='fa-solid fa-party-horn'></i> Payment Successful! Receipt emailed.");
    }, 2000);
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.innerHTML = message;
    toast.classList.remove('hidden');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

// Initialize
window.onload = () => applyFilters();