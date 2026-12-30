/* Lilac Boutique (ليلاك بوتيك) — Interactive Storefront Logic */
(function () {
  'use strict';

  const DATA = window.LILAC_DATA;
  const STORAGE_KEY = 'lilac_boutique_state_v1';

  const defaultState = {
    theme: 'light',
    currency: 'SAR',
    dualCurrency: true,
    activeView: 'home',
    activeCategory: 'all',
    searchQuery: '',
    sortBy: 'popular',
    onlyDiscounted: false,
    maxPriceSar: 400,
    favorites: ['perfume-lilac', 'abaya-lilac'],
    cart: [], // { key, type:'product'|'bundle', id, title, image, optionLabel, unitPriceSar, oldPriceSar, qty }
    giftWrap: false,
    couponCode: '',
    orders: DATA.sampleOrders.slice(),
    reviews: JSON.parse(JSON.stringify(DATA.initialReviews)),
    notifRead: false,
    orderSeq: 1002,
    profileTab: 'orders'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign({}, defaultState, parsed, {
        activeView: 'home',
        searchQuery: ''
      });
    } catch (e) {
      return Object.assign({}, defaultState);
    }
  }

  let state = loadState();
  let toastTimer = null;
  let activeProduct = null;
  let selectedOptIdx = 0;
  let detailQty = 1;
  let reviewDraftRating = 5;
  let checkoutPayment = 'الدفع عند الاستلام';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        currency: state.currency,
        dualCurrency: state.dualCurrency,
        favorites: state.favorites,
        cart: state.cart,
        giftWrap: state.giftWrap,
        couponCode: state.couponCode,
        orders: state.orders,
        reviews: state.reviews,
        notifRead: state.notifRead,
        orderSeq: state.orderSeq
      }));
    } catch (e) {}
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveImg(path) {
    if (window.LILAC_EMBED_IMAGES && window.LILAC_EMBED_IMAGES[path]) {
      return window.LILAC_EMBED_IMAGES[path];
    }
    return path;
  }

  function formatMoney(sarAmount, currencyCode) {
    const code = currencyCode || state.currency;
    const info = DATA.brand.rates[code] || DATA.brand.rates.SAR;
    const val = sarAmount * info.factor;
    const formatted = info.decimals > 0
      ? val.toFixed(info.decimals)
      : Math.round(val).toLocaleString('en-US');
    return code === 'USD' ? `$${formatted}` : `${formatted} ${info.symbol}`;
  }

  function formatAltMoney(sarAmount) {
    if (!state.dualCurrency) return '';
    const altCode = state.currency === 'SAR' ? 'YER' : 'SAR';
    return `≈ ${formatMoney(sarAmount, altCode)}`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    if (window.AndroidBridge && typeof window.AndroidBridge.setBarTheme === 'function') {
      try { window.AndroidBridge.setBarTheme(state.theme === 'dark'); } catch (e) {}
    }
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.innerHTML = state.theme === 'dark'
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
    const currPill = document.getElementById('currencyBtn');
    if (currPill) currPill.textContent = DATA.brand.rates[state.currency].symbol;
    const shipThr = document.getElementById('promoShipThreshold');
    if (shipThr) shipThr.textContent = formatMoney(DATA.brand.freeShippingSar);
    const notifDot = document.getElementById('notifDot');
    if (notifDot) notifDot.style.display = state.notifRead ? 'none' : 'block';
  }

  function updateNavBadges() {
    const cartCount = state.cart.reduce((s, it) => s + it.qty, 0);
    const favCount = state.favorites.length;
    const cBadge = document.getElementById('navCartBadge');
    const fBadge = document.getElementById('navFavBadge');
    if (cBadge) {
      cBadge.textContent = cartCount;
      cBadge.classList.toggle('visible', cartCount > 0);
    }
    if (fBadge) {
      fBadge.textContent = favCount;
      fBadge.classList.toggle('visible', favCount > 0);
    }
  }

  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    if (viewName === 'cart') renderCart();
    if (viewName === 'wishlist') renderWishlist();
    if (viewName === 'profile') renderProfile();
    if (viewName === 'categories') renderCategoriesShowcase();
    if (viewName === 'home') {
      renderBundles();
      renderProducts();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = DATA.products.filter(p => {
      if (state.activeCategory !== 'all' && p.category !== state.activeCategory) return false;
      if (state.onlyDiscounted && !p.oldPriceSar) return false;
      if (p.priceSar > state.maxPriceSar) return false;
      if (!q) return true;
      const hay = [p.title, p.subtitle, p.description, ...(p.tags || []), ...(p.notes || [])].join(' ').toLowerCase();
      return hay.includes(q);
    });

    if (state.sortBy === 'price-asc') list.sort((a, b) => a.priceSar - b.priceSar);
    else if (state.sortBy === 'price-desc') list.sort((a, b) => b.priceSar - a.priceSar);
    else if (state.sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => b.reviewsCount - a.reviewsCount);

    return list;
  }

  function renderCategoryPills() {
    const el = document.getElementById('categoryStrip');
    if (!el) return;
    el.innerHTML = DATA.categories.map(cat => `
      <button type="button" class="cat-pill ${state.activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
        ${escapeHtml(cat.label)}
      </button>
    `).join('');
    el.querySelectorAll('.cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.dataset.cat;
        renderCategoryPills();
        renderProducts();
      });
    });
  }

  function computeBundlePrices(bundle) {
    const items = bundle.itemIds.map(id => DATA.products.find(p => p.id === id)).filter(Boolean);
    const orig = items.reduce((s, p) => s + p.priceSar, 0);
    const discounted = Math.round(orig * (1 - bundle.discountPct / 100));
    return { orig, discounted, items };
  }

  function renderBundles() {
    const el = document.getElementById('bundleStrip');
    if (!el) return;
    el.innerHTML = DATA.bundles.map(b => {
      const { orig, discounted } = computeBundlePrices(b);
      const thumbsHtml = b.thumbs.map(t => `<img src="${resolveImg(t)}" alt="">`).join('');
      return `
        <article class="bundle-card">
          <div class="bundle-top">
            <div class="bundle-thumbs">${thumbsHtml}</div>
            <div class="bundle-info">
              <span class="bundle-badge">وفّري ${b.discountPct}%</span>
              <h3 class="bundle-title">${escapeHtml(b.title)}</h3>
              <div class="bundle-items">${escapeHtml(b.subtitle)}</div>
            </div>
          </div>
          <div class="bundle-footer">
            <div>
              <div class="price-wrap">
                <span class="price-now">${formatMoney(discounted)}</span>
                <span class="price-old">${formatMoney(orig)}</span>
              </div>
              <span class="price-alt">${formatAltMoney(discounted)}</span>
            </div>
            <button type="button" class="btn-primary btn-sm" data-add-bundle="${b.id}">أضيفي الباقة</button>
          </div>
        </article>
      `;
    }).join('');

    el.querySelectorAll('[data-add-bundle]').forEach(btn => {
      btn.addEventListener('click', () => addBundleToCart(btn.dataset.addBundle));
    });
  }

  function buildProductCardHtml(p) {
    const isFav = state.favorites.includes(p.id);
    const badgeClass = p.badgeType === 'sale' ? 'sale' : (p.badgeType === 'luxury' ? 'luxury' : '');
    const swatches = (p.options || []).filter(o => o.color).slice(0, 4);
    const swatchHtml = swatches.length
      ? swatches.map(o => `<span class="swatch-dot" style="background:${o.color}" title="${escapeHtml(o.label)}"></span>`).join('')
      : `<span class="muted-sm" style="font-size:0.7rem">${escapeHtml(p.subtitle)}</span>`;

    return `
      <article class="product-card" data-product="${p.id}">
        <div class="product-media">
          <img src="${resolveImg(p.image)}" alt="${escapeHtml(p.title)}">
          ${p.badge ? `<span class="card-badge ${badgeClass}">${escapeHtml(p.badge)}</span>` : ''}
          <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav="${p.id}" aria-label="إضافة إلى المفضلة">
            <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${escapeHtml((DATA.categories.find(c => c.id === p.category) || {}).label || '')}</span>
            <span class="rating-chip">★ ${p.rating.toFixed(1)}</span>
          </div>
          <h3 class="product-title">${escapeHtml(p.title)}</h3>
          <div class="swatch-row">${swatchHtml}</div>
          <div class="product-foot">
            <div>
              <div class="price-wrap">
                <span class="price-now">${formatMoney(p.priceSar)}</span>
                ${p.oldPriceSar ? `<span class="price-old">${formatMoney(p.oldPriceSar)}</span>` : ''}
              </div>
              <span class="price-alt">${formatAltMoney(p.priceSar)}</span>
            </div>
            <button type="button" class="add-mini-btn" data-quick-add="${p.id}" aria-label="أضيفي للسلة">+</button>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardEvents(container) {
    container.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-fav]') || e.target.closest('[data-quick-add]')) return;
        openProductDetail(card.dataset.product);
      });
    });
    container.querySelectorAll('[data-fav]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(btn.dataset.fav);
      });
    });
    container.querySelectorAll('[data-quick-add]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = DATA.products.find(x => x.id === btn.dataset.quickAdd);
        if (!p) return;
        const defaultIdx = Math.max(0, p.options.findIndex(o => (o.deltaSar || 0) === 0));
        addProductToCart(p, defaultIdx, 1);
      });
    });
  }

  function renderProducts() {
    const grid = document.getElementById('productGrid');
    const countEl = document.getElementById('resultsCount');
    const filterBtn = document.getElementById('filterOpenBtn');
    if (!grid) return;

    const hasFilter = state.sortBy !== 'popular' || state.onlyDiscounted || state.maxPriceSar < 400;
    if (filterBtn) filterBtn.classList.toggle('has-filter', hasFilter);

    const list = getFilteredProducts();
    if (countEl) countEl.textContent = `${list.length} منتج`;

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>لم نجد منتجات مطابقة</h3>
          <p>جرّبي البحث بكلمة أخرى أو إعادة ضبط الفلاتر.</p>
          <button type="button" class="btn-soft" id="resetSearchBtn">إعادة ضبط البحث</button>
        </div>
      `;
      const rb = document.getElementById('resetSearchBtn');
      if (rb) rb.addEventListener('click', () => {
        state.searchQuery = '';
        state.activeCategory = 'all';
        state.onlyDiscounted = false;
        state.maxPriceSar = 400;
        const inp = document.getElementById('searchInput');
        if (inp) inp.value = '';
        document.getElementById('searchClearBtn').classList.remove('visible');
        renderCategoryPills();
        renderProducts();
      });
      return;
    }

    grid.innerHTML = list.map(buildProductCardHtml).join('');
    bindCardEvents(grid);
  }

  function renderCategoriesShowcase() {
    const el = document.getElementById('categoriesShowcase');
    if (!el) return;
    el.innerHTML = DATA.categories.filter(c => c.id !== 'all').map(cat => {
      const cnt = DATA.products.filter(p => p.category === cat.id).length;
      return `
        <article class="cat-showcase-card" data-open-cat="${cat.id}">
          <img src="${resolveImg(cat.image)}" alt="${escapeHtml(cat.label)}">
          <div class="cat-showcase-overlay">
            <h3 class="cat-showcase-title">${escapeHtml(cat.label)}</h3>
            <span class="cat-showcase-count">${cnt} منتجات مختارة</span>
          </div>
        </article>
      `;
    }).join('');

    el.querySelectorAll('[data-open-cat]').forEach(card => {
      card.addEventListener('click', () => {
        state.activeCategory = card.dataset.openCat;
        renderCategoryPills();
        switchView('home');
      });
    });
  }

  function toggleFavorite(id) {
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast('تمت الإزالة من المفضلة');
    } else {
      state.favorites.push(id);
      showToast('أُضيف إلى مفضلتكِ 💜');
    }
    saveState();
    updateNavBadges();
    renderProducts();
    if (state.activeView === 'wishlist') renderWishlist();
  }

  function addProductToCart(product, optIdx, qty) {
    const opt = (product.options && product.options[optIdx]) || { label: '', deltaSar: 0 };
    const unitPrice = product.priceSar + (opt.deltaSar || 0);
    const key = `p:${product.id}:${opt.label}`;
    const existing = state.cart.find(it => it.key === key);
    if (existing) existing.qty += qty;
    else {
      state.cart.push({
        key,
        type: 'product',
        id: product.id,
        title: product.title,
        image: product.image,
        optionLabel: opt.label,
        unitPriceSar: unitPrice,
        qty
      });
    }
    saveState();
    updateNavBadges();
    showToast(`أُضيف «${product.title}» إلى الحقيبة`);
  }

  function addBundleToCart(bundleId) {
    const bundle = DATA.bundles.find(b => b.id === bundleId);
    if (!bundle) return;
    const { discounted } = computeBundlePrices(bundle);
    const key = `b:${bundle.id}`;
    const existing = state.cart.find(it => it.key === key);
    if (existing) existing.qty += 1;
    else {
      state.cart.push({
        key,
        type: 'bundle',
        id: bundle.id,
        title: bundle.title,
        image: bundle.thumbs[0],
        optionLabel: `باقة متكاملة · وفّرتِ ${bundle.discountPct}%`,
        unitPriceSar: discounted,
        qty: 1
      });
    }
    saveState();
    updateNavBadges();
    showToast(`أُضيفت «${bundle.title}» مع الخصم 💜`);
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((s, it) => s + it.unitPriceSar * it.qty, 0);
    const wrapFee = (state.giftWrap && state.cart.length > 0) ? DATA.brand.giftWrapFeeSar : 0;
    let discount = 0;
    let appliedCoupon = null;
    if (state.couponCode && DATA.coupons[state.couponCode]) {
      const c = DATA.coupons[state.couponCode];
      if (subtotal >= c.minSar) {
        discount = Math.round(subtotal * (c.pct / 100));
        appliedCoupon = Object.assign({ code: state.couponCode }, c);
      }
    }
    const shipping = (state.cart.length === 0 || subtotal >= DATA.brand.freeShippingSar)
      ? 0 : DATA.brand.shippingFeeSar;
    const total = Math.max(0, subtotal - discount + wrapFee + shipping);
    return { subtotal, wrapFee, discount, shipping, total, appliedCoupon };
  }

  function renderCart() {
    const wrap = document.getElementById('cartContainer');
    if (!wrap) return;

    if (!state.cart.length) {
      wrap.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          </div>
          <h3>حقيبة التسوق فارغة حالياً</h3>
          <p>تصفحي تشكيلتنا الناعمة من العطور والعناية والعبايات وأضيفي لمساتكِ المفضلة.</p>
          <button type="button" class="btn-primary" id="shopNowEmptyBtn">تسوّقي الآن</button>
        </div>
      `;
      document.getElementById('shopNowEmptyBtn').addEventListener('click', () => switchView('home'));
      return;
    }

    const { subtotal, wrapFee, discount, shipping, total, appliedCoupon } = getCartTotals();
    const freeLeft = Math.max(0, DATA.brand.freeShippingSar - subtotal);
    const pct = Math.min(100, (subtotal / DATA.brand.freeShippingSar) * 100);

    const itemsHtml = state.cart.map(it => `
      <div class="cart-item" data-key="${escapeHtml(it.key)}">
        <img src="${resolveImg(it.image)}" alt="${escapeHtml(it.title)}">
        <div class="cart-item-info">
          <h4 class="cart-item-title">${escapeHtml(it.title)}</h4>
          <span class="cart-item-variant">${escapeHtml(it.optionLabel)}</span>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qty-delta="-1">−</button>
              <span class="qty-val">${it.qty}</span>
              <button type="button" class="qty-btn" data-qty-delta="1">+</button>
            </div>
            <div style="text-align:left">
              <div class="price-now">${formatMoney(it.unitPriceSar * it.qty)}</div>
              <button type="button" class="remove-btn" data-remove="1">حذف</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    wrap.innerHTML = `
      <div class="ship-bar-card">
        <div class="ship-bar-label">
          ${freeLeft > 0
            ? `أضيفي بقيمة ${formatMoney(freeLeft)} للحصول على <strong>توصيل مجاني</strong> 🎀`
            : `مبروكِ! طلبكِ مؤهّل لـ <strong>التوصيل المجاني</strong> ✨`}
        </div>
        <div class="ship-track"><div class="ship-fill" style="width:${pct}%"></div></div>
      </div>

      <div class="cart-layout">
        <div class="surface-card">
          ${itemsHtml}
          <div class="toggle-row">
            <div>
              <p class="toggle-title">تغليف هدايا ليلاك فاخر 🎁</p>
              <p class="toggle-sub">صندوق لؤلؤي + شريط ساتان لافندر + بطاقة إهداء (+${formatMoney(DATA.brand.giftWrapFeeSar)})</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="giftWrapToggle" ${state.giftWrap ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>
        </div>

        <div class="surface-card">
          <h3 class="sheet-title" style="margin-bottom:10px;">ملخص الطلب وكوبون الخصم</h3>
          <div class="coupon-row">
            <input type="text" id="couponInput" class="field-input" placeholder="أدخلي كود الخصم (مثال: LILAC10)" value="${escapeHtml(state.couponCode)}" style="text-transform:uppercase">
            <button type="button" class="btn-soft" id="applyCouponBtn" style="flex-shrink:0">تطبيق</button>
          </div>
          <div class="coupon-hints">
            ${Object.keys(DATA.coupons).map(code => `<button type="button" class="hint-chip" data-pick-coupon="${code}">${code} (−${DATA.coupons[code].pct}%)</button>`).join('')}
          </div>

          <div class="summary-line"><span>المجموع الفرعي</span><span>${formatMoney(subtotal)}</span></div>
          ${appliedCoupon ? `<div class="summary-line discount"><span>خصم (${appliedCoupon.code})</span><span>−${formatMoney(discount)}</span></div>` : ''}
          ${wrapFee ? `<div class="summary-line"><span>تغليف الهدايا الفاخر</span><span>${formatMoney(wrapFee)}</span></div>` : ''}
          <div class="summary-line"><span>التوصيل</span><span>${shipping === 0 ? 'مجاني' : formatMoney(shipping)}</span></div>
          <div class="summary-total">
            <span>الإجمالي النهائي</span>
            <div style="text-align:left">
              <div>${formatMoney(total)}</div>
              <span class="price-alt">${formatAltMoney(total)}</span>
            </div>
          </div>
          <button type="button" class="btn-primary btn-lg mt-16" id="openCheckoutBtn">إتمام الطلب الآن</button>
        </div>
      </div>
    `;

    wrap.querySelectorAll('.cart-item').forEach(row => {
      const key = row.dataset.key;
      row.querySelectorAll('[data-qty-delta]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = state.cart.find(x => x.key === key);
          if (!item) return;
          item.qty += parseInt(btn.dataset.qtyDelta, 10);
          if (item.qty <= 0) state.cart = state.cart.filter(x => x.key !== key);
          saveState(); updateNavBadges(); renderCart();
        });
      });
      row.querySelector('[data-remove]').addEventListener('click', () => {
        state.cart = state.cart.filter(x => x.key !== key);
        saveState(); updateNavBadges(); renderCart();
      });
    });

    document.getElementById('giftWrapToggle').addEventListener('change', (e) => {
      state.giftWrap = e.target.checked;
      saveState(); renderCart();
    });

    document.getElementById('applyCouponBtn').addEventListener('click', () => {
      const code = document.getElementById('couponInput').value.trim().toUpperCase();
      applyCoupon(code);
    });

    wrap.querySelectorAll('[data-pick-coupon]').forEach(chip => {
      chip.addEventListener('click', () => applyCoupon(chip.dataset.pickCoupon));
    });

    document.getElementById('openCheckoutBtn').addEventListener('click', openCheckoutSheet);
  }

  function applyCoupon(code) {
    if (!code) {
      state.couponCode = '';
      saveState(); renderCart();
      return;
    }
    const c = DATA.coupons[code];
    if (!c) {
      showToast('كود الخصم غير صحيح — جرّبي LILAC10');
      return;
    }
    const subtotal = state.cart.reduce((s, it) => s + it.unitPriceSar * it.qty, 0);
    if (subtotal < c.minSar) {
      showToast(`الحد الأدنى لهذا الكود ${formatMoney(c.minSar)}`);
      return;
    }
    state.couponCode = code;
    saveState(); renderCart();
    showToast(`تم تفعيل خصم ${c.pct}% بنجاح! 💜`);
  }

  function renderWishlist() {
    const el = document.getElementById('wishlistContainer');
    if (!el) return;
    const favProducts = DATA.products.filter(p => state.favorites.includes(p.id));
    if (!favProducts.length) {
      el.innerHTML = `
        <div class="empty-state">
          <h3>قائمة مفضلتكِ فارغة</h3>
          <p>اضغطي على أيقونة القلب لحفظ القطع التي أعجبتكِ للرجوع إليها لاحقاً.</p>
          <button type="button" class="btn-soft" id="wishExploreBtn">استكشفي المتجر</button>
        </div>
      `;
      document.getElementById('wishExploreBtn').addEventListener('click', () => switchView('home'));
      return;
    }
    el.innerHTML = `<div class="product-grid">${favProducts.map(buildProductCardHtml).join('')}</div>`;
    bindCardEvents(el);
  }

  function renderProfile() {
    const el = document.getElementById('profileContainer');
    if (!el) return;
    const totalPoints = 120 + state.orders.reduce((s, o) => s + Math.round(o.totalSar / 5), 0);

    const ordersHtml = state.orders.map(o => {
      const steps = ['تم الاستلام', 'قيد التجهيز', 'مع المندوبة', 'تم التوصيل'];
      return `
        <div class="order-card">
          <div class="order-head">
            <div>
              <div class="order-id">${escapeHtml(o.id)} ${o.isSample ? '<span class="muted-sm">(نموذج)</span>' : ''}</div>
              <div class="order-date">${escapeHtml(o.date)} · ${escapeHtml(o.payment)}</div>
            </div>
            <span class="status-pill ${o.statusIndex >= 3 ? 'delivered' : ''}">${escapeHtml(o.statusLabel)}</span>
          </div>
          <div class="stepper">
            ${steps.map((lbl, i) => `
              <div class="step-node ${i <= o.statusIndex ? 'done' : ''}">
                <div class="step-dot">${i <= o.statusIndex ? '✓' : i + 1}</div>
                <div>${lbl}</div>
              </div>
            `).join('')}
          </div>
          <div style="font-size:0.8rem; color:var(--ink-secondary); border-top:1px solid var(--border); padding-top:8px;">
            ${o.items.map(it => `<div style="display:flex;justify-content:space-between;margin:2px 0;"><span>${escapeHtml(it.title)} × ${it.qty}</span><strong>${formatMoney(it.priceSar * it.qty)}</strong></div>`).join('')}
            <div style="display:flex;justify-content:space-between;margin-top:8px;color:var(--lavender-900);font-weight:800;">
              <span>الإجمالي</span><span>${formatMoney(o.totalSar)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const settingsHtml = `
      <div class="menu-list">
        <button type="button" class="menu-item" id="profCurrencyBtn">
          <span class="menu-item-right">
            <span class="menu-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2.5 0 0 0-5 0c0 2.5 5 1.5 5 4a2.5 2.5 0 0 1-5 0M12 6v12"/></svg></span>
            <span>العملة الأساسية</span>
          </span>
          <span class="menu-val">${DATA.brand.rates[state.currency].label} (${DATA.brand.rates[state.currency].symbol})</span>
        </button>

        <div class="menu-item" style="cursor:default;">
          <span class="menu-item-right">
            <span class="menu-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg></span>
            <span>عرض عملتين معاً</span>
          </span>
          <label class="switch">
            <input type="checkbox" id="dualCurrToggle" ${state.dualCurrency ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </div>

        <button type="button" class="menu-item" id="profThemeBtn">
          <span class="menu-item-right">
            <span class="menu-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></span>
            <span>المظهر</span>
          </span>
          <span class="menu-val">${state.theme === 'dark' ? 'مخملي ليلي' : 'لؤلؤي ناعم'}</span>
        </button>

        <button type="button" class="menu-item" id="profPolicyBtn">
          <span class="menu-item-right">
            <span class="menu-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span>
            <span>الاستبدال والشحن والخصوصية</span>
          </span>
          <span class="menu-val">عرض</span>
        </button>

        <button type="button" class="menu-item" id="profContactBtn">
          <span class="menu-item-right">
            <span class="menu-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></span>
            <span>تواصلي معنا عبر واتساب</span>
          </span>
          <span class="menu-val">دعم فوري</span>
        </button>
      </div>
    `;

    el.innerHTML = `
      <div class="member-card">
        <span class="member-tier">نادي ليلاك اللؤلؤي</span>
        <h2 class="member-name">أهلاً بكِ يا جميلة 💜</h2>
        <p class="member-sub">كل طلب يمنحكِ نقاط ولاء وهدايا موسمية حصرية</p>
        <div class="member-stats">
          <div><div class="member-stat-val">${totalPoints}</div><div class="member-stat-lbl">نقطة ولاء</div></div>
          <div><div class="member-stat-val">${state.orders.length}</div><div class="member-stat-lbl">الطلبات</div></div>
          <div><div class="member-stat-val">${state.favorites.length}</div><div class="member-stat-lbl">المفضلة</div></div>
        </div>
      </div>

      <div class="profile-tabs">
        <button type="button" class="tab-chip ${state.profileTab === 'orders' ? 'active' : ''}" data-ptab="orders">طلباتي والتتبع</button>
        <button type="button" class="tab-chip ${state.profileTab === 'settings' ? 'active' : ''}" data-ptab="settings">التفضيلات والدعم</button>
      </div>

      ${state.profileTab === 'orders' ? ordersHtml : settingsHtml}
    `;

    el.querySelectorAll('[data-ptab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.profileTab = btn.dataset.ptab;
        renderProfile();
      });
    });

    const currBtn = document.getElementById('profCurrencyBtn');
    if (currBtn) currBtn.addEventListener('click', cycleCurrency);
    const dualTog = document.getElementById('dualCurrToggle');
    if (dualTog) dualTog.addEventListener('change', (e) => {
      state.dualCurrency = e.target.checked;
      saveState(); renderBundles(); renderProducts();
    });
    const thBtn = document.getElementById('profThemeBtn');
    if (thBtn) thBtn.addEventListener('click', () => { toggleTheme(); renderProfile(); });
    const polBtn = document.getElementById('profPolicyBtn');
    if (polBtn) polBtn.addEventListener('click', openPoliciesSheet);
    const cBtn = document.getElementById('profContactBtn');
    if (cBtn) cBtn.addEventListener('click', () => openExternalUrl(`https://wa.me/${DATA.brand.whatsapp}?text=${encodeURIComponent('مرحباً ليلاك بوتيك، أود الاستفسار عن المنتجات')}`));
  }

  /* Sheets Management */
  function openSheet(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeSheet(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function closeAllSheets() {
    document.querySelectorAll('.sheet-backdrop.open').forEach(el => el.classList.remove('open'));
    document.getElementById('lightbox').classList.remove('open');
  }

  window.closeActiveOverlay = function () {
    const lb = document.getElementById('lightbox');
    if (lb && lb.classList.contains('open')) {
      lb.classList.remove('open');
      return true;
    }
    const open = document.querySelectorAll('.sheet-backdrop.open');
    if (open.length) {
      open[open.length - 1].classList.remove('open');
      return true;
    }
    if (state.activeView !== 'home') {
      switchView('home');
      return true;
    }
    return false;
  };

  function openProductDetail(productId) {
    const p = DATA.products.find(x => x.id === productId);
    if (!p) return;
    activeProduct = p;
    selectedOptIdx = Math.max(0, p.options.findIndex(o => (o.deltaSar || 0) === 0));
    detailQty = 1;
    renderProductDetailSheet();
    openSheet('detailSheet');
  }

  function renderProductDetailSheet() {
    const p = activeProduct;
    if (!p) return;
    const body = document.getElementById('detailSheetBody');
    const foot = document.getElementById('detailSheetFoot');
    const title = document.getElementById('detailSheetTitle');
    title.textContent = p.title;

    const opt = p.options[selectedOptIdx] || { label: '', deltaSar: 0 };
    const unitPrice = p.priceSar + (opt.deltaSar || 0);
    const pairProd = p.pairWith ? DATA.products.find(x => x.id === p.pairWith) : null;
    const prodReviews = state.reviews[p.id] || [];

    body.innerHTML = `
      <div class="detail-img-wrap" id="detailZoomTrigger">
        <img src="${resolveImg(p.image)}" alt="${escapeHtml(p.title)}">
        <span class="zoom-hint">🔍 اضغطي للتكبير</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
        <div>
          <h3 style="margin:0 0 3px;font-size:1.12rem;color:var(--lavender-900);">${escapeHtml(p.title)}</h3>
          <div class="muted-sm">${escapeHtml(p.subtitle)} · <span class="rating-chip">★ ${p.rating.toFixed(1)} (${p.reviewsCount + prodReviews.length})</span></div>
        </div>
        <div style="text-align:left;flex-shrink:0;">
          <div class="price-now" style="font-size:1.18rem;">${formatMoney(unitPrice)}</div>
          <span class="price-alt">${formatAltMoney(unitPrice)}</span>
        </div>
      </div>

      <div class="note-chips">
        ${(p.notes || []).map(n => `<span class="note-chip">${escapeHtml(n)}</span>`).join('')}
      </div>

      <p style="font-size:0.86rem;color:var(--ink-secondary);margin:0 0 12px;">${escapeHtml(p.description)}</p>

      <div class="option-label">${escapeHtml(p.optionLabel)}: <strong style="color:var(--lavender-600)">${escapeHtml(opt.label)}</strong></div>
      <div class="option-pills">
        ${p.options.map((o, i) => `
          <button type="button" class="opt-pill ${i === selectedOptIdx ? 'active' : ''}" data-opt-idx="${i}">
            ${o.color ? `<span class="opt-swatch" style="background:${o.color}"></span>` : ''}
            <span>${escapeHtml(o.label)}</span>
          </button>
        `).join('')}
      </div>

      ${pairProd ? `
        <div class="cross-sell">
          <img src="${resolveImg(pairProd.image)}" alt="${escapeHtml(pairProd.title)}">
          <div style="flex:1;min-width:0;">
            <div style="font-size:0.7rem;color:var(--lavender-600);font-weight:800;">أكملي إطلالتكِ مع</div>
            <div style="font-size:0.84rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(pairProd.title)}</div>
            <div class="muted-sm">${formatMoney(pairProd.priceSar)}</div>
          </div>
          <button type="button" class="btn-soft btn-sm" id="addPairBtn">+ أضيفي</button>
        </div>
      ` : ''}

      <div style="margin-top:18px;border-top:1px solid var(--border);padding-top:14px;">
        <h4 style="margin:0 0 8px;font-size:0.9rem;color:var(--lavender-900);">آراء العميلات (${prodReviews.length})</h4>
        ${prodReviews.length
          ? prodReviews.map(r => `
            <div class="review-item">
              <div class="review-meta"><strong>${escapeHtml(r.author)}</strong><span>${'★'.repeat(r.rating)} · ${escapeHtml(r.date)}</span></div>
              <div>${escapeHtml(r.text)}</div>
            </div>
          `).join('')
          : '<div class="muted-sm">كوني أول من تشارك رأيها بهذا المنتج 💜</div>'}

        <form id="reviewForm" style="margin-top:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <span class="muted-sm" style="font-weight:700;">أضيفي تقييمكِ</span>
            <div id="starPicker" style="font-size:1.15rem;color:var(--champagne);letter-spacing:2px;cursor:pointer;">
              ${[1,2,3,4,5].map(s => `<span data-star="${s}">${s <= reviewDraftRating ? '★' : '☆'}</span>`).join('')}
            </div>
          </div>
          <input type="text" id="revName" class="field-input" placeholder="اسمكِ (مثال: شهد)" style="height:38px;margin-bottom:7px;">
          <div style="display:flex;gap:7px;">
            <input type="text" id="revText" class="field-input" placeholder="اكتبي تجربتكِ المختصرة..." style="height:38px;">
            <button type="submit" class="btn-soft btn-sm" style="height:38px;flex-shrink:0;">إرسال</button>
          </div>
        </form>
      </div>
    `;

    foot.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="qty-control" style="height:46px;padding:0 10px;">
          <button type="button" class="qty-btn" id="detailMinus">−</button>
          <span class="qty-val" id="detailQtyVal">${detailQty}</span>
          <button type="button" class="qty-btn" id="detailPlus">+</button>
        </div>
        <button type="button" class="btn-primary btn-lg" id="detailAddBtn">
          أضيفي للحقيبة · ${formatMoney(unitPrice * detailQty)}
        </button>
      </div>
    `;

    body.querySelectorAll('[data-opt-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedOptIdx = parseInt(btn.dataset.optIdx, 10);
        renderProductDetailSheet();
      });
    });

    document.getElementById('detailZoomTrigger').addEventListener('click', () => {
      document.getElementById('lightboxImg').src = resolveImg(p.image);
      document.getElementById('lightbox').classList.add('open');
    });

    const addPair = document.getElementById('addPairBtn');
    if (addPair && pairProd) {
      addPair.addEventListener('click', () => addProductToCart(pairProd, 0, 1));
    }

    body.querySelectorAll('[data-star]').forEach(st => {
      st.addEventListener('click', () => {
        reviewDraftRating = parseInt(st.dataset.star, 10);
        body.querySelectorAll('[data-star]').forEach(s => {
          s.textContent = parseInt(s.dataset.star, 10) <= reviewDraftRating ? '★' : '☆';
        });
      });
    });

    document.getElementById('reviewForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('revName').value.trim() || 'عميلة ليلاك');
      const txt = document.getElementById('revText').value.trim();
      if (!txt) { showToast('اكتبي تعليقكِ أولاً'); return; }
      if (!state.reviews[p.id]) state.reviews[p.id] = [];
      state.reviews[p.id].unshift({ author: name, rating: reviewDraftRating, text: txt, date: 'الآن' });
      saveState();
      showToast('شكراً لتقييمكِ 💜');
      renderProductDetailSheet();
    });

    document.getElementById('detailMinus').addEventListener('click', () => {
      detailQty = Math.max(1, detailQty - 1);
      document.getElementById('detailQtyVal').textContent = detailQty;
      document.getElementById('detailAddBtn').textContent = `أضيفي للحقيبة · ${formatMoney(unitPrice * detailQty)}`;
    });

    document.getElementById('detailPlus').addEventListener('click', () => {
      detailQty = Math.min(20, detailQty + 1);
      document.getElementById('detailQtyVal').textContent = detailQty;
      document.getElementById('detailAddBtn').textContent = `أضيفي للحقيبة · ${formatMoney(unitPrice * detailQty)}`;
    });

    document.getElementById('detailAddBtn').addEventListener('click', () => {
      addProductToCart(p, selectedOptIdx, detailQty);
      closeSheet('detailSheet');
    });
  }

  function openFilterSheet() {
    const body = document.getElementById('filterSheetBody');
    body.innerHTML = `
      <div class="option-label" style="margin-top:0;">ترتيب حسب</div>
      <div class="option-pills">
        ${[
          ['popular', 'الأكثر طلباً'],
          ['rating', 'الأعلى تقييماً'],
          ['price-asc', 'الأقل سعراً'],
          ['price-desc', 'الأعلى سعراً']
        ].map(([val, lbl]) => `<button type="button" class="opt-pill ${state.sortBy === val ? 'active' : ''}" data-sort="${val}">${lbl}</button>`).join('')}
      </div>

      <div class="option-label">الحد الأقصى للسعر: <strong id="maxPriceLbl">${formatMoney(state.maxPriceSar)}</strong></div>
      <input type="range" id="maxPriceRange" min="70" max="400" step="10" value="${state.maxPriceSar}" style="width:100%;accent-color:var(--lavender-600);">

      <div class="toggle-row" style="margin-top:16px;">
        <div>
          <p class="toggle-title">عرض العروض والخصومات فقط</p>
          <p class="toggle-sub">إظهار القطع التي عليها خصم حالي</p>
        </div>
        <label class="switch">
          <input type="checkbox" id="onlyDiscountToggle" ${state.onlyDiscounted ? 'checked' : ''}>
          <span class="switch-slider"></span>
        </label>
      </div>
    `;

    body.querySelectorAll('[data-sort]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.sortBy = btn.dataset.sort;
        body.querySelectorAll('[data-sort]').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    const rng = document.getElementById('maxPriceRange');
    rng.addEventListener('input', () => {
      document.getElementById('maxPriceLbl').textContent = formatMoney(parseInt(rng.value, 10));
    });

    document.getElementById('applyFilterBtn').onclick = () => {
      state.maxPriceSar = parseInt(rng.value, 10);
      state.onlyDiscounted = document.getElementById('onlyDiscountToggle').checked;
      closeSheet('filterSheet');
      renderProducts();
    };

    document.getElementById('resetFilterBtn').onclick = () => {
      state.sortBy = 'popular';
      state.maxPriceSar = 400;
      state.onlyDiscounted = false;
      closeSheet('filterSheet');
      renderProducts();
    };

    openSheet('filterSheet');
  }

  function openCheckoutSheet() {
    const { subtotal, wrapFee, discount, shipping, total } = getCartTotals();
    const body = document.getElementById('checkoutSheetBody');
    const payments = ['الدفع عند الاستلام', 'محفظة جوالي / كاش', 'تحويل الكريمي / بنكي'];

    body.innerHTML = `
      <form id="checkoutForm">
        <div class="form-group">
          <label class="form-label">الاسم الكامل *</label>
          <input type="text" id="chkName" class="field-input" required placeholder="مثال: سارة عبدالله">
        </div>
        <div class="form-group">
          <label class="form-label">رقم الهاتف / واتساب *</label>
          <input type="tel" id="chkPhone" class="field-input" required placeholder="77xxxxxxx">
        </div>
        <div class="form-group">
          <label class="form-label">المدينة والعنوان *</label>
          <input type="text" id="chkAddress" class="field-input" required placeholder="المدينة، الحي، أقرب معلم">
        </div>
        <div class="form-group">
          <label class="form-label">طريقة الدفع</label>
          <div class="pay-grid">
            ${payments.map(pm => `<div class="pay-option ${checkoutPayment === pm ? 'active' : ''}" data-pay="${pm}"><span>${pm}</span><span>${checkoutPayment === pm ? '●' : '○'}</span></div>`).join('')}
          </div>
        </div>
        ${state.giftWrap ? `
          <div class="form-group">
            <label class="form-label">رسالة بطاقة الإهداء (اختياري)</label>
            <textarea id="chkGiftMsg" class="field-input" placeholder="اكتبي عبارة لطيفة تُطبع على البطاقة..."></textarea>
          </div>
        ` : ''}
        <div class="summary-total" style="margin-bottom:14px;">
          <span>المطلوب عند التأكيد</span>
          <div style="text-align:left;">
            <div>${formatMoney(total)}</div>
            <span class="price-alt">${formatAltMoney(total)}</span>
          </div>
        </div>
        <button type="submit" class="btn-primary btn-lg">تأكيد وإصدار رقم الطلب</button>
      </form>
    `;

    body.querySelectorAll('[data-pay]').forEach(opt => {
      opt.addEventListener('click', () => {
        checkoutPayment = opt.dataset.pay;
        body.querySelectorAll('[data-pay]').forEach(x => {
          const isAct = x.dataset.pay === checkoutPayment;
          x.classList.toggle('active', isAct);
          x.lastElementChild.textContent = isAct ? '●' : '○';
        });
      });
    });

    document.getElementById('checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const customer = document.getElementById('chkName').value.trim();
      const phone = document.getElementById('chkPhone').value.trim();
      const address = document.getElementById('chkAddress').value.trim();
      const giftMsg = (document.getElementById('chkGiftMsg') || {}).value || '';

      const orderId = `LB-${state.orderSeq++}`;
      const today = new Date().toISOString().slice(0, 10);
      const orderItems = state.cart.map(it => ({
        title: it.optionLabel ? `${it.title} (${it.optionLabel})` : it.title,
        qty: it.qty,
        priceSar: it.unitPriceSar
      }));

      const order = {
        id: orderId,
        date: today,
        statusIndex: 0,
        statusLabel: 'تم استلام الطلب',
        isSample: false,
        customer,
        phone,
        address,
        payment: checkoutPayment,
        giftWrap: state.giftWrap,
        giftMsg,
        discountSar: discount,
        wrapFeeSar: wrapFee,
        shippingSar: shipping,
        subtotalSar: subtotal,
        totalSar: total,
        items: orderItems
      };

      state.orders.unshift(order);
      state.cart = [];
      state.couponCode = '';
      state.giftWrap = false;
      saveState();
      updateNavBadges();

      const invoiceText = [
        `طلب جديد من ${DATA.brand.name} 💜`,
        `رقم الطلب: ${orderId}`,
        `الاسم: ${customer}`,
        `الجوال: ${phone}`,
        `العنوان: ${address}`,
        `طريقة الدفع: ${checkoutPayment}`,
        '---',
        ...orderItems.map(i => `• ${i.title} × ${i.qty} = ${formatMoney(i.priceSar * i.qty)}`),
        order.giftWrap ? `• تغليف هدايا فاخر${giftMsg ? ` (الرسالة: ${giftMsg})` : ''}` : '',
        `الإجمالي: ${formatMoney(total)}`
      ].filter(Boolean).join('\n');

      body.innerHTML = `
        <div class="text-center" style="padding:10px 0;">
          <div class="success-circle">✓</div>
          <h3 style="margin:0 0 6px;color:var(--lavender-900);font-size:1.2rem;">تم استلام طلبكِ بنجاح!</h3>
          <p class="muted-sm" style="margin:0 0 14px;">رقم الفاتورة الرسمي: <strong style="color:var(--lavender-700);">${orderId}</strong></p>
          <div class="surface-card" style="text-align:right;font-size:0.82rem;margin-bottom:14px;background:var(--surface-soft);">
            <div><strong>العميلة:</strong> ${escapeHtml(customer)}</div>
            <div><strong>الدفع:</strong> ${escapeHtml(checkoutPayment)}</div>
            <div><strong>الإجمالي:</strong> ${formatMoney(total)} (${formatAltMoney(total)})</div>
          </div>
          <button type="button" class="btn-primary btn-lg" id="sendOrderWaBtn">إرسال الطلب عبر واتساب</button>
          <button type="button" class="btn-soft btn-lg mt-8" id="copyInvoiceBtn">نسخ تفاصيل الفاتورة</button>
          <button type="button" class="btn-soft btn-lg mt-8" id="trackNewOrderBtn">تتبع طلبي</button>
        </div>
      `;

      document.getElementById('sendOrderWaBtn').addEventListener('click', () => {
        openExternalUrl(`https://wa.me/${DATA.brand.whatsapp}?text=${encodeURIComponent(invoiceText)}`);
      });
      document.getElementById('copyInvoiceBtn').addEventListener('click', () => copyText(invoiceText));
      document.getElementById('trackNewOrderBtn').addEventListener('click', () => {
        closeSheet('checkoutSheet');
        state.profileTab = 'orders';
        switchView('profile');
      });
    });

    openSheet('checkoutSheet');
  }

  function openNotificationsSheet() {
    state.notifRead = true;
    saveState();
    applyTheme();
    const body = document.getElementById('notifSheetBody');
    body.innerHTML = DATA.notifications.map(n => `
      <div class="notif-item">
        <h4 class="notif-title">${escapeHtml(n.title)}</h4>
        <p class="notif-text">${escapeHtml(n.text)}</p>
        <div class="notif-time">${escapeHtml(n.time)}</div>
      </div>
    `).join('');
    openSheet('notifSheet');
  }

  function openPoliciesSheet() {
    const body = document.getElementById('notifSheetBody');
    document.getElementById('notifSheetTitle').textContent = 'السياسات والشحن والخصوصية';
    body.innerHTML = `
      <div class="notif-item">
        <h4 class="notif-title">الشحن والتغليف الفاخر</h4>
        <p class="notif-text">توصيل سريع خلال 24–72 ساعة حسب المدينة. شحن مجاني للطلبات بقيمة ${formatMoney(DATA.brand.freeShippingSar)} فأكثر مع خيار تغليف هدايا ليلاك.</p>
      </div>
      <div class="notif-item">
        <h4 class="notif-title">الاستبدال والاسترجاع</h4>
        <p class="notif-text">يمكن استبدال العبايات والحقائب خلال 7 أيام بحالتها الأصلية. العطور ومستحضرات التجميل المفتوحة غير قابلة للاسترجاع حفاظاً على سلامتكِ.</p>
      </div>
      <div class="notif-item">
        <h4 class="notif-title">الخصوصية وحماية البيانات</h4>
        <p class="notif-text">يحفظ التطبيق سلة التسوق والمفضلة وسجل الطلبات محلياً على جهازكِ فقط، ولا تتم مشاركة بياناتكِ مع أي طرف خارجي.</p>
      </div>
    `;
    openSheet('notifSheet');
  }

  function cycleCurrency() {
    const order = ['SAR', 'YER', 'USD'];
    const next = order[(order.indexOf(state.currency) + 1) % order.length];
    state.currency = next;
    saveState();
    applyTheme();
    renderBundles();
    renderProducts();
    if (state.activeView === 'cart') renderCart();
    if (state.activeView === 'wishlist') renderWishlist();
    if (state.activeView === 'profile') renderProfile();
    showToast(`العملة الحالية: ${DATA.brand.rates[next].label}`);
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  }

  function openExternalUrl(url) {
    if (window.AndroidBridge && typeof window.AndroidBridge.openExternal === 'function') {
      window.AndroidBridge.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener');
    }
  }

  function copyText(text) {
    if (window.AndroidBridge && typeof window.AndroidBridge.copyText === 'function') {
      window.AndroidBridge.copyText(text);
      showToast('تم نسخ تفاصيل الفاتورة 💜');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('تم نسخ تفاصيل الفاتورة 💜')).catch(() => showToast('تم تجهيز النص للنسخ'));
    } else {
      showToast('تم نسخ الفاتورة');
    }
  }

  /* Subtle Pull-to-refresh touch gesture */
  function initPullToRefresh() {
    let startY = 0;
    let pulling = false;
    const banner = document.getElementById('ptrBanner');
    if (!banner) return;

    window.addEventListener('touchstart', (e) => {
      if (window.scrollY <= 0 && !document.querySelector('.sheet-backdrop.open')) {
        startY = e.touches[0].clientY;
        pulling = true;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!pulling) return;
      const dist = e.touches[0].clientY - startY;
      if (dist > 65) banner.classList.add('visible');
    }, { passive: true });

    window.addEventListener('touchend', () => {
      if (!pulling) return;
      pulling = false;
      if (banner.classList.contains('visible')) {
        setTimeout(() => {
          banner.classList.remove('visible');
          renderBundles();
          renderProducts();
          showToast('تم تحديث الأسعار والعروض ✨');
        }, 550);
      }
    });
  }

  /* Init */
  function init() {
    applyTheme();
    updateNavBadges();
    renderCategoryPills();
    renderBundles();
    renderProducts();
    renderCategoriesShowcase();

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
    document.getElementById('currencyBtn').addEventListener('click', cycleCurrency);
    document.getElementById('notifBtn').addEventListener('click', () => {
      document.getElementById('notifSheetTitle').textContent = 'العروض والإشعارات';
      openNotificationsSheet();
    });

    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('searchClearBtn');
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      clearBtn.classList.toggle('visible', state.searchQuery.length > 0);
      renderProducts();
    });
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      clearBtn.classList.remove('visible');
      renderProducts();
    });

    document.getElementById('filterOpenBtn').addEventListener('click', openFilterSheet);
    document.getElementById('heroShopBtn').addEventListener('click', () => {
      document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('heroBundlesBtn').addEventListener('click', () => {
      document.getElementById('bundlesSection').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('promoCopyBtn').addEventListener('click', () => copyText('LILAC10'));

    document.querySelectorAll('[data-close-sheet]').forEach(btn => {
      btn.addEventListener('click', () => closeSheet(btn.dataset.closeSheet));
    });
    document.querySelectorAll('.sheet-backdrop').forEach(bd => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.remove('open');
      });
    });

    document.getElementById('lightboxClose').addEventListener('click', () => {
      document.getElementById('lightbox').classList.remove('open');
    });
    document.getElementById('lightbox').addEventListener('click', (e) => {
      if (e.target.id === 'lightbox') e.target.classList.remove('open');
    });

    initPullToRefresh();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
