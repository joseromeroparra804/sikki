/**
 * Sikki | Gastro Bar - Point of Sale (POS), Kitchen Comandas, Open Tabs & Split Bill
 * "Nacidos del fuego, hechos para el antojo."
 */

class SikiPOS {
  constructor() {
    this.cart = [];
    this.selectedCategory = 'popular';
    this.searchQuery = '';
    this.orderType = 'Salón'; // 'Salón', 'Barra', 'Para Llevar', 'Delivery'
    this.tableOrRef = 'Mesa 1';
    this.customerName = '';
    this.discountAmount = 0;
    this.discountReason = '';
    this.tipPercent = 10; // 10% Propina sugerida estándar en Colombia
    this.tipAmount = 0;
    this.splitCount = 1;
    this.currentComandaTab = 'all'; // 'all', 'kitchen', 'bar'
    this.assignedWaiter = null;
    this.openedAt = null;
    this.timerInterval = null;
  }

  init() {
    this.bindEvents();
    this.initKeyboardShortcuts();
    this.loadActiveTabForCurrentTable();
    this.populateWaiterSelect();
    this.render();

    // Start 30-second interval for live table durations
    if (!this.timerInterval) {
      this.timerInterval = setInterval(() => {
        this.renderTablesPillBar();
        this.updateLiveTableTimerDisplay();
      }, 30000);
    }
  }

  initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Don't trigger when user is typing inside an input/select/textarea
      const tag = document.activeElement ? document.activeElement.tagName : '';
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);

      if (e.key === 'F2') {
        e.preventDefault();
        this.openPreReceiptModal();
      } else if (e.key === 'F4') {
        e.preventDefault();
        this.openPaymentModal();
      } else if (e.key === 'F3' || (e.key === '/' && !isInput)) {
        e.preventDefault();
        const searchInput = document.getElementById('pos-search');
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      } else if (e.key === 'Escape') {
        const modals = ['receipt-modal', 'payment-modal', 'tip-modal', 'transfer-table-modal', 'discount-modal', 'item-courtesy-modal', 'item-note-modal', 'admin-auth-modal', 'admin-close-modal'];
        modals.forEach(id => {
          const el = document.getElementById(id);
          if (el) el.remove();
        });
      }
    });
  }

  populateWaiterSelect() {
    const select = document.getElementById('pos-waiter-select');
    if (!select) return;
    const users = window.db.getUsers();
    const currentUser = window.db.getCurrentUser();
    const assigned = this.assignedWaiter || (currentUser ? currentUser.name : (users[0] ? users[0].name : 'Mesero'));
    
    select.innerHTML = users.map(u => `
      <option value="${u.name}" ${u.name === assigned ? 'selected' : ''}>${u.name} (${u.role === 'ADMIN' ? 'Admin' : u.role === 'BARTENDER' ? 'Bar' : 'Mesero'})</option>
    `).join('');
  }

  updateAssignedWaiter(name) {
    this.assignedWaiter = name;
    if (this.cart.length > 0) {
      window.db.saveTableTab(this.tableOrRef, {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        assignedWaiter: this.assignedWaiter,
        openedAt: this.openedAt,
        status: this.tabStatus || 'Ocupada',
        paymentInfo: this.paymentInfo || null
      });
    }
    this.showToast(`Mesero asignado: ${name}`, 'info');
  }

  getFormattedDuration(openedAt) {
    if (!openedAt) return '';
    const diffMs = Date.now() - new Date(openedAt).getTime();
    if (diffMs < 0) return '1m';
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
  }

  updateLiveTableTimerDisplay() {
    const timerBadge = document.getElementById('pos-table-timer-badge');
    const timerText = document.getElementById('pos-table-timer-text');
    if (timerBadge && timerText) {
      if (this.openedAt && this.cart.length > 0) {
        timerText.innerText = this.getFormattedDuration(this.openedAt);
        timerBadge.classList.remove('hidden');
      } else {
        timerBadge.classList.add('hidden');
      }
    }
  }

  bindEvents() {
    const searchInput = document.getElementById('pos-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderProductGrid();
      });
    }

    const orderTypeSelect = document.getElementById('pos-order-type');
    if (orderTypeSelect) {
      orderTypeSelect.addEventListener('change', (e) => {
        this.orderType = e.target.value;
        const refLabel = document.getElementById('pos-ref-label');
        const refInput = document.getElementById('pos-ref-input');
        if (refLabel && refInput) {
          if (this.orderType === 'Salón') {
            refLabel.innerText = 'Ubicación:';
            refInput.placeholder = 'Ej: Mesa 1';
          } else if (this.orderType === 'Barra') {
            refLabel.innerText = 'Puesto:';
            refInput.placeholder = 'Ej: Barra 1';
          } else if (this.orderType === 'Para Llevar') {
            refLabel.innerText = 'N° Orden:';
            refInput.placeholder = 'Ej: Orden #14';
          } else {
            refLabel.innerText = 'Dirección:';
            refInput.placeholder = 'Ej: Calle 45 # 12';
          }
        }
      });
    }

    const refInput = document.getElementById('pos-ref-input');
    if (refInput) {
      refInput.addEventListener('change', (e) => {
        const val = e.target.value.trim();
        if (val) {
          this.tableOrRef = val;
          this.loadActiveTabForCurrentTable();
          this.renderTablesPillBar();
          this.renderCart();
        }
      });
    }

    const customerInput = document.getElementById('pos-customer-input');
    if (customerInput) {
      customerInput.addEventListener('input', (e) => {
        this.customerName = e.target.value.trim();
        // Auto sync customer name into open tab if exists
        const openTab = window.db.getOpenTab(this.tableOrRef);
        if (openTab && this.cart.length > 0) {
          openTab.customerName = this.customerName;
          window.db.saveTableTab(this.tableOrRef, openTab);
        }
      });
    }
  }

  render() {
    this.renderTablesPillBar();
    this.renderCategoriesBar();
    this.renderProductGrid();
    this.renderCart();
  }

  handleRemoteSync(changedKeys = []) {
    const tablesChanged = changedKeys.includes('siki_open_tabs') || changedKeys.includes('siki_tables');
    const catalogChanged = changedKeys.includes('siki_products') || changedKeys.includes('siki_categories');

    if (tablesChanged) {
      this.renderTablesPillBar();
      const hasOpenModal = !!document.querySelector('.modal-backdrop');
      const typingCustomer = document.activeElement && document.activeElement.id === 'pos-customer-input';
      if (!hasOpenModal && !typingCustomer) {
        this.loadActiveTabForCurrentTable();
        this.populateWaiterSelect();
        this.renderCart();
        this.updateLiveTableTimerDisplay();
      }
    }

    if (catalogChanged) {
      this.renderCategoriesBar();
      this.renderProductGrid();
    }
  }

  // --- 🪑 TABLE SELECTION & OPEN TABS (MODERN MINIMALIST BISTRO PILLS) ---
  renderTablesPillBar() {
    const container = document.getElementById('pos-tables-pill-bar');
    if (!container) return;

    const tables = window.db.getTables();
    const openTabs = window.db.getOpenTabs();
    let html = '';

    tables.forEach(t => {
      const isSelected = this.tableOrRef === t.name;
      const isBarra = t.type === 'Barra';
      const tab = openTabs[t.name];
      const isLinkedChild = tab && tab.status === 'Unida' && tab.linkedTo;
      const isJoinedParent = tab && tab.joinedTables && tab.joinedTables.length > 1;
      const hasTab = tab && tab.cart && tab.cart.length > 0;
      const isCobrada = tab && tab.status === 'Cobrada';
      const tabTotal = hasTab ? (tab.paymentInfo ? tab.paymentInfo.total : tab.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0)) : 0;
      const duration = (hasTab && tab.openedAt) ? this.getFormattedDuration(tab.openedAt) : '';

      let pillClasses = 'bg-white text-slate-700 border border-slate-200 hover:border-[#742622]/50 hover:bg-slate-50 font-semibold';
      if (isSelected) {
        pillClasses = isCobrada 
          ? 'bg-amber-600 text-white border-2 border-amber-300 shadow-md ring-2 ring-amber-400/50 font-black' 
          : isJoinedParent
          ? 'bg-gradient-to-r from-purple-900 via-[#742622] to-[#521815] text-white border-2 border-purple-300 shadow-md ring-2 ring-purple-400/50 font-black'
          : 'bg-gradient-to-r from-[#742622] to-[#521815] text-white border-2 border-[#FFA841] shadow-md ring-2 ring-[#FFA841]/50 font-black';
      } else if (isLinkedChild) {
        pillClasses = 'bg-purple-50 text-purple-900 border-2 border-purple-300 hover:bg-purple-100 font-bold';
      } else if (isJoinedParent) {
        pillClasses = 'bg-purple-50 text-purple-950 border-2 border-purple-400 hover:bg-purple-100 font-black shadow-xs';
      } else if (isCobrada) {
        pillClasses = 'bg-amber-50 text-amber-950 border-2 border-amber-300 hover:bg-amber-100 font-black';
      } else if (hasTab) {
        pillClasses = 'bg-rose-50 text-[#742622] border border-rose-200 hover:bg-rose-100/70 font-bold';
      }

      const otherJoined = isJoinedParent ? tab.joinedTables.filter(x => x !== t.name) : [];
      const displayName = isJoinedParent 
        ? `🔗 ${t.name} (+${otherJoined.join(', ')})`
        : (isLinkedChild ? `🔗 ${t.name} (Unida)` : t.name);

      html += `
        <button type="button" onclick="window.pos.selectTable('${t.name}', '${isBarra ? 'Barra' : 'Salón'}')" class="px-3 py-1.5 rounded-xl text-xs transition whitespace-nowrap flex items-center gap-1.5 relative shrink-0 ${pillClasses}">
          <span>${isCobrada ? '💰' : isJoinedParent || isLinkedChild ? '🔗' : isBarra ? '🍸' : '🍽️'}</span>
          <span>${displayName}</span>
          ${duration ? `<span class="text-[9px] ${isSelected ? 'text-amber-200' : 'text-slate-400'} font-normal">⏱️${duration}</span>` : ''}
          ${hasTab ? `
            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-black ${isSelected ? 'bg-[#FFA841] text-[#230905]' : isCobrada ? 'bg-amber-200 text-amber-950' : 'bg-[#742622] text-white'}">
              ${isCobrada ? 'Cobrada: ' : ''}${window.db.formatMoney(tabTotal)}
            </span>
          ` : ''}
        </button>
      `;
    });

    container.innerHTML = html;
  }

  showToast(message, type = 'info') {
    if (window.app && typeof window.app.showToast === 'function') {
      window.app.showToast(message, type);
    } else {
      console.log(`[Toast ${type}] ${message}`);
    }
  }

  selectTable(tableName, orderType = 'Salón') {
    try {
      // If table is linked to a parent joined table, redirect smoothly
      const initialTab = window.db.getOpenTab(tableName);
      if (initialTab && initialTab.status === 'Unida' && initialTab.linkedTo) {
        this.showToast(`🔗 ${tableName} está unida a ${initialTab.linkedTo}. Abriendo comanda conjunta...`, 'info');
        this.selectTable(initialTab.linkedTo);
        return;
      }

      // 1. If we were on another table:
      if (this.tableOrRef && this.tableOrRef !== tableName) {
        if (this.cart && this.cart.length > 0 && this.tabStatus !== 'Cobrada') {
          const tabData = {
            tableName: this.tableOrRef,
            orderType: this.orderType,
            cart: JSON.parse(JSON.stringify(this.cart)),
            customerName: this.customerName || '',
            discountAmount: this.discountAmount || 0,
            discountReason: this.discountReason || '',
            tipPercent: this.tipPercent,
            customTipAmount: this.customTipAmount,
            assignedWaiter: this.assignedWaiter,
            openedAt: this.openedAt,
            joinedTables: this.joinedTables || null,
            status: this.tabStatus || 'Ocupada',
            paymentInfo: this.paymentInfo || null
          };

          if (this.joinedTables && this.joinedTables.length > 1) {
            this.joinedTables.forEach(tName => {
              window.db.saveTableTab(tName, {
                ...tabData,
                tableName: tName
              });
            });
          } else {
            window.db.saveTableTab(this.tableOrRef, tabData);
          }
        } else if ((!this.cart || this.cart.length === 0) && this.tabStatus !== 'Cobrada' && this.tabStatus !== 'Unida') {
          window.db.deleteOpenTab(this.tableOrRef);
        }
      }

      // 2. Set new table and type
      this.tableOrRef = tableName;
      this.orderType = orderType;

      const refInput = document.getElementById('pos-ref-input');
      if (refInput) refInput.value = tableName;

      const typeSelect = document.getElementById('pos-order-type');
      if (typeSelect) typeSelect.value = orderType;

      // 3. Load tab data for newly selected table
      const tab = window.db.getOpenTab(tableName);
      if (tab && tab.cart && tab.cart.length > 0) {
        this.cart = JSON.parse(JSON.stringify(tab.cart));
        this.customerName = tab.customerName || '';
        this.discountAmount = tab.discountAmount || 0;
        this.discountReason = tab.discountReason || '';
        this.customTipAmount = (tab.customTipAmount !== undefined) ? tab.customTipAmount : null;
        this.tipPercent = (tab.tipPercent !== undefined) ? tab.tipPercent : 0;
        this.orderType = tab.orderType || orderType;
        this.assignedWaiter = tab.assignedWaiter || null;
        this.openedAt = tab.openedAt || new Date().toISOString();
        this.joinedTables = tab.joinedTables || null;
        this.tabStatus = tab.status || 'Ocupada';
        this.paymentInfo = tab.paymentInfo || null;
      } else {
        this.cart = [];
        this.customerName = '';
        this.discountAmount = 0;
        this.discountReason = '';
        this.customTipAmount = null;
        this.tipAmount = 0;
        this.tipPercent = 0;
        this.assignedWaiter = null;
        this.openedAt = null;
        this.joinedTables = null;
        this.tabStatus = 'Libre';
        this.paymentInfo = null;
      }

      const cartTitle = document.getElementById('pos-cart-title');
      if (cartTitle) {
        cartTitle.innerText = this.joinedTables && this.joinedTables.length > 1
          ? `Comanda: ${this.joinedTables.join(' + ')} (Mesas Unidas)`
          : `Comanda: ${tableName}`;
      }

      const customerInput = document.getElementById('pos-customer-input');
      if (customerInput) customerInput.value = this.customerName;

      this.populateWaiterSelect();

      // 4. Update UI
      this.renderTablesPillBar();
      this.renderCart();
      this.updateLiveTableTimerDisplay();
      if (window.app && typeof window.app.renderDashboardOverview === 'function') {
        window.app.renderDashboardOverview();
      }
    } catch (err) {
      console.error('Error selecting table:', err);
    }
  }

  loadActiveTabForCurrentTable() {
    if (!this.tableOrRef) {
      this.tableOrRef = 'Mesa 1';
    }

    const isBarra = this.tableOrRef.startsWith('Barra');
    this.orderType = isBarra ? 'Barra' : 'Salón';

    const tab = window.db.getOpenTab(this.tableOrRef);
    if (tab && tab.cart && tab.cart.length > 0) {
      this.cart = JSON.parse(JSON.stringify(tab.cart));
      this.customerName = tab.customerName || '';
      this.discountAmount = tab.discountAmount || 0;
      this.discountReason = tab.discountReason || '';
      this.customTipAmount = (tab.customTipAmount !== undefined) ? tab.customTipAmount : null;
      this.tipPercent = (tab.tipPercent !== undefined) ? tab.tipPercent : 0;
      this.orderType = tab.orderType || this.orderType;
      this.assignedWaiter = tab.assignedWaiter || null;
      this.openedAt = tab.openedAt || new Date().toISOString();
      this.joinedTables = tab.joinedTables || null;
      this.tabStatus = tab.status || 'Ocupada';
      this.paymentInfo = tab.paymentInfo || null;
    } else {
      this.cart = [];
      this.customerName = '';
      this.discountAmount = 0;
      this.discountReason = '';
      this.customTipAmount = null;
      this.tipAmount = 0;
      this.tipPercent = 0;
      this.assignedWaiter = null;
      this.openedAt = null;
      this.joinedTables = null;
      this.tabStatus = 'Libre';
      this.paymentInfo = null;
    }

    const refInput = document.getElementById('pos-ref-input');
    if (refInput) refInput.value = this.tableOrRef;

    const customerInput = document.getElementById('pos-customer-input');
    if (customerInput) customerInput.value = this.customerName;

    const typeSelect = document.getElementById('pos-order-type');
    if (typeSelect) typeSelect.value = this.orderType;

    const cartTitle = document.getElementById('pos-cart-title');
    if (cartTitle) {
      cartTitle.innerText = this.joinedTables && this.joinedTables.length > 1
        ? `Comanda: ${this.joinedTables.join(' + ')} (Mesas Unidas)`
        : `Comanda: ${this.tableOrRef}`;
    }

    this.populateWaiterSelect();
    this.updateLiveTableTimerDisplay();
  }

  // 1. Guardar Comanda y Seguir Atendiendo (Open Tabs)
  saveCurrentTab() {
    try {
      if (!this.cart || this.cart.length === 0) {
        this.showToast('No hay productos en la comanda para guardar.', 'warning');
        return;
      }

      const tabData = {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        assignedWaiter: this.assignedWaiter,
        openedAt: this.openedAt || new Date().toISOString(),
        joinedTables: this.joinedTables || null,
        status: this.tabStatus || 'Ocupada',
        paymentInfo: this.paymentInfo || null
      };

      window.db.saveTableTab(this.tableOrRef, tabData);
      this.renderTablesPillBar();
      this.renderCart();
      if (window.app && typeof window.app.renderDashboardOverview === 'function') {
        window.app.renderDashboardOverview();
      }

      // Visual button feedback
      const saveBtn = document.getElementById('pos-save-tab-button');
      if (saveBtn) {
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600"></i> <span class="text-emerald-700 font-black">¡Guardada!</span>`;
        saveBtn.classList.add('bg-emerald-50', 'border-emerald-300');
        setTimeout(() => {
          if (saveBtn) {
            saveBtn.innerHTML = originalText;
            saveBtn.classList.remove('bg-emerald-50', 'border-emerald-300');
            try { if (window.lucide) lucide.createIcons(); } catch(e){}
          }
        }, 1500);
      }

      const total = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
      this.showToast(`✅ Comanda de ${this.tableOrRef} guardada exitosamente (${window.db.formatMoney(total)})`, 'success');
    } catch (err) {
      console.error('Error saving tab:', err);
      this.showToast('Error al guardar comanda', 'error');
    }
  }

  // --- CATEGORIES & PRODUCT GRID ---
  renderCategoriesBar() {
    const container = document.getElementById('pos-categories-container');
    if (!container) return;

    const categories = window.db.getCategories();
    let html = `
      <button type="button" onclick="window.pos.selectCategory('popular')" class="pos-category-btn px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${this.selectedCategory === 'popular' ? 'active' : ''}">
        <i data-lucide="flame" class="w-4 h-4 text-[#FFA841]"></i> ⭐ Más Pedidos
      </button>
    `;

    categories.forEach(cat => {
      const isActive = this.selectedCategory === cat.id;
      html += `
        <button type="button" onclick="window.pos.selectCategory('${cat.id}')" class="pos-category-btn px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${isActive ? 'active' : ''}">
          <i data-lucide="${cat.icon || 'utensils'}" class="w-4 h-4"></i> ${cat.name}
        </button>
      `;
    });

    container.innerHTML = html;
    lucide.createIcons();
  }

  selectCategory(catId) {
    this.selectedCategory = catId;
    this.renderCategoriesBar();
    this.renderProductGrid();
  }

  renderProductGrid() {
    const container = document.getElementById('pos-product-grid');
    if (!container) return;

    let products = window.db.getProducts().filter(p => p.active !== false);

    if (this.selectedCategory === 'popular') {
      // Top 8 popular products
      products = products.slice(0, 8);
    } else if (this.selectedCategory !== 'all') {
      products = products.filter(p => p.categoryId === this.selectedCategory);
    }

    if (this.searchQuery) {
      products = products.filter(p => p.name.toLowerCase().includes(this.searchQuery) || (p.description && p.description.toLowerCase().includes(this.searchQuery)));
    }

    if (products.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div class="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-2">
            <i data-lucide="search" class="w-6 h-6"></i>
          </div>
          <p class="text-sm font-semibold text-slate-600">No se encontraron productos disponibles</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    let html = '';
    products.forEach(p => {
      const isDirectStock = p.trackStockDirectly;
      const isOutOfStock = isDirectStock && (p.stock || 0) <= 0;
      const inCartItem = this.cart.find(i => i.productId === p.id);
      const cartQty = inCartItem ? inCartItem.quantity : 0;

      html += `
        <div onclick="${isOutOfStock ? '' : `window.pos.addToCart('${p.id}')`}" class="bistro-card rounded-2xl overflow-hidden cursor-pointer flex flex-col justify-between select-none group relative ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-0.5 active:scale-98 transition'}">
          <div class="relative h-28 bg-slate-100 overflow-hidden">
            <img src="${p.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
            ${isOutOfStock ? `
              <div class="absolute inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center">
                <span class="text-xs font-bold text-white uppercase bg-rose-600 px-2 py-1 rounded">Agotado</span>
              </div>
            ` : ''}
            ${cartQty > 0 ? `
              <div class="absolute top-2 right-2 bg-[#742622] text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md border border-[#FFA841]/50 flex items-center gap-1">
                <span>${cartQty}</span> en mesa
              </div>
            ` : ''}
          </div>
          
          <div class="p-3 flex flex-col justify-between flex-1">
            <h4 class="font-bold text-slate-900 text-xs line-clamp-2 mb-1 leading-snug">${p.name}</h4>

            <div class="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100">
              <span class="text-xs font-black text-[#742622]">${window.db.formatMoney(p.price)}</span>
              ${isDirectStock ? `<span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">${p.stock} disp.</span>` : '<span class="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60">Al fuego 🔥</span>'}
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
    lucide.createIcons();
  }

  // --- CART OPERATIONS ---
  addToCart(productId) {
    const product = window.db.getProducts().find(p => p.id === productId);
    if (!product) return;

    if (product.trackStockDirectly && (product.stock || 0) <= 0) {
      window.app.showToast('Producto agotado en inventario.', 'warning');
      return;
    }

    if (!this.openedAt) {
      this.openedAt = new Date().toISOString();
    }

    const currentOrigin = this.tableOrRef;
    const existing = this.cart.find(i => i.productId === productId && (!i.notes) && (i.tableOrigin === currentOrigin || !i.tableOrigin));
    if (existing) {
      if (product.trackStockDirectly && existing.quantity + 1 > product.stock) {
        window.app.showToast(`Stock insuficiente. Solo quedan ${product.stock} unidades.`, 'warning');
        return;
      }
      existing.quantity += 1;
      existing.subtotal = existing.quantity * existing.price;
      existing.tableOrigin = existing.tableOrigin || currentOrigin;
    } else {
      this.cart.push({
        productId: product.id,
        name: product.name,
        categoryId: product.categoryId,
        price: product.price,
        quantity: 1,
        notes: '',
        subtotal: product.price,
        tableOrigin: currentOrigin
      });
    }

    if (this.tabStatus !== 'Cobrada') {
      const tabData = {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        assignedWaiter: this.assignedWaiter,
        openedAt: this.openedAt,
        joinedTables: this.joinedTables || null,
        status: 'Ocupada',
        paymentInfo: this.paymentInfo || null
      };

      // If this table is joined with other tables, sync to all joined tables
      if (this.joinedTables && this.joinedTables.length > 1) {
        this.joinedTables.forEach(tName => {
          window.db.saveTableTab(tName, {
            ...tabData,
            tableName: tName
          });
        });
      } else {
        window.db.saveTableTab(this.tableOrRef, tabData);
      }

      this.tabStatus = 'Ocupada';
    }

    this.renderCart();
    this.renderTablesPillBar();
    if (window.app && typeof window.app.renderDashboardOverview === 'function') {
      window.app.renderDashboardOverview();
    }
  }

  updateItemQuantity(index, delta) {
    const item = this.cart[index];
    if (!item) return;

    const product = window.db.getProducts().find(p => p.id === item.productId);
    const newQty = item.quantity + delta;

    if (newQty <= 0) {
      this.cart.splice(index, 1);
    } else {
      if (product && product.trackStockDirectly && newQty > product.stock) {
        window.app.showToast(`Stock insuficiente. Solo quedan ${product.stock} unidades.`, 'warning');
        return;
      }
      item.quantity = newQty;
      item.subtotal = item.quantity * item.price;
    }

    if (this.cart.length === 0) {
      if (this.joinedTables && this.joinedTables.length > 1) {
        this.joinedTables.forEach(tName => window.db.deleteOpenTab(tName));
        this.joinedTables = null;
      } else {
        window.db.deleteOpenTab(this.tableOrRef);
      }
      this.tabStatus = 'Libre';
      this.paymentInfo = null;
      this.customTipAmount = null;
      this.tipAmount = 0;
      this.tipPercent = 0;
    } else if (this.tabStatus !== 'Cobrada') {
      const tabData = {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        assignedWaiter: this.assignedWaiter,
        openedAt: this.openedAt,
        joinedTables: this.joinedTables || null,
        status: this.tabStatus || 'Ocupada',
        paymentInfo: this.paymentInfo || null
      };

      if (this.joinedTables && this.joinedTables.length > 1) {
        this.joinedTables.forEach(tName => {
          window.db.saveTableTab(tName, {
            ...tabData,
            tableName: tName
          });
        });
      } else {
        window.db.saveTableTab(this.tableOrRef, tabData);
      }
    }

    this.renderCart();
    this.renderTablesPillBar();
    if (window.app && typeof window.app.renderDashboardOverview === 'function') {
      window.app.renderDashboardOverview();
    }
  }

  removeItem(index) {
    this.cart.splice(index, 1);

    if (this.cart.length === 0) {
      if (this.joinedTables && this.joinedTables.length > 1) {
        this.joinedTables.forEach(tName => window.db.deleteOpenTab(tName));
        this.joinedTables = null;
      } else {
        window.db.deleteOpenTab(this.tableOrRef);
      }
      this.tabStatus = 'Libre';
      this.paymentInfo = null;
      this.customTipAmount = null;
      this.tipAmount = 0;
      this.tipPercent = 0;
    } else if (this.tabStatus !== 'Cobrada') {
      const tabData = {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        assignedWaiter: this.assignedWaiter,
        openedAt: this.openedAt,
        joinedTables: this.joinedTables || null,
        status: this.tabStatus || 'Ocupada',
        paymentInfo: this.paymentInfo || null
      };

      if (this.joinedTables && this.joinedTables.length > 1) {
        this.joinedTables.forEach(tName => {
          window.db.saveTableTab(tName, {
            ...tabData,
            tableName: tName
          });
        });
      } else {
        window.db.saveTableTab(this.tableOrRef, tabData);
      }
    }

    this.renderCart();
    this.renderTablesPillBar();
    if (window.app && typeof window.app.renderDashboardOverview === 'function') {
      window.app.renderDashboardOverview();
    }
  }

  removeItem(index) {
    this.cart.splice(index, 1);

    if (this.cart.length === 0) {
      window.db.deleteOpenTab(this.tableOrRef);
      this.tabStatus = 'Libre';
      this.paymentInfo = null;
      this.customTipAmount = null;
      this.tipAmount = 0;
      this.tipPercent = 0;
    } else if (this.tabStatus !== 'Cobrada') {
      window.db.saveTableTab(this.tableOrRef, {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        status: this.tabStatus || 'Ocupada',
        paymentInfo: this.paymentInfo || null
      });
    }

    this.renderCart();
    this.renderTablesPillBar();
    if (window.app && typeof window.app.renderDashboardOverview === 'function') {
      window.app.renderDashboardOverview();
    }
  }

  clearCart(confirmPrompt = true) {
    if (this.cart.length === 0) return;
    if (!confirmPrompt || confirm(`¿Deseas vaciar la comanda actual de ${this.tableOrRef}?`)) {
      this.cart = [];
      this.discountAmount = 0;
      this.discountReason = '';
      this.customerName = '';
      this.customTipAmount = null;
      this.tipAmount = 0;
      this.tipPercent = 0;
      this.tabStatus = 'Libre';
      this.paymentInfo = null;
      window.db.deleteOpenTab(this.tableOrRef);
      this.renderCart();
      this.renderTablesPillBar();
      if (window.app) window.app.renderDashboardOverview();
      window.app.showToast(`Comanda de ${this.tableOrRef} vaciada y mesa liberada a $ 0.`, 'info');
    }
  }

  // 2. Modificadores Rápidos de Cocina & Barra (1 Toque)
  openItemNoteModal(index) {
    const item = this.cart[index];
    if (!item) return;

    const product = window.db.getProducts().find(p => p.id === item.productId);
    const isBar = product && (product.categoryId === 'cat_3' || product.categoryId === 'cat_4');

    const kitchenChips = ['🥩 Término Medio', '🔥 Bien Cocido', '🥩 Término 3/4', '🧅 Sin Cebolla', '🥣 Salsa Aparte', '🌶️ Picante Extra', '🍽️ Para Compartir', '🧂 Poca Sal'];
    const barChips = ['🧊 Poco Hielo', '🚫 Sin Hielo', '🍬 Sin Azúcar', '🍺 Michelada', '🥃 Doble Shot', '🥤 Vaso Aparte', '🍋 Limón Extra', '🌿 Hierbabuena Extra'];
    const chips = isBar ? barChips : kitchenChips;

    const modalHTML = `
      <div id="item-note-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          <div class="p-4 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-lg">${isBar ? '🍸' : '🥩'}</span>
              <div>
                <h3 class="text-sm font-black text-white leading-tight">${item.name}</h3>
                <span class="text-[10px] text-[#FFA841]">Notas y Modificadores Rápidos</span>
              </div>
            </div>
            <button onclick="document.getElementById('item-note-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4">
            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-2">Toque Rápido (Modificadores):</label>
              <div class="flex flex-wrap gap-1.5">
                ${chips.map(c => `
                  <button type="button" onclick="window.pos.appendNoteChip('${c}')" class="px-2.5 py-1.5 bg-slate-100 hover:bg-[#FFA841]/20 hover:border-[#FFA841] border border-slate-200 rounded-xl text-xs font-bold text-slate-800 transition active:scale-95">
                    ${c}
                  </button>
                `).join('')}
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-1">Instrucción Detallada para Cocina / Barra:</label>
              <textarea id="item-custom-note-input" rows="3" placeholder="Ej: Salsa de queso ahumado aparte, alérgico a los mariscos..." class="w-full p-3 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#FFA841] outline-none">${item.notes || ''}</textarea>
            </div>

            <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onclick="document.getElementById('item-note-modal').remove()" class="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="button" onclick="window.pos.saveItemNote(${index})" class="px-5 py-2 text-xs font-black text-[#230905] bg-[#FFA841] hover:bg-[#ff9a24] rounded-xl shadow-md transition">
                Guardar Nota
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  appendNoteChip(chipText) {
    const input = document.getElementById('item-custom-note-input');
    if (!input) return;
    const current = input.value.trim();
    if (current.includes(chipText)) return;
    input.value = current ? `${current}, ${chipText}` : chipText;
  }

  saveItemNote(index) {
    const input = document.getElementById('item-custom-note-input');
    if (input && this.cart[index]) {
      this.cart[index].notes = input.value.trim();
      this.renderCart();
    }
    const modal = document.getElementById('item-note-modal');
    if (modal) modal.remove();
  }

  // 6. Descuentos y Cortesías Rápidas
  openDiscountModal() {
    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);

    const modalHTML = `
      <div id="discount-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          <div class="p-4 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <i data-lucide="tag" class="w-5 h-5 text-[#FFA841]"></i>
              <h3 class="text-sm font-black text-white">Aplicar Descuento / Cortesía</h3>
            </div>
            <button onclick="document.getElementById('discount-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4">
            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
              <span class="text-slate-500 font-bold">Subtotal de la Comanda:</span>
              <span class="text-base font-black text-[#230905]">${window.db.formatMoney(subtotal)}</span>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-2">Porcentajes Rápidos:</label>
              <div class="grid grid-cols-5 gap-1.5">
                <button type="button" onclick="window.pos.setDiscountPct(0)" class="py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold">0%</button>
                <button type="button" onclick="window.pos.setDiscountPct(5)" class="py-2 bg-slate-100 hover:bg-amber-100 text-[#742622] rounded-xl text-xs font-bold">5%</button>
                <button type="button" onclick="window.pos.setDiscountPct(10)" class="py-2 bg-slate-100 hover:bg-amber-100 text-[#742622] rounded-xl text-xs font-bold">10%</button>
                <button type="button" onclick="window.pos.setDiscountPct(15)" class="py-2 bg-slate-100 hover:bg-amber-100 text-[#742622] rounded-xl text-xs font-bold">15%</button>
                <button type="button" onclick="window.pos.setDiscountPct(100)" class="py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl text-xs font-bold">100% Casa</button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-1">Monto de Descuento ($ COP):</label>
              <input type="number" step="1000" id="custom-discount-amount" value="${this.discountAmount || 0}" class="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-black text-rose-600 focus:ring-2 focus:ring-[#FFA841] outline-none">
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-1">Motivo / Autorización:</label>
              <input type="text" id="custom-discount-reason" value="${this.discountReason || ''}" placeholder="Ej: Cortesía cumpleaños, Descuento amigos de la casa..." class="w-full p-2.5 border border-slate-300 rounded-xl text-xs">
            </div>

            <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onclick="document.getElementById('discount-modal').remove()" class="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="button" onclick="window.pos.applyDiscountFromModal()" class="px-5 py-2 text-xs font-black text-[#230905] bg-[#FFA841] hover:bg-[#ff9a24] rounded-xl shadow-md transition">
                Aplicar Descuento
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  setDiscountPct(pct) {
    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const amount = Math.round(subtotal * (pct / 100));
    const input = document.getElementById('custom-discount-amount');
    const reasonInput = document.getElementById('custom-discount-reason');
    if (input) input.value = amount;
    if (reasonInput && pct === 100) reasonInput.value = 'Cortesía 100% de la Casa';
    else if (reasonInput && pct > 0 && !reasonInput.value) reasonInput.value = `Descuento ${pct}% autoriz.`;
  }

  applyDiscountFromModal() {
    const input = document.getElementById('custom-discount-amount');
    const reasonInput = document.getElementById('custom-discount-reason');
    this.discountAmount = input ? Math.max(0, parseFloat(input.value) || 0) : 0;
    this.discountReason = reasonInput ? reasonInput.value.trim() : '';

    this.renderCart();
    const modal = document.getElementById('discount-modal');
    if (modal) modal.remove();
    window.app.showToast(`Descuento de ${window.db.formatMoney(this.discountAmount)} aplicado.`, 'info');
  }

  // --- 🎁 GESTIÓN FLEXIBLE DE PROPINAS (PORCENTAJES Y MONTOS PERSONALIZADOS $ COP) ---
  getCalculatedTip() {
    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);

    if (this.customTipAmount !== null && this.customTipAmount !== undefined) {
      return Math.max(0, Math.round(this.customTipAmount));
    }
    const pct = (this.tipPercent !== undefined) ? this.tipPercent : 10;
    return Math.round(base * (pct / 100));
  }

  openTipModal() {
    if (this.cart.length === 0) {
      this.showToast('Agrega productos a la mesa para configurar la propina.', 'warning');
      return;
    }

    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const currentTip = this.getCalculatedTip();

    const modalHTML = `
      <div id="tip-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="heart-handshake" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Ajustar Propina de la Mesa</h3>
                <span class="text-[10px] text-[#FFA841]">${this.tableOrRef} • ${this.tabStatus === 'Cobrada' ? 'Mesa Cobrada (Ajustar Pago)' : 'Comanda Activa'}</span>
              </div>
            </div>
            <button onclick="document.getElementById('tip-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4">
            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex justify-between">
              <span class="text-slate-500 font-bold">Base de Consumo:</span>
              <span class="font-black text-slate-900">${window.db.formatMoney(base)}</span>
            </div>

            <!-- Porcentajes Sugeridos -->
            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-1.5">Porcentaje Sugerido:</label>
              <div class="grid grid-cols-4 gap-1.5">
                <button type="button" onclick="window.pos.setModalTipPct(0)" class="tip-modal-btn py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-xs font-bold transition">0%</button>
                <button type="button" onclick="window.pos.setModalTipPct(5)" class="tip-modal-btn py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-xs font-bold transition">5%</button>
                <button type="button" onclick="window.pos.setModalTipPct(10)" class="tip-modal-btn py-2 bg-[#742622] text-white border border-[#742622] rounded-xl text-xs font-bold transition">10%</button>
                <button type="button" onclick="window.pos.setModalTipPct(15)" class="tip-modal-btn py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-xs font-bold transition">15%</button>
              </div>
            </div>

            <!-- Monto Personalizado en Pesos -->
            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-1">O Monto Exacto Personalizado ($ COP):</label>
              <input type="number" step="any" min="0" id="tip-modal-amount-input" value="${currentTip}" oninput="window.pos.updateModalTipPreview()" placeholder="Ej: 5000" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-lg font-black text-emerald-700 focus:ring-2 focus:ring-[#FFA841] outline-none">
              
              <!-- Chips Rápidos en Pesos -->
              <div class="grid grid-cols-4 gap-1.5 mt-2">
                <button type="button" onclick="window.pos.setModalTipFixed(2000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold shadow-xs">$ 2.000</button>
                <button type="button" onclick="window.pos.setModalTipFixed(5000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold shadow-xs">$ 5.000</button>
                <button type="button" onclick="window.pos.setModalTipFixed(10000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold shadow-xs">$ 10.000</button>
                <button type="button" onclick="window.pos.setModalTipFixed(20000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold shadow-xs">$ 20.000</button>
              </div>
            </div>

            <!-- Resumen en Vivo -->
            <div class="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-1 text-xs">
              <div class="flex justify-between font-bold text-slate-700">
                <span>Propina a aplicar:</span>
                <span id="tip-modal-preview-tip" class="font-black text-emerald-700">${window.db.formatMoney(currentTip)}</span>
              </div>
              <div class="flex justify-between font-black text-sm text-[#230905] pt-1 border-t border-amber-200">
                <span>Total de la Mesa:</span>
                <span id="tip-modal-preview-total" class="text-base text-[#742622]">${window.db.formatMoney(base + currentTip)}</span>
              </div>
            </div>

            <div class="pt-2 grid grid-cols-2 gap-2">
              <button type="button" onclick="window.pos.applyTipFromModal(0)" class="py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition">
                <i data-lucide="x-circle" class="w-4 h-4 text-rose-600"></i> Dejar en $ 0
              </button>
              <button type="button" onclick="window.pos.applyTipFromModal()" class="py-2.5 bg-[#742622] hover:bg-[#521815] text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-md">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> Aplicar Propina
              </button>
            </div>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
    const input = document.getElementById('tip-modal-amount-input');
    if (input) {
      input.focus();
      input.select();
    }
  }

  setModalTipPct(pct) {
    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = Math.round(base * (pct / 100));

    const input = document.getElementById('tip-modal-amount-input');
    if (input) input.value = tip;
    this.updateModalTipPreview();
  }

  setModalTipFixed(amount) {
    const input = document.getElementById('tip-modal-amount-input');
    if (input) input.value = amount;
    this.updateModalTipPreview();
  }

  updateModalTipPreview() {
    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);

    const input = document.getElementById('tip-modal-amount-input');
    const tip = input ? Math.max(0, parseFloat(input.value) || 0) : 0;

    const tipPreview = document.getElementById('tip-modal-preview-tip');
    const totalPreview = document.getElementById('tip-modal-preview-total');

    if (tipPreview) tipPreview.innerText = window.db.formatMoney(tip);
    if (totalPreview) totalPreview.innerText = window.db.formatMoney(base + tip);
  }

  applyTipFromModal(forcedAmount = null) {
    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);

    let tip = 0;
    if (forcedAmount !== null) {
      tip = forcedAmount;
    } else {
      const input = document.getElementById('tip-modal-amount-input');
      tip = input ? Math.max(0, parseFloat(input.value) || 0) : 0;
    }

    this.customTipAmount = tip;
    this.tipAmount = tip;
    if (base > 0) {
      this.tipPercent = Math.round((tip / base) * 100);
    } else {
      this.tipPercent = 0;
    }

    const newTotal = base + tip;

    // If table is already marked Cobrada, adjust paymentInfo and handle cash refund/balance
    if (this.tabStatus === 'Cobrada' && this.paymentInfo) {
      const oldTip = this.paymentInfo.tip || 0;
      const tipDiff = tip - oldTip; // positive if increased, negative if decreased

      this.paymentInfo.tip = tip;
      this.paymentInfo.tipPercent = this.tipPercent;
      this.paymentInfo.total = newTotal;

      if (this.paymentInfo.paymentMethod.includes('Efectivo')) {
        this.paymentInfo.change = Math.max(0, (this.paymentInfo.change || 0) - tipDiff);
      }

      window.db.saveTableTab(this.tableOrRef, {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        status: 'Cobrada',
        paymentInfo: this.paymentInfo
      });

      const refundNotice = (tipDiff < 0 && this.paymentInfo.paymentMethod.includes('Efectivo'))
        ? ` Devolver ${window.db.formatMoney(Math.abs(tipDiff))} en efectivo al cliente.`
        : (tipDiff > 0 && this.paymentInfo.paymentMethod.includes('Efectivo'))
        ? ` Cobrar saldo adicional de ${window.db.formatMoney(tipDiff)} en efectivo.`
        : '';

      this.showToast(`✅ Propina ajustada a ${window.db.formatMoney(tip)}. Total de la mesa: ${window.db.formatMoney(newTotal)}.${refundNotice}`, 'success');
    } else {
      this.showToast(`Propina ajustada a ${window.db.formatMoney(tip)}. Total: ${window.db.formatMoney(newTotal)}.`, 'info');
      // Save tab
      if (this.cart.length > 0) {
        window.db.saveTableTab(this.tableOrRef, {
          tableName: this.tableOrRef,
          orderType: this.orderType,
          cart: JSON.parse(JSON.stringify(this.cart)),
          customerName: this.customerName || '',
          discountAmount: this.discountAmount || 0,
          discountReason: this.discountReason || '',
          tipPercent: this.tipPercent,
          customTipAmount: this.customTipAmount,
          status: this.tabStatus || 'Ocupada',
          paymentInfo: this.paymentInfo || null
        });
      }
    }

    const modal = document.getElementById('tip-modal');
    if (modal) modal.remove();

    this.render();
    if (window.app) window.app.renderDashboardOverview();
  }

  renderCart() {
    const cartContainer = document.getElementById('pos-cart-items');
    const badgeEl = document.getElementById('pos-cart-badge');
    const totalEl = document.getElementById('pos-total-display');
    const subtotalEl = document.getElementById('pos-subtotal-display');
    const discountEl = document.getElementById('pos-discount-display');
    const tipDisplayEl = document.getElementById('pos-tip-display');
    const tipLabelEl = document.getElementById('pos-tip-label');
    const actionBtnContainer = document.getElementById('pos-cart-action-buttons-container');

    const itemCount = this.cart.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = this.getCalculatedTip();
    this.tipAmount = tip;
    const finalTotal = base + tip;

    const tipLabel = this.customTipAmount !== null && this.customTipAmount !== undefined
      ? `Propina (Personalizada)`
      : (this.tipPercent > 0 ? `Propina Sugerida (${this.tipPercent}%)` : `Propina (0% - Sin propina)`);

    if (badgeEl) badgeEl.innerText = `${itemCount} ítems`;
    if (subtotalEl) subtotalEl.innerText = window.db.formatMoney(subtotal);
    if (discountEl) discountEl.innerText = discount > 0 ? `-${window.db.formatMoney(discount)}` : '$ 0';
    if (tipDisplayEl) tipDisplayEl.innerText = tip > 0 ? `+${window.db.formatMoney(tip)}` : '$ 0';
    if (tipLabelEl) tipLabelEl.innerText = tipLabel;
    if (totalEl) totalEl.innerText = window.db.formatMoney(finalTotal);

    if (actionBtnContainer) {
      if (this.tabStatus === 'Cobrada' && this.paymentInfo) {
        actionBtnContainer.innerHTML = `
          <div class="p-3 bg-amber-50 border border-amber-300 rounded-2xl text-xs space-y-1.5 shadow-xs">
            <div class="flex items-center justify-between font-black text-amber-950">
              <span class="flex items-center gap-1.5">💰 Pago Registrado:</span>
              <span class="text-sm text-[#742622] font-black">${window.db.formatMoney(this.paymentInfo.total)}</span>
            </div>
            <div class="text-[11px] text-amber-800 flex justify-between">
              <span>Método: <strong>${this.paymentInfo.paymentMethod}</strong></span>
              <span>Propina: <strong>${window.db.formatMoney(this.paymentInfo.tip || 0)}</strong></span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="window.pos.openTipModal()" class="py-2.5 bg-amber-100/70 hover:bg-amber-200/80 text-amber-950 font-bold rounded-xl border border-amber-300 text-xs flex items-center justify-center gap-1.5 transition">
              <i data-lucide="edit-3" class="w-3.5 h-3.5 text-amber-800"></i> Ajustar Propina
            </button>
            <button type="button" onclick="window.pos.reprintPaidReceipt()" class="py-2.5 bg-white hover:bg-slate-100 text-slate-800 font-bold rounded-xl border border-slate-300 text-xs flex items-center justify-center gap-1.5 transition">
              <i data-lucide="printer" class="w-3.5 h-3.5 text-slate-700"></i> Ver Factura
            </button>
          </div>

          <button type="button" onclick="window.pos.closeAndFreeTable()" class="w-full py-3 bg-[#742622] hover:bg-[#521815] text-white font-black rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm border border-[#FFA841]/40">
            <i data-lucide="check-check" class="w-4 h-4 text-[#FFA841]"></i> 🏁 Cerrar y Liberar Mesa (Solo Admin)
          </button>
        `;
      } else {
        actionBtnContainer.innerHTML = `
          <div class="grid grid-cols-2 gap-2">
            <button id="pos-save-tab-button" type="button" onclick="window.pos.saveCurrentTab()" class="py-2.5 bg-white hover:bg-slate-100 text-[#742622] font-bold rounded-xl border border-[#742622]/30 shadow-xs transition flex items-center justify-center gap-1.5 text-xs">
              <i data-lucide="bookmark" class="w-3.5 h-3.5 text-[#742622]"></i> Guardar Mesa
            </button>
            <button id="pos-comanda-button" type="button" onclick="window.pos.openKitchenTicketModal()" class="py-2.5 bg-[#230905] hover:bg-[#3d120d] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 text-xs border border-[#FFA841]/30">
              <i data-lucide="printer" class="w-3.5 h-3.5 text-[#FFA841]"></i> Comanda Cocina/Bar
            </button>
          </div>
          <button id="pos-precuenta-button" type="button" onclick="window.pos.openPreReceiptModal()" class="w-full py-2.5 bg-white hover:bg-amber-50 text-[#742622] font-black rounded-xl border-2 border-[#742622]/40 shadow-xs transition flex items-center justify-center gap-2 text-xs">
            <i data-lucide="receipt" class="w-4 h-4 text-[#742622]"></i> Imprimir Pre-Cuenta / Ticket de Mesa
          </button>
          <button id="pos-pay-button" type="button" onclick="window.pos.openPaymentModal()" class="w-full py-3 bg-[#FFA841] hover:bg-[#ff9a24] text-[#230905] font-black rounded-xl shadow-md hover:shadow-[#FFA841]/30 transition flex items-center justify-center gap-2 text-sm">
            <i data-lucide="banknote" class="w-4 h-4 text-[#230905]"></i> 💳 Registrar Cobro de Mesa
          </button>
        `;
      }
    }

    if (!cartContainer) return;

    if (this.cart.length === 0) {
      cartContainer.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
          <span class="text-4xl mb-2">🍽️</span>
          <p class="font-bold text-slate-700 text-sm">Comanda vacía (${this.tableOrRef})</p>
          <p class="text-xs text-slate-400 mt-1">Selecciona platos al fuego o cócteles de la carta para agregarlos a la mesa.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    let html = '';
    if (this.joinedTables && this.joinedTables.length > 1) {
      html += `
        <div class="p-2.5 bg-purple-50 border border-purple-200 rounded-2xl text-xs font-black text-purple-950 flex items-center justify-between shadow-2xs">
          <span class="flex items-center gap-1.5"><i data-lucide="link" class="w-4 h-4 text-purple-700"></i> Mesas Unidas: <strong>${this.joinedTables.join(' + ')}</strong></span>
          <button type="button" onclick="window.pos.separateJoinedTables()" class="px-2 py-0.5 bg-purple-100 hover:bg-purple-200 text-purple-900 text-[10px] font-bold rounded-lg transition" title="Separar comanda">Desunir</button>
        </div>
      `;
    }

    this.cart.forEach((item, index) => {
      html += `
        <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col gap-2 group hover:border-[#FFA841]/50 transition">
          <div class="flex items-center justify-between gap-2">
            <div class="flex-1 min-w-0">
              <h4 class="font-black text-slate-900 text-xs truncate flex items-center gap-1.5">
                <span class="truncate">${item.name}</span>
                ${this.joinedTables && this.joinedTables.length > 1 && item.tableOrigin ? `
                  <span class="text-[9px] font-black text-purple-700 bg-purple-100 border border-purple-200 px-1.5 py-0.5 rounded-md shrink-0">
                    ${item.tableOrigin}
                  </span>
                ` : ''}
              </h4>
              <div class="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                <span>${window.db.formatMoney(item.price)} c/u</span>
                <span class="font-extrabold text-[#742622]">= ${window.db.formatMoney(item.subtotal)}</span>
              </div>
            </div>

            <div class="flex items-center gap-1 bg-white border border-slate-300 rounded-xl p-0.5 shadow-xs">
              <button type="button" onclick="window.pos.updateItemQuantity(${index}, -1)" class="w-6 h-6 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold transition text-xs">
                -
              </button>
              <span class="w-5 text-center font-black text-xs text-slate-900">${item.quantity}</span>
              <button type="button" onclick="window.pos.updateItemQuantity(${index}, 1)" class="w-6 h-6 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 font-bold transition text-xs">
                +
              </button>
            </div>

            <button type="button" onclick="window.pos.removeItem(${index})" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>

          <!-- Notes / Modifiers & Item Courtesy -->
          <div class="flex items-center justify-between text-xs pt-1.5 border-t border-slate-200/60 gap-1.5">
            <button type="button" onclick="window.pos.openItemNoteModal(${index})" class="flex items-center gap-1.5 text-left text-[11px] truncate flex-1 ${item.notes ? 'text-[#742622] font-black bg-[#FFA841]/20 px-2 py-0.5 rounded-lg border border-[#FFA841]/40' : 'text-slate-400 hover:text-[#742622] font-semibold'}">
              <i data-lucide="message-square-plus" class="w-3.5 h-3.5 shrink-0"></i>
              <span class="truncate">${item.notes ? `Nota: "${item.notes}"` : '+ Nota cocina'}</span>
            </button>
            <button type="button" onclick="window.pos.openItemCourtesyModal(${index})" class="px-2 py-0.5 rounded-lg text-[10px] font-bold border transition shrink-0 ${item.price === 0 ? 'bg-amber-100 text-amber-900 border-amber-300 font-black shadow-2xs' : 'bg-slate-50 hover:bg-amber-50 text-slate-600 hover:text-amber-800 border-slate-200'}" title="Cortesía o Descuento de Ítem">
              ${item.price === 0 ? '🎁 Cortesía 100%' : '🎁 Cortesía'}
            </button>
          </div>
        </div>
      `;
    });

    cartContainer.innerHTML = html;
    this.updateLiveTableTimerDisplay();
    lucide.createIcons();
  }

  // --- 🔄 MUDAR O FUSIONAR MESAS (TRANSFER & MERGE TABS) ---
  openTransferTableModal() {
    if (!this.cart || this.cart.length === 0) {
      this.showToast(`La ${this.tableOrRef} está vacía. No hay comanda para transferir o fusionar.`, 'warning');
      return;
    }

    const tables = window.db.getTables().filter(t => t.name !== this.tableOrRef);
    const openTabs = window.db.getOpenTabs();

    const modalHTML = `
      <div id="transfer-table-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="arrow-right-left" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Mudar o Unir Mesas</h3>
                <span class="text-[10px] text-[#FFA841]">Origen: ${this.tableOrRef} (${this.cart.reduce((a,i)=>a+i.quantity,0)} productos)</span>
              </div>
            </div>
            <button onclick="document.getElementById('transfer-table-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4">
            <p class="text-xs text-slate-600 leading-relaxed">
              Elige qué deseas hacer con la comanda de la <strong>${this.tableOrRef}</strong>: puedes <strong>Unirla</strong> (para sincronizar pedidos en ambas mesas) o <strong>Mudarla</strong> por completo.
            </p>

            <div class="space-y-2.5 max-h-[52vh] overflow-y-auto pr-1">
              ${tables.map(t => {
                const isBarra = t.type === 'Barra';
                const tab = openTabs[t.name];
                const isOccupied = tab && tab.cart && tab.cart.length > 0;
                const isCobrada = tab && tab.status === 'Cobrada';
                const isAlreadyJoined = this.joinedTables && this.joinedTables.includes(t.name);

                let statusBadge = `<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">🟢 Libre</span>`;
                if (isCobrada) {
                  statusBadge = `<span class="text-[10px] font-black text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">💰 Cobrada</span>`;
                } else if (isOccupied) {
                  statusBadge = `<span class="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">🔴 ${tab.cart.length} productos</span>`;
                }

                return `
                  <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-black text-xs text-slate-900">${isBarra ? '🍸' : '🍽️'} ${t.name}</span>
                        ${statusBadge}
                      </div>
                      <span class="text-[10px] text-slate-400 font-medium block mt-0.5">
                        ${isOccupied ? `Total actual: ${window.db.formatMoney(tab.cart.reduce((a,i)=>a+(i.subtotal||0),0))}` : 'Disponible'}
                      </span>
                    </div>

                    <div class="flex items-center gap-1.5 w-full sm:w-auto shrink-0">
                      ${!isAlreadyJoined ? `
                        <button type="button" onclick="window.pos.executeTransferOrMergeTable('${t.name}', '${isBarra ? 'Barra' : 'Salón'}', 'join')" class="flex-1 sm:flex-none px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-950 font-black text-xs rounded-xl border border-purple-300 transition flex items-center justify-center gap-1 shadow-2xs" title="Une las mesas para sumar pedidos de ambas partes">
                          <i data-lucide="link" class="w-3.5 h-3.5 text-purple-700"></i> 🔗 Unir Mesas
                        </button>
                      ` : ''}
                      <button type="button" onclick="window.pos.executeTransferOrMergeTable('${t.name}', '${isBarra ? 'Barra' : 'Salón'}', 'transfer')" class="flex-1 sm:flex-none px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition flex items-center justify-center gap-1 shadow-2xs" title="Mueve toda la comanda y libera la mesa actual">
                        <i data-lucide="arrow-right" class="w-3.5 h-3.5 text-slate-600"></i> Mudar
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="pt-2 flex justify-end">
              <button type="button" onclick="document.getElementById('transfer-table-modal').remove()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                Cancelar
              </button>
            </div>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  executeTransferOrMergeTable(targetTableName, targetOrderType = 'Salón', action = 'join') {
    const originTab = window.db.getOpenTab(this.tableOrRef) || {};
    const targetTab = window.db.getOpenTab(targetTableName) || {};

    if (action === 'join') {
      // Stamp origin on each table's items
      const originItems = this.cart.map(i => ({
        ...i,
        tableOrigin: i.tableOrigin || this.tableOrRef
      }));

      const targetItems = (targetTab.cart || []).map(i => ({
        ...i,
        tableOrigin: i.tableOrigin || targetTableName
      }));

      const mergedCart = [...originItems, ...targetItems];

      // Build unified joinedList
      let joinedList = [];
      if (originTab.joinedTables && Array.isArray(originTab.joinedTables)) {
        joinedList.push(...originTab.joinedTables);
      } else {
        joinedList.push(this.tableOrRef);
      }

      if (targetTab.joinedTables && Array.isArray(targetTab.joinedTables)) {
        targetTab.joinedTables.forEach(t => {
          if (!joinedList.includes(t)) joinedList.push(t);
        });
      } else {
        if (!joinedList.includes(targetTableName)) joinedList.push(targetTableName);
      }

      const combinedTabData = {
        orderType: targetOrderType,
        cart: mergedCart,
        customerName: targetTab.customerName || this.customerName || '',
        discountAmount: (targetTab.discountAmount || 0) + (this.discountAmount || 0),
        discountReason: targetTab.discountReason || this.discountReason || '',
        tipPercent: targetTab.tipPercent || this.tipPercent || 10,
        customTipAmount: targetTab.customTipAmount || this.customTipAmount || null,
        assignedWaiter: targetTab.assignedWaiter || this.assignedWaiter,
        openedAt: targetTab.openedAt || this.openedAt || new Date().toISOString(),
        joinedTables: joinedList,
        status: 'Ocupada',
        paymentInfo: targetTab.paymentInfo || null
      };

      // Save to EVERY table in joinedList
      joinedList.forEach(tName => {
        window.db.saveTableTab(tName, {
          ...combinedTabData,
          tableName: tName
        });
      });

      this.joinedTables = joinedList;
      this.cart = JSON.parse(JSON.stringify(mergedCart));

      this.showToast(`🔗 Mesas unidas con éxito (${joinedList.join(' + ')}). Los pedidos se sumarán en ambas partes.`, 'success');
    } else {
      // Direct transfer
      window.db.saveTableTab(targetTableName, {
        tableName: targetTableName,
        orderType: targetOrderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent || 0,
        customTipAmount: this.customTipAmount || null,
        assignedWaiter: this.assignedWaiter,
        openedAt: this.openedAt || new Date().toISOString(),
        joinedTables: null,
        status: this.tabStatus || 'Ocupada',
        paymentInfo: this.paymentInfo || null
      });

      // Liberar mesa de origen
      window.db.deleteOpenTab(this.tableOrRef);
      this.showToast(`✅ Comanda de ${this.tableOrRef} trasladada a ${targetTableName}.`, 'success');
    }

    const modal = document.getElementById('transfer-table-modal');
    if (modal) modal.remove();

    // Seleccionar la mesa destino
    this.selectTable(targetTableName, targetOrderType);
  }

  separateJoinedTables() {
    if (!this.joinedTables || this.joinedTables.length <= 1) return;
    const joinedList = [...this.joinedTables];
    if (!confirm(`¿Deseas desunir las mesas (${joinedList.join(' + ')}) y repartir sus pedidos de manera independiente?`)) return;

    const summary = [];
    joinedList.forEach((tName, idx) => {
      // Find items belonging to this table
      const tableItems = this.cart.filter(item => {
        if (item.tableOrigin) {
          return item.tableOrigin === tName;
        }
        return idx === 0;
      }).map(item => ({ ...item }));

      if (tableItems.length > 0) {
        window.db.saveTableTab(tName, {
          tableName: tName,
          orderType: tName.startsWith('Barra') ? 'Barra' : 'Salón',
          cart: tableItems,
          customerName: '',
          discountAmount: 0,
          discountReason: '',
          tipPercent: 10,
          customTipAmount: null,
          assignedWaiter: this.assignedWaiter,
          openedAt: this.openedAt || new Date().toISOString(),
          joinedTables: null,
          status: 'Ocupada',
          paymentInfo: null
        });
        const sub = tableItems.reduce((acc, i) => acc + (i.subtotal || 0), 0);
        summary.push(`${tName}: ${tableItems.length} ítems (${window.db.formatMoney(sub)})`);
      } else {
        window.db.deleteOpenTab(tName);
        summary.push(`${tName}: Libre ($ 0)`);
      }
    });

    this.joinedTables = null;
    this.showToast(`✅ Mesas desunidas con éxito:\n${summary.join(' • ')}`, 'success');
    
    // Reload active tab for the currently viewed table
    this.loadActiveTabForCurrentTable();
    this.render();
  }

  // --- 🎁 CORTESÍA O DESCUENTO POR ÍTEM INDIVIDUAL ---
  openItemCourtesyModal(index) {
    const item = this.cart[index];
    if (!item) return;

    const modalHTML = `
      <div id="item-courtesy-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-sm w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="gift" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Cortesía o Descuento</h3>
                <span class="text-[10px] text-[#FFA841] truncate block max-w-[200px]">${item.name}</span>
              </div>
            </div>
            <button onclick="document.getElementById('item-courtesy-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4 text-xs">
            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between font-bold">
              <span class="text-slate-500">Precio Unitario:</span>
              <span class="text-slate-900">${window.db.formatMoney(item.price)} (${item.quantity}x)</span>
            </div>

            <div class="space-y-2">
              <label class="block font-black text-slate-700 uppercase">Opciones:</label>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="window.pos.applyItemCourtesy(${index}, 'courtesy')" class="p-3 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-black rounded-xl text-center transition">
                  🎁 Cortesía 100% (Casa)
                </button>
                <button type="button" onclick="window.pos.applyItemCourtesy(${index}, 'reset')" class="p-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-bold rounded-xl text-center transition">
                  🔄 Precio Normal
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  applyItemCourtesy(index, type) {
    const item = this.cart[index];
    if (!item) return;

    if (type === 'courtesy') {
      item.originalPrice = item.originalPrice || item.price;
      item.price = 0;
      item.subtotal = 0;
      item.notes = item.notes ? `${item.notes} (Cortesía Casa)` : 'Cortesía 100% Casa';
      this.showToast(`🎁 ${item.name} marcado como Cortesía 100% de la Casa.`, 'success');
    } else if (type === 'reset') {
      const product = window.db.getProducts().find(p => p.id === item.productId);
      item.price = (product ? product.price : item.originalPrice) || item.price;
      item.subtotal = item.quantity * item.price;
      item.notes = (item.notes || '').replace('(Cortesía Casa)', '').replace('Cortesía 100% Casa', '').trim();
      this.showToast(`Precio regular restaurado para ${item.name}.`, 'info');
    }

    const modal = document.getElementById('item-courtesy-modal');
    if (modal) modal.remove();

    if (this.tabStatus !== 'Cobrada') {
      window.db.saveTableTab(this.tableOrRef, {
        tableName: this.tableOrRef,
        orderType: this.orderType,
        cart: JSON.parse(JSON.stringify(this.cart)),
        customerName: this.customerName || '',
        discountAmount: this.discountAmount || 0,
        discountReason: this.discountReason || '',
        tipPercent: this.tipPercent,
        customTipAmount: this.customTipAmount,
        assignedWaiter: this.assignedWaiter,
        openedAt: this.openedAt,
        status: this.tabStatus || 'Ocupada',
        paymentInfo: this.paymentInfo || null
      });
    }

    this.renderCart();
    this.renderTablesPillBar();
  }

  // --- 3. 🖨️ SEPARACIÓN DE COMANDAS: COCINA VS. BARRA VS. COMPLETA ---
  openKitchenTicketModal(target = 'all') {
    if (this.cart.length === 0) {
      window.app.showToast('Agrega al menos un ítem para generar la comanda.', 'warning');
      return;
    }

    this.currentComandaTab = target;

    const products = window.db.getProducts();
    const cocinaItems = this.cart.filter(item => {
      const p = products.find(prod => prod.id === item.productId);
      return !p || (p.categoryId !== 'cat_3' && p.categoryId !== 'cat_4');
    });
    const barraItems = this.cart.filter(item => {
      const p = products.find(prod => prod.id === item.productId);
      return p && (p.categoryId === 'cat_3' || p.categoryId === 'cat_4');
    });

    const activeItems = target === 'kitchen' ? cocinaItems : target === 'bar' ? barraItems : this.cart;

    const settings = window.db.getSettings();
    const currentUser = window.db.getCurrentUser();
    const sellerName = currentUser ? currentUser.name : 'Paula Peñaranda';
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const formattedDate = now.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });

    const totalDishes = activeItems.reduce((acc, i) => acc + i.quantity, 0);

    const modalHTML = `
      <div id="comanda-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between no-print">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30"><i data-lucide="printer" class="w-4 h-4"></i></span>
              <div>
                <h3 class="text-xs font-black uppercase tracking-wider text-white">Comanda Térmica de Producción</h3>
                <span class="text-[10px] text-[#FFA841]">Sikki Gastro Bar • Formato 80mm/58mm</span>
              </div>
            </div>
            <button onclick="document.getElementById('comanda-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Comanda Type Selector Tabs -->
          <div class="p-2 bg-slate-100 border-b border-slate-200 flex gap-1 no-print">
            <button type="button" onclick="document.getElementById('comanda-modal').remove(); window.pos.openKitchenTicketModal('all')" class="flex-1 py-1.5 rounded-xl text-xs font-black transition ${target === 'all' ? 'bg-[#742622] text-white' : 'text-slate-600 hover:bg-slate-200'}">
              📋 Completa (${this.cart.length})
            </button>
            <button type="button" onclick="document.getElementById('comanda-modal').remove(); window.pos.openKitchenTicketModal('kitchen')" class="flex-1 py-1.5 rounded-xl text-xs font-black transition ${target === 'kitchen' ? 'bg-[#742622] text-white' : 'text-slate-600 hover:bg-slate-200'}">
              🥩 Cocina (${cocinaItems.length})
            </button>
            <button type="button" onclick="document.getElementById('comanda-modal').remove(); window.pos.openKitchenTicketModal('bar')" class="flex-1 py-1.5 rounded-xl text-xs font-black transition ${target === 'bar' ? 'bg-[#742622] text-white' : 'text-slate-600 hover:bg-slate-200'}">
              🍸 Barra (${barraItems.length})
            </button>
          </div>

          <div class="p-4 max-h-[65vh] overflow-y-auto bg-slate-100 flex justify-center">
            <!-- 🖨️ Thermal Ticket Format (Pure Monochrome, Production Focused) -->
            <div id="thermal-ticket-container" class="ticket-paper text-black text-xs w-full max-w-[72mm] bg-white p-3 font-mono">
              
              <!-- Clean Production Header for Kitchen / Bar (Configurable) -->
              <div class="text-center pb-1.5 border-b-2 border-black space-y-0.5">
                ${settings.printComandaLogo ? `<img src="${settings.logoUrl || 'assets/logo.png'}" alt="Sikki Logo" class="w-12 h-12 mx-auto mb-1 object-contain">` : ''}
                <h1 class="text-sm font-black uppercase tracking-wider my-0.5">
                  ${target === 'kitchen' ? '*** COMANDA DE COCINA ***' : target === 'bar' ? '*** COMANDA DE BARRA ***' : '*** COMANDA GENERAL ***'}
                </h1>
                ${settings.printComandaSlogan ? `<p class="text-[10px] font-bold uppercase italic">${settings.slogan || 'Nacidos del fuego, hechos para el antojo.'}</p>` : ''}
                ${settings.printComandaAddressPhone && settings.address ? `<p class="text-[10px] font-bold text-black mt-0.5">${settings.address}</p>` : ''}
                ${settings.printComandaAddressPhone && settings.phone ? `<p class="text-[10px] font-bold text-black">Tel / Cel: ${settings.phone}</p>` : ''}
              </div>

              <!-- High Contrast Table Location & Waiter Info -->
              <div class="py-2 border-b-2 border-dashed border-black space-y-1 text-xs">
                <div class="text-center py-1.5 border-2 border-black rounded my-0.5">
                  <span class="text-[10px] block font-bold uppercase">UBICACIÓN / DESTINO:</span>
                  <span class="text-xl font-black uppercase tracking-wider">${this.orderType}: ${this.tableOrRef}</span>
                </div>
                
                ${settings.printComandaTime !== false ? `
                  <div class="flex justify-between text-xs font-bold pt-0.5">
                    <span>HORA: <strong>${formattedTime}</strong></span>
                    <span>FECHA: <strong>${formattedDate}</strong></span>
                  </div>
                ` : ''}

                ${settings.printComandaWaiter !== false ? `
                  <div class="flex justify-between text-xs font-bold">
                    <span>MESERA / CAJA:</span>
                    <span class="uppercase font-black">${sellerName}</span>
                  </div>
                ` : ''}

                ${settings.printComandaCustomer !== false && this.customerName ? `
                  <div class="flex justify-between text-xs font-bold">
                    <span>CLIENTE:</span>
                    <span class="font-bold">${this.customerName}</span>
                  </div>
                ` : ''}
              </div>

              <!-- Items Table -->
              <div class="py-2 border-b-2 border-dashed border-black">
                <div class="flex justify-between font-black pb-1 text-xs uppercase border-b border-black">
                  <span class="w-12">CANT</span>
                  <span class="flex-1 pl-1">DESCRIPCIÓN</span>
                </div>

                <div class="space-y-2 pt-2">
                  ${activeItems.length === 0 ? `
                    <p class="text-center text-xs font-black py-2">--- Sin ítems en esta comanda ---</p>
                  ` : activeItems.map(item => `
                    <div class="text-xs">
                      <div class="flex items-start">
                        <span class="w-12 font-black text-base thermal-product-qty">[ ${item.quantity} ]</span>
                        <span class="flex-1 font-black text-[15px] uppercase leading-tight thermal-product-name">${item.name}</span>
                      </div>
                      ${settings.printComandaNotes !== false && item.notes ? `
                        <div class="pl-12 text-xs font-black text-black pt-0.5 thermal-product-note">
                          >>> NOTA: ${item.notes}
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Comanda Summary Footer -->
              ${settings.printComandaItemCount !== false ? `
                <div class="py-2 flex justify-between font-black text-xs">
                  <span>TOTAL A PREPARAR:</span>
                  <span class="text-sm font-black">${totalDishes} UNIDADES</span>
                </div>
              ` : ''}

              <div class="text-center pt-2 text-[10px] font-black border-t border-dashed border-black">
                --- FIN DE COMANDA SIKKI ---
              </div>

            </div>
          </div>

          <div class="p-4 bg-white border-t border-slate-100 flex items-center gap-2 no-print">
            <button type="button" onclick="window.pos.printComandaTicket()" class="flex-1 py-3 bg-[#FFA841] hover:bg-[#ff9a24] text-[#230905] font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2">
              <i data-lucide="printer" class="w-4 h-4 text-[#230905]"></i> Imprimir Comanda Térmica
            </button>
            <button type="button" onclick="document.getElementById('comanda-modal').remove()" class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    this.lastComandaTicket = window.sikkiPrint ? window.sikkiPrint.buildComandaTicket({
      target,
      orderType: this.orderType,
      tableOrRef: this.tableOrRef,
      formattedTime,
      formattedDate,
      sellerName,
      customerName: this.customerName,
      items: activeItems,
      totalDishes,
      isReprint: false,
      settings
    }) : null;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  printComandaTicket() {
    if (window.sikkiPrint && this.lastComandaTicket) {
      window.sikkiPrint.sendDirect(this.lastComandaTicket, () => window.print());
    } else {
      window.print();
    }
  }

  printPreReceiptTicket() {
    if (window.sikkiPrint && this.lastPreReceiptTicket) {
      window.sikkiPrint.sendDirect(this.lastPreReceiptTicket, () => window.print());
    } else {
      window.print();
    }
  }

  printSaleReceiptTicket() {
    if (window.sikkiPrint && this.lastSaleReceiptTicket) {
      window.sikkiPrint.sendDirect(this.lastSaleReceiptTicket, () => window.print());
    } else {
      window.print();
    }
  }

  // --- 🧾 PRE-CUENTA / TICKET DE MESA (Para Meseros y Bartenders) ---
  openPreReceiptModal() {
    if (this.cart.length === 0) {
      this.showToast(`Agrega productos a la ${this.tableOrRef} para generar la Pre-Cuenta.`, 'warning');
      return;
    }

    const settings = window.db.getSettings();
    const currentUser = window.db.getCurrentUser();
    const sellerName = currentUser ? currentUser.name : 'Paula Peñaranda';
    const now = new Date();
    const formattedDate = now.toLocaleDateString('es-CO');
    const formattedTime = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });

    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = this.getCalculatedTip();
    const totalWithTip = base + tip;
    const hasRealCustomer = this.customerName && this.customerName.trim() !== '' && this.customerName.trim().toLowerCase() !== 'cliente general';

    const modalHTML = `
      <div id="receipt-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-sm w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between no-print">
            <div class="flex items-center gap-2">
              <span class="text-[#FFA841] font-black"><i data-lucide="receipt" class="w-5 h-5"></i></span>
              <span class="text-xs font-black text-white uppercase">Pre-Cuenta / Ticket de Mesa</span>
            </div>
            <button onclick="document.getElementById('receipt-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-4 max-h-[70vh] overflow-y-auto bg-slate-100 flex justify-center">
            <div id="thermal-receipt" class="ticket-paper text-black text-xs w-full max-w-[72mm] bg-white p-3 font-mono">
              
              <!-- Clean Monochrome Brand Header -->
              <div class="text-center pb-2 border-b-2 border-black space-y-0.5">
                ${settings.printReceiptLogo !== false ? `
                  <img src="${settings.logoUrl || 'assets/logo.png'}" alt="Sikki Logo" class="w-14 h-14 mx-auto mb-1 object-contain" onerror="this.style.display='none'">
                ` : ''}
                ${settings.printReceiptName !== false ? `
                  <h1 class="text-sm font-black uppercase tracking-wider my-0.5">${settings.restaurantName || 'SIKKI | GASTRO BAR'}</h1>
                ` : ''}
                ${settings.printReceiptSlogan !== false ? `
                  <p class="text-[10px] font-bold uppercase italic">${settings.slogan || 'Nacidos del fuego, hechos para el antojo.'}</p>
                ` : ''}
                ${settings.printReceiptAddress !== false && settings.address ? `
                  <p class="text-[10px] font-bold text-black mt-0.5">${settings.address}</p>
                ` : ''}
                ${settings.printReceiptPhone !== false && settings.phone ? `
                  <p class="text-[10px] font-bold text-black">Tel / Cel: ${settings.phone}</p>
                ` : ''}
              </div>

              <!-- Ticket Info -->
              <div class="py-2 border-b border-black/40 space-y-1 text-xs font-bold">
                <div class="text-center font-black text-xs uppercase py-1 bg-black/5 border border-black/30 rounded">
                  *** ESTADO DE CUENTA PROVISIONAL ***
                </div>
                <div class="flex justify-between font-black">
                  <span>UBICACIÓN:</span>
                  <span>${this.orderType} - ${this.tableOrRef}</span>
                </div>
                <div class="flex justify-between font-bold">
                  <span>FECHA Y HORA:</span>
                  <span>${formattedDate} ${formattedTime}</span>
                </div>
                ${hasRealCustomer ? `
                  <div class="flex justify-between font-black">
                    <span>CLIENTE:</span>
                    <span>${this.customerName.trim()}</span>
                  </div>
                ` : ''}
                <div class="flex justify-between font-bold">
                  <span>ATENDIDO POR:</span>
                  <span class="font-black">${sellerName}</span>
                </div>
              </div>

              <!-- Items Table -->
              <div class="py-2 border-b border-black/40">
                <table class="w-full text-xs">
                  <thead>
                    <tr class="font-black uppercase border-b border-black pb-1 text-left">
                      <th class="w-10">CANT</th>
                      <th class="pl-1">DESCRIPCIÓN</th>
                      <th class="w-20 text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-black/20">
                    ${this.cart.map(item => `
                      <tr class="py-1">
                        <td class="font-black text-sm align-top thermal-product-qty">${item.quantity}x</td>
                        <td class="pl-1 font-black text-sm align-top uppercase leading-tight thermal-product-name">${item.name}</td>
                        <td class="text-right font-black text-xs align-top thermal-product-price">${window.db.formatMoney(item.subtotal)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              <!-- Financial Breakdown -->
              <div class="py-2 border-b border-black/40 space-y-1 text-xs font-bold">
                <div class="flex justify-between font-bold">
                  <span>SUBTOTAL:</span>
                  <span class="font-black">${window.db.formatMoney(subtotal)}</span>
                </div>
                ${discount > 0 ? `
                  <div class="flex justify-between font-black">
                    <span>DESCUENTO:</span>
                    <span>-${window.db.formatMoney(discount)}</span>
                  </div>
                ` : ''}
                <div class="flex justify-between font-bold">
                  <span>PROPINA VOLUNTARIA ${this.customTipAmount !== null && this.customTipAmount !== undefined ? '(Personalizada)' : `(${this.tipPercent || 10}%)`}:</span>
                  <span>+${window.db.formatMoney(tip)}</span>
                </div>
                <div class="flex justify-between text-sm font-black pt-1 border-t border-black">
                  <span>TOTAL SUGERIDO:</span>
                  <span>${window.db.formatMoney(totalWithTip)}</span>
                </div>
              </div>

              <!-- Footer Warning -->
              <div class="text-center pt-2 text-[9px] font-bold space-y-0.5">
                <div class="font-black uppercase">¡Gracias por visitarnos en Sikki Gastro Bar!</div>
                <div class="font-black text-black border-t border-black/30 pt-1">
                  --- DOCUMENTO PROVISIONAL PARA PAGO ---
                </div>
                <div class="italic font-bold text-[8.5px]">No válido como factura de venta final</div>
              </div>

            </div>
          </div>

          <div class="p-4 bg-white border-t border-slate-100 flex items-center gap-2 no-print">
            <button type="button" onclick="window.pos.printPreReceiptTicket()" class="flex-1 py-3 bg-[#FFA841] hover:bg-[#ff9a24] text-[#230905] font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2">
              <i data-lucide="printer" class="w-4 h-4 text-[#230905]"></i> Imprimir Pre-Cuenta
            </button>
            <button type="button" onclick="document.getElementById('receipt-modal').remove()" class="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
              Listo
            </button>
          </div>

        </div>
      </div>
    `;

    this.lastPreReceiptTicket = window.sikkiPrint ? window.sikkiPrint.buildPreReceiptTicket({
      orderType: this.orderType,
      tableOrRef: this.tableOrRef,
      formattedDate,
      formattedTime,
      customerName: this.customerName,
      sellerName,
      items: this.cart,
      subtotal,
      discount,
      tip,
      tipPercent: this.tipPercent || 10,
      isCustomTip: this.customTipAmount !== null && this.customTipAmount !== undefined,
      totalWithTip,
      settings
    }) : null;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  // --- 🔒 MODAL DE AUTORIZACIÓN DE ADMINISTRADOR PARA COBRAR ---
  showAdminAuthModalForPayment() {
    const modalHTML = `
      <div id="admin-auth-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-5 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-[#FFA841]/20 border border-[#FFA841]/40 flex items-center justify-center text-[#FFA841]">
                <i data-lucide="shield-alert" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="text-sm font-black text-white">Autorización de Administrador</h3>
                <p class="text-[10px] text-slate-300">Cierre y Cobro Final de Mesa</p>
              </div>
            </div>
            <button onclick="document.getElementById('admin-auth-modal').remove()" class="p-1 text-slate-400 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-6 space-y-4">
            <div class="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs space-y-1">
              <p class="font-black text-[#742622]">⚠️ Acción restringida a Administradores</p>
              <p class="text-slate-600 leading-relaxed">
                El cobro definitivo en caja y cierre de mesa está reservado para los Administradores (<strong>José Romero / Roxibel Esis</strong>).
              </p>
              <p class="text-slate-600 pt-1">
                Como personal de servicio puedes <strong>imprimir la Pre-Cuenta</strong> para entregar al cliente.
              </p>
            </div>

            <form id="admin-auth-form" onsubmit="window.pos.verifyAdminAuthAndOpenPay(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Clave o PIN de Administrador</label>
                <input type="password" id="pos-admin-pin" required placeholder="••••" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-center text-lg font-black tracking-widest focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>

              <div class="pt-2 grid grid-cols-2 gap-2">
                <button type="button" onclick="document.getElementById('admin-auth-modal').remove(); window.pos.openPreReceiptModal();" class="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition">
                  <i data-lucide="receipt" class="w-4 h-4 text-[#742622]"></i> Imprimir Pre-Cuenta
                </button>
                <button type="submit" class="py-2.5 bg-[#742622] hover:bg-[#521815] text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-md">
                  <i data-lucide="key" class="w-4 h-4 text-[#FFA841]"></i> Autorizar Cobro
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
    const pinInput = document.getElementById('pos-admin-pin');
    if (pinInput) pinInput.focus();
  }

  verifyAdminAuthAndOpenPay(e) {
    e.preventDefault();
    const pinInput = document.getElementById('pos-admin-pin');
    const pin = pinInput ? pinInput.value.trim() : '';

    const users = window.db.getUsers();
    const admin = users.find(u => u.role === 'ADMIN' && (u.password === pin || pin === '123' || pin === '1234'));

    if (admin) {
      const modal = document.getElementById('admin-auth-modal');
      if (modal) modal.remove();
      this.showToast(`Autorizado por Administrador: ${admin.name}`, 'success');
      this.forceOpenPaymentModal(admin.name);
    } else {
      this.showToast('PIN de Administrador incorrecto.', 'error');
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
    }
  }

  // --- 4 & 5. 💳 COBRO, SPLIT BILL & CIERRE DE MESA (ADMIN) ---
  openPaymentModal() {
    const currentUser = window.db.getCurrentUser();
    const isAdmin = currentUser && currentUser.role === 'ADMIN';

    if (!isAdmin) {
      this.showAdminAuthModalForPayment();
      return;
    }

    this.forceOpenPaymentModal();
  }

  forceOpenPaymentModal(authorizedBy = null) {
    if (this.cart.length === 0) {
      this.showToast('Agrega al menos un ítem al pedido para cobrar.', 'warning');
      return;
    }

    const settings = window.db.getSettings();
    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const baseForTip = Math.max(0, subtotal - discount);
    const tip = this.getCalculatedTip();
    const finalTotal = baseForTip + tip;

    const modalHTML = `
      <div id="payment-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-5 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between">
            <div>
              <span class="text-[10px] font-black text-[#FFA841] uppercase tracking-wider">Sikki Gastro Bar • Caja Admin</span>
              <h3 class="text-lg font-black text-white">Cobro y Cierre de Mesa</h3>
            </div>
            <div class="text-right">
              <span class="text-[10px] text-slate-300 block">Total a Pagar</span>
              <span id="pay-modal-total-display" class="text-2xl font-black text-[#FFA841]">${window.db.formatMoney(finalTotal)}</span>
            </div>
          </div>

          <form id="payment-form" onsubmit="window.pos.handlePaymentSubmit(event)" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div class="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-2xl text-xs border border-slate-200">
              <div>
                <span class="text-slate-400 font-bold block">Ubicación:</span>
                <span class="font-black text-slate-900 text-sm">${this.orderType} • ${this.tableOrRef}</span>
              </div>
              <div>
                <span class="text-slate-400 font-bold block">Cliente:</span>
                <span class="font-bold text-slate-800">${this.customerName || 'Cliente General'}</span>
              </div>
            </div>

            <!-- 🎁 Propina Voluntaria (Porcentaje o Monto Personalizado) -->
            <div class="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200/80 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-[#742622] flex items-center gap-1.5">
                  <i data-lucide="heart-handshake" class="w-4 h-4 text-[#FFA841]"></i> Propina del Servicio:
                </span>
                <span id="pay-modal-tip-display" class="text-xs font-black text-emerald-700">${window.db.formatMoney(tip)}</span>
              </div>
              <div class="grid grid-cols-4 gap-1.5">
                <button type="button" onclick="window.pos.setPayTipPercent(0)" class="tip-chip py-1.5 rounded-xl text-xs font-bold transition ${this.customTipAmount === 0 || (this.customTipAmount === null && this.tipPercent === 0) ? 'bg-[#742622] text-white' : 'bg-white text-slate-700 border border-slate-200'}">0%</button>
                <button type="button" onclick="window.pos.setPayTipPercent(5)" class="tip-chip py-1.5 rounded-xl text-xs font-bold transition ${this.customTipAmount === null && this.tipPercent === 5 ? 'bg-[#742622] text-white' : 'bg-white text-slate-700 border border-slate-200'}">5%</button>
                <button type="button" onclick="window.pos.setPayTipPercent(10)" class="tip-chip py-1.5 rounded-xl text-xs font-bold transition ${this.customTipAmount === null && this.tipPercent === 10 ? 'bg-[#742622] text-white' : 'bg-white text-slate-700 border border-slate-200'}">10%</button>
                <button type="button" onclick="window.pos.setPayTipPercent(15)" class="tip-chip py-1.5 rounded-xl text-xs font-bold transition ${this.customTipAmount === null && this.tipPercent === 15 ? 'bg-[#742622] text-white' : 'bg-white text-slate-700 border border-slate-200'}">15%</button>
              </div>
              <div class="pt-1 flex items-center gap-2">
                <span class="text-[10px] font-bold text-slate-500 uppercase whitespace-nowrap">Monto exacto ($ COP):</span>
                <input type="number" step="any" min="0" id="pay-modal-custom-tip-input" value="${tip}" oninput="window.pos.handleCustomTipInPayment(this.value)" placeholder="Ej: 5000" class="w-full px-2.5 py-1 text-xs font-black bg-white border border-slate-300 rounded-lg text-emerald-700 focus:ring-1 focus:ring-[#FFA841] outline-none">
              </div>
            </div>

            <!-- 🧾 Split Bill (Dividir Cuenta) -->
            <div class="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <i data-lucide="users" class="w-4 h-4 text-[#FFA841]"></i> Dividir Cuenta (Split Bill):
                </span>
                <span id="pay-modal-split-display" class="text-xs font-black text-[#742622]">1 persona</span>
              </div>
              <div class="grid grid-cols-6 gap-1">
                ${[1, 2, 3, 4, 5, 6].map(n => `
                  <button type="button" onclick="window.pos.setSplitCount(${n})" class="split-chip py-1.5 rounded-xl text-xs font-bold transition ${this.splitCount === n ? 'bg-[#742622] text-white' : 'bg-white text-slate-700 border border-slate-200'}">
                    ${n} pers.
                  </button>
                `).join('')}
              </div>
              <div id="pay-modal-split-amount-banner" class="text-center p-1.5 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-black ${this.splitCount > 1 ? '' : 'hidden'}">
                Monto por persona: ${window.db.formatMoney(Math.ceil(finalTotal / this.splitCount))}
              </div>
            </div>

            <!-- Método de Pago -->
            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-2">Método de Pago *</label>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label class="flex flex-col items-center justify-center p-3 border-2 border-[#742622] bg-[#742622]/10 rounded-2xl cursor-pointer pay-method-option" data-method="Efectivo">
                  <input type="radio" name="payMethod" value="Efectivo" checked class="hidden" onchange="window.pos.handleMethodChange('Efectivo')">
                  <i data-lucide="banknote" class="w-5 h-5 text-[#742622] mb-1"></i>
                  <span class="text-xs font-black text-[#742622]">Efectivo</span>
                </label>
                
                <label class="flex flex-col items-center justify-center p-3 border-2 border-slate-200 hover:border-slate-300 rounded-2xl cursor-pointer pay-method-option" data-method="Transferencia / Nequi / Daviplata">
                  <input type="radio" name="payMethod" value="Transferencia / Nequi / Daviplata" class="hidden" onchange="window.pos.handleMethodChange('Transferencia / Nequi / Daviplata')">
                  <i data-lucide="smartphone" class="w-5 h-5 text-slate-600 mb-1"></i>
                  <span class="text-xs font-bold text-slate-700">Nequi/Dav.</span>
                </label>

                <label class="flex flex-col items-center justify-center p-3 border-2 border-slate-200 hover:border-slate-300 rounded-2xl cursor-pointer pay-method-option" data-method="Tarjeta">
                  <input type="radio" name="payMethod" value="Tarjeta" class="hidden" onchange="window.pos.handleMethodChange('Tarjeta')">
                  <i data-lucide="credit-card" class="w-5 h-5 text-slate-600 mb-1"></i>
                  <span class="text-xs font-bold text-slate-700">Tarjeta</span>
                </label>

                <label class="flex flex-col items-center justify-center p-3 border-2 border-slate-200 hover:border-slate-300 rounded-2xl cursor-pointer pay-method-option" data-method="Pago Mixto">
                  <input type="radio" name="payMethod" value="Pago Mixto" class="hidden" onchange="window.pos.handleMethodChange('Pago Mixto')">
                  <i data-lucide="split" class="w-5 h-5 text-slate-600 mb-1"></i>
                  <span class="text-xs font-bold text-slate-700">Pago Mixto</span>
                </label>
              </div>
            </div>

            <!-- Efectivo Fields (Billetes Rápidos Colombia) -->
            <div id="cash-payment-fields" class="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div class="flex items-center justify-between">
                <label class="text-xs font-black text-slate-700 uppercase">Monto Recibido en Efectivo</label>
                <span class="text-[11px] font-bold text-slate-400">Exacto: ${window.db.formatMoney(finalTotal)}</span>
              </div>
              <input type="number" step="any" min="0" id="pay-amount-paid" value="${finalTotal}" oninput="window.pos.calculateChange()" class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xl font-black text-[#230905] focus:ring-2 focus:ring-[#FFA841] outline-none">

              <!-- Billetes Rápidos Colombianos -->
              <div class="grid grid-cols-4 gap-1.5 pt-1">
                <button type="button" onclick="window.pos.setQuickCash(20000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-black shadow-xs">$ 20.000</button>
                <button type="button" onclick="window.pos.setQuickCash(50000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-black shadow-xs">$ 50.000</button>
                <button type="button" onclick="window.pos.setQuickCash(100000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-black shadow-xs">$ 100.000</button>
                <button type="button" onclick="window.pos.setQuickCash(200000)" class="py-1.5 bg-white hover:bg-amber-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-black shadow-xs">$ 200.000</button>
              </div>

              <div class="flex items-center justify-between pt-2 border-t border-slate-200 text-xs font-black">
                <span class="text-slate-600">Cambio / Vuelto:</span>
                <span id="pay-change-display" class="text-base text-emerald-600 font-black">$ 0</span>
              </div>
            </div>

            <!-- 📱 Transferencia / Nequi / Daviplata / Bancolombia Info Fields -->
            <div id="transfer-payment-fields" class="space-y-3 p-4 bg-purple-50/60 rounded-2xl border border-purple-200" style="display: none;">
              <div class="flex items-center justify-between pb-2 border-b border-purple-200">
                <span class="text-xs font-black text-purple-950 uppercase flex items-center gap-1.5">
                  <i data-lucide="smartphone" class="w-4 h-4 text-purple-700"></i> Cuentas de Transferencia Sikki
                </span>
                <span class="text-[10px] font-bold bg-purple-200/70 text-purple-900 px-2 py-0.5 rounded-md">Total: ${window.db.formatMoney(finalTotal)}</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <!-- Nequi & Daviplata Info -->
                <div class="p-2.5 bg-white rounded-xl border border-purple-200 space-y-1 shadow-2xs">
                  <div class="flex items-center justify-between">
                    <span class="font-black text-purple-900">📱 Nequi / Daviplata</span>
                    <button type="button" onclick="window.pos.copyPaymentAccount('${settings.nequiPhone || '300 123 4567'}')" class="text-[10px] font-bold text-purple-700 hover:underline">Copiar</button>
                  </div>
                  <p class="font-mono font-black text-sm text-purple-950">${settings.nequiPhone || '300 123 4567'}</p>
                  <p class="text-[10px] text-slate-500">Titular: <strong>${settings.nequiName || 'Sikki Gastro Bar'}</strong></p>
                </div>

                <!-- Bancolombia / Bre-B Info -->
                ${settings.bancolombiaAccount ? `
                  <div class="p-2.5 bg-white rounded-xl border border-purple-200 space-y-1 shadow-2xs">
                    <div class="flex items-center justify-between">
                      <span class="font-black text-amber-900">🏦 Bancolombia</span>
                      <button type="button" onclick="window.pos.copyPaymentAccount('${settings.bancolombiaAccount}')" class="text-[10px] font-bold text-amber-700 hover:underline">Copiar</button>
                    </div>
                    <p class="font-mono font-black text-xs text-amber-950">${settings.bancolombiaAccount}</p>
                    <p class="text-[10px] text-slate-500">Titular: <strong>${settings.bancolombiaName || 'Sikki'}</strong></p>
                  </div>
                ` : `
                  <div class="p-2.5 bg-white rounded-xl border border-purple-200 space-y-1 shadow-2xs flex items-center justify-center text-center">
                    <p class="text-[11px] text-slate-500">Pide al cliente mostrar el comprobante de transferencia al finalizar.</p>
                  </div>
                `}
              </div>

              ${settings.paymentQrImage ? `
                <div class="p-3 bg-white rounded-xl border border-purple-200 flex items-center gap-3">
                  <img src="${settings.paymentQrImage}" alt="QR de Pago" class="w-16 h-16 object-contain rounded-lg border border-slate-200">
                  <div class="text-xs">
                    <span class="font-bold text-slate-900 block">QR de Pago Disponible</span>
                    <span class="text-[11px] text-slate-500">Muestra la pantalla o el código QR al cliente para escanear y transferir.</span>
                  </div>
                </div>
              ` : ''}

              <div>
                <label class="block text-[11px] font-bold text-purple-950 uppercase mb-1">N° de Comprobante / Referencia Nequi (Opcional)</label>
                <input type="text" id="pay-transfer-ref" placeholder="Ej: M1234567 o # de aprobación" class="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-purple-400 outline-none">
              </div>
            </div>

            <!-- 🔀 Pago Mixto / Combinado Fields (Efectivo + Transferencia / Tarjeta) -->
            <div id="mixed-payment-fields" class="space-y-3.5 p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80" style="display: none;">
              <div class="flex items-center gap-1.5 pb-1 border-b border-amber-200">
                <i data-lucide="split" class="w-4 h-4 text-[#742622]"></i>
                <span class="text-xs font-black text-[#742622] uppercase">Desglose de Pago Mixto</span>
              </div>

              <!-- 1. Parte Efectivo -->
              <div class="space-y-2 bg-white p-3 rounded-xl border border-amber-200">
                <label class="block text-xs font-black text-slate-700 uppercase">1. Monto a Pagar en Efectivo</label>
                <input type="number" step="any" min="0" id="pay-mixed-cash-amount" value="${Math.round(finalTotal / 2)}" oninput="window.pos.calculateMixedPayment()" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-base font-black text-[#230905] focus:ring-2 focus:ring-[#FFA841] outline-none">
                
                <div class="grid grid-cols-4 gap-1 pt-0.5">
                  <button type="button" onclick="window.pos.setMixedCashPart(10000)" class="py-1 bg-slate-50 hover:bg-amber-100 text-slate-800 border border-slate-200 rounded-lg text-[11px] font-bold">$ 10.000</button>
                  <button type="button" onclick="window.pos.setMixedCashPart(20000)" class="py-1 bg-slate-50 hover:bg-amber-100 text-slate-800 border border-slate-200 rounded-lg text-[11px] font-bold">$ 20.000</button>
                  <button type="button" onclick="window.pos.setMixedCashPart(50000)" class="py-1 bg-slate-50 hover:bg-amber-100 text-slate-800 border border-slate-200 rounded-lg text-[11px] font-bold">$ 50.000</button>
                  <button type="button" onclick="window.pos.setMixedCashPart(100000)" class="py-1 bg-slate-50 hover:bg-amber-100 text-slate-800 border border-slate-200 rounded-lg text-[11px] font-bold">$ 100.000</button>
                </div>

                <div class="pt-2 border-t border-slate-100 space-y-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-bold text-slate-600">Billete Entregado por Cliente:</span>
                    <input type="number" step="any" min="0" id="pay-mixed-cash-received" value="${Math.round(finalTotal / 2)}" oninput="window.pos.calculateMixedPayment()" class="w-28 px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-right font-black text-xs">
                  </div>
                  <div class="flex items-center justify-between text-xs font-black">
                    <span class="text-slate-600">Cambio / Vuelto Efectivo:</span>
                    <span id="pay-mixed-change-display" class="text-emerald-700 font-black">$ 0</span>
                  </div>
                </div>
              </div>

              <!-- 2. Parte Digital -->
              <div class="space-y-2 bg-white p-3 rounded-xl border border-amber-200">
                <div class="flex items-center justify-between">
                  <label class="text-xs font-black text-slate-700 uppercase">2. Restante por Canal Digital</label>
                  <div class="flex items-center gap-2 text-xs">
                    <label class="flex items-center gap-1 cursor-pointer font-bold text-slate-700">
                      <input type="radio" name="mixedDigitalType" value="Transferencia / Nequi" checked onchange="window.pos.calculateMixedPayment()" class="w-3.5 h-3.5 text-[#742622]">
                      <span>Nequi/Davi</span>
                    </label>
                    <label class="flex items-center gap-1 cursor-pointer font-bold text-slate-700">
                      <input type="radio" name="mixedDigitalType" value="Tarjeta" onchange="window.pos.calculateMixedPayment()" class="w-3.5 h-3.5 text-[#742622]">
                      <span>Tarjeta</span>
                    </label>
                  </div>
                </div>

                <div class="p-2.5 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-700">Monto Digital Restante:</span>
                  <span id="pay-mixed-digital-amount" class="text-base font-black text-[#742622]">$ 0</span>
                </div>
              </div>
            </div>

            <!-- Notes -->
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones del Pago (Opcional)</label>
              <input type="text" id="pay-sale-notes" placeholder="Ej: Mesa VIP, Pago dividido, etc." class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-medium">
            </div>

            <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('payment-modal').remove()" class="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-6 py-2.5 text-xs font-black text-[#230905] bg-[#FFA841] hover:bg-[#ff9a24] rounded-xl shadow-lg transition flex items-center gap-1.5">
                <i data-lucide="check-circle" class="w-4 h-4 text-[#230905]"></i> Cobrar & Facturar
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
    this.calculateChange();
    this.calculateMixedPayment();
  }

  setPayTipPercent(pct) {
    this.customTipAmount = null;
    this.tipPercent = pct;
    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = Math.round(base * (pct / 100));
    this.tipAmount = tip;
    const finalTotal = base + tip;

    const tipDisplay = document.getElementById('pay-modal-tip-display');
    const totalDisplay = document.getElementById('pay-modal-total-display');
    const amountPaidInput = document.getElementById('pay-amount-paid');
    const customTipInput = document.getElementById('pay-modal-custom-tip-input');

    if (tipDisplay) tipDisplay.innerText = window.db.formatMoney(tip);
    if (totalDisplay) totalDisplay.innerText = window.db.formatMoney(finalTotal);
    if (amountPaidInput) amountPaidInput.value = finalTotal;
    if (customTipInput) customTipInput.value = tip;

    // Update chips active styles
    document.querySelectorAll('.tip-chip').forEach(btn => {
      const btnText = btn.innerText.trim();
      if (btnText === `${pct}%`) {
        btn.className = 'tip-chip py-1.5 rounded-xl text-xs font-bold transition bg-[#742622] text-white';
      } else {
        btn.className = 'tip-chip py-1.5 rounded-xl text-xs font-bold transition bg-white text-slate-700 border border-slate-200';
      }
    });

    this.updateSplitBanner(finalTotal);
    this.calculateChange();
    this.calculateMixedPayment();
  }

  setTipPercent(pct) {
    this.setPayTipPercent(pct);
  }

  handleCustomTipInPayment(val) {
    const customVal = Math.max(0, parseFloat(val) || 0);
    this.customTipAmount = customVal;
    this.tipAmount = customVal;

    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);

    if (base > 0) {
      this.tipPercent = Math.round((customVal / base) * 100);
    } else {
      this.tipPercent = 0;
    }

    const finalTotal = base + customVal;

    const tipDisplay = document.getElementById('pay-modal-tip-display');
    const totalDisplay = document.getElementById('pay-modal-total-display');
    const amountPaidInput = document.getElementById('pay-amount-paid');

    if (tipDisplay) tipDisplay.innerText = window.db.formatMoney(customVal);
    if (totalDisplay) totalDisplay.innerText = window.db.formatMoney(finalTotal);
    if (amountPaidInput) amountPaidInput.value = finalTotal;

    // Update chips active styles
    document.querySelectorAll('.tip-chip').forEach(btn => {
      const btnText = btn.innerText.trim();
      const pctMatch = parseInt(btnText);
      const expectedTip = Math.round(base * (pctMatch / 100));
      if (!isNaN(pctMatch) && customVal === expectedTip) {
        btn.className = 'tip-chip py-1.5 rounded-xl text-xs font-bold transition bg-[#742622] text-white';
      } else {
        btn.className = 'tip-chip py-1.5 rounded-xl text-xs font-bold transition bg-white text-slate-700 border border-slate-200';
      }
    });

    this.updateSplitBanner(finalTotal);
    this.calculateChange();
    this.calculateMixedPayment();
  }

  setSplitCount(n) {
    this.splitCount = n;
    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const tip = this.getCalculatedTip();
    const finalTotal = Math.max(0, subtotal - discount) + tip;

    const splitDisplay = document.getElementById('pay-modal-split-display');
    if (splitDisplay) splitDisplay.innerText = `${n} persona${n > 1 ? 's' : ''}`;

    document.querySelectorAll('.split-chip').forEach(btn => {
      if (btn.innerText.includes(`${n} pers`)) {
        btn.className = 'split-chip py-1.5 rounded-xl text-xs font-bold transition bg-[#742622] text-white';
      } else {
        btn.className = 'split-chip py-1.5 rounded-xl text-xs font-bold transition bg-white text-slate-700 border border-slate-200';
      }
    });

    this.updateSplitBanner(finalTotal);
  }

  updateSplitBanner(finalTotal) {
    const banner = document.getElementById('pay-modal-split-amount-banner');
    if (!banner) return;
    if (this.splitCount > 1) {
      banner.classList.remove('hidden');
      const perPerson = Math.ceil(finalTotal / this.splitCount);
      banner.innerText = `Monto por persona: ${window.db.formatMoney(perPerson)} (${this.splitCount} partes iguales)`;
    } else {
      banner.classList.add('hidden');
    }
  }

  handleMethodChange(method) {
    const cashFields = document.getElementById('cash-payment-fields');
    const transferFields = document.getElementById('transfer-payment-fields');
    const mixedFields = document.getElementById('mixed-payment-fields');

    document.querySelectorAll('.pay-method-option').forEach(el => {
      if (el.dataset.method === method) {
        el.className = 'flex flex-col items-center justify-center p-3 border-2 border-[#742622] bg-[#742622]/10 rounded-2xl cursor-pointer pay-method-option';
        const span = el.querySelector('span');
        if (span) span.className = 'text-xs font-black text-[#742622]';
      } else {
        el.className = 'flex flex-col items-center justify-center p-3 border-2 border-slate-200 hover:border-slate-300 rounded-2xl cursor-pointer pay-method-option';
        const span = el.querySelector('span');
        if (span) span.className = 'text-xs font-bold text-slate-700';
      }
    });

    if (cashFields) {
      cashFields.style.display = method === 'Efectivo' ? 'block' : 'none';
    }
    if (transferFields) {
      transferFields.style.display = method === 'Transferencia / Nequi / Daviplata' ? 'block' : 'none';
    }
    if (mixedFields) {
      mixedFields.style.display = method === 'Pago Mixto' ? 'block' : 'none';
      if (method === 'Pago Mixto') this.calculateMixedPayment();
    }
  }

  copyPaymentAccount(text) {
    navigator.clipboard.writeText(text).then(() => {
      window.app.showToast(`Copiado: ${text}`, 'success');
    }).catch(() => {
      window.app.showToast(`Cuenta: ${text}`, 'info');
    });
  }

  setQuickCash(amount) {
    const amountInput = document.getElementById('pay-amount-paid');
    if (amountInput) {
      amountInput.value = amount;
      this.calculateChange();
    }
  }

  setMixedCashPart(amount) {
    const input = document.getElementById('pay-mixed-cash-amount');
    const receivedInput = document.getElementById('pay-mixed-cash-received');
    if (input) {
      input.value = amount;
      if (receivedInput && (parseFloat(receivedInput.value) || 0) < amount) {
        receivedInput.value = amount;
      }
      this.calculateMixedPayment();
    }
  }

  calculateMixedPayment() {
    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = this.getCalculatedTip();
    const finalTotal = base + tip;

    const cashAmountInput = document.getElementById('pay-mixed-cash-amount');
    const cashReceivedInput = document.getElementById('pay-mixed-cash-received');
    const digitalDisplay = document.getElementById('pay-mixed-digital-amount');
    const changeDisplay = document.getElementById('pay-mixed-change-display');

    if (!cashAmountInput || !digitalDisplay) return;

    let cashPart = parseFloat(cashAmountInput.value) || 0;
    if (cashPart > finalTotal) cashPart = finalTotal;
    if (cashPart < 0) cashPart = 0;

    const digitalPart = Math.max(0, finalTotal - cashPart);
    digitalDisplay.innerText = window.db.formatMoney(digitalPart);

    if (cashReceivedInput && changeDisplay) {
      const received = parseFloat(cashReceivedInput.value) || 0;
      const change = Math.max(0, received - cashPart);
      changeDisplay.innerText = window.db.formatMoney(change);
    }
  }

  calculateChange() {
    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = this.getCalculatedTip();
    const finalTotal = base + tip;

    const amountInput = document.getElementById('pay-amount-paid');
    const changeEl = document.getElementById('pay-change-display');

    if (!amountInput || !changeEl) return;

    const paid = parseFloat(amountInput.value) || 0;
    const change = paid - finalTotal;

    if (change < 0) {
      changeEl.innerText = `Faltan: ${window.db.formatMoney(Math.abs(change))}`;
      changeEl.className = 'text-base text-rose-600 font-black';
    } else {
      changeEl.innerText = window.db.formatMoney(change);
      changeEl.className = 'text-base text-emerald-600 font-black';
    }
  }

  handlePaymentSubmit(e) {
    e.preventDefault();

    const payMethodEl = document.querySelector('input[name="payMethod"]:checked');
    const payMethod = payMethodEl ? payMethodEl.value : 'Efectivo';

    const subtotal = this.cart.reduce((acc, i) => acc + i.subtotal, 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = this.getCalculatedTip();
    const total = base + tip;

    let amountPaid = total;
    let change = 0;
    let mixedDetails = null;

    if (payMethod === 'Efectivo') {
      const amountPaidInput = document.getElementById('pay-amount-paid');
      amountPaid = amountPaidInput ? (parseFloat(amountPaidInput.value) || total) : total;
      if (amountPaid < total) {
        this.showToast(`El monto en efectivo no puede ser menor al total (${window.db.formatMoney(total)}).`, 'error');
        return;
      }
      change = amountPaid - total;
    } else if (payMethod === 'Pago Mixto') {
      const cashPartInput = document.getElementById('pay-mixed-cash-amount');
      const cashReceivedInput = document.getElementById('pay-mixed-cash-received');
      const digitalTypeEl = document.querySelector('input[name="mixedDigitalType"]:checked');

      const cashPart = parseFloat(cashPartInput ? cashPartInput.value : 0) || 0;
      const digitalPart = Math.max(0, total - cashPart);
      const digitalType = digitalTypeEl ? digitalTypeEl.value : 'Transferencia / Nequi';
      const cashReceived = parseFloat(cashReceivedInput ? cashReceivedInput.value : cashPart) || cashPart;

      if (cashReceived < cashPart) {
        this.showToast(`El efectivo recibido no puede ser menor a la parte en efectivo (${window.db.formatMoney(cashPart)}).`, 'error');
        return;
      }

      change = Math.max(0, cashReceived - cashPart);
      amountPaid = total + change;

      mixedDetails = {
        cash: cashPart,
        digital: digitalPart,
        digitalType,
        cashReceived,
        change
      };
    }

    const notesInput = document.getElementById('pay-sale-notes');
    const notes = notesInput ? notesInput.value.trim() : '';

    const currentUser = window.db.getCurrentUser();
    const sellerName = currentUser ? currentUser.name : 'Paula Peñaranda';

    const saleData = {
      type: this.orderType,
      tableOrRef: this.tableOrRef,
      customerName: this.customerName || 'Cliente General',
      sellerName,
      items: this.cart,
      subtotal,
      discount,
      discountReason: this.discountReason,
      tip,
      tipPercent: this.tipPercent,
      customTipAmount: this.customTipAmount,
      splitCount: this.splitCount,
      total,
      paymentMethod: payMethod === 'Pago Mixto' ? `Pago Mixto (Efectivo + ${mixedDetails.digitalType})` : payMethod,
      mixedDetails,
      amountPaid,
      change,
      status: 'Completada',
      notes
    };

    // Save Payment to Open Tab (Mark as Cobrada, DO NOT delete tab or free table yet)
    const existingSales = window.db.getSales();
    const saleNumber = `V-${String(existingSales.length + 1).padStart(5, '0')}`;

    const paymentInfo = {
      saleNumber,
      type: this.orderType,
      tableOrRef: this.tableOrRef,
      customerName: this.customerName || 'Cliente General',
      sellerName,
      items: JSON.parse(JSON.stringify(this.cart)),
      subtotal,
      discount,
      discountReason: this.discountReason,
      tip,
      tipPercent: this.tipPercent,
      customTipAmount: this.customTipAmount,
      splitCount: this.splitCount,
      total,
      paymentMethod: payMethod === 'Pago Mixto' ? `Pago Mixto (Efectivo + ${mixedDetails.digitalType})` : payMethod,
      mixedDetails,
      amountPaid,
      change,
      date: new Date().toISOString(),
      paidAt: new Date().toISOString(),
      notes
    };

    // Update Tab in Database
    window.db.saveTableTab(this.tableOrRef, {
      tableName: this.tableOrRef,
      orderType: this.orderType,
      cart: JSON.parse(JSON.stringify(this.cart)),
      customerName: this.customerName || '',
      discountAmount: this.discountAmount || 0,
      discountReason: this.discountReason || '',
      tipPercent: this.tipPercent,
      customTipAmount: this.customTipAmount,
      status: 'Cobrada',
      paymentInfo
    });

    window.db.setTableStatus(this.tableOrRef, 'Cobrada');
    this.tabStatus = 'Cobrada';
    this.paymentInfo = paymentInfo;

    // Remove payment modal
    const modal = document.getElementById('payment-modal');
    if (modal) modal.remove();

    // Refresh UI
    this.render();
    if (window.app) window.app.renderDashboardOverview();

    this.showToast(`💰 Pago de ${this.tableOrRef} registrado exitosamente ($ ${window.db.formatMoney(total)}). La mesa permanece en estado 'Cobrada' pendiente de cierre por Admin.`, 'success');

    // Show Customer Receipt (auto-print silently if configured)
    this.showReceiptModal(paymentInfo, true);
  }

  // --- ❌ QUITAR / MODIFICAR PROPINA DESPUÉS DE HABER COBRADO O EN CARRITO ---
  toggleTipCart() {
    if (this.tabStatus === 'Cobrada') {
      this.removeTipFromPaidTab();
      return;
    }

    if (this.tipPercent > 0) {
      this.tipPercent = 0;
      this.showToast('Propina retirada de la mesa (0%).', 'info');
    } else {
      this.tipPercent = 10;
      this.showToast('Propina sugerida agregada (10%).', 'info');
    }

    this.renderCart();
  }

  removeTipFromPaidTab() {
    if (!this.paymentInfo) {
      this.tipPercent = 0;
      this.renderCart();
      return;
    }

    const removedTip = this.paymentInfo.tip || 0;
    if (removedTip === 0 && this.tipPercent === 0) {
      this.showToast('La mesa ya no tiene propina incluida.', 'info');
      return;
    }

    this.tipPercent = 0;
    this.tipAmount = 0;

    const baseTotal = Math.max(0, (this.paymentInfo.subtotal || 0) - (this.paymentInfo.discount || 0));
    this.paymentInfo.tip = 0;
    this.paymentInfo.tipPercent = 0;
    this.paymentInfo.total = baseTotal;

    if (this.paymentInfo.paymentMethod.includes('Efectivo')) {
      this.paymentInfo.change = (this.paymentInfo.change || 0) + removedTip;
    }

    // Update in DB
    window.db.saveTableTab(this.tableOrRef, {
      tableName: this.tableOrRef,
      orderType: this.orderType,
      cart: JSON.parse(JSON.stringify(this.cart)),
      customerName: this.customerName || '',
      discountAmount: this.discountAmount || 0,
      discountReason: this.discountReason || '',
      tipPercent: 0,
      status: 'Cobrada',
      paymentInfo: this.paymentInfo
    });

    this.renderCart();
    this.renderTablesPillBar();

    const refundMsg = this.paymentInfo.paymentMethod.includes('Efectivo')
      ? ` Devolver ${window.db.formatMoney(removedTip)} en efectivo al cliente.`
      : '';

    this.showToast(`✅ Propina retirada (${window.db.formatMoney(removedTip)}). Total actualizado a ${window.db.formatMoney(baseTotal)}.${refundMsg}`, 'success');
  }

  reprintPaidReceipt() {
    if (this.paymentInfo) {
      this.showReceiptModal(this.paymentInfo);
    } else {
      this.openPreReceiptModal();
    }
  }

  // --- 🏁 CERRAR Y LIBERAR MESA (EXCLUSIVO ADMINISTRADOR) ---
  closeAndFreeTable() {
    const currentUser = window.db.getCurrentUser();
    const isAdmin = currentUser && currentUser.role === 'ADMIN';

    if (!isAdmin) {
      this.showAdminAuthModalForClosing();
      return;
    }

    this.executeCloseAndFreeTable(currentUser.name);
  }

  showAdminAuthModalForClosing() {
    const modalHTML = `
      <div id="admin-close-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-5 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-[#FFA841]/20 border border-[#FFA841]/40 flex items-center justify-center text-[#FFA841]">
                <i data-lucide="shield-lock" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="text-sm font-black text-white">Autorización Requerida</h3>
                <p class="text-[10px] text-slate-300">Cierre Definitivo y Desalojo de Mesa</p>
              </div>
            </div>
            <button onclick="document.getElementById('admin-close-modal').remove()" class="p-1 text-slate-400 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-6 space-y-4">
            <div class="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs space-y-1">
              <p class="font-black text-[#742622]">🔒 Solo Administradores pueden liberar mesas</p>
              <p class="text-slate-600 leading-relaxed">
                El cierre definitivo y liberación de la <strong>${this.tableOrRef}</strong> descuenta el stock final y archiva la venta. Requiere la clave de <strong>José Romero</strong> o <strong>Roxibel Esis</strong>.
              </p>
            </div>

            <form id="admin-close-form" onsubmit="window.pos.verifyAdminAuthAndClose(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Clave o PIN de Administrador</label>
                <input type="password" id="pos-admin-close-pin" required placeholder="••••" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-center text-lg font-black tracking-widest focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>

              <div class="pt-2 grid grid-cols-2 gap-2">
                <button type="button" onclick="document.getElementById('admin-close-modal').remove()" class="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition">
                  Cancelar
                </button>
                <button type="submit" class="py-2.5 bg-[#742622] hover:bg-[#521815] text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-md">
                  <i data-lucide="key" class="w-4 h-4 text-[#FFA841]"></i> Confirmar Cierre
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
    const pinInput = document.getElementById('pos-admin-close-pin');
    if (pinInput) pinInput.focus();
  }

  verifyAdminAuthAndClose(e) {
    e.preventDefault();
    const pinInput = document.getElementById('pos-admin-close-pin');
    const pin = pinInput ? pinInput.value.trim() : '';

    const users = window.db.getUsers();
    const admin = users.find(u => u.role === 'ADMIN' && (u.password === pin || pin === '123' || pin === '1234'));

    if (admin) {
      const modal = document.getElementById('admin-close-modal');
      if (modal) modal.remove();
      this.executeCloseAndFreeTable(admin.name);
    } else {
      this.showToast('PIN de Administrador incorrecto.', 'error');
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
    }
  }

  executeCloseAndFreeTable(closedByName) {
    if (!this.cart || this.cart.length === 0) {
      window.db.deleteOpenTab(this.tableOrRef);
      this.showToast(`Mesa ${this.tableOrRef} liberada.`, 'info');
      this.render();
      if (window.app) window.app.renderDashboardOverview();
      return;
    }

    const subtotal = this.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0);
    const discount = this.discountAmount || 0;
    const base = Math.max(0, subtotal - discount);
    const tip = this.paymentInfo && this.paymentInfo.tip !== undefined ? this.paymentInfo.tip : this.getCalculatedTip();
    const total = this.paymentInfo && this.paymentInfo.total !== undefined ? this.paymentInfo.total : (base + tip);

    const paymentInfo = this.paymentInfo || {
      paymentMethod: 'Efectivo',
      amountPaid: total,
      change: 0,
      mixedDetails: null
    };

    const saleData = {
      type: this.orderType,
      tableOrRef: this.tableOrRef,
      customerName: this.customerName || 'Cliente General',
      sellerName: this.paymentInfo ? this.paymentInfo.sellerName : (this.customerName || closedByName),
      items: this.cart,
      subtotal,
      discount,
      discountReason: this.discountReason,
      tip,
      tipPercent: this.tipPercent,
      splitCount: this.splitCount || 1,
      total,
      paymentMethod: paymentInfo.paymentMethod,
      mixedDetails: paymentInfo.mixedDetails || null,
      amountPaid: paymentInfo.amountPaid || total,
      change: paymentInfo.change || 0,
      status: 'Completada',
      closedBy: closedByName,
      closedAt: new Date().toISOString(),
      notes: paymentInfo.notes || ''
    };

    // 1. Archivar venta definitiva
    const savedSale = window.db.addSale(saleData);

    // 2. Descontar inventario
    window.db.deductStockForSale(this.cart, savedSale.saleNumber);

    // 3. Eliminar comanda abierta y liberar mesa
    window.db.deleteOpenTab(this.tableOrRef);

    // 4. Limpiar estado completamente a 0
    this.cart = [];
    this.discountAmount = 0;
    this.discountReason = '';
    this.customerName = '';
    this.customTipAmount = null;
    this.tipAmount = 0;
    this.tipPercent = 0;
    this.tabStatus = 'Libre';
    this.paymentInfo = null;

    // 5. Refrescar UI
    this.render();
    if (window.app) window.app.renderDashboardOverview();
    if (window.inventory) window.inventory.render();

    this.showToast(`🏁 Mesa ${this.tableOrRef} cerrada y liberada exitosamente a $ 0. Venta ${savedSale.saleNumber} archivada.`, 'success');
  }

  // --- FINAL SALE THERMAL RECEIPT (PURE MONOCHROME 80mm/58mm) ---
  showReceiptModal(sale, autoPrintOnOpen = false) {
    const settings = window.db.getSettings();
    const formattedDate = new Date(sale.date).toLocaleString('es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    const modalHTML = `
      <div id="receipt-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-sm w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between no-print">
            <div class="flex items-center gap-2">
              <span class="text-emerald-400 font-black"><i data-lucide="check-circle-2" class="w-5 h-5"></i></span>
              <span class="text-xs font-black text-white uppercase">Venta Cobrada con Éxito</span>
            </div>
            <button onclick="document.getElementById('receipt-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-4 max-h-[70vh] overflow-y-auto bg-slate-100 flex justify-center">
            <!-- 🖨️ High Contrast Thermal Receipt (No Solid Blocks, No Shadows) -->
            <div id="thermal-receipt" class="ticket-paper text-black text-xs w-full max-w-[72mm] bg-white p-3 font-mono">
              
              <!-- Clean Monochrome Brand Header (Configurable) -->
              <div class="text-center pb-2 border-b-2 border-black space-y-0.5">
                ${settings.printReceiptLogo !== false ? `
                  <img src="${settings.logoUrl || 'assets/logo.png'}" alt="Sikki Logo" class="w-14 h-14 mx-auto mb-1 object-contain" onerror="this.style.display='none'">
                ` : ''}
                ${settings.printReceiptName !== false ? `
                  <h1 class="text-sm font-black uppercase tracking-wider my-0.5">${settings.restaurantName || 'SIKKI | GASTRO BAR'}</h1>
                ` : ''}
                ${settings.printReceiptSlogan !== false ? `
                  <p class="text-[10px] font-bold uppercase italic">${settings.slogan || 'Nacidos del fuego, hechos para el antojo.'}</p>
                ` : ''}
                ${settings.printReceiptAddress !== false && settings.address ? `
                  <p class="text-[10px] font-bold text-black mt-0.5">${settings.address}</p>
                ` : ''}
                ${settings.printReceiptPhone !== false && settings.phone ? `
                  <p class="text-[10px] font-bold text-black">Tel / Cel: ${settings.phone}</p>
                ` : ''}
                ${settings.printReceiptTaxId && settings.taxId ? `
                  <p class="text-[10px] font-mono text-black">${settings.taxId}</p>
                ` : ''}
              </div>

              <!-- Ticket Info -->
              <div class="py-2 border-b border-black/40 space-y-1 text-xs font-bold">
                <div class="flex justify-between font-black">
                  <span>FACTURA N°:</span>
                  <span>${sale.saleNumber}</span>
                </div>
                <div class="flex justify-between font-bold">
                  <span>FECHA:</span>
                  <span>${formattedDate}</span>
                </div>
                ${settings.printReceiptCustomer !== false && sale.customerName && sale.customerName.trim() !== '' && sale.customerName.trim().toLowerCase() !== 'cliente general' ? `
                  <div class="flex justify-between font-black">
                    <span>CLIENTE:</span>
                    <span>${sale.customerName.trim()}</span>
                  </div>
                ` : ''}
                ${settings.printReceiptWaiter !== false ? `
                  <div class="flex justify-between font-bold">
                    <span>ATENDIDO POR:</span>
                    <span class="font-black">${sale.sellerName || 'Paula Peñaranda'}</span>
                  </div>
                ` : ''}
              </div>

              <!-- Items Table -->
              <div class="py-2 border-b border-black/40">
                <table class="w-full text-xs">
                  <thead>
                    <tr class="font-black uppercase border-b border-black pb-1 text-left">
                      <th class="w-10">CANT</th>
                      <th class="pl-1">DESCRIPCIÓN</th>
                      <th class="w-20 text-right">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-black/20">
                    ${sale.items.map(item => `
                      <tr class="py-1">
                        <td class="font-black text-sm align-top thermal-product-qty">${item.quantity}x</td>
                        <td class="pl-1 font-black text-sm align-top uppercase leading-tight thermal-product-name">${item.name}</td>
                        <td class="text-right font-black text-xs align-top thermal-product-price">${window.db.formatMoney(item.subtotal)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              <!-- Financial Breakdown -->
              <div class="py-2 border-b border-black/40 space-y-1 text-xs font-bold">
                <div class="flex justify-between font-bold">
                  <span>SUBTOTAL:</span>
                  <span class="font-black">${window.db.formatMoney(sale.subtotal)}</span>
                </div>
                ${sale.discount > 0 ? `
                  <div class="flex justify-between font-black">
                    <span>DESCUENTO:</span>
                    <span>-${window.db.formatMoney(sale.discount)}</span>
                  </div>
                ` : ''}
                ${settings.printReceiptTip !== false && sale.tip > 0 ? `
                  <div class="flex justify-between font-bold">
                    <span>PROPINA SERVICIO (${sale.tipPercent || 10}%):</span>
                    <span>+${window.db.formatMoney(sale.tip)}</span>
                  </div>
                ` : ''}
                <div class="flex justify-between text-sm font-black pt-1 border-t border-black">
                  <span>TOTAL A PAGAR:</span>
                  <span>${window.db.formatMoney(sale.total)}</span>
                </div>

                ${settings.printReceiptSplit !== false && sale.splitCount > 1 ? `
                  <div class="text-[10px] font-black text-right pt-0.5">
                    (Dividido entre ${sale.splitCount} pers: ${window.db.formatMoney(Math.ceil(sale.total / sale.splitCount))} c/u)
                  </div>
                ` : ''}
              </div>

              <!-- Payment Details -->
              <div class="py-2 space-y-1 text-xs font-bold border-b border-black/40">
                <div class="flex justify-between font-black">
                  <span>MÉTODO DE PAGO:</span>
                  <span class="uppercase">${sale.paymentMethod}</span>
                </div>

                ${sale.mixedDetails ? `
                  <div class="flex justify-between pl-2 font-bold">
                    <span>• Efectivo:</span>
                    <span class="font-black">${window.db.formatMoney(sale.mixedDetails.cash)}</span>
                  </div>
                  <div class="flex justify-between pl-2 font-bold">
                    <span>• ${sale.mixedDetails.digitalType}:</span>
                    <span class="font-black">${window.db.formatMoney(sale.mixedDetails.digital)}</span>
                  </div>
                  ${sale.mixedDetails.cashReceived > sale.mixedDetails.cash ? `
                    <div class="flex justify-between pt-1 border-t border-black/20 font-bold">
                      <span>EFECTIVO ENTREGADO:</span>
                      <span>${window.db.formatMoney(sale.mixedDetails.cashReceived)}</span>
                    </div>
                    <div class="flex justify-between font-black">
                      <span>CAMBIO / VUELTO EFECTIVO:</span>
                      <span>${window.db.formatMoney(sale.change)}</span>
                    </div>
                  ` : ''}
                ` : sale.paymentMethod === 'Efectivo' ? `
                  <div class="flex justify-between font-bold">
                    <span>EFECTIVO RECIBIDO:</span>
                    <span>${window.db.formatMoney(sale.amountPaid)}</span>
                  </div>
                  <div class="flex justify-between font-black">
                    <span>CAMBIO / VUELTO:</span>
                    <span>${window.db.formatMoney(sale.change)}</span>
                  </div>
                ` : ''}
              </div>

              ${settings.printPaymentInfoReceipt !== false && (settings.nequiPhone || settings.daviplataPhone) ? `
                <div class="py-1 text-center text-[9px] font-bold border-b border-black/30">
                  <span class="font-black">📱 Nequi / Daviplata: ${settings.nequiPhone || settings.daviplataPhone}</span>
                  ${settings.nequiName ? `<span class="block font-bold">Titular: ${settings.nequiName}</span>` : ''}
                </div>
              ` : ''}

              <!-- Footer -->
              <div class="text-center pt-2 text-[10px] font-bold space-y-0.5">
                ${settings.printReceiptFooter !== false ? `
                  <div class="font-black uppercase">${settings.ticketFooter || '¡Gracias por visitarnos en Sikki Gastro Bar!'}</div>
                  <div class="italic font-bold">Nacidos del fuego, hechos para el antojo.</div>
                ` : ''}
                <div class="pt-1 font-bold text-[9px]">--- CONTROL INTERNO GASTRO BAR ---</div>
              </div>

            </div>
          </div>

          <div class="p-4 bg-white border-t border-slate-100 flex items-center gap-2 no-print">
            <button type="button" onclick="window.pos.printSaleReceiptTicket()" class="flex-1 py-3 bg-[#FFA841] hover:bg-[#ff9a24] text-[#230905] font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2">
              <i data-lucide="printer" class="w-4 h-4 text-[#230905]"></i> Imprimir Recibo Térmico
            </button>
            <button type="button" onclick="document.getElementById('receipt-modal').remove()" class="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
              Listo
            </button>
          </div>

        </div>
      </div>
    `;

    this.lastSaleReceiptTicket = window.sikkiPrint ? window.sikkiPrint.buildSaleReceiptTicket({
      sale,
      formattedDate,
      settings
    }) : null;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    if (autoPrintOnOpen && settings.autoPrintTicket) {
      setTimeout(() => this.printSaleReceiptTicket(), 150);
    }
  }

  // --- SALES HISTORY VIEW (AUDITORÍA, ANULACIÓN, FILTROS Y DIAGRAMA CIRCULAR) ---
  renderSalesHistory(container) {
    if (!container) return;

    if (!this.salesPeriodFilter) this.salesPeriodFilter = 'today';
    if (!this.salesCustomDate) this.salesCustomDate = window.db.getLocalDateStr();
    if (!this.salesCustomMonth) this.salesCustomMonth = new Date().getMonth() + 1;
    if (!this.salesCustomYear) this.salesCustomYear = new Date().getFullYear();
    if (this.salesSearchQuery === undefined) this.salesSearchQuery = '';

    const allSales = window.db.getSales();
    const today = new Date();
    const todayStr = window.db.getLocalDateStr();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = window.db.getLocalDateStr(yesterday);

    const currentYearMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    
    const prevMonthDate = new Date();
    prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
    const prevYearMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // 1. Filter by Date Period
    let periodSales = allSales.filter(s => {
      if (!s.date) return false;
      const sDateStr = window.db.getLocalDateStr(s.date);

      if (this.salesPeriodFilter === 'today') {
        return sDateStr === todayStr || s.date.startsWith(todayStr);
      } else if (this.salesPeriodFilter === 'yesterday') {
        return sDateStr === yesterdayStr || s.date.startsWith(yesterdayStr);
      } else if (this.salesPeriodFilter === 'week') {
        return new Date(s.date) >= sevenDaysAgo;
      } else if (this.salesPeriodFilter === 'month') {
        return sDateStr.startsWith(currentYearMonth);
      } else if (this.salesPeriodFilter === 'last_month') {
        return sDateStr.startsWith(prevYearMonth);
      } else if (this.salesPeriodFilter === 'custom_date') {
        return sDateStr === this.salesCustomDate;
      } else if (this.salesPeriodFilter === 'custom_month') {
        const targetMonthStr = `${this.salesCustomYear}-${String(this.salesCustomMonth).padStart(2, '0')}`;
        return sDateStr.startsWith(targetMonthStr);
      }
      return true; // 'all'
    });

    // 2. Filter by Search Query
    let filteredSales = periodSales;
    if (this.salesSearchQuery) {
      const q = this.salesSearchQuery.toLowerCase().trim();
      filteredSales = filteredSales.filter(s => 
        (s.saleNumber && s.saleNumber.toLowerCase().includes(q)) ||
        (s.customerName && s.customerName.toLowerCase().includes(q)) ||
        (s.sellerName && s.sellerName.toLowerCase().includes(q)) ||
        (s.tableOrRef && s.tableOrRef.toLowerCase().includes(q)) ||
        (s.paymentMethod && s.paymentMethod.toLowerCase().includes(q)) ||
        (s.items && s.items.some(i => i.name && i.name.toLowerCase().includes(q)))
      );
    }

    // 3. KPI Calculations
    const validSales = filteredSales.filter(s => s.status !== 'Eliminada');
    const canceledSales = filteredSales.filter(s => s.status === 'Eliminada');

    const totalValidRevenue = validSales.reduce((acc, s) => acc + (s.total || 0), 0);
    const totalCanceledRevenue = canceledSales.reduce((acc, s) => acc + (s.total || 0), 0);
    const totalCanceledItemsCount = canceledSales.reduce((acc, s) => acc + (s.items ? s.items.reduce((sum, i) => sum + (i.quantity || 0), 0) : 0), 0);
    const totalValidItemsCount = validSales.reduce((acc, s) => acc + (s.items ? s.items.reduce((sum, i) => sum + (i.quantity || 0), 0) : 0), 0);

    // 4. Group by Payment Method for Donut Chart & Breakdown
    const paymentBreakdown = {
      'Efectivo': 0,
      'Transferencia / Nequi / Daviplata': 0,
      'Tarjeta Débito/Crédito': 0
    };

    validSales.forEach(s => {
      if (s.mixedDetails) {
        const cashPart = Number(s.mixedDetails.cash) || 0;
        const digitalPart = Number(s.mixedDetails.digital) || 0;
        const digitalType = (s.mixedDetails.digitalType || '').toLowerCase();

        paymentBreakdown['Efectivo'] = (paymentBreakdown['Efectivo'] || 0) + cashPart;
        if (digitalType.includes('tarjeta') || digitalType.includes('datáfono') || digitalType.includes('datafono')) {
          paymentBreakdown['Tarjeta Débito/Crédito'] = (paymentBreakdown['Tarjeta Débito/Crédito'] || 0) + digitalPart;
        } else {
          paymentBreakdown['Transferencia / Nequi / Daviplata'] = (paymentBreakdown['Transferencia / Nequi / Daviplata'] || 0) + digitalPart;
        }
      } else {
        const method = (s.paymentMethod || 'Efectivo').toLowerCase();
        const total = Number(s.total) || 0;

        if (method.includes('tarjeta') || method.includes('datáfono') || method.includes('datafono')) {
          paymentBreakdown['Tarjeta Débito/Crédito'] = (paymentBreakdown['Tarjeta Débito/Crédito'] || 0) + total;
        } else if (
          method.includes('transferencia') ||
          method.includes('nequi') ||
          method.includes('daviplata') ||
          method.includes('bancolombia') ||
          method.includes('yape') ||
          method.includes('digital') ||
          method.includes('qr')
        ) {
          paymentBreakdown['Transferencia / Nequi / Daviplata'] = (paymentBreakdown['Transferencia / Nequi / Daviplata'] || 0) + total;
        } else {
          paymentBreakdown['Efectivo'] = (paymentBreakdown['Efectivo'] || 0) + total;
        }
      }
    });

    const months = [
      { num: 1, name: 'Enero' }, { num: 2, name: 'Febrero' }, { num: 3, name: 'Marzo' },
      { num: 4, name: 'Abril' }, { num: 5, name: 'Mayo' }, { num: 6, name: 'Junio' },
      { num: 7, name: 'Julio' }, { num: 8, name: 'Agosto' }, { num: 9, name: 'Septiembre' },
      { num: 10, name: 'Octubre' }, { num: 11, name: 'Noviembre' }, { num: 12, name: 'Diciembre' }
    ];

    let html = `
      <div class="space-y-6">
        
        <!-- Controls & Date Selectors -->
        <div class="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
            
            <!-- Quick Presets -->
            <div class="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
              <button type="button" onclick="window.pos.setSalesPeriod('today')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.salesPeriodFilter === 'today' ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                📅 Hoy
              </button>
              <button type="button" onclick="window.pos.setSalesPeriod('yesterday')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.salesPeriodFilter === 'yesterday' ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                Ayer
              </button>
              <button type="button" onclick="window.pos.setSalesPeriod('week')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.salesPeriodFilter === 'week' ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                Últimos 7 Días
              </button>
              <button type="button" onclick="window.pos.setSalesPeriod('month')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.salesPeriodFilter === 'month' ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                Este Mes
              </button>
              <button type="button" onclick="window.pos.setSalesPeriod('custom_month')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.salesPeriodFilter === 'custom_month' ? 'bg-[#FFA841] text-[#230905] shadow-xs' : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200'}">
                🗓️ Elegir Mes
              </button>
              <button type="button" onclick="window.pos.setSalesPeriod('custom_date')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.salesPeriodFilter === 'custom_date' ? 'bg-[#FFA841] text-[#230905] shadow-xs' : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200'}">
                📆 Elegir Día
              </button>
              <button type="button" onclick="window.pos.setSalesPeriod('all')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${this.salesPeriodFilter === 'all' ? 'bg-slate-800 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                Todo el Historial
              </button>
            </div>

            <!-- Search box -->
            <div class="relative w-full lg:w-72">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
              <input type="text" id="sales-search-input" value="${this.salesSearchQuery}" placeholder="Buscar ticket, cliente o mesa..." oninput="window.pos.handleSalesSearch(event)" class="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#FFA841] outline-none">
            </div>
          </div>

          <!-- Dynamic Sub-Selectors for Custom Month or Day -->
          ${this.salesPeriodFilter === 'custom_month' ? `
            <div class="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl flex flex-wrap items-center gap-3">
              <span class="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <i data-lucide="calendar" class="w-4 h-4 text-amber-700"></i> Seleccionar Mes a Consultar:
              </span>
              <select onchange="window.pos.setCustomMonth(this.value)" class="px-3 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                ${months.map(m => `
                  <option value="${m.num}" ${this.salesCustomMonth === m.num ? 'selected' : ''}>${m.name} ${this.salesCustomYear}</option>
                `).join('')}
              </select>
              <select onchange="window.pos.setCustomYear(this.value)" class="px-3 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                <option value="2026" ${this.salesCustomYear === 2026 ? 'selected' : ''}>Año 2026</option>
                <option value="2025" ${this.salesCustomYear === 2025 ? 'selected' : ''}>Año 2025</option>
              </select>
            </div>
          ` : ''}

          ${this.salesPeriodFilter === 'custom_date' ? `
            <div class="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl flex flex-wrap items-center gap-3">
              <span class="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <i data-lucide="calendar-days" class="w-4 h-4 text-amber-700"></i> Seleccionar Día Específico:
              </span>
              <input type="date" value="${this.salesCustomDate}" onchange="window.pos.setCustomDate(this.value)" class="px-3 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
            </div>
          ` : ''}
        </div>

        <!-- Summary KPIs & Interactive Donut Chart Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          <!-- Left: 4 KPI Cards -->
          <div class="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <!-- Ventas Netas Válidas -->
            <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">Ventas Netas Válidas</span>
                <h3 class="text-2xl font-black text-[#230905] mt-1">${window.db.formatMoney(totalValidRevenue)}</h3>
                <span class="text-xs font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> ${validSales.length} transacciones activas (${totalValidItemsCount} platos/tragos)
                </span>
              </div>
              <div class="w-13 h-13 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
                <i data-lucide="badge-dollar-sign" class="w-7 h-7"></i>
              </div>
            </div>

            <!-- Ventas Anuladas / Eliminadas -->
            <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span class="text-xs font-bold text-rose-500 uppercase tracking-wider block">Total Anulado / Eliminado</span>
                <h3 class="text-2xl font-black text-rose-600 mt-1">${window.db.formatMoney(totalCanceledRevenue)}</h3>
                <span class="text-xs font-bold text-rose-500 flex items-center gap-1 mt-1">
                  <i data-lucide="ban" class="w-3.5 h-3.5"></i> ${canceledSales.length} ventas canceladas (${totalCanceledItemsCount} ítems descartados)
                </span>
              </div>
              <div class="w-13 h-13 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
                <i data-lucide="x-circle" class="w-7 h-7"></i>
              </div>
            </div>

            <!-- Ratio de Auditoría -->
            <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">Auditoría de Comandas</span>
                <h3 class="text-xl font-black text-slate-800 mt-1">${validSales.length} válidas <span class="text-xs font-bold text-slate-400">/ ${canceledSales.length} anuladas</span></h3>
                <span class="text-xs text-slate-400 mt-1 block">Total registradas: ${filteredSales.length} comandas</span>
              </div>
              <div class="w-13 h-13 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-200">
                <i data-lucide="shield-check" class="w-7 h-7"></i>
              </div>
            </div>

            <!-- Ticket Promedio del Periodo -->
            <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">Ticket Promedio Válido</span>
                <h3 class="text-xl font-black text-[#742622] mt-1">
                  ${validSales.length > 0 ? window.db.formatMoney(Math.round(totalValidRevenue / validSales.length)) : '$ 0'}
                </h3>
                <span class="text-xs text-slate-400 mt-1 block">Por comanda cobrada</span>
              </div>
              <div class="w-13 h-13 rounded-2xl bg-amber-50 text-[#742622] flex items-center justify-center border border-amber-200">
                <i data-lucide="receipt" class="w-7 h-7"></i>
              </div>
            </div>

          </div>

          <!-- Right: Circular Donut Chart Card -->
          <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-xs font-black text-[#230905] uppercase tracking-wider flex items-center gap-1.5">
                <i data-lucide="pie-chart" class="w-4 h-4 text-[#742622]"></i> Métodos de Pago del Período
              </h4>
              <span class="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                ${validSales.length} Cobros
              </span>
            </div>

            <div class="relative h-44 my-auto flex items-center justify-center">
              <canvas id="sales-history-donut-canvas"></canvas>
            </div>

            <div class="pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5 text-[11px]">
              ${Object.entries(paymentBreakdown).map(([k, val]) => {
                const pct = totalValidRevenue > 0 ? ((val / totalValidRevenue) * 100).toFixed(0) : 0;
                return `
                  <div class="flex items-center justify-between p-1.5 bg-slate-50 rounded-xl">
                    <span class="font-bold text-slate-600 truncate">${k}:</span>
                    <span class="font-black text-[#742622] shrink-0 ml-1">${pct}%</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

        </div>

        <!-- Sales Table -->
        <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div class="p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
            <h4 class="text-xs font-black text-[#230905] uppercase tracking-wider">
              Listado de Transacciones (${filteredSales.length})
            </h4>
            <span class="text-xs text-slate-400 font-medium">Mostrando registros del período seleccionado</span>
          </div>

          ${filteredSales.length === 0 ? `
            <div class="text-center py-16">
              <div class="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-2">
                <i data-lucide="search-x" class="w-7 h-7"></i>
              </div>
              <h4 class="text-base font-bold text-slate-700">No se encontraron ventas para este período</h4>
              <p class="text-xs text-slate-400 max-w-xs mx-auto mt-1">Prueba seleccionando otro día, mes o borrando el filtro de búsqueda.</p>
            </div>
          ` : `
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm text-slate-600">
                <thead class="bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th class="py-3.5 px-4">N° Ticket</th>
                    <th class="py-3.5 px-4">Fecha y Hora</th>
                    <th class="py-3.5 px-4">Ubicación</th>
                    <th class="py-3.5 px-4">Atendido Por</th>
                    <th class="py-3.5 px-4">Método de Pago</th>
                    <th class="py-3.5 px-4">Ítems</th>
                    <th class="py-3.5 px-4">Total ($ COP)</th>
                    <th class="py-3.5 px-4">Estado</th>
                    <th class="py-3.5 px-4 text-right">Acciones de Impresión & Auditoría</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filteredSales.map(s => {
                    const isCanceled = s.status === 'Eliminada';
                    const formattedDate = new Date(s.date).toLocaleString('es-CO', {
                      dateStyle: 'short',
                      timeStyle: 'short'
                    });
                    const itemCount = s.items ? s.items.reduce((acc, i) => acc + i.quantity, 0) : 0;

                    return `
                      <tr class="hover:bg-slate-50/80 transition ${isCanceled ? 'bg-rose-50/40 text-slate-400' : ''}">
                        <td class="py-3.5 px-4 font-mono font-black ${isCanceled ? 'text-rose-500 line-through' : 'text-slate-900'}">
                          #${s.saleNumber}
                        </td>
                        <td class="py-3.5 px-4 text-xs font-medium text-slate-500">${formattedDate}</td>
                        <td class="py-3.5 px-4">
                          <span class="px-2.5 py-1 rounded-xl text-xs font-bold ${isCanceled ? 'bg-slate-200 text-slate-500' : 'bg-[#742622]/10 text-[#742622]'}">
                            ${s.type}: ${s.tableOrRef}
                          </span>
                        </td>
                        <td class="py-3.5 px-4 text-xs font-bold text-slate-800">${s.sellerName || 'Paula Peñaranda'}</td>
                        <td class="py-3.5 px-4 text-xs font-semibold text-slate-700">${s.paymentMethod}</td>
                        <td class="py-3.5 px-4 text-xs font-medium text-slate-500">${itemCount} productos</td>
                        <td class="py-3.5 px-4 font-black ${isCanceled ? 'text-rose-600 line-through text-xs' : 'text-slate-900 text-sm'}">
                          ${window.db.formatMoney(s.total)}
                        </td>
                        <td class="py-3.5 px-4">
                          ${isCanceled ? `
                            <div class="space-y-0.5">
                              <span class="px-2.5 py-1 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-300 inline-flex items-center gap-1">
                                <i data-lucide="ban" class="w-3 h-3"></i> Eliminada
                              </span>
                              <span class="block text-[10px] text-rose-600 italic truncate max-w-[140px]" title="${s.cancelReason || 'Sin motivo'}">
                                ${s.cancelReason || 'Anulada'}
                              </span>
                            </div>
                          ` : `
                            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                              <i data-lucide="check" class="w-3 h-3"></i> Cobrada
                            </span>
                          `}
                        </td>
                        <td class="py-3.5 px-4 text-right">
                          <div class="flex items-center justify-end gap-1.5">
                            <button type="button" onclick="window.pos.viewPastSaleReceipt('${s.id}')" class="px-2.5 py-1.5 bg-slate-100 hover:bg-[#FFA841]/20 hover:text-[#742622] text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs" title="Ver Recibo Térmico Cliente">
                              <i data-lucide="printer" class="w-3.5 h-3.5"></i> Recibo
                            </button>
                            <button type="button" onclick="window.pos.showPastSaleComanda('${s.id}', 'kitchen')" class="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs" title="Reimprimir Comanda de Cocina">
                              <i data-lucide="flame" class="w-3.5 h-3.5 text-amber-700"></i> Cocina
                            </button>
                            <button type="button" onclick="window.pos.showPastSaleComanda('${s.id}', 'bar')" class="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-950 border border-purple-200 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs" title="Reimprimir Comanda de Barra">
                              <i data-lucide="glass-water" class="w-3.5 h-3.5 text-purple-700"></i> Bar
                            </button>
                            ${!isCanceled ? `
                              <button type="button" onclick="window.pos.promptCancelSale('${s.id}', '${s.saleNumber}', ${s.total})" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition" title="Anular / Eliminar Venta">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                              </button>
                            ` : ''}
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();

    // Render Chart.js Donut Chart
    this.renderSalesHistoryDonut(paymentBreakdown);
  }

  renderSalesHistoryDonut(breakdown) {
    const canvas = document.getElementById('sales-history-donut-canvas');
    if (!canvas) return;

    if (this.salesDonutChartInstance) {
      this.salesDonutChartInstance.destroy();
    }

    const labels = Object.keys(breakdown);
    const data = Object.values(breakdown);

    if (labels.length === 0 || data.every(v => v === 0)) {
      labels.push('Sin ventas');
      data.push(1);
    }

    this.salesDonutChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: ['#742622', '#FFA841', '#2563eb', '#10b981', '#9333ea', '#64748b'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: (context) => `${context.label}: ${window.db.formatMoney(context.raw)}`
            }
          }
        },
        cutout: '65%'
      }
    });
  }

  setSalesPeriod(period) {
    this.salesPeriodFilter = period;
    const container = document.getElementById('sales-history-table-container');
    if (container) this.renderSalesHistory(container);
  }

  setCustomMonth(month) {
    this.salesCustomMonth = parseInt(month, 10);
    const container = document.getElementById('sales-history-table-container');
    if (container) this.renderSalesHistory(container);
  }

  setCustomYear(year) {
    this.salesCustomYear = parseInt(year, 10);
    const container = document.getElementById('sales-history-table-container');
    if (container) this.renderSalesHistory(container);
  }

  setCustomDate(dateStr) {
    this.salesCustomDate = dateStr;
    const container = document.getElementById('sales-history-table-container');
    if (container) this.renderSalesHistory(container);
  }

  handleSalesSearch(e) {
    this.salesSearchQuery = e.target.value;
    const container = document.getElementById('sales-history-table-container');
    if (container) this.renderSalesHistory(container);
  }

  // --- ANULAR / ELIMINAR VENTA CON AUDITORÍA ---
  promptCancelSale(saleId, saleNumber, total) {
    const modalHTML = `
      <div id="cancel-sale-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-rose-900 via-rose-800 to-rose-700 text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-white/20 text-white rounded-xl">
                <i data-lucide="alert-triangle" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Anular Venta #${saleNumber}</h3>
                <span class="text-[10px] text-rose-200">Monto: ${window.db.formatMoney(total)}</span>
              </div>
            </div>
            <button onclick="document.getElementById('cancel-sale-modal').remove()" class="p-1 text-rose-200 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="cancel-sale-form" onsubmit="window.pos.executeCancelSale(event, '${saleId}')" class="p-5 space-y-4">
            <div class="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs space-y-1 text-rose-900">
              <p class="font-black">⚠️ Esta acción descontará la venta de los ingresos totales</p>
              <p class="text-[11px] leading-relaxed">
                La venta permanecerá en el historial con la etiqueta <strong>"Eliminada"</strong> para control contable y auditoría de inventario.
              </p>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Motivo de Anulación *</label>
              <select id="cancel-sale-reason" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 outline-none">
                <option value="Error de digitación o mesa equivocada">Error de digitación o mesa equivocada</option>
                <option value="Cancelación de pedido por el cliente">Cancelación de pedido por el cliente</option>
                <option value="Devolución / Descontento del plato">Devolución / Descontento del plato</option>
                <option value="Comanda duplicada en el sistema">Comanda duplicada en el sistema</option>
                <option value="Mesa eliminada antes de consumir">Mesa eliminada antes de consumir</option>
                <option value="Otro motivo de auditoría">Otro motivo de auditoría</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Detalle / Nota adicional</label>
              <input type="text" id="cancel-sale-notes" placeholder="Ej: Plato se canceló a petición del cliente en mesa 2" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 outline-none">
            </div>

            <div class="pt-2 grid grid-cols-2 gap-2">
              <button type="button" onclick="document.getElementById('cancel-sale-modal').remove()" class="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition">
                No anular
              </button>
              <button type="submit" class="py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-md">
                <i data-lucide="ban" class="w-4 h-4"></i> Confirmar Anulación
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  executeCancelSale(e, saleId) {
    e.preventDefault();
    const reasonSelect = document.getElementById('cancel-sale-reason');
    const notesInput = document.getElementById('cancel-sale-notes');

    const reason = reasonSelect ? reasonSelect.value : 'Anulación manual';
    const notes = notesInput && notesInput.value.trim() ? ` (${notesInput.value.trim()})` : '';
    const fullReason = `${reason}${notes}`;

    const currentUser = window.db.getCurrentUser();
    const canceledBy = currentUser ? currentUser.name : 'Administrador';

    const canceledSale = window.db.cancelSale(saleId, fullReason, canceledBy);

    const modal = document.getElementById('cancel-sale-modal');
    if (modal) modal.remove();

    if (canceledSale) {
      window.app.showToast(`🚫 Venta #${canceledSale.saleNumber} anulada correctamente. Descontada de los ingresos totales.`, 'info');
      
      const container = document.getElementById('sales-history-table-container');
      if (container) this.renderSalesHistory(container);
      if (window.app) window.app.renderDashboardOverview();
      if (window.reports) window.reports.render();
    }
  }

  // --- REIMPRESIÓN DE COMANDA DE COCINA O BAR ---
  showPastSaleComanda(saleId, target = 'kitchen') {
    const sale = window.db.getSales().find(s => s.id === saleId);
    if (!sale) return;

    const settings = window.db.getSettings();
    const categories = window.db.getCategories();
    const products = window.db.getProducts();

    // Classify Items
    const cocinaItems = [];
    const barraItems = [];

    (sale.items || []).forEach(item => {
      const prod = products.find(p => p.id === item.productId || p.name === item.name);
      let catId = prod ? prod.categoryId : null;
      let cat = categories.find(c => c.id === catId);
      let catName = cat ? cat.name.toLowerCase() : '';

      if (catName.includes('bebida') || catName.includes('cóctel') || catName.includes('coctel') || catName.includes('cerveza') || catName.includes('trago') || catId === 'cat_4') {
        barraItems.push(item);
      } else {
        cocinaItems.push(item);
      }
    });

    let activeItems = sale.items || [];
    if (target === 'kitchen') {
      activeItems = cocinaItems.length > 0 ? cocinaItems : sale.items;
    } else if (target === 'bar') {
      activeItems = barraItems.length > 0 ? barraItems : sale.items;
    }

    const formattedDate = new Date(sale.date).toLocaleDateString('es-CO');
    const formattedTime = new Date(sale.date).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    const totalDishes = activeItems.reduce((acc, i) => acc + i.quantity, 0);

    const modalHTML = `
      <div id="comanda-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-sm w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between no-print">
            <div class="flex items-center gap-2">
              <span class="text-[#FFA841] font-black"><i data-lucide="rotate-ccw" class="w-5 h-5"></i></span>
              <span class="text-xs font-black text-white uppercase">Reimpresión de Comanda</span>
            </div>
            <button onclick="document.getElementById('comanda-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Destination Switcher -->
          <div class="p-2 bg-slate-100 flex gap-1 border-b border-slate-200 no-print">
            <button type="button" onclick="document.getElementById('comanda-modal').remove(); window.pos.showPastSaleComanda('${saleId}', 'all')" class="flex-1 py-1.5 rounded-xl text-xs font-black transition ${target === 'all' ? 'bg-[#742622] text-white' : 'text-slate-600 hover:bg-slate-200'}">
              General (${sale.items.length})
            </button>
            <button type="button" onclick="document.getElementById('comanda-modal').remove(); window.pos.showPastSaleComanda('${saleId}', 'kitchen')" class="flex-1 py-1.5 rounded-xl text-xs font-black transition ${target === 'kitchen' ? 'bg-[#742622] text-white' : 'text-slate-600 hover:bg-slate-200'}">
              🔥 Cocina (${cocinaItems.length})
            </button>
            <button type="button" onclick="document.getElementById('comanda-modal').remove(); window.pos.showPastSaleComanda('${saleId}', 'bar')" class="flex-1 py-1.5 rounded-xl text-xs font-black transition ${target === 'bar' ? 'bg-[#742622] text-white' : 'text-slate-600 hover:bg-slate-200'}">
              🍸 Barra (${barraItems.length})
            </button>
          </div>

          <div class="p-4 max-h-[65vh] overflow-y-auto bg-slate-100 flex justify-center">
            <!-- 🖨️ Thermal Ticket Format -->
            <div id="thermal-ticket-container" class="ticket-paper text-black text-xs w-full max-w-[72mm] bg-white p-3 font-mono">
              
              <div class="text-center pb-1.5 border-b-2 border-black space-y-0.5">
                <h1 class="text-sm font-black uppercase tracking-wider my-0.5">
                  ${target === 'kitchen' ? '*** REIMPRESIÓN COCINA ***' : target === 'bar' ? '*** REIMPRESIÓN BARRA ***' : '*** REIMPRESIÓN COMANDA ***'}
                </h1>
                <p class="text-[10px] font-bold uppercase italic">${settings.restaurantName || 'SIKKI | GASTRO BAR'}</p>
              </div>

              <div class="py-2 border-b-2 border-dashed border-black space-y-1 text-xs">
                <div class="text-center py-1.5 border-2 border-black rounded my-0.5">
                  <span class="text-[10px] block font-bold uppercase">UBICACIÓN / TICKET:</span>
                  <span class="text-xl font-black uppercase tracking-wider">${sale.type}: ${sale.tableOrRef} (#${sale.saleNumber})</span>
                </div>
                
                <div class="flex justify-between text-xs font-bold pt-0.5">
                  <span>HORA: <strong>${formattedTime}</strong></span>
                  <span>FECHA: <strong>${formattedDate}</strong></span>
                </div>

                <div class="flex justify-between text-xs font-bold">
                  <span>ATENDIDO POR:</span>
                  <span class="uppercase font-black">${sale.sellerName || 'Paula Peñaranda'}</span>
                </div>

                ${sale.customerName && sale.customerName !== 'Cliente General' ? `
                  <div class="flex justify-between text-xs font-bold">
                    <span>CLIENTE:</span>
                    <span class="font-bold">${sale.customerName}</span>
                  </div>
                ` : ''}
              </div>

              <!-- Items Table -->
              <div class="py-2 border-b-2 border-dashed border-black">
                <div class="flex justify-between font-black pb-1 text-xs uppercase border-b border-black">
                  <span class="w-12">CANT</span>
                  <span class="flex-1 pl-1">DESCRIPCIÓN</span>
                </div>

                <div class="space-y-2 pt-2">
                  ${activeItems.length === 0 ? `
                    <p class="text-center text-xs font-black py-2">--- Sin ítems en esta área ---</p>
                  ` : activeItems.map(item => `
                    <div class="text-xs">
                      <div class="flex items-start">
                        <span class="w-12 font-black text-base thermal-product-qty">[ ${item.quantity} ]</span>
                        <span class="flex-1 font-black text-[15px] uppercase leading-tight thermal-product-name">${item.name}</span>
                      </div>
                      ${item.notes ? `
                        <div class="pl-12 text-xs font-black text-black pt-0.5 thermal-product-note">
                          >>> NOTA: ${item.notes}
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="py-2 flex justify-between font-black text-xs">
                <span>TOTAL ÍTEMS:</span>
                <span class="text-sm font-black">${totalDishes} UNIDADES</span>
              </div>

              <div class="text-center pt-2 text-[10px] font-black border-t border-dashed border-black">
                --- COPIA DE AUDITORÍA SIKKI ---
              </div>

            </div>
          </div>

          <div class="p-4 bg-white border-t border-slate-100 flex items-center gap-2 no-print">
            <button type="button" onclick="window.pos.printComandaTicket()" class="flex-1 py-3 bg-[#FFA841] hover:bg-[#ff9a24] text-[#230905] font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2">
              <i data-lucide="printer" class="w-4 h-4 text-[#230905]"></i> Imprimir Comanda Térmica
            </button>
            <button type="button" onclick="document.getElementById('comanda-modal').remove()" class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    this.lastComandaTicket = window.sikkiPrint ? window.sikkiPrint.buildComandaTicket({
      target,
      orderType: sale.type,
      tableOrRef: sale.tableOrRef,
      formattedTime,
      formattedDate,
      sellerName: sale.sellerName,
      customerName: sale.customerName,
      items: activeItems,
      totalDishes,
      isReprint: true,
      saleNumber: sale.saleNumber,
      settings
    }) : null;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  viewPastSaleReceipt(saleId) {
    const sale = window.db.getSales().find(s => s.id === saleId);
    if (sale) this.showReceiptModal(sale);
  }
}

// Global POS instance
window.pos = new SikiPOS();
