/**
 * Sikki | Gastro Bar - Monthly Budget, Financial Break-Even & Intelligent Staff Payroll Module
 * "Nacidos del fuego, hechos para el antojo."
 */

class SikiBudget {
  constructor() {
    this.selectedCategory = 'all';
    this.selectedStatus = 'all';
    this.searchQuery = '';
    this.editingItemId = null;
    
    // Mes y Año de Análisis (Por defecto: Mes Actual)
    const now = new Date();
    this.selectedYear = now.getFullYear();
    this.selectedMonth = now.getMonth(); // 0 = Enero ... 8 = Septiembre
  }

  init() {
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    const searchInput = document.getElementById('budget-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderTable();
      });
    }

    const catFilter = document.getElementById('budget-category-filter');
    if (catFilter) {
      catFilter.addEventListener('change', (e) => {
        this.selectedCategory = e.target.value;
        this.renderTable();
      });
    }

    const statusFilter = document.getElementById('budget-status-filter');
    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => {
        this.selectedStatus = e.target.value;
        this.renderTable();
      });
    }
  }

  changeMonthYear(monthStr) {
    if (!monthStr) return;
    const parts = monthStr.split('-');
    this.selectedYear = parseInt(parts[0], 10);
    this.selectedMonth = parseInt(parts[1], 10) - 1;
    this.render();
  }

  render() {
    // Sincronizar nómina automática con el ítem de presupuesto
    window.db.syncPayrollWithBudget(this.selectedYear, this.selectedMonth);

    this.renderBreakEvenSection();
    this.renderPayrollSection();
    this.renderBudgetKPIs();
    this.renderCategoryProgressBars();
    this.renderTable();
  }

  // --- 1. CÁLCULO DINÁMICO DE PUNTO DE EQUILIBRIO (SEGÚN DÍAS REALES DEL MES: 30, 31, 28/29) ---
  renderBreakEvenSection() {
    const container = document.getElementById('budget-break-even-container');
    if (!container) return;

    // Días exactos del mes seleccionado (ej: 30 en Sep, 31 en Ago, 28/29 en Feb)
    const daysInMonth = new Date(this.selectedYear, this.selectedMonth + 1, 0).getDate();
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const currentMonthName = monthNames[this.selectedMonth];
    const monthStr = `${this.selectedYear}-${String(this.selectedMonth + 1).padStart(2, '0')}`;

    const items = window.db.getBudgetItems();
    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const products = window.db.getProducts();
    const categories = window.db.getBudgetCategories();
    const fixedCatNames = categories.filter(c => c.isFixedCost).map(c => c.name);

    // Costos Fijos Totales del Mes:
    // 1. Ítems marcados explícitamente como isFixedCost: true
    // 2. Ítems cuya categoría esté marcada como fija (y no tengan isFixedCost: false)
    // 3. Ítems con categoría 'Obligación Fija'
    const fixedItems = items.filter(i => {
      if (i.isFixedCost === true) return true;
      if (i.isFixedCost === false) return false;
      return i.category === 'Obligación Fija' || fixedCatNames.includes(i.category);
    });

    const fixedCosts = fixedItems.reduce((acc, i) => acc + (Number(i.budgetAmount) || 0), 0);

    // Margen de Contribución Promedio de la Carta (%)
    let avgContributionMargin = 0.55; // 55% Estándar
    if (products.length > 0) {
      const validProds = products.filter(p => p.price > 0);
      if (validProds.length > 0) {
        const sumMargins = validProds.reduce((acc, p) => {
          const cost = p.cost || 0;
          return acc + ((p.price - cost) / p.price);
        }, 0);
        avgContributionMargin = sumMargins / validProds.length;
      }
    }
    const marginPctFormatted = (avgContributionMargin * 100).toFixed(1);

    // Ingreso de Punto de Equilibrio Mensual = Costos Fijos / Margen de Contribución
    const breakEvenRevenue = avgContributionMargin > 0 ? Math.round(fixedCosts / avgContributionMargin) : 0;
    // Meta Diaria por Turno = Punto de Equilibrio / Días EXACTOS del mes (30, 31, 28 o 29)
    const dailyBreakEven = daysInMonth > 0 ? Math.round(breakEvenRevenue / daysInMonth) : 0;

    // Ventas del Mes Seleccionado
    const selectedMonthSales = sales
      .filter(s => s.date && s.date.startsWith(monthStr))
      .reduce((acc, s) => acc + (s.total || 0), 0);

    // % Alcanzado del Punto de Equilibrio
    const progressPct = breakEvenRevenue > 0 ? Math.min(150, Math.round((selectedMonthSales / breakEvenRevenue) * 100)) : 0;
    const isBreakEvenReached = selectedMonthSales >= breakEvenRevenue && breakEvenRevenue > 0;
    const diffToBreakEven = breakEvenRevenue - selectedMonthSales;

    const html = `
      <div class="bg-gradient-to-br from-[#230905] via-[#4d1714] to-[#742622] rounded-3xl p-6 text-white shadow-xl border border-[#FFA841]/30 relative overflow-hidden">
        
        <div class="absolute right-0 top-0 w-96 h-96 bg-[#FFA841]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10 space-y-5">
          
          <!-- Top Header with Month Selector -->
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#FFA841]/20 pb-4">
            <div class="flex items-center gap-3.5">
              <span class="p-3 bg-[#FFA841]/20 text-[#FFA841] rounded-2xl border border-[#FFA841]/40 shadow-md shrink-0">
                <i data-lucide="target" class="w-7 h-7"></i>
              </span>
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FFA841] text-[#230905]">
                    Punto de Equilibrio
                  </span>
                  <span class="text-xs text-[#FFA841] font-bold">
                    ${currentMonthName} ${this.selectedYear} (${daysInMonth} días)
                  </span>
                </div>
                <h3 class="text-lg font-black text-white mt-0.5">Ingreso Mínimo de Cobertura Financiera (Break-Even)</h3>
              </div>
            </div>

            <!-- Month / Year Selector -->
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/15">
                <i data-lucide="calendar" class="w-4 h-4 text-[#FFA841]"></i>
                <select onchange="window.budget.changeMonthYear(this.value)" class="bg-transparent text-xs font-bold text-white outline-none cursor-pointer">
                  ${[
                    { val: `${this.selectedYear}-01`, label: `Enero ${this.selectedYear} (31 días)` },
                    { val: `${this.selectedYear}-02`, label: `Febrero ${this.selectedYear} (${new Date(this.selectedYear, 2, 0).getDate()} días)` },
                    { val: `${this.selectedYear}-03`, label: `Marzo ${this.selectedYear} (31 días)` },
                    { val: `${this.selectedYear}-04`, label: `Abril ${this.selectedYear} (30 días)` },
                    { val: `${this.selectedYear}-05`, label: `Mayo ${this.selectedYear} (31 días)` },
                    { val: `${this.selectedYear}-06`, label: `Junio ${this.selectedYear} (30 días)` },
                    { val: `${this.selectedYear}-07`, label: `Julio ${this.selectedYear} (31 días)` },
                    { val: `${this.selectedYear}-08`, label: `Agosto ${this.selectedYear} (31 días)` },
                    { val: `${this.selectedYear}-09`, label: `Septiembre ${this.selectedYear} (30 días)` },
                    { val: `${this.selectedYear}-10`, label: `Octubre ${this.selectedYear} (31 días)` },
                    { val: `${this.selectedYear}-11`, label: `Noviembre ${this.selectedYear} (30 días)` },
                    { val: `${this.selectedYear}-12`, label: `Diciembre ${this.selectedYear} (31 días)` }
                  ].map(m => `<option value="${m.val}" ${m.val === monthStr ? 'selected' : ''} class="bg-[#230905] text-white">${m.label}</option>`).join('')}
                </select>
              </div>

              <div class="text-right hidden sm:block">
                <span class="text-[10px] font-bold text-[#FFA841] uppercase tracking-wider block">Meta Diaria (${daysInMonth} días)</span>
                <span class="text-base font-black text-white font-mono">${window.db.formatMoney(dailyBreakEven)}</span>
              </div>
            </div>
          </div>

          <!-- 3 Key Metric Blocks -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="p-4 bg-black/25 rounded-2xl border border-white/10 space-y-1 backdrop-blur-xs">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">1. Costos Fijos (${currentMonthName})</span>
                <button onclick="window.budget.openFixedCostsBreakdownModal()" class="text-[10px] text-[#FFA841] hover:underline font-bold" title="Ver desglose de obligaciones que componen este valor">
                  🔍 Ver (${fixedItems.length})
                </button>
              </div>
              <div class="text-xl font-black text-rose-300 font-mono">${window.db.formatMoney(fixedCosts)}</div>
              <span class="text-[10px] text-slate-400 block truncate">Arriendo, nómina y ${fixedItems.length} obligaciones fijas</span>
            </div>

            <div class="p-4 bg-black/25 rounded-2xl border border-white/10 space-y-1 backdrop-blur-xs">
              <span class="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">2. Margen Promedio Carta</span>
              <div class="text-xl font-black text-[#FFA841] font-mono">${marginPctFormatted}%</div>
              <span class="text-[10px] text-slate-400">Margen bruto de contribución</span>
            </div>

            <div class="p-4 bg-black/25 rounded-2xl border border-white/10 space-y-1 backdrop-blur-xs">
              <span class="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">3. Punto de Equilibrio Mensual</span>
              <div class="text-xl font-black text-emerald-300 font-mono">${window.db.formatMoney(breakEvenRevenue)}</div>
              <span class="text-[10px] text-slate-400">Meta: ${window.db.formatMoney(dailyBreakEven)} / noche (${daysInMonth} d)</span>
            </div>
          </div>

          <!-- Progress Bar & Status -->
          <div class="p-4.5 bg-black/40 rounded-2xl border border-[#FFA841]/30 space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-slate-200">Ventas Registradas en ${currentMonthName}:</span>
                <span class="text-sm font-black text-white font-mono">${window.db.formatMoney(selectedMonthSales)}</span>
              </div>
              
              <div class="flex items-center gap-2">
                ${isBreakEvenReached ? `
                  <span class="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-full text-xs font-black flex items-center gap-1.5 animate-pulse">
                    <i data-lucide="check-circle" class="w-4 h-4"></i> ¡Punto de Equilibrio Superado! (+${window.db.formatMoney(Math.abs(diffToBreakEven))} de utilidad neta)
                  </span>
                ` : `
                  <span class="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/40 rounded-full text-xs font-black flex items-center gap-1.5">
                    <i data-lucide="clock" class="w-4 h-4"></i> Faltan ${window.db.formatMoney(diffToBreakEven)} para entrar a zona de ganancia neta
                  </span>
                `}
                <span class="text-xs font-black font-mono text-[#FFA841] bg-white/10 px-2 py-0.5 rounded-lg border border-white/20">
                  ${progressPct}%
                </span>
              </div>
            </div>

            <div class="w-full bg-white/10 h-3 rounded-full overflow-hidden p-0.5 border border-white/10">
              <div class="h-full rounded-full transition-all duration-1000 ${isBreakEvenReached ? 'bg-gradient-to-r from-[#FFA841] to-emerald-400' : 'bg-gradient-to-r from-rose-500 via-amber-400 to-[#FFA841]'}" style="width: ${Math.min(100, progressPct)}%"></div>
            </div>

            <div class="flex justify-between text-[10px] text-slate-300 font-semibold">
              <span>Día 1 (${currentMonthName})</span>
              <span>Punto de Equilibrio: ${window.db.formatMoney(breakEvenRevenue)}</span>
              <span>Día ${daysInMonth} (Utilidad Neta Pura 🚀)</span>
            </div>
          </div>

        </div>
      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  // --- 🔍 MODAL DE DESGLOSE TRANSPARENTE DE COSTOS FIJOS (BREAK-EVEN) ---
  openFixedCostsBreakdownModal() {
    const items = window.db.getBudgetItems();
    const categories = window.db.getBudgetCategories();
    const fixedCatNames = categories.filter(c => c.isFixedCost).map(c => c.name);

    const fixedItems = items.filter(i => {
      if (i.isFixedCost === true) return true;
      if (i.isFixedCost === false) return false;
      return i.category === 'Obligación Fija' || fixedCatNames.includes(i.category);
    });

    const totalFixed = fixedItems.reduce((acc, i) => acc + (Number(i.budgetAmount) || 0), 0);
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const currentMonthName = monthNames[this.selectedMonth];

    const modalHTML = `
      <div id="fixed-costs-breakdown-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="building" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Desglose de Costos Fijos (${currentMonthName} ${this.selectedYear})</h3>
                <span class="text-[10px] text-[#FFA841]">${fixedItems.length} obligaciones que determinan el Punto de Equilibrio</span>
              </div>
            </div>
            <button onclick="document.getElementById('fixed-costs-breakdown-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar text-xs">
            <div class="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex justify-between items-center">
              <span class="font-bold text-rose-950">Total Costos Fijos Obligatorios:</span>
              <span class="font-mono text-base font-black text-rose-600">${window.db.formatMoney(totalFixed)}</span>
            </div>

            <div class="space-y-2">
              ${fixedItems.map(item => `
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 hover:bg-slate-100/80 transition">
                  <div class="min-w-0">
                    <div class="font-black text-slate-900 text-xs truncate">${item.name}</div>
                    <div class="flex items-center gap-1.5 mt-0.5">
                      <span class="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-slate-200 text-slate-700">${item.category}</span>
                      <span class="text-[10px] text-slate-400 font-semibold">• Vence: ${item.dueDate || '-'}</span>
                    </div>
                  </div>

                  <div class="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <div class="font-mono font-black text-slate-900 text-xs">${window.db.formatMoney(item.budgetAmount)}</div>
                      <span class="text-[9px] font-bold ${item.status === 'Pagado' ? 'text-emerald-600' : 'text-amber-600'}">${item.status}</span>
                    </div>
                    <button onclick="document.getElementById('fixed-costs-breakdown-modal').remove(); window.budget.openBudgetModal('${item.id}');" class="p-1.5 bg-white hover:bg-slate-200 rounded-lg text-slate-600 border border-slate-200 transition" title="Editar ítem">
                      <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
            <button type="button" onclick="document.getElementById('fixed-costs-breakdown-modal').remove(); window.budget.openBudgetModal();" class="px-3.5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5">
              <i data-lucide="plus" class="w-3.5 h-3.5 text-[#FFA841]"></i> Añadir Obligación Fija
            </button>
            <button type="button" onclick="document.getElementById('fixed-costs-breakdown-modal').remove()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  // --- 2. 👥 NÓMINA INTELIGENTE: SALARIOS POR DÍAS, FESTIVOS COLOMBIA & PAGOS SEMANALES ---
  renderPayrollSection() {
    const container = document.getElementById('budget-payroll-section-container');
    if (!container) return;

    const payroll = window.db.calculateMonthlyPayroll(this.selectedYear, this.selectedMonth);
    const cfg = window.db.getPayrollConfig();

    const html = `
      <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        
        <!-- Header Section -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl bg-[#742622]/10 text-[#742622] flex items-center justify-center border border-[#FFA841]/30 shrink-0">
              <i data-lucide="users" class="w-6 h-6"></i>
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h4 class="text-sm font-black text-[#230905]">Liquidación y Salarios del Personal (${payroll.monthName} ${payroll.year})</h4>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#FFA841]/20 text-[#742622]">
                  ${payroll.daysInMonth} Días Calendario
                </span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-slate-100 text-slate-600">
                  ${payroll.staffBreakdown.length} Trabajadores
                </span>
              </div>
              <p class="text-xs text-slate-400">Cálculo exacto por días trabajados, festivos oficiales de Colombia y sueldos semanales.</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button onclick="window.budget.openStaffModal()" class="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-black text-xs rounded-xl transition flex items-center gap-1.5 shadow-2xs">
              <i data-lucide="user-plus" class="w-4 h-4 text-emerald-700"></i> + Agregar Trabajador
            </button>

            <button onclick="window.budget.openHolidayModal()" class="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-2xs">
              <i data-lucide="calendar-heart" class="w-4 h-4 text-[#742622]"></i> Festivos (${payroll.counts.holidays})
            </button>

            <button onclick="window.budget.syncPayrollToBudget()" class="px-4 py-2 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition flex items-center gap-1.5 shadow-md border border-[#FFA841]/40">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-[#FFA841]"></i> Sincronizar Nómina con Presupuesto
            </button>
          </div>
        </div>

        <!-- Conditional Rules & Configuration (José & Cocina) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <!-- Card de José (Cocinero / Administrador) -->
          <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-lg bg-[#742622] text-white flex items-center justify-center text-xs font-black">J</span>
                <span class="text-xs font-black text-slate-800">Nómina de Cocina para José</span>
              </div>
              <span class="text-[11px] font-mono font-black ${cfg.joseChefPayrollActive && !cfg.hasOtherChef ? 'text-emerald-600' : 'text-slate-400'}">
                ${cfg.joseChefPayrollActive && !cfg.hasOtherChef ? '$ 200.000 / semana' : '$ 0 (Desactivada)'}
              </span>
            </div>
            
            <p class="text-[11px] text-slate-500 leading-relaxed">
              José es administrador y cocinero. Se liquidan <strong>$200.000 semanales</strong> (por cada domingo) siempre y cuando <em>no</em> haya otro cocinero contratado en nómina.
            </p>

            <div class="pt-1 flex items-center gap-4 flex-wrap text-xs">
              <label class="flex items-center gap-2 font-bold text-slate-700 cursor-pointer select-none">
                <input type="checkbox" ${cfg.joseChefPayrollActive ? 'checked' : ''} onchange="window.budget.toggleJoseChefPayroll(this.checked)" class="w-4 h-4 text-[#742622] rounded border-slate-300">
                <span>¿Pagar nómina de cocina a José?</span>
              </label>

              <label class="flex items-center gap-2 font-bold text-slate-700 cursor-pointer select-none">
                <input type="checkbox" ${cfg.hasOtherChef ? 'checked' : ''} onchange="window.budget.toggleOtherChef(this.checked)" class="w-4 h-4 text-rose-600 rounded border-slate-300">
                <span>¿Hay otro cocinero en nómina?</span>
              </label>
            </div>
          </div>

          <!-- Card de Resumen de Personal Activo -->
          <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-lg bg-[#FFA841] text-[#230905] flex items-center justify-center text-xs font-black">👥</span>
                <span class="text-xs font-black text-slate-800">Resumen de Colaboradores</span>
              </div>
              <button onclick="window.budget.openStaffModal()" class="text-[11px] font-black text-[#742622] hover:underline">
                + Configurar Personal
              </button>
            </div>

            <p class="text-[11px] text-slate-500 leading-relaxed">
              Puedes cambiar nombres, salarios por día/semana, días de asistencia y agregar turnos extras trabajados para este mes en particular.
            </p>

            <div class="pt-1 flex items-center justify-between text-xs text-slate-600 font-semibold">
              <span>Personal activo en nómina: <strong>${payroll.staffBreakdown.length}</strong></span>
              <span class="text-emerald-700 font-bold">Total Nómina: ${window.db.formatMoney(payroll.totalPayroll)}</span>
            </div>
          </div>

        </div>

        <!-- Días Festivos del Mes y Asignación de Meseras -->
        <div class="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-2.5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2 text-amber-950 font-black text-xs">
              <i data-lucide="calendar-check" class="w-4 h-4 text-amber-700"></i>
              <span>Festivos Oficiales en Colombia (${payroll.monthName} ${payroll.year}): ${payroll.holidays.length} festivos</span>
            </div>
            <span class="text-[10px] text-amber-900 font-bold">Abel trabaja todos los festivos ($45k) + 1 Mesera de apoyo</span>
          </div>

          ${payroll.holidays.length === 0 ? `
            <p class="text-xs text-slate-500 italic">No hay días festivos en el mes de ${payroll.monthName}.</p>
          ` : `
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
              ${payroll.holidays.map(h => `
                <div class="p-2.5 bg-white rounded-xl border border-amber-200 shadow-2xs space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-black text-slate-900">${h.date}</span>
                    <span class="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-100 text-amber-900">${h.dayName}</span>
                  </div>
                  <div class="text-[10px] font-bold text-slate-600 truncate">${h.name}</div>
                  
                  <div class="flex items-center justify-between pt-1 border-t border-slate-100">
                    <span class="text-[9px] font-bold text-slate-400">Mesera de turno:</span>
                    <select onchange="window.budget.assignHolidayWaitress('${h.date}', this.value)" class="text-[10px] font-black text-slate-800 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 outline-none">
                      <option value="Zury" ${h.assignedWaitress === 'Zury' ? 'selected' : ''}>Zury ($45k)</option>
                      <option value="Paula" ${h.assignedWaitress === 'Paula' ? 'selected' : ''}>Paula ($45k)</option>
                      <option value="Ambas" ${h.assignedWaitress === 'Ambas' ? 'selected' : ''}>Ambas ($90k)</option>
                      <option value="Ninguna" ${h.assignedWaitress === 'Ninguna' ? 'selected' : ''}>Ninguna</option>
                    </select>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- Tabla de Desglose de Salarios por Empleado -->
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-500 tracking-wider">
              <tr>
                <th class="p-3.5">Colaborador</th>
                <th class="p-3.5">Modalidad & Cargo</th>
                <th class="p-3.5 text-right">Tarifa Base</th>
                <th class="p-3.5 text-center">Días Ordinarios</th>
                <th class="p-3.5 text-center">Festivos Extra</th>
                <th class="p-3.5 text-center">Días Extras (+/-)</th>
                <th class="p-3.5 text-center">Total Unidades</th>
                <th class="p-3.5 text-right font-black text-[#742622]">Salario Total Mes</th>
                <th class="p-3.5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${payroll.staffBreakdown.map(staff => `
                <tr class="hover:bg-slate-50/80 transition ${!staff.rate ? 'opacity-50 bg-slate-50' : ''}">
                  <td class="p-3.5">
                    <div class="flex items-center gap-1.5">
                      <div class="font-black text-slate-900 text-xs">${staff.name}</div>
                      <button onclick="window.budget.openStaffModal('${staff.id}')" class="p-1 text-slate-400 hover:text-slate-700" title="Editar trabajador">
                        <i data-lucide="edit-2" class="w-3 h-3"></i>
                      </button>
                    </div>
                    <div class="text-[10px] text-slate-400">${staff.role}</div>
                  </td>

                  <td class="p-3.5">
                    <div class="text-xs font-semibold text-slate-700">${staff.type}</div>
                    <div class="text-[10px] text-slate-400 mt-0.5">${staff.notes}</div>
                  </td>

                  <td class="p-3.5 text-right font-mono font-bold text-slate-800">
                    ${staff.rate > 0 ? window.db.formatMoney(staff.rate) : '-'}
                  </td>

                  <td class="p-3.5 text-center font-bold text-slate-700">
                    ${staff.regularDays}
                  </td>

                  <td class="p-3.5 text-center font-bold text-amber-700">
                    ${staff.extraHolidays > 0 ? `+${staff.extraHolidays}` : '0'}
                  </td>

                  <td class="p-3.5 text-center font-bold">
                    <button onclick="window.budget.openStaffAdjustmentModal('${staff.id}', '${staff.name}')" class="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded-md text-[10px] font-mono transition text-slate-700" title="Ajustar días extras o bonificaciones para ${payroll.monthName}">
                      ${staff.extraManualDays !== 0 ? (staff.extraManualDays > 0 ? `+${staff.extraManualDays} d` : `${staff.extraManualDays} d`) : '0 d'}
                      ${staff.bonus !== 0 ? ` (${staff.bonus > 0 ? '+' : ''}${window.db.formatMoney(staff.bonus)})` : ''}
                      ✏️
                    </button>
                  </td>

                  <td class="p-3.5 text-center font-black text-slate-900">
                    <span class="px-2 py-0.5 bg-slate-100 rounded-md font-mono text-[11px]">
                      ${staff.totalUnits} ${staff.unitLabel}
                    </span>
                  </td>

                  <td class="p-3.5 text-right font-mono font-black text-sm text-[#742622]">
                    ${window.db.formatMoney(staff.totalAmount)}
                  </td>

                  <td class="p-3.5 text-center">
                    <div class="flex items-center justify-center gap-1">
                      ${staff.totalAmount > 0 ? `
                        <button onclick="window.budget.openStaffPayModal('${staff.id}', '${staff.name}', ${staff.totalAmount}, '${staff.role}')" class="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-lg transition border border-emerald-200" title="Registrar Pago">
                          💰 Pagar
                        </button>
                      ` : ''}
                      
                      <button onclick="window.budget.openStaffAdjustmentModal('${staff.id}', '${staff.name}')" class="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition" title="Ajustar días / turnos en ${payroll.monthName}">
                        <i data-lucide="sliders" class="w-3.5 h-3.5"></i>
                      </button>

                      <button onclick="window.budget.openStaffModal('${staff.id}')" class="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition" title="Editar trabajador">
                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                      </button>

                      ${!['staff_abel', 'staff_jose'].includes(staff.id) ? `
                        <button onclick="window.budget.deleteStaff('${staff.id}', '${staff.name}')" class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="Eliminar trabajador">
                          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                      ` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}

              <tr class="bg-amber-50/50 font-black text-xs border-t-2 border-slate-300">
                <td colspan="7" class="p-3.5 text-right uppercase text-slate-800 tracking-wider">
                  Total Nómina Proyectada (${payroll.monthName} ${payroll.year}):
                </td>
                <td class="p-3.5 text-right font-mono text-base font-black text-[#742622]">
                  ${window.db.formatMoney(payroll.totalPayroll)}
                </td>
                <td class="p-3.5 text-center">
                  <button onclick="window.budget.printPayrollSheet()" class="p-1.5 text-slate-600 hover:text-slate-900 bg-white rounded-lg border border-slate-300 shadow-2xs transition" title="Imprimir Desglose">
                    <i data-lucide="printer" class="w-4 h-4"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  // --- 👥 MODAL DE CREAR / EDITAR TRABAJADOR ---
  openStaffModal(staffId = null) {
    const isEdit = !!staffId;
    let staff = null;
    if (isEdit) {
      staff = window.db.getStaffList().find(s => s.id === staffId);
    }

    const workDays = staff ? (staff.workDays || []) : [4, 5, 6, 0];

    const modalHTML = `
      <div id="staff-form-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="${isEdit ? 'user-check' : 'user-plus'}" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">${isEdit ? 'Editar Colaborador' : 'Registrar Nuevo Colaborador en Nómina'}</h3>
                <span class="text-[10px] text-[#FFA841]">Configuración de salarios, turnos y festivos</span>
              </div>
            </div>
            <button onclick="document.getElementById('staff-form-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.budget.handleSaveStaff(event, '${staffId || ''}')" class="p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar text-xs">
            
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre Completo *</label>
                <input type="text" id="staff-name-input" required value="${isEdit ? staff.name : ''}" placeholder="Ej: Abel o Carlos" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Cargo / Rol *</label>
                <input type="text" id="staff-role-input" required value="${isEdit ? staff.role : 'Mesera / Atención'}" placeholder="Ej: Atención & Barra, Mesera, Cocinero" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Modalidad de Pago *</label>
                <select id="staff-paytype-input" onchange="window.budget.onStaffPaymentTypeChange(this.value)" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
                  <option value="daily" ${isEdit && staff.paymentType === 'daily' ? 'selected' : ''}>Diario por Turno (Ej: $45.000 / día)</option>
                  <option value="weekly" ${isEdit && staff.paymentType === 'weekly' ? 'selected' : ''}>Semanal por Domingo (Ej: $160.000 / sem)</option>
                  <option value="monthly" ${isEdit && staff.paymentType === 'monthly' ? 'selected' : ''}>Mensual Fijo</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Tarifa / Salario ($ COP) *</label>
                <input type="number" step="1000" id="staff-rate-input" required value="${isEdit ? staff.rate : 45000}" placeholder="45000" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-black text-rose-600 outline-none font-mono text-sm">
              </div>
            </div>

            <!-- Días Habituales de Trabajo (Para pago diario) -->
            <div id="staff-workdays-container" class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <span class="text-xs font-black text-slate-800 uppercase block">Días habituales de trabajo en la semana</span>
              
              <div class="grid grid-cols-4 gap-2 text-xs">
                ${[
                  { day: 4, name: 'Jueves' },
                  { day: 5, name: 'Viernes' },
                  { day: 6, name: 'Sábado' },
                  { day: 0, name: 'Domingo' },
                  { day: 1, name: 'Lunes' },
                  { day: 2, name: 'Martes' },
                  { day: 3, name: 'Miércoles' }
                ].map(d => `
                  <label class="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer select-none bg-white px-2 py-1.5 rounded-lg border border-slate-200">
                    <input type="checkbox" name="staff_workday" value="${d.day}" ${workDays.includes(d.day) ? 'checked' : ''} class="w-3.5 h-3.5 text-[#742622] rounded">
                    <span>${d.name}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <!-- Regla de Festivos -->
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Disponibilidad en Festivos de Colombia</label>
              <select id="staff-holiday-input" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
                <option value="assigned" ${isEdit && staff.workHolidays === 'assigned' ? 'selected' : ''}>Trabaja cuando es asignado/a en el calendario (Zury / Paula)</option>
                <option value="all" ${isEdit && staff.workHolidays === 'all' ? 'selected' : ''}>Trabaja TODOS los festivos automáticamente (Abel)</option>
                <option value="none" ${isEdit && staff.workHolidays === 'none' ? 'selected' : ''}>No trabaja festivos</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Notas / Observaciones</label>
              <input type="text" id="staff-notes-input" value="${isEdit ? (staff.notes || '') : ''}" placeholder="Ej: Disponible para turno extra fines de semana" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-700 outline-none">
            </div>

            <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('staff-form-modal').remove()" class="px-4 py-2 text-slate-600 font-bold bg-slate-100 hover:bg-slate-200 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-black rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> ${isEdit ? 'Actualizar Trabajador' : 'Guardar en Nómina'}
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  onStaffPaymentTypeChange(type) {
    const container = document.getElementById('staff-workdays-container');
    if (container) {
      container.style.display = (type === 'daily') ? 'block' : 'none';
    }
  }

  handleSaveStaff(e, staffId) {
    e.preventDefault();

    const name = document.getElementById('staff-name-input').value.trim();
    const role = document.getElementById('staff-role-input').value.trim();
    const paymentType = document.getElementById('staff-paytype-input').value;
    const rate = parseFloat(document.getElementById('staff-rate-input').value) || 0;
    const workHolidays = document.getElementById('staff-holiday-input').value;
    const notes = document.getElementById('staff-notes-input').value.trim();

    const checkboxes = document.querySelectorAll('input[name="staff_workday"]:checked');
    const workDays = Array.from(checkboxes).map(cb => parseInt(cb.value, 10));

    if (!name) return;

    if (staffId) {
      window.db.updateStaffMember(staffId, {
        name,
        role,
        paymentType,
        rate,
        workDays,
        workHolidays,
        notes
      });
      window.app.showToast(`Trabajador "${name}" actualizado. Nómina y presupuesto recalculados.`, 'success');
    } else {
      window.db.addStaffMember({
        name,
        role,
        paymentType,
        rate,
        workDays,
        workHolidays,
        notes
      });
      window.app.showToast(`Nuevo trabajador "${name}" agregado a la nómina.`, 'success');
    }

    const modal = document.getElementById('staff-form-modal');
    if (modal) modal.remove();

    this.render();
  }

  deleteStaff(staffId, staffName) {
    if (confirm(`¿Estás seguro de eliminar a "${staffName}" de la nómina?`)) {
      window.db.deleteStaffMember(staffId);
      window.app.showToast(`Trabajador "${staffName}" eliminado de la nómina`, 'info');
      this.render();
    }
  }

  // --- ➕ MODAL DE AJUSTE MENSUAL (DÍAS EXTRAS, BONOS O DEDUCCIONES) ---
  openStaffAdjustmentModal(staffId, staffName) {
    const monthStr = `${this.selectedYear}-${String(this.selectedMonth + 1).padStart(2, '0')}`;
    const monthName = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][this.selectedMonth];
    const staff = window.db.getStaffList().find(s => s.id === staffId);
    if (!staff) return;

    const currentAdj = (staff.adjustments && staff.adjustments[monthStr]) || { extraDays: 0, bonus: 0, notes: '' };

    const modalHTML = `
      <div id="staff-adjustment-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="sliders" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Ajuste de Liquidación (${monthName} ${this.selectedYear})</h3>
                <span class="text-[10px] text-[#FFA841]">${staffName} • ${staff.role}</span>
              </div>
            </div>
            <button onclick="document.getElementById('staff-adjustment-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.budget.handleSaveStaffAdjustment(event, '${staffId}')" class="p-6 space-y-4 text-xs">
            
            <div class="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-slate-700 leading-relaxed">
              Modifica los días trabajados o ingresa bonificaciones/deducciones puntuales exclusivamente para el mes de <strong>${monthName} ${this.selectedYear}</strong>.
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Días Extras Trabajados (+ / -)</label>
              <input type="number" step="1" id="adj-extra-days" value="${currentAdj.extraDays || 0}" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-black text-slate-900 outline-none text-base">
              <span class="text-[10px] text-slate-400 mt-1 block">Ejemplo: Escribe 1 si vino a un turno extra, o -1 si faltó a un turno.</span>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Bonificación / Ajuste en Dinero ($ COP)</label>
              <input type="number" step="1000" id="adj-bonus-amount" value="${currentAdj.bonus || 0}" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-black text-emerald-600 outline-none font-mono text-base">
              <span class="text-[10px] text-slate-400 mt-1 block">Monto adicional o descuento en pesos colombianos.</span>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Motivo / Justificación</label>
              <input type="text" id="adj-notes" value="${currentAdj.notes || ''}" placeholder="Ej: Apoyo extraordinario en evento privado o reemplazo" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 outline-none">
            </div>

            <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('staff-adjustment-modal').remove()" class="px-4 py-2 text-slate-600 font-bold bg-slate-100 hover:bg-slate-200 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-black rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> Aplicar Ajuste
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleSaveStaffAdjustment(e, staffId) {
    e.preventDefault();
    const monthStr = `${this.selectedYear}-${String(this.selectedMonth + 1).padStart(2, '0')}`;
    const extraDays = parseInt(document.getElementById('adj-extra-days').value, 10) || 0;
    const bonus = parseFloat(document.getElementById('adj-bonus-amount').value) || 0;
    const notes = document.getElementById('adj-notes').value.trim();

    window.db.setStaffMonthAdjustment(staffId, monthStr, { extraDays, bonus, notes });
    window.app.showToast('Ajuste de días y liquidación aplicado exitosamente', 'success');

    const modal = document.getElementById('staff-adjustment-modal');
    if (modal) modal.remove();

    this.render();
  }

  // --- HELPERS DE NÓMINA Y FESTIVOS ---
  toggleJoseChefPayroll(active) {
    const cfg = window.db.getPayrollConfig();
    cfg.joseChefPayrollActive = active;
    window.db.savePayrollConfig(cfg);
    window.app.showToast(active ? 'Nómina de cocina de José ($200k/sem) activada' : 'Nómina de cocina de José desactivada', 'info');
    this.render();
  }

  toggleOtherChef(hasOther) {
    const cfg = window.db.getPayrollConfig();
    cfg.hasOtherChef = hasOther;
    if (hasOther) {
      cfg.joseChefPayrollActive = false;
    }
    window.db.savePayrollConfig(cfg);
    window.app.showToast(hasOther ? 'Otro cocinero registrado: nómina de José pasa a $0' : 'Actualizado: Sin otro cocinero', 'info');
    this.render();
  }

  assignHolidayWaitress(dateStr, waitress) {
    const cfg = window.db.getPayrollConfig();
    if (!cfg.holidayWaitressAssignments) cfg.holidayWaitressAssignments = {};
    cfg.holidayWaitressAssignments[dateStr] = waitress;
    window.db.savePayrollConfig(cfg);
    window.app.showToast(`Festivo ${dateStr}: Asignada ${waitress}`, 'success');
    this.render();
  }

  syncPayrollToBudget() {
    const payroll = window.db.syncPayrollWithBudget(this.selectedYear, this.selectedMonth);
    window.app.showToast(`Nómina de ${payroll.monthName} (${window.db.formatMoney(payroll.totalPayroll)}) sincronizada con el presupuesto y punto de equilibrio`, 'success');
    this.render();
  }

  openHolidayModal() {
    const allHolidays = window.db.getColombianHolidays(this.selectedYear);
    const monthPrefix = `${this.selectedYear}-${String(this.selectedMonth + 1).padStart(2, '0')}`;
    const monthHolidays = allHolidays.filter(h => h.date.startsWith(monthPrefix));
    const monthName = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][this.selectedMonth];

    const modalHTML = `
      <div id="holiday-management-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="calendar-heart" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Festivos de Colombia • ${monthName} ${this.selectedYear}</h3>
                <span class="text-[10px] text-[#FFA841]">Ley Emiliani & Festivos Oficiales</span>
              </div>
            </div>
            <button onclick="document.getElementById('holiday-management-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar text-xs">
            <p class="text-slate-600 leading-relaxed">
              El sistema detecta automáticamente los festivos oficiales colombianos para el año ${this.selectedYear}. En los festivos trabaja <strong>Abel ($45.000)</strong> y una mesera asignada.
            </p>

            <div class="space-y-2">
              ${monthHolidays.length === 0 ? `
                <div class="p-4 bg-slate-50 rounded-2xl text-center text-slate-400">
                  No hay festivos en ${monthName}. Puedes agregar uno especial abajo si el bar abrirá de forma extraordinaria.
                </div>
              ` : monthHolidays.map(h => `
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                  <div>
                    <span class="font-black text-slate-900 block">${h.date} — ${h.name}</span>
                    <span class="text-[10px] text-slate-400 font-semibold">${h.type}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                    Oficial
                  </span>
                </div>
              `).join('')}
            </div>

            <!-- Formulario para Agregar Festivo Especial / Extraordinario -->
            <div class="p-4 bg-amber-50 rounded-2xl border border-amber-200 space-y-3">
              <span class="text-xs font-black text-amber-950 uppercase block">+ Agregar Festivo Especial / Día Extra</span>
              
              <div class="grid grid-cols-2 gap-2">
                <input type="date" id="new-holiday-date" value="${monthPrefix}-01" class="px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                <input type="text" id="new-holiday-name" placeholder="Nombre del día especial" class="px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs text-slate-800 outline-none">
              </div>

              <button type="button" onclick="window.budget.saveCustomHoliday()" class="w-full py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl transition shadow-sm">
                Guardar Día Especial
              </button>
            </div>
          </div>

          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('holiday-management-modal').remove()" class="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  saveCustomHoliday() {
    const dateInput = document.getElementById('new-holiday-date');
    const nameInput = document.getElementById('new-holiday-name');

    if (!dateInput || !dateInput.value) return;

    const cfg = window.db.getPayrollConfig();
    if (!cfg.customHolidays) cfg.customHolidays = {};

    cfg.customHolidays[dateInput.value] = {
      name: nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Festivo Especial',
      active: true
    };

    window.db.savePayrollConfig(cfg);
    window.app.showToast('Día festivo registrado correctamente', 'success');

    const modal = document.getElementById('holiday-management-modal');
    if (modal) modal.remove();

    this.render();
  }

  openStaffPayModal(staffId, staffName, amount, role) {
    const modalHTML = `
      <div id="staff-pay-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          
          <div class="p-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-white/20 text-white rounded-xl">
                <i data-lucide="badge-dollar-sign" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Pago de Salario / Nómina</h3>
                <span class="text-[10px] text-emerald-200">${staffName} • ${role}</span>
              </div>
            </div>
            <button onclick="document.getElementById('staff-pay-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.budget.handleSaveStaffPay(event, '${staffId}', '${staffName}')" class="p-6 space-y-4 text-xs">
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex justify-between items-center font-bold">
              <span class="text-slate-600">Total Proyectado del Mes:</span>
              <span class="font-mono text-base text-emerald-700">${window.db.formatMoney(amount)}</span>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto a Entregar ($ COP) *</label>
              <input type="number" step="1000" id="staff-pay-amount" required value="${amount}" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-black text-emerald-600 outline-none font-mono text-lg focus:ring-2 focus:ring-emerald-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Concepto / Periodo</label>
              <input type="text" id="staff-pay-concept" value="Pago Salario: ${staffName}" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Medio de Pago</label>
              <select id="staff-pay-method" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
                <option value="Efectivo">Efectivo (Caja del día)</option>
                <option value="Transferencia / Nequi">Transferencia / Nequi / Daviplata</option>
              </select>
            </div>

            <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <label class="flex items-center gap-2 font-bold text-amber-950 cursor-pointer">
                <input type="checkbox" id="staff-pay-create-expense" checked class="w-4 h-4 text-[#742622] rounded">
                <span>¿Registrar egreso en Gastos & Caja?</span>
              </label>
            </div>

            <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('staff-pay-modal').remove()" class="px-4 py-2 text-slate-600 font-bold bg-slate-100 hover:bg-slate-200 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4"></i> Confirmar Entrega
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleSaveStaffPay(e, staffId, staffName) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('staff-pay-amount').value) || 0;
    const concept = document.getElementById('staff-pay-concept').value.trim();
    const method = document.getElementById('staff-pay-method').value;
    const createExpense = document.getElementById('staff-pay-create-expense').checked;

    if (amount <= 0) {
      window.app.showToast('Ingresa un monto válido', 'warning');
      return;
    }

    if (createExpense) {
      window.db.addExpense({
        category: 'Sueldos & Personal',
        description: concept || `Pago Nómina: ${staffName}`,
        amount: amount,
        paymentMethod: method,
        supplier: staffName,
        receiptNumber: `NOM-${Date.now().toString().substring(7)}`,
        date: new Date().toISOString()
      });
    }

    window.app.showToast(`Pago de ${window.db.formatMoney(amount)} entregado a ${staffName}`, 'success');

    const modal = document.getElementById('staff-pay-modal');
    if (modal) modal.remove();

    if (window.expenses) window.expenses.render();
    if (window.cash) window.cash.render();
    if (window.reports) window.reports.render();
    this.render();
  }

  printPayrollSheet() {
    const payroll = window.db.calculateMonthlyPayroll(this.selectedYear, this.selectedMonth);

    const printWin = window.open('', '_blank');
    if (!printWin) {
      alert('Por favor permite ventanas emergentes para imprimir la liquidación de nómina.');
      return;
    }

    const printHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Sikki Gastro Bar — Liquidación de Nómina ${payroll.monthName} ${payroll.year}</title>
        <style>
          @page { size: letter; margin: 15mm; }
          body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #160503; margin: 0; padding: 20px; font-size: 13px; }
          .header { text-align: center; border-bottom: 2px solid #742622; padding-bottom: 15px; margin-bottom: 20px; }
          .title { font-size: 20px; font-weight: 900; color: #230905; margin: 0; }
          .subtitle { font-size: 13px; color: #742622; font-weight: bold; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th { background: #f4f1eb; border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 11px; text-transform: uppercase; }
          td { border: 1px solid #ddd; padding: 10px; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .total-row { background: #faf5eb; font-weight: bold; font-size: 14px; color: #742622; }
          .footer { margin-top: 40px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 40px; }
          .sign-box { border-top: 1px solid #333; padding-top: 5px; text-align: center; font-size: 11px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">SIKKI | GASTRO BAR</div>
          <div class="subtitle">PLANILLA Y LIQUIDACIÓN MENSUAL DE NÓMINA</div>
          <div style="font-size: 11px; color: #666; margin-top: 4px;">Periodo: <strong>${payroll.monthName} ${payroll.year} (${payroll.daysInMonth} días calendario)</strong></div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Colaborador</th>
              <th>Cargo</th>
              <th>Modalidad & Días</th>
              <th class="text-right">Tarifa Base</th>
              <th class="text-center">Días Reg.</th>
              <th class="text-center">Festivos</th>
              <th class="text-center">Días Extras</th>
              <th class="text-center">Total Días / Sem</th>
              <th class="text-right">Total Salario</th>
            </tr>
          </thead>
          <tbody>
            ${payroll.staffBreakdown.map(s => `
              <tr>
                <td><strong>${s.name}</strong></td>
                <td>${s.role}</td>
                <td>${s.type}</td>
                <td class="text-right font-mono">${window.db.formatMoney(s.rate)}</td>
                <td class="text-center">${s.regularDays}</td>
                <td class="text-center">${s.extraHolidays || 0}</td>
                <td class="text-center">${s.extraManualDays || 0} ${s.bonus ? `(+${window.db.formatMoney(s.bonus)})` : ''}</td>
                <td class="text-center"><strong>${s.totalUnits}</strong></td>
                <td class="text-right font-mono" style="font-weight: bold; color: #742622;">${window.db.formatMoney(s.totalAmount)}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="8" class="text-right">TOTAL NÓMINA A PAGAR EN ${payroll.monthName.toUpperCase()}:</td>
              <td class="text-right font-mono">${window.db.formatMoney(payroll.totalPayroll)}</td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top: 25px; padding: 12px; background: #faf9f6; border: 1px solid #ddd; border-radius: 8px; font-size: 11px;">
          <strong>Notas del Turno & Festivos:</strong> En ${payroll.monthName} se contabilizan ${payroll.counts.thursdays} jueves, ${payroll.counts.fridays} viernes, ${payroll.counts.saturdays} sábados, ${payroll.counts.sundays} domingos y ${payroll.counts.holidays} días festivos oficiales.
        </div>

        <div class="footer">
          <div class="sign-box">Firma Administrador (José Romero)</div>
          <div class="sign-box">Firma y Recibido Conforme</div>
        </div>

        <script>
          setTimeout(() => { window.print(); }, 600);
        <\/script>
      </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(printHTML);
    printWin.document.close();
  }

  // --- 3. 📊 KPIS DEL PRESUPUESTO MENSUAL ---
  renderBudgetKPIs() {
    const container = document.getElementById('budget-kpi-container');
    if (!container) return;

    const items = window.db.getBudgetItems();

    const totalBudget = items.reduce((acc, i) => acc + (i.budgetAmount || 0), 0);
    const totalPaid = items.reduce((acc, i) => acc + (i.paidAmount || 0), 0);
    const totalPending = Math.max(0, totalBudget - totalPaid);
    const overallProgress = totalBudget > 0 ? Math.min(100, Math.round((totalPaid / totalBudget) * 100)) : 0;

    const html = `
      <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Presupuestado del Mes</span>
          <h3 class="text-2xl font-black text-slate-900 mt-1 font-mono">${window.db.formatMoney(totalBudget)}</h3>
          <span class="text-[11px] font-semibold text-slate-500 mt-0.5 block">${items.length} obligaciones y metas</span>
        </div>
        <div class="w-13 h-13 bg-slate-100 text-slate-700 rounded-2xl flex items-center justify-center border border-slate-200 shrink-0">
          <i data-lucide="wallet" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Pagado / Ejecutado</span>
          <h3 class="text-2xl font-black text-emerald-600 mt-1 font-mono">${window.db.formatMoney(totalPaid)}</h3>
          <span class="text-[11px] font-semibold text-emerald-700 mt-0.5 block">${overallProgress}% del presupuesto cubierto</span>
        </div>
        <div class="w-13 h-13 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-200 shrink-0">
          <i data-lucide="check-circle-2" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Saldo Pendiente por Pagar</span>
          <h3 class="text-2xl font-black text-rose-600 mt-1 font-mono">${window.db.formatMoney(totalPending)}</h3>
          <span class="text-[11px] font-semibold text-rose-600 mt-0.5 block">Por liquidar este mes</span>
        </div>
        <div class="w-13 h-13 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center border border-rose-200 shrink-0">
          <i data-lucide="clock" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Avance Global de Cumplimiento</span>
          <h3 class="text-2xl font-black text-[#742622] mt-1 font-mono">${overallProgress}%</h3>
          <div class="w-32 bg-slate-100 h-2 rounded-full mt-1.5 overflow-hidden border border-slate-200">
            <div class="bg-[#742622] h-full rounded-full transition-all duration-1000" style="width: ${overallProgress}%"></div>
          </div>
        </div>
        <div class="w-13 h-13 bg-[#742622]/10 text-[#742622] rounded-2xl flex items-center justify-center border border-[#FFA841]/30 shrink-0">
          <i data-lucide="trending-up" class="w-6 h-6"></i>
        </div>
      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  // --- 4. 📈 BARRAS DE PROGRESO POR CATEGORÍA DINÁMICA ---
  renderCategoryProgressBars() {
    const container = document.getElementById('budget-category-progress-container');
    if (!container) return;

    const items = window.db.getBudgetItems();
    const categories = window.db.getBudgetCategories();

    const colorMaps = {
      rose: { bar: 'bg-rose-500', text: 'text-rose-600', bg: 'bg-rose-50', badge: 'bg-rose-100 text-rose-800' },
      amber: { bar: 'bg-[#FFA841]', text: 'text-amber-800', bg: 'bg-amber-50', badge: 'bg-amber-100 text-amber-900' },
      blue: { bar: 'bg-blue-500', text: 'text-blue-600', bg: 'bg-blue-50', badge: 'bg-blue-100 text-blue-800' },
      emerald: { bar: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50', badge: 'bg-emerald-100 text-emerald-800' },
      purple: { bar: 'bg-purple-500', text: 'text-purple-600', bg: 'bg-purple-50', badge: 'bg-purple-100 text-purple-800' },
      indigo: { bar: 'bg-indigo-500', text: 'text-indigo-600', bg: 'bg-indigo-50', badge: 'bg-indigo-100 text-indigo-800' }
    };

    const html = `
      <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div class="flex items-center gap-2">
              <h4 class="text-xs font-black uppercase tracking-wider text-[#230905]">Progreso de Ejecución por Categoría</h4>
              <span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-slate-100 text-slate-600">${categories.length} Categorías</span>
            </div>
            <p class="text-[11px] text-slate-400">Seguimiento de cumplimiento presupuestario en $ COP para ${['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][this.selectedMonth]} ${this.selectedYear}</p>
          </div>
          
          <button onclick="window.budget.openCategoriesModal()" class="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition flex items-center gap-1.5 self-start sm:self-auto">
            <i data-lucide="settings-2" class="w-3.5 h-3.5 text-[#742622]"></i> Personalizar Categorías
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${categories.map(cat => {
            const catItems = items.filter(i => i.category === cat.name);
            const budget = catItems.reduce((a, i) => a + (i.budgetAmount || 0), 0);
            const paid = catItems.reduce((a, i) => a + (i.paidAmount || 0), 0);
            const pct = budget > 0 ? Math.min(100, Math.round((paid / budget) * 100)) : 0;
            const cMap = colorMaps[cat.color] || colorMaps.amber;

            return `
              <div class="p-4 ${cMap.bg}/60 border border-slate-200 rounded-2xl space-y-2.5 flex flex-col justify-between">
                <div>
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <i data-lucide="${cat.icon || 'tag'}" class="w-4 h-4 ${cMap.text} shrink-0"></i>
                      <span class="text-xs font-black text-slate-800 truncate" title="${cat.label || cat.name}">${cat.name}</span>
                    </div>
                    <span class="text-xs font-black font-mono ${cMap.text} shrink-0">${pct}%</span>
                  </div>

                  <div class="mt-1 flex items-center gap-1.5">
                    <span class="px-1.5 py-0.2 rounded text-[9px] font-bold ${cat.isFixedCost ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600'}">
                      ${cat.isFixedCost ? '🏢 Costo Fijo (Break-Even)' : '📦 Variable / Inversión'}
                    </span>
                    <span class="text-[10px] text-slate-400 font-semibold">• ${catItems.length} ítems</span>
                  </div>
                </div>

                <div class="space-y-1.5 pt-1">
                  <div class="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
                    <div class="${cMap.bar} h-full rounded-full transition-all duration-1000" style="width: ${pct}%"></div>
                  </div>

                  <div class="flex justify-between text-[10px] font-semibold text-slate-600">
                    <span>Pagado: <strong class="text-slate-900 font-mono">${window.db.formatMoney(paid)}</strong></span>
                    <span>Meta: <strong class="text-slate-900 font-mono">${window.db.formatMoney(budget)}</strong></span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  // --- 5. 📋 TABLA DETALLADA DE ÍTEMS Y OBLIGACIONES ---
  renderTable() {
    const container = document.getElementById('budget-table-container');
    if (!container) return;

    let items = window.db.getBudgetItems();
    const categories = window.db.getBudgetCategories();

    // Sincronizar select de filtro de categorías
    const catFilterEl = document.getElementById('budget-category-filter');
    if (catFilterEl && catFilterEl.options.length <= 5) {
      const currentVal = this.selectedCategory;
      catFilterEl.innerHTML = `
        <option value="all">Todas las Categorías (${categories.length})</option>
        ${categories.map(c => `<option value="${c.name}" ${currentVal === c.name ? 'selected' : ''}>${c.name} ${c.isFixedCost ? '(Fijo)' : ''}</option>`).join('')}
      `;
    }

    if (this.selectedCategory !== 'all') {
      items = items.filter(i => i.category === this.selectedCategory);
    }

    if (this.selectedStatus !== 'all') {
      items = items.filter(i => i.status === this.selectedStatus);
    }

    if (this.searchQuery) {
      items = items.filter(i => 
        (i.name && i.name.toLowerCase().includes(this.searchQuery)) ||
        (i.notes && i.notes.toLowerCase().includes(this.searchQuery))
      );
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div class="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <i data-lucide="inbox" class="w-6 h-6"></i>
          </div>
          <h4 class="text-sm font-bold text-slate-700">No se encontraron ítems presupuestarios</h4>
          <p class="text-xs text-slate-400 max-w-sm mx-auto">No hay obligaciones o compras que coincidan con los filtros seleccionados.</p>
          <button onclick="window.budget.openBudgetModal()" class="px-4 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl shadow-md transition">
            + Añadir Obligación / Gasto del Mes
          </button>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    const html = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-500 tracking-wider">
              <tr>
                <th class="p-4">Concepto / Obligación</th>
                <th class="p-4">Categoría & Tipo</th>
                <th class="p-4 text-right">Presupuestado</th>
                <th class="p-4 text-right">Pagado / Abonado</th>
                <th class="p-4 text-right">Saldo Pendiente</th>
                <th class="p-4 text-center">Progreso</th>
                <th class="p-4 text-center">Fecha Límite</th>
                <th class="p-4 text-center">Estado</th>
                <th class="p-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${items.map(item => {
                const budget = Number(item.budgetAmount) || 0;
                const paid = Number(item.paidAmount) || 0;
                const pending = Math.max(0, budget - paid);
                const pct = budget > 0 ? Math.min(100, Math.round((paid / budget) * 100)) : 0;

                const statusStyles = {
                  'Pagado': 'bg-emerald-100 text-emerald-800 border-emerald-200',
                  'Parcial': 'bg-amber-100 text-amber-800 border-amber-200',
                  'Pendiente': 'bg-rose-100 text-rose-800 border-rose-200'
                };
                const stClass = statusStyles[item.status] || statusStyles['Pendiente'];

                return `
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="p-4">
                      <div class="font-bold text-slate-900 text-xs">${item.name}</div>
                      ${item.notes ? `<div class="text-[10px] text-slate-400 mt-0.5">${item.notes}</div>` : ''}
                    </td>

                    <td class="p-4">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-200">
                          ${item.category}
                        </span>
                        ${item.isFixedCost ? `
                          <span class="px-1.5 py-0.2 rounded text-[9px] font-black bg-rose-100 text-rose-800" title="Costo Fijo (Incluido en Punto de Equilibrio)">
                            Fijo
                          </span>
                        ` : ''}
                      </div>
                    </td>

                    <td class="p-4 text-right font-mono font-bold text-slate-900">
                      ${window.db.formatMoney(budget)}
                    </td>

                    <td class="p-4 text-right font-mono font-bold text-emerald-600">
                      ${window.db.formatMoney(paid)}
                    </td>

                    <td class="p-4 text-right font-mono font-bold ${pending > 0 ? 'text-rose-600' : 'text-slate-400'}">
                      ${window.db.formatMoney(pending)}
                    </td>

                    <td class="p-4 text-center">
                      <div class="flex items-center gap-2 justify-center">
                        <div class="w-16 bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div class="h-full rounded-full transition-all ${pct >= 100 ? 'bg-emerald-500' : 'bg-[#FFA841]'}" style="width: ${pct}%"></div>
                        </div>
                        <span class="font-mono text-[10px] font-bold text-slate-700">${pct}%</span>
                      </div>
                    </td>

                    <td class="p-4 text-center font-semibold text-slate-600">
                      ${item.dueDate || '-'}
                    </td>

                    <td class="p-4 text-center">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black border ${stClass}">
                        ${item.status}
                      </span>
                    </td>

                    <td class="p-4 text-center">
                      <div class="flex items-center justify-center gap-1">
                        ${item.status !== 'Pagado' ? `
                          <button onclick="window.budget.openPaymentModal('${item.id}')" class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition" title="Registrar Pago / Abono">
                            <i data-lucide="plus-circle" class="w-4 h-4"></i>
                          </button>
                        ` : ''}
                        
                        <button onclick="window.budget.openBudgetModal('${item.id}')" class="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition" title="Editar">
                          <i data-lucide="edit-2" class="w-4 h-4"></i>
                        </button>

                        <button onclick="window.budget.confirmDelete('${item.id}', '${item.name}')" class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="Eliminar">
                          <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  // --- 6. 🏷️ GESTIÓN COMPLETA DE CATEGORÍAS (AGREGAR, EDITAR, COSTOS FIJOS) ---
  openCategoriesModal() {
    const categories = window.db.getBudgetCategories();

    const modalHTML = `
      <div id="budget-categories-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-xl w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="tags" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Gestionar Categorías de Presupuesto</h3>
                <span class="text-[10px] text-[#FFA841]">Costos Fijos, Insumos, Proveedores & Proyectos</span>
              </div>
            </div>
            <button onclick="document.getElementById('budget-categories-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-5 overflow-y-auto flex-1 custom-scrollbar text-xs">
            
            <!-- Formulario para Crear / Editar Categoría -->
            <form onsubmit="window.budget.handleSaveCategory(event)" class="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-3">
              <span class="text-xs font-black text-amber-950 uppercase block">+ Agregar Nueva Categoría de Gasto / Obligación</span>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">Nombre de la Categoría *</label>
                  <input type="text" id="new-cat-name" required placeholder="Ej: Insumos de Barra & Cervezas" class="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-900 outline-none">
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">Color de la Barra</label>
                  <select id="new-cat-color" class="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                    <option value="amber">Ámbar Fuego (Insumos / Barra)</option>
                    <option value="rose">Rosa / Rojo (Costos Fijos / Arriendos)</option>
                    <option value="blue">Azul (Proyectos & Equipos)</option>
                    <option value="emerald">Verde Esmeralda (Ahorro / Fondos)</option>
                    <option value="purple">Púrpura (Mantenimiento / Reparaciones)</option>
                    <option value="indigo">Índigo (Servicios & Publicidad)</option>
                  </select>
                </div>
              </div>

              <div class="p-2.5 bg-white border border-amber-200 rounded-xl">
                <label class="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input type="checkbox" id="new-cat-fixed" class="w-4 h-4 text-[#742622] rounded border-slate-300">
                  <span>¿Es un Costo Fijo Mensual? (Afecta y recalcula el Punto de Equilibrio)</span>
                </label>
              </div>

              <button type="submit" class="w-full py-2 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition shadow-sm flex items-center justify-center gap-1.5">
                <i data-lucide="plus" class="w-4 h-4 text-[#FFA841]"></i> Guardar Categoría
              </button>
            </form>

            <!-- Lista de Categorías Existentes -->
            <div class="space-y-2">
              <span class="text-xs font-black text-slate-700 uppercase block">Categorías Registradas (${categories.length})</span>
              
              <div class="space-y-2">
                ${categories.map(cat => `
                  <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="p-2 rounded-xl bg-white border border-slate-200 text-[#742622] shrink-0">
                        <i data-lucide="${cat.icon || 'tag'}" class="w-4 h-4"></i>
                      </span>
                      <div class="min-w-0">
                        <span class="font-black text-slate-900 text-xs block truncate">${cat.name}</span>
                        <span class="text-[10px] ${cat.isFixedCost ? 'text-rose-600 font-bold' : 'text-slate-400 font-semibold'}">
                          ${cat.isFixedCost ? '🏢 Costo Fijo (Punto de Equilibrio)' : '📦 Costo Variable / Inversión'}
                        </span>
                      </div>
                    </div>

                    <div class="flex items-center gap-1 shrink-0">
                      <button type="button" onclick="window.budget.toggleCategoryFixedCost('${cat.id}')" class="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 transition" title="Cambiar si es costo fijo o variable">
                        ${cat.isFixedCost ? 'Quitar Fijo' : 'Hacer Fijo'}
                      </button>
                      <button type="button" onclick="window.budget.deleteCategory('${cat.id}', '${cat.name}')" class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="Eliminar Categoría">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

          </div>

          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('budget-categories-modal').remove()" class="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition">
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
    const name = document.getElementById('new-cat-name').value.trim();
    const color = document.getElementById('new-cat-color').value;
    const isFixedCost = document.getElementById('new-cat-fixed').checked;

    if (!name) return;

    window.db.addBudgetCategory({
      name,
      label: name,
      color,
      isFixedCost,
      icon: isFixedCost ? 'building' : 'shopping-cart'
    });

    window.app.showToast(`Categoría "${name}" agregada exitosamente`, 'success');

    const modal = document.getElementById('budget-categories-modal');
    if (modal) modal.remove();

    this.render();
  }

  toggleCategoryFixedCost(catId) {
    const cats = window.db.getBudgetCategories();
    const cat = cats.find(c => c.id === catId);
    if (!cat) return;

    cat.isFixedCost = !cat.isFixedCost;
    window.db.saveBudgetCategories(cats);
    window.app.showToast(`Categoría "${cat.name}" ahora es ${cat.isFixedCost ? 'Costo Fijo' : 'Costo Variable'}`, 'info');

    const modal = document.getElementById('budget-categories-modal');
    if (modal) modal.remove();

    this.render();
  }

  deleteCategory(catId, catName) {
    if (confirm(`¿Eliminar la categoría "${catName}"?`)) {
      window.db.deleteBudgetCategory(catId);
      window.app.showToast(`Categoría "${catName}" eliminada`, 'info');

      const modal = document.getElementById('budget-categories-modal');
      if (modal) modal.remove();

      this.render();
    }
  }

  // --- 7. MODAL DE CREAR / EDITAR ÍTEM PRESUPUESTARIO CON ESTIMADOR ---
  openBudgetModal(itemId = null) {
    const isEdit = !!itemId;
    let item = null;
    if (isEdit) {
      item = window.db.getBudgetItems().find(i => i.id === itemId);
    }

    const categories = window.db.getBudgetCategories();
    const priorities = ['Alta', 'Media', 'Baja'];

    const modalHTML = `
      <div id="budget-item-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="${isEdit ? 'edit-3' : 'target'}" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">${isEdit ? 'Editar Obligación / Gasto' : 'Añadir Obligación / Gasto al Presupuesto'}</h3>
                <span class="text-[10px] text-[#FFA841]">Actualiza el presupuesto y punto de equilibrio al instante</span>
              </div>
            </div>
            <button onclick="document.getElementById('budget-item-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.budget.handleSaveItem(event, '${itemId || ''}')" class="p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar text-xs">
            
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Concepto / Obligación / Compra *</label>
              <input type="text" id="bud-name" required value="${isEdit ? item.name : ''}" placeholder="Ej: Arriendo Local, Insumos Carnes Semana 2 o Reparación Freidora" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#FFA841] outline-none font-bold text-slate-900">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="text-xs font-bold text-slate-700 uppercase">Categoría *</label>
                  <button type="button" onclick="window.budget.openCategoriesModal()" class="text-[10px] text-[#742622] font-black hover:underline">
                    + Editar
                  </button>
                </div>
                <select id="bud-category" onchange="window.budget.onCategoryChanged(this.value)" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
                  ${categories.map(c => `<option value="${c.name}" ${isEdit && item.category === c.name ? 'selected' : ''}>${c.name} ${c.isFixedCost ? '(Fijo)' : ''}</option>`).join('')}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Prioridad</label>
                <select id="bud-priority" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
                  ${priorities.map(p => `<option value="${p}" ${isEdit && item.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="text-xs font-bold text-slate-700 uppercase">Monto ($ COP) *</label>
                  <button type="button" onclick="window.budget.suggestIngredientBudget()" class="text-[10px] text-amber-800 font-bold hover:underline" title="Calcular estimación del 32% de tus ventas">
                    💡 Sugerir (32%)
                  </button>
                </div>
                <input type="number" step="1000" id="bud-budget-amount" required value="${isEdit ? item.budgetAmount : ''}" placeholder="0" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-black text-rose-600 outline-none font-mono text-sm">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Pagado / Abonado ($ COP)</label>
                <input type="number" step="1000" id="bud-paid-amount" value="${isEdit ? item.paidAmount : '0'}" placeholder="0" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-black text-emerald-600 outline-none font-mono text-sm">
              </div>
            </div>

            <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <label class="flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input type="checkbox" id="bud-is-fixed" ${isEdit ? (item.isFixedCost ? 'checked' : '') : 'checked'} class="w-4 h-4 text-[#742622] rounded border-slate-300">
                <span>¿Contar como Costo Fijo? (Recalcula la meta del Punto de Equilibrio)</span>
              </label>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Límite / Día del Mes</label>
              <input type="date" id="bud-due-date" value="${isEdit ? (item.dueDate || '') : new Date().toISOString().split('T')[0]}" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones / Proveedor / Factura</label>
              <input type="text" id="bud-notes" value="${isEdit ? (item.notes || '') : ''}" placeholder="Ej: Pago quincenal de carnes, Factura #2034" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-700 outline-none">
            </div>

            <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('budget-item-modal').remove()" class="px-4 py-2 text-slate-600 font-bold bg-slate-100 hover:bg-slate-200 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-black rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> ${isEdit ? 'Actualizar Presupuesto' : 'Guardar y Recalcular'}
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  onCategoryChanged(catName) {
    const cats = window.db.getBudgetCategories();
    const matched = cats.find(c => c.name === catName);
    const fixedCheck = document.getElementById('bud-is-fixed');
    if (fixedCheck && matched) {
      fixedCheck.checked = Boolean(matched.isFixedCost);
    }
  }

  suggestIngredientBudget() {
    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const monthStr = `${this.selectedYear}-${String(this.selectedMonth + 1).padStart(2, '0')}`;
    const monthSales = sales
      .filter(s => s.date && s.date.startsWith(monthStr))
      .reduce((acc, s) => acc + (s.total || 0), 0);

    // Si no hay ventas registradas aún en el mes, usar una base estimada de $10.000.000 COP
    const baseSales = monthSales > 0 ? monthSales : 10000000;
    const suggested = Math.round(baseSales * 0.32);

    const amountInput = document.getElementById('bud-budget-amount');
    if (amountInput) {
      amountInput.value = suggested;
      window.app.showToast(`Inversión sugerida en insumos: ${window.db.formatMoney(suggested)} (32% de ventas base de ${window.db.formatMoney(baseSales)})`, 'info');
    }
  }

  handleSaveItem(e, itemId) {
    e.preventDefault();

    const name = document.getElementById('bud-name').value.trim();
    const category = document.getElementById('bud-category').value;
    const priority = document.getElementById('bud-priority').value;
    const budgetAmount = parseFloat(document.getElementById('bud-budget-amount').value) || 0;
    const paidAmount = parseFloat(document.getElementById('bud-paid-amount').value) || 0;
    const isFixedCost = document.getElementById('bud-is-fixed').checked;
    const dueDate = document.getElementById('bud-due-date').value;
    const notes = document.getElementById('bud-notes').value.trim();

    if (itemId) {
      window.db.updateBudgetItem(itemId, {
        name,
        category,
        priority,
        isFixedCost,
        budgetAmount,
        paidAmount,
        dueDate,
        notes
      });
      window.app.showToast('Obligación actualizada. El presupuesto y punto de equilibrio se recalcularon inmediatamente.', 'success');
    } else {
      window.db.addBudgetItem({
        name,
        category,
        priority,
        isFixedCost,
        budgetAmount,
        paidAmount,
        dueDate,
        notes
      });
      window.app.showToast('Nueva obligación añadida. El presupuesto y punto de equilibrio se recalcularon inmediatamente.', 'success');
    }

    const modal = document.getElementById('budget-item-modal');
    if (modal) modal.remove();

    this.render();
  }

  // --- 8. MODAL DE REGISTRO RÁPIDO DE ABONO / PAGO ---
  openPaymentModal(itemId) {
    const item = window.db.getBudgetItems().find(i => i.id === itemId);
    if (!item) return;

    const pending = Math.max(0, item.budgetAmount - item.paidAmount);

    const modalHTML = `
      <div id="budget-payment-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          
          <div class="p-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-white/20 text-white rounded-xl">
                <i data-lucide="badge-dollar-sign" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Registrar Pago / Abono</h3>
                <span class="text-[10px] text-emerald-200">${item.name}</span>
              </div>
            </div>
            <button onclick="document.getElementById('budget-payment-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.budget.handleSavePayment(event, '${item.id}')" class="p-6 space-y-4 text-xs">
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
              <div class="flex justify-between font-bold text-slate-600">
                <span>Presupuesto Total:</span>
                <span class="font-mono text-slate-900">${window.db.formatMoney(item.budgetAmount)}</span>
              </div>
              <div class="flex justify-between font-bold text-emerald-700">
                <span>Ya Abonado:</span>
                <span class="font-mono">${window.db.formatMoney(item.paidAmount)}</span>
              </div>
              <div class="flex justify-between font-black text-rose-600 pt-1 border-t border-slate-200">
                <span>Saldo Pendiente:</span>
                <span class="font-mono">${window.db.formatMoney(pending)}</span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto a Pagar / Abonar ($ COP) *</label>
              <input type="number" step="1000" id="bud-pay-amount" required value="${pending}" max="${pending}" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl font-black text-emerald-600 outline-none font-mono text-lg focus:ring-2 focus:ring-emerald-500">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Medio de Pago *</label>
              <select id="bud-pay-method" class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 outline-none">
                <option value="Efectivo">Efectivo (Caja)</option>
                <option value="Transferencia / Nequi">Transferencia / Nequi / Daviplata</option>
                <option value="Tarjeta">Tarjeta Débito / Crédito</option>
              </select>
            </div>

            <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <label class="flex items-center gap-2 font-bold text-amber-950 cursor-pointer">
                <input type="checkbox" id="bud-pay-create-expense" checked class="w-4 h-4 text-[#742622] rounded">
                <span>¿Registrar también este egreso en el Módulo de Gastos & Caja?</span>
              </label>
            </div>

            <div class="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('budget-payment-modal').remove()" class="px-4 py-2 text-slate-600 font-bold bg-slate-100 hover:bg-slate-200 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4"></i> Confirmar Pago
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleSavePayment(e, itemId) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('bud-pay-amount').value) || 0;
    const method = document.getElementById('bud-pay-method').value;
    const createExpense = document.getElementById('bud-pay-create-expense').checked;

    if (amount <= 0) {
      window.app.showToast('Ingresa un monto válido mayor a $ 0', 'warning');
      return;
    }

    window.db.recordBudgetPayment(itemId, amount, method, createExpense);
    window.app.showToast(`Pago de ${window.db.formatMoney(amount)} registrado exitosamente`, 'success');

    const modal = document.getElementById('budget-payment-modal');
    if (modal) modal.remove();

    this.render();
    if (createExpense) {
      if (window.expenses) window.expenses.render();
      if (window.cash) window.cash.render();
      if (window.reports) window.reports.render();
    }
  }

  confirmDelete(itemId, itemName) {
    if (confirm(`¿Estás seguro de eliminar "${itemName}" del presupuesto mensual?`)) {
      window.db.deleteBudgetItem(itemId);
      window.app.showToast(`Ítem "${itemName}" eliminado`, 'info');
      this.render();
    }
  }
}

// Global Budget instance
window.budget = new SikiBudget();