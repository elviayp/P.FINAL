// Función para scroll suave a secciones
function scrollToSection(id) {
    const element = document.getElementById(id);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// Efecto parallax en scroll
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.hero-bg, .grid-overlay');
    parallaxElements.forEach(el => {
        el.style.transform = `translateY(${scrolled * 0.5}px)`;
    });
});

// Configuración del observer para animaciones
const observerOptions = {
    threshold: 0.5
};

// Observer para la sección de estadísticas
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateNumbers();
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

const statsSection = document.querySelector('.stats-section');
if (statsSection) {
    observer.observe(statsSection);
}

// Función para animar los números de estadísticas
function animateNumbers() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const text = stat.textContent;
        const hasPlus = text.includes('+');
        const hasPercent = text.includes('%');
        const number = parseInt(text.replace(/\D/g, ''));
        let current = 0;
        const increment = number / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= number) {
                current = number;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current) + (hasPlus ? '+' : '') + (hasPercent ? '%' : '');
        }, 30);
    });
}

// Efecto 3D en tarjetas de servicios
const serviceCards = document.querySelectorAll('.service-card');
serviceCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        card.style.transform = `translateY(-15px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
    });
});

// Smooth scroll para todos los enlaces internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// --- Carrito de compras ---
const CART_KEY = 'mototech_cart_v1';

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || {};
    } catch (e) {
        return {};
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatCurrency(value) {
    return '$' + Number(value).toFixed(2);
}

function addToCart(product) {
    const cart = getCart();
    if (cart[product.id]) {
        cart[product.id].qty += 1;
    } else {
        cart[product.id] = { id: product.id, name: product.name, price: product.price, qty: 1, option: product.option || null };
    }
    saveCart(cart);
    renderCart();
}

function removeFromCart(id) {
    const cart = getCart();
    delete cart[id];
    saveCart(cart);
    renderCart();
}

function changeQuantity(id, delta) {
    const cart = getCart();
    if (!cart[id]) return;
    cart[id].qty += delta;
    if (cart[id].qty <= 0) delete cart[id];
    saveCart(cart);
    renderCart();
}

function clearCart() {
    localStorage.removeItem(CART_KEY);
    renderCart();
}

function renderCart() {
    const cart = getCart();
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCountEl = document.getElementById('cart-count');
    cartItemsEl.innerHTML = '';
    let total = 0;
    let count = 0;
    Object.values(cart).forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}${item.option ? ' — ' + item.option : ''}</div>
                <div class="cart-item-price">${formatCurrency(item.price)}</div>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
                <span class="qty">${item.qty}</span>
                <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
                <button class="remove-btn" data-id="${item.id}">Eliminar</button>
            </div>
        `;
        cartItemsEl.appendChild(itemEl);
        total += item.price * item.qty;
        count += item.qty;
    });
    cartTotalEl.textContent = formatCurrency(total);
    cartCountEl.textContent = count;

    // attach handlers
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
    });
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const action = btn.dataset.action;
            changeQuantity(id, action === 'inc' ? 1 : -1);
        });
    });
}

// Initialize: bind product add buttons
function initCartUI() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const optionSelect = card.querySelector('.product-options');
            const selected = optionSelect ? optionSelect.options[optionSelect.selectedIndex] : null;
            const adjustment = selected ? parseFloat(selected.value) : 0;
            const optionLabel = selected ? (selected.dataset.label || selected.text) : null;
            const basePrice = parseFloat(card.dataset.price);
            const finalPrice = basePrice + (isNaN(adjustment) ? 0 : adjustment);

            const product = {
                id: card.dataset.id,
                name: card.dataset.name,
                price: finalPrice,
                option: optionLabel
            };
            addToCart(product);
            // show a short feedback
            btn.textContent = '¡Agregado!';
            setTimeout(() => btn.textContent = 'Agregar al carrito', 800);
        });
    });

    const cartButton = document.getElementById('cartButton');
    const cartPanel = document.getElementById('cartPanel');
    const closeCart = document.getElementById('closeCart');
    const clearCartBtn = document.getElementById('clearCart');
    const checkoutBtn = document.getElementById('checkout');

    cartButton.addEventListener('click', () => {
        const open = cartPanel.getAttribute('aria-hidden') === 'false';
        cartPanel.setAttribute('aria-hidden', open);
        cartPanel.classList.toggle('open');
    });
    closeCart.addEventListener('click', () => {
        cartPanel.setAttribute('aria-hidden', 'true');
        cartPanel.classList.remove('open');
    });
    clearCartBtn.addEventListener('click', clearCart);
    checkoutBtn.addEventListener('click', () => alert('Pasarela de pago no implementada.'));

    renderCart();
}

// Run init after DOM ready
document.addEventListener('DOMContentLoaded', initCartUI);

// --- Registro / Contacto modal ---
function initRegisterUI() {
    const openBtns = [document.getElementById('contactNow'), document.getElementById('contactNowAlt')];
    const modal = document.getElementById('registerModal');
    const backdrop = document.getElementById('modalBackdrop');
    const closeBtn = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelRegister');
    const form = document.getElementById('registerForm');
    const msg = document.getElementById('registerMsg');

    function openModal() {
        modal.setAttribute('aria-hidden', 'false');
        modal.classList.add('open');
        document.getElementById('regName').focus();
    }
    function closeModal() {
        modal.setAttribute('aria-hidden', 'true');
        modal.classList.remove('open');
        msg.textContent = '';
        form.reset();
    }

    openBtns.forEach(b => { if (b) b.addEventListener('click', (e) => { e.preventDefault(); openModal(); }); });
    if (backdrop) backdrop.addEventListener('click', closeModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Simple registration: save user in localStorage
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim().toLowerCase();
        const phone = document.getElementById('regPhone').value.trim();
        const password = document.getElementById('regPassword').value;

        if (!name || !email || !password || password.length < 6) {
            msg.textContent = 'Por favor completa los campos requeridos y usa una contraseña de al menos 6 caracteres.';
            return;
        }

        // load users
        const USERS_KEY = 'mototech_users_v1';
        let users = {};
        try { users = JSON.parse(localStorage.getItem(USERS_KEY)) || {}; } catch (e) { users = {}; }

        if (users[email]) {
            msg.textContent = 'Ya existe una cuenta con ese correo.';
            return;
        }

        // store user (note: password stored in plain text for demo — do not do this in production)
        users[email] = { name, email, phone, password };
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        msg.textContent = 'Registro exitoso. Gracias — te contactaremos pronto.';
        setTimeout(() => closeModal(), 1400);
    });

}

document.addEventListener('DOMContentLoaded', initRegisterUI);