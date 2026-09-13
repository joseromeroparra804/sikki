/**
 * Siki Restaurant Management System - Cash Register & Balance Module (Arqueo de Caja)
 * "Nacidos del fuego, hechos para el antojo."
 */

class SikiCash {
  constructor() {}

  init() {
    this.render();
  }

  render() {
    this.renderActiveSession();
    this.renderSessionHistory();
  }

  renderActiveSession() {
    const container = document.getElementById('cash-active-session-container');
    if (!container) return;

    const settings = window.db.getSettings();
    const activeSession = window.db.getActiveCashSession();

    if (!activeSession) {
      container.innerHTML = `
        <div class="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm text-center max-w-lg mx-auto">
          <div class="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i data-lucide="lock" class="w-8 h-8"></i>
          </div>
          <h3 class="text-xl font-bold text-slate-800">La Caja se encuentra Cerrada</h3>
          <p class="text-xs text-slate-500 mt-2 mb-6">Para registrar ventas en efectivo y mantener el arqueo exacto de tu restaurante, realiza la apertura de turno con un monto inicial.</p>
          <button onclick="window.cash.openStartSessionModal()" class="w-full py-3 px-6 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-2xl shadow-lg hover:shadow-amber-500/30 transition flex items-center justify-center gap-2">
            <i data-lucide="key" class="w-5 h-5"></i> Abrir Turno de Caja
          </button>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    // Calculate current session figures
    const openedAt = new Date(activeSession.openedAt);

    // Filter sales and expenses that happened after session opening and are valid
    const allSales = window.db.getSales();
    const sales = allSales.filter(s => new Date(s.date) >= openedAt && s.status !== 'Eliminada');
    const expenses = window.db.getExpenses().filter(e => new Date(e.date) >= openedAt);

    let cashSales = 0;
    let cardSales = 0;
    let digitalSales = 0;
    let cashCount = 0;
    let cardCount = 0;
    let digitalCount = 0;

    sales.forEach(s => {
      if (s.mixedDetails) {
        const cashPart = Number(s.mixedDetails.cash) || 0;
        const digitalPart = Number(s.mixedDetails.digital) || 0;
        const digitalType = (s.mixedDetails.digitalType || '').toLowerCase();

        if (cashPart > 0) {
          cashSales += cashPart;
          cashCount++;
        }

        if (digitalPart > 0) {
          if (digitalType.includes('tarjeta') || digitalType.includes('datáfono') || digitalType.includes('datafono')) {
            cardSales += digitalPart;
            cardCount++;
          } else {
            digitalSales += digitalPart;
            digitalCount++;
          }
        }
      } else {
        const method = (s.paymentMethod || 'Efectivo').toLowerCase();
        const total = Number(s.total) || 0;

        if (method.includes('tarjeta') || method.includes('datáfono') || method.includes('datafono')) {
          cardSales += total;
          cardCount++;
        } else if (
          method.includes('transferencia') ||
          method.includes('nequi') ||
          method.includes('daviplata') ||
          method.includes('bancolombia') ||
          method.includes('yape') ||
          method.includes('digital') ||
          method.includes('qr')
        ) {
          digitalSales += total;
          digitalCount++;
        } else {
          // Efectivo por defecto o explícito
          cashSales += total;
          cashCount++;
        }
      }
    });

    const totalSales = cashSales + cardSales + digitalSales;

    const cashExpenses = expenses
      .filter(e => !e.paymentMethod || e.paymentMethod.toLowerCase().includes('efectivo'))
      .reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

    const totalExpenses = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

    const expectedCashInDrawer = (Number(activeSession.initialCash) || 0) + cashSales - cashExpenses;

    const formattedOpenTime = openedAt.toLocaleString('es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    container.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
        <div class="p-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 rounded-2xl flex items-center justify-center">
              <i data-lucide="unlock" class="w-6 h-6"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Caja Abierta (${settings.shiftHours || '5:30 PM - 11:30 PM'})</span>
                <span class="text-xs text-slate-400">Iniciado por: <strong class="text-white">${activeSession.cashier || 'José Romero'}</strong></span>
              </div>
              <h3 class="text-lg font-extrabold text-white mt-0.5">Turno Actual en Curso</h3>
              <p class="text-xs text-slate-400">Apertura: ${formattedOpenTime}</p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <button onclick="window.cash.openCloseSessionModal('${activeSession.id}', ${expectedCashInDrawer})" class="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-2">
              <i data-lucide="lock" class="w-4 h-4"></i> Cerrar Caja & Arqueo
            </button>
          </div>
        </div>

        <!-- Metric Grid -->
        <div class="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50/50 border-b border-slate-200">
          <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">1. Fondo Inicial</span>
            <span class="text-xl font-black text-[#230905] mt-1 block">${window.db.formatMoney(activeSession.initialCash || 0)}</span>
            <span class="text-[11px] text-slate-500">Monto base de apertura</span>
          </div>

          <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">2. Ventas en Efectivo</span>
            <span class="text-xl font-black text-emerald-600 mt-1 block">+${window.db.formatMoney(cashSales)}</span>
            <span class="text-[11px] text-slate-500">${cashCount} transacciones en efectivo</span>
          </div>

          <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">3. Gastos en Efectivo</span>
            <span class="text-xl font-black text-rose-600 mt-1 block">-${window.db.formatMoney(cashExpenses)}</span>
            <span class="text-[11px] text-slate-500">${expenses.length} egresos pagados</span>
          </div>

          <div class="p-4 bg-[#742622] text-white rounded-2xl shadow-md border border-[#FFA841]/30">
            <span class="text-[11px] font-bold text-[#FFA841] uppercase tracking-wider block">4. Efectivo Esperado en Cajón</span>
            <span class="text-2xl font-black text-white mt-1 block">${window.db.formatMoney(expectedCashInDrawer)}</span>
            <span class="text-[11px] text-[#BABD92] font-medium">Debe haber en físico</span>
          </div>
        </div>

        <!-- Breakdown by other payment methods -->
        <div class="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div class="p-4 bg-purple-50/80 rounded-2xl border border-purple-200 flex items-center justify-between">
            <div>
              <span class="text-purple-900 font-bold block text-[11px] uppercase tracking-wider">📱 Transferencias / Nequi / Daviplata</span>
              <span class="font-extrabold text-purple-950 text-base mt-0.5 block">${window.db.formatMoney(digitalSales)}</span>
              <span class="text-[10px] text-purple-700 font-semibold">${digitalCount} pagos electrónicos recibidos</span>
            </div>
            <div class="p-2.5 bg-purple-200/70 text-purple-800 rounded-xl">
              <i data-lucide="smartphone" class="w-5 h-5"></i>
            </div>
          </div>

          <div class="p-4 bg-blue-50/80 rounded-2xl border border-blue-200 flex items-center justify-between">
            <div>
              <span class="text-blue-900 font-bold block text-[11px] uppercase tracking-wider">💳 Datáfono / Tarjetas</span>
              <span class="font-extrabold text-blue-950 text-base mt-0.5 block">${window.db.formatMoney(cardSales)}</span>
              <span class="text-[10px] text-blue-700 font-semibold">${cardCount} cobros con tarjeta</span>
            </div>
            <div class="p-2.5 bg-blue-200/70 text-blue-800 rounded-xl">
              <i data-lucide="credit-card" class="w-5 h-5"></i>
            </div>
          </div>

          <div class="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
            <div>
              <span class="text-emerald-900 font-black block text-[11px] uppercase tracking-wider">🚀 Total Ventas del Turno (Todas)</span>
              <span class="font-black text-emerald-700 text-lg mt-0.5 block">${window.db.formatMoney(totalSales)}</span>
              <span class="text-[10px] text-emerald-700 font-semibold">${sales.length} comandas cobradas en total</span>
            </div>
            <div class="p-2.5 bg-emerald-200/80 text-emerald-800 rounded-xl">
              <i data-lucide="trending-up" class="w-5 h-5"></i>
            </div>
          </div>
        </div>
      </div>
    `;
    lucide.createIcons();
  }

  renderSessionHistory() {
    const container = document.getElementById('cash-history-container');
    if (!container) return;

    const closedSessions = window.db.getCashSessions().filter(s => s.status === 'Cerrada');

    if (closedSessions.length === 0) {
      container.innerHTML = `
        <div class="text-center py-12 bg-white rounded-3xl border border-slate-200">
          <div class="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <i data-lucide="inbox" class="w-6 h-6"></i>
          </div>
          <p class="text-xs text-slate-400 font-semibold">No hay cierres de caja anteriores archivados.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    let html = `
      <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div class="p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
          <h4 class="font-black text-[#230905] text-xs uppercase tracking-wider">Historial de Turnos y Arqueos Cerrados (${closedSessions.length})</h4>
          <span class="text-[10px] text-slate-400 font-medium">Auditoría completa de cierres de caja</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs text-slate-600">
            <thead class="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th class="py-3.5 px-4">Fecha</th>
                <th class="py-3.5 px-4">Horario</th>
                <th class="py-3.5 px-4 text-right">Fondo Base</th>
                <th class="py-3.5 px-4 text-right">Ventas Efectivo</th>
                <th class="py-3.5 px-4 text-right">Transferencias</th>
                <th class="py-3.5 px-4 text-right">Total Turno</th>
                <th class="py-3.5 px-4 text-right">Efectivo Contado</th>
                <th class="py-3.5 px-4 text-center">Diferencia</th>
                <th class="py-3.5 px-4">Cajero / Responsable</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    closedSessions.forEach(s => {
      const openTime = s.openedAt ? new Date(s.openedAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : '-';
      const closeTime = s.closedAt ? new Date(s.closedAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : '-';
      const diff = s.difference !== undefined ? s.difference : ((s.actualCash || 0) - (s.expectedCash || (s.initialCash || 0)));

      let diffBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">Exacto</span>`;
      if (diff > 0) {
        diffBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-800">+${window.db.formatMoney(diff)} (Sobró)</span>`;
      } else if (diff < 0) {
        diffBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800">-${window.db.formatMoney(Math.abs(diff))} (Faltó)</span>`;
      }

      html += `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4 font-bold text-slate-900">${s.date || (s.openedAt ? s.openedAt.split('T')[0] : '')}</td>
          <td class="py-3.5 px-4 font-mono text-[11px] text-slate-500">${openTime} - ${closeTime}</td>
          <td class="py-3.5 px-4 text-right font-mono font-semibold text-slate-700">${window.db.formatMoney(s.initialCash || 0)}</td>
          <td class="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">${window.db.formatMoney(s.cashSales || 0)}</td>
          <td class="py-3.5 px-4 text-right font-mono font-bold text-purple-700">${window.db.formatMoney(s.transferSales || 0)}</td>
          <td class="py-3.5 px-4 text-right font-mono font-black text-slate-900">${window.db.formatMoney(s.totalSales || ((s.cashSales || 0) + (s.transferSales || 0) + (s.cardSales || 0)))}</td>
          <td class="py-3.5 px-4 text-right font-mono font-black text-[#742622]">${window.db.formatMoney(s.actualCash || 0)}</td>
          <td class="py-3.5 px-4 text-center">${diffBadge}</td>
          <td class="py-3.5 px-4 text-xs">
            <span class="font-bold text-slate-800">${s.cashier || 'Admin'}</span>
            ${s.closingNotes ? `<p class="italic text-slate-400 text-[10px] mt-0.5 truncate max-w-[180px]" title="${s.closingNotes}">${s.closingNotes}</p>` : ''}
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

  // Open Start Session Modal
  openStartSessionModal() {
    const currentUser = window.db.getCurrentUser();
    const cashierName = currentUser ? currentUser.name : 'José Romero (Administrador)';

    const modalHTML = `
      <div id="open-cash-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          <div class="p-5 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between">
            <div>
              <span class="text-[10px] font-black uppercase tracking-wider text-[#FFA841]">Sikki Gastro Bar</span>
              <h3 class="text-base font-bold text-white">Apertura de Turno</h3>
            </div>
            <button onclick="document.getElementById('open-cash-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="open-cash-form" class="p-6 space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Inicial en Efectivo (Fondo Base) *</label>
              <input type="number" step="1000" min="0" id="cash-initial-amount" required placeholder="200000" value="200000" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#FFA841] outline-none text-xl font-black text-[#230905]">
              <p class="text-[11px] text-slate-400 mt-1">Fondo de cambio para dar vueltos a los clientes en billetes y monedas.</p>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre del Responsable / Cajero</label>
              <input type="text" id="cash-cashier" value="${cashierName}" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones</label>
              <input type="text" id="cash-open-notes" placeholder="Turno de hoy" value="" class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs">
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('open-cash-modal').remove()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 text-sm font-black text-[#230905] bg-[#FFA841] hover:bg-[#ff9a24] rounded-xl shadow-md transition flex items-center gap-2">
                <i data-lucide="key" class="w-4 h-4"></i> Confirmar Apertura
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    document.getElementById('open-cash-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('cash-initial-amount').value) || 0;
      const cashier = document.getElementById('cash-cashier').value.trim();
      const notes = document.getElementById('cash-open-notes').value.trim();

      window.db.openCashSession(amount, cashier, notes);
      window.app.showToast('Caja abierta con éxito', 'success');

      document.getElementById('open-cash-modal').remove();
      this.render();
      window.app.updateActiveCashBadge();
    });
  }

  // Close Session Modal (Arqueo)
  openCloseSessionModal(sessionId, expectedAmount) {
    const modalHTML = `
      <div id="close-cash-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-5 bg-gradient-to-r from-[#230905] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-2 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="lock" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-base font-bold text-white">Arqueo y Cierre de Caja</h3>
                <span class="text-[10px] text-[#FFA841]">Sikki Gastro Bar • Cuadre del Turno</span>
              </div>
            </div>
            <button onclick="document.getElementById('close-cash-modal').remove()" class="p-1 text-slate-400 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="close-cash-form" class="p-6 space-y-4">
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span class="text-xs font-bold text-slate-400 uppercase block">Efectivo Teórico Esperado en Cajón</span>
              <span class="text-2xl font-black text-slate-900 mt-1 block font-mono">${window.db.formatMoney(expectedAmount)}</span>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Efectivo Real Contado en Cajón ($ COP) *</label>
              <input type="number" step="100" id="cash-actual-amount" required placeholder="0" value="${expectedAmount}" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-xl font-black text-slate-900 font-mono">
            </div>

            <!-- Difference indicator -->
            <div id="cash-diff-banner" class="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-between">
              <span>Diferencia de Cuadre:</span>
              <span id="cash-diff-display" class="font-black text-sm">$ 0 (Cuadre Exacto)</span>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Notas de Cierre</label>
              <textarea id="cash-close-notes" rows="2" placeholder="Ej: Se retira efectivo para depósito bancario..." class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs"></textarea>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('close-cash-modal').remove()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition shadow-md">
                Confirmar Cierre de Turno
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    const actualInput = document.getElementById('cash-actual-amount');
    const diffDisplay = document.getElementById('cash-diff-display');
    const diffBanner = document.getElementById('cash-diff-banner');

    actualInput.addEventListener('input', () => {
      const actual = parseFloat(actualInput.value) || 0;
      const diff = actual - expectedAmount;

      if (Math.abs(diff) < 1) {
        diffBanner.className = 'p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-between';
        diffDisplay.innerText = `$ 0 (Cuadre Exacto)`;
      } else if (diff > 0) {
        diffBanner.className = 'p-3 bg-blue-50 text-blue-800 border border-blue-200 rounded-xl text-xs font-bold flex items-center justify-between';
        diffDisplay.innerText = `+${window.db.formatMoney(diff)} (Sobrante)`;
      } else {
        diffBanner.className = 'p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-between';
        diffDisplay.innerText = `-${window.db.formatMoney(Math.abs(diff))} (Faltante)`;
      }
    });

    document.getElementById('close-cash-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const actual = parseFloat(actualInput.value) || 0;
      const notes = document.getElementById('cash-close-notes').value.trim();

      window.db.closeCashSession(sessionId, actual, notes);
      window.app.showToast('Caja cerrada con éxito.', 'success');

      document.getElementById('close-cash-modal').remove();
      this.render();
      window.app.updateActiveCashBadge();
      if (window.deliveries) {
        window.deliveries.render();
      }
    });
  }
}

// Global Cash instance
window.cash = new SikiCash();
