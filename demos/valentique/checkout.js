/* =====================================================================
   VALENTIQUE: checkout page.
   Uses the shared cart, peso(), esc() and sendToEndpoint() from script.js.
   ===================================================================== */

const VOUCHERS = STORE.vouchers || {};
const PAYMENT_LABELS = { cod: 'Cash on Delivery', gcash: 'GCash', card: 'Credit/Debit Card' };
let appliedVoucher = null;

const checkoutEmpty = document.getElementById('checkoutEmpty');
const checkoutContainer = document.querySelector('.checkout-container');
const placeOrderBtn = document.getElementById('placeOrderBtn');
const orderStatus = document.getElementById('orderStatus');

/* ---------- Summary ---------- */

function discountFor(subtotal) {
    if (!appliedVoucher) return 0;
    const v = VOUCHERS[appliedVoucher];
    if (!v || subtotal < v.minPurchase) return 0;
    const amount = v.type === 'percentage' ? subtotal * v.value / 100 : v.value;
    return Math.min(amount, subtotal); // never below ₱0
}

function displaySummary() {
    if (cart.length === 0) {
        checkoutContainer.hidden = true;
        checkoutEmpty.hidden = false;
        return;
    }
    checkoutContainer.hidden = false;
    checkoutEmpty.hidden = true;

    document.getElementById('summaryItems').innerHTML = cart.map(item => `
        <div class="summary-item">
            <div class="summary-item-image">
                <img src="${esc(item.image)}" alt="" onerror="this.remove()">
            </div>
            <div class="summary-item-details">
                <div class="summary-item-name">${esc(item.name)}</div>
                <div class="summary-item-qty">Quantity: ${item.quantity}</div>
            </div>
            <div class="summary-item-price">${peso(item.price * item.quantity)}</div>
        </div>`).join('');
    updateTotals();
}

function updateTotals() {
    const subtotal = cartSubtotal();
    const discount = discountFor(subtotal);
    document.getElementById('summarySubtotal').textContent = peso(subtotal);
    document.getElementById('summaryTotal').textContent = peso(subtotal - discount);
    document.getElementById('discountRow').style.display = discount > 0 ? 'flex' : 'none';
    document.getElementById('discountAmount').textContent = `−${peso(discount)}`;
    return { subtotal, discount, total: subtotal - discount };
}

/* ---------- Voucher ---------- */

const voucherInput = document.getElementById('voucherCode');
const voucherMessage = document.getElementById('voucherMessage');
const applyVoucherBtn = document.getElementById('applyVoucher');

function voucherNote(text, type) {
    voucherMessage.className = `voucher-message ${type}`;
    voucherMessage.textContent = text;
}

applyVoucherBtn.addEventListener('click', () => {
    // "Remove" mode
    if (appliedVoucher) {
        appliedVoucher = null;
        voucherInput.disabled = false;
        voucherInput.value = '';
        applyVoucherBtn.textContent = 'Apply';
        voucherNote('', '');
        updateTotals();
        voucherInput.focus();
        return;
    }

    const code = voucherInput.value.trim().toUpperCase();
    const voucher = VOUCHERS[code];
    if (!code) return voucherNote('Please enter a voucher code.', 'error');
    if (!voucher) return voucherNote(`"${code}" isn't a valid voucher code.`, 'error');
    if (cartSubtotal() < voucher.minPurchase) {
        return voucherNote(`${code} needs a minimum order of ${peso(voucher.minPurchase)}.`, 'error');
    }

    appliedVoucher = code;
    voucherInput.value = code;
    voucherInput.disabled = true;
    applyVoucherBtn.textContent = 'Remove';
    voucherNote(`✓ ${voucher.description} applied.`, 'success');
    updateTotals();
});

voucherInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); applyVoucherBtn.click(); }
});

/* ---------- Validation ---------- */

const fields = ['email', 'phone', 'fullName', 'address', 'city', 'postalCode']
    .map(id => document.getElementById(id));

function checkoutFieldMessage(input) {
    const v = input.value.trim();
    if (!v) {
        const label = document.querySelector(`label[for="${input.id}"]`).textContent.replace('*', '').trim();
        return `Please enter your ${label.toLowerCase()}.`;
    }
    if (input.id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address, like name@example.com.';
    if (input.id === 'phone' && v.replace(/\D/g, '').length < 10) return 'Please enter a phone number with at least 10 digits, like 0912 345 6789.';
    if (input.id === 'postalCode' && !/^\d{4}$/.test(v)) return 'Philippine postal codes have 4 digits, like 3013.';
    return '';
}

fields.forEach(input => {
    input.addEventListener('blur', () => { if (input.value) setFieldError(input, checkoutFieldMessage(input)); });
    input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') setFieldError(input, checkoutFieldMessage(input));
    });
});

/* ---------- Order number ---------- */

function generateOrderNumber() {
    const d = new Date();
    const date = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `VAL-${date}-${random}`;
}

/* ---------- Success pop-up ---------- */

