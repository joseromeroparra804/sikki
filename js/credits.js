/**
 * Sikki | Gastro Bar - Customer Credits & Accounts Receivable Module (Créditos & Cobranzas)
 * "Nacidos del fuego, hechos para el antojo."
 */

class SikiCredits {
  constructor() {
    this.searchQuery = '';
    this.statusFilter = 'all'; // 'all', 'Pendiente', 'Abonado', 'Pagado', 'this_week'
  }

  init() {
    this.bindEvents();
    this.render();
  }

  bindEvents() {
    const searchInput = document.getElementById('credits-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderTable();
      });
    }

    const statusFilter = document.getElementById('credits-status-filter');
    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => {
        this.statusFilter = e.target.value;
        this.renderTable();
      });
    }
  }

  render() {
    this.renderWeeklyAlert();
    this.renderSummaryCards();
    this.renderTable();
  }

  // --- 1. ALERTA SEMANAL DE COBROS PRÓXIMOS ---
  renderWeeklyAlert() {
    const container = document.getElementById('credits-weekly-alert-container');
    if (!container) return;

    const credits = window.db.getCredits();
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const in7Days = new Date();
    in7Days.setDate(in7Days.getDate() + 7);
    const in7DaysStr = in7Days.toISOString().split('T')[0];

    // Credits due within the next 7 days that are not fully paid
    const upcomingCredits = credits.filter(c => {
      const remaining = Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0));
      if (remaining <= 0) return false;
      return c.dueDate && c.dueDate >= todayStr && c.dueDate <= in7DaysStr;
    });

    const overdueCredits = credits.filter(c => {
      const remaining = Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0));
      if (remaining <= 0) return false;
      return c.dueDate && c.dueDate < todayStr;
    });

    if (upcomingCredits.length === 0 && overdueCredits.length === 0) {
      container.innerHTML = `
        <div class="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between text-xs">
          <div class="flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <i data-lucide="shield-check" class="w-4 h-4"></i>
            </span>
            <div>
              <h5 class="font-black text-emerald-950">Cartera al Día & Sin Cobros Urgentes</h5>
              <span class="text-emerald-700 font-semibold">No tienes facturas vencidas ni compromisos de pago en riesgo para los próximos 7 días.</span>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">Al Día</span>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    const totalUpcomingAmount = upcomingCredits.reduce((a, c) => a + Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0)), 0);
    const totalOverdueAmount = overdueCredits.reduce((a, c) => a + Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0)), 0);

    let html = `
      <div class="p-4 bg-gradient-to-r from-amber-500/15 via-[#FFA841]/20 to-[#742622]/15 border border-[#FFA841]/40 rounded-3xl space-y-2 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="p-2 bg-[#742622] text-[#FFA841] rounded-2xl shadow-xs">
              <i data-lucide="bell-ring" class="w-5 h-5 animate-bounce"></i>
            </span>
            <div>
              <h4 class="text-xs font-black text-[#230905] uppercase tracking-wide">
                Recordatorio Semanal de Cobranzas a Clientes
              </h4>
              <p class="text-[11px] text-slate-600">
                Tienes <strong>${upcomingCredits.length} factura(s)</strong> por cobrar en los próximos 7 días (<strong class="text-[#742622]">${window.db.formatMoney(totalUpcomingAmount)}</strong>)
                ${overdueCredits.length > 0 ? ` y <strong class="text-rose-600">${overdueCredits.length} vencida(s)</strong> (${window.db.formatMoney(totalOverdueAmount)})` : ''}.
              </p>
            </div>
          </div>
          <button onclick="window.credits.filterThisWeek()" class="px-3.5 py-1.5 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 self-start">
            <i data-lucide="filter" class="w-3.5 h-3.5 text-[#FFA841]"></i> Ver Facturas de la Semana
          </button>
        </div>
      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  filterThisWeek() {
    this.statusFilter = 'this_week';
    const filterSelect = document.getElementById('credits-status-filter');
    if (filterSelect) filterSelect.value = 'this_week';
    this.renderTable();
  }

  // --- 2. TARJETAS KPI DE CARTERA ---
  renderSummaryCards() {
    const container = document.getElementById('credits-summary-cards');
    if (!container) return;

    const credits = window.db.getCredits();
    const todayStr = new Date().toISOString().split('T')[0];

    const in7Days = new Date();
    in7Days.setDate(in7Days.getDate() + 7);
    const in7DaysStr = in7Days.toISOString().split('T')[0];

    const totalReceivable = credits.reduce((a, c) => a + Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0)), 0);
    const totalRecovered = credits.reduce((a, c) => a + (c.paidAmount || 0), 0);
    const activeDebtors = credits.filter(c => (c.totalAmount || 0) - (c.paidAmount || 0) > 0).length;

    const thisWeekDueAmount = credits.filter(c => {
      const rem = Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0));
      return rem > 0 && c.dueDate && c.dueDate <= in7DaysStr;
    }).reduce((a, c) => a + Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0)), 0);

    container.innerHTML = `
      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total por Cobrar (Cartera)</span>
          <h3 class="text-2xl font-black text-rose-600 mt-1">${window.db.formatMoney(totalReceivable)}</h3>
          <span class="text-[11px] font-semibold text-slate-400 mt-0.5 block">Saldo pendiente de clientes</span>
        </div>
        <div class="w-13 h-13 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center border border-rose-200 shrink-0">
          <i data-lucide="wallet-cards" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Recuperado / Abonos</span>
          <h3 class="text-2xl font-black text-emerald-600 mt-1">${window.db.formatMoney(totalRecovered)}</h3>
          <span class="text-[11px] font-semibold text-emerald-600 mt-0.5 block">Dinero recaudado con éxito</span>
        </div>
        <div class="w-13 h-13 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-200 shrink-0">
          <i data-lucide="hand-coins" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Clientes con Saldo</span>
          <h3 class="text-2xl font-black text-[#230905] mt-1">${activeDebtors} personas</h3>
          <span class="text-[11px] font-semibold text-slate-400 mt-0.5 block">Cuentas activas en cobranza</span>
        </div>
        <div class="w-13 h-13 bg-[#742622]/10 text-[#742622] rounded-2xl flex items-center justify-center border border-[#742622]/20 shrink-0">
          <i data-lucide="users" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Cobros de Esta Semana</span>
          <h3 class="text-2xl font-black text-amber-700 mt-1">${window.db.formatMoney(thisWeekDueAmount)}</h3>
          <span class="text-[11px] font-semibold text-amber-800 mt-0.5 block">Compromisos a vencer</span>
        </div>
        <div class="w-13 h-13 bg-amber-50 text-amber-800 rounded-2xl flex items-center justify-center border border-amber-200 shrink-0">
          <i data-lucide="calendar-clock" class="w-6 h-6"></i>
        </div>
      </div>
    `;

    lucide.createIcons();
  }

  // --- 3. TABLA DE CRÉDITOS Y COBRANZAS ---
  renderTable() {
    const container = document.getElementById('credits-table-container');
    if (!container) return;

    let credits = window.db.getCredits();
    const todayStr = new Date().toISOString().split('T')[0];

    const in7Days = new Date();
    in7Days.setDate(in7Days.getDate() + 7);
    const in7DaysStr = in7Days.toISOString().split('T')[0];

    // Status Filter
    if (this.statusFilter === 'Pendiente') {
      credits = credits.filter(c => (c.paidAmount || 0) === 0 && (c.totalAmount || 0) > 0);
    } else if (this.statusFilter === 'Abonado') {
      credits = credits.filter(c => (c.paidAmount || 0) > 0 && (c.paidAmount || 0) < (c.totalAmount || 0));
    } else if (this.statusFilter === 'Pagado') {
      credits = credits.filter(c => (c.paidAmount || 0) >= (c.totalAmount || 0));
    } else if (this.statusFilter === 'this_week') {
      credits = credits.filter(c => {
        const rem = Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0));
        return rem > 0 && c.dueDate && c.dueDate <= in7DaysStr;
      });
    }

    // Search query filter
    if (this.searchQuery) {
      credits = credits.filter(c => 
        (c.customerName && c.customerName.toLowerCase().includes(this.searchQuery)) ||
        (c.customerPhone && c.customerPhone.includes(this.searchQuery)) ||
        (c.invoiceNumber && c.invoiceNumber.toLowerCase().includes(this.searchQuery)) ||
        (c.notes && c.notes.toLowerCase().includes(this.searchQuery))
      );
    }

    if (credits.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 bg-white rounded-3xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <i data-lucide="hand-coins" class="w-8 h-8"></i>
          </div>
          <h3 class="text-lg font-bold text-slate-700">No se encontraron créditos</h3>
          <p class="text-xs text-slate-500 max-w-sm mx-auto mt-1">Registra facturas a crédito para hacer seguimiento de abonos y recordatorios semanales por WhatsApp.</p>
          <button onclick="window.credits.openCreditModal()" class="mt-4 px-4 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold rounded-xl text-xs transition inline-flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4 text-[#FFA841]"></i> Registrar Nuevo Crédito
          </button>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    let html = `
      <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600">
            <thead class="bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Factura</th>
                <th class="py-3.5 px-4">Cliente & Contacto</th>
                <th class="py-3.5 px-4">Fecha & Vencimiento</th>
                <th class="py-3.5 px-4">Total Factura</th>
                <th class="py-3.5 px-4">Abonado</th>
                <th class="py-3.5 px-4">Saldo Pendiente</th>
                <th class="py-3.5 px-4">Estado</th>
                <th class="py-3.5 px-4 text-right">Acciones & Cobro</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    credits.forEach(c => {
      const remaining = Math.max(0, (c.totalAmount || 0) - (c.paidAmount || 0));
      const isPaid = remaining <= 0;
      const isOverdue = !isPaid && c.dueDate && c.dueDate < todayStr;
      const isDueThisWeek = !isPaid && !isOverdue && c.dueDate && c.dueDate <= in7DaysStr;

      let statusBadge = `
        <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1 w-fit">
          ⏳ Pendiente
        </span>
      `;

      if (isPaid) {
        statusBadge = `
          <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
            ✓ Pagado
          </span>
        `;
      } else if (c.paidAmount > 0) {
        statusBadge = `
          <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-50 text-blue-800 border border-blue-200 flex items-center gap-1 w-fit">
            💰 Con Abonos
          </span>
        `;
      }

      if (isOverdue) {
        statusBadge = `
          <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 w-fit animate-pulse">
            ⚠️ Vencido
          </span>
        `;
      } else if (isDueThisWeek) {
        statusBadge += `
          <span class="mt-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-amber-100 text-amber-900 block w-fit">
            Vence esta semana
          </span>
        `;
      }

      html += `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4">
            <span class="font-mono font-black text-slate-900">#${c.invoiceNumber || 'S/N'}</span>
          </td>
          <td class="py-3.5 px-4">
            <div class="font-bold text-slate-800">${c.customerName}</div>
            <div class="text-xs text-slate-400 font-mono">${c.customerPhone ? `+57 ${c.customerPhone}` : 'Sin teléfono'}</div>
          </td>
          <td class="py-3.5 px-4 text-xs">
            <div class="text-slate-500 font-medium">${c.createdAt ? new Date(c.createdAt).toLocaleDateString('es-CO') : '-'}</div>
            <div class="font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-700'}">
              Vence: ${c.dueDate || 'Sin fecha'}
            </div>
          </td>
          <td class="py-3.5 px-4 font-bold text-slate-900">
            ${window.db.formatMoney(c.totalAmount)}
          </td>
          <td class="py-3.5 px-4 font-bold text-emerald-700">
            ${window.db.formatMoney(c.paidAmount)}
          </td>
          <td class="py-3.5 px-4 font-black ${remaining > 0 ? 'text-rose-600' : 'text-slate-400'} text-base">
            ${window.db.formatMoney(remaining)}
          </td>
          <td class="py-3.5 px-4">
            ${statusBadge}
          </td>
          <td class="py-3.5 px-4 text-right">
            <div class="flex items-center justify-end gap-1.5">
              ${!isPaid && c.customerPhone ? `
                <button type="button" onclick="window.credits.sendWhatsAppReminder('${c.id}')" class="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-black transition flex items-center gap-1 shadow-2xs" title="Enviar Cobro por WhatsApp">
                  <i data-lucide="message-circle" class="w-3.5 h-3.5 text-emerald-600"></i> WhatsApp
                </button>
              ` : ''}

              ${!isPaid ? `
                <button type="button" onclick="window.credits.openPaymentModal('${c.id}')" class="px-2.5 py-1.5 bg-[#742622] hover:bg-[#521815] text-white rounded-xl text-xs font-black transition flex items-center gap-1 shadow-2xs" title="Registrar Abono">
                  <i data-lucide="plus" class="w-3.5 h-3.5 text-[#FFA841]"></i> Abonar
                </button>
              ` : ''}

              <button type="button" onclick="window.credits.openHistoryModal('${c.id}')" class="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition" title="Ver Historial de Abonos">
                <i data-lucide="history" class="w-4 h-4"></i>
              </button>

              <button type="button" onclick="window.credits.confirmDeleteCredit('${c.id}', '${c.customerName}')" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar Registro">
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
    lucide.createIcons();
  }

  // --- 4. COBRO POR WHATSAPP ---
  sendWhatsAppReminder(creditId) {
    const credit = window.db.getCredits().find(c => c.id === creditId);
    if (!credit || !credit.customerPhone) {
      window.app.showToast('El cliente no tiene teléfono registrado', 'error');
      return;
    }

    const remaining = Math.max(0, (credit.totalAmount || 0) - (credit.paidAmount || 0));
    const phone = credit.customerPhone.replace(/\D/g, '');
    const cleanPhone = phone.startsWith('57') ? phone : `57${phone}`;

    const text = `Hola ${credit.customerName}, cordial saludo de *Sikki Gastro Bar* 🍽️🔥.\n\nEsperamos hayas disfrutado tu visita. Te escribimos para recordarte amablemente tu saldo pendiente de *${window.db.formatMoney(remaining)}* correspondiente a la factura *#${credit.invoiceNumber || 'S/N'}* (Fecha compromiso: ${credit.dueDate || 'Esta semana'}).\n\n*Medios de Pago:*\n• Transferencia Nequi / Bancolombia\n• Efectivo en el establecimiento\n\nAgradecemos tu preferencia y apoyo. ¡Que tengas un excelente día! ✨`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    window.app.showToast('Enlace de WhatsApp generado con éxito', 'success');
  }

  // --- 5. MODALES: NUEVO CRÉDITO, ABONO, HISTORIAL ---
  openCreditModal() {
    const today = new Date().toISOString().split('T')[0];
    const in7Days = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

    const modalHTML = `
      <div id="credit-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-lg w-full modal-content shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="hand-coins" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Registrar Nuevo Crédito a Cliente</h3>
                <span class="text-[10px] text-[#FFA841]">Sikki Gastro Bar ($ COP)</span>
              </div>
            </div>
            <button onclick="document.getElementById('credit-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.credits.handleSaveCredit(event)" class="p-6 space-y-4 overflow-y-auto flex-1">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre del Cliente *</label>
                <input type="text" id="cred-name" required placeholder="Ej: Carlos Mendoza" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Celular / WhatsApp *</label>
                <input type="tel" id="cred-phone" required placeholder="Ej: 3001234567" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">N° Factura / Ticket *</label>
                <input type="text" id="cred-invoice" required placeholder="Ej: 005 o T-012" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Compromiso de Pago *</label>
                <input type="date" id="cred-due-date" value="${in7Days}" required class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Total de la Factura ($ COP) *</label>
                <input type="number" step="1" min="1" id="cred-total" required placeholder="Ej: 150000" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-black text-rose-600 focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Abono Inicial en Caja ($ COP)</label>
                <input type="number" step="1" min="0" id="cred-initial-paid" value="0" placeholder="0" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-black text-emerald-700 focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Notas / Detalle del Consumo</label>
              <input type="text" id="cred-notes" placeholder="Ej: Mesa 2 consumo familiar, autorizado por administración" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none">
            </div>

            <div class="pt-2 flex justify-end gap-2 shrink-0">
              <button type="button" onclick="document.getElementById('credit-modal').remove()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> Guardar Crédito
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleSaveCredit(e) {
    e.preventDefault();
    const customerName = document.getElementById('cred-name').value;
    const customerPhone = document.getElementById('cred-phone').value;
    const invoiceNumber = document.getElementById('cred-invoice').value;
    const dueDate = document.getElementById('cred-due-date').value;
    const totalAmount = parseFloat(document.getElementById('cred-total').value) || 0;
    const paidAmount = parseFloat(document.getElementById('cred-initial-paid').value) || 0;
    const notes = document.getElementById('cred-notes').value.trim();

    if (totalAmount <= 0) return;

    window.db.addCredit({
      customerName,
      customerPhone,
      invoiceNumber,
      dueDate,
      totalAmount,
      paidAmount,
      notes
    });

    window.app.showToast(`Crédito para ${customerName} registrado`, 'success');

    const modal = document.getElementById('credit-modal');
    if (modal) modal.remove();

    this.render();
  }

  openPaymentModal(creditId) {
    const credit = window.db.getCredits().find(c => c.id === creditId);
    if (!credit) return;

    const remaining = Math.max(0, (credit.totalAmount || 0) - (credit.paidAmount || 0));

    const modalHTML = `
      <div id="credit-pay-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-white/20 text-white rounded-xl">
                <i data-lucide="badge-dollar-sign" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Registrar Abono a Factura</h3>
                <span class="text-[10px] text-emerald-200">Cliente: ${credit.customerName} (Factura #${credit.invoiceNumber})</span>
              </div>
            </div>
            <button onclick="document.getElementById('credit-pay-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.credits.handleSavePayment(event, '${creditId}')" class="p-5 space-y-4">
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs flex justify-between items-center">
              <div>
                <span class="text-slate-400 font-bold block">Total Factura:</span>
                <span class="font-black text-slate-900">${window.db.formatMoney(credit.totalAmount)}</span>
              </div>
              <div>
                <span class="text-slate-400 font-bold block">Abonado:</span>
                <span class="font-black text-emerald-700">${window.db.formatMoney(credit.paidAmount)}</span>
              </div>
              <div class="text-right">
                <span class="text-slate-400 font-bold block">Saldo Pendiente:</span>
                <span class="font-black text-rose-600">${window.db.formatMoney(remaining)}</span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto del Abono ($ COP) *</label>
              <input type="number" step="1" min="1" max="${remaining}" id="cred-pay-amount" value="${remaining}" required class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-lg font-black text-emerald-700 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Método de Pago *</label>
              <select id="cred-pay-method" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                <option value="Transferencia Nequi">Transferencia Nequi / Daviplata</option>
                <option value="Efectivo">Efectivo en Caja</option>
                <option value="Tarjeta">Tarjeta Débito / Crédito</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">N° Comprobante / Nota</label>
              <input type="text" id="cred-pay-notes" placeholder="Ej: Transacción Nequi #84920" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none">
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('credit-pay-modal').remove()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4"></i> Guardar Abono
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleSavePayment(e, creditId) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('cred-pay-amount').value) || 0;
    const method = document.getElementById('cred-pay-method').value;
    const notes = document.getElementById('cred-pay-notes').value.trim();

    if (amount <= 0) return;

    window.db.recordCreditPayment(creditId, amount, method, notes);
    window.app.showToast(`Abono de ${window.db.formatMoney(amount)} guardado con éxito`, 'success');

    const modal = document.getElementById('credit-pay-modal');
    if (modal) modal.remove();

    this.render();
  }

  openHistoryModal(creditId) {
    const credit = window.db.getCredits().find(c => c.id === creditId);
    if (!credit) return;

    const history = credit.history || [];
    const remaining = Math.max(0, (credit.totalAmount || 0) - (credit.paidAmount || 0));

    const modalHTML = `
      <div id="credit-history-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="history" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Historial de Pagos y Abonos</h3>
                <span class="text-[10px] text-[#FFA841]">${credit.customerName} • Factura #${credit.invoiceNumber}</span>
              </div>
            </div>
            <button onclick="document.getElementById('credit-history-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto flex-1">
            <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex justify-between items-center text-xs">
              <div>
                <span class="text-slate-400 font-bold block">Total Factura:</span>
                <span class="font-black text-slate-900">${window.db.formatMoney(credit.totalAmount)}</span>
              </div>
              <div>
                <span class="text-slate-400 font-bold block">Total Abonado:</span>
                <span class="font-black text-emerald-700">${window.db.formatMoney(credit.paidAmount)}</span>
              </div>
              <div class="text-right">
                <span class="text-slate-400 font-bold block">Saldo Pendiente:</span>
                <span class="font-black text-rose-600">${window.db.formatMoney(remaining)}</span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-2">Línea de Tiempo de Abonos (${history.length})</label>
              ${history.length === 0 ? `
                <p class="text-xs text-slate-400 py-6 text-center">No hay abonos registrados para esta cuenta.</p>
              ` : `
                <div class="space-y-2">
                  ${history.map(h => `
                    <div class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-2xs">
                      <div>
                        <div class="flex items-center gap-1.5">
                          <span class="text-xs font-black text-emerald-700">+${window.db.formatMoney(h.amount)}</span>
                          <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-600">${h.paymentMethod}</span>
                        </div>
                        <span class="text-[10px] text-slate-400 font-medium">${h.notes || 'Abono a cuenta'}</span>
                      </div>
                      <span class="text-[10px] font-mono text-slate-400">
                        ${new Date(h.date).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>

          <div class="p-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('credit-history-modal').remove()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  confirmDeleteCredit(creditId, customerName) {
    if (confirm(`¿Estás seguro de eliminar el registro de crédito de "${customerName}"?`)) {
      window.db.deleteCredit(creditId);
      window.app.showToast(`Crédito de "${customerName}" eliminado`, 'info');
      this.render();
    }
  }
}

// Global Credits instance
window.credits = new SikiCredits();
