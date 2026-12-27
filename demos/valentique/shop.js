/* =====================================================================
   VALENTIQUE: shop page (product details pop-up, filters, add to cart).
   The cart itself lives in script.js, which loads first.
   ===================================================================== */

const productPopup = document.getElementById('productPopup');
const popupContent = productPopup.querySelector('.popup-content');
const qtyInput = document.getElementById('qtyInput');
const productCards = [...document.querySelectorAll('.product-card')];
let currentPopupProduct = null;
let popupReturnFocus = null;

const CATEGORY_LABELS = {
    handbag: 'Handbag',
    totebag: 'Tote Bag',
    crossbag: 'Crossbody Bag',
    shoulderbag: 'Shoulder Bag'
};

function readProduct(card) {
    const d = card.dataset;
    return {
        id: d.id,
        name: d.name.trim(),
        price: parseFloat(d.price),
        oldPrice: d.oldPrice ? parseFloat(d.oldPrice) : null,
        image: d.image,
        category: d.category,
        badge: d.badge || '',
        description: d.description || '',
        features: d.features ? d.features.split('|') : [],
        specs: d.specs ? d.specs.split('|') : []
    };
}

/* ---------- Product pop-up ---------- */

function openProductPopup(card) {
    const p = readProduct(card);
    currentPopupProduct = p;
    popupReturnFocus = card;

    document.getElementById('popupTitle').textContent = p.name;
    document.getElementById('popupCategory').textContent = CATEGORY_LABELS[p.category] || p.category;
    document.getElementById('popupDescription').textContent = p.description;
    document.getElementById('popupPrice').innerHTML = peso(p.price) +
        (p.oldPrice ? ` <span class="old-price"><span class="visually-hidden">was </span>${peso(p.oldPrice)}</span>` : '');

    const badge = document.getElementById('popupBadge');
    badge.textContent = p.badge;
    badge.className = 'popup-badge' + (p.badge ? ` ${p.badge.toLowerCase()}` : '');
    badge.hidden = !p.badge;

    document.getElementById('popupImage').innerHTML =
        `<img src="${esc(p.image)}" alt="${esc(p.name)}">`;

    document.getElementById('popupFeatures').innerHTML =
        p.features.map(f => `<li>${esc(f)}</li>`).join('');
    document.querySelector('.popup-features').hidden = !p.features.length;

    document.getElementById('popupSpecs').innerHTML = p.specs.map(spec => {
        const [label, ...rest] = spec.split(':');
        return `<div class="spec-item">
                    <span class="spec-label">${esc(label.trim())}:</span>
                    <span class="spec-value">${esc(rest.join(':').trim())}</span>
                </div>`;
    }).join('');
    document.querySelector('.popup-specs').hidden = !p.specs.length;

    qtyInput.value = 1;
    productPopup.classList.add('active');
    productPopup.removeAttribute('inert');
    productPopup.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    popupContent.scrollTop = 0;
    setTimeout(() => document.getElementById('popupClose').focus(), 50);
}

function closeProductPopup() {
    if (!productPopup.classList.contains('active')) return;
    productPopup.classList.remove('active');
    productPopup.setAttribute('inert', '');
    productPopup.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentPopupProduct = null;
    popupReturnFocus?.focus();
}

productPopup.setAttribute('inert', '');
productPopup.setAttribute('aria-hidden', 'true');
document.getElementById('popupClose').addEventListener('click', closeProductPopup);
document.getElementById('popupOverlay').addEventListener('click', closeProductPopup);

document.addEventListener('keydown', e => {
    if (!productPopup.classList.contains('active')) return;
    if (e.key === 'Escape') closeProductPopup();
    if (e.key === 'Tab') trapFocus(popupContent, e);
});

/* Quantity: 1 to 10 */
function clampQty() {
    const n = parseInt(qtyInput.value, 10);
    qtyInput.value = Math.min(10, Math.max(1, isNaN(n) ? 1 : n));
    return Number(qtyInput.value);
}
document.getElementById('qtyMinus').addEventListener('click', () => { qtyInput.value = clampQty() - 1; clampQty(); });
document.getElementById('qtyPlus').addEventListener('click', () => { qtyInput.value = clampQty() + 1; clampQty(); });
qtyInput.addEventListener('change', clampQty);

document.getElementById('popupAddToCart').addEventListener('click', () => {
    if (!currentPopupProduct) return;
    const qty = clampQty();
    addToCart(currentPopupProduct, qty);
    showNotification(`Added ${qty} × ${currentPopupProduct.name} to your cart`);
    closeProductPopup();
    setTimeout(openCart, 300);
});

document.querySelector('.popup-buy-now').addEventListener('click', () => {
    if (!currentPopupProduct) return;
    addToCart(currentPopupProduct, clampQty());
    window.location.href = 'checkout.html';
});

/* ---------- Product cards ---------- */

productCards.forEach(card => {
    const name = card.dataset.name.trim();
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${name}, ${peso(card.dataset.price)}. View details`);

    card.addEventListener('click', e => {
        if (!e.target.closest('.add-to-cart')) openProductPopup(card);
    });
    card.addEventListener('keydown', e => {
        if (e.target !== card) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProductPopup(card);
        }
    });

    // Images below the fold load only when needed
    const img = card.querySelector('.product-image img');
    if (img) {
        img.loading = 'lazy';
        img.decoding = 'async';
    }
});

document.querySelectorAll('.add-to-cart').forEach(button => {
    const card = button.closest('.product-card');
    button.setAttribute('aria-label', `Add ${card.dataset.name.trim()} to cart`);

    button.addEventListener('click', e => {
        e.stopPropagation();
        const product = readProduct(card);
        addToCart(product, 1);
        showNotification(`${product.name} added to your cart`);

        const original = button.innerHTML;
        button.innerHTML = icon('check') + ' Added';
        button.classList.add('added');
        setTimeout(() => {
            button.innerHTML = original;
            button.classList.remove('added');
        }, 1500);
    });
});

/* ---------- Category filter ---------- */

const filterButtons = document.querySelectorAll('.filter-btn');
const resultCount = document.getElementById('resultCount');

function applyFilter(filter) {
    let shown = 0;
    filterButtons.forEach(btn => {
        const active = btn.dataset.filter === filter;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    productCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hide', !match);
        if (match) shown++;
    });
    if (resultCount) resultCount.textContent = `Showing ${shown} bag${shown === 1 ? '' : 's'}`;
}

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        applyFilter(button.dataset.filter);
        const hash = button.dataset.filter === 'all' ? '' : '#' + button.dataset.filter;
        try { history.replaceState(null, '', location.pathname + hash); } catch (e) { /* sandboxed frame */ }
    });
});

/* Category comes from the link: shop.html#totebag (older links used ?category=totebag). */
function categoryFromUrl() {
    let wanted = decodeURIComponent(location.hash.slice(1));
    if (!wanted) { try { wanted = new URLSearchParams(location.search).get('category') || ''; } catch (e) { wanted = ''; } }
    return [...filterButtons].some(b => b.dataset.filter === wanted) ? wanted : 'all';
}
applyFilter(categoryFromUrl());
window.addEventListener('hashchange', () => applyFilter(categoryFromUrl()));
