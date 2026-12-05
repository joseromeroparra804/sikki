/**
 * Sikki | Gastro Bar - Delivery & Takeaway Specialized Module (Domicilios & Para Llevar)
 * "Nacidos del fuego, hechos para el antojo."
 */

class SikiDeliveries {
  constructor() {
    this.searchQuery = '';
    this.typeFilter = 'all'; // 'all', 'Delivery', 'Para Llevar'
    this.viewMode = 'kanban'; // 'kanban', 'table'
    this.selectedDeliveryCart = [];
    this.autoDeliverInterval = null;
  }

  init() {
    this.bindEvents();
    this.startAutoDeliverTimer();
    this.render();
  }

  startAutoDeliverTimer() {
    if (this.autoDeliverInterval) clearInterval(this.autoDeliverInterval);
    this.autoDeliverInterval = setInterval(() => {
      this.checkAutoDeliveries();
      this.updateCountdownElements();
    }, 1000);
  }

  checkAutoDeliveries() {
    const settings = window.db.getSettings();
    const isEnabled = settings.deliveryAutoDeliverEnabled !== false;
    if (!isEnabled) return;

    const autoMinutes = Number(settings.deliveryAutoDeliverMinutes) || 20;
    const thresholdMs = autoMinutes * 60000;
    const deliveries = window.db.getDeliveries();

    deliveries.forEach(d => {
      if (d.status === 'en_camino' && d.dispatchedAt) {
        const elapsed = Date.now() - new Date(d.dispatchedAt).getTime();
        if (elapsed >= thresholdMs) {
          this.advanceStatus(d.id, 'entregado', true);
        }
      }
    });
  }

  updateCountdownElements() {
    const settings = window.db.getSettings();
    const isEnabled = settings.deliveryAutoDeliverEnabled !== false;
    const autoMinutes = Number(settings.deliveryAutoDeliverMinutes) || 20;
    const thresholdMs = autoMinutes * 60000;

    document.querySelectorAll('.delivery-countdown-badge').forEach(el => {
      const dispatchedTime = el.dataset.dispatched;
      if (!dispatchedTime) return;

      const elapsed = Date.now() - new Date(dispatchedTime).getTime();
      const remainingMs = Math.max(0, thresholdMs - elapsed);

      if (!isEnabled) {
        const elapsedMins = Math.floor(elapsed / 60000);
        el.innerHTML = `
          <div class="flex items-center justify-between text-[10px] font-bold text-slate-500">
            <span class="flex items-center gap-1"><i data-lucide="hand" class="w-3 h-3 text-slate-400"></i> Modo Manual</span>
            <span>En ruta: ${elapsedMins}m</span>
          </div>
        `;
      } else if (remainingMs > 0) {
        const remMins = Math.floor(remainingMs / 60000);
        const remSecs = Math.floor((remainingMs % 60000) / 1000);
        const progressPct = Math.min(100, Math.round((elapsed / thresholdMs) * 100));
        
        el.innerHTML = `
          <div class="space-y-1 w-full">
            <div class="flex items-center justify-between text-[10px] font-black text-blue-950">
              <span class="flex items-center gap-1">
                <i data-lucide="timer" class="w-3.5 h-3.5 text-blue-600 animate-pulse"></i> Auto-entrega en:
              </span>
              <span class="font-mono font-black text-blue-700 bg-blue-100/90 px-1.5 py-0.5 rounded-md border border-blue-200">
                ${remMins}m ${remSecs < 10 ? '0' : ''}${remSecs}s
              </span>
            </div>
            <div class="w-full bg-blue-200/60 h-1.5 rounded-full overflow-hidden">
              <div class="bg-blue-600 h-full rounded-full transition-all duration-1000" style="width: ${progressPct}%"></div>
            </div>
          </div>
        `;
      } else {
        el.innerHTML = `
          <div class="flex items-center justify-between text-[10px] font-black text-emerald-700">
            <span class="flex items-center gap-1"><i data-lucide="check-circle" class="w-3 h-3 text-emerald-600"></i> Completando...</span>
          </div>
        `;
      }
    });
  }

