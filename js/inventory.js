/**
 * Siki Restaurant Management System - Inventory & Products Module
 */

class SikiInventory {
  constructor() {
    this.currentTab = 'products'; // 'products' | 'ingredients' | 'movements'
    this.searchQuery = '';
    this.selectedCategory = 'all';
    this.selectedStockFilter = 'all'; // 'all', 'low', 'out'
  }

  init() {
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    // Tab buttons
    document.querySelectorAll('.inv-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.tab;
        this.setTab(tab);
      });
    });

    // Search & Filter
    const searchInput = document.getElementById('inv-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderCurrentTab();
      });
    }

    const catFilter = document.getElementById('inv-category-filter');
    if (catFilter) {
      catFilter.addEventListener('change', (e) => {
        this.selectedCategory = e.target.value;
        this.renderCurrentTab();
      });
    }

    const stockFilter = document.getElementById('inv-stock-filter');
    if (stockFilter) {
      stockFilter.addEventListener('change', (e) => {
        this.selectedStockFilter = e.target.value;
        this.renderCurrentTab();
      });
    }
  }

  setTab(tab) {
    this.currentTab = tab;

    document.querySelectorAll('.inv-tab-btn').forEach(b => {
      if (b.dataset.tab === tab) {
        // Active: Sikki Crimson brand tab
        b.style.color = '#742622';
        b.style.background = 'rgba(116, 38, 34, 0.10)';
        b.style.borderBottom = '2px solid #742622';
        b.style.fontWeight = '700';
        b.classList.remove('text-slate-500');
      } else {
        // Inactive: neutral
        b.style.color = '';
        b.style.background = '';
        b.style.borderBottom = '';
        b.style.fontWeight = '';
        b.classList.add('text-slate-500');
      }
    });

    const filterContainer = document.getElementById('inv-filters-container');
    const catFilter = document.getElementById('inv-category-filter');
    const searchInput = document.getElementById('inv-search');

    if (filterContainer) {
      filterContainer.style.display = tab === 'movements' ? 'none' : 'flex';
    }
    if (catFilter) {
      catFilter.style.display = tab === 'movements' ? 'none' : 'inline-block';
    }
    if (searchInput) {
      searchInput.placeholder = tab === 'ingredients' ? 'Buscar insumo o bebida...' : 'Buscar por nombre...';
    }

    this.selectedCategory = 'all';
    this.populateCategoryFilter();
    this.renderCurrentTab();
  }

  render() {
    this.populateCategoryFilter();
    this.renderStockAlertsBanner();
    this.renderCurrentTab();
  }

  populateCategoryFilter() {
    const filter = document.getElementById('inv-category-filter');
    if (!filter) return;

    if (this.currentTab === 'ingredients') {
      const ingCats = window.db.getIngredientCategories ? window.db.getIngredientCategories() : [
        'Bebidas Listas', 'Materia Cocina', 'Materia Bar', 'Desechables', 'Operación'
      ];
      filter.innerHTML = `<option value="all">Todas las Categorías (Insumos)</option>` +
        ingCats.map(c => `<option value="${c}" ${this.selectedCategory === c ? 'selected' : ''}>${c}</option>`).join('');
    } else {
      const categories = window.db.getCategories();
      filter.innerHTML = `<option value="all">Todas las Categorías (Platos/Bar)</option>` +
        categories.map(c => `<option value="${c.id}" ${this.selectedCategory === c.id ? 'selected' : ''}>${c.name}</option>`).join('');
    }
  }

  renderStockAlertsBanner() {
    const banner = document.getElementById('inv-stock-alerts-banner');
    if (!banner) return;

    const ingredients = window.db.getIngredients();
    const products = window.db.getProducts();

    const lowIngredients = ingredients.filter(i => i.stock <= i.minStock);
    const lowProducts = products.filter(p => p.trackStockDirectly && (p.stock || 0) <= (p.minStock || 0));
    const totalAlerts = lowIngredients.length + lowProducts.length;

    if (totalAlerts === 0) {
      banner.classList.add('hidden');
      return;
    }

    banner.classList.remove('hidden');
    banner.innerHTML = `
      <div class="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <div class="flex items-center gap-3">
          <div class="p-2 bg-amber-500 text-white rounded-lg">
            <i data-lucide="alert-triangle" class="w-5 h-5"></i>
          </div>
          <div>
            <h4 class="font-bold text-amber-900">Alerta de Inventario: ${totalAlerts} ítem(s) con stock bajo o agotado</h4>
            <p class="text-sm text-amber-700">
              ${lowIngredients.map(i => `<strong>${i.name}</strong> (${i.stock} ${i.unit})`).concat(lowProducts.map(p => `<strong>${p.name}</strong> (${p.stock} uds)`)).slice(0, 3).join(', ')}
              ${totalAlerts > 3 ? ` y ${totalAlerts - 3} más...` : ''}
            </p>
          </div>
        </div>
        <button onclick="window.inventory.setStockFilter('low')" class="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition">
          Ver Críticos
        </button>
      </div>
    `;
    lucide.createIcons();
  }

  setStockFilter(filterValue) {
    this.selectedStockFilter = filterValue;
    const filterEl = document.getElementById('inv-stock-filter');
    if (filterEl) filterEl.value = filterValue;
    this.renderCurrentTab();
  }

  renderCurrentTab() {
    const content = document.getElementById('inv-tab-content');
    if (!content) return;

    if (this.currentTab === 'products') {
      this.renderProductsView(content);
    } else if (this.currentTab === 'ingredients') {
      this.renderIngredientsView(content);
    } else if (this.currentTab === 'movements') {
      this.renderMovementsView(content);
    }
    lucide.createIcons();
  }

  // --- PRODUCTS VIEW ---
  renderProductsView(container) {
    const settings = window.db.getSettings();
    const categories = window.db.getCategories();
    let products = window.db.getProducts();

    // Filters
    if (this.searchQuery) {
      products = products.filter(p => p.name.toLowerCase().includes(this.searchQuery) || (p.description && p.description.toLowerCase().includes(this.searchQuery)));
    }
    if (this.selectedCategory !== 'all') {
      products = products.filter(p => p.categoryId === this.selectedCategory);
    }
    if (this.selectedStockFilter === 'low') {
      products = products.filter(p => p.trackStockDirectly && p.stock <= p.minStock);
    } else if (this.selectedStockFilter === 'out') {
      products = products.filter(p => p.trackStockDirectly && p.stock <= 0);
    }

    if (products.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <i data-lucide="utensils" class="w-8 h-8"></i>
          </div>
          <h3 class="text-lg font-bold text-slate-700">No se encontraron productos</h3>
          <p class="text-sm text-slate-500 max-w-sm mx-auto mt-1">Crea tu primer plato o bebida haciendo clic en el botón "Nuevo Producto".</p>
          <button onclick="window.inventory.openProductModal()" class="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl text-sm transition inline-flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4"></i> Crear Producto
          </button>
        </div>
      `;
      return;
    }

    let html = `
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
    `;

    products.forEach(p => {
      const category = categories.find(c => c.id === p.categoryId) || { name: 'Sin categoría' };
      const profit = p.price - (p.cost || 0);
      const margin = p.price > 0 ? ((profit / p.price) * 100).toFixed(1) : 0;
      
      let stockBadge = '';
      if (p.trackStockDirectly) {
        if (p.stock <= 0) {
          stockBadge = `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700">Agotado (0)</span>`;
        } else if (p.stock <= p.minStock) {
          stockBadge = `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">Bajo Stock (${p.stock})</span>`;
        } else {
          stockBadge = `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">Stock: ${p.stock} uds</span>`;
        }
      } else {
        const recipeCount = p.ingredients ? p.ingredients.length : 0;
        stockBadge = `<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">Receta (${recipeCount} insumos)</span>`;
      }

      html += `
        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
          <div>
            <div class="relative h-40 bg-slate-100 overflow-hidden">
              <img src="${p.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
              <div class="absolute top-3 left-3">
                <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-900/80 backdrop-blur-md text-white">
                  ${category.name}
                </span>
              </div>
              <div class="absolute top-3 right-3">
                ${stockBadge}
              </div>
            </div>
            
            <div class="p-4">
              <h3 class="font-bold text-slate-800 text-base mb-1">${p.name}</h3>
              <p class="text-xs text-slate-500 line-clamp-2 mb-3 min-h-[32px]">${p.description || 'Sin descripción'}</p>
              
              <div class="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 rounded-xl text-center">
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Venta</span>
                  <span class="text-sm font-extrabold text-[#742622]">${window.db.formatMoney(p.price)}</span>
                </div>
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Costo</span>
                  <span class="text-sm font-semibold text-slate-600">${window.db.formatMoney(p.cost || 0)}</span>
                </div>
                <div>
                  <span class="text-[10px] uppercase font-bold text-slate-400 block">Margen</span>
                  <span class="text-sm font-bold text-emerald-600">+${margin}%</span>
                </div>
              </div>
            </div>
          </div>

          <div class="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
            <button onclick="window.inventory.openStockAdjustModal('${p.id}', 'Producto', '${p.name}', ${p.stock || 0})" class="px-2.5 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-amber-50 hover:text-amber-900 border border-slate-200 rounded-lg flex items-center gap-1 transition shadow-2xs" title="Ajuste Manual de Inventario (Entrada, Merma, Conteo Físico)">
              <i data-lucide="arrow-left-right" class="w-3.5 h-3.5 text-amber-600"></i> Ajustar Stock
            </button>
            <div class="flex items-center gap-1">
              <button onclick="window.inventory.openProductModal('${p.id}')" class="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition" title="Editar Producto">
                <i data-lucide="edit-3" class="w-4 h-4"></i>
              </button>
              <button onclick="window.inventory.confirmDeleteProduct('${p.id}', '${p.name}')" class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar Producto">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;
  }

  // --- INGREDIENTS VIEW ---
  renderIngredientsView(container) {
    const settings = window.db.getSettings();
    let ingredients = window.db.getIngredients();

    if (this.selectedCategory && this.selectedCategory !== 'all') {
      ingredients = ingredients.filter(i => (i.category || 'Materia Cocina') === this.selectedCategory);
    }
    if (this.searchQuery) {
      ingredients = ingredients.filter(i => i.name.toLowerCase().includes(this.searchQuery) || (i.category && i.category.toLowerCase().includes(this.searchQuery)));
    }
    if (this.selectedStockFilter === 'low') {
      ingredients = ingredients.filter(i => i.stock <= i.minStock);
    } else if (this.selectedStockFilter === 'out') {
      ingredients = ingredients.filter(i => i.stock <= 0);
    }

    if (ingredients.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <i data-lucide="package" class="w-8 h-8"></i>
          </div>
          <h3 class="text-lg font-bold text-slate-700">No se encontraron insumos o bebidas</h3>
          <p class="text-sm text-slate-500 max-w-sm mx-auto mt-1">Registra insumos, materias primas o bebidas listas para el consumo en Sikki.</p>
          <button onclick="window.inventory.openIngredientModal()" class="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition inline-flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4"></i> Nuevo Insumo / Bebida
          </button>
        </div>
      `;
      return;
    }

    let html = `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600">
            <thead class="bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th class="py-3 px-4">Insumo / Bebida</th>
                <th class="py-3 px-4">Categoría</th>
                <th class="py-3 px-4">Unidad</th>
                <th class="py-3 px-4">Stock Actual</th>
                <th class="py-3 px-4">Stock Mínimo</th>
                <th class="py-3 px-4">Costo Unitario</th>
                <th class="py-3 px-4">Valor Total</th>
                <th class="py-3 px-4">Estado</th>
                <th class="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    ingredients.forEach(i => {
      const isOut = i.stock <= 0;
      const isLow = i.stock <= i.minStock && !isOut;
      const totalValue = (i.stock * i.cost).toFixed(2);
      const cat = i.category || 'Materia Cocina';

      let catBadgeClass = 'bg-slate-100 text-slate-800 border-slate-200';
      if (cat === 'Bebidas Listas') catBadgeClass = 'bg-blue-50 text-blue-900 border-blue-200';
      else if (cat === 'Materia Cocina') catBadgeClass = 'bg-amber-50 text-amber-950 border-amber-200';
      else if (cat === 'Materia Bar') catBadgeClass = 'bg-purple-50 text-purple-950 border-purple-200';
      else if (cat === 'Desechables') catBadgeClass = 'bg-emerald-50 text-emerald-950 border-emerald-200';
      else if (cat === 'Operación') catBadgeClass = 'bg-slate-100 text-slate-700 border-slate-300';

      let statusBadge = '';
      if (isOut) {
        statusBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 flex items-center gap-1 w-fit"><i data-lucide="alert-circle" class="w-3 h-3"></i> Agotado</span>`;
      } else if (isLow) {
        statusBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 flex items-center gap-1 w-fit"><i data-lucide="alert-triangle" class="w-3 h-3"></i> Reordenar</span>`;
      } else {
        statusBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 flex items-center gap-1 w-fit"><i data-lucide="check-circle-2" class="w-3 h-3"></i> Óptimo</span>`;
      }

      html += `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4 font-bold text-slate-900">${i.name}</td>
          <td class="py-3.5 px-4">
            <span class="px-2.5 py-1 rounded-xl text-xs font-black border ${catBadgeClass}">
              ${cat}
            </span>
          </td>
          <td class="py-3.5 px-4 font-medium text-slate-500">${i.unit}</td>
          <td class="py-3.5 px-4">
            <span class="font-extrabold ${isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-slate-800'} text-base">
              ${i.stock}
            </span>
            <span class="text-xs text-slate-400">${i.unit}</span>
          </td>
          <td class="py-3.5 px-4 text-slate-500 font-medium">${i.minStock} ${i.unit}</td>
          <td class="py-3.5 px-4 font-semibold text-slate-700">${window.db.formatMoney(i.cost)} / ${i.unit}</td>
          <td class="py-3.5 px-4 font-bold text-slate-900">${window.db.formatMoney(totalValue)}</td>
          <td class="py-3.5 px-4">${statusBadge}</td>
          <td class="py-3.5 px-4 text-right">
            <div class="flex items-center justify-end gap-1.5">
              <button onclick="window.inventory.openStockAdjustModal('${i.id}', 'Ingrediente', '${i.name}', ${i.stock})" class="px-2 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-amber-100 hover:text-amber-800 rounded-md transition" title="Ajuste de Stock">
                <i data-lucide="plus-minus" class="w-3.5 h-3.5 inline mr-0.5"></i> Ajuste
              </button>
              <button onclick="window.inventory.openIngredientModal('${i.id}')" class="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition" title="Editar">
                <i data-lucide="edit-3" class="w-4 h-4"></i>
              </button>
              <button onclick="window.inventory.confirmDeleteIngredient('${i.id}', '${i.name}')" class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });

    html += `
            </tbody>
          </table>
        </div>
      </div>
    `;
    container.innerHTML = html;
  }

  // --- MOVEMENTS VIEW (KARDEX CATEGORIZADO) ---
  renderMovementsView(container) {
    const movements = window.db.getMovements();

    if (!this.movementTypeFilter) this.movementTypeFilter = 'all';

    let filtered = movements;
    if (this.movementTypeFilter !== 'all') {
      filtered = filtered.filter(m => m.type === this.movementTypeFilter);
    }
    if (this.searchQuery) {
      filtered = filtered.filter(m => 
        (m.itemName && m.itemName.toLowerCase().includes(this.searchQuery)) ||
        (m.reason && m.reason.toLowerCase().includes(this.searchQuery)) ||
        (m.itemType && m.itemType.toLowerCase().includes(this.searchQuery))
      );
    }

    const totalEntradas = movements.filter(m => m.type === 'Entrada').reduce((a, m) => a + Math.abs(m.quantity || 0), 0);
    const totalVentas = movements.filter(m => m.type === 'Venta').reduce((a, m) => a + Math.abs(m.quantity || 0), 0);
    const totalMermas = movements.filter(m => m.type === 'Merma').reduce((a, m) => a + Math.abs(m.quantity || 0), 0);
    const totalAjustes = movements.filter(m => m.type === 'Ajuste').length;

    let html = `
      <div class="space-y-4">
        <!-- Kardex Quick KPI Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Entradas</span>
              <h4 class="text-lg font-black text-emerald-600 mt-0.5">+${totalEntradas.toFixed(1)}</h4>
              <span class="text-[10px] text-slate-400 font-semibold">Ingresos / Compras</span>
            </div>
            <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <i data-lucide="arrow-down-left" class="w-5 h-5"></i>
            </div>
          </div>

          <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Salidas / Ventas</span>
              <h4 class="text-lg font-black text-blue-600 mt-0.5">-${totalVentas.toFixed(1)}</h4>
              <span class="text-[10px] text-slate-400 font-semibold">Descontado por POS</span>
            </div>
            <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <i data-lucide="arrow-up-right" class="w-5 h-5"></i>
            </div>
          </div>

          <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Mermas / Bajas</span>
              <h4 class="text-lg font-black text-rose-600 mt-0.5">-${totalMermas.toFixed(1)}</h4>
              <span class="text-[10px] text-slate-400 font-semibold">Desperdicios / Roturas</span>
            </div>
            <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <i data-lucide="trash" class="w-5 h-5"></i>
            </div>
          </div>

          <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
            <div>
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ajustes Conteo</span>
              <h4 class="text-lg font-black text-amber-800 mt-0.5">${totalAjustes}</h4>
              <span class="text-[10px] text-slate-400 font-semibold">Auditorías de Stock</span>
            </div>
            <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <i data-lucide="scale" class="w-5 h-5"></i>
            </div>
          </div>
        </div>

        <!-- Filter Pills Bar -->
        <div class="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="window.inventory.setMovementFilter('all')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${this.movementTypeFilter === 'all' ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
              Todos (${movements.length})
            </button>
            <button type="button" onclick="window.inventory.setMovementFilter('Entrada')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${this.movementTypeFilter === 'Entrada' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'}">
              📥 Entradas (+)
            </button>
            <button type="button" onclick="window.inventory.setMovementFilter('Venta')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${this.movementTypeFilter === 'Venta' ? 'bg-blue-600 text-white shadow-xs' : 'bg-blue-50 hover:bg-blue-100 text-blue-800'}">
              📤 Salidas / Ventas (-)
            </button>
            <button type="button" onclick="window.inventory.setMovementFilter('Merma')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${this.movementTypeFilter === 'Merma' ? 'bg-rose-600 text-white shadow-xs' : 'bg-rose-50 hover:bg-rose-100 text-rose-800'}">
              🗑️ Mermas (-)
            </button>
            <button type="button" onclick="window.inventory.setMovementFilter('Ajuste')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${this.movementTypeFilter === 'Ajuste' ? 'bg-amber-600 text-white shadow-xs' : 'bg-amber-50 hover:bg-amber-100 text-amber-800'}">
              ⚖️ Ajustes
            </button>
          </div>
        </div>
    `;

    if (filtered.length === 0) {
      html += `
        <div class="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <div class="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-2">
            <i data-lucide="history" class="w-7 h-7"></i>
          </div>
          <h4 class="text-base font-bold text-slate-700">Sin movimientos en esta categoría</h4>
          <p class="text-xs text-slate-400 max-w-xs mx-auto mt-1">No hay registros de tipo "${this.movementTypeFilter}" en el historial.</p>
        </div>
      </div>`;
      container.innerHTML = html;
      lucide.createIcons();
      return;
    }

    html += `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600">
            <thead class="bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th class="py-3 px-4">Fecha y Hora</th>
                <th class="py-3 px-4">Tipo Movimiento</th>
                <th class="py-3 px-4">Ítem / Recurso</th>
                <th class="py-3 px-4">Clasificación</th>
                <th class="py-3 px-4">Variación</th>
                <th class="py-3 px-4">Stock Final</th>
                <th class="py-3 px-4">Motivo / Origen</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    filtered.forEach(m => {
      const isPositive = m.quantity > 0;
      const formattedDate = new Date(m.date).toLocaleString('es-CO', {
        dateStyle: 'short',
        timeStyle: 'short'
      });

      let typeBadge = '';
      switch (m.type) {
        case 'Venta':
          typeBadge = '<span class="px-2.5 py-1 rounded-xl text-xs font-black bg-blue-50 text-blue-900 border border-blue-200 flex items-center gap-1 w-fit"><i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i> Salida / Venta</span>';
          break;
        case 'Entrada':
          typeBadge = '<span class="px-2.5 py-1 rounded-xl text-xs font-black bg-emerald-50 text-emerald-900 border border-emerald-200 flex items-center gap-1 w-fit"><i data-lucide="arrow-down-left" class="w-3.5 h-3.5"></i> Entrada / Compra</span>';
          break;
        case 'Merma':
          typeBadge = '<span class="px-2.5 py-1 rounded-xl text-xs font-black bg-rose-50 text-rose-900 border border-rose-200 flex items-center gap-1 w-fit"><i data-lucide="trash" class="w-3.5 h-3.5"></i> Merma / Pérdida</span>';
          break;
        default:
          typeBadge = '<span class="px-2.5 py-1 rounded-xl text-xs font-black bg-amber-50 text-amber-950 border border-amber-200 flex items-center gap-1 w-fit"><i data-lucide="scale" class="w-3.5 h-3.5"></i> Conteo / Ajuste</span>';
      }

      html += `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3 px-4 font-mono text-xs text-slate-500">${formattedDate}</td>
          <td class="py-3 px-4">${typeBadge}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${m.itemName}</td>
          <td class="py-3 px-4 text-xs font-medium text-slate-500">
            <span class="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]">
              ${m.itemType || 'Insumo'}
            </span>
          </td>
          <td class="py-3 px-4 font-black ${isPositive ? 'text-emerald-600' : 'text-rose-600'} text-sm">
            ${isPositive ? '+' : ''}${m.quantity}
          </td>
          <td class="py-3 px-4 font-extrabold text-slate-900">${m.remainingStock !== undefined ? m.remainingStock : '-'}</td>
          <td class="py-3 px-4 text-xs text-slate-600">${m.reason || '-'}</td>
        </tr>
      `;
    });

    html += `
            </tbody>
          </table>
        </div>
      </div>
    </div>
    `;
    container.innerHTML = html;
    lucide.createIcons();
  }

  setMovementFilter(type) {
    this.movementTypeFilter = type;
    this.renderCurrentTab();
  }

  // --- MODALS & DIALOGS ---

  // Product Modal (Add / Edit)
  openProductModal(productId = null) {
    const isEdit = !!productId;
    const product = isEdit ? window.db.getProducts().find(p => p.id === productId) : {
      name: '',
      categoryId: window.db.getCategories()[0]?.id || '',
      price: '',
      cost: '',
      trackStockDirectly: false,
      stock: 0,
      minStock: 0,
      description: '',
      image: '',
      ingredients: [],
      active: true
    };

    const categories = window.db.getCategories();
    const allIngredients = window.db.getIngredients();

    const modalHTML = `
      <div id="product-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto modal-content shadow-2xl border border-slate-200">
          <div class="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
            <h3 class="text-lg font-bold text-slate-900">${isEdit ? 'Editar Producto / Plato' : 'Nuevo Producto / Plato'}</h3>
            <button onclick="document.getElementById('product-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="product-form" class="p-6 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre del Producto *</label>
                <input type="text" id="prod-name" value="${product.name}" required placeholder="Ej: Lomo Saltado Especial" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm font-medium">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Categoría *</label>
                <select id="prod-category" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm font-medium">
                  ${categories.map(c => `<option value="${c.id}" ${c.id === product.categoryId ? 'selected' : ''}>${c.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Precio de Venta (${window.db.getSettings().currency}) *</label>
                <input type="number" step="0.01" id="prod-price" value="${product.price}" required placeholder="0.00" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm font-bold text-slate-900">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Costo Estimado (${window.db.getSettings().currency})</label>
                <input type="number" step="0.01" id="prod-cost" value="${product.cost || 0}" placeholder="0.00" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm font-medium text-slate-700">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Imagen del Producto / Plato</label>
              <div class="space-y-2">
                <div class="flex items-center gap-3">
                  <div id="prod-img-preview" class="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                    ${product.image ? `<img src="${product.image}" class="w-full h-full object-cover">` : '<i data-lucide="image" class="w-6 h-6 text-slate-400"></i>'}
                  </div>
                  <div class="flex-1 space-y-1">
                    <label class="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 hover:border-[#742622] rounded-xl text-xs font-bold text-slate-700 cursor-pointer inline-flex items-center gap-2 transition shadow-xs">
                      <i data-lucide="upload" class="w-4 h-4 text-[#742622]"></i> Subir desde dispositivo
                      <input type="file" id="prod-file-input" accept="image/*" class="hidden">
                    </label>
                    <p class="text-[11px] text-slate-400">Formatos JPG, PNG, WEBP (o pega enlace web abajo)</p>
                  </div>
                </div>
                <input type="text" id="prod-image" value="${product.image || ''}" placeholder="O pega un enlace de imagen (https://...)" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-xs">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción / Ingredientes destacados</label>
              <textarea id="prod-desc" rows="2" placeholder="Detalle para el menú..." class="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm">${product.description || ''}</textarea>
            </div>

            <!-- Stock Control Type -->
            <div class="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <label class="flex items-center gap-2 font-bold text-slate-800 text-sm cursor-pointer mb-3">
                <input type="checkbox" id="prod-track-direct" ${product.trackStockDirectly ? 'checked' : ''} class="w-4 h-4 text-amber-600 rounded">
                <span>Controlar Stock Directamente (Ej: Bebidas embotelladas, postres terminados)</span>
              </label>

              <div id="prod-stock-fields" class="grid grid-cols-2 gap-4 ${product.trackStockDirectly ? '' : 'hidden'}">
                <div>
                  <label class="block text-xs font-semibold text-slate-600 mb-1">Stock Actual (unidades)</label>
                  <input type="number" id="prod-stock" value="${product.stock || 0}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-600 mb-1">Stock Mínimo (Alerta)</label>
                  <input type="number" id="prod-min-stock" value="${product.minStock || 0}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                </div>
              </div>
            </div>

            <!-- Recipe Builder (if not direct stock) -->
            <div id="recipe-builder-section" class="${product.trackStockDirectly ? 'hidden' : ''}">
              <div class="flex items-center justify-between mb-2">
                <label class="block text-xs font-bold text-slate-700 uppercase">Receta: Insumos que descuenta al vender</label>
                <button type="button" onclick="window.inventory.addRecipeRow()" class="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1">
                  <i data-lucide="plus" class="w-3 h-3"></i> Agregar Insumo
                </button>
              </div>

              <div id="recipe-rows-container" class="space-y-2">
                <!-- Dynamically populated rows -->
              </div>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('product-modal').remove()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 text-sm font-bold text-white bg-[#742622] hover:bg-[#5a1b18] rounded-xl transition shadow-md">
                ${isEdit ? 'Guardar Cambios' : 'Crear Producto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    // Wire Image File Upload + Preview
    const fileInput = document.getElementById('prod-file-input');
    const urlInput = document.getElementById('prod-image');
    const preview = document.getElementById('prod-img-preview');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          if (file.size > 8 * 1024 * 1024) {
            window.app.showToast('La imagen supera los 8MB, elige una más liviana.', 'warning');
            return;
          }
          const reader = new FileReader();
          reader.onload = (re) => {
            if (urlInput) urlInput.value = re.target.result;
            if (preview) preview.innerHTML = `<img src="${re.target.result}" class="w-full h-full object-cover">`;
          };
          reader.readAsDataURL(file);
        }
      });
    }
    if (urlInput) {
      urlInput.addEventListener('input', (e) => {
        if (e.target.value && preview) {
          preview.innerHTML = `<img src="${e.target.value}" class="w-full h-full object-cover">`;
        } else if (preview) {
          preview.innerHTML = '<i data-lucide="image" class="w-6 h-6 text-slate-400"></i>';
          lucide.createIcons();
        }
      });
    }

    // Toggle Direct Stock vs Recipe
    const trackDirect = document.getElementById('prod-track-direct');
    const stockFields = document.getElementById('prod-stock-fields');
    const recipeSection = document.getElementById('recipe-builder-section');

    trackDirect.addEventListener('change', (e) => {
      if (e.target.checked) {
        stockFields.classList.remove('hidden');
        recipeSection.classList.add('hidden');
      } else {
        stockFields.classList.add('hidden');
        recipeSection.classList.remove('hidden');
      }
    });

    // Populate existing recipe rows
    if (product.ingredients && product.ingredients.length > 0) {
      product.ingredients.forEach(item => {
        this.addRecipeRow(item.ingredientId, item.quantity);
      });
    }

    // Handle Submit
    document.getElementById('product-form').addEventListener('submit', (e) => {
      e.preventDefault();
      
      const recipeRows = document.querySelectorAll('.recipe-row');
      const ingredients = [];
      recipeRows.forEach(row => {
        const ingId = row.querySelector('.recipe-ing-select').value;
        const qty = parseFloat(row.querySelector('.recipe-ing-qty').value) || 0;
        if (ingId && qty > 0) {
          ingredients.push({ ingredientId: ingId, quantity: qty });
        }
      });

      const updatedData = {
        name: document.getElementById('prod-name').value.trim(),
        categoryId: document.getElementById('prod-category').value,
        price: parseFloat(document.getElementById('prod-price').value) || 0,
        cost: parseFloat(document.getElementById('prod-cost').value) || 0,
        image: document.getElementById('prod-image').value.trim(),
        description: document.getElementById('prod-desc').value.trim(),
        trackStockDirectly: trackDirect.checked,
        stock: trackDirect.checked ? parseFloat(document.getElementById('prod-stock').value) || 0 : 0,
        minStock: trackDirect.checked ? parseFloat(document.getElementById('prod-min-stock').value) || 0 : 0,
        ingredients: trackDirect.checked ? [] : ingredients,
        active: true
      };

      if (isEdit) {
        updatedData.id = productId;
        window.db.updateProduct(updatedData);
        window.app.showToast('Producto actualizado correctamente', 'success');
      } else {
        window.db.addProduct(updatedData);
        window.app.showToast('Producto creado con éxito', 'success');
      }

      document.getElementById('product-modal').remove();
      this.render();
      if (window.pos) window.pos.render();
    });
  }

  addRecipeRow(selectedId = '', quantity = '') {
    const container = document.getElementById('recipe-rows-container');
    if (!container) return;

    const allIngredients = window.db.getIngredients();
    const rowId = 'recipe_row_' + Date.now() + Math.random().toString(36).substring(2, 5);

    const rowHTML = `
      <div id="${rowId}" class="recipe-row flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg">
        <select class="recipe-ing-select flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-medium">
          <option value="">Seleccionar insumo...</option>
          ${allIngredients.map(i => `<option value="${i.id}" ${i.id === selectedId ? 'selected' : ''}>${i.name} (${i.unit})</option>`).join('')}
        </select>
        <div class="flex items-center gap-1">
          <input type="number" step="0.001" placeholder="Cant." value="${quantity}" class="recipe-ing-qty w-20 px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-center font-bold">
        </div>
        <button type="button" onclick="document.getElementById('${rowId}').remove()" class="p-1.5 text-slate-400 hover:text-rose-600 rounded">
          <i data-lucide="trash" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `;

    container.insertAdjacentHTML('beforeend', rowHTML);
    lucide.createIcons();
  }

  confirmDeleteProduct(productId, name) {
    if (confirm(`¿Estás seguro de eliminar el producto "${name}"?`)) {
      window.db.deleteProduct(productId);
      window.app.showToast(`Producto "${name}" eliminado`, 'info');
      this.render();
      if (window.pos) window.pos.render();
    }
  }

  // Ingredient Modal (Add / Edit)
  openIngredientModal(ingredientId = null) {
    const isEdit = !!ingredientId;
    const ingredient = isEdit ? window.db.getIngredients().find(i => i.id === ingredientId) : {
      name: '',
      category: 'Bebidas Listas',
      unit: 'botella',
      stock: 0,
      minStock: 5,
      cost: 0
    };

    const categories = window.db.getIngredientCategories ? window.db.getIngredientCategories() : [
      'Bebidas Listas', 'Materia Cocina', 'Materia Bar', 'Desechables', 'Operación'
    ];

    const modalHTML = `
      <div id="ingredient-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          <div class="p-5 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="package" class="w-5 h-5"></i>
              </span>
              <h3 class="text-base font-bold text-white">${isEdit ? 'Editar Insumo / Bebida' : 'Nuevo Insumo, Bebida o Materia Prima'}</h3>
            </div>
            <button onclick="document.getElementById('ingredient-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="ingredient-form" class="p-6 space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre del Insumo / Bebida *</label>
              <input type="text" id="ing-name" value="${ingredient.name}" required placeholder="Ej: Cerveza Corona 355ml, Lomo Fino, Servilletas" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-sm font-medium">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Categoría del Insumo / Bebida *</label>
              <select id="ing-category" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-sm font-bold text-slate-800">
                <option value="Bebidas Listas" ${(ingredient.category || '') === 'Bebidas Listas' ? 'selected' : ''}>🍺 Bebidas Listas para Servir (Cervezas, Gaseosas, Agua)</option>
                <option value="Materia Cocina" ${(ingredient.category || '') === 'Materia Cocina' ? 'selected' : ''}>🥩 Materia Cocina (Carnes, Papas, Arroz, Quesos)</option>
                <option value="Materia Bar" ${(ingredient.category || '') === 'Materia Bar' ? 'selected' : ''}>🍸 Materia Bar (Licores, Siropes, Frutas de Cóctel)</option>
                <option value="Desechables" ${(ingredient.category || '') === 'Desechables' ? 'selected' : ''}>🥡 Desechables & Menaje (Vasos, Servilletas, Empaques)</option>
                <option value="Operación" ${(ingredient.category || '') === 'Operación' ? 'selected' : ''}>🧊 Operación & Limpieza (Hielo, Carbón, Leña)</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Unidad de Medida *</label>
                <select id="ing-unit" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-sm font-medium">
                  <option value="botella" ${ingredient.unit === 'botella' ? 'selected' : ''}>Botellas (uds)</option>
                  <option value="lata" ${ingredient.unit === 'lata' ? 'selected' : ''}>Latas (uds)</option>
                  <option value="kg" ${ingredient.unit === 'kg' ? 'selected' : ''}>Kilogramos (kg)</option>
                  <option value="g" ${ingredient.unit === 'g' ? 'selected' : ''}>Gramos (g)</option>
                  <option value="L" ${ingredient.unit === 'L' ? 'selected' : ''}>Litros (L)</option>
                  <option value="ml" ${ingredient.unit === 'ml' ? 'selected' : ''}>Mililitros (ml)</option>
                  <option value="unidades" ${ingredient.unit === 'unidades' ? 'selected' : ''}>Unidades (uds)</option>
                  <option value="paquete" ${ingredient.unit === 'paquete' ? 'selected' : ''}>Paquetes</option>
                  <option value="bolsa" ${ingredient.unit === 'bolsa' ? 'selected' : ''}>Bolsas</option>
                  <option value="bulto" ${ingredient.unit === 'bulto' ? 'selected' : ''}>Bultos</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Costo Unitario (${window.db.getSettings().currency})</label>
                <input type="number" step="0.01" id="ing-cost" value="${ingredient.cost}" required placeholder="0.00" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-sm font-bold">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Stock Actual</label>
                <input type="number" step="0.01" id="ing-stock" value="${ingredient.stock}" required class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-sm font-semibold">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Stock Mínimo (Alerta)</label>
                <input type="number" step="0.01" id="ing-min-stock" value="${ingredient.minStock}" required class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-sm font-semibold">
              </div>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('ingredient-modal').remove()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 text-sm font-bold text-white bg-[#742622] hover:bg-[#521815] rounded-xl transition shadow-md">
                ${isEdit ? 'Guardar Cambios' : 'Registrar Insumo'}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    document.getElementById('ingredient-form').addEventListener('submit', (e) => {
      e.preventDefault();
      
      const newStock = parseFloat(document.getElementById('ing-stock').value) || 0;
      const data = {
        name: document.getElementById('ing-name').value.trim(),
        category: document.getElementById('ing-category').value,
        unit: document.getElementById('ing-unit').value,
        cost: parseFloat(document.getElementById('ing-cost').value) || 0,
        stock: newStock,
        minStock: parseFloat(document.getElementById('ing-min-stock').value) || 0
      };

      if (isEdit) {
        data.id = ingredientId;
        const oldStock = ingredient.stock;
        window.db.updateIngredient(data);
        if (oldStock !== newStock) {
          window.db.recordMovement('Ajuste', ingredientId, data.name, 'Ingrediente', newStock - oldStock, 'Edición manual de insumo', newStock);
        }
        window.app.showToast('Insumo / Bebida actualizado correctamente', 'success');
      } else {
        const created = window.db.addIngredient(data);
        window.db.recordMovement('Entrada', created.id, created.name, 'Ingrediente', newStock, 'Registro inicial', newStock);
        window.app.showToast('Insumo / Bebida registrado con éxito', 'success');
      }

      document.getElementById('ingredient-modal').remove();
      this.render();
    });
  }

  // Category Manager Modal
  openCategoryManagerModal() {
    const categories = window.db.getCategories();
    const modalHTML = `
      <div id="category-manager-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] overflow-hidden modal-content shadow-2xl border border-slate-200 flex flex-col">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="tags" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Gestión de Categorías</h3>
                <span class="text-[10px] text-[#FFA841]">Platos al Fuego, Cócteles y Carta</span>
              </div>
            </div>
            <button onclick="document.getElementById('category-manager-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 overflow-y-auto space-y-4 flex-1">
            <!-- Form to Add Category -->
            <form id="new-category-form" onsubmit="window.inventory.handleSaveCategory(event)" class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <h4 class="text-xs font-black text-slate-800 uppercase flex items-center gap-1.5">
                <i data-lucide="plus-circle" class="w-4 h-4 text-[#742622]"></i> Crear Nueva Categoría
              </h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Nombre de la Categoría *</label>
                  <input type="text" id="cat-name-input" required placeholder="Ej: Hamburguesas, Shots, Piqueos" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#FFA841] outline-none">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Ícono</label>
                  <select id="cat-icon-input" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#FFA841] outline-none">
                    <option value="utensils">🍽️ Utensilios / General</option>
                    <option value="flame">🔥 Fuego / Wok</option>
                    <option value="glass-water">🍸 Cócteles / Bar</option>
                    <option value="cup-soda">🥤 Bebidas / Cervezas</option>
                    <option value="cookie">🍪 Entradas / Piques</option>
                    <option value="cake">🍰 Postres</option>
                    <option value="beef">🥩 Carnes / Parrilla</option>
                    <option value="coffee">☕ Café & Calientes</option>
                    <option value="layers">📑 Guarniciones & Extras</option>
                  </select>
                </div>
              </div>
              <div class="flex justify-end pt-1">
                <button type="submit" class="px-4 py-2 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition shadow-xs flex items-center gap-1.5">
                  <i data-lucide="plus" class="w-3.5 h-3.5 text-[#FFA841]"></i> Agregar Categoría
                </button>
              </div>
            </form>

            <!-- Existing Categories List -->
            <div>
              <label class="block text-xs font-black text-slate-700 uppercase mb-2">Categorías Activas (${categories.length})</label>
              <div class="space-y-2">
                ${categories.map(c => {
                  const prodCount = window.db.getProducts().filter(p => p.categoryId === c.id).length;
                  return `
                    <div class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-2xs hover:border-[#FFA841]/50 transition">
                      <div class="flex items-center gap-2.5">
                        <span class="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-[#742622] flex items-center justify-center shrink-0">
                          <i data-lucide="${c.icon || 'utensils'}" class="w-4 h-4"></i>
                        </span>
                        <div>
                          <h5 class="text-xs font-black text-slate-900">${c.name}</h5>
                          <span class="text-[10px] text-slate-400 font-medium">${prodCount} productos asociados</span>
                        </div>
                      </div>
                      <div class="flex items-center gap-1">
                        <button type="button" onclick="window.inventory.deleteCategory('${c.id}', '${c.name}')" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar Categoría">
                          <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="p-3.5 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('category-manager-modal').remove()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleSaveCategory(e) {
    e.preventDefault();
    const nameInput = document.getElementById('cat-name-input');
    const iconInput = document.getElementById('cat-icon-input');
    const name = nameInput ? nameInput.value.trim() : '';
    const icon = iconInput ? iconInput.value : 'utensils';

    if (!name) return;

    window.db.addCategory({
      name,
      icon,
      color: 'amber'
    });

    window.app.showToast(`✅ Categoría "${name}" creada exitosamente`, 'success');
    
    // Refresh modal and views
    const modal = document.getElementById('category-manager-modal');
    if (modal) modal.remove();
    this.openCategoryManagerModal();
    this.populateCategoryFilter();
    this.renderCurrentTab();
    if (window.pos) window.pos.render();
  }

  deleteCategory(catId, catName) {
    const prodCount = window.db.getProducts().filter(p => p.categoryId === catId).length;
    if (prodCount > 0) {
      if (!confirm(`La categoría "${catName}" tiene ${prodCount} producto(s) asignado(s). Si la eliminas, estos productos quedarán sin categoría. ¿Deseas continuar?`)) {
        return;
      }
    } else {
      if (!confirm(`¿Eliminar la categoría "${catName}"?`)) return;
    }

    window.db.deleteCategory(catId);
    window.app.showToast(`Categoría "${catName}" eliminada`, 'info');

    const modal = document.getElementById('category-manager-modal');
    if (modal) modal.remove();
    this.openCategoryManagerModal();
    this.populateCategoryFilter();
    this.renderCurrentTab();
    if (window.pos) window.pos.render();
  }

  confirmDeleteIngredient(ingredientId, name) {
    if (confirm(`¿Estás seguro de eliminar el insumo "${name}"?`)) {
      window.db.deleteIngredient(ingredientId);
      window.app.showToast(`Insumo "${name}" eliminado`, 'info');
      this.render();
    }
  }

  // Stock Quick Adjustment Modal (Entrada, Merma, Conteo)
  openStockAdjustModal(itemId, itemType, itemName, currentStock) {
    const modalHTML = `
      <div id="adjust-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-2xl max-w-md w-full modal-content shadow-2xl border border-slate-200">
          <div class="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 class="text-base font-bold text-slate-900">Ajuste de Stock: ${itemName}</h3>
              <p class="text-xs text-slate-500">Stock Actual: <strong>${currentStock}</strong></p>
            </div>
            <button onclick="document.getElementById('adjust-modal').remove()" class="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="adjust-form" class="p-6 space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Movimiento</label>
              <select id="adj-type" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm font-semibold">
                <option value="Entrada">📥 Entrada (+ Aumentar Stock)</option>
                <option value="Merma">🗑️ Merma / Pérdida / Vencimiento (- Descontar)</option>
                <option value="Ajuste">⚖️ Corrección por Conteo Físico (Establecer Total)</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1" id="adj-qty-label">Cantidad a Modificar</label>
              <input type="number" step="0.01" id="adj-qty" required placeholder="0.00" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-base font-bold text-slate-900">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Motivo / Observación</label>
              <input type="text" id="adj-reason" placeholder="Ej: Compra adicional en mercado, producto roto..." class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm">
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('adjust-modal').remove()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition shadow-md">
                Confirmar Ajuste
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    const typeSelect = document.getElementById('adj-type');
    const qtyLabel = document.getElementById('adj-qty-label');

    typeSelect.addEventListener('change', () => {
      if (typeSelect.value === 'Ajuste') {
        qtyLabel.innerText = 'Nuevo Stock Total Exacto';
      } else {
        qtyLabel.innerText = 'Cantidad a Modificar';
      }
    });

    document.getElementById('adjust-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const type = typeSelect.value;
      const qty = parseFloat(document.getElementById('adj-qty').value) || 0;
      const reason = document.getElementById('adj-reason').value.trim() || 'Ajuste manual';

      let newFinalStock = currentStock;
      let changeQty = 0;

      if (type === 'Entrada') {
        changeQty = qty;
        newFinalStock = currentStock + qty;
      } else if (type === 'Merma') {
        changeQty = -qty;
        newFinalStock = Math.max(0, currentStock - qty);
      } else if (type === 'Ajuste') {
        changeQty = qty - currentStock;
        newFinalStock = qty;
      }

      if (itemType === 'Ingrediente') {
        const ingredients = window.db.getIngredients();
        const ing = ingredients.find(i => i.id === itemId);
        if (ing) {
          ing.stock = newFinalStock;
          window.db.saveIngredients(ingredients);
        }
      } else {
        const products = window.db.getProducts();
        const prod = products.find(p => p.id === itemId);
        if (prod) {
          prod.stock = newFinalStock;
          prod.trackStockDirectly = true;
          window.db.saveProducts(products);
        }
      }

      window.db.recordMovement(type, itemId, itemName, itemType, changeQty, reason, newFinalStock);
      window.app.showToast('Inventario actualizado exitosamente', 'success');

      document.getElementById('adjust-modal').remove();
      this.render();
      if (window.pos) window.pos.render();
    });
  }
}

// Global Inventory instance
window.inventory = new SikiInventory();
