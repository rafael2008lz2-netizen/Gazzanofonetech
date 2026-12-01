/**
 * GAZZANO FONETECH - E-COMMERCE CORE APPLICATION
 * WhatsApp Oficial: (16) 99446-3387
 */

(function () {
  'use strict';

  /* ==========================================================================
     GAZZANO API REST & SQLITE CLIENT CONNECTOR
     ========================================================================== */
  const API = {
    token: localStorage.getItem('gazzano_auth_token') || null,
    isOnline: false,
    stats: null,

    setToken(token) {
      this.token = token;
      if (token) {
        localStorage.setItem('gazzano_auth_token', token);
      } else {
        localStorage.removeItem('gazzano_auth_token');
      }
    },

    async request(endpoint, options = {}) {
      if (window.location.protocol === 'file:') {
        throw new Error('Ambiente local de arquivo (file://) - API indisponível');
      }
      const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      };
      if (this.token) {
        headers['Authorization'] = `Bearer ${this.token}`;
      }
      const res = await fetch(`/api${endpoint}`, {
        ...options,
        headers
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Erro HTTP ${res.status}`);
      }
      return data;
    },

    async checkHealth() {
      try {
        if (window.location.protocol === 'file:') {
          this.isOnline = false;
          return { ok: false, mode: 'offline' };
        }
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          this.isOnline = true;
          this.stats = data.database;
          return data;
        }
      } catch (e) {
        this.isOnline = false;
      }
      return { ok: false, mode: 'offline' };
    }
  };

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
    currentUser: null,
    isAdminActive: false,
    isDatabaseOnline: false,
    dbStats: null,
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
    initUsersDatabase();
    state.currentUser = getCurrentUser();
    if (state.currentUser && state.currentUser.role === 'admin') {
      state.isAdminActive = true;
    } else {
      state.isAdminActive = false;
    }
    if (state.currentUser && state.currentUser.role === 'wholesale') {
      state.isWholesaleMode = true;
    }
    updateAccountUI();
    initAdminState();
    renderProducts();
    updateCartUI();
    setupEventListeners();
    startCountdownTimer();

    // Sincronização assíncrona com Banco de Dados Relacional SQLite
    syncWithDatabase();
  }

  async function syncWithDatabase() {
    const health = await API.checkHealth();
    const badge = document.getElementById('dbStatusBadge');
    const badgeText = document.getElementById('dbStatusBadgeText');

    if (API.isOnline) {
      state.isDatabaseOnline = true;
      state.dbStats = health.database;

      if (badge) {
        badge.className = 'db-status-badge';
        badge.title = `Banco SQLite Conectado (${health.database?.dbPath || 'data/gazzano.db'})`;
      }
      if (badgeText) {
        badgeText.innerText = 'SQLite Ativo';
      }

      // Se temos um token salvo, revalida sessão com o banco SQLite
      if (API.token) {
        try {
          const meData = await API.request('/auth/me');
          if (meData && meData.user) {
            setCurrentUser(meData.user, true);
          }
        } catch (e) {
          console.warn('Sessão expirada no banco SQLite:', e);
          API.setToken(null);
        }
      }

      // Sincroniza catálogo de produtos salvo no SQLite
      try {
        const prodData = await API.request('/products');
        if (prodData && Array.isArray(prodData.products) && prodData.products.length > 0) {
          state.products = prodData.products;
          localStorage.setItem('gazzano_custom_products', JSON.stringify(state.products));
          filterAndSortProducts();
          renderProducts();
        }
      } catch (e) {
        console.warn('Erro ao sincronizar catálogo SQLite:', e);
      }
    } else {
      state.isDatabaseOnline = false;
      if (badge) {
        badge.className = 'db-status-badge offline';
        badge.title = 'Servidor local não iniciado. Operando em modo offline local.';
      }
      if (badgeText) {
        badgeText.innerText = 'Modo Local (Offline)';
      }
    }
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

            ${hasAdminPermission() && state.isAdminActive ? `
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
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 0.75rem; padding: 0.45rem 0; border-bottom: 1px solid var(--border-subtle); font-size: 0.8rem;">
        <strong style="color: var(--text-secondary); flex-shrink: 0;">${label}:</strong>
        <span style="color: #fff; text-align: right; word-break: break-word; min-width: 0;">${val}</span>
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

    // Preenche automaticamente caso o usuário esteja logado
    if (state.currentUser) {
      const nameInput = document.getElementById('checkoutName');
      const phoneInput = document.getElementById('checkoutPhone');
      const addressInput = document.getElementById('checkoutAddress');
      const cityInput = document.getElementById('checkoutCity');

      if (nameInput && !nameInput.value) nameInput.value = state.currentUser.name || '';
      if (phoneInput && !phoneInput.value) phoneInput.value = state.currentUser.phone || '';
      if (state.currentUser.address) {
        const addr = state.currentUser.address;
        if (addressInput && !addressInput.value) {
          addressInput.value = [addr.street, addr.number, addr.neighborhood].filter(Boolean).join(', ');
        }
        if (cityInput && !cityInput.value) {
          cityInput.value = [addr.city, addr.state].filter(Boolean).join(' - ');
        }
      }
    }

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
    const itemsList = state.cart.map(item => {
      const price = state.isWholesaleMode ? item.wholesalePrice : item.price;
      const totalItem = price * item.qty;
      subtotal += totalItem;
      return {
        id: item.id,
        name: item.name,
        color: item.color,
        qty: item.qty,
        unitPrice: price,
        totalItem: totalItem
      };
    });

    const itemsText = itemsList.map(item => 
      `• ${item.qty}x ${item.name} (${item.color}) - ${formatMoney(item.totalItem)}`
    ).join('\n');

    let discount = 0;
    if (state.activeCoupon && state.activeCoupon.discountPercent) {
      discount = subtotal * (state.activeCoupon.discountPercent / 100);
    }

    const totalFinal = subtotal - discount + state.shippingCost;

    // Registra o pedido no histórico local
    const orderId = 'PED-' + Date.now().toString(36).toUpperCase();
    saveOrderRecord({
      id: orderId,
      userId: state.currentUser ? state.currentUser.id : null,
      userName: name,
      userEmail: state.currentUser ? state.currentUser.email : '',
      userPhone: phone,
      date: new Date().toISOString(),
      items: itemsList,
      subtotal: subtotal,
      discount: discount,
      shippingCost: state.shippingCost,
      total: totalFinal,
      payment: payment,
      address: `${address} - ${city}`,
      notes: notes,
      status: 'Enviado no WhatsApp'
    });

    const fullMessage = 
      `🛍️ *NOVO PEDIDO - GAZZANO FONETECH*\n` +
      `--------------------------------\n` +
      `🔖 *Código do Pedido:* ${orderId}\n` +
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
        closeAuthModal();
        closeUserProfileModal();
        closeUserOrdersModal();
        closeAdminUsersModal();
        closeChangePasswordModal();
        closeAdminProductModal();
        closeAdminDatabaseModal();
        closeProductModal();
        closeCartDrawer();
        closeCheckoutModal();
        const dd = document.getElementById('accountDropdownMenu');
        if (dd) dd.classList.remove('open');
      }
    });

    // Fechar dropdown de conta ao clicar fora (sem fechar ao clicar no botão da barra inferior mobile ou rodapé)
    document.addEventListener('click', (e) => {
      const wrapper = document.getElementById('accountMenuWrapper');
      const dd = document.getElementById('accountDropdownMenu');
      const clickedBottomBtn = e.target.closest('#btnMobileNavAccount') || e.target.closest('.footer-admin-link');
      if (dd && dd.classList.contains('open') && wrapper && !wrapper.contains(e.target) && !clickedBottomBtn) {
        dd.classList.remove('open');
      }
    });

    // Fechar modais ao clicar no fundo escuro
    [
      'authModalOverlay',
      'userProfileModalOverlay',
      'userOrdersModalOverlay',
      'adminUsersModalOverlay',
      'changePasswordModalOverlay',
      'adminProductModalOverlay',
      'adminDatabaseModalOverlay'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', (e) => {
          if (e.target === el) {
            el.classList.remove('open');
            document.body.style.overflow = '';
          }
        });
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
     SISTEMA COMPLETO DE CONTAS & AUTENTICAÇÃO (GAZZANO AUTH CORE)
     ========================================================================== */
  const USERS_STORAGE_KEY = 'gazzano_users_v2';
  const CURRENT_USER_KEY = 'gazzano_current_user_v2';
  const ORDERS_STORAGE_KEY = 'gazzano_orders_v2';

  // Hashing seguro de senhas utilizando Web Cryptography API nativa
  async function hashPassword(plainText) {
    if (window.crypto && window.crypto.subtle) {
      const msgBuffer = new TextEncoder().encode(plainText);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback seguro caso subtle crypto não esteja disponível
    let hash = 0;
    for (let i = 0; i < plainText.length; i++) {
      hash = ((hash << 5) - hash) + plainText.charCodeAt(i);
      hash |= 0;
    }
    return 'fallback_' + Math.abs(hash).toString(16);
  }

  function getUsers() {
    try {
      const saved = localStorage.getItem(USERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Erro ao carregar banco de usuários:', e);
    }
    return [];
  }

  function saveUsersToStorage(usersList) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));
  }

  function initUsersDatabase() {
    let users = getUsers();
    if (users.length === 0) {
      // Cria a conta do Dono (Admin) e duas contas demonstrativas
      const defaultHash = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'; // hash SHA-256 de "admin123"
      users = [
        {
          id: 'usr_admin_master',
          name: 'Administrador Gazzano',
          email: 'admin@gazzanofonetech.com.br',
          phone: '(16) 99446-3387',
          role: 'admin', // Apenas esta conta pode alterar produtos!
          passwordHash: defaultHash,
          createdAt: new Date().toISOString(),
          address: {
            cep: '14010-000',
            street: 'Rua General Osório',
            number: '550',
            neighborhood: 'Centro',
            city: 'Ribeirão Preto',
            state: 'SP'
          }
        },
        {
          id: 'usr_demo_wholesale',
          name: 'Carlos Tech Celulares',
          email: 'lojista@teste.com',
          phone: '(16) 99888-7777',
          role: 'wholesale', // Preços atacado
          passwordHash: defaultHash,
          createdAt: new Date().toISOString(),
          address: {
            cep: '14400-000',
            street: 'Av. Brasil',
            number: '1200',
            neighborhood: 'Vila Nova',
            city: 'Franca',
            state: 'SP'
          }
        },
        {
          id: 'usr_demo_customer',
          name: 'Mariana Silva',
          email: 'cliente@teste.com',
          phone: '(16) 99111-2222',
          role: 'customer', // Cliente Varejo comum
          passwordHash: defaultHash,
          createdAt: new Date().toISOString(),
          address: {
            cep: '14085-000',
            street: 'Rua Florêncio de Abreu',
            number: '310',
            neighborhood: 'Centro',
            city: 'Ribeirão Preto',
            state: 'SP'
          }
        }
      ];
      saveUsersToStorage(users);
    }
    return users;
  }

  function getCurrentUser() {
    try {
      const userStr = localStorage.getItem(CURRENT_USER_KEY) || sessionStorage.getItem(CURRENT_USER_KEY);
      if (userStr) return JSON.parse(userStr);
    } catch (e) {
      console.warn('Erro ao carregar sessão do usuário:', e);
    }
    return null;
  }

  function setCurrentUser(user, remember = true) {
    if (user) {
      const payload = JSON.stringify(user);
      if (remember) {
        localStorage.setItem(CURRENT_USER_KEY, payload);
        sessionStorage.removeItem(CURRENT_USER_KEY);
      } else {
        sessionStorage.setItem(CURRENT_USER_KEY, payload);
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
      sessionStorage.removeItem(CURRENT_USER_KEY);
    }

    state.currentUser = user;
    state.isAdminActive = hasAdminPermission();
    if (user && user.role === 'wholesale') {
      state.isWholesaleMode = true;
    }

    updateAccountUI();
    initAdminState();
    renderProducts();
  }

  function hasAdminPermission() {
    return !!(state.currentUser && state.currentUser.role === 'admin');
  }

  function getOrders() {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Erro ao carregar pedidos:', e);
    }
    return [];
  }

  async function saveOrderRecord(order) {
    const orders = getOrders();
    orders.unshift(order);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));

    if (API.isOnline) {
      try {
        await API.request('/orders', {
          method: 'POST',
          body: JSON.stringify(order)
        });
      } catch (e) {
        console.warn('Erro ao salvar pedido no SQLite:', e);
      }
    }
  }

  // Interface do Usuário no Cabeçalho e Menu
  function updateAccountUI() {
    const triggerBtn = document.getElementById('btnAccountNavTrigger');
    const labelSpan = document.getElementById('accountNavLabel');
    const dropdownMenu = document.getElementById('accountDropdownMenu');
    const mobileIcon = document.getElementById('mobileNavAccountIcon');
    const mobileLabel = document.getElementById('mobileNavAccountLabel');
    const adminGreeting = document.getElementById('adminBarGreeting');

    if (!triggerBtn || !dropdownMenu) return;

    if (!state.currentUser) {
      triggerBtn.className = 'btn-account-nav';
      triggerBtn.innerHTML = '<i class="fa-solid fa-user"></i> <span>Entrar<span class="hide-mobile-xs"> / Conta</span></span>';
      if (mobileIcon) {
        mobileIcon.className = 'fa-solid fa-user';
        mobileIcon.style.color = '';
      }
      if (mobileLabel) mobileLabel.innerText = 'Conta';
      dropdownMenu.innerHTML = '';
      dropdownMenu.classList.remove('open');
      return;
    }

    const firstName = state.currentUser.name ? state.currentUser.name.split(' ')[0] : 'Usuário';
    const initials = state.currentUser.name 
      ? state.currentUser.name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
      : 'GF';

    if (adminGreeting) {
      adminGreeting.innerText = `Painel do Administrador (${firstName})`;
    }

    if (state.currentUser.role === 'admin') {
      triggerBtn.className = 'btn-account-nav logged-in admin-role';
      triggerBtn.innerHTML = `
        <span class="user-avatar-circle"><i class="fa-solid fa-crown" style="font-size: 0.65rem;"></i></span>
        <span class="user-nav-label"><span class="hide-mobile-xs">Admin: </span>${firstName}</span>
        <i class="fa-solid fa-chevron-down" style="font-size: 0.68rem; opacity: 0.7;"></i>
      `;
      if (mobileIcon) {
        mobileIcon.className = 'fa-solid fa-crown';
        mobileIcon.style.color = 'var(--gold-primary)';
      }
      if (mobileLabel) mobileLabel.innerText = 'Admin';

      dropdownMenu.innerHTML = `
        <div class="account-dropdown-header">
          <div class="dropdown-user-name">${state.currentUser.name}</div>
          <div class="dropdown-user-email">${state.currentUser.email}</div>
          <span class="user-role-badge badge-role-admin"><i class="fa-solid fa-crown"></i> Super Administrador</span>
        </div>
        <button class="account-dropdown-item" onclick="window.app.toggleAdminCatalogMode()">
          <i class="fa-solid fa-sliders"></i> <span>${state.isAdminActive ? 'Ocultar Ferramentas de Edição' : 'Ativar Ferramentas de Edição'}</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openAdminDatabaseModal()">
          <i class="fa-solid fa-database" style="color: var(--gold-primary);"></i> <span>Banco de Dados SQLite</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openCreateProductModal()">
          <i class="fa-solid fa-plus-circle"></i> <span>Publicar Novo Anúncio</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openAdminUsersModal()">
          <i class="fa-solid fa-users-gear"></i> <span>Gerenciar Usuários & Contas</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openAllOrdersModal()">
          <i class="fa-solid fa-receipt"></i> <span>Histórico Geral de Pedidos</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.exportProductsFile()">
          <i class="fa-solid fa-file-code"></i> <span>Exportar Catálogo (products.js)</span>
        </button>
        <div class="account-dropdown-divider"></div>
        <button class="account-dropdown-item" onclick="window.app.openUserProfileModal()">
          <i class="fa-solid fa-user-gear"></i> <span>Meu Perfil & Endereço</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openChangePasswordModal()">
          <i class="fa-solid fa-key"></i> <span>Alterar Minha Senha</span>
        </button>
        <div class="account-dropdown-divider"></div>
        <button class="account-dropdown-item danger" onclick="window.app.logoutUser()">
          <i class="fa-solid fa-arrow-right-from-bracket"></i> <span>Sair da Conta</span>
        </button>
      `;
    } else if (state.currentUser.role === 'wholesale') {
      triggerBtn.className = 'btn-account-nav logged-in wholesale-role';
      triggerBtn.innerHTML = `
        <span class="user-avatar-circle" style="background: #3b82f6; color: #fff;">${initials}</span>
        <span class="user-nav-label"><span class="hide-mobile-xs">Lojista: </span>${firstName}</span>
        <i class="fa-solid fa-chevron-down" style="font-size: 0.68rem; opacity: 0.7;"></i>
      `;
      if (mobileIcon) {
        mobileIcon.className = 'fa-solid fa-boxes-stacked';
        mobileIcon.style.color = '#60a5fa';
      }
      if (mobileLabel) mobileLabel.innerText = firstName;

      dropdownMenu.innerHTML = `
        <div class="account-dropdown-header">
          <div class="dropdown-user-name">${state.currentUser.name}</div>
          <div class="dropdown-user-email">${state.currentUser.email}</div>
          <span class="user-role-badge badge-role-wholesale"><i class="fa-solid fa-boxes-stacked"></i> Lojista / Atacado</span>
        </div>
        <button class="account-dropdown-item" onclick="window.app.openUserOrdersModal()">
          <i class="fa-solid fa-receipt"></i> <span>Meus Pedidos</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openUserProfileModal()">
          <i class="fa-solid fa-user-gear"></i> <span>Meu Perfil & Endereço</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openChangePasswordModal()">
          <i class="fa-solid fa-key"></i> <span>Alterar Senha</span>
        </button>
        <div class="account-dropdown-divider"></div>
        <button class="account-dropdown-item danger" onclick="window.app.logoutUser()">
          <i class="fa-solid fa-arrow-right-from-bracket"></i> <span>Sair da Conta</span>
        </button>
      `;
    } else {
      triggerBtn.className = 'btn-account-nav logged-in';
      triggerBtn.innerHTML = `
        <span class="user-avatar-circle">${initials}</span>
        <span class="user-nav-label"><span class="hide-mobile-xs">Olá, </span>${firstName}</span>
        <i class="fa-solid fa-chevron-down" style="font-size: 0.68rem; opacity: 0.7;"></i>
      `;
      if (mobileIcon) {
        mobileIcon.className = 'fa-solid fa-user-check';
        mobileIcon.style.color = '#34d399';
      }
      if (mobileLabel) mobileLabel.innerText = firstName;

      dropdownMenu.innerHTML = `
        <div class="account-dropdown-header">
          <div class="dropdown-user-name">${state.currentUser.name}</div>
          <div class="dropdown-user-email">${state.currentUser.email}</div>
          <span class="user-role-badge badge-role-customer"><i class="fa-solid fa-bag-shopping"></i> Cliente Varejo</span>
        </div>
        <button class="account-dropdown-item" onclick="window.app.openUserOrdersModal()">
          <i class="fa-solid fa-receipt"></i> <span>Meus Pedidos</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openUserProfileModal()">
          <i class="fa-solid fa-user-gear"></i> <span>Meu Perfil & Endereço</span>
        </button>
        <button class="account-dropdown-item" onclick="window.app.openChangePasswordModal()">
          <i class="fa-solid fa-key"></i> <span>Alterar Senha</span>
        </button>
        <div class="account-dropdown-divider"></div>
        <button class="account-dropdown-item danger" onclick="window.app.logoutUser()">
          <i class="fa-solid fa-arrow-right-from-bracket"></i> <span>Sair da Conta</span>
        </button>
      `;
    }
  }

  function handleAccountButtonClick() {
    if (!state.currentUser) {
      openAuthModal('login');
    } else {
      toggleAccountDropdown();
    }
  }

  function toggleAccountDropdown() {
    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.toggle('open');
  }

  /* ==========================================================================
     MODAIS DE AUTENTICAÇÃO (LOGIN, CADASTRO, RECUPERAÇÃO)
     ========================================================================== */
  function openAuthModal(tab = 'login') {
    const modal = document.getElementById('authModalOverlay');
    if (!modal) return;
    switchAuthTab(tab);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAuthModal() {
    const modal = document.getElementById('authModalOverlay');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function switchAuthTab(tab) {
    const tabLogin = document.getElementById('tabBtnLogin');
    const tabRegister = document.getElementById('tabBtnRegister');
    const formLogin = document.getElementById('formLogin');
    const formRegister = document.getElementById('formRegister');
    const formForgot = document.getElementById('formForgot');

    if (tab === 'login') {
      if (tabLogin) tabLogin.classList.add('active');
      if (tabRegister) tabRegister.classList.remove('active');
      if (formLogin) formLogin.style.display = 'block';
      if (formRegister) formRegister.style.display = 'none';
      if (formForgot) formForgot.style.display = 'none';
      const emailInput = document.getElementById('loginEmail');
      if (emailInput) setTimeout(() => emailInput.focus(), 150);
    } else if (tab === 'register') {
      if (tabLogin) tabLogin.classList.remove('active');
      if (tabRegister) tabRegister.classList.add('active');
      if (formLogin) formLogin.style.display = 'none';
      if (formRegister) formRegister.style.display = 'block';
      if (formForgot) formForgot.style.display = 'none';
      const nameInput = document.getElementById('regName');
      if (nameInput) setTimeout(() => nameInput.focus(), 150);
    } else if (tab === 'forgot') {
      if (tabLogin) tabLogin.classList.remove('active');
      if (tabRegister) tabRegister.classList.remove('active');
      if (formLogin) formLogin.style.display = 'none';
      if (formRegister) formRegister.style.display = 'none';
      if (formForgot) formForgot.style.display = 'block';
      const forgotEmail = document.getElementById('forgotEmail');
      if (forgotEmail) setTimeout(() => forgotEmail.focus(), 150);
    }
  }

  function selectAccountType(type) {
    const cardCustomer = document.getElementById('typeCardCustomer');
    const cardWholesale = document.getElementById('typeCardWholesale');
    const roleInput = document.getElementById('regRole');

    if (roleInput) roleInput.value = type;
    if (type === 'wholesale') {
      if (cardWholesale) cardWholesale.classList.add('active');
      if (cardCustomer) cardCustomer.classList.remove('active');
    } else {
      if (cardCustomer) cardCustomer.classList.add('active');
      if (cardWholesale) cardWholesale.classList.remove('active');
    }
  }

  function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPw = input.type === 'password';
    input.type = isPw ? 'text' : 'password';
    if (btn) {
      btn.innerHTML = isPw ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
    }
  }

  async function handleLoginSubmit() {
    const emailInput = document.getElementById('loginEmail');
    const pwInput = document.getElementById('loginPassword');
    const rememberInput = document.getElementById('loginRememberMe');

    const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
    const password = pwInput ? pwInput.value : '';
    const remember = rememberInput ? rememberInput.checked : true;

    if (!email || !password) {
      showToast('Preencha e-mail e senha para entrar.', 'warning');
      return;
    }

    const hashedInput = await hashPassword(password);

    // 1. Tenta autenticação direta no Banco de Dados Relacional SQLite
    if (API.isOnline) {
      try {
        const res = await API.request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, passwordHash: hashedInput })
        });
        if (res.token) API.setToken(res.token);
        if (res.user) {
          setCurrentUser(res.user, remember);
          const localUsers = getUsers();
          const uIdx = localUsers.findIndex(u => u.id === res.user.id);
          if (uIdx > -1) localUsers[uIdx] = res.user;
          else localUsers.push(res.user);
          saveUsersToStorage(localUsers);
        }
        closeAuthModal();
        if (res.user.role === 'admin') {
          showToast(`👑 Bem-vindo, Administrador ${res.user.name}! Modo edição liberado.`, 'success');
        } else if (res.user.role === 'wholesale') {
          showToast(`💼 Bem-vindo, ${res.user.name}! Tabela de preços de atacado ativada.`, 'success');
        } else {
          showToast(`Olá, ${res.user.name}! Login realizado com sucesso.`, 'success');
        }
        return;
      } catch (err) {
        showToast(err.message || 'E-mail ou senha incorretos!', 'error');
        if (pwInput) pwInput.select();
        return;
      }
    }

    // 2. Fallback modo local / offline
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email);

    if (!user || user.passwordHash !== hashedInput) {
      showToast('E-mail ou senha incorretos! Verifique os dados.', 'error');
      if (pwInput) pwInput.select();
      return;
    }

    setCurrentUser(user, remember);
    closeAuthModal();

    if (user.role === 'admin') {
      showToast(`👑 Bem-vindo, Administrador ${user.name}! Modo edição liberado.`, 'success');
    } else if (user.role === 'wholesale') {
      showToast(`💼 Bem-vindo, ${user.name}! Tabela de preços de atacado ativada.`, 'success');
    } else {
      showToast(`Olá, ${user.name}! Login realizado com sucesso.`, 'success');
    }
  }

  async function handleRegisterSubmit() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const phone = document.getElementById('regPhone').value.trim();
    const role = document.getElementById('regRole').value || 'customer';
    const pw = document.getElementById('regPassword').value;
    const pwConfirm = document.getElementById('regPasswordConfirm').value;

    if (!name || !email || !phone || !pw) {
      showToast('Preencha todos os campos obrigatórios.', 'warning');
      return;
    }

    if (pw.length < 6) {
      showToast('A senha deve conter no mínimo 6 caracteres.', 'warning');
      return;
    }

    if (pw !== pwConfirm) {
      showToast('As senhas não coincidem. Digite novamente.', 'error');
      return;
    }

    const passwordHash = await hashPassword(pw);

    // 1. Tenta registrar diretamente no Banco de Dados Relacional SQLite
    if (API.isOnline) {
      try {
        const res = await API.request('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            phone,
            role,
            passwordHash,
            address: { cep: '', street: '', number: '', neighborhood: '', city: '', state: '' }
          })
        });
        if (res.token) API.setToken(res.token);
        if (res.user) {
          setCurrentUser(res.user, true);
          const localUsers = getUsers();
          localUsers.push(res.user);
          saveUsersToStorage(localUsers);
        }
        closeAuthModal();
        showToast(`🎉 Conta salva no Banco SQLite com sucesso! Bem-vindo(a), ${name}!`, 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Erro ao registrar no banco de dados.', 'error');
        return;
      }
    }

    // 2. Fallback modo local / offline
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email)) {
      showToast('Este e-mail já está cadastrado! Faça login ou recupere a senha.', 'error');
      return;
    }

    const newUser = {
      id: 'usr_' + Date.now().toString(36),
      name: name,
      email: email,
      phone: phone,
      role: role,
      passwordHash: passwordHash,
      createdAt: new Date().toISOString(),
      address: {
        cep: '',
        street: '',
        number: '',
        neighborhood: '',
        city: '',
        state: ''
      }
    };

    users.push(newUser);
    saveUsersToStorage(users);
    setCurrentUser(newUser, true);
    closeAuthModal();

    showToast(`🎉 Conta criada com sucesso! Bem-vindo à Gazzano, ${name}!`, 'success');
  }

  async function handleForgotSubmit() {
    const email = document.getElementById('forgotEmail').value.trim().toLowerCase();
    const newPw = document.getElementById('forgotNewPassword').value;

    if (!email || !newPw) {
      showToast('Preencha seu e-mail e a nova senha.', 'warning');
      return;
    }

    if (newPw.length < 6) {
      showToast('A nova senha deve ter no mínimo 6 caracteres.', 'warning');
      return;
    }

    const newPasswordHash = await hashPassword(newPw);

    // 1. Tenta redefinir senha no Banco SQLite
    if (API.isOnline) {
      try {
        await API.request('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email, newPasswordHash })
        });
        showToast('Senha redefinida com sucesso no banco de dados! Entre com a nova senha.', 'success');
        switchAuthTab('login');
        const pwInput = document.getElementById('loginPassword');
        const emailInput = document.getElementById('loginEmail');
        if (emailInput) emailInput.value = email;
        if (pwInput) pwInput.focus();
        return;
      } catch (err) {
        showToast(err.message || 'Erro ao redefinir senha.', 'error');
        return;
      }
    }

    // 2. Fallback modo local / offline
    const users = getUsers();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === email);

    if (userIndex === -1) {
      showToast('E-mail não encontrado no sistema.', 'error');
      return;
    }

    users[userIndex].passwordHash = newPasswordHash;
    saveUsersToStorage(users);

    showToast('Senha redefinida com sucesso! Você já pode entrar com a nova senha.', 'success');
    switchAuthTab('login');
    const pwInput = document.getElementById('loginPassword');
    const emailInput = document.getElementById('loginEmail');
    if (emailInput) emailInput.value = email;
    if (pwInput) pwInput.focus();
  }

  async function logoutUser() {
    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.remove('open');
    if (API.isOnline && API.token) {
      try {
        await API.request('/auth/logout', { method: 'POST' });
      } catch (e) {
        // Ignora erro de rede ao deslogar
      }
    }
    API.setToken(null);
    setCurrentUser(null);
    showToast('Você saiu da sua conta.', 'info');
  }

  /* ==========================================================================
     PERFIL E ENDEREÇO DE ENTREGA
     ========================================================================== */
  function openUserProfileModal() {
    if (!state.currentUser) {
      openAuthModal('login');
      return;
    }

    const modal = document.getElementById('userProfileModalOverlay');
    const avatar = document.getElementById('profileAvatarCircle');
    const nameDisplay = document.getElementById('profileGreetingName');
    const emailDisplay = document.getElementById('profileEmailDisplay');
    const roleBadge = document.getElementById('profileRoleBadge');

    const nameInput = document.getElementById('profileName');
    const phoneInput = document.getElementById('profilePhone');
    const cepInput = document.getElementById('profileCep');
    const cityStateInput = document.getElementById('profileCityState');
    const streetInput = document.getElementById('profileStreet');
    const numberInput = document.getElementById('profileNumber');
    const neighborhoodInput = document.getElementById('profileNeighborhood');

    const u = state.currentUser;
    const initials = u.name ? u.name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() : 'GF';

    if (avatar) avatar.innerText = initials;
    if (nameDisplay) nameDisplay.innerText = u.name;
    if (emailDisplay) emailDisplay.innerText = u.email;

    if (roleBadge) {
      if (u.role === 'admin') {
        roleBadge.className = 'user-role-badge badge-role-admin';
        roleBadge.innerText = 'Administrador';
      } else if (u.role === 'wholesale') {
        roleBadge.className = 'user-role-badge badge-role-wholesale';
        roleBadge.innerText = 'Lojista Atacado';
      } else {
        roleBadge.className = 'user-role-badge badge-role-customer';
        roleBadge.innerText = 'Cliente Varejo';
      }
    }

    if (nameInput) nameInput.value = u.name || '';
    if (phoneInput) phoneInput.value = u.phone || '';

    const addr = u.address || {};
    if (cepInput) cepInput.value = addr.cep || '';
    if (cityStateInput) cityStateInput.value = [addr.city, addr.state].filter(Boolean).join(' / ') || '';
    if (streetInput) streetInput.value = addr.street || '';
    if (numberInput) numberInput.value = addr.number || '';
    if (neighborhoodInput) neighborhoodInput.value = addr.neighborhood || '';

    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.remove('open');

    if (modal) modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeUserProfileModal() {
    const modal = document.getElementById('userProfileModalOverlay');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  async function saveUserProfile() {
    if (!state.currentUser) return;

    const name = document.getElementById('profileName').value.trim();
    const phone = document.getElementById('profilePhone').value.trim();
    const cep = document.getElementById('profileCep').value.trim();
    const cityState = document.getElementById('profileCityState').value.trim();
    const street = document.getElementById('profileStreet').value.trim();
    const number = document.getElementById('profileNumber').value.trim();
    const neighborhood = document.getElementById('profileNeighborhood').value.trim();

    if (!name || !phone) {
      showToast('Nome e telefone são obrigatórios.', 'warning');
      return;
    }

    let city = '';
    let stateVal = '';
    if (cityState.includes('/')) {
      const parts = cityState.split('/');
      city = parts[0].trim();
      stateVal = parts[1].trim();
    } else if (cityState.includes('-')) {
      const parts = cityState.split('-');
      city = parts[0].trim();
      stateVal = parts[1].trim();
    } else {
      city = cityState;
    }

    const updatedUser = {
      ...state.currentUser,
      name: name,
      phone: phone,
      address: {
        cep: cep,
        street: street,
        number: number,
        neighborhood: neighborhood,
        city: city,
        state: stateVal
      }
    };

    // Sincroniza com SQLite se online
    if (API.isOnline) {
      try {
        await API.request('/auth/profile', {
          method: 'PUT',
          body: JSON.stringify({
            name,
            phone,
            address: { cep, street, number, neighborhood, city, state: stateVal }
          })
        });
      } catch (err) {
        console.warn('Erro ao atualizar perfil no SQLite:', err);
      }
    }

    const users = getUsers();
    const idx = users.findIndex(u => u.id === updatedUser.id);
    if (idx !== -1) {
      users[idx] = updatedUser;
      saveUsersToStorage(users);
    }

    setCurrentUser(updatedUser);
    closeUserProfileModal();
    showToast('Dados do perfil e endereço salvos com sucesso no banco!', 'success');
  }

  /* ==========================================================================
     HISTÓRICO DE PEDIDOS
     ========================================================================== */
  async function openUserOrdersModal() {
    const modal = document.getElementById('userOrdersModalOverlay');
    const title = document.getElementById('ordersModalTitle');
    if (title) title.innerText = 'Meus Pedidos Realizados';

    if (API.isOnline && state.currentUser) {
      try {
        const res = await API.request('/orders');
        if (res && Array.isArray(res.orders)) {
          localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(res.orders));
        }
      } catch (e) {
        console.warn('Erro ao carregar pedidos do SQLite:', e);
      }
    }

    renderOrdersList(state.currentUser ? state.currentUser.id : null);
    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.remove('open');
    if (modal) modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  async function openAllOrdersModal() {
    if (!hasAdminPermission()) {
      showToast('Apenas administradores podem visualizar todos os pedidos.', 'error');
      return;
    }
    const modal = document.getElementById('userOrdersModalOverlay');
    const title = document.getElementById('ordersModalTitle');
    if (title) title.innerText = 'Painel de Todos os Pedidos (Admin)';

    if (API.isOnline) {
      try {
        const res = await API.request('/orders');
        if (res && Array.isArray(res.orders)) {
          localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(res.orders));
        }
      } catch (e) {
        console.warn('Erro ao carregar pedidos do SQLite:', e);
      }
    }

    renderOrdersList(null); // null = todos os pedidos
    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.remove('open');
    if (modal) modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeUserOrdersModal() {
    const modal = document.getElementById('userOrdersModalOverlay');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderOrdersList(filterUserId) {
    const container = document.getElementById('ordersListContainer');
    if (!container) return;

    let orders = getOrders();
    if (filterUserId) {
      orders = orders.filter(o => o.userId === filterUserId);
    }

    if (orders.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <i class="fa-solid fa-receipt" style="font-size: 2.5rem; opacity: 0.4; margin-bottom: 0.8rem;"></i>
          <h4 style="color: #fff; font-size: 1.1rem; margin-bottom: 0.3rem;">Nenhum pedido registrado ainda</h4>
          <p style="font-size: 0.82rem;">Adicione produtos ao carrinho e conclua a compra para visualizar seu histórico.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(o => {
      const dateFormatted = new Date(o.date).toLocaleString('pt-BR');
      const itemsListHtml = (o.items || []).map(i => `
        <div>• <strong>${i.qty}x</strong> ${i.name} (${i.color}) - ${formatMoney(i.totalItem || (i.price * i.qty))}</div>
      `).join('');

      return `
        <div class="order-card">
          <div class="order-card-header">
            <div>
              <span class="order-id-tag">${o.id}</span>
              <span class="order-date-tag" style="margin-left: 0.5rem;"><i class="fa-regular fa-clock"></i> ${dateFormatted}</span>
            </div>
            <span class="user-role-badge badge-role-admin" style="background: rgba(16, 185, 129, 0.15); color: #34d399; border-color: rgba(16, 185, 129, 0.4);">
              <i class="fa-brands fa-whatsapp"></i> ${o.status || 'Enviado no WhatsApp'}
            </span>
          </div>

          <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.5rem;">
            👤 <strong>${o.userName}</strong> | 📱 ${o.userPhone} | 📍 ${o.address}
          </div>

          <div class="order-items-list">
            ${itemsListHtml}
          </div>

          <div class="order-card-footer">
            <span style="font-size: 0.78rem; color: var(--text-muted);">
              Pagamento: <strong>${o.payment}</strong>
            </span>
            <div class="order-total-price">
              Total: ${formatMoney(o.total)}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  /* ==========================================================================
     GERENCIADOR DE USUÁRIOS & CONTAS (APENAS ADMINISTRADOR)
     ========================================================================== */
  async function openAdminUsersModal() {
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso restrito: apenas administradores podem gerenciar contas.', 'error');
      return;
    }

    const modal = document.getElementById('adminUsersModalOverlay');
    const searchInput = document.getElementById('adminUserSearchInput');
    if (searchInput) searchInput.value = '';

    if (API.isOnline) {
      try {
        const data = await API.request('/admin/users');
        if (data && Array.isArray(data.users)) {
          saveUsersToStorage(data.users);
        }
      } catch (e) {
        console.warn('Erro ao buscar usuários do SQLite:', e);
      }
    }

    renderAdminUsersList();
    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.remove('open');
    if (modal) modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAdminUsersModal() {
    const modal = document.getElementById('adminUsersModalOverlay');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function filterAdminUsersList() {
    const q = (document.getElementById('adminUserSearchInput').value || '').trim().toLowerCase();
    renderAdminUsersList(q);
  }

  function renderAdminUsersList(query = '') {
    const container = document.getElementById('adminUsersListContainer');
    if (!container) return;

    let users = getUsers();
    if (query) {
      users = users.filter(u => 
        (u.name && u.name.toLowerCase().includes(query)) ||
        (u.email && u.email.toLowerCase().includes(query)) ||
        (u.phone && u.phone.includes(query))
      );
    }

    if (users.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
          Nenhum usuário encontrado para esta busca.
        </div>
      `;
      return;
    }

    container.innerHTML = users.map(u => {
      const isSelf = state.currentUser && state.currentUser.id === u.id;
      const initials = u.name ? u.name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() : 'GF';
      const createdDate = new Date(u.createdAt).toLocaleDateString('pt-BR');

      let badgeHtml = '';
      if (u.role === 'admin') {
        badgeHtml = '<span class="user-role-badge badge-role-admin"><i class="fa-solid fa-crown"></i> Admin</span>';
      } else if (u.role === 'wholesale') {
        badgeHtml = '<span class="user-role-badge badge-role-wholesale"><i class="fa-solid fa-boxes-stacked"></i> Lojista Atacado</span>';
      } else {
        badgeHtml = '<span class="user-role-badge badge-role-customer"><i class="fa-solid fa-user"></i> Cliente Varejo</span>';
      }

      return `
        <div class="user-item-card">
          <div class="user-item-info">
            <div class="user-avatar-circle" style="width: 40px; height: 40px; font-size: 0.95rem;">${initials}</div>
            <div class="user-item-details">
              <div style="font-weight: 800; color: #fff; font-size: 0.92rem;">
                ${u.name} ${isSelf ? '<span style="color: var(--gold-primary); font-size: 0.75rem;">(Sua conta)</span>' : ''}
              </div>
              <div style="font-size: 0.76rem; color: var(--text-muted);">${u.email} • ${u.phone}</div>
              <div style="display: flex; gap: 0.5rem; align-items: center; margin-top: 4px;">
                ${badgeHtml}
                <span style="font-size: 0.7rem; color: var(--text-muted);">Desde ${createdDate}</span>
              </div>
            </div>
          </div>

          <div class="user-item-actions">
            ${u.role !== 'admin' ? `
              <button class="btn-role-action" onclick="window.app.changeUserRole('${u.id}', 'admin')" title="Dar permissão de administrador">
                <i class="fa-solid fa-crown" style="color: var(--gold-primary);"></i> Tornar Admin
              </button>
            ` : ''}
            ${u.role !== 'wholesale' ? `
              <button class="btn-role-action" onclick="window.app.changeUserRole('${u.id}', 'wholesale')" title="Ativar preços de atacado">
                <i class="fa-solid fa-boxes-stacked" style="color: #60a5fa;"></i> Mudar para Lojista
              </button>
            ` : ''}
            ${u.role !== 'customer' ? `
              <button class="btn-role-action" onclick="window.app.changeUserRole('${u.id}', 'customer')" title="Reverter para cliente comum">
                <i class="fa-solid fa-user" style="color: #34d399;"></i> Mudar para Varejo
              </button>
            ` : ''}
            ${!isSelf ? `
              <button class="btn-role-action danger" onclick="window.app.deleteUserAccount('${u.id}')" title="Excluir usuário">
                <i class="fa-solid fa-trash-can"></i> Excluir
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  async function changeUserRole(userId, newRole) {
    if (!hasAdminPermission()) return;

    if (API.isOnline) {
      try {
        await API.request(`/admin/users/${encodeURIComponent(userId)}/role`, {
          method: 'PUT',
          body: JSON.stringify({ role: newRole })
        });
      } catch (err) {
        showToast('Erro ao atualizar permissão no banco: ' + err.message, 'error');
        return;
      }
    }

    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      users[idx].role = newRole;
      saveUsersToStorage(users);
    }

    if (state.currentUser && state.currentUser.id === userId) {
      state.currentUser.role = newRole;
      setCurrentUser(state.currentUser);
    }

    renderAdminUsersList();
    showToast(`Nível de acesso atualizado para ${newRole.toUpperCase()} no SQLite!`, 'success');
  }

  async function deleteUserAccount(userId) {
    if (!hasAdminPermission()) return;
    if (state.currentUser && state.currentUser.id === userId) {
      showToast('Você não pode excluir sua própria conta conectada!', 'warning');
      return;
    }

    const users = getUsers();
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;

    if (!confirm(`Tem certeza que deseja excluir a conta de "${userToDelete.name}" (${userToDelete.email}) do banco de dados?`)) return;

    if (API.isOnline) {
      try {
        await API.request(`/admin/users/${encodeURIComponent(userId)}`, {
          method: 'DELETE'
        });
      } catch (err) {
        showToast('Erro ao excluir usuário no SQLite: ' + err.message, 'error');
        return;
      }
    }

    const filtered = users.filter(u => u.id !== userId);
    saveUsersToStorage(filtered);
    renderAdminUsersList();
    showToast('Conta excluída com sucesso do banco de dados.', 'info');
  }

  /* ==========================================================================
     ALTERAÇÃO DE SENHA
     ========================================================================== */
  function openChangePasswordModal() {
    if (!state.currentUser) {
      openAuthModal('login');
      return;
    }
    const modal = document.getElementById('changePasswordModalOverlay');
    const fCurrent = document.getElementById('currentPassword');
    const fNew = document.getElementById('newPassword');
    const fConfirm = document.getElementById('newPasswordConfirm');
    if (fCurrent) fCurrent.value = '';
    if (fNew) fNew.value = '';
    if (fConfirm) fConfirm.value = '';

    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.remove('open');
    if (modal) modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeChangePasswordModal() {
    const modal = document.getElementById('changePasswordModalOverlay');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  async function handleChangePasswordSubmit() {
    if (!state.currentUser) return;

    const currentPw = document.getElementById('currentPassword').value;
    const newPw = document.getElementById('newPassword').value;
    const newPwConfirm = document.getElementById('newPasswordConfirm').value;

    if (!currentPw || !newPw) {
      showToast('Preencha todos os campos.', 'warning');
      return;
    }

    if (newPw.length < 6) {
      showToast('A nova senha deve ter no mínimo 6 caracteres.', 'warning');
      return;
    }

    if (newPw !== newPwConfirm) {
      showToast('A confirmação da nova senha não coincide.', 'error');
      return;
    }

    const currentHashed = await hashPassword(currentPw);
    const newHashed = await hashPassword(newPw);

    // 1. Tenta atualizar senha diretamente no SQLite
    if (API.isOnline) {
      try {
        await API.request('/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({
            currentPasswordHash: currentHashed,
            newPasswordHash: newHashed
          })
        });
        state.currentUser.passwordHash = newHashed;
        setCurrentUser(state.currentUser);
        closeChangePasswordModal();
        showToast('Sua senha foi alterada com sucesso no banco SQLite!', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Senha atual incorreta.', 'error');
        return;
      }
    }

    // 2. Fallback modo local
    if (currentHashed !== state.currentUser.passwordHash) {
      showToast('Senha atual incorreta! Digite sua senha atual corretamente.', 'error');
      return;
    }

    const users = getUsers();
    const idx = users.findIndex(u => u.id === state.currentUser.id);
    if (idx !== -1) {
      users[idx].passwordHash = newHashed;
      saveUsersToStorage(users);
    }

    state.currentUser.passwordHash = newHashed;
    setCurrentUser(state.currentUser);
    closeChangePasswordModal();
    showToast('Sua senha foi alterada com sucesso!', 'success');
  }

  /* ==========================================================================
     PAINEL ADMINISTRATIVO & MODO EDIÇÃO
     ========================================================================== */
  function initAdminState() {
    const adminBar = document.getElementById('adminTopBar');
    if (adminBar) {
      if (hasAdminPermission() && state.isAdminActive) {
        adminBar.classList.add('active');
        document.body.classList.add('admin-mode-active');
      } else {
        adminBar.classList.remove('active');
        document.body.classList.remove('admin-mode-active');
      }
    }
  }

  function toggleAdminCatalogMode() {
    if (!hasAdminPermission()) {
      showToast('⛔ Apenas a conta de administrador pode ativar as ferramentas de edição.', 'error');
      return;
    }
    state.isAdminActive = !state.isAdminActive;
    initAdminState();
    renderProducts();
    updateAccountUI();
    showToast(
      state.isAdminActive ? '👑 Ferramentas de edição do catálogo ativadas!' : 'Modo edição ocultado.',
      state.isAdminActive ? 'success' : 'info'
    );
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
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso restrito: faça login com uma conta de administrador para publicar produtos.', 'error');
      openAuthModal('login');
      return;
    }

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
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso restrito: faça login com uma conta de administrador para editar produtos.', 'error');
      openAuthModal('login');
      return;
    }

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

  async function saveAdminProduct() {
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso negado: apenas a conta de administrador pode publicar ou editar produtos.', 'error');
      return;
    }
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

    let productPayload = null;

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
        productPayload = state.products[pIdx];
        showToast('✅ Produto atualizado no catálogo!', 'success');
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
      productPayload = newProduct;
      showToast('🚀 Novo anúncio publicado no catálogo!', 'success');
    }

    // Persiste no SQLite se conectado
    if (API.isOnline && productPayload) {
      try {
        if (id) {
          await API.request(`/products/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify(productPayload)
          });
        } else {
          await API.request('/products', {
            method: 'POST',
            body: JSON.stringify(productPayload)
          });
        }
      } catch (err) {
        console.warn('Aviso ao sincronizar produto no SQLite:', err);
      }
    }

    // Persist changes local cache
    localStorage.setItem('gazzano_custom_products', JSON.stringify(state.products));

    closeAdminProductModal();
    filterAndSortProducts();
    renderProducts();

    // Scroll to products catalog
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth' });
  }

  function deleteAdminProduct() {
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso negado: apenas administradores podem excluir produtos.', 'error');
      return;
    }
    const id = document.getElementById('adminProdId').value;
    if (!id) return;
    quickDeleteProduct(id);
    closeAdminProductModal();
  }

  async function quickDeleteProduct(productId) {
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso negado: apenas administradores podem excluir produtos.', 'error');
      return;
    }
    const prod = state.products.find(p => p.id === productId);
    const prodName = prod ? prod.name : 'este produto';
    if (!confirm(`Tem certeza que deseja remover "${prodName}" do catálogo e do banco de dados?`)) return;

    if (API.isOnline) {
      try {
        await API.request(`/products/${encodeURIComponent(productId)}`, {
          method: 'DELETE'
        });
      } catch (err) {
        console.warn('Erro ao excluir produto no SQLite:', err);
      }
    }

    state.products = state.products.filter(p => p.id !== productId);
    localStorage.setItem('gazzano_custom_products', JSON.stringify(state.products));
    filterAndSortProducts();
    renderProducts();
    showToast('🗑️ Anúncio removido do catálogo.', 'info');
  }

  function exportProductsFile() {
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso negado: apenas administradores podem exportar o catálogo.', 'error');
      return;
    }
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

  async function resetToDefaultCatalog() {
    if (!hasAdminPermission()) {
      showToast('⛔ Acesso negado: apenas administradores podem restaurar o catálogo.', 'error');
      return;
    }
    if (!confirm('Deseja realmente restaurar o catálogo original de fábrica? Todas as suas edições personalizadas serão redefinidas no banco de dados para o padrão inicial.')) return;

    if (API.isOnline) {
      try {
        const res = await API.request('/products/reset', { method: 'POST' });
        if (res && Array.isArray(res.products)) {
          state.products = res.products;
        }
      } catch (err) {
        console.warn('Erro ao restaurar catálogo no SQLite:', err);
        state.products = [...PRODUCTS];
      }
    } else {
      state.products = [...PRODUCTS];
    }

    localStorage.removeItem('gazzano_custom_products');
    filterAndSortProducts();
    renderProducts();
    showToast('🔄 Catálogo restaurado para a versão padrão original!', 'success');
  }

  /* ==========================================================================
     GERENCIADOR DO BANCO DE DADOS RELACIONAL SQLITE
     ========================================================================== */
  async function openAdminDatabaseModal() {
    const modal = document.getElementById('adminDatabaseModalOverlay');
    if (!modal) return;

    await syncDatabaseNow(false);

    const dd = document.getElementById('accountDropdownMenu');
    if (dd) dd.classList.remove('open');

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAdminDatabaseModal() {
    const modal = document.getElementById('adminDatabaseModalOverlay');
    if (modal) modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  async function syncDatabaseNow(notify = true) {
    const health = await API.checkHealth();
    const usersCountEl = document.getElementById('dbModalUsersCount');
    const prodsCountEl = document.getElementById('dbModalProdsCount');
    const ordersCountEl = document.getElementById('dbModalOrdersCount');
    const diskStatusEl = document.getElementById('dbModalDiskStatus');
    const pathEl = document.getElementById('dbModalFilePath');
    const headerTitle = document.getElementById('dbModalStatusTitle');
    const headerSub = document.getElementById('dbModalStatusSub');
    const dot = document.getElementById('dbModalStatusDot');

    if (API.isOnline && health.database) {
      const stats = health.database;
      if (usersCountEl) usersCountEl.innerText = stats.usersCount;
      if (prodsCountEl) prodsCountEl.innerText = stats.productsCount;
      if (ordersCountEl) ordersCountEl.innerText = stats.ordersCount;
      if (diskStatusEl) {
        diskStatusEl.innerText = stats.sqliteAvailable ? 'Gravado (WAL)' : 'Memória';
        diskStatusEl.style.color = '#34d399';
      }
      if (pathEl) pathEl.innerText = stats.dbPath;
      if (headerTitle) headerTitle.innerText = 'SQLite 3 Conectado e Persistente';
      if (headerSub) headerSub.innerText = `Servidor ativo na porta 3000 • Arquivo persistido em disco`;
      if (dot) {
        dot.style.background = '#10b981';
        dot.style.boxShadow = '0 0 10px #10b981';
      }

      const badge = document.getElementById('dbStatusBadge');
      const badgeText = document.getElementById('dbStatusBadgeText');
      if (badge) badge.className = 'db-status-badge';
      if (badgeText) badgeText.innerText = 'SQLite Ativo';

      if (notify) showToast('🟢 Banco de Dados SQLite sincronizado com sucesso!', 'success');
    } else {
      const localUsers = getUsers().length;
      const localProds = state.products.length;
      const localOrders = getOrders().length;

      if (usersCountEl) usersCountEl.innerText = localUsers;
      if (prodsCountEl) prodsCountEl.innerText = localProds;
      if (ordersCountEl) ordersCountEl.innerText = localOrders;
      if (diskStatusEl) {
        diskStatusEl.innerText = 'Local (Offline)';
        diskStatusEl.style.color = '#fbbf24';
      }
      if (pathEl) pathEl.innerText = 'Inicie "npm start" no terminal para conectar ao SQLite em data/gazzano.db';
      if (headerTitle) headerTitle.innerText = 'Modo Local (Offline)';
      if (headerSub) headerSub.innerText = 'Execute "npm start" ou "node server.js" para ativar o banco SQLite em disco.';
      if (dot) {
        dot.style.background = '#f59e0b';
        dot.style.boxShadow = '0 0 10px #f59e0b';
      }

      const badge = document.getElementById('dbStatusBadge');
      const badgeText = document.getElementById('dbStatusBadgeText');
      if (badge) badge.className = 'db-status-badge offline';
      if (badgeText) badgeText.innerText = 'Modo Local (Offline)';

      if (notify) showToast('Aviso: Operando em modo offline. Inicie o servidor com "npm start".', 'warning');
    }
  }

  function downloadDatabaseBackup() {
    if (!API.isOnline) {
      showToast('O servidor SQLite não está em execução. Inicie com "npm start" para baixar o backup .db.', 'warning');
      return;
    }
    if (!hasAdminPermission()) {
      showToast('Apenas administradores podem baixar a cópia do banco.', 'error');
      return;
    }
    window.location.href = '/api/admin/backup';
    showToast('Iniciando download do arquivo SQLite gazzano_backup.db...', 'success');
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
    // Lightbox
    openLightbox,
    closeLightbox,
    // Sistema Completo de Contas & Auth
    handleAccountButtonClick,
    toggleAccountDropdown,
    openAuthModal,
    closeAuthModal,
    switchAuthTab,
    selectAccountType,
    togglePasswordVisibility,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleForgotSubmit,
    logoutUser,
    openUserProfileModal,
    closeUserProfileModal,
    saveUserProfile,
    openUserOrdersModal,
    openAllOrdersModal,
    closeUserOrdersModal,
    openAdminUsersModal,
    closeAdminUsersModal,
    filterAdminUsersList,
    changeUserRole,
    deleteUserAccount,
    openChangePasswordModal,
    closeChangePasswordModal,
    handleChangePasswordSubmit,
    toggleAdminCatalogMode,
    // Banco de Dados Relacional SQLite
    openAdminDatabaseModal,
    closeAdminDatabaseModal,
    syncDatabaseNow,
    downloadDatabaseBackup,
    // Gestão do Catálogo Admin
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
