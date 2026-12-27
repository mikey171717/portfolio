/* =====================================================================
   VALENTIQUE: shared code for every page
   (cart, navigation, store details, contact form, reveal animations).
   Load order on each page: config.js, script.js, then the page script.
   ===================================================================== */

const STORE = window.STORE || {};
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Helpers ---------- */

// Escape text before putting it into HTML (product names, form input).
function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// ₱1,599.00
function peso(amount) {
    return '₱' + Number(amount || 0).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Send JSON to Formspree or the PHP mailer. Resolves true when accepted.
async function sendToEndpoint(url, payload) {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
    });
    let data = {};
    try { data = await response.json(); } catch (e) { /* not JSON */ }
    if (!response.ok || data.success === false || data.ok === false) {
        throw new Error(data.message || data.error || `Request failed (${response.status})`);
    }
    return data;
}

/* ---------- Cart ---------- */

let cart = [];

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem('cart') || '[]');
        cart = Array.isArray(saved) ? saved.filter(i => i && i.id && Number(i.price) >= 0) : [];
    } catch (e) {
        cart = [];
    }
    refreshCart(false);
}

function saveCart() {
    try { localStorage.setItem('cart', JSON.stringify(cart)); } catch (e) { /* storage unavailable: cart lasts for this page only */ }
}

function cartSubtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function refreshCart(bump = true) {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countEl = document.getElementById('cartCount');
    if (countEl) {
        countEl.textContent = count;
        countEl.hidden = count === 0; // the badge only appears once something is in the cart
        if (bump && count > 0 && !prefersReducedMotion) {
            countEl.classList.remove('bump');
            void countEl.offsetWidth; // restart the animation
            countEl.classList.add('bump');
        }
    }
    const cartButton = document.getElementById('cartButton');
    if (cartButton) {
        cartButton.setAttribute('aria-label', `Open cart, ${count} item${count === 1 ? '' : 's'}`);
    }
    const totalEl = document.getElementById('totalPrice');
    if (totalEl) totalEl.textContent = peso(cartSubtotal());
    renderCart();
}

function renderCart() {
    const list = document.getElementById('cartItems');
    if (!list) return;

    if (cart.length === 0) {
        list.innerHTML = `
            <div class="cart-empty">
                <div class="cart-empty-icon">${icon('shopping-bag')}</div>
                <p>Your cart is empty</p>
                <a href="shop.html" class="cart-empty-link">Browse the collection</a>
            </div>`;
        return;
    }

    list.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${esc(item.id)}">
            <div class="cart-item-image">
                <img src="${esc(item.image)}" alt="" onerror="this.remove()">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${esc(item.name)}</div>
                <div class="cart-item-price">${peso(item.price)}</div>
                <div class="cart-item-quantity">
                    <button type="button" class="quantity-btn" data-action="decrease" data-id="${esc(item.id)}"
                        aria-label="Decrease quantity of ${esc(item.name)}" ${item.quantity <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
                    <span class="quantity-number" aria-label="Quantity">${item.quantity}</span>
                    <button type="button" class="quantity-btn" data-action="increase" data-id="${esc(item.id)}"
                        aria-label="Increase quantity of ${esc(item.name)}" ${item.quantity >= 10 ? 'disabled' : ''}>${icon('plus')}</button>
                </div>
                <button type="button" class="remove-item" data-action="remove" data-id="${esc(item.id)}"
                    aria-label="Remove ${esc(item.name)} from cart">${icon('trash-2')}<span>Remove</span></button>
            </div>
        </div>`).join('');
}

// One listener handles every +, − and Remove button in the cart.
document.getElementById('cartItems')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const item = cart.find(i => String(i.id) === btn.dataset.id);
    if (!item) return;

    if (btn.dataset.action === 'increase' && item.quantity < 10) item.quantity++;
    if (btn.dataset.action === 'decrease' && item.quantity > 1) item.quantity--;
    if (btn.dataset.action === 'remove') {
        cart = cart.filter(i => i !== item);
        showNotification(`${item.name} removed from cart`);
    }
    saveCart();
    refreshCart(btn.dataset.action === 'increase');

    // keep keyboard focus inside the cart after it re-renders
    const same = document.querySelector(`#cartItems button[data-action="${btn.dataset.action}"][data-id="${CSS.escape(btn.dataset.id)}"]`);
    (same && !same.disabled ? same : document.getElementById('closeCart'))?.focus();
});

