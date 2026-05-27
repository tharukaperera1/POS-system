const PRODUCTS = [
    { id: 1, name: "Coca Cola", price: 2.50, category: "Beverages", emoji: "🥤" },
    { id: 2, name: "Pepsi", price: 2.40, category: "Beverages", emoji: "🥤" },
    { id: 3, name: "Orange Juice", price: 3.20, category: "Beverages", emoji: "🍊" },
    { id: 4, name: "Latte Coffee", price: 4.50, category: "Beverages", emoji: "☕" },
    { id: 5, name: "Potato Chips", price: 1.80, category: "Snacks", emoji: "🍟" },
    { id: 6, name: "Nachos", price: 2.90, category: "Snacks", emoji: "🌮" },
    { id: 7, name: "Chocolate Bar", price: 1.50, category: "Snacks", emoji: "🍫" },
    { id: 8, name: "Croissant", price: 2.70, category: "Bakery", emoji: "🥐" },
    { id: 9, name: "Baguette", price: 3.40, category: "Bakery", emoji: "🥖" },
    { id: 10, name: "Muffin", price: 2.20, category: "Bakery", emoji: "🧁" },
    { id: 11, name: "Milk 1L", price: 1.20, category: "Dairy", emoji: "🥛" },
    { id: 12, name: "Greek Yogurt", price: 2.30, category: "Dairy", emoji: "🍦" }
];

let cart = [];
let activeCategory = "all";
let searchQuery = "";

function updateDateTime() {
    const now = new Date();
    const formatted = now.toLocaleString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateTimeElem = document.getElementById('liveDateTime');
    if (dateTimeElem) dateTimeElem.innerText = formatted;
}

function saveCartToLocal() {
    localStorage.setItem('quickpos_cart', JSON.stringify(cart));
}

function loadCartFromLocal() {
    const stored = localStorage.getItem('quickpos_cart');
    if (stored) {
        try {
            cart = JSON.parse(stored);
            if (!Array.isArray(cart)) cart = [];
        } catch(e) { cart = []; }
    } else {
        cart = [];
    }
    renderCart();
    renderProducts();
}

function addToCart(product) {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            productId: product.id,
            quantity: 1,
            product: { ...product }
        });
    }
    saveCartToLocal();
    renderCart();
    renderProducts();
}

function updateQuantity(productId, delta) {
    const index = cart.findIndex(item => item.productId === productId);
    if (index !== -1) {
        const newQty = cart[index].quantity + delta;
        if (newQty <= 0) {
            cart.splice(index, 1);
        } else {
            cart[index].quantity = newQty;
        }
        saveCartToLocal();
        renderCart();
    }
}

function removeItem(productId) {
    cart = cart.filter(item => item.productId !== productId);
    saveCartToLocal();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCartToLocal();
    renderCart();
}

function getTotals() {
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.product.price * item.quantity;
    });
    const tax = subtotal * 0.10;
    const total = subtotal + tax;
    return { subtotal, tax, total };
}

