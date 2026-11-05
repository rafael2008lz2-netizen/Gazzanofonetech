/**
 * GAZZANO FONETECH - E-COMMERCE CORE APPLICATION
 * WhatsApp Oficial: (16) 99446-3387
 */

(function () {
  'use strict';

  function loadProductsFromStorage() {
    const saved = localStorage.getItem('gazzano_custom_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.warn('Erro ao carregar produtos salvos:', e);
      }
    }
    return [...PRODUCTS];
  }

  const initialProducts = loadProductsFromStorage();

  // Application State
  const state = {
    products: initialProducts,
    filteredProducts: [...initialProducts],
    currentCategory: 'todos',
    currentSort: 'featured',
    searchQuery: '',
    isWholesaleMode: false,
    isAdminActive: sessionStorage.getItem('gazzano_admin_logged') === 'true',
    adminGalleryImages: [],
    cart: JSON.parse(localStorage.getItem('gazzano_cart')) || [],
    activeCoupon: null,
    selectedProductForModal: null,
    selectedColorForModal: null,
    selectedQtyForModal: 1,
    shippingCost: 0,
    shippingType: ''
  };

  // DOM Elements Cache
  const DOM = {
    productsGrid: document.getElementById('productsGrid'),
    categoryPills: document.querySelectorAll('.cat-pill'),
    sortSelect: document.getElementById('sortSelect'),
    searchInput: document.getElementById('searchInput'),
    searchDropdown: document.getElementById('searchDropdown'),
    modePillVarejo: document.getElementById('modeVarejo'),
    modePillAtacado: document.getElementById('modeAtacado'),
    cartCountBadge: document.getElementById('cartCountBadge'),
    btnOpenCart: document.getElementById('btnOpenCart'),
    cartDrawerOverlay: document.getElementById('cartDrawerOverlay'),
    cartDrawer: document.getElementById('cartDrawer'),
    btnCloseDrawer: document.getElementById('btnCloseDrawer'),
    cartItemsList: document.getElementById('cartItemsList'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartDiscountRow: document.getElementById('cartDiscountRow'),
    cartDiscountVal: document.getElementById('cartDiscountVal'),
    cartShippingVal: document.getElementById('cartShippingVal'),
    cartTotal: document.getElementById('cartTotal'),
    shippingProgressFill: document.getElementById('shippingProgressFill'),
    shippingBarText: document.getElementById('shippingBarText'),
    couponInput: document.getElementById('couponInput'),
    btnApplyCoupon: document.getElementById('btnApplyCoupon'),
    btnOpenCheckoutModal: document.getElementById('btnOpenCheckoutModal'),
    // Modals
    productModalOverlay: document.getElementById('productModalOverlay'),
    btnProductModalClose: document.getElementById('btnProductModalClose'),
    checkoutModalOverlay: document.getElementById('checkoutModalOverlay'),
    btnCheckoutModalClose: document.getElementById('btnCheckoutModalClose'),
    checkoutForm: document.getElementById('checkoutForm'),
    // Toast
    toastContainer: document.getElementById('toastContainer'),
    // Timer
    timerHours: document.getElementById('timerHours'),
    timerMinutes: document.getElementById('timerMinutes'),
    timerSeconds: document.getElementById('timerSeconds'),
    // Quick Zap
    floatingZapBtn: document.getElementById('floatingZapBtn')
  };

  /* ==========================================================================
     INITIALIZATION
     ========================================================================== */
  function init() {
    initAdminState();
    renderProducts();
    updateCartUI();
    setupEventListeners();
    startCountdownTimer();
  }

  /* ==========================================================================
     PRODUCTS RENDERING
     ========================================================================== */
  function formatMoney(amount) {
    return 'R$ ' + Number(amount).toFixed(2).replace('.', ',');
  }

  function filterAndSortProducts() {
    let list = [...state.products];

    // Category Filter
    if (state.currentCategory !== 'todos') {
      if (state.currentCategory === 'promocoes') {
        list = list.filter(p => p.badgeType === 'hot' || p.originalPrice > p.price);
      } else {
        list = list.filter(p => p.category === state.currentCategory);
      }
    }

    // Search Query
    if (state.searchQuery.trim() !== '') {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.subtitle.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (state.currentSort === 'price-asc') {
      list.sort((a, b) => {
        const priceA = state.isWholesaleMode ? a.wholesalePrice : a.price;
        const priceB = state.isWholesaleMode ? b.wholesalePrice : b.price;
        return priceA - priceB;
      });
    } else if (state.currentSort === 'price-desc') {
      list.sort((a, b) => {
        const priceA = state.isWholesaleMode ? a.wholesalePrice : a.price;
        const priceB = state.isWholesaleMode ? b.wholesalePrice : b.price;
        return priceB - priceA;
      });
    } else if (state.currentSort === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      // Featured
      list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    state.filteredProducts = list;
    renderProducts();
  }

  function renderProducts() {
    if (!DOM.productsGrid) return;

    if (state.filteredProducts.length === 0) {
      DOM.productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
          <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
          <h3 style="color: #fff; font-size: 1.25rem; margin-bottom: 0.5rem;">Nenhum produto encontrado</h3>
          <p style="font-size: 0.9rem;">Tente ajustar sua busca ou categoria.</p>
        </div>
      `;
      return;
    }

    DOM.productsGrid.innerHTML = state.filteredProducts.map(product => {
      const currentPrice = state.isWholesaleMode ? product.wholesalePrice : product.price;
      const pixPrice = currentPrice * 0.9;
      const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

      const swatchesHtml = product.colors.map(c => `
        <span class="swatch-dot" style="background-color: ${c.hex};" title="${c.name}"></span>
      `).join('');

      return `
        <article class="product-card" data-id="${product.id}">
          <span class="card-badge badge-${product.badgeType}">
            ${state.isWholesaleMode ? 'ATACADO' : product.badge}
          </span>

          <div class="card-img-wrap" onclick="window.app.openProductModal('${product.id}')">
            <img src="${product.heroImage}" alt="${product.name}" class="card-img" loading="lazy">
            <div class="card-quick-actions">
              <button class="btn-icon-action" title="Ver detalhes" onclick="event.stopPropagation(); window.app.openProductModal('${product.id}')">
                <i class="fa-solid fa-eye"></i>
              </button>
              <button class="btn-icon-action" title="Adicionar ao carrinho" onclick="event.stopPropagation(); window.app.addToCart('${product.id}')">
                <i class="fa-solid fa-cart-plus"></i>
              </button>
            </div>
          </div>

          <div class="card-body">
            <h3 class="card-product-title" onclick="window.app.openProductModal('${product.id}')">
              ${product.name}
            </h3>

            <div class="card-sku">SKU: ${product.sku}</div>

            <div class="card-swatches">
              ${swatchesHtml}
            </div>

            <div class="card-price-box">
              <div class="old-price-row">
                <span class="old-price">${formatMoney(product.originalPrice)}</span>
                <span class="discount-tag">-${discountPercent}%</span>
              </div>
              
              <div class="current-price">
                ${formatMoney(currentPrice)}
              </div>

              <div class="pix-note">
                <i class="fa-brands fa-pix"></i>
                ${formatMoney(pixPrice)} no PIX (10% OFF)
              </div>

              ${state.isWholesaleMode ? `
                <div class="wholesale-indicator">
                  <i class="fa-solid fa-boxes-stacked"></i> Mínimo ${product.wholesaleMinQty} un. para este valor
                </div>
              ` : `
                <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">
                  ${product.installments}
                </div>
              `}
            </div>

            <div class="card-btn-grid">
              <button class="btn-card-zap" onclick="window.app.buyNowWhatsApp('${product.id}')">
                <i class="fa-brands fa-whatsapp"></i> Pedir no WhatsApp
              </button>
              <button class="btn-card-cart" onclick="window.app.addToCart('${product.id}')" title="Adicionar ao carrinho">
                <i class="fa-solid fa-bag-shopping"></i>
              </button>
            </div>

            ${state.isAdminActive ? `
              <div class="card-admin-bar">
                <button class="btn-card-edit" onclick="event.stopPropagation(); window.app.openEditProductModal('${product.id}')">
                  <i class="fa-solid fa-pen-to-square"></i> Editar Anúncio
                </button>
                <button class="btn-card-delete" onclick="event.stopPropagation(); window.app.quickDeleteProduct('${product.id}')" title="Excluir produto do catálogo">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  /* ==========================================================================
     PRODUCT DETAIL MODAL
     ========================================================================== */
  function openProductModal(productId) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    state.selectedProductForModal = product;
    state.selectedColorForModal = product.colors[0].name;
    state.selectedQtyForModal = 1;

    const modalBody = document.getElementById('productModalDynamicContent');
    if (!modalBody) return;

    const currentPrice = state.isWholesaleMode ? product.wholesalePrice : product.price;
    const pixPrice = currentPrice * 0.9;
    const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

    const thumbnailsHtml = product.images.map((img, idx) => `
      <img src="${img}" class="modal-thumb ${idx === 0 ? 'active' : ''}" onclick="window.app.switchModalImage(this, '${img}', ${idx + 1}, ${product.images.length})" alt="Foto ${idx + 1}">
    `).join('');

    const colorsHtml = product.colors.map((c, idx) => `
      <div class="modal-color-opt ${idx === 0 ? 'active' : ''}" onclick="window.app.selectModalColor(this, '${c.name}')">
        <span class="swatch-dot" style="background-color: ${c.hex};"></span>
        <span>${c.name}</span>
      </div>
    `).join('');

    const specsRows = Object.entries(product.specs).map(([label, val]) => `
      <div style="display: flex; justify-content: space-between; padding: 0.45rem 0; border-bottom: 1px solid var(--border-subtle); font-size: 0.8rem;">
        <strong style="color: var(--text-secondary);">${label}:</strong>
        <span style="color: #fff; text-align: right; max-width: 60%;">${val}</span>
      </div>
    `).join('');

    modalBody.innerHTML = `
      <div class="modal-gallery-col">
        <div class="modal-main-img-box" id="modalMainImgBox">
          <img id="modalMainImg" src="${product.heroImage}" alt="${product.name}" class="modal-main-img" onclick="window.app.openLightbox(this.src)" style="cursor: zoom-in;" title="Clique para ver foto completa em tela cheia">
          <button class="btn-zoom-img" onclick="window.app.openLightbox(document.getElementById('modalMainImg').src)" title="Ver foto completa em tela cheia">
            <i class="fa-solid fa-expand"></i>
          </button>
          <span class="img-counter-badge" id="modalImgCounter">1 / ${product.images.length}</span>
        </div>
        <div class="modal-thumb-row">
          ${thumbnailsHtml}
        </div>
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 0.9rem; margin-top: auto;">
          <div style="font-size: 0.75rem; color: var(--gold-primary); font-weight: 700; margin-bottom: 0.3rem;">
            <i class="fa-solid fa-shield-halved"></i> COMPRA 100% GARANTIDA
          </div>
          <div style="font-size: 0.725rem; color: var(--text-muted); line-height: 1.4;">
            Produto com pronta entrega no Brasil. Testado e inspecionado antes do envio pela equipe técnica Gazzano.
          </div>
        </div>
      </div>

      <div class="modal-info-col">
        <span class="card-badge badge-${product.badgeType}" style="position: static; display: inline-block; width: fit-content; margin-bottom: 0.75rem;">
          ${product.badge}
        </span>

        <h2 class="modal-title">${product.name}</h2>
        <p class="modal-sub">${product.subtitle}</p>

        <div class="modal-price-box">
          <div class="old-price-row">
            <span class="old-price">${formatMoney(product.originalPrice)}</span>
            <span class="discount-tag">-${discountPercent}%</span>
          </div>
          <div class="current-price" style="font-size: 1.85rem; margin: 0.3rem 0;">
            ${formatMoney(currentPrice)}
          </div>
          <div class="pix-note" style="font-size: 0.9rem;">
            <i class="fa-brands fa-pix"></i>
            ${formatMoney(pixPrice)} à vista no PIX com 10% de desconto
          </div>
          <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.3rem;">
            Ou ${product.installments}
          </div>
        </div>

        <div class="modal-variant-title">Selecione a Cor:</div>
        <div class="modal-variant-options">
          ${colorsHtml}
        </div>

        <div style="margin-bottom: 1.25rem;">
          <div class="modal-variant-title">Quantidade:</div>
          <div class="qty-stepper" style="padding: 0.2rem;">
            <button class="btn-qty" onclick="window.app.changeModalQty(-1)"><i class="fa-solid fa-minus"></i></button>
            <span class="qty-val" id="modalQtyDisplay" style="font-size: 0.95rem; min-width: 32px; text-align: center;">1</span>
            <button class="btn-qty" onclick="window.app.changeModalQty(1)"><i class="fa-solid fa-plus"></i></button>
          </div>
          <span style="font-size: 0.75rem; color: var(--whatsapp-green); margin-left: 0.75rem;">
            <i class="fa-solid fa-circle-check"></i> Em estoque imediato (${product.stock} un.)
          </span>
        </div>

        <div style="margin-bottom: 1.5rem;">
          <div class="modal-variant-title">Especificações Técnicas:</div>
          <div style="background: var(--bg-surface); padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
            ${specsRows}
          </div>
        </div>

        <!-- Simulador de Frete -->
        <div class="shipping-calc-box">
          <div style="font-size: 0.8rem; font-weight: 700; color: #fff;">
            <i class="fa-solid fa-truck-fast" style="color: var(--gold-primary);"></i> Simular Frete e Prazo
          </div>
          <div class="calc-row">
            <input type="text" id="modalCepInput" class="calc-input" placeholder="Digite seu CEP (ex: 14400-000)" maxlength="9">
            <button class="btn-calc-cep" onclick="window.app.calculateModalShipping()">Calcular</button>
          </div>
          <div id="modalShippingResults" class="calc-result-list" style="display: none;"></div>
        </div>

        <div class="modal-actions-row">
          <button class="btn-primary" style="background: var(--whatsapp-green); color: #064e3b;" onclick="window.app.buyNowModalWhatsApp()">
            <i class="fa-brands fa-whatsapp"></i> Comprar pelo WhatsApp
          </button>
          <button class="btn-secondary" onclick="window.app.addModalProductToCart()">
            <i class="fa-solid fa-cart-plus"></i> Adicionar ao Carrinho
          </button>
        </div>
      </div>
    `;

    DOM.productModalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeProductModal() {
    DOM.productModalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function switchModalImage(thumbEl, newSrc, idx, total) {
    const mainImg = document.getElementById('modalMainImg');
    if (mainImg) {
      mainImg.style.opacity = '0.35';
      mainImg.src = newSrc;
      setTimeout(() => { mainImg.style.opacity = '1'; }, 100);
    }

    const counter = document.getElementById('modalImgCounter');
    if (counter && idx && total) {
      counter.innerText = `${idx} / ${total}`;
    }

    document.querySelectorAll('.modal-thumb').forEach(t => t.classList.remove('active'));
    if (thumbEl) thumbEl.classList.add('active');
  }

  function selectModalColor(optEl, colorName) {
    state.selectedColorForModal = colorName;
    document.querySelectorAll('.modal-color-opt').forEach(o => o.classList.remove('active'));
    if (optEl) optEl.classList.add('active');
  }

  function changeModalQty(delta) {
    let newQty = state.selectedQtyForModal + delta;
    if (newQty < 1) newQty = 1;
    if (state.selectedProductForModal && newQty > state.selectedProductForModal.stock) {
      newQty = state.selectedProductForModal.stock;
      showToast('Limite de estoque atingido', 'info');
    }
    state.selectedQtyForModal = newQty;
    const qtyDisplay = document.getElementById('modalQtyDisplay');
    if (qtyDisplay) qtyDisplay.innerText = newQty;
  }

  function calculateModalShipping() {
    const cepInput = document.getElementById('modalCepInput');
    const resultsBox = document.getElementById('modalShippingResults');
    if (!cepInput || !resultsBox) return;

    const cep = cepInput.value.replace(/\D/g, '');
    if (cep.length < 8) {
      showToast('Digite um CEP válido com 8 dígitos', 'warning');
      return;
    }

    resultsBox.style.display = 'flex';
    resultsBox.innerHTML = `
      <div class="calc-result-item">
        <span><i class="fa-solid fa-motorcycle" style="color: var(--whatsapp-green);"></i> Motoboy Express (Região DDD 16)</span>
        <strong>R$ 10,00 (Entrega Hoje)</strong>
      </div>
      <div class="calc-result-item">
        <span><i class="fa-solid fa-truck"></i> SEDEX Correios</span>
        <strong>R$ 18,50 (1 a 2 dias úteis)</strong>
      </div>
      <div class="calc-result-item">
        <span><i class="fa-solid fa-box"></i> PAC Correios</span>
        <strong>R$ 12,90 (4 a 6 dias úteis)</strong>
      </div>
    `;
    showToast('Frete simulado com sucesso!', 'success');
  }

  function addModalProductToCart() {
    if (!state.selectedProductForModal) return;
    addToCart(state.selectedProductForModal.id, state.selectedQtyForModal, state.selectedColorForModal);
    closeProductModal();
  }

  function buyNowModalWhatsApp() {
    if (!state.selectedProductForModal) return;
    const p = state.selectedProductForModal;
    const qty = state.selectedQtyForModal;
    const color = state.selectedColorForModal;
    const unitPrice = state.isWholesaleMode ? p.wholesalePrice : p.price;
    const total = unitPrice * qty;

    const message = `Olá Gazzano Fonetech! 👋\n` +
      `Gostaria de pedir agora:\n\n` +
      `📦 *${p.name}*\n` +
      `🎨 Cor: ${color}\n` +
      `🔢 Quantidade: ${qty} unidade(s)\n` +
      `💰 Total: ${formatMoney(total)} (com desconto de 10% no PIX: ${formatMoney(total * 0.9)})\n\n` +
      `Como posso concluir o pagamento e envio?`;

    const zapUrl = `${STORE_CONFIG.whatsappUrl}?text=${encodeURIComponent(message)}`;
    window.open(zapUrl, '_blank');
  }

  /* ==========================================================================
     SHOPPING CART ENGINE
     ========================================================================== */
  function addToCart(productId, qty = 1, colorName = null) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    const selectedColor = colorName || product.colors[0].name;

    const existingIndex = state.cart.findIndex(item => item.id === productId && item.color === selectedColor);

    if (existingIndex > -1) {
      state.cart[existingIndex].qty += qty;
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        wholesalePrice: product.wholesalePrice,
        image: product.heroImage,
        color: selectedColor,
        qty: qty
      });
    }

    saveCart();
    updateCartUI();
    showToast(`${product.name} adicionado ao carrinho!`, 'success');
  }

  function changeCartItemQty(index, delta) {
    if (!state.cart[index]) return;
    state.cart[index].qty += delta;
    if (state.cart[index].qty <= 0) {
      state.cart.splice(index, 1);
      showToast('Item removido do carrinho', 'info');
    }
    saveCart();
    updateCartUI();
  }

  function removeCartItem(index) {
    state.cart.splice(index, 1);
    saveCart();
    updateCartUI();
    showToast('Item removido', 'info');
  }

  function saveCart() {
    localStorage.setItem('gazzano_cart', JSON.stringify(state.cart));
  }

  function updateCartUI() {
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    if (DOM.cartCountBadge) DOM.cartCountBadge.innerText = totalCount;
    const mobileBadge = document.getElementById('mobileCartCountBadge');
    if (mobileBadge) mobileBadge.innerText = totalCount;

    if (!DOM.cartItemsList) return;

    if (state.cart.length === 0) {
      DOM.cartItemsList.innerHTML = `
        <div class="cart-empty-state">
          <i class="fa-solid fa-basket-shopping cart-empty-icon"></i>
          <h4 style="color: #fff; margin-bottom: 0.5rem;">Seu carrinho está vazio</h4>
          <p style="font-size: 0.85rem; margin-bottom: 1.5rem;">Aproveite nossas promoções exclusivas!</p>
          <button class="btn-primary" onclick="window.app.closeCartDrawer()">Explorar Produtos</button>
        </div>
      `;
      if (DOM.cartSubtotal) DOM.cartSubtotal.innerText = 'R$ 0,00';
      if (DOM.cartTotal) DOM.cartTotal.innerText = 'R$ 0,00';
      if (DOM.shippingProgressFill) DOM.shippingProgressFill.style.width = '0%';
      if (DOM.shippingBarText) DOM.shippingBarText.innerHTML = `Faltam <strong>${formatMoney(STORE_CONFIG.freeShippingThreshold)}</strong> para FRETE GRÁTIS!`;
      return;
    }

    // Render list
    let subtotal = 0;
    DOM.cartItemsList.innerHTML = state.cart.map((item, index) => {
      const unitPrice = state.isWholesaleMode ? item.wholesalePrice : item.price;
      const itemTotal = unitPrice * item.qty;
      subtotal += itemTotal;

      return `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <h4 class="cart-item-name">${item.name}</h4>
            <div class="cart-item-variant">Cor: ${item.color}</div>
            <div class="cart-item-price">${formatMoney(unitPrice)}</div>
            
            <div class="cart-qty-row">
              <div class="qty-stepper">
                <button class="btn-qty" onclick="window.app.changeCartItemQty(${index}, -1)"><i class="fa-solid fa-minus"></i></button>
                <span class="qty-val">${item.qty}</span>
                <button class="btn-qty" onclick="window.app.changeCartItemQty(${index}, 1)"><i class="fa-solid fa-plus"></i></button>
              </div>
              <button class="btn-remove-item" onclick="window.app.removeCartItem(${index})">
                <i class="fa-regular fa-trash-can"></i> Remover
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Shipping threshold
    const diffShipping = STORE_CONFIG.freeShippingThreshold - subtotal;
    if (diffShipping <= 0) {
      if (DOM.shippingProgressFill) DOM.shippingProgressFill.style.width = '100%';
      if (DOM.shippingBarText) DOM.shippingBarText.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--whatsapp-green);"></i> Parabéns! Você ganhou <strong>FRETE GRÁTIS</strong>!`;
      state.shippingCost = 0;
    } else {
      const pct = Math.min(100, Math.round((subtotal / STORE_CONFIG.freeShippingThreshold) * 100));
      if (DOM.shippingProgressFill) DOM.shippingProgressFill.style.width = `${pct}%`;
      if (DOM.shippingBarText) DOM.shippingBarText.innerHTML = `Faltam <strong>${formatMoney(diffShipping)}</strong> para <strong>FRETE GRÁTIS</strong>!`;
    }

    // Discounts
    let discountAmount = 0;
    if (state.activeCoupon) {
      if (state.activeCoupon.discountPercent) {
        discountAmount = subtotal * (state.activeCoupon.discountPercent / 100);
      }
      if (state.activeCoupon.freeShipping) {
        state.shippingCost = 0;
      }
    }

    const grandTotal = Math.max(0, subtotal - discountAmount + state.shippingCost);

    if (DOM.cartSubtotal) DOM.cartSubtotal.innerText = formatMoney(subtotal);
    if (DOM.cartTotal) DOM.cartTotal.innerText = formatMoney(grandTotal);

    if (discountAmount > 0) {
      if (DOM.cartDiscountRow) DOM.cartDiscountRow.style.display = 'flex';
      if (DOM.cartDiscountVal) DOM.cartDiscountVal.innerText = `-${formatMoney(discountAmount)}`;
    } else {
      if (DOM.cartDiscountRow) DOM.cartDiscountRow.style.display = 'none';
    }
  }

  function applyCoupon() {
    if (!DOM.couponInput) return;
    const code = DOM.couponInput.value.trim().toUpperCase();
    if (!code) return;

    if (STORE_CONFIG.coupons[code]) {
      state.activeCoupon = STORE_CONFIG.coupons[code];
      updateCartUI();
      showToast(`Cupom ${code} aplicado com sucesso!`, 'success');
    } else {
      showToast('Cupom inválido ou expirado', 'warning');
    }
  }

  function openCartDrawer() {
    DOM.cartDrawerOverlay.classList.add('open');
    DOM.cartDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCartDrawer() {
    DOM.cartDrawerOverlay.classList.remove('open');
    DOM.cartDrawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ==========================================================================
     WHATSAPP CHECKOUT & DIRECT ORDER
     ========================================================================== */
  function buyNowWhatsApp(productId) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    const unitPrice = state.isWholesaleMode ? product.wholesalePrice : product.price;
    const pixPrice = unitPrice * 0.9;

    const message = `Olá Gazzano Fonetech! 👋\n` +
      `Quero pedir o seguinte produto anunciado:\n\n` +
      `🔥 *${product.name}*\n` +
      `🏷️ SKU: ${product.sku}\n` +
      `💰 Preço: ${formatMoney(unitPrice)} (ou ${formatMoney(pixPrice)} no PIX)\n\n` +
      `Pode me passar as opções de cores disponíveis e dados para envio?`;

    const zapUrl = `${STORE_CONFIG.whatsappUrl}?text=${encodeURIComponent(message)}`;
    window.open(zapUrl, '_blank');
  }

  function openCheckoutModal() {
    if (state.cart.length === 0) {
      showToast('Adicione ao menos um produto antes de finalizar', 'warning');
      return;
    }
    closeCartDrawer();
    DOM.checkoutModalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCheckoutModal() {
    DOM.checkoutModalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function submitWhatsAppCheckout(e) {
    e.preventDefault();

    const name = document.getElementById('checkoutName').value.trim();
    const phone = document.getElementById('checkoutPhone').value.trim();
    const address = document.getElementById('checkoutAddress').value.trim();
    const city = document.getElementById('checkoutCity').value.trim();
    const payment = document.getElementById('checkoutPayment').value;
    const notes = document.getElementById('checkoutNotes').value.trim();

    if (!name || !phone || !address || !city) {
      showToast('Por favor, preencha os campos obrigatórios', 'warning');
      return;
    }

    let subtotal = 0;
    const itemsText = state.cart.map(item => {
      const price = state.isWholesaleMode ? item.wholesalePrice : item.price;
      const totalItem = price * item.qty;
      subtotal += totalItem;
      return `• ${item.qty}x ${item.name} (${item.color}) - ${formatMoney(totalItem)}`;
    }).join('\n');

    let discount = 0;
    if (state.activeCoupon && state.activeCoupon.discountPercent) {
      discount = subtotal * (state.activeCoupon.discountPercent / 100);
    }

    const totalFinal = subtotal - discount + state.shippingCost;

    const fullMessage = 
      `🛍️ *NOVO PEDIDO - GAZZANO FONETECH*\n` +
      `--------------------------------\n` +
      `👤 *Cliente:* ${name}\n` +
      `📱 *WhatsApp:* ${phone}\n` +
      `📍 *Endereço:* ${address} - ${city}\n` +
      `💳 *Forma de Pagamento:* ${payment}\n` +
      (notes ? `📝 *Observação:* ${notes}\n` : '') +
      `--------------------------------\n` +
      `📦 *ITENS DO PEDIDO:*\n` +
      `${itemsText}\n\n` +
      `💰 *Subtotal:* ${formatMoney(subtotal)}\n` +
      (discount > 0 ? `🏷️ *Desconto Cupom:* -${formatMoney(discount)}\n` : '') +
      `🚚 *Frete:* ${state.shippingCost === 0 ? 'Grátis / A combinar' : formatMoney(state.shippingCost)}\n` +
      `✨ *TOTAL A PAGAR:* ${formatMoney(totalFinal)}\n` +
      `--------------------------------\n` +
      `Gostaria de confirmar a disponibilidade e a chave Pix / link de pagamento!`;

    const zapUrl = `${STORE_CONFIG.whatsappUrl}?text=${encodeURIComponent(fullMessage)}`;
    window.open(zapUrl, '_blank');

    closeCheckoutModal();
    showToast('Pedido direcionado com sucesso para o WhatsApp!', 'success');
  }

  /* ==========================================================================
     COUNTDOWN TIMER
     ========================================================================== */
  function startCountdownTimer() {
    let secondsLeft = 14 * 3600 + 42 * 60 + 19; // 14 hours 42 min

    setInterval(() => {
      secondsLeft--;
      if (secondsLeft < 0) secondsLeft = 24 * 3600;

      const hrs = Math.floor(secondsLeft / 3600);
      const mins = Math.floor((secondsLeft % 3600) / 60);
      const secs = secondsLeft % 60;

      if (DOM.timerHours) DOM.timerHours.innerText = String(hrs).padStart(2, '0');
      if (DOM.timerMinutes) DOM.timerMinutes.innerText = String(mins).padStart(2, '0');
      if (DOM.timerSeconds) DOM.timerSeconds.innerText = String(secs).padStart(2, '0');
    }, 1000);
  }

  /* ==========================================================================
     TOAST NOTIFICATIONS
     ========================================================================== */
  function showToast(message, type = 'info') {
    if (!DOM.toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'warning') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `
      <i class="fa-solid ${icon}" style="font-size: 1.1rem; color: var(--gold-primary);"></i>
      <div>
        <div class="toast-title">${type === 'success' ? 'Sucesso' : 'Aviso'}</div>
        <div class="toast-desc">${message}</div>
      </div>
    `;

    DOM.toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  /* ==========================================================================
     EVENT LISTENERS & BINDINGS
     ========================================================================== */
  function setupEventListeners() {
    // Category pills
    DOM.categoryPills.forEach(pill => {
      pill.addEventListener('click', () => {
        DOM.categoryPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.currentCategory = pill.dataset.category || 'todos';
        try {
          pill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } catch (e) {
          // fallback
        }
        filterAndSortProducts();
      });
    });

    // Subnav links
    document.querySelectorAll('.subnav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        const cat = link.dataset.category;
        if (cat) {
          e.preventDefault();
          DOM.categoryPills.forEach(p => {
            if (p.dataset.category === cat) p.click();
          });
          const target = document.getElementById('catalogo');
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // Sort select
    if (DOM.sortSelect) {
      DOM.sortSelect.addEventListener('change', (e) => {
        state.currentSort = e.target.value;
        filterAndSortProducts();
      });
    }

    // Live Search (Desktop)
    if (DOM.searchInput) {
      DOM.searchInput.addEventListener('input', (e) => {
        const q = e.target.value.trim();
        state.searchQuery = q;

        if (q.length >= 2) {
          const matches = state.products.filter(p => 
            p.name.toLowerCase().includes(q.toLowerCase()) || 
            p.subtitle.toLowerCase().includes(q.toLowerCase())
          ).slice(0, 5);

          if (matches.length > 0) {
            DOM.searchDropdown.innerHTML = matches.map(p => `
              <div class="search-item" onclick="window.app.openProductModal('${p.id}')">
                <img src="${p.heroImage}" alt="${p.name}">
                <div class="search-item-info">
                  <div class="search-item-name">${p.name}</div>
                  <div class="search-item-price">${formatMoney(p.price)}</div>
                </div>
              </div>
            `).join('');
            DOM.searchDropdown.classList.add('active');
          } else {
            DOM.searchDropdown.classList.remove('active');
          }
        } else {
          DOM.searchDropdown.classList.remove('active');
        }

        filterAndSortProducts();
      });

      document.addEventListener('click', (e) => {
        if (!DOM.searchInput.contains(e.target) && !DOM.searchDropdown.contains(e.target)) {
          DOM.searchDropdown.classList.remove('active');
        }
      });
    }

    // Mobile Search Input & Clear Button
    const mobileSearchInput = document.getElementById('mobileSearchInput');
    const mobileSearchClear = document.getElementById('mobileSearchClear');
    if (mobileSearchInput) {
      mobileSearchInput.addEventListener('input', (e) => {
        const val = e.target.value;
        state.searchQuery = val.trim();
        if (mobileSearchClear) {
          mobileSearchClear.style.display = val.length > 0 ? 'flex' : 'none';
        }
        filterAndSortProducts();
      });
    }

    if (mobileSearchClear) {
      mobileSearchClear.addEventListener('click', () => {
        if (mobileSearchInput) {
          mobileSearchInput.value = '';
          mobileSearchInput.focus();
        }
        state.searchQuery = '';
        mobileSearchClear.style.display = 'none';
        filterAndSortProducts();
      });
    }

    // Wholesale vs Retail Toggle (Desktop Pills + Mobile Toggle Switch)
    const mobileWholesaleToggle = document.getElementById('mobileWholesaleToggle');

    function syncWholesaleMode(enabled, notify = true) {
      state.isWholesaleMode = enabled;
      if (DOM.modePillVarejo && DOM.modePillAtacado) {
        if (enabled) {
          DOM.modePillAtacado.classList.add('active');
          DOM.modePillVarejo.classList.remove('active');
        } else {
          DOM.modePillVarejo.classList.add('active');
          DOM.modePillAtacado.classList.remove('active');
        }
      }
      if (mobileWholesaleToggle) {
        mobileWholesaleToggle.checked = enabled;
      }
      filterAndSortProducts();
      updateCartUI();
      if (notify) {
        showToast(
          enabled ? 'Modo Atacado ativado! Preços diferenciados exibidos.' : 'Modo Varejo ativado!',
          enabled ? 'success' : 'info'
        );
      }
    }

    if (DOM.modePillVarejo && DOM.modePillAtacado) {
      DOM.modePillVarejo.addEventListener('click', () => syncWholesaleMode(false));
      DOM.modePillAtacado.addEventListener('click', () => syncWholesaleMode(true));
    }

    if (mobileWholesaleToggle) {
      mobileWholesaleToggle.addEventListener('change', (e) => {
        syncWholesaleMode(e.target.checked);
      });
    }

    // Mobile Bottom Nav Active Link Tracking
    const mobileNavLinks = document.querySelectorAll('.mobile-bottom-nav a.mobile-nav-btn');
    if (mobileNavLinks.length > 0 && 'IntersectionObserver' in window) {
      const observedSections = [
        document.getElementById('inicio'),
        document.getElementById('catalogo'),
        document.getElementById('atacado')
      ].filter(Boolean);

      const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            mobileNavLinks.forEach(link => {
              const href = link.getAttribute('href');
              if (href === `#${id}`) {
                link.classList.add('active');
              } else if (href && href.startsWith('#')) {
                link.classList.remove('active');
              }
            });
          }
        });
      }, { rootMargin: '-20% 0px -50% 0px', threshold: 0.1 });

      observedSections.forEach(sec => navObserver.observe(sec));
    }

    // Cart Drawer triggers
    if (DOM.btnOpenCart) DOM.btnOpenCart.addEventListener('click', openCartDrawer);
    if (DOM.btnCloseDrawer) DOM.btnCloseDrawer.addEventListener('click', closeCartDrawer);
    if (DOM.cartDrawerOverlay) DOM.cartDrawerOverlay.addEventListener('click', closeCartDrawer);

    // Apply Coupon
    if (DOM.btnApplyCoupon) DOM.btnApplyCoupon.addEventListener('click', applyCoupon);

    // Checkout Modal
    if (DOM.btnOpenCheckoutModal) DOM.btnOpenCheckoutModal.addEventListener('click', openCheckoutModal);
    if (DOM.btnCheckoutModalClose) DOM.btnCheckoutModalClose.addEventListener('click', closeCheckoutModal);
    if (DOM.checkoutModalOverlay) {
      DOM.checkoutModalOverlay.addEventListener('click', (e) => {
        if (e.target === DOM.checkoutModalOverlay) closeCheckoutModal();
      });
    }
    if (DOM.checkoutForm) DOM.checkoutForm.addEventListener('submit', submitWhatsAppCheckout);

    // Product Modal triggers
    if (DOM.btnProductModalClose) DOM.btnProductModalClose.addEventListener('click', closeProductModal);
    if (DOM.productModalOverlay) {
      DOM.productModalOverlay.addEventListener('click', (e) => {
        if (e.target === DOM.productModalOverlay) closeProductModal();
      });
    }

    // FAQ Accordion
    document.querySelectorAll('.faq-item').forEach(item => {
      const q = item.querySelector('.faq-question');
      if (q) {
        q.addEventListener('click', () => {
          const isOpen = item.classList.contains('open');
          document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
          if (!isOpen) item.classList.add('open');
        });
      }
    });

    // Floating WhatsApp
    if (DOM.floatingZapBtn) {
      DOM.floatingZapBtn.addEventListener('click', () => {
        const url = `${STORE_CONFIG.whatsappUrl}?text=${encodeURIComponent('Olá Gazzano Fonetech! Gostaria de tirar algumas dúvidas sobre os produtos e envios.')}`;
        window.open(url, '_blank');
      });
    }

    // Escape Key listener for all overlays
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        closeAdminPinModal();
        closeAdminProductModal();
        closeProductModal();
        closeCartDrawer();
        closeCheckoutModal();
      }
    });
  }

  /* ==========================================================================
     LIGHTBOX VIEWER
     ========================================================================== */
  function openLightbox(src) {
    const lb = document.getElementById('lightboxOverlay');
    const img = document.getElementById('lightboxImg');
    if (lb && img && src) {
      img.src = src;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    const lb = document.getElementById('lightboxOverlay');
    if (lb) {
      lb.classList.remove('open');
      if (!DOM.productModalOverlay.classList.contains('open')) {
        document.body.style.overflow = '';
      }
    }
  }

  /* ==========================================================================
     PAINEL DO DONO / MODO LOJISTA (ADMIN SYSTEM)
     ========================================================================== */
  function initAdminState() {
    const adminBar = document.getElementById('adminTopBar');
    if (adminBar) {
      if (state.isAdminActive) {
        adminBar.classList.add('active');
        document.body.classList.add('admin-mode-active');
      } else {
        adminBar.classList.remove('active');
        document.body.classList.remove('admin-mode-active');
      }
    }
  }

  function toggleAdminMode() {
    if (state.isAdminActive) {
      showToast('👑 Você já está no Modo Lojista! Use a barra dourada no topo ou os botões de edição nos produtos.', 'info');
    } else {
      openAdminPinModal();
    }
  }

  function openAdminPinModal() {
    const modal = document.getElementById('adminPinModalOverlay');
    const input = document.getElementById('adminPinInput');
    if (modal) {
      modal.classList.add('open');
      if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 150);
      }
    }
  }

  function closeAdminPinModal() {
    const modal = document.getElementById('adminPinModalOverlay');
    if (modal) modal.classList.remove('open');
  }

  function verifyAdminPin() {
    const input = document.getElementById('adminPinInput');
    if (!input) return;
    const pin = input.value.trim();
    const correctPin = localStorage.getItem('gazzano_admin_pin') || '1234';

    if (pin === correctPin) {
      state.isAdminActive = true;
      sessionStorage.setItem('gazzano_admin_logged', 'true');
      initAdminState();
      closeAdminPinModal();
      renderProducts();
      showToast('👑 Modo Lojista Ativado! Você pode editar produtos e publicar novos anúncios.', 'success');
    } else {
      showToast('Senha incorreta! Dica: a senha padrão inicial é 1234.', 'error');
      input.select();
    }
  }

  function logoutAdmin() {
    state.isAdminActive = false;
    sessionStorage.removeItem('gazzano_admin_logged');
    initAdminState();
    renderProducts();
    showToast('Você saiu do Modo Lojista.', 'info');
  }

  function autoUpdateAdminInstallments() {
    const priceVal = parseFloat(document.getElementById('adminProdPrice').value);
    const installmentsInput = document.getElementById('adminProdInstallments');
    if (!isNaN(priceVal) && priceVal > 0 && installmentsInput) {
      const parc = (priceVal / 3).toFixed(2).replace('.', ',');
      installmentsInput.value = `3x de R$ ${parc} sem juros`;
    }
  }

  function handleHeroFileUpload(input) {
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = function(e) {
        const base64 = e.target.result;
        document.getElementById('adminHeroPreviewImg').src = base64;
        document.getElementById('adminHeroUrlInput').value = base64;
        showToast('Foto de capa carregada!', 'success');
      };
      reader.readAsDataURL(file);
    }
  }

  function handleHeroUrlChange(url) {
    const preview = document.getElementById('adminHeroPreviewImg');
    if (preview && url.trim()) {
      preview.src = url.trim();
    }
  }

  function handleGalleryFileUpload(input) {
    if (input.files && input.files.length > 0) {
      Array.from(input.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
          state.adminGalleryImages.push(e.target.result);
          renderAdminGalleryPreviews();
        };
        reader.readAsDataURL(file);
      });
      showToast(`${input.files.length} foto(s) adicionada(s) à galeria!`, 'success');
      input.value = '';
    }
  }

  function addGalleryUrl() {
    const urlInput = document.getElementById('adminGalleryUrlInput');
    if (!urlInput) return;
    const url = urlInput.value.trim();
    if (!url) {
      showToast('Informe o link da foto para adicionar', 'warning');
      return;
    }
    state.adminGalleryImages.push(url);
    urlInput.value = '';
    renderAdminGalleryPreviews();
    showToast('Foto adicionada à galeria!', 'success');
  }

  function removeGalleryImage(index) {
    if (index >= 0 && index < state.adminGalleryImages.length) {
      state.adminGalleryImages.splice(index, 1);
      renderAdminGalleryPreviews();
      showToast('Foto removida da galeria.', 'info');
    }
  }

  function renderAdminGalleryPreviews() {
    const container = document.getElementById('adminGalleryPreviewRow');
    if (!container) return;

    if (state.adminGalleryImages.length === 0) {
      container.innerHTML = '<span style="font-size: 0.75rem; color: var(--text-muted); padding: 0.5rem 0;">Nenhuma foto secundária adicionada ainda.</span>';
      return;
    }

    container.innerHTML = state.adminGalleryImages.map((img, idx) => `
      <div class="admin-gallery-item" title="Foto ${idx + 1}">
        <img src="${img}" alt="Thumb ${idx + 1}">
        <button type="button" class="btn-remove-thumb" onclick="window.app.removeGalleryImage(${idx})" title="Remover esta foto">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `).join('');
  }

  function openCreateProductModal() {
    document.getElementById('adminProdId').value = '';
    document.getElementById('adminModalMainTitle').innerText = 'Publicar Novo Anúncio no Catálogo';
    document.getElementById('adminBtnSubmitText').innerText = 'Publicar Anúncio Agora';
    document.getElementById('btnAdminDeleteProd').style.display = 'none';

    document.getElementById('adminProdName').value = '';
    document.getElementById('adminProdSubtitle').value = '';
    document.getElementById('adminProdCategory').value = 'audio';
    document.getElementById('adminProdBadge').value = 'NOVIDADE';
    document.getElementById('adminProdPrice').value = '';
    document.getElementById('adminProdWholesalePrice').value = '';
    document.getElementById('adminProdOriginalPrice').value = '';
    document.getElementById('adminProdStock').value = '25';
    document.getElementById('adminProdWholesaleMin').value = '5';
    document.getElementById('adminProdInstallments').value = '3x sem juros';
    document.getElementById('adminHeroUrlInput').value = '';
    document.getElementById('adminHeroPreviewImg').src = 'assets/images/speaker-studio.jpg';
    state.adminGalleryImages = [];
    renderAdminGalleryPreviews();
    document.getElementById('adminColorsInput').value = 'Preto, Branco';
    document.getElementById('adminSpecsInput').value = 'Conexão: Bluetooth 5.4 Sem Fios\nBateria: Longa duração\nGarantia: 90 dias Gazzano Fonetech';
    document.getElementById('adminDescriptionInput').value = '';

    document.getElementById('adminProductModalOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function openEditProductModal(productId) {
    const prod = state.products.find(p => p.id === productId);
    if (!prod) {
      showToast('Produto não encontrado', 'error');
      return;
    }

    document.getElementById('adminProdId').value = prod.id;
    document.getElementById('adminModalMainTitle').innerText = `Editar: ${prod.name.length > 32 ? prod.name.substring(0, 32) + '...' : prod.name}`;
    document.getElementById('adminBtnSubmitText').innerText = 'Salvar Alterações';
    document.getElementById('btnAdminDeleteProd').style.display = 'inline-flex';

    document.getElementById('adminProdName').value = prod.name || '';
    document.getElementById('adminProdSubtitle').value = prod.subtitle || '';
    document.getElementById('adminProdCategory').value = prod.category || 'audio';
    document.getElementById('adminProdBadge').value = prod.badge || 'DESTAQUE';
    document.getElementById('adminProdPrice').value = Number(prod.price || 0).toFixed(2);
    document.getElementById('adminProdWholesalePrice').value = Number(prod.wholesalePrice || 0).toFixed(2);
    document.getElementById('adminProdOriginalPrice').value = prod.originalPrice ? Number(prod.originalPrice).toFixed(2) : '';
    document.getElementById('adminProdStock').value = prod.stock || 10;
    document.getElementById('adminProdWholesaleMin').value = prod.wholesaleMinQty || 5;
    document.getElementById('adminProdInstallments').value = prod.installments || '';
    document.getElementById('adminHeroUrlInput').value = prod.heroImage || '';
    document.getElementById('adminHeroPreviewImg').src = prod.heroImage || 'assets/images/speaker-studio.jpg';

    // Secondary gallery
    state.adminGalleryImages = (prod.images && prod.images.length > 0) ? [...prod.images] : [prod.heroImage];
    renderAdminGalleryPreviews();

    // Colors
    const colorsStr = (prod.colors || []).map(c => c.name).join(', ');
    document.getElementById('adminColorsInput').value = colorsStr || 'Preto';

    // Specs
    if (prod.specs && typeof prod.specs === 'object') {
      const specsLines = Object.entries(prod.specs).map(([k, v]) => `${k}: ${v}`).join('\n');
      document.getElementById('adminSpecsInput').value = specsLines;
    } else {
      document.getElementById('adminSpecsInput').value = '';
    }

    document.getElementById('adminDescriptionInput').value = prod.description || '';

    document.getElementById('adminProductModalOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAdminProductModal() {
    const modal = document.getElementById('adminProductModalOverlay');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function saveAdminProduct() {
    const id = document.getElementById('adminProdId').value.trim();
    const name = document.getElementById('adminProdName').value.trim();
    const subtitle = document.getElementById('adminProdSubtitle').value.trim();
    const category = document.getElementById('adminProdCategory').value;
    const badge = document.getElementById('adminProdBadge').value;
    const price = parseFloat(document.getElementById('adminProdPrice').value) || 0;
    const wholesalePrice = parseFloat(document.getElementById('adminProdWholesalePrice').value) || 0;
    const originalPrice = parseFloat(document.getElementById('adminProdOriginalPrice').value) || (price * 1.25);
    const stock = parseInt(document.getElementById('adminProdStock').value, 10) || 1;
    const wholesaleMinQty = parseInt(document.getElementById('adminProdWholesaleMin').value, 10) || 5;
    const installments = document.getElementById('adminProdInstallments').value.trim() || `3x de R$ ${(price / 3).toFixed(2).replace('.', ',')}`;
    let heroImage = document.getElementById('adminHeroUrlInput').value.trim();
    if (!heroImage) {
      heroImage = state.adminGalleryImages[0] || 'assets/images/speaker-studio.jpg';
    }

    // Ensure heroImage is first in images array
    const images = [heroImage, ...state.adminGalleryImages.filter(img => img !== heroImage)];

    // Badge Type
    let badgeType = 'quality';
    if (badge.includes('OFERTA') || badge.includes('PROMO')) badgeType = 'hot';
    else if (badge.includes('VENDIDO')) badgeType = 'best';
    else if (badge.includes('NOVIDADE') || badge.includes('LANÇAMENTO')) badgeType = 'new';

    // Colors parsing
    const colorsInput = document.getElementById('adminColorsInput').value;
    const colorsList = colorsInput.split(',').map(c => c.trim()).filter(Boolean);
    const colorHexMap = {
      'preto': '#171717', 'black': '#171717',
      'branco': '#f8fafc', 'white': '#f8fafc',
      'vermelho': '#dc2626', 'red': '#dc2626',
      'azul': '#2563eb', 'blue': '#2563eb',
      'verde': '#16a34a', 'green': '#16a34a',
      'cinza': '#64748b', 'prata': '#cbd5e1', 'silver': '#cbd5e1',
      'dourado': '#eab308', 'ouro': '#eab308', 'gold': '#eab308',
      'amarelo': '#eab308', 'rosa': '#ec4899', 'pink': '#ec4899',
      'roxo': '#9333ea', 'laranja': '#ea580c'
    };
    const colors = colorsList.map(cName => ({
      name: cName,
      hex: colorHexMap[cName.toLowerCase()] || '#334155',
      inStock: true
    }));
    if (colors.length === 0) colors.push({ name: 'Padrão', hex: '#171717', inStock: true });

    // Specs parsing
    const specsInput = document.getElementById('adminSpecsInput').value;
    const specs = {};
    specsInput.split('\n').forEach(line => {
      const idx = line.indexOf(':');
      if (idx > -1) {
        const key = line.substring(0, idx).trim();
        const val = line.substring(idx + 1).trim();
        if (key && val) specs[key] = val;
      }
    });
    if (Object.keys(specs).length === 0) {
      specs['Garantia'] = '90 dias Gazzano Fonetech';
      specs['Pronta Entrega'] = 'Envio imediato no Brasil';
    }

    const description = document.getElementById('adminDescriptionInput').value.trim() ||
      `${name} com qualidade assegurada Gazzano Fonetech. Pronta entrega imediata e garantia de 90 dias.`;

    if (id) {
      // Editing existing product
      const pIdx = state.products.findIndex(p => p.id === id);
      if (pIdx > -1) {
        state.products[pIdx] = {
          ...state.products[pIdx],
          name,
          subtitle,
          category,
          badge,
          badgeType,
          price,
          wholesalePrice,
          originalPrice,
          stock,
          wholesaleMinQty,
          installments,
          heroImage,
          images,
          colors,
          specs,
          description
        };
        showToast('✅ Produto atualizado com sucesso!', 'success');
      }
    } else {
      // Creating new product
      const newSlug = 'prod-' + Date.now().toString(36);
      const newSku = 'GZ-' + Math.floor(1000 + Math.random() * 9000);
      const newProduct = {
        id: newSlug,
        name,
        subtitle,
        category,
        badge,
        badgeType,
        originalPrice,
        price,
        wholesalePrice,
        wholesaleMinQty,
        installments,
        pixDiscountPercent: 10,
        rating: 5.0,
        reviewsCount: 1,
        stock,
        featured: true,
        sku: newSku,
        heroImage,
        images,
        colors,
        specs,
        description
      };
      state.products.unshift(newProduct);
      showToast('🚀 Novo anúncio publicado no catálogo!', 'success');
    }

    // Persist changes
    localStorage.setItem('gazzano_custom_products', JSON.stringify(state.products));

    closeAdminProductModal();
    filterAndSortProducts();
    renderProducts();

    // Scroll to products catalog
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth' });
  }

  function deleteAdminProduct() {
    const id = document.getElementById('adminProdId').value;
    if (!id) return;
    quickDeleteProduct(id);
    closeAdminProductModal();
  }

  function quickDeleteProduct(productId) {
    const prod = state.products.find(p => p.id === productId);
    const prodName = prod ? prod.name : 'este produto';
    if (!confirm(`Tem certeza que deseja remover "${prodName}" do catálogo?`)) return;

    state.products = state.products.filter(p => p.id !== productId);
    localStorage.setItem('gazzano_custom_products', JSON.stringify(state.products));
    filterAndSortProducts();
    renderProducts();
    showToast('🗑️ Anúncio removido do catálogo.', 'info');
  }

  function exportProductsFile() {
    const fileHeader = `/**\n * GAZZANO FONETECH - Catálogo Oficial de Produtos\n * Atualizado pelo Painel do Dono em: ${new Date().toLocaleString('pt-BR')}\n * WhatsApp Oficial: (16) 99446-3387\n */\n\nconst PRODUCTS = `;
    const jsonStr = JSON.stringify(state.products, null, 2);
    const fileFooter = `;\n\nif (typeof module !== 'undefined') {\n  module.exports = { PRODUCTS };\n}\n`;
    const fullContent = fileHeader + jsonStr + fileFooter;

    const blob = new Blob([fullContent], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('💾 Arquivo products.js baixado com sucesso! Salve-o na pasta assets/js para tornar definitivo.', 'success');
  }

  function resetToDefaultCatalog() {
    if (!confirm('Deseja realmente restaurar o catálogo original de fábrica? Todas as suas edições personalizadas serão redefinidas para o padrão inicial.')) return;

    localStorage.removeItem('gazzano_custom_products');
    state.products = [...PRODUCTS];
    filterAndSortProducts();
    renderProducts();
    showToast('🔄 Catálogo restaurado para a versão padrão original!', 'success');
  }

  // Global window exposed API for inline template handlers
  window.app = {
    openProductModal,
    closeProductModal,
    switchModalImage,
    selectModalColor,
    changeModalQty,
    calculateModalShipping,
    addModalProductToCart,
    buyNowModalWhatsApp,
    buyNowWhatsApp,
    addToCart,
    changeCartItemQty,
    removeCartItem,
    openCartDrawer,
    closeCartDrawer,
    openCheckoutModal,
    closeCheckoutModal,
    // Lightbox & Admin Management
    openLightbox,
    closeLightbox,
    toggleAdminMode,
    openAdminPinModal,
    closeAdminPinModal,
    verifyAdminPin,
    logoutAdmin,
    openCreateProductModal,
    openEditProductModal,
    closeAdminProductModal,
    autoUpdateAdminInstallments,
    handleHeroFileUpload,
    handleHeroUrlChange,
    handleGalleryFileUpload,
    addGalleryUrl,
    removeGalleryImage,
    saveAdminProduct,
    deleteAdminProduct,
    quickDeleteProduct,
    exportProductsFile,
    resetToDefaultCatalog
  };

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