  bindEvents() {
    const searchInput = document.getElementById('deliveries-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.render();
      });
    }

    const typeFilter = document.getElementById('deliveries-type-filter');
    if (typeFilter) {
      typeFilter.addEventListener('change', (e) => {
        this.typeFilter = e.target.value;
        this.render();
      });
    }
  }

  render() {
    this.renderKPIs();
    if (this.viewMode === 'kanban') {
      this.renderKanbanBoard();
    } else {
      this.renderTable();
    }
    this.updateActiveBadge();
    this.updateAutoDeliverButton();
  }

  updateAutoDeliverButton() {
    const btn = document.getElementById('del-btn-autodeliver-config');
    if (!btn) return;

    const settings = window.db.getSettings();
    const isEnabled = settings.deliveryAutoDeliverEnabled !== false;
    const mins = settings.deliveryAutoDeliverMinutes || 20;

    if (isEnabled) {
      btn.className = 'px-3.5 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-2xs';
      btn.innerHTML = `<i data-lucide="timer" class="w-4 h-4 text-blue-600"></i> Auto-Entrega (${mins} min)`;
    } else {
      btn.className = 'px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-2xs';
      btn.innerHTML = `<i data-lucide="hand" class="w-4 h-4 text-slate-500"></i> Entrega Manual`;
    }
    lucide.createIcons();
  }

  setViewMode(mode) {
    this.viewMode = mode;
    const btnKanban = document.getElementById('del-btn-view-kanban');
    const btnTable = document.getElementById('del-btn-view-table');

    if (btnKanban && btnTable) {
      if (mode === 'kanban') {
        btnKanban.className = 'px-3 py-1.5 bg-[#742622] text-white font-bold text-xs rounded-xl shadow-xs';
        btnTable.className = 'px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl';
      } else {
        btnKanban.className = 'px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl';
        btnTable.className = 'px-3 py-1.5 bg-[#742622] text-white font-bold text-xs rounded-xl shadow-xs';
      }
    }
    this.render();
  }

  updateActiveBadge() {
    const deliveries = window.db.getDeliveries();
    const activeCount = deliveries.filter(d => d.status !== 'entregado' && d.status !== 'cancelado').length;

    const navBadge = document.getElementById('nav-deliveries-badge');
    const mobileBadge = document.getElementById('mobile-deliveries-badge');

    if (activeCount > 0) {
      if (navBadge) {
        navBadge.innerText = activeCount;
        navBadge.classList.remove('hidden');
      }
      if (mobileBadge) mobileBadge.classList.remove('hidden');
    } else {
      if (navBadge) navBadge.classList.add('hidden');
      if (mobileBadge) mobileBadge.classList.add('hidden');
    }
  }

  // --- 1. KPIS SUPERIORES (SIMPLIFICADOS A 3 PASOS) ---
  renderKPIs() {
    const container = document.getElementById('deliveries-kpi-container');
    if (!container) return;

    const deliveries = window.db.getDeliveries();
    const todayStr = new Date().toISOString().split('T')[0];

    const inPrepCount = deliveries.filter(d => d.status === 'preparando').length;
    const inRouteCount = deliveries.filter(d => d.status === 'en_camino').length;

    const todayDeliveries = deliveries.filter(d => d.createdAt && d.createdAt.startsWith(todayStr) && d.status !== 'cancelado');
    const totalTodayRevenue = todayDeliveries.reduce((a, d) => a + (d.total || 0), 0);
    const totalTodayFees = todayDeliveries.reduce((a, d) => a + (d.deliveryFee || 0), 0);

    container.innerHTML = `
      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">En Preparación (Cocina)</span>
          <h3 class="text-2xl font-black text-amber-600 mt-1">${inPrepCount} pedidos</h3>
          <span class="text-[11px] font-semibold text-slate-400 mt-0.5 block">Cocinándose en el fuego</span>
        </div>
        <div class="w-13 h-13 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center border border-amber-200 shrink-0">
          <i data-lucide="flame" class="w-6 h-6 animate-pulse"></i>
        </div>
      </div>

      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">En Ruta / Despachados</span>
          <h3 class="text-2xl font-black text-blue-600 mt-1">${inRouteCount} pedidos</h3>
          <span class="text-[11px] font-semibold text-slate-400 mt-0.5 block">En camino con repartidores</span>
        </div>
        <div class="w-13 h-13 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center border border-blue-200 shrink-0">
          <i data-lucide="bike" class="w-6 h-6 animate-bounce"></i>
        </div>
      </div>

      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Fletes Recaudados Hoy</span>
          <h3 class="text-2xl font-black text-[#742622] mt-1">${window.db.formatMoney(totalTodayFees)}</h3>
          <span class="text-[11px] font-semibold text-slate-400 mt-0.5 block">Cargos de envío del turno</span>
        </div>
        <div class="w-13 h-13 bg-rose-50 text-[#742622] rounded-2xl flex items-center justify-center border border-rose-200 shrink-0">
          <i data-lucide="map-pin" class="w-6 h-6"></i>
        </div>
      </div>

      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Ventas Despacho Hoy</span>
          <h3 class="text-2xl font-black text-emerald-600 mt-1">${window.db.formatMoney(totalTodayRevenue)}</h3>
          <span class="text-[11px] font-semibold text-emerald-600 mt-0.5 block">${todayDeliveries.length} pedidos registrados</span>
        </div>
        <div class="w-13 h-13 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-200 shrink-0">
          <i data-lucide="dollar-sign" class="w-6 h-6"></i>
        </div>
      </div>
    `;

    lucide.createIcons();
  }

  // --- 2. TABLERO KANBAN / PIPELINE EN VIVO (3 PASOS DIRECTOS) ---
  renderKanbanBoard() {
    const container = document.getElementById('deliveries-content-container');
    if (!container) return;

    let deliveries = window.db.getDeliveries();

    // Type Filter
    if (this.typeFilter !== 'all') {
      deliveries = deliveries.filter(d => d.type === this.typeFilter);
    }

    // Search query filter
    if (this.searchQuery) {
      deliveries = deliveries.filter(d => 
        (d.customerName && d.customerName.toLowerCase().includes(this.searchQuery)) ||
        (d.customerPhone && d.customerPhone.includes(this.searchQuery)) ||
        (d.address && d.address.toLowerCase().includes(this.searchQuery)) ||
        (d.deliveryNumber && d.deliveryNumber.toLowerCase().includes(this.searchQuery)) ||
        (d.neighborhood && d.neighborhood.toLowerCase().includes(this.searchQuery))
      );
    }

    // Migrar cualquier pedido legacy 'empacado' a 'preparando' o 'en_camino'
    deliveries.forEach(d => {
      if (d.status === 'empacado') d.status = 'preparando';
    });

    const columns = [
      {
        id: 'preparando',
        title: '1. 👨‍🍳 En Preparación (Cocina)',
        icon: 'flame',
        color: 'text-amber-700 bg-amber-50 border-amber-300',
        badgeColor: 'bg-amber-500 text-white',
        items: deliveries.filter(d => d.status === 'preparando')
      },
      {
        id: 'en_camino',
        title: '2. 🛵 En Ruta / Despachados',
        icon: 'bike',
        color: 'text-blue-700 bg-blue-50 border-blue-300',
        badgeColor: 'bg-blue-600 text-white',
        items: deliveries.filter(d => d.status === 'en_camino')
      },
      {
        id: 'entregado',
        title: '3. ✅ Entregados & Cobrados',
        icon: 'check-circle-2',
        color: 'text-emerald-800 bg-emerald-50 border-emerald-300',
        badgeColor: 'bg-emerald-600 text-white',
        items: deliveries.filter(d => d.status === 'entregado')
      }
    ];

    let html = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
    `;

    columns.forEach(col => {
      html += `
        <div class="bg-slate-100/80 rounded-3xl p-4 border border-slate-200 space-y-3.5 flex flex-col min-h-[520px]">
          <!-- Column Header -->
          <div class="flex items-center justify-between pb-3 border-b border-slate-200/80">
            <div class="flex items-center gap-2">
              <span class="p-2 rounded-xl border ${col.color}">
                <i data-lucide="${col.icon}" class="w-4 h-4"></i>
              </span>
              <h4 class="text-xs font-black text-slate-800 uppercase tracking-wide">${col.title}</h4>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-black ${col.badgeColor}">
              ${col.items.length}
            </span>
          </div>

          <!-- Cards List -->
          <div class="space-y-3.5 flex-1 overflow-y-auto max-h-[calc(100vh-270px)] pr-1 custom-scrollbar">
            ${col.items.length === 0 ? `
              <div class="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-300 rounded-2xl">
                No hay pedidos en este estado
              </div>
            ` : col.items.map(d => this.renderDeliveryCardHTML(d)).join('')}
          </div>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;
    lucide.createIcons();
    this.updateCountdownElements();
  }

  // Card HTML template
  renderDeliveryCardHTML(d) {
    const isDelivery = d.type === 'Delivery';
    const createdTime = d.createdAt ? new Date(d.createdAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : '';
    const elapsedMinutes = d.createdAt ? Math.round((Date.now() - new Date(d.createdAt).getTime()) / 60000) : 0;

    let timerClass = 'bg-slate-100 text-slate-600';
    if (elapsedMinutes > 35) timerClass = 'bg-rose-100 text-rose-800 animate-pulse font-black';
    else if (elapsedMinutes > 20) timerClass = 'bg-amber-100 text-amber-900 font-bold';

    let nextStatusAction = '';
    let countdownBadgeHTML = '';

    if (d.status === 'preparando') {
      nextStatusAction = `
        <button onclick="window.deliveries.advanceStatus('${d.id}', 'en_camino')" class="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl shadow-md hover:shadow-blue-600/30 transition flex items-center justify-center gap-1.5">
          <i data-lucide="bike" class="w-4 h-4"></i> Despachar a Ruta
        </button>
      `;
    } else if (d.status === 'en_camino') {
      countdownBadgeHTML = `
        <div class="delivery-countdown-badge p-2.5 bg-blue-50/90 border border-blue-200/90 rounded-2xl" data-dispatched="${d.dispatchedAt || d.createdAt}">
        </div>
      `;

      nextStatusAction = `
        <button onclick="window.deliveries.advanceStatus('${d.id}', 'entregado')" class="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md hover:shadow-emerald-600/30 transition flex items-center justify-center gap-1.5">
          <i data-lucide="check-circle" class="w-4 h-4 text-[#FFA841]"></i> Marcar Entregado
        </button>
      `;
    }

    return `
      <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all duration-200 space-y-3 select-none">
        
        <!-- Header: Order Number, Type, Time & Total -->
        <div class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-2.5 py-1 rounded-xl text-xs font-black uppercase tracking-wider ${isDelivery ? 'bg-[#742622]/10 text-[#742622] border border-[#742622]/20' : 'bg-amber-100 text-amber-900 border border-amber-300'}">
              ${isDelivery ? '🛵' : '🛍️'} ${d.deliveryNumber}
            </span>
            <span class="px-2 py-0.5 rounded-lg text-[10px] font-semibold ${timerClass} flex items-center gap-1">
              <i data-lucide="clock" class="w-3 h-3"></i> ${elapsedMinutes}m (${createdTime})
            </span>
          </div>
          <span class="text-sm font-black text-[#742622] bg-[#742622]/5 px-2.5 py-0.5 rounded-xl border border-[#742622]/10">
            ${window.db.formatMoney(d.total)}
          </span>
        </div>

        <!-- Live Countdown when on route -->
        ${countdownBadgeHTML}

        <!-- Customer & Destination Cardlet -->
        <div class="p-2.5 bg-slate-50/80 rounded-xl border border-slate-200/70 space-y-1.5 text-xs">
          <div class="flex items-center justify-between font-bold text-slate-800">
            <span class="text-xs font-black truncate">${d.customerName}</span>
            ${d.customerPhone ? `
              <a href="tel:${d.customerPhone}" class="font-mono text-[11px] text-blue-700 hover:text-blue-900 font-bold flex items-center gap-1">
                <i data-lucide="phone" class="w-3 h-3 text-blue-600"></i> ${d.customerPhone}
              </a>
            ` : ''}
          </div>

          ${isDelivery ? `
            <div class="text-slate-600 flex items-start gap-1.5 text-xs">
              <i data-lucide="map-pin" class="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5"></i>
              <div class="min-w-0">
                <div class="font-bold text-slate-800 leading-tight">${d.address || 'Sin dirección registrada'}</div>
                ${d.neighborhood ? `<div class="text-[11px] text-slate-500">${d.neighborhood}</div>` : ''}
                ${d.reference ? `<div class="text-[10px] text-amber-800 font-medium italic mt-0.5">Ref: ${d.reference}</div>` : ''}
              </div>
            </div>
          ` : `
            <div class="text-amber-900 text-xs font-black flex items-center gap-1.5">
              <i data-lucide="store" class="w-3.5 h-3.5 text-amber-700"></i>
              <span>Retiro en Barra Sikki</span>
            </div>
          `}
        </div>

        <!-- Order Items Breakdown -->
        <div class="p-2.5 bg-white rounded-xl border border-slate-200/80 text-xs space-y-1.5">
          <div class="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Contenido (${(d.items || []).reduce((a, it) => a + it.quantity, 0)} ítems)</span>
            <span>Subtotal</span>
          </div>

          ${(d.items || []).map(it => `
            <div class="flex justify-between text-slate-700 text-xs py-0.5">
              <div class="truncate mr-2">
                <span class="font-black text-[#742622]">${it.quantity}x</span>
                <span class="font-semibold text-slate-800 ml-1">${it.name}</span>
                ${it.notes ? `<div class="text-[10px] text-slate-500 italic pl-5">• Nota: ${it.notes}</div>` : ''}
              </div>
              <span class="font-mono text-slate-500 font-bold shrink-0">${window.db.formatMoney(it.subtotal)}</span>
            </div>
          `).join('')}

          ${d.deliveryFee > 0 ? `
            <div class="flex justify-between text-blue-700 text-[11px] pt-1.5 border-t border-slate-100 font-bold">
              <span>+ Flete Domicilio:</span>
              <span>${window.db.formatMoney(d.deliveryFee)}</span>
            </div>
          ` : ''}
        </div>

        <!-- Payment & Delivery Driver Badge -->
        <div class="grid grid-cols-2 gap-2 text-[11px]">
          <div class="p-2 bg-amber-50/80 rounded-xl border border-amber-200/80 text-amber-950 font-bold">
            <span class="block text-[9px] uppercase tracking-wider text-amber-700 font-black">Medio de Pago</span>
            <div class="truncate mt-0.5">${d.paymentMethod}</div>
            ${d.changeNeeded > 0 ? `
              <div class="text-[10px] text-rose-700 font-black mt-0.5">Cambio: ${window.db.formatMoney(d.changeNeeded)}</div>
            ` : ''}
          </div>

          <div class="p-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 font-semibold">
            <span class="block text-[9px] uppercase tracking-wider text-slate-400 font-black">Repartidor</span>
            <div class="truncate font-bold text-slate-900 mt-0.5">${d.driverName || 'Sin asignar'}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">⏱️ ${d.estimatedTime || '30-40 min'}</div>
          </div>
        </div>

        <!-- Actions Toolbar -->
        <div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1">
            <button type="button" onclick="window.deliveries.openDeliveryModal('${d.id}')" class="p-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl transition shadow-2xs" title="Editar Pedido (Platos, Dirección, Teléfono, Notas)">
              <i data-lucide="edit-3" class="w-4 h-4 text-amber-700"></i>
            </button>

            ${isDelivery && d.customerPhone ? `
              <button type="button" onclick="window.deliveries.sendDriverWhatsApp('${d.id}')" class="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl transition shadow-2xs" title="Enviar Hoja de Ruta al Domiciliario por WhatsApp">
                <i data-lucide="bike" class="w-4 h-4 text-emerald-600"></i>
              </button>
              <button type="button" onclick="window.deliveries.sendCustomerWhatsApp('${d.id}')" class="p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl transition shadow-2xs" title="Avisar al Cliente por WhatsApp según estado">
                <i data-lucide="message-circle" class="w-4 h-4 text-blue-600"></i>
              </button>
            ` : ''}

            <button type="button" onclick="window.deliveries.printThermalSticker('${d.id}')" class="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl transition shadow-2xs" title="Imprimir Comandas / Rótulo Térmico">
              <i data-lucide="printer" class="w-4 h-4"></i>
            </button>

            <button type="button" onclick="window.deliveries.confirmDeleteDelivery('${d.id}', '${d.deliveryNumber}')" class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition" title="Cancelar / Eliminar">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>

          <div class="ml-auto">
            ${nextStatusAction}
          </div>
        </div>
      </div>
    `;
  }

  // --- 3. AVANCE DE ESTADO DEL PIPELINE (3 PASOS DIRECTOS) ---
  advanceStatus(deliveryId, newStatus, isAuto = false) {
    const deliveries = window.db.getDeliveries();
    const d = deliveries.find(del => del.id === deliveryId);
    if (!d) return;

    if (newStatus === 'en_camino' && !d.dispatchedAt) {
      d.dispatchedAt = new Date().toISOString();
    }
    if (newStatus === 'entregado' && !d.deliveredAt) {
      d.deliveredAt = new Date().toISOString();
    }

    const updated = window.db.updateDeliveryStatus(deliveryId, newStatus);
    if (!updated) return;

    if (newStatus === 'entregado') {
      // Registrar venta en historial de ventas automáticamente si no está ya
      const sales = window.db.getSales();
      const alreadySold = sales.some(s => s.saleNumber === updated.deliveryNumber);

      if (!alreadySold) {
        window.db.addSale({
          saleNumber: updated.deliveryNumber,
          customerName: updated.customerName,
          type: updated.type,
          tableOrRef: updated.type === 'Delivery' ? `Domicilio (${updated.address})` : 'Para Llevar (Barra)',
          items: updated.items,
          subtotal: updated.subtotal,
          discount: updated.discount || 0,
          total: updated.total,
          paymentMethod: updated.paymentMethod,
          date: new Date().toISOString(),
          status: 'Completada',
          notes: `Despachado por: ${updated.driverName || 'Personal'}`
        });
      }

      if (isAuto) {
        const settings = window.db.getSettings();
        const mins = settings.deliveryAutoDeliverMinutes || 20;
        window.app.showToast(`🛵 Pedido ${updated.deliveryNumber} completado automáticamente tras ${mins} min en ruta`, 'success');
      } else {
        window.app.showToast(`Pedido ${updated.deliveryNumber} liquidado y marcado como Entregado`, 'success');
      }
    } else if (newStatus === 'en_camino') {
      window.app.showToast(`Pedido ${updated.deliveryNumber} despachado a ruta con ${updated.driverName || 'repartidor'}`, 'info');
    }

    this.render();

    if (window.app) window.app.renderDashboardOverview();
    if (window.cash) window.cash.render();
    if (window.pos && typeof window.pos.renderSalesHistory === 'function') window.pos.renderSalesHistory();
  }

  // --- 4. WHATSAPP AL DOMICILIARIO (HOJA DE RUTA) ---
  sendDriverWhatsApp(deliveryId) {
    const d = window.db.getDeliveries().find(del => del.id === deliveryId);
    if (!d) return;

    const itemsText = (d.items || []).map(it => `• ${it.quantity}x ${it.name}`).join('\n');
    const changeText = d.changeNeeded > 0 ? `Llevar cambio de ${window.db.formatMoney(d.changeNeeded)} (Paga con ${window.db.formatMoney(d.paymentWith)})` : 'Pago exacto o ya transferido';

    const text = `🛵 *NUEVO DOMICILIO SIKKI GASTRO BAR* 🍽️🔥\n\n` +
      `📦 *Pedido:* ${d.deliveryNumber}\n` +
      `👤 *Cliente:* ${d.customerName}\n` +
      `📞 *Celular:* ${d.customerPhone ? `+57 ${d.customerPhone}` : 'Sin teléfono'}\n` +
      `📍 *Dirección:* ${d.address}\n` +
      `🏘️ *Barrio/Sector:* ${d.neighborhood || 'N/A'}\n` +
      `🔎 *Referencia:* ${d.reference || 'Ninguna'}\n\n` +
      `🍽️ *Contenido del Paquete:*\n${itemsText}\n\n` +
      `💰 *Total a Cobrar:* *${window.db.formatMoney(d.total)}*\n` +
      `💵 *Medio de Pago:* ${d.paymentMethod}\n` +
      `🔄 *Cambio Requerido:* ${changeText}\n\n` +
      `📝 *Notas:* ${d.notes || 'Ninguna'}\n\n` +
      `¡Maneja con precaución y entrega impecable! 🏍️💨`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    window.app.showToast('Hoja de despacho enviada a WhatsApp', 'success');
  }

  // --- 5. WHATSAPP AL CLIENTE (MENSAJES DIFERENCIADOS POR ESTADO) ---
  sendCustomerWhatsApp(deliveryId) {
    const d = window.db.getDeliveries().find(del => del.id === deliveryId);
    if (!d || !d.customerPhone) {
      window.app.showToast('El cliente no tiene teléfono celular registrado', 'error');
      return;
    }

    const cleanPhone = d.customerPhone.startsWith('57') ? d.customerPhone : `57${d.customerPhone}`;
    const itemsText = (d.items || []).map(it => `• ${it.quantity}x ${it.name}`).join('\n');
    let text = '';

    if (d.status === 'preparando') {
      // 👨‍🍳 MENSAJE 1: CONFIRMACIÓN Y PREPARACIÓN EN COCINA
      text = `¡Hola ${d.customerName}! 🍽️🔥\n\n` +
        `Te saludamos de *Sikki Gastro Bar*. Te confirmamos que tu pedido *#${d.deliveryNumber}* fue recibido con éxito y *ya se encuentra en proceso de preparación* en nuestros fogones y brasas 👨‍🍳🔥.\n\n` +
        `⏱️ *Tiempo estimado de preparación:* ${d.estimatedTime || '25 a 35 minutos'}\n` +
        `🍽️ *Detalle del Pedido:*\n${itemsText}\n\n` +
        `💰 *Total:* *${window.db.formatMoney(d.total)}* (${d.paymentMethod})\n\n` +
        `¡Te enviaremos otro aviso apenas salga de nuestras instalaciones con nuestro domiciliario! ✨🛵`;
    } else if (d.status === 'en_camino') {
      // 🛵 MENSAJE 2: DESPACHO Y SALIDA A RUTA
      const changeDetail = d.changeNeeded > 0 ? `\n💵 *Llevamos cambio de:* ${window.db.formatMoney(d.changeNeeded)} (Pagas con ${window.db.formatMoney(d.paymentWith)})` : '';
      text = `¡Hola ${d.customerName}! 🛵💨\n\n` +
        `Tu pedido *#${d.deliveryNumber}* de *Sikki Gastro Bar* *ya salió de nuestras instalaciones* y va en camino hacia tu dirección 🍽️🔥.\n\n` +
        `📍 *Dirección de entrega:* ${d.address} ${d.neighborhood ? `(${d.neighborhood})` : ''}\n` +
        `👤 *Repartidor:* ${d.driverName || 'De turno'}\n` +
        `💰 *Total a pagar:* *${window.db.formatMoney(d.total)}* (${d.paymentMethod})${changeDetail}\n\n` +
        `¡Agradecemos tu preferencia y que disfrutes la experiencia Sikki! 🔥🍸`;
    } else {
      // ✅ MENSAJE 3: PEDIDO ENTREGADO
      text = `¡Hola ${d.customerName}! ✨\n\n` +
        `Tu pedido *#${d.deliveryNumber}* de *Sikki Gastro Bar* ha sido completado. Esperamos que disfrutes cada bocado y trago al máximo 🍽️🔥.\n\n` +
        `¡Muchas gracias por elegirnos!`;
    }

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    window.app.showToast('Mensaje de estado enviado al cliente por WhatsApp', 'success');
  }

  // --- 5.1 MODAL DE CONFIGURACIÓN AUTOMÁTICA VS MANUAL DE AUTO-ENTREGA ---
  openAutoDeliverConfigModal() {
    const settings = window.db.getSettings();
    const isEnabled = settings.deliveryAutoDeliverEnabled !== false;
    const currentMins = settings.deliveryAutoDeliverMinutes || 20;

    const modalHTML = `
      <div id="autodeliver-config-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="timer" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Control de Auto-Entrega</h3>
                <span class="text-[10px] text-[#FFA841]">Sikki Gastro Bar • Pipeline en Ruta</span>
              </div>
            </div>
            <button onclick="document.getElementById('autodeliver-config-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.deliveries.saveAutoDeliverConfig(event)" class="p-5 space-y-4 text-xs">
            
            <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <label class="flex items-center justify-between cursor-pointer">
                <div>
                  <span class="font-black text-slate-900 block text-xs">Paso Automático a "Entregado"</span>
                  <span class="text-[11px] text-slate-500 block">Completar pedidos tras cumplir el tiempo en ruta</span>
                </div>
                <input type="checkbox" id="cfg-autodeliver-toggle" ${isEnabled ? 'checked' : ''} onchange="window.deliveries.toggleConfigMinsSection(this.checked)" class="w-5 h-5 rounded text-[#742622] accent-[#742622]">
              </label>
            </div>

            <div id="cfg-autodeliver-mins-section" class="space-y-3 ${isEnabled ? '' : 'opacity-50 pointer-events-none'}">
              <div>
                <label class="block text-xs font-black text-slate-700 uppercase mb-1">Minutos de Espera en Ruta:</label>
                <div class="grid grid-cols-4 gap-1.5">
                  <button type="button" onclick="window.deliveries.setCfgMinutes(15)" class="cfg-min-chip py-2 rounded-xl text-xs font-black transition ${currentMins === 15 ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">15 min</button>
                  <button type="button" onclick="window.deliveries.setCfgMinutes(20)" class="cfg-min-chip py-2 rounded-xl text-xs font-black transition ${currentMins === 20 ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">20 min</button>
                  <button type="button" onclick="window.deliveries.setCfgMinutes(30)" class="cfg-min-chip py-2 rounded-xl text-xs font-black transition ${currentMins === 30 ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">30 min</button>
                  <button type="button" onclick="window.deliveries.setCfgMinutes(45)" class="cfg-min-chip py-2 rounded-xl text-xs font-black transition ${currentMins === 45 ? 'bg-[#742622] text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">45 min</button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">O Tiempo Personalizado (minutos):</label>
                <input type="number" min="5" max="120" id="cfg-autodeliver-custom-mins" value="${currentMins}" class="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-black text-slate-800 outline-none">
              </div>
            </div>

            <div class="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl text-[11px] text-blue-900 space-y-1">
              <p class="font-bold flex items-center gap-1"><i data-lucide="info" class="w-3.5 h-3.5 text-blue-600"></i> Control Total</p>
              <p>Aunque esté activo el modo automático, siempre podrás hacer clic en <strong>[ Marcar Entregado ]</strong> para cerrar el pedido antes de tiempo si el repartidor ya llegó.</p>
            </div>

            <div class="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
              <button type="button" onclick="document.getElementById('autodeliver-config-modal').remove()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> Guardar Preferencia
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  toggleConfigMinsSection(checked) {
    const sec = document.getElementById('cfg-autodeliver-mins-section');
    if (sec) {
      if (checked) {
        sec.classList.remove('opacity-50', 'pointer-events-none');
      } else {
        sec.classList.add('opacity-50', 'pointer-events-none');
      }
    }
  }

  setCfgMinutes(mins) {
    const input = document.getElementById('cfg-autodeliver-custom-mins');
    if (input) input.value = mins;

    document.querySelectorAll('.cfg-min-chip').forEach(btn => {
      btn.className = 'cfg-min-chip py-2 rounded-xl text-xs font-black transition bg-slate-100 hover:bg-slate-200 text-slate-700';
    });
    event.target.className = 'cfg-min-chip py-2 rounded-xl text-xs font-black transition bg-[#742622] text-white shadow-xs';
  }

  saveAutoDeliverConfig(e) {
    e.preventDefault();
    const toggle = document.getElementById('cfg-autodeliver-toggle');
    const input = document.getElementById('cfg-autodeliver-custom-mins');

    const isEnabled = toggle ? toggle.checked : true;
    const mins = input ? (parseInt(input.value, 10) || 20) : 20;

    const settings = window.db.getSettings();
    settings.deliveryAutoDeliverEnabled = isEnabled;
    settings.deliveryAutoDeliverMinutes = mins;
    window.db.saveSettings(settings);

    const modal = document.getElementById('autodeliver-config-modal');
    if (modal) modal.remove();

    window.app.showToast(isEnabled ? `Auto-entrega activada (${mins} min)` : 'Modo de entrega manual activado', 'success');
    this.render();
  }

  // --- 6. IMPRESIÓN AUTOMÁTICA DE COMANDAS & RÓTULO TÉRMICO ---
  printThermalSticker(deliveryId) {
    const d = window.db.getDeliveries().find(del => del.id === deliveryId);
    if (d) {
      this.printAutomaticComandas(d);
    }
  }

  printAutomaticComandas(d) {
    if (!d || !d.items || d.items.length === 0) return;

    const products = window.db.getProducts();
    const settings = window.db.getSettings();

    const fallbackPopupPrint = () => {
      const timeStr = d.createdAt ? new Date(d.createdAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
      const dateStr = d.createdAt ? new Date(d.createdAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });

      const cocinaItems = [];
      const barraItems = [];

      d.items.forEach(it => {
        const prod = products.find(p => p.id === it.productId);
        const isBar = prod && (prod.categoryId === 'cat_3' || prod.categoryId === 'cat_4');
        if (isBar) {
          barraItems.push(it);
        } else {
          cocinaItems.push(it);
        }
      });

      let ticketsHTML = '';

      if (cocinaItems.length > 0) {
        const itemsList = cocinaItems.map(it => `
          <div style="margin-bottom:6px;">
            <div style="display:flex; justify-content:space-between; font-weight:900; font-size:16px; line-height:1.25;">
              <span>[ ${it.quantity} ] ${String(it.name || '').toUpperCase()}</span>
            </div>
            ${it.notes ? `<div style="padding-left:12px; font-size:12.5px; font-weight:900; color:#000;">>>> NOTA: ${it.notes}</div>` : ''}
          </div>
        `).join('');

        ticketsHTML += `
          <div class="ticket-page" style="padding-bottom: 8px; margin-bottom: 8px; border-bottom: 2px dashed #000;">
            <div class="text-center">
              <div style="font-size:15px; font-weight:900; letter-spacing:1px;">*** COMANDA DE COCINA ***</div>
              <div style="font-size:10px; font-weight:900;">${settings.restaurantName || 'SIKKI | GASTRO BAR'}</div>
              <div style="font-size:16px; font-weight:900; margin:4px 0; border:2px solid #000; padding:4px;">[ ${d.deliveryNumber} ] - ${d.type.toUpperCase()}</div>
            </div>
            <div style="font-size:11px; font-weight:900; margin:4px 0;">
              <div>HORA: ${timeStr} | FECHA: ${dateStr}</div>
              <div>CLIENTE: ${d.customerName}</div>
              ${d.type === 'Delivery' ? `<div>DIRECCIÓN: ${d.address} ${d.neighborhood ? `(${d.neighborhood})` : ''}</div>` : '<div>MODO: RETIRO EN BARRA</div>'}
              ${d.notes ? `<div style="font-size:11px; font-weight:900; margin-top:2px; padding:2px 4px; border:1px solid #000;">OBS: ${d.notes}</div>` : ''}
            </div>
            <div class="border-top"></div>
            <div style="font-weight:900; font-size:11px; margin-bottom:5px;">PLATOS AL FUEGO & COCINA:</div>
            ${itemsList}
            <div class="border-top"></div>
            <div style="display:flex; justify-content:space-between; font-weight:900; font-size:12px;">
              <span>TOTAL PLATOS COCINA:</span>
              <span>${cocinaItems.reduce((a, i) => a + i.quantity, 0)} UNIDADES</span>
            </div>
          </div>
        `;
      }

      if (barraItems.length > 0) {
        const itemsList = barraItems.map(it => `
          <div style="margin-bottom:6px;">
            <div style="display:flex; justify-content:space-between; font-weight:900; font-size:16px; line-height:1.25;">
              <span>[ ${it.quantity} ] ${String(it.name || '').toUpperCase()}</span>
            </div>
            ${it.notes ? `<div style="padding-left:12px; font-size:12.5px; font-weight:900; color:#000;">>>> NOTA: ${it.notes}</div>` : ''}
          </div>
        `).join('');

        ticketsHTML += `
          <div class="ticket-page" style="padding-bottom: 8px; margin-bottom: 8px; border-bottom: 2px dashed #000;">
            <div class="text-center">
              <div style="font-size:15px; font-weight:900; letter-spacing:1px;">*** COMANDA DE BARRA ***</div>
              <div style="font-size:10px; font-weight:900;">${settings.restaurantName || 'SIKKI | GASTRO BAR'}</div>
              <div style="font-size:16px; font-weight:900; margin:4px 0; border:2px solid #000; padding:4px;">[ ${d.deliveryNumber} ] - ${d.type.toUpperCase()}</div>
            </div>
            <div style="font-size:11px; font-weight:900; margin:4px 0;">
              <div>HORA: ${timeStr} | FECHA: ${dateStr}</div>
              <div>CLIENTE: ${d.customerName}</div>
              ${d.type === 'Delivery' ? `<div>DIRECCIÓN: ${d.address} ${d.neighborhood ? `(${d.neighborhood})` : ''}</div>` : '<div>MODO: RETIRO EN BARRA</div>'}
              ${d.notes ? `<div style="font-size:11px; font-weight:900; margin-top:2px; padding:2px 4px; border:1px solid #000;">OBS: ${d.notes}</div>` : ''}
            </div>
            <div class="border-top"></div>
            <div style="font-weight:900; font-size:11px; margin-bottom:5px;">CÓCTELES DE AUTOR & BEBIDAS:</div>
            ${itemsList}
            <div class="border-top"></div>
            <div style="display:flex; justify-content:space-between; font-weight:900; font-size:12px;">
              <span>TOTAL BEBIDAS BARRA:</span>
              <span>${barraItems.reduce((a, i) => a + i.quantity, 0)} UNIDADES</span>
            </div>
          </div>
        `;
      }

      const allItemsList = d.items.map(it => `
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:14.5px; font-weight:900; line-height:1.25;">
          <span style="padding-right:6px;">${it.quantity}x ${String(it.name || '').toUpperCase()}</span>
          <span style="white-space:nowrap;">${window.db.formatMoney(it.subtotal)}</span>
        </div>
        ${it.notes ? `<div style="font-size:12px; font-weight:900; color:#000; padding-left:10px; margin-bottom:3px;">• ${it.notes}</div>` : ''}
      `).join('');

      ticketsHTML += `
        <div class="ticket-page" style="padding-bottom: 6px;">
          <div class="text-center">
            <div style="font-size:15px; font-weight:900;">${settings.restaurantName || 'SIKKI GASTRO BAR'}</div>
            <div style="font-size:10px; font-weight:900;">"Nacidos del fuego, hechos para el antojo"</div>
            <div style="font-size:11px; font-weight:900; margin-top:2px;">NIT: 901.482.910-4</div>
            <div class="border-top"></div>
            <div style="font-size:13px; font-weight:900;">RÓTULO DE DESPACHO & BOLSA</div>
            <div style="font-size:16px; font-weight:900; margin:3px 0;">[ ${d.deliveryNumber} ] - ${d.type.toUpperCase()}</div>
          </div>

          <div class="border-box">
            <div>CLIENTE: ${d.customerName}</div>
            <div>CELULAR: ${d.customerPhone || 'Sin celular'}</div>
            ${d.type === 'Delivery' ? `
              <div style="margin-top:3px;">DIRECCIÓN: ${d.address}</div>
              <div>BARRIO: ${d.neighborhood || 'N/A'}</div>
              <div>REF: ${d.reference || 'Ninguna'}</div>
            ` : '<div>RETIRO: EN BARRA SIKKI</div>'}
          </div>

          <div class="border-top"></div>
          <div style="font-weight:900; margin-bottom:4px; font-size:11px;">DETALLE DE PRODUCTOS:</div>
          ${allItemsList}

          <div class="border-top"></div>
          <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:900;">
            <span>Subtotal:</span>
            <span>${window.db.formatMoney(d.subtotal)}</span>
          </div>
          ${d.deliveryFee > 0 ? `
            <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:900;">
              <span>Flete Domicilio:</span>
              <span>${window.db.formatMoney(d.deliveryFee)}</span>
            </div>
          ` : ''}
          <div style="display:flex; justify-content:space-between; font-size:14px; font-weight:900; margin-top:3px;">
            <span>TOTAL A COBRAR:</span>
            <span>${window.db.formatMoney(d.total)}</span>
          </div>

          <div class="border-box" style="margin-top:6px; font-size:11px; font-weight:900;">
            <div>MÉTODO DE PAGO: ${d.paymentMethod}</div>
            ${d.changeNeeded > 0 ? `
              <div>PAGA CON: ${window.db.formatMoney(d.paymentWith)}</div>
              <div>CAMBIO A LLEVAR: ${window.db.formatMoney(d.changeNeeded)}</div>
            ` : '<div>CAMBIO: VALOR EXACTO</div>'}
            <div>REPARTIDOR: ${d.driverName || 'Asignado'}</div>
            <div>TIEMPO ESTIMADO: ${d.estimatedTime || '30-40 min'}</div>
          </div>

          ${d.notes ? `
            <div style="font-size:11px; font-weight:900; margin-top:4px;">NOTAS: ${d.notes}</div>
          ` : ''}

          <div class="border-top"></div>
          <div class="text-center" style="font-size:10px; font-weight:900;">
            Hora salida: ${timeStr} - ¡Gracias por su compra!
          </div>
        </div>
      `;

      const printHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Comandas #${d.deliveryNumber} - Sikki Gastro Bar</title>
          <style>
            @page { size: auto; margin: 0; }
            *, *::before, *::after { box-sizing: border-box; font-weight: 900 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            html, body {
              margin: 0 auto;
              padding: 0;
              background: #fff;
              color: #000;
              font-family: Arial, 'Helvetica Neue', sans-serif;
              font-weight: 900;
              width: 72mm;
              max-width: 72mm;
              font-size: 11px;
              line-height: 1.25;
            }
            .ticket-page {
              width: 72mm;
              max-width: 72mm;
              margin: 0 auto;
              padding: 2mm 1mm;
              page-break-inside: avoid;
              break-inside: avoid;
            }
            .ticket-page:not(:last-child) {
              page-break-after: always;
              break-after: page;
            }
            .ticket-page:last-child {
              page-break-after: avoid;
              break-after: avoid;
            }
            .text-center { text-align: center; }
            .bold { font-weight: 900; }
            .border-top { border-top: 1px dashed #000; margin: 5px 0; }
            .border-box { border: 2px solid #000; padding: 4px; margin: 4px 0; border-radius: 4px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          ${ticketsHTML}
        </body>
        </html>
      `;

      const printWin = window.open('', '_blank', 'width=380,height=650');
      if (printWin) {
        printWin.document.write(printHTML);
        printWin.document.close();
      }
    };

    if (window.sikkiPrint) {
      const tickets = window.sikkiPrint.buildDeliveryTickets({ d, settings, products });
      window.sikkiPrint.sendDirect(tickets, fallbackPopupPrint);
    } else {
      fallbackPopupPrint();
    }
  }

  // --- 7. MODAL DE CREACIÓN / EDICIÓN DE PEDIDO A DOMICILIO & PARA LLEVAR ---
  openDeliveryModal(deliveryId = null) {
    const isEdit = !!deliveryId;
    const categories = window.db.getCategories();
    const drivers = window.db.getDeliveryDrivers();

    let editingDelivery = null;
    if (isEdit) {
      editingDelivery = window.db.getDeliveries().find(d => d.id === deliveryId);
      if (!editingDelivery) {
        window.app.showToast('Pedido no encontrado', 'error');
        return;
      }
      this.selectedDeliveryCart = (editingDelivery.items || []).map(it => ({ ...it }));
      this.currentDeliveryFee = editingDelivery.deliveryFee !== undefined ? editingDelivery.deliveryFee : (window.db.getSettings().deliveryFee || 5000);
      this.currentPaymentWith = editingDelivery.paymentWith || 0;
    } else {
      this.selectedDeliveryCart = [];
      this.currentDeliveryFee = window.db.getSettings().deliveryFee || 5000;
      this.currentPaymentWith = 0;
    }

    this.modalProductCategory = 'all';
    this.modalProductSearch = '';
    this.editingDeliveryId = deliveryId;

    const isTakeaway = isEdit && editingDelivery.type === 'Para Llevar';
    const payMethod = isEdit ? editingDelivery.paymentMethod : 'Efectivo';
    const driverId = isEdit ? (editingDelivery.driverId || '') : '';
    const estTime = isEdit ? (editingDelivery.estimatedTime || (window.db.getSettings().deliveryEstimatedTime || '35 a 45 min')) : (window.db.getSettings().deliveryEstimatedTime || '35 a 45 min');

    const modalHTML = `
      <div id="delivery-modal" class="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-5xl w-full max-h-[94vh] flex flex-col modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <!-- Header -->
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2.5">
              <span class="p-2 bg-[#FFA841]/20 text-[#FFA841] rounded-2xl border border-[#FFA841]/30">
                <i data-lucide="${isEdit ? 'edit-3' : 'bike'}" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-base font-black text-white">${isEdit ? `✏️ Modificar Pedido #${editingDelivery.deliveryNumber}` : 'Nuevo Pedido a Domicilio / Para Llevar'}</h3>
                <span class="text-xs text-[#FFA841] font-semibold">${isEdit ? 'Edita platos, notas de cocina, cantidades, dirección o teléfono' : 'Toma rápida de pedidos con catálogo visual & chips de cambio'}</span>
              </div>
            </div>
            <button onclick="document.getElementById('delivery-modal').remove()" class="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Body: 2 Columns (Left: Visual Catalog / Right: Delivery Details & Cart) -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-0 flex-1 overflow-hidden">
            
            <!-- LEFT COLUMN: VISUAL PRODUCT CATALOG -->
            <div class="lg:col-span-7 p-4 bg-slate-50/70 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col space-y-3 overflow-hidden">
              
              <!-- Search & Category Bar -->
              <div class="space-y-2 shrink-0">
                <div class="relative">
                  <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
                  <input type="text" id="del-modal-search" oninput="window.deliveries.handleModalSearch(this.value)" placeholder="Buscar por nombre de plato, cóctel o bebida..." class="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-[#FFA841] outline-none shadow-2xs">
                </div>

                <!-- Category Pills -->
                <div class="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                  <button type="button" onclick="window.deliveries.setModalCategory('all')" id="del-cat-pill-all" class="del-cat-pill px-3 py-1.5 rounded-xl text-xs font-black transition shrink-0 bg-[#742622] text-white shadow-xs">
                    🌟 Todos
                  </button>
                  ${categories.map(c => `
                    <button type="button" onclick="window.deliveries.setModalCategory('${c.id}')" id="del-cat-pill-${c.id}" class="del-cat-pill px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs">
                      ${c.icon || '🍽️'} ${c.name}
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Product Cards Grid -->
              <div id="del-modal-products-grid" class="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2.5 custom-scrollbar min-h-[220px]">
                <!-- Populated by renderModalProductsGrid() -->
              </div>
            </div>

            <!-- RIGHT COLUMN: DELIVERY DATA & CART -->
            <form onsubmit="window.deliveries.handleSaveDelivery(event, '${isEdit ? editingDelivery.id : ''}')" class="lg:col-span-5 p-4 flex flex-col justify-between overflow-y-auto space-y-3.5 bg-white custom-scrollbar">
              
              <div class="space-y-3">
                <!-- Order Type Toggle -->
                <div class="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl shrink-0">
                  <label class="flex items-center justify-center gap-2 p-2 rounded-xl font-black text-xs cursor-pointer transition has-[:checked]:bg-[#742622] has-[:checked]:text-white text-slate-700">
                    <input type="radio" name="modal-del-type" value="Delivery" ${!isTakeaway ? 'checked' : ''} onchange="window.deliveries.toggleModalTypeFields(this.value)" class="hidden">
                    <i data-lucide="bike" class="w-3.5 h-3.5"></i> Domicilio
                  </label>
                  <label class="flex items-center justify-center gap-2 p-2 rounded-xl font-black text-xs cursor-pointer transition has-[:checked]:bg-[#742622] has-[:checked]:text-white text-slate-700">
                    <input type="radio" name="modal-del-type" value="Para Llevar" ${isTakeaway ? 'checked' : ''} onchange="window.deliveries.toggleModalTypeFields(this.value)" class="hidden">
                    <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i> Para Llevar
                  </label>
                </div>

                <!-- Customer Details with Smart Phone Autocomplete -->
                <div class="space-y-2">
                  <div class="grid grid-cols-2 gap-2">
                    <div class="relative">
                      <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                        <span>WhatsApp / Tel *</span>
                        <span class="text-[9px] text-[#742622] font-black uppercase tracking-tight flex items-center gap-0.5" title="Ingresa el celular para autocompletar cliente y dirección">
                          <i data-lucide="sparkles" class="w-3 h-3 text-[#FFA841]"></i> Auto-llena
                        </span>
                      </label>
                      <input type="tel" id="del-cust-phone" required value="${isEdit ? (editingDelivery.customerPhone || '') : ''}" placeholder="300 123 4567" autocomplete="off" oninput="window.deliveries.handlePhoneAutocomplete(this.value)" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#FFA841] outline-none">
                      
                      <!-- Smart Phone Autocomplete Dropdown List -->
                      <div id="del-phone-suggestions" class="hidden absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 max-h-48 overflow-y-auto p-1.5 space-y-1 custom-scrollbar">
                      </div>
                    </div>

                    <div>
                      <label class="block text-[11px] font-bold text-slate-700 uppercase mb-1">Nombre del Cliente *</label>
                      <input type="text" id="del-cust-name" required value="${isEdit ? (editingDelivery.customerName || '') : ''}" placeholder="Nombre..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#FFA841] outline-none">
                    </div>
                  </div>

                  <!-- Autocomplete Success Feedback Banner -->
                  <div id="del-phone-autofill-banner" class="hidden p-2 rounded-xl bg-amber-50 border border-[#FFA841]/40 text-[#742622] text-[11px] font-bold flex items-center justify-between">
                    <span class="flex items-center gap-1.5 truncate">
                      <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#FFA841] shrink-0"></i>
                      <span id="del-phone-autofill-text" class="truncate font-semibold">Cliente autocompletado</span>
                    </span>
                    <button type="button" onclick="document.getElementById('del-phone-autofill-banner').classList.add('hidden')" class="text-slate-400 hover:text-slate-700 px-1 text-xs">✕</button>
                  </div>
                </div>

                <!-- Address Section (Hidden if Para Llevar) -->
                <div id="del-address-section" class="${isTakeaway ? 'hidden' : ''} space-y-2 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs">
                  <div>
                    <label class="block text-[10px] font-bold text-slate-600 uppercase mb-1">Dirección Exacta *</label>
                    <input type="text" id="del-cust-address" value="${isEdit ? (editingDelivery.address || '') : ''}" placeholder="Ej: Calle 10 # 32-45, Apto 402" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-[#FFA841] outline-none">
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label class="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Barrio</label>
                      <input type="text" id="del-cust-neighborhood" value="${isEdit ? (editingDelivery.neighborhood || '') : ''}" placeholder="Ej: Poblado" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-[11px]">
                    </div>
                    <div>
                      <label class="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Referencia</label>
                      <input type="text" id="del-cust-reference" value="${isEdit ? (editingDelivery.reference || '') : ''}" placeholder="Ej: Edif. Acanto" class="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-[11px]">
                    </div>
                  </div>

                  <!-- 💾 Checkbox manual para guardar cliente -->
                  <div class="pt-1">
                    <label class="flex items-center gap-2 p-2 bg-amber-50/70 hover:bg-amber-100/60 border border-amber-200/80 rounded-xl text-[11px] font-bold text-amber-950 cursor-pointer select-none transition">
                      <input type="checkbox" id="del-save-customer-checkbox" class="w-3.5 h-3.5 rounded text-[#742622] accent-[#742622]">
                      <span class="flex items-center gap-1">
                        <i data-lucide="bookmark-plus" class="w-3.5 h-3.5 text-[#742622]"></i> Guardar este cliente para autocompletar en futuros pedidos
                      </span>
                    </label>
                  </div>
                </div>

                <!-- Selected Cart Preview -->
                <div>
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-black text-slate-700 uppercase">Platos & Bebidas del Pedido:</span>
                    <span id="del-cart-count-badge" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">0 ítems</span>
                  </div>
                  <div id="del-modal-cart-container" class="p-2.5 bg-slate-50 border border-slate-200 rounded-2xl min-h-[100px] max-h-[160px] overflow-y-auto space-y-2 custom-scrollbar">
                    <!-- Cart items rendered here -->
                  </div>
                </div>

                <!-- ⚡ OPTIMIZACIÓN 3: CHIPS RÁPIDOS DE FLETE -->
                <div id="del-fee-section" class="${isTakeaway ? 'hidden' : ''} p-3 bg-blue-50/60 border border-blue-200/80 rounded-2xl space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-black text-blue-950 uppercase flex items-center gap-1">
                      <i data-lucide="map-pin" class="w-3.5 h-3.5 text-blue-600"></i> Flete Domicilio ($ COP):
                    </span>
                    <input type="number" step="500" min="0" id="del-fee-input" value="${isEdit ? editingDelivery.deliveryFee : 6000}" oninput="window.deliveries.handleCustomFeeInput(this.value)" class="w-24 px-2 py-1 bg-white border border-blue-300 rounded-lg text-xs font-black text-blue-700 text-right outline-none">
                  </div>
                  <!-- Quick Fee Chips -->
                  <div class="flex flex-wrap gap-1 pt-1">
                    <button type="button" data-fee="0" onclick="window.deliveries.setQuickFee(0)" class="quick-fee-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition">Gratis ($0)</button>
                    <button type="button" data-fee="5000" onclick="window.deliveries.setQuickFee(5000)" class="quick-fee-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition">$ 5.000</button>
                    <button type="button" data-fee="6000" onclick="window.deliveries.setQuickFee(6000)" class="quick-fee-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition">$ 6.000</button>
                    <button type="button" data-fee="8000" onclick="window.deliveries.setQuickFee(8000)" class="quick-fee-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition">$ 8.000</button>
                    <button type="button" data-fee="10000" onclick="window.deliveries.setQuickFee(10000)" class="quick-fee-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition">$ 10.000</button>
                  </div>
                </div>

                <!-- ⚡ MEDIO DE PAGO & CHIPS RÁPIDOS DE CAMBIO -->
                <div class="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
                  <div>
                    <label class="block text-[10px] font-black text-amber-950 uppercase mb-1">Medio de Pago</label>
                    <select id="del-pay-method" onchange="window.deliveries.handlePaymentMethodChange(this.value)" class="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                      <option value="Efectivo" ${payMethod === 'Efectivo' ? 'selected' : ''}>💵 Efectivo contraentrega</option>
                      <option value="Transferencia / Nequi / Daviplata" ${payMethod.includes('Nequi') || payMethod.includes('Daviplata') || payMethod === 'Transferencia / Nequi / Daviplata' ? 'selected' : ''}>📱 Transferencia Nequi / Daviplata</option>
                      <option value="Transferencia Bancolombia" ${payMethod.includes('Bancolombia') ? 'selected' : ''}>📱 Transferencia Bancolombia / QR</option>
                      <option value="Tarjeta" ${payMethod.includes('Tarjeta') || payMethod.includes('Datáfono') || payMethod.includes('Datafono') ? 'selected' : ''}>💳 Datáfono / Tarjeta</option>
                      <option value="Pago Mixto" ${payMethod.includes('Mixto') ? 'selected' : ''}>🔀 Pago Mixto (Efectivo + Transferencia)</option>
                    </select>
                  </div>

                  <!-- Cash specific change section -->
                  <div id="del-cash-change-container" class="${payMethod !== 'Efectivo' ? 'hidden' : ''} space-y-2">
                    <div>
                      <label class="block text-[10px] font-black text-amber-950 uppercase mb-1">Paga con ($ COP)</label>
                      <input type="number" step="1000" min="0" id="del-pay-with" value="${isEdit && editingDelivery.paymentWith ? editingDelivery.paymentWith : ''}" placeholder="0" oninput="window.deliveries.handleCustomPayWith(this.value)" class="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                    </div>

                    <!-- Quick Cash Bill Chips -->
                    <div>
                      <span class="text-[10px] font-bold text-amber-900 block mb-1">Billetes Rápidos para Cambio:</span>
                      <div class="flex flex-wrap gap-1">
                        <button type="button" data-pay="exact" onclick="window.deliveries.setQuickPayWith('exact')" class="quick-pay-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 transition">Exacto</button>
                        <button type="button" data-pay="20000" onclick="window.deliveries.setQuickPayWith(20000)" class="quick-pay-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 transition">$ 20.000</button>
                        <button type="button" data-pay="50000" onclick="window.deliveries.setQuickPayWith(50000)" class="quick-pay-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 transition">$ 50.000</button>
                        <button type="button" data-pay="100000" onclick="window.deliveries.setQuickPayWith(100000)" class="quick-pay-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 transition">$ 100.000</button>
                      </div>
                    </div>

                    <!-- Live Change Alert Display -->
                    <div id="del-modal-change-banner" class="hidden p-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-xs flex items-center justify-between">
                      <span>💵 Llevar cambio:</span>
                      <span id="del-modal-change-amount" class="font-black">$ 0</span>
                    </div>
                  </div>

                  <!-- Mixed payment breakdown fields -->
                  <div id="del-mixed-payment-container" class="${payMethod !== 'Pago Mixto' ? 'hidden' : ''} space-y-2 p-2.5 bg-white rounded-xl border border-amber-300">
                    <div class="grid grid-cols-2 gap-2">
                      <div>
                        <label class="block text-[10px] font-bold text-slate-700 uppercase mb-0.5">Monto en Efectivo ($)</label>
                        <input type="number" step="1000" min="0" id="del-mixed-cash" value="${isEdit && editingDelivery.mixedDetails ? (editingDelivery.mixedDetails.cash || '') : ''}" placeholder="0" oninput="window.deliveries.recalcMixedTotals()" class="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-900 outline-none">
                      </div>
                      <div>
                        <label class="block text-[10px] font-bold text-slate-700 uppercase mb-0.5">Monto Digital ($)</label>
                        <input type="number" step="1000" min="0" id="del-mixed-digital" value="${isEdit && editingDelivery.mixedDetails ? (editingDelivery.mixedDetails.digital || '') : ''}" placeholder="0" oninput="window.deliveries.recalcMixedTotals()" class="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-purple-900 outline-none">
                      </div>
                    </div>
                    <div>
                      <label class="block text-[9px] font-bold text-slate-500 uppercase mb-0.5">Canal Digital</label>
                      <select id="del-mixed-type" class="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none">
                        <option value="Transferencia / Nequi / Daviplata" ${isEdit && editingDelivery.mixedDetails && editingDelivery.mixedDetails.digitalType === 'Transferencia / Nequi / Daviplata' ? 'selected' : ''}>📱 Nequi / Daviplata</option>
                        <option value="Transferencia Bancolombia" ${isEdit && editingDelivery.mixedDetails && editingDelivery.mixedDetails.digitalType === 'Transferencia Bancolombia' ? 'selected' : ''}>📱 Bancolombia / QR</option>
                        <option value="Tarjeta" ${isEdit && editingDelivery.mixedDetails && editingDelivery.mixedDetails.digitalType === 'Tarjeta' ? 'selected' : ''}>💳 Datáfono / Tarjeta</option>
                      </select>
                    </div>
                  </div>
                </div>

                <!-- Driver and Estimated Time -->
                <div class="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label class="block text-[10px] font-bold text-slate-600 uppercase mb-1">Repartidor</label>
                    <select id="del-driver-select" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800">
                      <option value="">Sin Asignar (Luego)</option>
                      ${drivers.map(d => `<option value="${d.id}" data-name="${d.name}" ${driverId === d.id ? 'selected' : ''}>${d.name}</option>`).join('')}
                    </select>
                  </div>

                  <div>
                    <label class="block text-[10px] font-bold text-slate-600 uppercase mb-1">Tiempo Estimado</label>
                    <select id="del-time-select" class="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800">
                      <option value="20-30 min" ${estTime === '20-30 min' ? 'selected' : ''}>20-30 min</option>
                      <option value="30-40 min" ${estTime === '30-40 min' ? 'selected' : ''}>30-40 min</option>
                      <option value="40-55 min" ${estTime === '40-55 min' ? 'selected' : ''}>40-55 min</option>
                      <option value="60+ min" ${estTime === '60+ min' ? 'selected' : ''}>60+ min</option>
                    </select>
                  </div>
                </div>

                <div>
                  <input type="text" id="del-notes" value="${isEdit ? (editingDelivery.notes || '') : ''}" placeholder="Notas generales: salsas extra, sin cubiertos, llamar al llegar..." class="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                </div>

                <!-- 🖨️ Auto-Print Toggle Option -->
                <div class="p-2.5 bg-slate-100/90 border border-slate-200 rounded-xl flex items-center justify-between">
                  <label class="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer select-none">
                    <input type="checkbox" id="del-auto-print-comandas" ${isEdit ? '' : 'checked'} class="w-4 h-4 rounded text-[#742622] accent-[#742622]">
                    <span class="flex items-center gap-1">
                      <i data-lucide="printer" class="w-3.5 h-3.5 text-[#742622]"></i> ${isEdit ? 'Re-imprimir comanda con las modificaciones' : 'Imprimir comandas de preparación'}
                    </span>
                  </label>
                  <span class="text-[10px] font-bold text-slate-500 uppercase">Cocina / Barra / Rótulo</span>
                </div>
              </div>

              <!-- Footer Total & Submit Button -->
              <div class="pt-3 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
                <div>
                  <span class="text-[10px] text-slate-400 font-bold uppercase block">Total a Cobrar:</span>
                  <span id="del-modal-total-display" class="text-xl font-black text-[#742622]">$ 0</span>
                </div>

                <div class="flex items-center gap-2">
                  <button type="button" onclick="document.getElementById('delivery-modal').remove()" class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                    Cancelar
                  </button>
                  <button type="submit" class="px-4 py-2.5 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition shadow-md flex items-center gap-1.5">
                    <i data-lucide="${isEdit ? 'save' : 'check'}" class="w-4 h-4 text-[#FFA841]"></i> ${isEdit ? 'Guardar Cambios' : 'Crear Pedido'}
                  </button>
                </div>
              </div>

            </form>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
    this.renderModalProductsGrid();
    this.renderModalCart();
    this.recalcModalTotals();
  }

  // --- ⚡ OPTIMIZACIÓN 4: RENDERIZADO VISUAL DE PRODUCTOS EN EL MODAL ---
  setModalCategory(catId) {
    this.modalProductCategory = catId;
    document.querySelectorAll('.del-cat-pill').forEach(btn => {
      if (btn.id === `del-cat-pill-${catId}`) {
        btn.className = 'del-cat-pill px-3 py-1.5 rounded-xl text-xs font-black transition shrink-0 bg-[#742622] text-white shadow-xs';
      } else {
        btn.className = 'del-cat-pill px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs';
      }
    });
    this.renderModalProductsGrid();
  }

  handleModalSearch(query) {
    this.modalProductSearch = (query || '').toLowerCase().trim();
    this.renderModalProductsGrid();
  }

  renderModalProductsGrid() {
    const container = document.getElementById('del-modal-products-grid');
    if (!container) return;

    let products = window.db.getProducts().filter(p => p.active !== false);

    if (this.modalProductCategory !== 'all') {
      products = products.filter(p => p.categoryId === this.modalProductCategory);
    }

    if (this.modalProductSearch) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(this.modalProductSearch) ||
        (p.description && p.description.toLowerCase().includes(this.modalProductSearch))
      );
    }

    if (products.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-10 text-slate-400 text-xs">
          <i data-lucide="search-x" class="w-8 h-8 mx-auto mb-2 text-slate-300"></i>
          No se encontraron productos
        </div>
      `;
      lucide.createIcons();
      return;
    }

    container.innerHTML = products.map(p => {
      const inCart = this.selectedDeliveryCart.find(it => it.productId === p.id);
      const qty = inCart ? inCart.quantity : 0;
      const isOutOfStock = p.trackStockDirectly && (p.stock || 0) <= 0;

      return `
        <div class="bg-white p-2.5 rounded-2xl border ${qty > 0 ? 'border-[#742622] bg-rose-50/20 shadow-xs' : 'border-slate-200 hover:border-[#FFA841]/60 shadow-2xs'} transition flex flex-col justify-between select-none">
          <div class="space-y-1">
            <div class="h-16 w-full rounded-xl bg-slate-100 overflow-hidden relative">
              <img src="${p.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'}" alt="${p.name}" class="w-full h-full object-cover">
              ${qty > 0 ? `
                <span class="absolute top-1 right-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#742622] text-white shadow-xs">
                  ${qty}
                </span>
              ` : ''}
              ${isOutOfStock ? `
                <div class="absolute inset-0 bg-slate-900/70 flex items-center justify-center">
                  <span class="text-[10px] font-bold text-white bg-rose-600 px-1.5 py-0.5 rounded">Agotado</span>
                </div>
              ` : ''}
            </div>

            <h5 class="text-xs font-bold text-slate-800 leading-snug line-clamp-1">${p.name}</h5>
            <span class="text-xs font-black text-[#742622] block">${window.db.formatMoney(p.price)}</span>
          </div>

          <div class="pt-2">
            ${isOutOfStock ? `
              <button type="button" disabled class="w-full py-1.5 bg-slate-100 text-slate-400 font-bold text-[10px] rounded-xl cursor-not-allowed">Agotado</button>
            ` : qty > 0 ? `
              <div class="flex items-center justify-between bg-slate-100 rounded-xl p-0.5">
                <button type="button" onclick="window.deliveries.updateModalCartQty('${p.id}', -1)" class="w-7 h-7 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-600 rounded-lg flex items-center justify-center font-bold transition shadow-2xs">
                  -
                </button>
                <span class="font-black text-xs text-[#742622]">${qty}</span>
                <button type="button" onclick="window.deliveries.updateModalCartQty('${p.id}', 1)" class="w-7 h-7 bg-[#742622] text-white rounded-lg flex items-center justify-center font-bold transition shadow-2xs">
                  +
                </button>
              </div>
            ` : `
              <button type="button" onclick="window.deliveries.updateModalCartQty('${p.id}', 1)" class="w-full py-1.5 bg-slate-100 hover:bg-[#FFA841]/20 hover:border-[#FFA841] hover:text-[#742622] border border-slate-200 text-slate-700 font-bold text-[11px] rounded-xl transition flex items-center justify-center gap-1 active:scale-95">
                <i data-lucide="plus" class="w-3 h-3 text-[#FFA841]"></i> Añadir
              </button>
            `}
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }

  updateModalCartQty(productId, delta) {
    const prod = window.db.getProducts().find(p => p.id === productId);
    if (!prod) return;

    let item = this.selectedDeliveryCart.find(it => it.productId === productId);
    if (!item && delta > 0) {
      this.selectedDeliveryCart.push({
        productId: prod.id,
        name: prod.name,
        price: prod.price,
        quantity: delta,
        subtotal: prod.price * delta,
        notes: ''
      });
    } else if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        this.selectedDeliveryCart = this.selectedDeliveryCart.filter(it => it.productId !== productId);
      } else {
        item.subtotal = item.quantity * item.price;
      }
    }

    this.renderModalProductsGrid();
    this.renderModalCart();
    this.recalcModalTotals();
  }

  // --- 📱 AUTOCOMPLETADO INTELIGENTE POR NÚMERO DE CELULAR (LIBRETA EXPLÍCITA) ---
  getKnownCustomers() {
    return window.db.getSavedCustomers() || [];
  }

  handlePhoneAutocomplete(query) {
    const cleanQuery = (query || '').replace(/\D/g, '');
    const suggestionsContainer = document.getElementById('del-phone-suggestions');
    const banner = document.getElementById('del-phone-autofill-banner');
    const bannerText = document.getElementById('del-phone-autofill-text');

    if (!suggestionsContainer) return;

    if (cleanQuery.length < 3) {
      suggestionsContainer.classList.add('hidden');
      suggestionsContainer.innerHTML = '';
      return;
    }

    const customers = this.getKnownCustomers();
    const matches = customers.filter(c => (c.cleanPhone && c.cleanPhone.includes(cleanQuery)) || (c.phone && c.phone.includes(query)));

    if (matches.length === 0) {
      suggestionsContainer.classList.add('hidden');
      suggestionsContainer.innerHTML = '';
      return;
    }

    // Check if there is an exact match with full digits
    const exactMatch = matches.find(c => c.cleanPhone === cleanQuery);
    if (exactMatch && cleanQuery.length >= 9) {
      this.autofillCustomerFields(exactMatch);
      suggestionsContainer.classList.add('hidden');
      suggestionsContainer.innerHTML = '';
      return;
    }

    // Render suggestions dropdown
    suggestionsContainer.innerHTML = matches.slice(0, 5).map(c => `
      <div onclick="window.deliveries.selectCustomerSuggestion('${c.cleanPhone || c.phone}')" class="p-2 hover:bg-amber-50/80 rounded-xl cursor-pointer transition border border-transparent hover:border-[#FFA841]/40 select-none">
        <div class="flex items-center justify-between">
          <span class="font-mono font-black text-xs text-slate-900 flex items-center gap-1.5">
            <i data-lucide="phone" class="w-3.5 h-3.5 text-[#742622]"></i> ${c.phone}
          </span>
          <span class="font-bold text-xs text-[#742622] truncate max-w-[130px]">${c.name}</span>
        </div>
        ${c.address ? `
          <div class="text-[10px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
            <i data-lucide="map-pin" class="w-3 h-3 text-slate-400 shrink-0"></i>
            <span class="truncate">${c.address} ${c.neighborhood ? `(${c.neighborhood})` : ''}</span>
          </div>
        ` : ''}
      </div>
    `).join('');

    suggestionsContainer.classList.remove('hidden');
    lucide.createIcons();
  }

  selectCustomerSuggestion(cleanPhone) {
    const customers = this.getKnownCustomers();
    const found = customers.find(c => (c.cleanPhone && c.cleanPhone === cleanPhone) || c.phone === cleanPhone);
    if (!found) return;

    this.autofillCustomerFields(found);

    const suggestionsContainer = document.getElementById('del-phone-suggestions');
    if (suggestionsContainer) {
      suggestionsContainer.classList.add('hidden');
      suggestionsContainer.innerHTML = '';
    }
  }

  autofillCustomerFields(c) {
    const phoneInput = document.getElementById('del-cust-phone');
    const nameInput = document.getElementById('del-cust-name');
    const addressInput = document.getElementById('del-cust-address');
    const neighInput = document.getElementById('del-cust-neighborhood');
    const refInput = document.getElementById('del-cust-reference');
    const saveCheckbox = document.getElementById('del-save-customer-checkbox');
    const banner = document.getElementById('del-phone-autofill-banner');
    const bannerText = document.getElementById('del-phone-autofill-text');

    if (phoneInput && !phoneInput.value) phoneInput.value = c.phone;
    if (nameInput) nameInput.value = c.name;
    if (addressInput) addressInput.value = c.address;
    if (neighInput) neighInput.value = c.neighborhood;
    if (refInput) refInput.value = c.reference;
    if (saveCheckbox) saveCheckbox.checked = true;

    if (banner && bannerText) {
      bannerText.innerText = `Cliente guardado: ${c.name} • ${c.address || c.neighborhood || 'Datos listos'}`;
      banner.classList.remove('hidden');
    }
  }

  // --- ⚡ OPTIMIZACIÓN 3: MÉTODOS DE FLETE & CAMBIO RÁPIDO ---
  setQuickFee(amount) {
    const feeInput = document.getElementById('del-fee-input');
    if (feeInput) feeInput.value = amount;

    document.querySelectorAll('.quick-fee-chip').forEach(btn => {
      const btnFee = parseFloat(btn.dataset.fee);
      if (btnFee === amount) {
        btn.className = 'quick-fee-chip active-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-blue-600 text-white shadow-2xs transition';
      } else {
        btn.className = 'quick-fee-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition';
      }
    });

    this.recalcModalTotals();
  }

  handleCustomFeeInput(val) {
    const amount = parseFloat(val) || 0;
    document.querySelectorAll('.quick-fee-chip').forEach(btn => {
      const btnFee = parseFloat(btn.dataset.fee);
      if (btnFee === amount) {
        btn.className = 'quick-fee-chip active-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-blue-600 text-white shadow-2xs transition';
      } else {
        btn.className = 'quick-fee-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition';
      }
    });
    this.recalcModalTotals();
  }

  setQuickPayWith(amountOrMode) {
    const subtotal = this.selectedDeliveryCart.reduce((a, it) => a + it.subtotal, 0);
    const feeInput = document.getElementById('del-fee-input');
    const fee = feeInput ? (parseFloat(feeInput.value) || 0) : 0;
    const total = subtotal + fee;

    const payWithInput = document.getElementById('del-pay-with');

    if (amountOrMode === 'exact') {
      if (payWithInput) payWithInput.value = total;
    } else {
      if (payWithInput) payWithInput.value = amountOrMode;
    }

    document.querySelectorAll('.quick-pay-chip').forEach(btn => {
      const mode = btn.dataset.pay;
      if (mode === String(amountOrMode)) {
        btn.className = 'quick-pay-chip active-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-amber-600 text-white shadow-2xs transition';
      } else {
        btn.className = 'quick-pay-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 transition';
      }
    });

    this.recalcModalTotals();
  }

  handleCustomPayWith(val) {
    const amount = parseFloat(val) || 0;
    document.querySelectorAll('.quick-pay-chip').forEach(btn => {
      const mode = btn.dataset.pay;
      if (mode === String(amount)) {
        btn.className = 'quick-pay-chip active-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-amber-600 text-white shadow-2xs transition';
      } else {
        btn.className = 'quick-pay-chip px-2.5 py-1 rounded-lg text-[10px] font-black bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 transition';
      }
    });
    this.recalcModalTotals();
  }

  toggleModalTypeFields(type) {
    const addressSection = document.getElementById('del-address-section');
    const feeSection = document.getElementById('del-fee-section');
    const feeInput = document.getElementById('del-fee-input');

    if (type === 'Para Llevar') {
      if (addressSection) addressSection.classList.add('hidden');
      if (feeSection) feeSection.classList.add('hidden');
      if (feeInput) feeInput.value = 0;
    } else {
      if (addressSection) addressSection.classList.remove('hidden');
      if (feeSection) feeSection.classList.remove('hidden');
      if (feeInput) feeInput.value = 6000;
    }
    this.recalcModalTotals();
  }

  removeModalCartItem(idx) {
    this.selectedDeliveryCart.splice(idx, 1);
    this.renderModalProductsGrid();
    this.renderModalCart();
    this.recalcModalTotals();
  }

  updateCartItemNote(idx, note) {
    if (this.selectedDeliveryCart[idx]) {
      this.selectedDeliveryCart[idx].notes = note;
    }
  }

  renderModalCart() {
    const container = document.getElementById('del-modal-cart-container');
    const countBadge = document.getElementById('del-cart-count-badge');
    if (!container) return;

    const totalItemsCount = this.selectedDeliveryCart.reduce((a, it) => a + it.quantity, 0);
    if (countBadge) countBadge.innerText = `${totalItemsCount} ítems`;

    if (this.selectedDeliveryCart.length === 0) {
      container.innerHTML = `<p class="text-slate-400 text-xs text-center py-4">Toca <strong>[+ Añadir]</strong> en los platos del catálogo para armar el pedido</p>`;
      return;
    }

    container.innerHTML = this.selectedDeliveryCart.map((it, idx) => `
      <div class="p-2 bg-white rounded-xl border border-slate-200 text-xs shadow-2xs space-y-1.5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-5 h-5 rounded-full bg-[#742622]/10 text-[#742622] font-black text-[10px] flex items-center justify-center shrink-0">${it.quantity}x</span>
            <div class="truncate">
              <span class="font-bold text-slate-800">${it.name}</span>
              <span class="font-mono text-slate-400 font-bold block text-[10px]">${window.db.formatMoney(it.subtotal)}</span>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button type="button" onclick="window.deliveries.updateModalCartQty('${it.productId}', -1)" class="w-6 h-6 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded-lg flex items-center justify-center font-bold text-xs">
              -
            </button>
            <button type="button" onclick="window.deliveries.updateModalCartQty('${it.productId}', 1)" class="w-6 h-6 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 rounded-lg flex items-center justify-center font-bold text-xs">
              +
            </button>
            <button type="button" onclick="window.deliveries.removeModalCartItem(${idx})" class="p-1 text-slate-300 hover:text-rose-600 rounded-lg ml-1">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
        <div class="flex items-center gap-1.5 pt-1 border-t border-slate-100">
          <i data-lucide="message-square" class="w-3 h-3 text-slate-400 shrink-0"></i>
          <input type="text" placeholder="Nota de cocina (ej: Sin cebolla, término 3/4...)" value="${it.notes || ''}" oninput="window.deliveries.updateCartItemNote(${idx}, this.value)" class="w-full px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px] text-slate-700 outline-none focus:bg-white focus:border-[#FFA841]">
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  }

  handlePaymentMethodChange(method) {
    const cashContainer = document.getElementById('del-cash-change-container');
    const mixedContainer = document.getElementById('del-mixed-payment-container');

    if (method === 'Efectivo') {
      if (cashContainer) cashContainer.classList.remove('hidden');
      if (mixedContainer) mixedContainer.classList.add('hidden');
    } else if (method === 'Pago Mixto') {
      if (cashContainer) cashContainer.classList.add('hidden');
      if (mixedContainer) mixedContainer.classList.remove('hidden');
      this.recalcMixedTotals();
    } else {
      if (cashContainer) cashContainer.classList.add('hidden');
      if (mixedContainer) mixedContainer.classList.add('hidden');
    }
    this.recalcModalTotals();
  }

  recalcMixedTotals() {
    const subtotal = this.selectedDeliveryCart.reduce((a, it) => a + it.subtotal, 0);
    const feeInput = document.getElementById('del-fee-input');
    const fee = feeInput ? (parseFloat(feeInput.value) || 0) : 0;
    const total = subtotal + fee;

    const mixedCashInput = document.getElementById('del-mixed-cash');
    const mixedDigitalInput = document.getElementById('del-mixed-digital');

    if (mixedCashInput && mixedDigitalInput) {
      const cashVal = parseFloat(mixedCashInput.value) || 0;
      if (cashVal <= total && cashVal > 0) {
        mixedDigitalInput.value = total - cashVal;
      }
    }
    this.recalcModalTotals();
  }

  recalcModalTotals() {
    const subtotal = this.selectedDeliveryCart.reduce((a, it) => a + it.subtotal, 0);
    const feeInput = document.getElementById('del-fee-input');
    const fee = feeInput ? (parseFloat(feeInput.value) || 0) : 0;
    const total = subtotal + fee;

    const totalDisplay = document.getElementById('del-modal-total-display');
    if (totalDisplay) totalDisplay.innerText = window.db.formatMoney(total);

    const payMethod = document.getElementById('del-pay-method')?.value || 'Efectivo';
    const payWithInput = document.getElementById('del-pay-with');
    const payWith = payWithInput ? (parseFloat(payWithInput.value) || 0) : 0;

    const changeBanner = document.getElementById('del-modal-change-banner');
    const changeAmount = document.getElementById('del-modal-change-amount');

    if (changeBanner && changeAmount) {
      if (payMethod === 'Efectivo' && payWith > total) {
        changeAmount.innerText = window.db.formatMoney(payWith - total);
        changeBanner.classList.remove('hidden');
      } else {
        changeBanner.classList.add('hidden');
      }
    }
  }

  handleSaveDelivery(e, editingDeliveryId = '') {
    e.preventDefault();

    if (this.selectedDeliveryCart.length === 0) {
      window.app.showToast('Debes añadir al menos un plato o bebida al pedido', 'error');
      return;
    }

    const typeRadio = document.querySelector('input[name="modal-del-type"]:checked');
    const type = typeRadio ? typeRadio.value : 'Delivery';

    const customerName = document.getElementById('del-cust-name').value.trim();
    const customerPhone = document.getElementById('del-cust-phone').value.trim();
    const address = document.getElementById('del-cust-address') ? document.getElementById('del-cust-address').value.trim() : '';
    const neighborhood = document.getElementById('del-cust-neighborhood') ? document.getElementById('del-cust-neighborhood').value.trim() : '';
    const reference = document.getElementById('del-cust-reference') ? document.getElementById('del-cust-reference').value.trim() : '';

    const deliveryFee = document.getElementById('del-fee-input') ? (parseFloat(document.getElementById('del-fee-input').value) || 0) : 0;
    const paymentMethod = document.getElementById('del-pay-method').value;
    const paymentWith = document.getElementById('del-pay-with') ? (parseFloat(document.getElementById('del-pay-with').value) || 0) : 0;

    const driverSelect = document.getElementById('del-driver-select');
    const driverId = driverSelect ? driverSelect.value : '';
    const driverOption = driverSelect ? driverSelect.options[driverSelect.selectedIndex] : null;
    const driverName = driverOption && driverOption.dataset.name ? driverOption.dataset.name : (type === 'Para Llevar' ? 'Retiro en Barra' : 'Sin Asignar');

    const estimatedTime = document.getElementById('del-time-select').value;
    const notes = document.getElementById('del-notes').value.trim();

    const subtotal = this.selectedDeliveryCart.reduce((a, it) => a + it.subtotal, 0);
    const total = subtotal + deliveryFee;
    const changeNeeded = (paymentWith > total && paymentMethod === 'Efectivo') ? (paymentWith - total) : 0;

    let mixedDetails = null;
    if (paymentMethod === 'Pago Mixto') {
      const mixedCash = parseFloat(document.getElementById('del-mixed-cash')?.value) || 0;
      const mixedDigital = parseFloat(document.getElementById('del-mixed-digital')?.value) || 0;
      const mixedType = document.getElementById('del-mixed-type')?.value || 'Transferencia / Nequi / Daviplata';
      mixedDetails = {
        cash: mixedCash,
        digital: mixedDigital,
        digitalType: mixedType
      };
    }

    let targetDelivery = null;

    if (editingDeliveryId) {
      // EDIT EXISTING DELIVERY
      targetDelivery = window.db.updateDelivery({
        id: editingDeliveryId,
        type,
        customerName,
        customerPhone,
        address,
        neighborhood,
        reference,
        deliveryFee,
        paymentMethod,
        mixedDetails,
        paymentWith,
        changeNeeded,
        driverId,
        driverName,
        estimatedTime,
        items: this.selectedDeliveryCart,
        subtotal,
        total,
        notes
      });

      window.app.showToast(`Pedido #${targetDelivery.deliveryNumber} modificado exitosamente`, 'success');
    } else {
      // CREATE NEW DELIVERY
      targetDelivery = window.db.addDelivery({
        type,
        customerName,
        customerPhone,
        address,
        neighborhood,
        reference,
        deliveryFee,
        paymentMethod,
        mixedDetails,
        paymentWith,
        driverId,
        driverName,
        estimatedTime,
        items: this.selectedDeliveryCart,
        subtotal,
        notes
      });

      window.app.showToast(`Pedido ${targetDelivery.deliveryNumber} creado exitosamente.`, 'success');
    }

    // Save Customer only if checkbox is explicitly checked
    const saveCustCheckbox = document.getElementById('del-save-customer-checkbox');
    if (saveCustCheckbox && saveCustCheckbox.checked && customerPhone) {
      window.db.saveOrUpdateCustomer({
        name: customerName,
        phone: customerPhone,
        address,
        neighborhood,
        reference
      });
    }

    const autoPrintEl = document.getElementById('del-auto-print-comandas');
    const shouldAutoPrint = autoPrintEl ? autoPrintEl.checked : true;

    if (shouldAutoPrint && targetDelivery) {
      this.printAutomaticComandas(targetDelivery);
    }

    const modal = document.getElementById('delivery-modal');
    if (modal) modal.remove();

    this.render();

    // Actualizar balances en tiempo real
    if (window.app) window.app.renderDashboardOverview();
    if (window.cash) window.cash.render();
    if (window.pos && typeof window.pos.renderSalesHistory === 'function') window.pos.renderSalesHistory();

    this.render();
  }

  // --- 8. GESTOR DE DOMICILIARIOS ---
  openDriverModal() {
    const drivers = window.db.getDeliveryDrivers();

    const modalHTML = `
      <div id="driver-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="bike" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Gestor de Domiciliarios & Mensajeros</h3>
                <span class="text-[10px] text-[#FFA841]">Equipo de Reparto Sikki</span>
              </div>
            </div>
            <button onclick="document.getElementById('driver-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto flex-1">
            <!-- Add driver form -->
            <form onsubmit="window.deliveries.handleAddDriver(event)" class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
              <label class="block text-xs font-black text-slate-800 uppercase">Registrar Nuevo Repartidor</label>
              <input type="text" id="new-driver-name" required placeholder="Nombre (Ej: David Martínez)" class="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#FFA841] outline-none">
              <div class="grid grid-cols-2 gap-2">
                <input type="tel" id="new-driver-phone" placeholder="Celular / WhatsApp" class="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs">
                <input type="text" id="new-driver-vehicle" placeholder="Vehículo (Moto / Bici)" class="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs">
              </div>
              <button type="submit" class="w-full py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center justify-center gap-1">
                <i data-lucide="plus" class="w-3.5 h-3.5 text-[#FFA841]"></i> Guardar Repartidor
              </button>
            </form>

            <!-- Drivers List -->
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-2">Repartidores Activos (${drivers.length})</label>
              <div class="space-y-2">
                ${drivers.map(d => `
                  <div class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-2xs">
                    <div class="flex items-center gap-2.5">
                      <span class="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">
                        <i data-lucide="bike" class="w-4 h-4"></i>
                      </span>
                      <div>
                        <h5 class="text-xs font-bold text-slate-900">${d.name}</h5>
                        <span class="text-[10px] text-slate-400">${d.phone ? `+57 ${d.phone} • ` : ''}${d.vehicle || 'Sin vehículo'}</span>
                      </div>
                    </div>
                    <button type="button" onclick="window.deliveries.handleDeleteDriver('${d.id}', '${d.name}')" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar Repartidor">
                      <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="p-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('driver-modal').remove()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleAddDriver(e) {
    e.preventDefault();
    const name = document.getElementById('new-driver-name').value;
    const phone = document.getElementById('new-driver-phone').value;
    const vehicle = document.getElementById('new-driver-vehicle').value;

    if (!name.trim()) return;

    window.db.addDeliveryDriver(name, phone, vehicle);
    window.app.showToast(`Repartidor "${name.trim()}" añadido`, 'success');

    const modal = document.getElementById('driver-modal');
    if (modal) modal.remove();

    this.openDriverModal();
  }

  handleDeleteDriver(id, name) {
    if (confirm(`¿Eliminar al repartidor "${name}"?`)) {
      window.db.deleteDeliveryDriver(id);
      window.app.showToast(`Repartidor "${name}" eliminado`, 'info');

      const modal = document.getElementById('driver-modal');
      if (modal) modal.remove();

      this.openDriverModal();
    }
  }

  confirmDeleteDelivery(id, number) {
    if (confirm(`¿Estás seguro de cancelar y eliminar el pedido ${number}?`)) {
      window.db.deleteDelivery(id);
      window.app.showToast(`Pedido ${number} eliminado`, 'info');
      this.render();

      if (window.app) window.app.renderDashboardOverview();
      if (window.cash) window.cash.render();
      if (window.pos && typeof window.pos.renderSalesHistory === 'function') window.pos.renderSalesHistory();
    }
  }

  // --- 9. VISTA DE LISTA / TABLA DE DESPACHOS ---
  renderTable() {
    const container = document.getElementById('deliveries-content-container');
    if (!container) return;

    let deliveries = window.db.getDeliveries();

    if (this.typeFilter !== 'all') {
      deliveries = deliveries.filter(d => d.type === this.typeFilter);
    }

    if (this.searchQuery) {
      deliveries = deliveries.filter(d => 
        (d.customerName && d.customerName.toLowerCase().includes(this.searchQuery)) ||
        (d.customerPhone && d.customerPhone.includes(this.searchQuery)) ||
        (d.address && d.address.toLowerCase().includes(this.searchQuery)) ||
        (d.deliveryNumber && d.deliveryNumber.toLowerCase().includes(this.searchQuery))
      );
    }

    if (deliveries.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 bg-white rounded-3xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <i data-lucide="bike" class="w-8 h-8"></i>
          </div>
          <h3 class="text-lg font-bold text-slate-700">No hay despachos registrados</h3>
          <p class="text-xs text-slate-500 max-w-sm mx-auto mt-1">Crea pedidos a domicilio o para llevar para despachar rápido con cálculo de flete y cambio.</p>
          <button onclick="window.deliveries.openDeliveryModal()" class="mt-4 px-4 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold rounded-xl text-xs transition inline-flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4 text-[#FFA841]"></i> Nuevo Pedido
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
                <th class="py-3.5 px-4">Pedido</th>
                <th class="py-3.5 px-4">Cliente & Teléfono</th>
                <th class="py-3.5 px-4">Dirección / Retiro</th>
                <th class="py-3.5 px-4">Productos</th>
                <th class="py-3.5 px-4">Flete</th>
                <th class="py-3.5 px-4">Total</th>
                <th class="py-3.5 px-4">Estado</th>
                <th class="py-3.5 px-4">Repartidor</th>
                <th class="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    const statusLabels = {
      preparando: { text: '👨‍🍳 En Cocina', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
      empacado: { text: '📦 Empacado', cls: 'bg-purple-50 text-purple-800 border-purple-200' },
      en_camino: { text: '🛵 En Camino', cls: 'bg-blue-50 text-blue-800 border-blue-200' },
      entregado: { text: '✅ Entregado', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
    };

    deliveries.forEach(d => {
      const st = statusLabels[d.status] || { text: d.status, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
      const isDelivery = d.type === 'Delivery';

      html += `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4">
            <span class="font-mono font-black text-slate-900">${d.deliveryNumber}</span>
            <div class="text-[10px] text-slate-400 font-bold">${d.type}</div>
          </td>
          <td class="py-3.5 px-4">
            <div class="font-bold text-slate-800">${d.customerName}</div>
            <div class="text-xs text-slate-400 font-mono">${d.customerPhone ? `+57 ${d.customerPhone}` : ''}</div>
          </td>
          <td class="py-3.5 px-4 text-xs">
            <div class="font-medium text-slate-700">${isDelivery ? d.address : 'Retiro en Barra'}</div>
            ${d.neighborhood ? `<div class="text-[10px] text-slate-400">${d.neighborhood}</div>` : ''}
          </td>
          <td class="py-3.5 px-4 text-xs font-semibold text-slate-600">
            ${(d.items || []).map(it => `${it.quantity}x ${it.name}`).join(', ')}
          </td>
          <td class="py-3.5 px-4 text-xs font-bold text-blue-700">
            ${d.deliveryFee > 0 ? window.db.formatMoney(d.deliveryFee) : 'Gratis'}
          </td>
          <td class="py-3.5 px-4 font-black text-[#742622] text-sm">
            ${window.db.formatMoney(d.total)}
          </td>
          <td class="py-3.5 px-4">
            <span class="px-2.5 py-1 rounded-full text-[10px] font-black border ${st.cls}">
              ${st.text}
            </span>
          </td>
          <td class="py-3.5 px-4 text-xs font-bold text-slate-700">
            ${d.driverName || 'Sin asignar'}
          </td>
          <td class="py-3.5 px-4 text-right">
            <div class="flex items-center justify-end gap-1">
              <button onclick="window.deliveries.openDeliveryModal('${d.id}')" class="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg transition" title="Editar Pedido">
                <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
              </button>
              ${isDelivery && d.customerPhone ? `
                <button onclick="window.deliveries.sendDriverWhatsApp('${d.id}')" class="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg" title="WhatsApp Domiciliario">
                  <i data-lucide="bike" class="w-3.5 h-3.5"></i>
                </button>
              ` : ''}
              <button onclick="window.deliveries.printThermalSticker('${d.id}')" class="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg" title="Imprimir Rótulo">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="window.deliveries.confirmDeleteDelivery('${d.id}', '${d.deliveryNumber}')" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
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
}

// Global Deliveries instance
window.deliveries = new SikiDeliveries();