// Used by the shop page.
function addToCart(product, quantity = 1) {
    const existing = cart.find(i => String(i.id) === String(product.id));
    if (existing) {
        existing.quantity = Math.min(10, existing.quantity + quantity);
    } else {
        cart.push({
            id: String(product.id),
            name: product.name.trim(),
            price: Number(product.price),
            image: product.image,
            quantity: Math.min(10, quantity)
        });
    }
    saveCart();
    refreshCart();
}

/* ---------- Toast notification (announced to screen readers) ---------- */

let toastTimer;
function showNotification(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* ---------- Cart sidebar ---------- */

const cartButton = document.getElementById('cartButton');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const cartOverlay = document.getElementById('cartOverlay');
let cartReturnFocus = null;

function openCart() {
    if (!cartSidebar) return;
    cartReturnFocus = document.activeElement;
    cartSidebar.classList.add('active');
    cartOverlay?.classList.add('active');
    cartSidebar.removeAttribute('inert');
    cartSidebar.setAttribute('aria-hidden', 'false');
    cartButton?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeCart?.focus(), 50);
}

function closeCartSidebar() {
    if (!cartSidebar || !cartSidebar.classList.contains('active')) return;
    cartSidebar.classList.remove('active');
    cartOverlay?.classList.remove('active');
    cartSidebar.setAttribute('inert', '');
    cartSidebar.setAttribute('aria-hidden', 'true');
    cartButton?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    (cartReturnFocus || cartButton)?.focus();
}

if (cartSidebar) {
    cartSidebar.setAttribute('inert', '');
    cartSidebar.setAttribute('aria-hidden', 'true');
}
cartButton?.addEventListener('click', openCart);
closeCart?.addEventListener('click', closeCartSidebar);
cartOverlay?.addEventListener('click', closeCartSidebar);

// Keep Tab inside an open panel (cart or product popup).
function trapFocus(container, e) {
    const focusable = [...container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    )].filter(el => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

document.addEventListener('keydown', e => {
    if (!cartSidebar?.classList.contains('active')) return;
    if (e.key === 'Escape') closeCartSidebar();
    if (e.key === 'Tab') trapFocus(cartSidebar, e);
});

document.getElementById('checkoutButton')?.addEventListener('click', () => {
    if (cart.length === 0) {
        showNotification('Your cart is empty. Add a bag first.');
        return;
    }
    window.location.href = 'checkout.html';
});

/* ---------- Mobile menu ---------- */

const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

function setMenu(open) {
    navMenu.classList.toggle('active', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    hamburger.innerHTML = icon(open ? 'x' : 'menu');
}

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => setMenu(!navMenu.classList.contains('active')));
    navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            setMenu(false);
            hamburger.focus();
        }
    });
}

/* ---------- Navbar shadow on scroll ---------- */

const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

/* ---------- Store details from config.js ---------- */