function showSuccessPopup(order, demo) {
    const overlay = document.createElement('div');
    overlay.className = 'success-popup-overlay';

    const items = order.items.map(item => `
        <div class="popup-order-item">
            <span>${esc(item.name)} × ${item.quantity}</span>
            <span>${peso(item.price * item.quantity)}</span>
        </div>`).join('');

    overlay.innerHTML = `
        <div class="success-popup" role="dialog" aria-modal="true" aria-labelledby="successTitle">
            <div class="success-icon">${icon('check')}</div>
            <h1 id="successTitle" tabindex="-1">Order placed!</h1>
            <p class="success-subtitle">Thank you for shopping with ${esc(STORE.name || 'us')}, ${esc(order.customerName.split(' ')[0])}.</p>
            ${demo ? `<p class="demo-note">This is a demo, so your order was not sent anywhere and nothing will be delivered.</p>` : ''}

            <div class="order-details-box">
                <div class="order-number">
                    <strong>Order number:</strong>
                    <span class="order-num">${esc(order.orderNumber)}</span>
                </div>
                <div class="order-items">
                    <h3>Items ordered</h3>
                    ${items}
                </div>
                <div class="order-summary">
                    <div class="summary-line"><span>Subtotal</span><span>${peso(order.subtotal)}</span></div>
                    <div class="summary-line"><span>Shipping</span><span class="free-text">FREE</span></div>
                    ${order.discountAmount > 0 ? `
                    <div class="summary-line discount-line">
                        <span>Discount (${esc(order.voucherCode)})</span><span>−${peso(order.discountAmount)}</span>
                    </div>` : ''}
                    <div class="summary-line total-line"><span><strong>Total</strong></span><span><strong>${peso(order.total)}</strong></span></div>
                </div>
                <div class="payment-method"><strong>Payment:</strong> ${esc(PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod)}</div>
                <div class="order-note">
                    ${demo ? '' : `<p>${icon('mail')} A copy of your order goes to ${esc(order.customerEmail)}.</p>`}
                    <p>${icon('package')} We'll contact you at ${esc(order.customerPhone)} to arrange delivery.</p>
                </div>
            </div>

            <div class="popup-actions">
                <a class="btn-primary" href="receipt.html">View receipt</a>
                <a class="btn-secondary" href="shop.html">Continue shopping</a>
            </div>
        </div>`;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => overlay.classList.add('active'));
    setTimeout(() => overlay.querySelector('#successTitle').focus(), 60);
}

/* ---------- Place order ---------- */

placeOrderBtn.addEventListener('click', async () => {
    orderStatus.textContent = '';
    orderStatus.className = 'form-status';

    const invalid = fields.filter(input => {
        const msg = checkoutFieldMessage(input);
        setFieldError(input, msg);
        return !!msg;
    });
    if (invalid.length) {
        orderStatus.textContent = `Please check the ${invalid.length === 1 ? 'highlighted field' : `${invalid.length} highlighted fields`} above.`;
        orderStatus.classList.add('error');
        invalid[0].focus();
        return;
    }
    if (cart.length === 0) return displaySummary();

    const { subtotal, discount, total } = updateTotals();
    const value = id => document.getElementById(id).value.trim();
    const payment = document.querySelector('input[name="payment"]:checked')?.value || 'cod';

    const order = {
        orderNumber: generateOrderNumber(),
        orderDate: new Date().toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' }),
        customerName: value('fullName'),
        customerEmail: value('email'),
        customerPhone: value('phone'),
        address: value('address'),
        city: value('city'),
        postalCode: value('postalCode'),
        country: value('country'),
        paymentMethod: payment,
        voucherCode: appliedVoucher || 'None',
        discountAmount: discount,
        subtotal,
        total,
        items: cart.map(({ id, name, price, quantity }) => ({ id, name, price, quantity }))
    };

    const demo = !STORE.orderEndpoint;
    document.getElementById('loadingOverlay').classList.add('active');
    placeOrderBtn.disabled = true;

    try {
        if (demo) {
            await new Promise(r => setTimeout(r, 900));
        } else {
            // Field names readable in a Formspree email, plus the full order for the PHP mailer.
            const result = await sendToEndpoint(STORE.orderEndpoint, {
                type: 'order',
                _subject: `New order ${order.orderNumber} (${peso(total)})`,
                _replyto: order.customerEmail,
                email: order.customerEmail,
                name: order.customerName,
                phone: order.customerPhone,
                address: `${order.address}, ${order.city} ${order.postalCode}, ${order.country}`,
                items: order.items.map(i => `${i.quantity} × ${i.name} (${peso(i.price * i.quantity)})`).join('\n'),
                total: peso(total),
                payment: PAYMENT_LABELS[payment],
                voucher: order.voucherCode,
                order
            });
            if (result.orderNumber) order.orderNumber = result.orderNumber;
        }

        try { sessionStorage.setItem('orderDetails', JSON.stringify(order)); } catch (e) { /* storage unavailable */ }
        cart = [];
        saveCart();
        refreshCart(false);
        showSuccessPopup(order, demo);
    } catch (err) {
        orderStatus.textContent = "Sorry, we couldn't send your order. Your cart is still saved. Please try again in a moment" +
            (STORE.phone ? ` or call us at ${STORE.phone}.` : '.');
        orderStatus.classList.add('error');
        orderStatus.focus();
    } finally {
        document.getElementById('loadingOverlay').classList.remove('active');
        placeOrderBtn.disabled = false;
    }
});

displaySummary();
