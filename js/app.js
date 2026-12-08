/* ==========================================================================
   PAPA ACID — Client-Side Router, Prototype Merch Store & Cart Simulation
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.PAPA_ACID_DATA;
  const STORAGE_CART_KEY = 'papa_acid_cart_v1';
  const STORAGE_WISHLIST_KEY = 'papa_acid_wishlist_v1';
  const STORAGE_PROMO_KEY = 'papa_acid_promo_v1';
  const STORAGE_SHIPPING_KEY = 'papa_acid_shipping_v1';

  const state = {
    cart: loadJSON(STORAGE_CART_KEY, []),
    wishlist: loadJSON(STORAGE_WISHLIST_KEY, []),
    promoCode: loadJSON(STORAGE_PROMO_KEY, ''),
    shippingId: loadJSON(STORAGE_SHIPPING_KEY, DATA.shippingOptions[0].id),
    storeCategory: 'ALL',
    storeVisibleCount: 6,
    lastOrder: null
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in private mode
    }
  }

  function formatIDR(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getProductById(id) {
    return DATA.products.find((p) => p.id === id);
  }

  function getFirstAvailableSize(product) {
    const found = product.sizes.find((s) => s.inStock);
    return found ? found.label : product.sizes[0].label;
  }

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => {
      const p = getProductById(item.productId);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);

    const shippingObj =
      DATA.shippingOptions.find((s) => s.id === state.shippingId) || DATA.shippingOptions[0];
    const shippingCost = subtotal > 0 ? shippingObj.cost : 0;

    const normalizedPromo = (state.promoCode || '').trim().toUpperCase();
    const hasPromo = normalizedPromo === 'ANAKPAPA' && subtotal > 0;
    const discount = hasPromo ? Math.round(subtotal * 0.1) : 0;
    const total = Math.max(0, subtotal - discount + shippingCost);

    return {
      subtotal,
      shippingObj,
      shippingCost,
      hasPromo,
      discount,
      total
    };
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Cart & Wishlist Mutations
     ------------------------------------------------------------------------ */

  function addToCart(productId, size, qty = 1, openDrawer = true) {
    const product = getProductById(productId);
    if (!product || product.soldOut) {
      showToast('Maaf, item ini sedang Sold Out.');
      return false;
    }

    const chosenSize = size || getFirstAvailableSize(product);
    const sizeObj = product.sizes.find((s) => s.label === chosenSize);
    if (!sizeObj || !sizeObj.inStock) {
      showToast(`Ukuran ${chosenSize} sedang habis. Silakan pilih ukuran lain.`);
      return false;
    }

    const existing = state.cart.find(
      (item) => item.productId === productId && item.size === chosenSize
    );
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ productId, size: chosenSize, qty });
    }

    saveJSON(STORAGE_CART_KEY, state.cart);
    syncBadges();
    renderCartDrawer();
    showToast(`Ditambahkan ke keranjang: ${product.name} (${chosenSize})`);

    if (openDrawer) {
      openCartDrawer();
    }
    return true;
  }

  function updateCartQty(productId, size, delta) {
    const idx = state.cart.findIndex(
      (item) => item.productId === productId && item.size === size
    );
    if (idx === -1) return;

    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }

    saveJSON(STORAGE_CART_KEY, state.cart);
    syncBadges();
    renderCartDrawer();
    if (getCurrentRoute().path === '/cart') {
      renderRoute();
    }
  }

  function removeFromCart(productId, size) {
    state.cart = state.cart.filter(
      (item) => !(item.productId === productId && item.size === size)
    );
    saveJSON(STORAGE_CART_KEY, state.cart);
    syncBadges();
    renderCartDrawer();
    if (getCurrentRoute().path === '/cart') {
      renderRoute();
    }
    showToast('Item dihapus dari keranjang.');
  }

  function clearCart() {
    state.cart = [];
    state.promoCode = '';
    saveJSON(STORAGE_CART_KEY, state.cart);
    saveJSON(STORAGE_PROMO_KEY, state.promoCode);
    syncBadges();
    renderCartDrawer();
  }

  function toggleWishlist(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const exists = state.wishlist.includes(productId);
    if (exists) {
      state.wishlist = state.wishlist.filter((id) => id !== productId);
      showToast(`Dihapus dari Wish List: ${product.name}`);
    } else {
      state.wishlist.push(productId);
      showToast(`Disimpan ke Wish List: ${product.name}`);
    }

    saveJSON(STORAGE_WISHLIST_KEY, state.wishlist);
    syncBadges();

    // Update heart icons on page immediately
    document.querySelectorAll(`[data-wishlist-toggle="${productId}"]`).forEach((btn) => {
      btn.classList.toggle('is-saved', !exists);
      btn.setAttribute('aria-pressed', String(!exists));
    });

    if (getCurrentRoute().path === '/wishlist') {
      renderRoute();
    }
  }

  function syncBadges() {
    const cartCount = getCartCount();
    const wishCount = state.wishlist.length;

    const headerCart = document.getElementById('header-cart-count');
    const drawerCart = document.getElementById('drawer-cart-count');
    const headerWish = document.getElementById('header-wishlist-count');
    const mobileWish = document.getElementById('mobile-wishlist-count');

    if (headerCart) headerCart.textContent = String(cartCount);
    if (drawerCart) drawerCart.textContent = String(cartCount);
    if (mobileWish) mobileWish.textContent = String(wishCount);
    if (headerWish) {
      headerWish.textContent = String(wishCount);
      headerWish.hidden = wishCount === 0;
    }
  }

  /* ------------------------------------------------------------------------
     Drawers & Native Dialog Modals
     ------------------------------------------------------------------------ */

  function openMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    const toggle = document.getElementById('mobile-menu-toggle');
    if (!drawer || !backdrop) return;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  }

  function closeMobileDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('mobile-drawer-backdrop');
    const toggle = document.getElementById('mobile-menu-toggle');
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) backdrop.hidden = true;
    }, 240);
  }

  function openCartDrawer() {
    renderCartDrawer();
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-drawer-backdrop');
    if (!drawer || !backdrop) return;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-drawer-backdrop');
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) backdrop.hidden = true;
    }, 240);
  }

  function openDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
    }
  }

  function closeDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  function renderCartDrawer() {
    const body = document.getElementById('cart-drawer-body');
    const footer = document.getElementById('cart-drawer-footer');
    if (!body || !footer) return;

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="padding: 40px 16px;">
          <h2>Keranjang Kosong</h2>
          <p>Belum ada prototipe merchandise Papa Acid yang ditambahkan.</p>
          <a href="#/store" class="btn-primary" id="drawer-go-store">Buka Store</a>
        </div>
      `;
      footer.innerHTML = '';
      const goBtn = document.getElementById('drawer-go-store');
      if (goBtn) goBtn.addEventListener('click', closeCartDrawer);
      return;
    }

    const totals = getCartTotals();

    body.innerHTML = state.cart
      .map((item) => {
        const p = getProductById(item.productId);
        if (!p) return '';
        return `
          <div class="drawer-cart-item">
            <a href="#/product/${p.id}" class="drawer-cart-thumb" data-close-cart>
              <img src="${p.image}" alt="${escapeHTML(p.name)}" />
            </a>
            <div>
              <a href="#/product/${p.id}" class="drawer-cart-title" data-close-cart>${escapeHTML(p.name)}</a>
              <div class="drawer-cart-meta">Size: <strong>${escapeHTML(item.size)}</strong></div>
              <div class="drawer-cart-bottom">
                <div class="cart-qty-mini">
                  <button type="button" data-cart-dec="${p.id}" data-cart-size="${escapeHTML(item.size)}" aria-label="Kurangi jumlah">&minus;</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cart-inc="${p.id}" data-cart-size="${escapeHTML(item.size)}" aria-label="Tambah jumlah">+</button>
                </div>
                <span class="drawer-cart-price">${formatIDR(p.price * item.qty)}</span>
              </div>
              <button type="button" class="cart-remove-btn" style="margin-top:6px;" data-cart-remove="${p.id}" data-cart-size="${escapeHTML(item.size)}">Hapus</button>
            </div>
          </div>
        `;
      })
      .join('');

    footer.innerHTML = `
      <div class="drawer-subtotal-row">
        <span>Subtotal</span>
        <span>${formatIDR(totals.subtotal)}</span>
      </div>
      <p class="drawer-note">Simulasi keranjang belanja. Ongkir &amp; kode promo <strong>ANAKPAPA</strong> tersedia di halaman Cart.</p>
      <div class="drawer-actions">
        <button type="button" class="btn-primary" id="drawer-checkout-btn">Checkout (Simulasi)</button>
        <a href="#/cart" class="btn-outline" id="drawer-view-cart">Lihat Halaman Cart</a>
      </div>
    `;

    body.querySelectorAll('[data-close-cart]').forEach((el) => {
      el.addEventListener('click', closeCartDrawer);
    });
    const viewCart = document.getElementById('drawer-view-cart');
    if (viewCart) viewCart.addEventListener('click', closeCartDrawer);
    const checkoutBtn = document.getElementById('drawer-checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        closeCartDrawer();
        openCheckoutSimulation();
      });
    }
  }

  function openQuickView(productId) {
    const p = getProductById(productId);
    const body = document.getElementById('quick-view-body');
    if (!p || !body) return;

    let selectedSize = getFirstAvailableSize(p);
    let qty = 1;

    body.innerHTML = `
      <div class="quickview-grid">
        <div class="quickview-img-box">
          <img src="${p.image}" alt="${escapeHTML(p.name)}" />
        </div>
        <div>
          <span class="pdp-meta-tag">${escapeHTML(p.category)} &bull; Prototype</span>
          <h3 class="pdp-title" style="font-size:20px;">${escapeHTML(p.name)}</h3>
          <p class="pdp-price" style="font-size:17px;margin-bottom:16px;">${formatIDR(p.price)}</p>
          <div class="pdp-option-header">
            <span class="pdp-option-label">Size:<span id="qv-size-val">${escapeHTML(selectedSize)}</span></span>
            <button type="button" class="size-guide-trigger" id="qv-size-guide">Size Guide</button>
          </div>
          <div class="size-swatches" id="qv-swatches">
            ${p.sizes
              .map(
                (s) => `
              <button
                type="button"
                class="size-swatch ${s.label === selectedSize && s.inStock ? 'is-selected' : ''} ${!s.inStock ? 'is-soldout' : ''}"
                data-qv-size="${escapeHTML(s.label)}"
                ${!s.inStock ? 'disabled' : ''}
              >${escapeHTML(s.label)}</button>
            `
              )
              .join('')}
          </div>
          <div class="pdp-qty-row">
            <div class="qty-stepper">
              <button type="button" id="qv-dec" aria-label="Kurangi">&minus;</button>
              <input type="text" id="qv-qty" value="1" readonly aria-label="Jumlah" />
              <button type="button" id="qv-inc" aria-label="Tambah">+</button>
            </div>
            <button type="button" class="btn-primary" style="flex:1;min-height:46px;" id="qv-add" ${p.soldOut ? 'disabled' : ''}>
              ${p.soldOut ? 'SOLD OUT' : 'ADD TO CART'}
            </button>
          </div>
          <a href="#/product/${p.id}" class="album-spotify-link" id="qv-full-link">Lihat Detail Lengkap &rarr;</a>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-qv-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSize = btn.getAttribute('data-qv-size');
        body.querySelectorAll('[data-qv-size]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        const label = document.getElementById('qv-size-val');
        if (label) label.textContent = selectedSize;
      });
    });

    const qtyInput = document.getElementById('qv-qty');
    document.getElementById('qv-dec')?.addEventListener('click', () => {
      qty = Math.max(1, qty - 1);
      qtyInput.value = String(qty);
    });
    document.getElementById('qv-inc')?.addEventListener('click', () => {
      qty = Math.min(10, qty + 1);
      qtyInput.value = String(qty);
    });
    document.getElementById('qv-size-guide')?.addEventListener('click', () => {
      closeDialog('quick-view-dialog');
      openDialog('size-guide-dialog');
    });
    document.getElementById('qv-full-link')?.addEventListener('click', () => {
      closeDialog('quick-view-dialog');
    });
    document.getElementById('qv-add')?.addEventListener('click', () => {
      if (addToCart(p.id, selectedSize, qty, true)) {
        closeDialog('quick-view-dialog');
      }
    });

    openDialog('quick-view-dialog');
  }

  function openCheckoutSimulation() {
    const body = document.getElementById('checkout-dialog-body');
    if (!body) return;

    if (state.cart.length === 0) {
      showToast('Keranjang belanja masih kosong.');
      return;
    }

    const totals = getCartTotals();
    const itemsListHTML = state.cart
      .map((item) => {
        const p = getProductById(item.productId);
        if (!p) return '';
        return `<div class="summary-row" style="font-size:13px;">
          <span>${escapeHTML(p.name)} (${escapeHTML(item.size)}) &times; ${item.qty}</span>
          <strong>${formatIDR(p.price * item.qty)}</strong>
        </div>`;
      })
      .join('');

    body.innerHTML = `
      <div class="checkout-notice">
        <strong>Mode Simulasi Cart:</strong> Tidak ada transaksi pembayaran nyata yang diproses. Formulir ini mensimulasikan alur pemesanan merchandise Papa Acid.
      </div>
      <div class="checkout-mini-summary">
        ${itemsListHTML}
        <div class="summary-row" style="font-size:13px;margin-top:8px;padding-top:8px;border-top:1px solid #e5e5e5;">
          <span>Pengiriman (${escapeHTML(totals.shippingObj.label)})</span>
          <span>${formatIDR(totals.shippingCost)}</span>
        </div>
        ${
          totals.hasPromo
            ? `<div class="summary-row is-discount" style="font-size:13px;">
                <span>Promo ANAKPAPA (10%)</span>
                <span>&minus;${formatIDR(totals.discount)}</span>
              </div>`
            : ''
        }
        <div class="summary-row is-total" style="margin-bottom:0;">
          <span>Total Simulasi</span>
          <span>${formatIDR(totals.total)}</span>
        </div>
      </div>

      <form id="sim-checkout-form">
        <div class="checkout-form-grid">
          <div class="form-group">
            <label for="co-name">Nama Lengkap</label>
            <input type="text" id="co-name" name="name" autocomplete="name" required placeholder="Contoh: Raka Pratama" />
          </div>
          <div class="form-group">
            <label for="co-phone">No. WhatsApp</label>
            <input type="tel" id="co-phone" name="phone" autocomplete="tel" required placeholder="0812-xxxx-xxxx" />
          </div>
          <div class="form-group full-span">
            <label for="co-email">Email</label>
            <input type="email" id="co-email" name="email" autocomplete="email" required placeholder="email@contoh.com" />
          </div>
          <div class="form-group full-span">
            <label for="co-address">Alamat Lengkap &amp; Kota</label>
            <textarea id="co-address" name="address" style="min-height:76px;" required placeholder="Jl. Kemang Raya No. 10, Jakarta Selatan"></textarea>
          </div>
          <div class="form-group full-span">
            <label for="co-payment">Metode Pembayaran (Simulasi)</label>
            <select id="co-payment" name="payment">
              <option value="QRIS (Simulasi)">QRIS — Instant Verification (Simulasi)</option>
              <option value="BCA Virtual Account (Simulasi)">BCA Virtual Account (Simulasi)</option>
              <option value="Mandiri Virtual Account (Simulasi)">Mandiri Virtual Account (Simulasi)</option>
              <option value="GoPay / OVO / ShopeePay (Simulasi)">GoPay / OVO / ShopeePay (Simulasi)</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn-primary form-submit-btn">Buat Pesanan Simulasi</button>
      </form>
    `;

    const form = document.getElementById('sim-checkout-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const orderId = 'PA-2026-' + String(Math.floor(1000 + Math.random() * 9000));
      const snapshotItems = state.cart.map((item) => {
        const p = getProductById(item.productId);
        return `${p ? p.name : item.productId} (${item.size}) x${item.qty}`;
      });

      const order = {
        orderId,
        name: String(fd.get('name') || ''),
        phone: String(fd.get('phone') || ''),
        email: String(fd.get('email') || ''),
        address: String(fd.get('address') || ''),
        payment: String(fd.get('payment') || ''),
        shipping: totals.shippingObj.label,
        total: totals.total,
        items: snapshotItems
      };
      state.lastOrder = order;
      clearCart();
      if (getCurrentRoute().path === '/cart') {
        renderRoute();
      }

      const waText = encodeURIComponent(
        `Halo Papa Acid! Ini simulasi pesanan merch:\nOrder ID: ${order.orderId}\nNama: ${order.name}\nItem:\n- ${order.items.join(
          '\n- '
        )}\nTotal: ${formatIDR(order.total)}`
      );

      body.innerHTML = `
        <div class="checkout-receipt">
          <div class="receipt-check" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 style="margin:0 0 8px;font-size:20px;color:#000;">Simulasi Pesanan Berhasil!</h3>
          <div class="receipt-order-id">${escapeHTML(order.orderId)}</div>
          <p style="margin:0;font-size:14px;color:#666;">
            Terima kasih, <strong>${escapeHTML(order.name)}</strong>. Ini adalah bukti simulasi checkout untuk prototipe katalog merchandise Papa Acid.
          </p>
          <div class="receipt-details">
            <p><strong>Item:</strong> ${escapeHTML(order.items.join(', '))}</p>
            <p><strong>Pengiriman:</strong> ${escapeHTML(order.shipping)}</p>
            <p><strong>Metode Bayar:</strong> ${escapeHTML(order.payment)}</p>
            <p><strong>Alamat:</strong> ${escapeHTML(order.address)}</p>
            <p style="margin-bottom:0;"><strong>Total:</strong> ${formatIDR(order.total)}</p>
          </div>
          <div class="receipt-actions">
            <a
              href="https://api.whatsapp.com/send?phone=6285123936899&text=${waText}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primary"
            >Kirim Ringkasan ke WhatsApp</a>
            <button type="button" class="btn-outline" id="receipt-done-btn">Kembali ke Store</button>
          </div>
        </div>
      `;

      document.getElementById('receipt-done-btn')?.addEventListener('click', () => {
        closeDialog('checkout-dialog');
        window.location.hash = '#/store';
      });
    });

    openDialog('checkout-dialog');
  }

  /* ------------------------------------------------------------------------
     Page Renderers
     ------------------------------------------------------------------------ */

  function renderHome() {
    document.title = 'Papa Acid — Official Website & Store';
    const hero = DATA.band.hero;
    return `
      <section class="hero-fullscreen" aria-label="Featured Release">
        <div class="hero-media">
          <img
            src="${hero.image}"
            alt="Papa Acid vintage rock studio backdrop"
            class="hero-bg-img"
            fetchpriority="high"
          />
          <div class="hero-scrim" aria-hidden="true"></div>
          <div class="hero-grain" aria-hidden="true"></div>
        </div>
        <div class="hero-overlay-content">
          <h1 class="hero-title">${escapeHTML(hero.title)}</h1>
          <p class="hero-subtitle">${escapeHTML(hero.subtitle)}</p>
          <div class="hero-cta-group">
            <a
              href="${hero.ctaUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="listen-btn"
            >${escapeHTML(hero.ctaLabel)}</a>
            <a href="#/store" class="listen-btn-secondary">PROTOTYPE MERCH</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderProductCardHTML(p) {
    const isSaved = state.wishlist.includes(p.id);
    const badgeClass =
      p.badgeType === 'soldout'
        ? 'is-soldout'
        : p.badgeType === 'limited'
        ? 'is-limited'
        : '';

    return `
      <article class="product-card">
        <div class="product-card-media">
          ${p.badge ? `<span class="product-badge ${badgeClass}">${escapeHTML(p.badge)}</span>` : ''}
          <button
            type="button"
            class="card-wishlist-btn ${isSaved ? 'is-saved' : ''}"
            data-wishlist-toggle="${p.id}"
            aria-label="Simpan ${escapeHTML(p.name)} ke Wish List"
            aria-pressed="${isSaved}"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
          <a href="#/product/${p.id}" aria-label="${escapeHTML(p.name)}">
            <img src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy" />
          </a>
          <div class="card-quick-action">
            <button
              type="button"
              class="quick-add-btn"
              data-quick-view="${p.id}"
              ${p.soldOut ? 'disabled' : ''}
            >${p.soldOut ? 'SOLD OUT' : 'CHOOSE OPTIONS'}</button>
          </div>
        </div>
        <div class="product-card-info">
          <a href="#/product/${p.id}">
            <h2 class="product-card-title">${escapeHTML(p.name)}</h2>
          </a>
          <p class="product-card-price">${formatIDR(p.price)}</p>
        </div>
      </article>
    `;
  }

  function renderStore() {
    document.title = 'Store — Papa Acid Official Merch Prototype';
    const categories = ['ALL', 'T-SHIRTS', 'OUTERWEAR', 'ACCESSORIES', 'MUSIC'];
    const filtered =
      state.storeCategory === 'ALL'
        ? DATA.products
        : DATA.products.filter((p) => p.category.toUpperCase() === state.storeCategory);

    const visibleItems = filtered.slice(0, state.storeVisibleCount);
    const pct = filtered.length ? Math.round((visibleItems.length / filtered.length) * 100) : 100;

    return `
      <section class="page-section">
        <div class="container-wide">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <span>Produk</span>
          </nav>

          <div class="page-title-bar">
            <h1 class="page-heading">Papa Acid Store</h1>
            <div class="prototype-pill">
              <span class="prototype-dot" aria-hidden="true"></span>
              <span>Prototype Merch Catalog &bull; Simulasi Cart (Promo: <strong>ANAKPAPA</strong>)</span>
            </div>
          </div>

          <div class="store-filters">
            <div class="filter-pills" role="tablist" aria-label="Filter kategori produk">
              ${categories
                .map(
                  (cat) => `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${state.storeCategory === cat}"
                  class="filter-pill ${state.storeCategory === cat ? 'is-active' : ''}"
                  data-store-cat="${cat}"
                >${cat}</button>
              `
                )
                .join('')}
            </div>
            <span class="store-count-label">${filtered.length} desain prototipe</span>
          </div>

          <div class="product-grid">
            ${visibleItems.map(renderProductCardHTML).join('')}
          </div>

          <div class="store-pagination">
            <p class="pagination-status">Showing 1 &ndash; ${visibleItems.length} of ${filtered.length} total</p>
            <div class="pagination-bar" aria-hidden="true">
              <div class="pagination-bar-fill" style="width:${pct}%"></div>
            </div>
            ${
              visibleItems.length < filtered.length
                ? `<button type="button" class="btn-primary" id="store-show-more">SHOW MORE</button>`
                : ''
            }
          </div>
        </div>
      </section>
    `;
  }

  function renderProductDetail(productId) {
    const p = getProductById(productId);
    if (!p) {
      return `
        <section class="page-section">
          <div class="container-content">
            <div class="empty-state">
              <h2>Produk tidak ditemukan</h2>
              <p>Item yang kamu cari tidak tersedia di katalog prototipe saat ini.</p>
              <a href="#/store" class="btn-primary">Kembali ke Store</a>
            </div>
          </div>
        </section>
      `;
    }

    document.title = `${p.name} — Papa Acid Store`;
    const isSaved = state.wishlist.includes(p.id);
    const defaultSize = getFirstAvailableSize(p);
    const related = DATA.products.filter((item) => item.id !== p.id).slice(0, 3);
    const badgeClass =
      p.badgeType === 'soldout'
        ? 'is-soldout'
        : p.badgeType === 'limited'
        ? 'is-limited'
        : '';

    return `
      <section class="page-section">
        <div class="container-content">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <a href="#/store">Produk</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <span>${escapeHTML(p.name)}</span>
          </nav>

          <div class="pdp-grid" data-pdp-id="${p.id}">
            <!-- Left Gallery -->
            <div class="pdp-gallery">
              <div class="pdp-main-image-wrap" id="pdp-stage">
                ${p.badge ? `<span class="product-badge ${badgeClass}">${escapeHTML(p.badge)}</span>` : ''}
                <img src="${p.image}" alt="${escapeHTML(p.name)}" />
              </div>
              <div class="pdp-thumbs">
                <button type="button" class="pdp-thumb is-active" data-pdp-view="full" aria-label="Tampilan penuh">
                  <img src="${p.image}" alt="Tampilan penuh ${escapeHTML(p.name)}" />
                </button>
                <button type="button" class="pdp-thumb is-detail" data-pdp-view="zoom" aria-label="Detail sablon / grafis">
                  <img src="${p.image}" alt="Detail grafis ${escapeHTML(p.name)}" />
                </button>
              </div>
            </div>

            <!-- Right Details -->
            <div>
              <span class="pdp-meta-tag">${escapeHTML(p.category)} &bull; Prototype Design</span>
              <h1 class="pdp-title">${escapeHTML(p.name)}</h1>
              <p class="pdp-price">${formatIDR(p.price)}</p>

              <div class="pdp-option-header">
                <span class="pdp-option-label">Size:<span id="pdp-selected-size">${escapeHTML(defaultSize)}</span></span>
                <button type="button" class="size-guide-trigger" id="pdp-size-guide-btn">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 6H3v12h18V6z" />
                    <path d="M7 6v4M11 6v3M15 6v4M19 6v3" />
                  </svg>
                  Size Guide
                </button>
              </div>

              <div class="size-swatches" id="pdp-swatches">
                ${p.sizes
                  .map(
                    (s) => `
                  <button
                    type="button"
                    class="size-swatch ${s.label === defaultSize && s.inStock ? 'is-selected' : ''} ${!s.inStock ? 'is-soldout' : ''}"
                    data-pdp-size="${escapeHTML(s.label)}"
                    ${!s.inStock ? 'disabled title="Stok habis"' : ''}
                  >${escapeHTML(s.label)}</button>
                `
                  )
                  .join('')}
              </div>

              ${
                !p.soldOut
                  ? `
                  <div class="pdp-qty-row">
                    <div class="qty-stepper">
                      <button type="button" id="pdp-qty-dec" aria-label="Kurangi jumlah">&minus;</button>
                      <input type="text" id="pdp-qty-val" value="1" readonly aria-label="Jumlah" />
                      <button type="button" id="pdp-qty-inc" aria-label="Tambah jumlah">+</button>
                    </div>
                  </div>
                  `
                  : ''
              }

              <div class="pdp-action-row">
                <button type="button" class="btn-primary" id="pdp-add-cart" ${p.soldOut ? 'disabled' : ''}>
                  ${p.soldOut ? 'SOLD OUT' : 'ADD TO CART'}
                </button>
                <button
                  type="button"
                  class="pdp-icon-square ${isSaved ? 'is-saved' : ''}"
                  data-wishlist-toggle="${p.id}"
                  aria-label="Simpan ke Wish List"
                  aria-pressed="${isSaved}"
                  title="Simpan ke Wish List"
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
                <button type="button" class="pdp-icon-square" id="pdp-share-btn" aria-label="Bagikan produk" title="Salin tautan produk">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                </button>
              </div>

              ${
                !p.soldOut
                  ? `
                  <div class="pdp-buy-now-wrap">
                    <button type="button" class="btn-outline" id="pdp-buy-now">BUY NOW (SIMULASI CHECKOUT)</button>
                  </div>
                  `
                  : `
                  <div class="restock-box">
                    <p><strong>Ingin diberi tahu saat edisi ini rilis / restock?</strong></p>
                    <form class="restock-form" id="pdp-restock-form">
                      <input type="email" required placeholder="Masukkan email kamu..." aria-label="Email notifikasi restock" />
                      <button type="submit" class="btn-primary" style="padding:10px 18px;font-size:12px;">NOTIFY ME</button>
                    </form>
                  </div>
                  `
              }

              <div class="policy-alert-box">
                <strong>Penting:</strong> Ini merupakan desain prototipe merchandise resmi Papa Acid (mode simulasi cart). Barang yang sudah dibeli pada rilisan resmi tidak dapat ditukar atau dikembalikan kecuali terdapat cacat produksi dengan bukti video unboxing.
              </div>

              <div class="viewer-pulse">
                <span class="viewer-pulse-dot" aria-hidden="true"></span>
                <span>${p.viewers} customers are viewing this prototype</span>
              </div>

              <div class="pdp-accordions">
                <details class="pdp-accordion" open>
                  <summary>Description</summary>
                  <div class="pdp-accordion-content">
                    <p style="margin:0;">${escapeHTML(p.description)}</p>
                  </div>
                </details>
                <details class="pdp-accordion">
                  <summary>Material &amp; Specifications</summary>
                  <div class="pdp-accordion-content">
                    <ul>
                      ${p.specs.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}
                    </ul>
                  </div>
                </details>
                <details class="pdp-accordion">
                  <summary>Shipping Information</summary>
                  <div class="pdp-accordion-content">
                    <p style="margin:0;">
                      Pengiriman dilakukan dari Jakarta setiap Senin&ndash;Sabtu menggunakan JNE Regular, J&amp;T Express, atau kurir instan untuk area Jabodetabek. Gunakan kode promo <strong>ANAKPAPA</strong> di halaman Cart untuk simulasi diskon 10%.
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>

          <section class="related-section" aria-labelledby="related-heading">
            <h2 class="related-heading" id="related-heading">More Prototype Merch</h2>
            <div class="product-grid">
              ${related.map(renderProductCardHTML).join('')}
            </div>
          </section>
        </div>
      </section>
    `;
  }

  function renderMusic() {
    document.title = 'Music — Papa Acid Discography';
    return `
      <section class="page-section">
        <div class="container-content">
          <div class="music-header">
            <h1>Listen to the Full Album Here</h1>
            <p>${escapeHTML(DATA.band.bio)}</p>
          </div>

          <div class="discography-list">
            ${DATA.releases
              .map(
                (rel) => `
              <article class="album-row">
                <div class="album-info">
                  <span class="album-meta-badge">${escapeHTML(rel.type)}</span>
                  <h2>${escapeHTML(rel.title)}</h2>
                  <p>${escapeHTML(rel.description)}</p>
                  <div class="album-tracks-hint"><strong>Tracklist:</strong> ${escapeHTML(rel.tracks)}</div>
                  <a href="${rel.spotifyUrl}" target="_blank" rel="noopener noreferrer" class="album-spotify-link">
                    Open on Spotify &rarr;
                  </a>
                </div>
                <div class="spotify-embed-wrap">
                  <iframe
                    src="${rel.embedUrl}"
                    height="${rel.height}"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    title="Spotify player for ${escapeHTML(rel.title)}"
                  ></iframe>
                </div>
              </article>
            `
              )
              .join('')}
          </div>

          <div class="videos-strip">
            <h2>Official Videos &amp; Jurnal Acid</h2>
            <div class="video-cards">
              ${DATA.videos
                .map(
                  (v) => `
                <a href="${v.url}" target="_blank" rel="noopener noreferrer" class="video-card">
                  <div>
                    <span class="video-card-tag">${escapeHTML(v.tag)}</span>
                    <h3>${escapeHTML(v.title)}</h3>
                    <p>${escapeHTML(v.desc)}</p>
                  </div>
                  <span class="video-card-cta">Watch on YouTube &rarr;</span>
                </a>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderTour() {
    document.title = 'Tour — Papa Acid Live Shows';
    return `
      <div class="tour-banner-full">
        <img src="assets/images/tour-banner.webp" alt="Papa Acid performing live at Weekend Kalcer Jember" fetchpriority="high" />
      </div>
      <section class="tour-section">
        <div class="container-content">
          <h1 class="tour-heading">Upcoming Tour Dates &amp; Gigs</h1>
          <div class="tour-list">
            ${DATA.tours
              .map(
                (show) => `
              <article class="tour-row">
                <div>
                  <div class="tour-date">${escapeHTML(show.date)}</div>
                  <span class="tour-status-chip ${show.isUpcoming ? '' : 'is-archive'}">${escapeHTML(show.status)}</span>
                </div>
                <div>
                  <h2 class="tour-event-title">${escapeHTML(show.event)}</h2>
                  <p class="tour-venue">&#x1F4CD; ${escapeHTML(show.venue)}</p>
                </div>
                <div>
                  <a
                    href="${show.ctaUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="tour-ticket-btn ${show.isUpcoming ? 'is-featured' : ''}"
                  >${escapeHTML(show.ctaLabel)}</a>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderContact() {
    document.title = 'Contact — Papa Acid Booking & Inquiries';
    return `
      <section class="page-section">
        <div class="container-content">
          <div class="contact-wrap">
            <h1>Contact</h1>
            <p class="contact-lead">
              Untuk kebutuhan booking panggung, kerja sama brand, media/pers, atau pertanyaan merchandise resmi <strong>Papa Acid</strong>, hubungi manajemen kami di bawah ini atau kirim pesan langsung.
            </p>

            <div class="contact-channels">
              ${DATA.band.contacts
                .map(
                  (c) => `
                <a href="${c.href}" target="_blank" rel="noopener noreferrer" class="contact-channel-card">
                  <span class="contact-channel-role">${escapeHTML(c.role)}</span>
                  <div class="contact-channel-value">${escapeHTML(c.name)}</div>
                  <div style="font-size:12px;color:#7f807b;margin-top:2px;">${escapeHTML(c.value)}</div>
                </a>
              `
                )
                .join('')}
            </div>

            <div class="contact-card">
              <form id="contact-form">
                <div class="form-group">
                  <label for="contact-name">Nama:</label>
                  <input type="text" id="contact-name" name="name" autocomplete="name" required placeholder="Nama lengkap / Organisasi" />
                </div>
                <div class="form-group">
                  <label for="contact-email">Email:</label>
                  <input type="email" id="contact-email" name="email" autocomplete="email" required placeholder="nama@domain.com" />
                </div>
                <div class="form-group">
                  <label for="contact-topic">Keperluan:</label>
                  <select id="contact-topic" name="topic">
                    <option value="Booking / Gig Inquiry">Booking / Gig Inquiry</option>
                    <option value="Press & Media">Press &amp; Media</option>
                    <option value="Merchandise & Kolaborasi">Merchandise &amp; Kolaborasi</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="contact-message">Message:</label>
                  <textarea id="contact-message" name="message" required placeholder="Tulis detail acara, tanggal, lokasi, atau pesanmu di sini..."></textarea>
                </div>
                <button type="submit" class="btn-primary form-submit-btn">Submit</button>
                <div id="contact-feedback" hidden></div>
              </form>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderCartPage() {
    document.title = 'Cart — Papa Acid Store';
    if (state.cart.length === 0) {
      return `
        <section class="page-section">
          <div class="container-content">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <a href="#/">Home</a>
              <span class="breadcrumb-sep">&rsaquo;</span>
              <span>Cart</span>
            </nav>
            <div class="empty-state">
              <h2>Your cart is empty</h2>
              <p>Jelajahi katalog prototipe merchandise Papa Acid dan uji fitur simulasi keranjang belanja.</p>
              <a href="#/store" class="btn-primary">Continue shopping</a>
            </div>
          </div>
        </section>
      `;
    }

    const totals = getCartTotals();

    return `
      <section class="page-section">
        <div class="container-content">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <a href="#/store">Produk</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <span>Cart</span>
          </nav>

          <div class="page-title-bar">
            <h1 class="page-heading">Your Cart (${getCartCount()})</h1>
            <a href="#/store" class="album-spotify-link">&larr; Continue Shopping</a>
          </div>

          <div class="cart-page-grid">
            <div class="cart-items-table">
              ${state.cart
                .map((item) => {
                  const p = getProductById(item.productId);
                  if (!p) return '';
                  return `
                    <article class="cart-item-row">
                      <a href="#/product/${p.id}" class="cart-item-thumb">
                        <img src="${p.image}" alt="${escapeHTML(p.name)}" />
                      </a>
                      <div>
                        <a href="#/product/${p.id}">
                          <h2 class="cart-item-title">${escapeHTML(p.name)}</h2>
                        </a>
                        <div class="cart-item-meta">Size: <strong>${escapeHTML(item.size)}</strong> &bull; ${formatIDR(p.price)}</div>
                        <div class="cart-item-controls">
                          <div class="cart-qty-mini">
                            <button type="button" data-cart-dec="${p.id}" data-cart-size="${escapeHTML(item.size)}" aria-label="Kurangi jumlah">&minus;</button>
                            <span>${item.qty}</span>
                            <button type="button" data-cart-inc="${p.id}" data-cart-size="${escapeHTML(item.size)}" aria-label="Tambah jumlah">+</button>
                          </div>
                          <button type="button" class="cart-remove-btn" data-cart-remove="${p.id}" data-cart-size="${escapeHTML(item.size)}">Remove</button>
                        </div>
                      </div>
                      <div class="cart-item-subtotal">${formatIDR(p.price * item.qty)}</div>
                    </article>
                  `;
                })
                .join('')}
            </div>

            <aside class="cart-summary-card">
              <h2>Order Summary</h2>

              <div class="shipping-select-wrap">
                <label for="cart-shipping-select">Estimasi Kurir (Simulasi)</label>
                <select id="cart-shipping-select">
                  ${DATA.shippingOptions
                    .map(
                      (opt) => `
                    <option value="${opt.id}" ${opt.id === state.shippingId ? 'selected' : ''}>
                      ${escapeHTML(opt.label)} — ${formatIDR(opt.cost)}
                    </option>
                  `
                    )
                    .join('')}
                </select>
              </div>

              <div class="promo-box">
                <label for="cart-promo-input">Kode Promo</label>
                <div class="promo-input-row">
                  <input type="text" id="cart-promo-input" value="${escapeHTML(state.promoCode)}" placeholder="ANAKPAPA" />
                  <button type="button" class="btn-outline" style="padding:8px 14px;" id="cart-apply-promo">Apply</button>
                </div>
                <p class="promo-hint">
                  ${
                    totals.hasPromo
                      ? '&#10003; Kode <strong>ANAKPAPA</strong> aktif (Diskon 10%).'
                      : 'Coba ketik <strong>ANAKPAPA</strong> untuk simulasi diskon 10%.'
                  }
                </p>
              </div>

              <div class="summary-row">
                <span>Subtotal</span>
                <span>${formatIDR(totals.subtotal)}</span>
              </div>
              <div class="summary-row">
                <span>Estimasi Ongkir</span>
                <span>${formatIDR(totals.shippingCost)}</span>
              </div>
              ${
                totals.hasPromo
                  ? `<div class="summary-row is-discount">
                      <span>Diskon ANAKPAPA (10%)</span>
                      <span>&minus;${formatIDR(totals.discount)}</span>
                    </div>`
                  : ''
              }
              <div class="summary-row is-total">
                <span>Total</span>
                <span>${formatIDR(totals.total)}</span>
              </div>

              <div class="summary-actions">
                <button type="button" class="btn-primary" id="cart-page-checkout">Checkout (Simulasi)</button>
                <button type="button" class="btn-outline" id="cart-page-clear">Kosongkan Keranjang</button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function renderWishlistPage() {
    document.title = 'My Wish List — Papa Acid Store';
    const savedProducts = state.wishlist.map(getProductById).filter(Boolean);

    return `
      <section class="page-section">
        <div class="container-wide">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span class="breadcrumb-sep">&rsaquo;</span>
            <span>My Wish List</span>
          </nav>

          <div class="page-title-bar">
            <h1 class="page-heading">My Wish List (${savedProducts.length})</h1>
            <a href="#/store" class="album-spotify-link">&larr; Back to Store</a>
          </div>

          ${
            savedProducts.length === 0
              ? `
                <div class="empty-state">
                  <h2>Wish List masih kosong</h2>
                  <p>Klik ikon hati pada produk di halaman Store untuk menyimpan desain merchandise favoritmu.</p>
                  <a href="#/store" class="btn-primary">Explore Store</a>
                </div>
              `
              : `<div class="product-grid">${savedProducts.map(renderProductCardHTML).join('')}</div>`
          }
        </div>
      </section>
    `;
  }

  function renderPrivacyPolicy() {
    document.title = 'Privacy Policy — Papa Acid';
    return `
      <section class="page-section">
        <div class="container-content">
          <article class="legal-content">
            <h1>Privacy Policy</h1>
            <p class="legal-updated">Last updated: December 2026</p>
            <p>Halaman ini menjelaskan bagaimana website resmi Papa Acid mengelola data saat pengunjung mengakses informasi rilisan, tur, formulir kontak, maupun katalog prototipe merchandise.</p>
            <h2>1. Penyimpanan Lokal (Cart &amp; Wish List)</h2>
            <p>Selama berada dalam mode simulasi katalog merchandise, item keranjang belanja dan daftar favorit hanya disimpan di <em>localStorage</em> browser perangkat kamu dan tidak dikirim ke server pembayaran pihak ketiga.</p>
            <h2>2. Formulir Kontak &amp; Booking</h2>
            <p>Informasi yang disampaikan melalui kanal kontak manajemen digunakan semata-mata untuk menindaklanjuti kebutuhan booking panggung, pers, maupun kolaborasi resmi Papa Acid.</p>
            <h2>3. Tautan Eksternal</h2>
            <p>Website ini menyematkan pemutar resmi Spotify serta tautan ke Instagram, YouTube, Linktree, dan platform tiket eksternal yang masing-masing tunduk pada kebijakan privasi platform terkait.</p>
          </article>
        </div>
      </section>
    `;
  }

  function renderTerms() {
    document.title = 'Terms & Conditions — Papa Acid';
    return `
      <section class="page-section">
        <div class="container-content">
          <article class="legal-content">
            <h1>Terms &amp; Conditions</h1>
            <p class="legal-updated">Last updated: December 2026</p>
            <p>Selamat datang di situs resmi Papa Acid. Dengan mengakses situs ini, kamu menyetujui ketentuan penggunaan berikut:</p>
            <h2>1. Katalog Prototipe Merchandise</h2>
            <p>Seluruh produk pada halaman Store saat ini merupakan desain prototipe untuk pratinjau konsep dan simulasi keranjang belanja. Ketersediaan stok, harga final, serta mekanisme pengiriman resmi akan diumumkan melalui kanal resmi <strong>@_papaacid</strong>.</p>
            <h2>2. Kebijakan Retur (Rilisan Resmi)</h2>
            <p>Barang merchandise yang telah dibeli pada penjualan resmi tidak dapat ditukar atau dikembalikan, kecuali terdapat cacat produksi yang dibuktikan dengan video unboxing tanpa jeda maksimal 2&times;24 jam setelah paket diterima.</p>
            <h2>3. Hak Kekayaan Intelektual</h2>
            <p>Seluruh materi musik, lirik, foto, video, dan identitas visual Papa Acid dilindungi hak cipta dan tidak diperkenankan digunakan secara komersial tanpa izin tertulis.</p>
          </article>
        </div>
      </section>
    `;
  }

  /* ------------------------------------------------------------------------
     Post-Render Page Event Bindings
     ------------------------------------------------------------------------ */

  function bindPageEvents(route) {
    // Store category filters & Show More
    if (route.path === '/store') {
      document.querySelectorAll('[data-store-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.storeCategory = btn.getAttribute('data-store-cat');
          state.storeVisibleCount = 6;
          renderRoute();
        });
      });

      document.getElementById('store-show-more')?.addEventListener('click', () => {
        state.storeVisibleCount = DATA.products.length;
        renderRoute();
      });
    }

    // Product Detail interactive bindings
    if (route.path.startsWith('/product/')) {
      const pdpWrap = document.querySelector('[data-pdp-id]');
      if (!pdpWrap) return;
      const productId = pdpWrap.getAttribute('data-pdp-id');
      const product = getProductById(productId);
      if (!product) return;

      let selectedSize = getFirstAvailableSize(product);
      let qty = 1;

      const stage = document.getElementById('pdp-stage');
      document.querySelectorAll('[data-pdp-view]').forEach((thumb) => {
        thumb.addEventListener('click', () => {
          document.querySelectorAll('[data-pdp-view]').forEach((t) => t.classList.remove('is-active'));
          thumb.classList.add('is-active');
          stage?.classList.toggle('is-zoomed', thumb.getAttribute('data-pdp-view') === 'zoom');
        });
      });

      document.querySelectorAll('[data-pdp-size]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedSize = btn.getAttribute('data-pdp-size');
          document.querySelectorAll('[data-pdp-size]').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          const sizeLabel = document.getElementById('pdp-selected-size');
          if (sizeLabel) sizeLabel.textContent = selectedSize;
        });
      });

      const qtyInput = document.getElementById('pdp-qty-val');
      document.getElementById('pdp-qty-dec')?.addEventListener('click', () => {
        qty = Math.max(1, qty - 1);
        if (qtyInput) qtyInput.value = String(qty);
      });
      document.getElementById('pdp-qty-inc')?.addEventListener('click', () => {
        qty = Math.min(10, qty + 1);
        if (qtyInput) qtyInput.value = String(qty);
      });

      document.getElementById('pdp-size-guide-btn')?.addEventListener('click', () => {
        openDialog('size-guide-dialog');
      });

      document.getElementById('pdp-add-cart')?.addEventListener('click', () => {
        addToCart(product.id, selectedSize, qty, true);
      });

      document.getElementById('pdp-buy-now')?.addEventListener('click', () => {
        if (addToCart(product.id, selectedSize, qty, false)) {
          openCheckoutSimulation();
        }
      });

      document.getElementById('pdp-share-btn')?.addEventListener('click', () => {
        const shareUrl = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(() => {
            showToast('Tautan produk disalin ke clipboard!');
          });
        } else {
          showToast('Tautan siap dibagikan: ' + product.name);
        }
      });

      document.getElementById('pdp-restock-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Email terdaftar! Kamu akan diberi tahu saat edisi ini tersedia.');
        e.target.reset();
      });
    }

    // Full Cart Page events
    if (route.path === '/cart') {
      document.getElementById('cart-shipping-select')?.addEventListener('change', (e) => {
        state.shippingId = e.target.value;
        saveJSON(STORAGE_SHIPPING_KEY, state.shippingId);
        renderRoute();
      });

      document.getElementById('cart-apply-promo')?.addEventListener('click', () => {
        const input = document.getElementById('cart-promo-input');
        const val = (input?.value || '').trim().toUpperCase();
        if (!val) {
          state.promoCode = '';
          saveJSON(STORAGE_PROMO_KEY, '');
          renderRoute();
          return;
        }
        if (val === 'ANAKPAPA') {
          state.promoCode = val;
          saveJSON(STORAGE_PROMO_KEY, val);
          showToast('Kode promo ANAKPAPA diterapkan (Diskon 10%)!');
          renderRoute();
        } else {
          showToast('Kode promo tidak dikenal. Coba: ANAKPAPA');
        }
      });

      document.getElementById('cart-page-checkout')?.addEventListener('click', () => {
        openCheckoutSimulation();
      });

      document.getElementById('cart-page-clear')?.addEventListener('click', () => {
        clearCart();
        renderRoute();
        showToast('Keranjang belanja dikosongkan.');
      });
    }

    // Contact form
    if (route.path === '/contact') {
      const form = document.getElementById('contact-form');
      const feedback = document.getElementById('contact-feedback');
      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const sender = String(fd.get('name') || 'Sobat');
        const topic = String(fd.get('topic') || 'Inquiry');
        if (feedback) {
          feedback.hidden = false;
          feedback.className = 'contact-success-banner';
          feedback.innerHTML = `<strong>Pesan terkirim (Simulasi)!</strong> Terima kasih <strong>${escapeHTML(
            sender
          )}</strong>, pesan terkait <em>${escapeHTML(
            topic
          )}</em> sudah kami terima. Untuk respon cepat silakan hubungi Putra atau Petrus via WhatsApp di atas.`;
        }
        showToast('Pesan berhasil dikirim (Simulasi).');
        form.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Router
     ------------------------------------------------------------------------ */

  function getCurrentRoute() {
    const raw = window.location.hash || '#/';
    const clean = raw.replace(/^#/, '') || '/';
    return { path: clean };
  }

  function renderRoute() {
    const route = getCurrentRoute();
    const main = document.getElementById('main-content');
    if (!main) return;

    const isHome = route.path === '/' || route.path === '';
    document.body.classList.toggle('route-home', isHome);

    // Highlight active nav item
    document.querySelectorAll('.nav-link').forEach((link) => {
      const key = link.getAttribute('data-nav');
      const active =
        (key === 'store' && (route.path === '/store' || route.path.startsWith('/product/'))) ||
        route.path === '/' + key;
      link.classList.toggle('is-active', active);
    });

    let html = '';
    if (isHome) {
      html = renderHome();
    } else if (route.path === '/store') {
      html = renderStore();
    } else if (route.path.startsWith('/product/')) {
      const productId = decodeURIComponent(route.path.replace('/product/', ''));
      html = renderProductDetail(productId);
    } else if (route.path === '/music') {
      html = renderMusic();
    } else if (route.path === '/tour') {
      html = renderTour();
    } else if (route.path === '/contact') {
      html = renderContact();
    } else if (route.path === '/cart') {
      html = renderCartPage();
    } else if (route.path === '/wishlist') {
      html = renderWishlistPage();
    } else if (route.path === '/privacy-policy') {
      html = renderPrivacyPolicy();
    } else if (route.path === '/terms-conditions') {
      html = renderTerms();
    } else {
      html = renderHome();
      document.body.classList.add('route-home');
    }

    main.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'instant' });
    bindPageEvents(route);
  }

  /* ------------------------------------------------------------------------
     Global Delegated Event Listeners & Initialization
     ------------------------------------------------------------------------ */

  function initGlobalEvents() {
    // Mobile drawer controls
    document.getElementById('mobile-menu-toggle')?.addEventListener('click', openMobileDrawer);
    document.getElementById('mobile-drawer-close')?.addEventListener('click', closeMobileDrawer);
    document.getElementById('mobile-drawer-backdrop')?.addEventListener('click', closeMobileDrawer);
    document.querySelectorAll('[data-close-drawer]').forEach((el) => {
      el.addEventListener('click', closeMobileDrawer);
    });

    // Cart drawer controls
    document.getElementById('cart-toggle-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('cart-drawer-close')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cart-drawer-backdrop')?.addEventListener('click', closeCartDrawer);

    // Close native <dialog> via close button or backdrop click
    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => closeDialog(btn.getAttribute('data-close-dialog')));
    });

    document.querySelectorAll('dialog.modal-dialog').forEach((dialog) => {
      dialog.addEventListener('click', (e) => {
        const rect = dialog.getBoundingClientRect();
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) dialog.close();
      });
    });

    // Escape closes slide-out drawers
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileDrawer();
        closeCartDrawer();
      }
    });

    // Delegated clicks for Wishlist, Quick View, and Cart +/-/Remove
    document.addEventListener('click', (e) => {
      const wishBtn = e.target.closest('[data-wishlist-toggle]');
      if (wishBtn) {
        e.preventDefault();
        toggleWishlist(wishBtn.getAttribute('data-wishlist-toggle'));
        return;
      }

      const qvBtn = e.target.closest('[data-quick-view]');
      if (qvBtn) {
        e.preventDefault();
        openQuickView(qvBtn.getAttribute('data-quick-view'));
        return;
      }

      const incBtn = e.target.closest('[data-cart-inc]');
      if (incBtn) {
        updateCartQty(
          incBtn.getAttribute('data-cart-inc'),
          incBtn.getAttribute('data-cart-size'),
          1
        );
        return;
      }

      const decBtn = e.target.closest('[data-cart-dec]');
      if (decBtn) {
        updateCartQty(
          decBtn.getAttribute('data-cart-dec'),
          decBtn.getAttribute('data-cart-size'),
          -1
        );
        return;
      }

      const remBtn = e.target.closest('[data-cart-remove]');
      if (remBtn) {
        removeFromCart(
          remBtn.getAttribute('data-cart-remove'),
          remBtn.getAttribute('data-cart-size')
        );
      }
    });

    window.addEventListener('hashchange', renderRoute);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initGlobalEvents();
    syncBadges();
    renderCartDrawer();
    renderRoute();
  });
})();
