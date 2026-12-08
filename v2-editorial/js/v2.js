/* ==========================================================================
   PAPA ACID V2 — Interactive Vinyl Room, Merch Atelier & Cart Simulation
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.PAPA_ACID_DATA;
  const CART_KEY = 'papa_acid_v2_cart';
  const PROMO_KEY = 'papa_acid_v2_promo';
  const SHIP_KEY = 'papa_acid_v2_ship';

  const state = {
    activeReleaseIdx: 0,
    vinylSpinning: true,
    merchFilter: 'ALL',
    selectedSizes: {},
    cart: loadJSON(CART_KEY, []),
    promoCode: loadJSON(PROMO_KEY, ''),
    shippingId: loadJSON(SHIP_KEY, DATA.shippingOptions[0].id)
  };

  // Pre-seed default available size for every product
  DATA.products.forEach((p) => {
    const first = p.sizes.find((s) => s.inStock);
    state.selectedSizes[p.id] = first ? first.label : p.sizes[0].label;
  });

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

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage errors
    }
  }

  function formatIDR(num) {
    return 'IDR ' + Number(num || 0).toLocaleString('id-ID');
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function imgPath(rel) {
    return '../' + rel;
  }

  function getProduct(id) {
    return DATA.products.find((p) => p.id === id);
  }

  function toast(msg) {
    const region = document.getElementById('v2-toast-region');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'v2-toast';
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     01. Discography Listening Room + Videos
     ------------------------------------------------------------------------ */

  function renderReleaseTabs() {
    const el = document.getElementById('v2-release-tabs');
    if (!el) return;
    el.innerHTML = DATA.releases
      .map(
        (rel, i) => `
      <button
        type="button"
        role="tab"
        aria-selected="${i === state.activeReleaseIdx}"
        class="v2-release-tab ${i === state.activeReleaseIdx ? 'is-active' : ''}"
        data-rel-idx="${i}"
      >${esc(rel.title)}</button>
    `
      )
      .join('');

    el.querySelectorAll('[data-rel-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeReleaseIdx = Number(btn.getAttribute('data-rel-idx'));
        renderReleaseTabs();
        renderListeningStage();
      });
    });
  }

  function renderListeningStage() {
    const stage = document.getElementById('v2-listening-stage');
    if (!stage) return;
    const rel = DATA.releases[state.activeReleaseIdx];
    const trackChips = rel.tracks
      .split('·')
      .map((t) => t.trim())
      .filter(Boolean);

    stage.innerHTML = `
      <div class="v2-vinyl-column">
        <div class="v2-vinyl-disc ${state.vinylSpinning ? '' : 'is-paused'}" id="v2-vinyl-disc">
          <div class="v2-vinyl-sheen"></div>
          <div class="v2-vinyl-label">
            <img src="../assets/images/logo-papa-acid.jpg" alt="Papa Acid Vinyl Label" />
          </div>
          <div class="v2-vinyl-spindle"></div>
        </div>
        <button type="button" class="v2-spin-toggle" id="v2-spin-toggle">
          ${state.vinylSpinning ? '&#10074;&#10074; PAUSE TURNTABLE' : '&#9654; SPIN TURNTABLE'}
        </button>
      </div>

      <div class="v2-release-details">
        <span class="mono-index">${esc(rel.type)}</span>
        <h3>${esc(rel.title)}</h3>
        <p class="v2-release-desc">${esc(rel.description)}</p>
        <div class="v2-tracklist-chips">
          ${trackChips
            .map(
              (tr, idx) =>
                `<span class="v2-track-chip"><span>${String(idx + 1).padStart(2, '0')}</span>${esc(tr)}</span>`
            )
            .join('')}
        </div>
        <div class="v2-spotify-frame">
          <iframe
            src="${rel.embedUrl}"
            height="${rel.height}"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            title="Spotify Player: ${esc(rel.title)}"
          ></iframe>
        </div>
      </div>
    `;

    document.getElementById('v2-spin-toggle')?.addEventListener('click', () => {
      state.vinylSpinning = !state.vinylSpinning;
      const disc = document.getElementById('v2-vinyl-disc');
      const btn = document.getElementById('v2-spin-toggle');
      disc?.classList.toggle('is-paused', !state.vinylSpinning);
      if (btn) {
        btn.innerHTML = state.vinylSpinning
          ? '&#10074;&#10074; PAUSE TURNTABLE'
          : '&#9654; SPIN TURNTABLE';
      }
    });
  }

  function renderVideos() {
    const grid = document.getElementById('v2-video-grid');
    if (!grid) return;
    grid.innerHTML = DATA.videos
      .map(
        (v) => `
      <a href="${v.url}" target="_blank" rel="noopener noreferrer" class="v2-video-card">
        <div>
          <span class="mono-index" style="margin-bottom:4px;">${esc(v.tag)}</span>
          <h3>${esc(v.title)}</h3>
          <p>${esc(v.desc)}</p>
        </div>
        <span class="v2-video-cta">WATCH ON YOUTUBE &nearr;</span>
      </a>
    `
      )
      .join('');
  }

  /* ------------------------------------------------------------------------
     02. Prototype Merch Atelier
     ------------------------------------------------------------------------ */

  function renderMerchFilters() {
    const row = document.getElementById('v2-merch-filters');
    if (!row) return;
    const cats = ['ALL', 'T-SHIRTS', 'OUTERWEAR', 'ACCESSORIES', 'MUSIC'];
    row.innerHTML = cats
      .map((cat) => {
        const count =
          cat === 'ALL'
            ? DATA.products.length
            : DATA.products.filter((p) => p.category.toUpperCase() === cat).length;
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${state.merchFilter === cat}"
            class="v2-filter-btn ${state.merchFilter === cat ? 'is-active' : ''}"
            data-v2-cat="${cat}"
          >${cat} [${String(count).padStart(2, '0')}]</button>
        `;
      })
      .join('');

    row.querySelectorAll('[data-v2-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.merchFilter = btn.getAttribute('data-v2-cat');
        renderMerchFilters();
        renderMerchGrid();
      });
    });
  }

  function renderMerchGrid() {
    const grid = document.getElementById('v2-merch-grid');
    if (!grid) return;
    const list =
      state.merchFilter === 'ALL'
        ? DATA.products
        : DATA.products.filter((p) => p.category.toUpperCase() === state.merchFilter);

    grid.innerHTML = list
      .map((p) => {
        const skuIdx = DATA.products.indexOf(p) + 1;
        const sku = 'PA-M' + String(skuIdx).padStart(2, '0');
        const activeSize = state.selectedSizes[p.id];
        const statusCls =
          p.badgeType === 'soldout'
            ? 'is-soldout'
            : p.badgeType === 'limited'
            ? 'is-limited'
            : '';

        return `
          <article class="v2-merch-card" data-card-id="${p.id}">
            <div class="v2-merch-top">
              <span>${sku} // ${esc(p.category.toUpperCase())}</span>
              <span class="v2-status-pill ${statusCls}">${esc(p.badge || 'PROTOTYPE')}</span>
            </div>

            <button
              type="button"
              class="v2-merch-lightbox"
              data-inspect="${p.id}"
              aria-label="Inspect ${esc(p.name)}"
            >
              <img src="${imgPath(p.image)}" alt="${esc(p.name)}" loading="lazy" />
              <span class="v2-inspect-hint">INSPECT &nearr;</span>
            </button>

            <div class="v2-merch-body">
              <h3 class="v2-merch-title">${esc(p.name)}</h3>
              <p class="v2-merch-price">${formatIDR(p.price)}</p>

              <div class="v2-inline-sizes" role="group" aria-label="Pilih ukuran ${esc(p.name)}">
                ${p.sizes
                  .map(
                    (s) => `
                  <button
                    type="button"
                    class="v2-size-chip ${s.label === activeSize && s.inStock ? 'is-selected' : ''}"
                    data-card-size="${p.id}|${esc(s.label)}"
                    ${!s.inStock ? 'disabled' : ''}
                  >${esc(s.label)}</button>
                `
                  )
                  .join('')}
              </div>

              <div class="v2-card-cta-row">
                <button
                  type="button"
                  class="v2-card-add"
                  data-quick-add="${p.id}"
                  ${p.soldOut ? 'disabled' : ''}
                >${p.soldOut ? 'SOLD OUT' : '+ ADD TO BAG'}</button>
                <button
                  type="button"
                  class="v2-card-inspect-btn"
                  data-inspect="${p.id}"
                  title="Lihat spesifikasi & Size Guide"
                >INFO</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openProductInspect(productId) {
    const p = getProduct(productId);
    const body = document.getElementById('v2-product-dialog-body');
    const skuEl = document.getElementById('v2-pdp-sku');
    if (!p || !body) return;

    const skuIdx = DATA.products.indexOf(p) + 1;
    if (skuEl) skuEl.textContent = `SPECIMEN // PA-M${String(skuIdx).padStart(2, '0')}`;

    let chosenSize = state.selectedSizes[p.id];

    body.innerHTML = `
      <div class="v2-pdp-modal-grid">
        <div class="v2-pdp-stage">
          <img src="${imgPath(p.image)}" alt="${esc(p.name)}" />
        </div>
        <div>
          <span class="mono-index" style="margin-bottom:4px;">${esc(p.category)} &bull; ${esc(p.badge || 'Prototype')}</span>
          <h3 id="v2-pdp-title" style="margin:0 0 8px;font-family:var(--font-syne);font-size:22px;">${esc(p.name)}</h3>
          <p style="margin:0 0 14px;font-family:var(--font-mono);font-size:18px;color:var(--accent-orange);">${formatIDR(p.price)}</p>
          <p style="margin:0;font-size:14px;color:var(--ink-muted);">${esc(p.description)}</p>
          <ul class="v2-pdp-specs">
            ${p.specs.map((sp) => `<li>${esc(sp)}</li>`).join('')}
          </ul>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="mono-label">SELECT SIZE</span>
            <button type="button" class="v2-inline-link" style="background:none;border-top:0;border-left:0;border-right:0;padding:0 0 2px;" id="v2-open-sizechart">SIZE GUIDE</button>
          </div>
          <div class="v2-inline-sizes" style="margin-bottom:18px;" id="v2-modal-sizes">
            ${p.sizes
              .map(
                (s) => `
              <button
                type="button"
                class="v2-size-chip ${s.label === chosenSize && s.inStock ? 'is-selected' : ''}"
                data-m-size="${esc(s.label)}"
                ${!s.inStock ? 'disabled' : ''}
              >${esc(s.label)}</button>
            `
              )
              .join('')}
          </div>
          <button type="button" class="v2-btn-acid v2-btn-full" id="v2-modal-add" ${p.soldOut ? 'disabled' : ''}>
            ${p.soldOut ? 'SOLD OUT (ARCHIVAL PROTOTYPE)' : 'ADD TO SHOPPING BAG'}
          </button>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-m-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenSize = btn.getAttribute('data-m-size');
        state.selectedSizes[p.id] = chosenSize;
        body.querySelectorAll('[data-m-size]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        renderMerchGrid();
      });
    });

    document.getElementById('v2-open-sizechart')?.addEventListener('click', () => {
      openDialog('v2-size-dialog');
    });

    document.getElementById('v2-modal-add')?.addEventListener('click', () => {
      if (addToCart(p.id, chosenSize, 1)) {
        closeDialog('v2-product-dialog');
        openCart();
      }
    });

    openDialog('v2-product-dialog');
  }

  /* ------------------------------------------------------------------------
     03. Tour Ledger & Contacts
     ------------------------------------------------------------------------ */

  function renderTourLedger() {
    const el = document.getElementById('v2-tour-ledger');
    if (!el) return;
    el.innerHTML = DATA.tours
      .map(
        (t) => `
      <article class="v2-tour-item">
        <div>
          <div class="v2-tour-date">${esc(t.date)}</div>
          <span class="v2-tour-status">${esc(t.status)}</span>
        </div>
        <div>
          <h3 class="v2-tour-name">${esc(t.event)}</h3>
          <p class="v2-tour-venue">${esc(t.venue)}</p>
        </div>
        <div>
          <a
            href="${t.ctaUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="v2-tour-cta ${t.isUpcoming ? 'is-hot' : ''}"
          >${esc(t.ctaLabel)} &nearr;</a>
        </div>
      </article>
    `
      )
      .join('');
  }

  function renderContacts() {
    const el = document.getElementById('v2-contact-list');
    if (!el) return;
    el.innerHTML = DATA.band.contacts
      .map(
        (c) => `
      <a href="${c.href}" target="_blank" rel="noopener noreferrer" class="v2-contact-card">
        <div>
          <div class="mono-dim">${esc(c.role)}</div>
          <strong>${esc(c.name)}</strong>
        </div>
        <span>${esc(c.value)} &nearr;</span>
      </a>
    `
      )
      .join('');
  }

  /* ------------------------------------------------------------------------
     04. Shopping Bag & Checkout Simulation
     ------------------------------------------------------------------------ */

  function getTotals() {
    const subtotal = state.cart.reduce((sum, item) => {
      const p = getProduct(item.productId);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);
    const ship =
      DATA.shippingOptions.find((s) => s.id === state.shippingId) || DATA.shippingOptions[0];
    const shippingCost = subtotal > 0 ? ship.cost : 0;
    const hasPromo = (state.promoCode || '').trim().toUpperCase() === 'ANAKPAPA' && subtotal > 0;
    const discount = hasPromo ? Math.round(subtotal * 0.1) : 0;
    return {
      subtotal,
      ship,
      shippingCost,
      hasPromo,
      discount,
      total: Math.max(0, subtotal - discount + shippingCost)
    };
  }

  function syncCartCount() {
    const count = state.cart.reduce((sum, i) => sum + i.qty, 0);
    const badge = document.getElementById('v2-cart-count');
    const drawerCount = document.getElementById('v2-drawer-count');
    if (badge) badge.textContent = String(count);
    if (drawerCount) drawerCount.textContent = String(count);
  }

  function addToCart(productId, size, qty = 1) {
    const p = getProduct(productId);
    if (!p || p.soldOut) {
      toast('Item ini sedang Sold Out.');
      return false;
    }
    const existing = state.cart.find((i) => i.productId === productId && i.size === size);
    if (existing) existing.qty += qty;
    else state.cart.push({ productId, size, qty });

    saveJSON(CART_KEY, state.cart);
    syncCartCount();
    renderCartDrawer();
    toast(`+ ${p.name} (${size}) masuk ke Bag`);
    return true;
  }

  function updateQty(productId, size, delta) {
    const idx = state.cart.findIndex((i) => i.productId === productId && i.size === size);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveJSON(CART_KEY, state.cart);
    syncCartCount();
    renderCartDrawer();
  }

  function removeItem(productId, size) {
    state.cart = state.cart.filter((i) => !(i.productId === productId && i.size === size));
    saveJSON(CART_KEY, state.cart);
    syncCartCount();
    renderCartDrawer();
  }

  function renderCartDrawer() {
    const body = document.getElementById('v2-cart-items');
    const foot = document.getElementById('v2-cart-footer');
    if (!body || !foot) return;

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="v2-cart-empty">
          <h4>Bag Masih Kosong</h4>
          <p>Pilih ukuran langsung di katalog Prototype Merch dan klik "+ Add to Bag".</p>
        </div>
      `;
      foot.innerHTML = '';
      return;
    }

    const t = getTotals();

    body.innerHTML = state.cart
      .map((item) => {
        const p = getProduct(item.productId);
        if (!p) return '';
        return `
          <div class="v2-bag-row">
            <div class="v2-bag-thumb">
              <img src="${imgPath(p.image)}" alt="${esc(p.name)}" />
            </div>
            <div>
              <h4 class="v2-bag-name">${esc(p.name)}</h4>
              <div class="v2-bag-meta">SIZE: ${esc(item.size)}</div>
              <div class="v2-bag-controls">
                <div class="v2-qty-box">
                  <button type="button" data-bag-dec="${p.id}|${esc(item.size)}" aria-label="Kurangi">&minus;</button>
                  <span>${item.qty}</span>
                  <button type="button" data-bag-inc="${p.id}|${esc(item.size)}" aria-label="Tambah">+</button>
                </div>
                <span class="v2-bag-price">${formatIDR(p.price * item.qty)}</span>
              </div>
              <button type="button" class="v2-bag-remove" data-bag-rem="${p.id}|${esc(item.size)}">REMOVE</button>
            </div>
          </div>
        `;
      })
      .join('');

    foot.innerHTML = `
      <div class="v2-shipping-row">
        <select id="v2-ship-select" aria-label="Pilih kurir">
          ${DATA.shippingOptions
            .map(
              (o) =>
                `<option value="${o.id}" ${o.id === state.shippingId ? 'selected' : ''}>${esc(
                  o.label
                )} — ${formatIDR(o.cost)}</option>`
            )
            .join('')}
        </select>
      </div>
      <div class="v2-promo-row">
        <input type="text" id="v2-promo-input" value="${esc(state.promoCode)}" placeholder="PROMO: ANAKPAPA" aria-label="Kode promo" />
        <button type="button" id="v2-promo-apply">APPLY</button>
      </div>
      <div class="v2-sum-line"><span>Subtotal</span><span>${formatIDR(t.subtotal)}</span></div>
      <div class="v2-sum-line"><span>Estimasi Ongkir</span><span>${formatIDR(t.shippingCost)}</span></div>
      ${
        t.hasPromo
          ? `<div class="v2-sum-line is-discount"><span>Promo ANAKPAPA (10%)</span><span>&minus;${formatIDR(
              t.discount
            )}</span></div>`
          : ''
      }
      <div class="v2-sum-line is-total"><span>TOTAL</span><span>${formatIDR(t.total)}</span></div>
      <button type="button" class="v2-btn-acid v2-btn-full" id="v2-open-checkout">CHECKOUT (SIMULASI) &rarr;</button>
    `;

    document.getElementById('v2-ship-select')?.addEventListener('change', (e) => {
      state.shippingId = e.target.value;
      saveJSON(SHIP_KEY, state.shippingId);
      renderCartDrawer();
    });

    document.getElementById('v2-promo-apply')?.addEventListener('click', () => {
      const val = (document.getElementById('v2-promo-input')?.value || '').trim().toUpperCase();
      if (!val || val === 'ANAKPAPA') {
        state.promoCode = val;
        saveJSON(PROMO_KEY, val);
        if (val === 'ANAKPAPA') toast('Kode ANAKPAPA aktif (10% OFF)!');
        renderCartDrawer();
      } else {
        toast('Coba kode promo: ANAKPAPA');
      }
    });

    document.getElementById('v2-open-checkout')?.addEventListener('click', () => {
      closeCart();
      openCheckoutModal();
    });
  }

  function openCheckoutModal() {
    const body = document.getElementById('v2-checkout-dialog-body');
    if (!body || state.cart.length === 0) return;
    const t = getTotals();

    body.innerHTML = `
      <p class="v2-modal-note">Mode simulasi — tidak ada pembayaran nyata. Isi data singkat untuk mencetak bukti pesanan bergaya <em>concert ticket stub</em>.</p>
      <div style="border:1px solid var(--border-hair);padding:14px;margin-bottom:18px;background:#0c0a09;">
        ${state.cart
          .map((i) => {
            const p = getProduct(i.productId);
            return `<div class="v2-sum-line"><span>${esc(p.name)} (${esc(i.size)}) &times;${
              i.qty
            }</span><span>${formatIDR(p.price * i.qty)}</span></div>`;
          })
          .join('')}
        <div class="v2-sum-line is-total" style="margin-bottom:0;"><span>TOTAL SIMULASI</span><span>${formatIDR(
          t.total
        )}</span></div>
      </div>
      <form id="v2-sim-checkout">
        <div class="v2-field-row">
          <div class="v2-field">
            <label for="v2-co-name">NAMA LENGKAP</label>
            <input type="text" id="v2-co-name" name="name" required placeholder="Nama penerima" />
          </div>
          <div class="v2-field">
            <label for="v2-co-wa">WHATSAPP</label>
            <input type="tel" id="v2-co-wa" name="phone" required placeholder="0812-xxxx-xxxx" />
          </div>
        </div>
        <div class="v2-field">
          <label for="v2-co-addr">ALAMAT &amp; KOTA</label>
          <input type="text" id="v2-co-addr" name="address" required placeholder="Jl. Kemang Raya, Jakarta Selatan" />
        </div>
        <div class="v2-field">
          <label for="v2-co-pay">METODE BAYAR (SIMULASI)</label>
          <select id="v2-co-pay" name="payment">
            <option value="QRIS (Simulasi)">QRIS (Simulasi)</option>
            <option value="BCA Virtual Account (Simulasi)">BCA Virtual Account (Simulasi)</option>
            <option value="GoPay / OVO (Simulasi)">GoPay / OVO (Simulasi)</option>
          </select>
        </div>
        <button type="submit" class="v2-btn-acid v2-btn-full">KONFIRMASI PESANAN SIMULASI</button>
      </form>
    `;

    document.getElementById('v2-sim-checkout')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const orderId = 'PA-V2-' + String(Math.floor(1000 + Math.random() * 9000));
      const itemsText = state.cart.map((i) => {
        const p = getProduct(i.productId);
        return `${p.name} (${i.size}) x${i.qty}`;
      });

      const name = String(fd.get('name') || '');
      const address = String(fd.get('address') || '');
      const payment = String(fd.get('payment') || '');

      state.cart = [];
      state.promoCode = '';
      saveJSON(CART_KEY, state.cart);
      saveJSON(PROMO_KEY, '');
      syncCartCount();
      renderCartDrawer();

      const waMsg = encodeURIComponent(
        `Halo Papa Acid! Simulasi Order ${orderId}\nNama: ${name}\nItem: ${itemsText.join(
          ', '
        )}\nTotal: ${formatIDR(t.total)}`
      );

      body.innerHTML = `
        <div class="v2-ticket-stub">
          <span class="mono-index">ADMIT ONE // MERCH ORDER RECEIPT</span>
          <h3 style="margin:0;font-family:var(--font-syne);font-size:22px;">SIMULASI BERHASIL</h3>
          <div class="v2-ticket-code">${orderId}</div>
          <div class="v2-ticket-lines">
            <p><strong>BUYER:</strong> ${esc(name)}</p>
            <p><strong>ITEMS:</strong> ${esc(itemsText.join(', '))}</p>
            <p><strong>SHIPPING:</strong> ${esc(t.ship.label)} (${esc(address)})</p>
            <p><strong>PAYMENT:</strong> ${esc(payment)}</p>
            <p style="margin-bottom:0;color:var(--accent-orange);"><strong>TOTAL:</strong> ${formatIDR(
              t.total
            )}</p>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a href="https://api.whatsapp.com/send?phone=6285123936899&text=${waMsg}" target="_blank" rel="noopener noreferrer" class="v2-btn-acid">KIRIM KE WHATSAPP &nearr;</a>
            <button type="button" class="v2-btn-ghost" data-close-v2-dialog="v2-checkout-dialog">SELESAI</button>
          </div>
        </div>
      `;
    });

    openDialog('v2-checkout-dialog');
  }

  /* ------------------------------------------------------------------------
     Drawers & Dialogs Helpers
     ------------------------------------------------------------------------ */

  function openMobile() {
    const d = document.getElementById('v2-mobile-drawer');
    const b = document.getElementById('v2-mobile-backdrop');
    if (!d || !b) return;
    b.hidden = false;
    requestAnimationFrame(() => {
      b.classList.add('is-open');
      d.classList.add('is-open');
    });
    d.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeMobile() {
    const d = document.getElementById('v2-mobile-drawer');
    const b = document.getElementById('v2-mobile-backdrop');
    if (!d || !b) return;
    d.classList.remove('is-open');
    b.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!d.classList.contains('is-open')) b.hidden = true;
    }, 240);
  }

  function openCart() {
    renderCartDrawer();
    const d = document.getElementById('v2-cart-drawer');
    const b = document.getElementById('v2-cart-backdrop');
    if (!d || !b) return;
    b.hidden = false;
    requestAnimationFrame(() => {
      b.classList.add('is-open');
      d.classList.add('is-open');
    });
    d.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
  }

  function closeCart() {
    const d = document.getElementById('v2-cart-drawer');
    const b = document.getElementById('v2-cart-backdrop');
    if (!d || !b) return;
    d.classList.remove('is-open');
    b.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!d.classList.contains('is-open')) b.hidden = true;
    }, 240);
  }

  function openDialog(id) {
    const el = document.getElementById(id);
    if (el && typeof el.showModal === 'function' && !el.open) el.showModal();
  }

  function closeDialog(id) {
    const el = document.getElementById(id);
    if (el && el.open) el.close();
  }

  /* ------------------------------------------------------------------------
     Global Event Delegation
     ------------------------------------------------------------------------ */

  function bindEvents() {
    document.getElementById('v2-menu-open')?.addEventListener('click', openMobile);
    document.getElementById('v2-menu-close')?.addEventListener('click', closeMobile);
    document.getElementById('v2-mobile-backdrop')?.addEventListener('click', closeMobile);
    document.querySelectorAll('[data-close-mobile]').forEach((a) => {
      a.addEventListener('click', closeMobile);
    });

    document.getElementById('v2-cart-open')?.addEventListener('click', openCart);
    document.getElementById('v2-cart-close')?.addEventListener('click', closeCart);
    document.getElementById('v2-cart-backdrop')?.addEventListener('click', closeCart);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobile();
        closeCart();
      }
    });

    document.querySelectorAll('dialog.v2-dialog').forEach((dlg) => {
      dlg.addEventListener('click', (e) => {
        const r = dlg.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          dlg.close();
        }
      });
    });

    document.addEventListener('click', (e) => {
      const closeDlg = e.target.closest('[data-close-v2-dialog]');
      if (closeDlg) {
        closeDialog(closeDlg.getAttribute('data-close-v2-dialog'));
        return;
      }

      const sizeBtn = e.target.closest('[data-card-size]');
      if (sizeBtn) {
        const [pid, sz] = sizeBtn.getAttribute('data-card-size').split('|');
        state.selectedSizes[pid] = sz;
        const card = sizeBtn.closest('.v2-merch-card');
        card?.querySelectorAll('[data-card-size]').forEach((b) => b.classList.remove('is-selected'));
        sizeBtn.classList.add('is-selected');
        return;
      }

      const addBtn = e.target.closest('[data-quick-add]');
      if (addBtn) {
        const pid = addBtn.getAttribute('data-quick-add');
        if (addToCart(pid, state.selectedSizes[pid], 1)) {
          openCart();
        }
        return;
      }

      const inspectBtn = e.target.closest('[data-inspect]');
      if (inspectBtn) {
        openProductInspect(inspectBtn.getAttribute('data-inspect'));
        return;
      }

      const inc = e.target.closest('[data-bag-inc]');
      if (inc) {
        const [pid, sz] = inc.getAttribute('data-bag-inc').split('|');
        updateQty(pid, sz, 1);
        return;
      }

      const dec = e.target.closest('[data-bag-dec]');
      if (dec) {
        const [pid, sz] = dec.getAttribute('data-bag-dec').split('|');
        updateQty(pid, sz, -1);
        return;
      }

      const rem = e.target.closest('[data-bag-rem]');
      if (rem) {
        const [pid, sz] = rem.getAttribute('data-bag-rem').split('|');
        removeItem(pid, sz);
      }
    });

    document.getElementById('v2-contact-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const status = document.getElementById('v2-contact-status');
      if (status) {
        status.hidden = false;
        status.innerHTML = `<strong>Pesan terkirim (Simulasi)!</strong> Terima kasih <strong>${esc(
          fd.get('name')
        )}</strong>, inquiry <em>${esc(fd.get('topic'))}</em> sudah tercatat.`;
      }
      toast('Inquiry booking berhasil dikirim (Simulasi).');
      e.target.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderReleaseTabs();
    renderListeningStage();
    renderVideos();
    renderMerchFilters();
    renderMerchGrid();
    renderTourLedger();
    renderContacts();
    syncCartCount();
    renderCartDrawer();
    bindEvents();
  });
})();