function renderCart() {
    const cartContainer = document.getElementById('cartItemsList');
    const subtotalSpan = document.getElementById('subtotal');
    const taxSpan = document.getElementById('taxAmount');
    const grandSpan = document.getElementById('grandTotal');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `<div class="empty-cart-msg">🛍️ Cart is empty. Tap products to add.</div>`;
        subtotalSpan.innerText = "$0.00";
        taxSpan.innerText = "$0.00";
        grandSpan.innerText = "$0.00";
        return;
    }
    
    let html = '';
    cart.forEach(item => {
        const prod = item.product;
        html += `
            <div class="cart-item">
                <div class="item-info">
                    <h4>${prod.emoji} ${prod.name}</h4>
                    <div class="item-price">$${prod.price.toFixed(2)} each</div>
                </div>
                <div class="item-actions">
                    <button class="qty-btn" data-id="${item.productId}" data-delta="-1">-</button>
                    <span class="item-qty">${item.quantity}</span>
                    <button class="qty-btn" data-id="${item.productId}" data-delta="1">+</button>
                    <button class="remove-item" data-id="${item.productId}">🗑️</button>
                </div>
            </div>
        `;
    });
    cartContainer.innerHTML = html;
    
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            const delta = parseInt(btn.dataset.delta);
            updateQuantity(id, delta);
        });
    });
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            removeItem(id);
        });
    });
    
    const { subtotal, tax, total } = getTotals();
    subtotalSpan.innerText = `$${subtotal.toFixed(2)}`;
    taxSpan.innerText = `$${tax.toFixed(2)}`;
    grandSpan.innerText = `$${total.toFixed(2)}`;
}

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    let filtered = PRODUCTS.filter(product => {
        const matchesCategory = activeCategory === "all" || product.category === activeCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });
    
    if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding: 40px;">🤷 No matching products</div>`;
        return;
    }
    
    let productsHtml = '';
    filtered.forEach(prod => {
        productsHtml += `
            <div class="product-card" data-product-id="${prod.id}">
                <div class="product-emoji">${prod.emoji}</div>
                <div class="product-name">${prod.name}</div>
                <div class="product-price">$${prod.price.toFixed(2)}</div>
            </div>
        `;
    });
    grid.innerHTML = productsHtml;
    
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const prodId = parseInt(card.dataset.productId);
            const productToAdd = PRODUCTS.find(p => p.id === prodId);
            if (productToAdd) addToCart(productToAdd);
        });
    });
}

function initFilters() {
    const catBtns = document.querySelectorAll('.cat-btn');
    catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            catBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.dataset.cat;
            renderProducts();
        });
    });
    
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderProducts();
    });
}

function showReceipt() {
    if (cart.length === 0) {
        alert("⚠️ Cart is empty! Add items before checkout.");
        return;
    }
    
    const { subtotal, tax, total } = getTotals();
    const now = new Date();
    const dateStr = now.toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' });
    document.getElementById('receiptDateTime').innerText = dateStr;
    
    let receiptHtml = '';
    cart.forEach(item => {
        const lineTotal = item.product.price * item.quantity;
        receiptHtml += `
            <div class="receipt-line">
                <span>${item.product.emoji} ${item.product.name} (x${item.quantity})</span>
                <span>$${lineTotal.toFixed(2)}</span>
            </div>
        `;
    });
    receiptHtml += `<hr><div class="receipt-line"><strong>Subtotal</strong><span>$${subtotal.toFixed(2)}</span></div>`;
    receiptHtml += `<div class="receipt-line"><strong>Tax 10%</strong><span>$${tax.toFixed(2)}</span></div>`;
    receiptHtml += `<div class="receipt-line" style="font-size:1rem; margin-top:8px;"><strong>TOTAL</strong><strong>$${total.toFixed(2)}</strong></div>`;
    
    document.getElementById('receiptItemsList').innerHTML = receiptHtml;
    const modal = document.getElementById('receiptModal');
    modal.style.display = 'flex';
}

function checkout() {
    if (cart.length === 0) {
        alert("No items in cart. Please add products.");
        return;
    }
    showReceipt();
}

function finalizeCheckoutAfterReceipt() {
    clearCart();
    renderCart();
    renderProducts();
}

function setupModal() {
    const modal = document.getElementById('receiptModal');
    const closeBtn = document.getElementById('closeModalBtn');
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        finalizeCheckoutAfterReceipt();
    });
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            finalizeCheckoutAfterReceipt();
        }
    });
}

function bindActionButtons() {
    const clearBtn = document.getElementById('clearCartBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (cart.length > 0 && confirm("Clear entire cart?")) {
                clearCart();
            } else if (cart.length === 0) {
                alert("Cart already empty.");
            }
        });
    }
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            checkout();
        });
    }
}

function init() {
    setInterval(updateDateTime, 1000);
    updateDateTime();
    loadCartFromLocal();
    initFilters();
    bindActionButtons();
    setupModal();
    renderProducts();
}

window.addEventListener('load', () => {
    init();
});