function fillStoreDetails() {
    const setOrHide = (selector, value, build) => {
        document.querySelectorAll(selector).forEach(el => {
            if (!value) {
                (el.closest('[data-store-block]') || el).hidden = true;
            } else {
                build(el, value);
            }
        });
    };

    setOrHide('[data-store="email"]', STORE.email, (el, v) => {
        el.textContent = v;
        if (el.tagName === 'A') el.href = `mailto:${v}`;
    });
    setOrHide('[data-store="phone"]', STORE.phone, (el, v) => {
        el.textContent = v;
        if (el.tagName === 'A') el.href = `tel:${v.replace(/[^\d+]/g, '')}`;
    });
    setOrHide('[data-store="location"]', STORE.location, (el, v) => { el.textContent = v; });
    setOrHide('[data-store="hours"]', STORE.hours, (el, v) => { el.textContent = v; });

    // Social links: only the ones with a URL are shown.
    const labels = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', pinterest: 'Pinterest' };
    const social = STORE.social || {};
    document.querySelectorAll('[data-social-links]').forEach(box => {
        const links = Object.entries(labels).filter(([key]) => social[key]);
        if (!links.length) {
            (box.closest('.footer-section') || box).hidden = true;
            return;
        }
        box.innerHTML = links.map(([key, label]) =>
            `<a href="${esc(social[key])}" class="social-link" target="_blank" rel="noopener">${label}</a>`
        ).join('');
    });

    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}

/* ---------- Contact form ---------- */

const contactForm = document.getElementById('contactForm');

function setFieldError(input, message) {
    const group = input.closest('.form-group');
    let error = group.querySelector('.field-error');
    if (!error) {
        error = document.createElement('p');
        error.className = 'field-error';
        error.id = `${input.id}-error`;
        group.appendChild(error);
    }
    error.textContent = message || '';
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (message) input.setAttribute('aria-describedby', error.id);
    else input.removeAttribute('aria-describedby');
}

function validateField(input) {
    const value = input.value.trim();
    let message = '';
    if (input.required && !value) {
        const label = input.closest('.form-group').querySelector('label').textContent.replace('*', '').trim();
        message = `Please enter your ${label.toLowerCase()}.`;
    } else if (input.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = 'Please enter a valid email address, like name@example.com.';
    }
    setFieldError(input, message);
    return !message;
}

if (contactForm) {
    contactForm.noValidate = true;
    const status = document.getElementById('contactStatus');
    const submit = contactForm.querySelector('[type="submit"]');

    contactForm.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('blur', () => { if (input.value) validateField(input); });
        input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') validateField(input); });
    });

    contactForm.addEventListener('submit', async e => {
        e.preventDefault();
        const fields = [...contactForm.querySelectorAll('input, textarea')];
        const invalid = fields.filter(f => !validateField(f));
        if (invalid.length) {
            invalid[0].focus();
            return;
        }

        const data = Object.fromEntries(new FormData(contactForm));
        const endpoint = STORE.contactEndpoint || STORE.orderEndpoint;
        submit.disabled = true;
        submit.textContent = 'Sending…';
        status.className = 'form-status';

        try {
            if (endpoint) {
                await sendToEndpoint(endpoint, {
                    type: 'contact',
                    _subject: `Website message: ${data.subject}`,
                    ...data
                });
                status.textContent = `Thank you, ${data.firstName}! Your message was sent. We'll reply by email soon.`;
            } else {
                status.textContent = `Thank you, ${data.firstName}! This is a demo, so your message was not sent anywhere.`;
            }
            status.classList.add('success');
            contactForm.reset();
        } catch (err) {
            status.textContent = "Sorry, your message couldn't be sent. Please try again in a moment" +
                (STORE.email ? `, or email us at ${STORE.email}.` : '.');
            status.classList.add('error');
        } finally {
            submit.disabled = false;
            submit.textContent = 'Send Message';
            status.focus();
        }
    });
}

/* ---------- Reveal on scroll ---------- */

function setupReveal() {
    const targets = document.querySelectorAll('.category-card, .feature-card, .drive-card, .info-card');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el, i) => {
        // anything already on screen shows right away
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        el.classList.add('reveal');
        el.style.transitionDelay = `${(i % 4) * 80}ms`;
        revealObserver.observe(el);
    });
}

/* ---------- Start ---------- */

loadCart();
fillStoreDetails();
setupReveal();

// The cart can change in another tab (or on the checkout page).
window.addEventListener('storage', e => { if (e.key === 'cart') loadCart(); });
// Coming back with the Back button restores an old page: reload the cart.
window.addEventListener('pageshow', e => { if (e.persisted) loadCart(); });
