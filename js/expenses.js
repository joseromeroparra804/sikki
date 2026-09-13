/**
 * Siki Restaurant Management System - Expenses Module
 */

class SikiExpenses {
  constructor() {
    this.searchQuery = '';
    this.selectedCategory = 'all';
    this.dateFilter = 'all'; // 'all', 'today', 'month'
    this.activeCardFilter = null;
  }

  init() {
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    const searchInput = document.getElementById('expense-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderTable();
      });
    }

    const catFilter = document.getElementById('expense-category-filter');
    if (catFilter) {
      catFilter.addEventListener('change', (e) => {
        this.selectedCategory = e.target.value;
        this.activeCardFilter = null;
        this.renderSummaryCards();
        this.renderTable();
      });
    }
  }

  render() {
    this.populateCategoryFilter();
    this.renderSummaryCards();
    this.renderTable();
  }

  populateCategoryFilter() {
    const catFilter = document.getElementById('expense-category-filter');
    if (!catFilter) return;

    const categories = window.db.getExpenseCategories();
    let html = '<option value="all">Todas las Categorías de Gastos</option>';
    categories.forEach(c => {
      html += `<option value="${c}" ${this.selectedCategory === c ? 'selected' : ''}>${c}</option>`;
    });
    catFilter.innerHTML = html;
  }

  renderSummaryCards() {
    const expenses = window.db.getExpenses();
    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthStr = todayStr.substring(0, 7);
    const kpiConfigs = window.db.getExpenseKPIConfig();

    const container = document.getElementById('expense-summary-cards');
    if (!container) return;

    const colorClasses = {
      rose: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200', active: 'ring-2 ring-rose-500 bg-rose-50/50' },
      crimson: { bg: 'bg-[#742622]/10', text: 'text-[#742622]', border: 'border-[#FFA841]/30', active: 'ring-2 ring-[#742622] bg-amber-50/50' },
      emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', active: 'ring-2 ring-emerald-500 bg-emerald-50/50' },
      blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', active: 'ring-2 ring-blue-500 bg-blue-50/50' },
      amber: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200', active: 'ring-2 ring-amber-500 bg-amber-50/50' },
      purple: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', active: 'ring-2 ring-purple-500 bg-purple-50/50' }
    };

    let html = '';

    kpiConfigs.forEach((kpi, idx) => {
      let amount = 0;
      let count = 0;
      let isCardActive = false;

      if (kpi.type === 'preset_today') {
        const list = expenses.filter(e => e.date && e.date.startsWith(todayStr));
        amount = list.reduce((acc, e) => acc + (e.amount || 0), 0);
        count = list.length;
        if (this.activeCardFilter === 'today' || (this.dateFilter === 'today' && this.selectedCategory === 'all')) isCardActive = true;
      } else if (kpi.type === 'preset_month') {
        const list = expenses.filter(e => e.date && e.date.startsWith(currentMonthStr));
        amount = list.reduce((acc, e) => acc + (e.amount || 0), 0);
        count = list.length;
        if (this.activeCardFilter === 'month' || (this.dateFilter === 'month' && this.selectedCategory === 'all')) isCardActive = true;
      } else if (kpi.type === 'preset_all') {
        amount = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
        count = expenses.length;
        if (this.activeCardFilter === 'all' || (this.dateFilter === 'all' && this.selectedCategory === 'all')) isCardActive = true;
      } else if (kpi.type === 'category') {
        const targetCat = kpi.category || kpi.title;
        const list = expenses.filter(e => e.category === targetCat);
        amount = list.reduce((acc, e) => acc + (e.amount || 0), 0);
        count = list.length;
        if (this.selectedCategory === targetCat) isCardActive = true;
      }

      const cl = colorClasses[kpi.color] || colorClasses.crimson;

      html += `
        <div onclick="window.expenses.handleCardClick(${idx})" class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between group ${isCardActive ? cl.active : ''}" title="Haz clic para filtrar por este concepto">
          <div>
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">${kpi.title}</span>
              ${isCardActive ? '<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>' : ''}
            </div>
            <h3 class="text-2xl font-black ${cl.text} mt-1">${window.db.formatMoney(amount)}</h3>
            <span class="text-[11px] font-semibold text-slate-400 mt-0.5 block group-hover:text-slate-600 transition">
              ${count} comprobantes • <span class="underline text-slate-500">Filtrar</span>
            </span>
          </div>
          <div class="w-13 h-13 ${cl.bg} ${cl.text} rounded-2xl flex items-center justify-center border ${cl.border} shrink-0 group-hover:scale-105 transition-transform">
            <i data-lucide="${kpi.icon || 'receipt'}" class="w-6 h-6"></i>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
    lucide.createIcons();
  }

  handleCardClick(cardIndex) {
    const kpiConfigs = window.db.getExpenseKPIConfig();
    const card = kpiConfigs[cardIndex];
    if (!card) return;

    if (card.type === 'preset_today') {
      if (this.dateFilter === 'today' && this.selectedCategory === 'all') {
        // Toggle off
        this.dateFilter = 'all';
        this.activeCardFilter = null;
      } else {
        this.dateFilter = 'today';
        this.selectedCategory = 'all';
        this.activeCardFilter = 'today';
      }
    } else if (card.type === 'preset_month') {
      if (this.dateFilter === 'month' && this.selectedCategory === 'all') {
        this.dateFilter = 'all';
        this.activeCardFilter = null;
      } else {
        this.dateFilter = 'month';
        this.selectedCategory = 'all';
        this.activeCardFilter = 'month';
      }
    } else if (card.type === 'preset_all') {
      this.dateFilter = 'all';
      this.selectedCategory = 'all';
      this.activeCardFilter = 'all';
    } else if (card.type === 'category') {
      const targetCat = card.category || card.title;
      if (this.selectedCategory === targetCat) {
        // Toggle off
        this.selectedCategory = 'all';
        this.activeCardFilter = null;
      } else {
        this.selectedCategory = targetCat;
        this.dateFilter = 'all';
        this.activeCardFilter = targetCat;
      }
    }

    const catFilter = document.getElementById('expense-category-filter');
    if (catFilter) catFilter.value = this.selectedCategory;

    this.renderSummaryCards();
    this.renderTable();
  }

  renderTable() {
    const container = document.getElementById('expense-table-container');
    if (!container) return;

    let expenses = window.db.getExpenses();
    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthStr = todayStr.substring(0, 7);

    // Apply Date Filter
    if (this.dateFilter === 'today') {
      expenses = expenses.filter(e => e.date && e.date.startsWith(todayStr));
    } else if (this.dateFilter === 'month') {
      expenses = expenses.filter(e => e.date && e.date.startsWith(currentMonthStr));
    }

    // Apply Category Filter
    if (this.selectedCategory !== 'all') {
      expenses = expenses.filter(e => e.category === this.selectedCategory);
    }

    // Apply Search Filter
    if (this.searchQuery) {
      expenses = expenses.filter(e => 
        (e.description && e.description.toLowerCase().includes(this.searchQuery)) ||
        (e.supplier && e.supplier.toLowerCase().includes(this.searchQuery)) ||
        (e.receiptNumber && e.receiptNumber.toLowerCase().includes(this.searchQuery)) ||
        (e.expenseNumber && e.expenseNumber.toLowerCase().includes(this.searchQuery)) ||
        (e.category && e.category.toLowerCase().includes(this.searchQuery))
      );
    }

    if (expenses.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 bg-white rounded-3xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <i data-lucide="receipt" class="w-8 h-8"></i>
          </div>
          <h3 class="text-lg font-bold text-slate-700">No se encontraron gastos</h3>
          <p class="text-xs text-slate-500 max-w-sm mx-auto mt-1">Prueba cambiando el filtro de categoría, fecha o creando un nuevo registro de compra.</p>
          <div class="flex items-center justify-center gap-2 mt-4">
            ${(this.selectedCategory !== 'all' || this.dateFilter !== 'all') ? `
              <button onclick="window.expenses.clearFilters()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition">
                Limpiar Filtros
              </button>
            ` : ''}
            <button onclick="window.expenses.openExpenseModal()" class="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition inline-flex items-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> Registrar Gasto
            </button>
          </div>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    let html = `
      <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div class="p-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <h4 class="text-xs font-black text-[#230905] uppercase tracking-wider">
              Listado de Gastos & Compras (${expenses.length})
            </h4>
            ${(this.selectedCategory !== 'all' || this.dateFilter !== 'all') ? `
              <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                Filtro: ${this.selectedCategory !== 'all' ? this.selectedCategory : ''} ${this.dateFilter === 'today' ? 'Hoy' : this.dateFilter === 'month' ? 'Este Mes' : ''}
                <button onclick="window.expenses.clearFilters()" class="hover:text-rose-950 font-black ml-1">×</button>
              </span>
            ` : ''}
          </div>
          <span class="text-xs font-black text-rose-600">
            Total en vista: ${window.db.formatMoney(expenses.reduce((acc, e) => acc + (e.amount || 0), 0))}
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600">
            <thead class="bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">N° Gasto</th>
                <th class="py-3.5 px-4">Fecha y Hora</th>
                <th class="py-3.5 px-4">Categoría</th>
                <th class="py-3.5 px-4">Descripción / Concepto</th>
                <th class="py-3.5 px-4">Proveedor / N° Doc</th>
                <th class="py-3.5 px-4">Método de Pago</th>
                <th class="py-3.5 px-4">Monto ($ COP)</th>
                <th class="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    expenses.forEach(e => {
      const formattedDate = new Date(e.date).toLocaleString('es-CO', {
        dateStyle: 'short',
        timeStyle: 'short'
      });

      html += `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4 font-mono font-black text-slate-900">${e.expenseNumber}</td>
          <td class="py-3.5 px-4 text-xs font-medium text-slate-500">${formattedDate}</td>
          <td class="py-3.5 px-4">
            <span class="px-2.5 py-1 rounded-xl text-xs font-bold bg-[#742622]/10 text-[#742622] inline-block">
              ${e.category}
            </span>
          </td>
          <td class="py-3.5 px-4 font-semibold text-slate-800">${e.description}</td>
          <td class="py-3.5 px-4 text-xs text-slate-500">
            <div class="font-medium">${e.supplier || 'No especificado'}</div>
            ${e.receiptNumber ? `<div class="font-mono text-slate-400 font-bold">${e.receiptNumber}</div>` : ''}
          </td>
          <td class="py-3.5 px-4 text-xs">
            <span class="px-2.5 py-1 rounded-xl font-semibold ${e.paymentMethod === 'Efectivo' ? 'bg-amber-50 text-amber-900 border border-amber-200' : 'bg-slate-100 text-slate-700'}">
              ${e.paymentMethod}
            </span>
          </td>
          <td class="py-3.5 px-4 font-black text-rose-600 text-sm">
            -${window.db.formatMoney(e.amount)}
          </td>
          <td class="py-3.5 px-4 text-right">
            <button onclick="window.expenses.confirmDeleteExpense('${e.id}', '${e.expenseNumber}')" class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition" title="Eliminar Gasto">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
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
    lucide.createIcons();
  }

  clearFilters() {
    this.selectedCategory = 'all';
    this.dateFilter = 'all';
    this.activeCardFilter = null;
    const catFilter = document.getElementById('expense-category-filter');
    if (catFilter) catFilter.value = 'all';
    this.renderSummaryCards();
    this.renderTable();
  }

  // --- MODAL DE GESTIÓN DE CATEGORÍAS DE GASTOS ---
  openExpenseCategoryModal() {
    const categories = window.db.getExpenseCategories();

    const modalHTML = `
      <div id="expense-cat-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="tags" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Categorías de Gastos & Compras</h3>
                <span class="text-[10px] text-[#FFA841]">Organiza y clasifica los egresos de Sikki</span>
              </div>
            </div>
            <button onclick="document.getElementById('expense-cat-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto flex-1">
            <!-- Add new category form -->
            <form onsubmit="window.expenses.handleAddCategory(event)" class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
              <label class="block text-xs font-black text-slate-800 uppercase">Nueva Categoría de Gasto</label>
              <div class="flex gap-2">
                <input type="text" id="new-expense-cat-input" required placeholder="Ej: Arrendamiento, Publicidad..." class="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-[#FFA841] outline-none">
                <button type="submit" class="px-4 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-1 shrink-0">
                  <i data-lucide="plus" class="w-3.5 h-3.5 text-[#FFA841]"></i> Agregar
                </button>
              </div>
            </form>

            <!-- Categories List -->
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-2">Categorías Registradas (${categories.length})</label>
              <div class="space-y-2">
                ${categories.map(c => {
                  const count = window.db.getExpenses().filter(e => e.category === c).length;
                  return `
                    <div class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-2xs hover:border-[#FFA841]/50 transition">
                      <div class="flex items-center gap-2.5">
                        <span class="w-7 h-7 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">
                          <i data-lucide="folder" class="w-3.5 h-3.5"></i>
                        </span>
                        <div>
                          <h5 class="text-xs font-bold text-slate-900">${c}</h5>
                          <span class="text-[10px] text-slate-400">${count} gastos registrados</span>
                        </div>
                      </div>
                      <button type="button" onclick="window.expenses.handleDeleteCategory('${c}')" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar Categoría">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="p-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('expense-cat-modal').remove()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleAddCategory(e) {
    e.preventDefault();
    const input = document.getElementById('new-expense-cat-input');
    if (!input || !input.value.trim()) return;

    window.db.addExpenseCategory(input.value.trim());
    window.app.showToast(`Categoría "${input.value.trim()}" creada con éxito`, 'success');

    const modal = document.getElementById('expense-cat-modal');
    if (modal) modal.remove();

    this.openExpenseCategoryModal();
    this.populateCategoryFilter();
  }

  handleDeleteCategory(catName) {
    const expensesWithCat = window.db.getExpenses().filter(e => e.category === catName).length;
    if (expensesWithCat > 0) {
      if (!confirm(`Hay ${expensesWithCat} gasto(s) registrados con la categoría "${catName}". ¿Deseas eliminarla de la lista de selección?`)) {
        return;
      }
    } else {
      if (!confirm(`¿Eliminar la categoría "${catName}"?`)) return;
    }

    window.db.deleteExpenseCategory(catName);
    window.app.showToast(`Categoría "${catName}" eliminada`, 'info');

    const modal = document.getElementById('expense-cat-modal');
    if (modal) modal.remove();

    this.openExpenseCategoryModal();
    this.populateCategoryFilter();
    this.render();
  }

  // --- MODAL DE PERSONALIZACIÓN DE TARJETAS KPI (AGREGAR / ELIMINAR / EDITAR) ---
  openKPIConfigModal() {
    this.tempKPIConfig = JSON.parse(JSON.stringify(window.db.getExpenseKPIConfig()));
    if (!this.tempKPIConfig || this.tempKPIConfig.length === 0) {
      this.tempKPIConfig = [
        { id: 'today', title: 'Gastos de Hoy', type: 'preset_today', icon: 'calendar', color: 'rose' },
        { id: 'month', title: 'Gastos del Mes', type: 'preset_month', icon: 'wallet', color: 'crimson' }
      ];
    }

    const modalHTML = `
      <div id="expense-kpi-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="layout-grid" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Personalizar Tarjetas KPI de Gastos</h3>
                <span class="text-[10px] text-[#FFA841]">Agrega, edita o elimina tarjetas según tus necesidades</span>
              </div>
            </div>
            <button onclick="document.getElementById('expense-kpi-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.expenses.handleSaveKPIConfig(event)" class="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
            <div class="flex items-center justify-between">
              <p class="text-xs text-slate-500 leading-relaxed">
                Configura las tarjetas superiores. Puedes tener las tarjetas que desees.
              </p>
              <button type="button" onclick="window.expenses.addKPIConfigSlot()" class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs rounded-xl transition flex items-center gap-1 shrink-0">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i> Agregar Tarjeta
              </button>
            </div>

            <div id="kpi-slots-container" class="space-y-3">
              <!-- Rendered by renderKPIModalSlots() -->
            </div>

            <div class="pt-3 border-t border-slate-100 flex justify-between items-center">
              <button type="button" onclick="window.expenses.addKPIConfigSlot()" class="text-xs font-bold text-[#742622] hover:underline flex items-center gap-1">
                <i data-lucide="plus-circle" class="w-4 h-4"></i> + Agregar otra tarjeta
              </button>

              <div class="flex gap-2">
                <button type="button" onclick="document.getElementById('expense-kpi-modal').remove()" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                  Cancelar
                </button>
                <button type="submit" class="px-5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition shadow-md flex items-center gap-1.5">
                  <i data-lucide="check" class="w-3.5 h-3.5 text-[#FFA841]"></i> Guardar Configuración
                </button>
              </div>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    this.renderKPIModalSlots();
    lucide.createIcons();
  }

  renderKPIModalSlots() {
    const container = document.getElementById('kpi-slots-container');
    if (!container) return;

    const categories = window.db.getExpenseCategories();
    const options = [
      { id: 'today', title: 'Gastos de Hoy (Intradía)', type: 'preset_today', icon: 'calendar', color: 'rose' },
      { id: 'month', title: 'Gastos del Mes (Corriente)', type: 'preset_month', icon: 'wallet', color: 'crimson' },
      { id: 'all', title: 'Gastos Totales (Histórico)', type: 'preset_all', icon: 'receipt', color: 'purple' },
      ...categories.map(c => ({
        id: `cat_${c}`,
        title: `Categoría: ${c}`,
        type: 'category',
        category: c,
        icon: 'shopping-bag',
        color: 'emerald'
      }))
    ];

    const colors = [
      { id: 'crimson', label: 'Rojo Fuego (Sikki)' },
      { id: 'rose', label: 'Rosa Intenso' },
      { id: 'emerald', label: 'Verde Esmeralda' },
      { id: 'blue', label: 'Azul Océano' },
      { id: 'amber', label: 'Ámbar / Dorado' },
      { id: 'purple', label: 'Púrpura' }
    ];

    const icons = ['receipt', 'calendar', 'wallet', 'shopping-bag', 'flame', 'utensils', 'award', 'users', 'boxes', 'credit-card'];

    let html = '';

    this.tempKPIConfig.forEach((slot, idx) => {
      const currentOptId = slot.type === 'category' ? `cat_${slot.category || slot.title}` : slot.type.replace('preset_', '');
      const currentColor = slot.color || 'crimson';
      const currentIcon = slot.icon || 'receipt';

      html += `
        <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5 relative group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-black text-slate-800 uppercase flex items-center gap-1.5">
              <span class="w-5 h-5 rounded-full bg-[#742622] text-white flex items-center justify-center text-[10px]">${idx + 1}</span>
              Tarjeta KPI #${idx + 1}
            </span>

            ${this.tempKPIConfig.length > 1 ? `
              <button type="button" onclick="window.expenses.removeKPIConfigSlot(${idx})" class="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar esta tarjeta">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            ` : '<span class="text-[10px] text-slate-400">Mínimo 1 tarjeta</span>'}
          </div>

          <div>
            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Métrica o Categoría:</label>
            <select onchange="window.expenses.updateKPIConfigSlot(${idx}, 'opt', this.value)" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-[#FFA841]">
              ${options.map(opt => `
                <option value="${opt.id}" ${opt.id === currentOptId || (slot.type === opt.type && (opt.type !== 'category' || slot.category === opt.category)) ? 'selected' : ''}>
                  ${opt.title}
                </option>
              `).join('')}
            </select>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Color:</label>
              <select onchange="window.expenses.updateKPIConfigSlot(${idx}, 'color', this.value)" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 outline-none">
                ${colors.map(col => `
                  <option value="${col.id}" ${col.id === currentColor ? 'selected' : ''}>${col.label}</option>
                `).join('')}
              </select>
            </div>

            <div>
              <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Ícono:</label>
              <select onchange="window.expenses.updateKPIConfigSlot(${idx}, 'icon', this.value)" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 outline-none">
                ${icons.map(ic => `
                  <option value="${ic}" ${ic === currentIcon ? 'selected' : ''}>${ic}</option>
                `).join('')}
              </select>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
    lucide.createIcons();
  }

  addKPIConfigSlot() {
    if (!this.tempKPIConfig) this.tempKPIConfig = [];
    this.tempKPIConfig.push({
      id: 'month',
      title: 'Gastos del Mes',
      type: 'preset_month',
      icon: 'wallet',
      color: 'crimson'
    });
    this.renderKPIModalSlots();
  }

  removeKPIConfigSlot(idx) {
    if (!this.tempKPIConfig || this.tempKPIConfig.length <= 1) return;
    this.tempKPIConfig.splice(idx, 1);
    this.renderKPIModalSlots();
  }

  updateKPIConfigSlot(idx, field, value) {
    if (!this.tempKPIConfig || !this.tempKPIConfig[idx]) return;

    if (field === 'opt') {
      const categories = window.db.getExpenseCategories();
      const options = [
        { id: 'today', title: 'Gastos de Hoy', type: 'preset_today', icon: 'calendar', color: 'rose' },
        { id: 'month', title: 'Gastos del Mes', type: 'preset_month', icon: 'wallet', color: 'crimson' },
        { id: 'all', title: 'Gastos Totales', type: 'preset_all', icon: 'receipt', color: 'purple' },
        ...categories.map(c => ({
          id: `cat_${c}`,
          title: c,
          type: 'category',
          category: c,
          icon: 'shopping-bag',
          color: 'emerald'
        }))
      ];
      const matched = options.find(o => o.id === value) || options[0];
      this.tempKPIConfig[idx] = {
        ...this.tempKPIConfig[idx],
        ...matched
      };
    } else if (field === 'color') {
      this.tempKPIConfig[idx].color = value;
    } else if (field === 'icon') {
      this.tempKPIConfig[idx].icon = value;
    }
  }

  handleSaveKPIConfig(e) {
    e.preventDefault();
    if (!this.tempKPIConfig || this.tempKPIConfig.length === 0) {
      this.tempKPIConfig = [
        { id: 'today', title: 'Gastos de Hoy', type: 'preset_today', icon: 'calendar', color: 'rose' },
        { id: 'month', title: 'Gastos del Mes', type: 'preset_month', icon: 'wallet', color: 'crimson' }
      ];
    }

    window.db.saveExpenseKPIConfig(this.tempKPIConfig);
    window.app.showToast('¡Tarjetas KPI de gastos actualizadas con éxito!', 'success');

    const modal = document.getElementById('expense-kpi-modal');
    if (modal) modal.remove();

    this.renderSummaryCards();
  }

  // --- ADD EXPENSE MODAL ---
  openExpenseModal() {
    const ingredients = window.db.getIngredients();
    const categories = window.db.getExpenseCategories();

    const modalHTML = `
      <div id="expense-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto modal-content shadow-2xl border border-slate-200">
          
          <div class="p-4 bg-gradient-to-r from-rose-900 via-rose-800 to-[#742622] text-white flex items-center justify-between sticky top-0 z-10">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-white/20 text-white rounded-xl">
                <i data-lucide="badge-dollar-sign" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Registrar Nuevo Gasto / Compra</h3>
                <span class="text-[10px] text-rose-200">Sikki Gastro Bar ($ COP)</span>
              </div>
            </div>
            <button onclick="document.getElementById('expense-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="expense-form" class="p-6 space-y-4">
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block text-xs font-bold text-slate-700 uppercase">Categoría del Gasto *</label>
                <button type="button" onclick="window.expenses.openExpenseCategoryModal()" class="text-[11px] font-bold text-[#742622] hover:underline flex items-center gap-1">
                  <i data-lucide="plus" class="w-3 h-3"></i> Nueva Categoría
                </button>
              </div>
              <select id="exp-category" required class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-xs font-bold text-slate-800">
                ${categories.map(c => `<option value="${c}">${c}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción / Concepto *</label>
              <input type="text" id="exp-desc" required placeholder="Ej: Compra de 10kg de lomo fino y verduras en mercado" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-xs font-medium">
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto del Gasto ($ COP) *</label>
                <input type="number" step="1" id="exp-amount" required placeholder="0" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-lg font-black text-rose-600">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Método de Pago *</label>
                <select id="exp-method" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-xs font-bold text-slate-800">
                  <option value="Efectivo">Efectivo (Caja Chica)</option>
                  <option value="Transferencia / Nequi">Transferencia / Nequi / Daviplata</option>
                  <option value="Tarjeta">Tarjeta Débito / Crédito</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Proveedor (Opcional)</label>
                <input type="text" id="exp-supplier" placeholder="Ej: Distribuidora Central" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">N° Comprobante / Factura</label>
                <input type="text" id="exp-receipt" placeholder="Ej: FAC-3829" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs">
              </div>
            </div>

            <!-- Optional: Link directly to Restock an Ingredient -->
            <div class="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2.5">
              <label class="flex items-center gap-2 font-bold text-emerald-900 text-xs cursor-pointer">
                <input type="checkbox" id="exp-link-inventory" class="w-4 h-4 text-emerald-600 rounded">
                <span>¿Esta compra aumenta el stock de un insumo de inmediato?</span>
              </label>

              <div id="exp-inventory-fields" class="grid grid-cols-2 gap-2.5 hidden">
                <div>
                  <label class="block text-[10px] font-bold text-emerald-800 uppercase mb-1">Insumo a Reponer</label>
                  <select id="exp-ing-id" class="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-semibold">
                    <option value="">Seleccionar insumo...</option>
                    ${ingredients.map(i => `<option value="${i.id}">${i.name} (${i.stock} ${i.unit} actual)</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-emerald-800 uppercase mb-1">Cantidad Comprada</label>
                  <input type="number" step="0.1" id="exp-ing-qty" placeholder="Ej: 5.0" class="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold text-slate-900">
                </div>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('expense-modal').remove()" class="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 text-xs font-black text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4"></i> Guardar Gasto
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    const linkInventoryCheck = document.getElementById('exp-link-inventory');
    const inventoryFields = document.getElementById('exp-inventory-fields');

    linkInventoryCheck.addEventListener('change', (e) => {
      if (e.target.checked) {
        inventoryFields.classList.remove('hidden');
      } else {
        inventoryFields.classList.add('hidden');
      }
    });

    document.getElementById('expense-form').addEventListener('submit', (e) => {
      e.preventDefault();

      const amount = parseFloat(document.getElementById('exp-amount').value) || 0;
      const desc = document.getElementById('exp-desc').value.trim();
      const category = document.getElementById('exp-category').value;
      const method = document.getElementById('exp-method').value;
      const supplier = document.getElementById('exp-supplier').value.trim();
      const receipt = document.getElementById('exp-receipt').value.trim();

      const expenseData = {
        category,
        description: desc,
        amount,
        paymentMethod: method,
        supplier,
        receiptNumber: receipt,
        date: new Date().toISOString()
      };

      const createdExpense = window.db.addExpense(expenseData);

      // Handle stock restock if checked
      if (linkInventoryCheck.checked) {
        const ingId = document.getElementById('exp-ing-id').value;
        const ingQty = parseFloat(document.getElementById('exp-ing-qty').value) || 0;

        if (ingId && ingQty > 0) {
          const ingList = window.db.getIngredients();
          const targetIng = ingList.find(i => i.id === ingId);
          if (targetIng) {
            targetIng.stock = Number((targetIng.stock + ingQty).toFixed(2));
            window.db.saveIngredients(ingList);
            window.db.recordMovement('Entrada', targetIng.id, targetIng.name, 'Ingrediente', ingQty, `Compra ${createdExpense.expenseNumber} (${desc})`, targetIng.stock);
          }
        }
      }

      window.app.showToast(`Gasto ${createdExpense.expenseNumber} registrado exitosamente`, 'success');
      document.getElementById('expense-modal').remove();

      this.render();
      if (window.inventory) window.inventory.render();
      if (window.cash) window.cash.render();
      if (window.reports) window.reports.render();
    });
  }

  confirmDeleteExpense(expenseId, expenseNumber) {
    if (confirm(`¿Estás seguro de eliminar el gasto ${expenseNumber}?`)) {
      window.db.deleteExpense(expenseId);
      window.app.showToast(`Gasto ${expenseNumber} eliminado`, 'info');
      this.render();
      if (window.cash) window.cash.render();
      if (window.reports) window.reports.render();
    }
  }
}

// Global Expenses instance
window.expenses = new SikiExpenses();

