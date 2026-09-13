/**
 * Sikki | Gastro Bar - Reports, Analytics & Financial KPIs
 * "Nacidos del fuego, hechos para el antojo."
 */

class SikiReports {
  constructor() {
    this.salesChart = null;
    this.categoryChart = null;
    this.todayHourlyChart = null;
  }

  init() {
    this.render();
  }

  render() {
    this.renderProfitAlert();
    this.renderKPIs();
    this.renderComparativeSummaries();
    this.renderMonthlyObligations();
    this.renderTopProducts();
    this.initCharts();
  }

  // --- 1. ALERTA DE RENTABILIDAD (< 35%) & SUGERENCIAS INTELIGENTES ---
  renderProfitAlert() {
    const container = document.getElementById('reports-profit-alert-container');
    if (!container) return;

    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const expenses = window.db.getExpenses();
    const products = window.db.getProducts();

    const totalSales = sales.reduce((acc, s) => acc + (s.total || 0), 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
    const netProfit = totalSales - totalExpenses;
    const profitMargin = totalSales > 0 ? ((netProfit / totalSales) * 100).toFixed(1) : 0;
    const isCritical = totalSales > 0 && profitMargin < 35;

    // Analyze low margin products
    const lowMarginProducts = products.filter(p => {
      if (!p.price || p.price <= 0) return false;
      const margin = ((p.price - (p.cost || 0)) / p.price) * 100;
      return margin < 45; // Margen bajo en gastronomía
    });

    // Analyze sales by day of week (0: Domingo, 1: Lunes, 2: Martes, etc.)
    const dayNames = ['Domingos', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábados'];
    const daySalesMap = [0, 0, 0, 0, 0, 0, 0];
    const dayOrdersMap = [0, 0, 0, 0, 0, 0, 0];

    sales.forEach(s => {
      if (s.date) {
        const d = new Date(s.date).getDay();
        daySalesMap[d] += (s.total || 0);
        dayOrdersMap[d] += 1;
      }
    });

    // Sort days to find lowest 2 days with business activity
    const daysPerformance = dayNames.map((name, idx) => ({
      name,
      total: daySalesMap[idx],
      orders: dayOrdersMap[idx]
    })).sort((a, b) => a.total - b.total);

    const lowestDay1 = daysPerformance[0].name;
    const lowestDay2 = daysPerformance[1].name;

    let html = `
      <div class="space-y-4">
        <!-- Banner de Alerta de Margen (< 35%) -->
        ${isCritical ? `
          <div class="p-5 bg-gradient-to-r from-rose-900 via-rose-800 to-[#742622] text-white rounded-3xl shadow-lg border border-rose-400/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="flex items-start gap-3.5">
              <div class="p-3 bg-white/20 text-white rounded-2xl shrink-0">
                <i data-lucide="alert-octagon" class="w-7 h-7 animate-pulse"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-500 text-white">Alerta Financiera</span>
                  <h4 class="text-base font-black text-white">Margen de Rentabilidad Crítico: ${profitMargin}%</h4>
                </div>
                <p class="text-xs text-rose-100 mt-1 leading-relaxed max-w-2xl">
                  El margen de utilidad neta actual (${profitMargin}%) está por debajo del <strong>35% mínimo recomendado</strong> para gastronomía y gastrobar. Revisa las compras operativas y optimiza los platos con alto costo de materia prima.
                </p>
              </div>
            </div>
            <button onclick="window.reports.scrollToSuggestions()" class="px-4 py-2.5 bg-white hover:bg-rose-50 text-[#742622] font-black text-xs rounded-xl shadow-md transition shrink-0">
              Ver Sugerencias Inteligentes ↓
            </button>
          </div>
        ` : `
          <div class="p-4 bg-emerald-50 text-emerald-950 rounded-2xl border border-emerald-200 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <i data-lucide="trending-up" class="w-5 h-5"></i>
              </span>
              <div>
                <h5 class="text-xs font-black text-emerald-900">Salud Financiera Estable: Margen Neto ${profitMargin}%</h5>
                <span class="text-[11px] text-emerald-700 font-semibold">Tu negocio opera con rentabilidad sobre el estándar del 35%.</span>
              </div>
            </div>
            <span class="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">Excelente</span>
          </div>
        `}

        <!-- Panel de Sugerencias Inteligentes de Negocio -->
        <div id="smart-suggestions-panel" class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#742622] rounded-xl">
                <i data-lucide="sparkles" class="w-4 h-4 text-[#FFA841]"></i>
              </span>
              <div>
                <h4 class="text-xs font-black text-[#230905] uppercase tracking-wider">Asesor Inteligente de Rentabilidad & Promociones</h4>
                <p class="text-[11px] text-slate-400">Recomendaciones automatizadas basadas en tus ventas, costos y flujo de caja ($ COP)</p>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-purple-50 text-purple-700 border border-purple-200">
              IA Sikki Engine
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            <!-- Sugerencia 1: Días de Promociones -->
            <div class="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2 text-amber-950 font-black">
                    <i data-lucide="calendar-heart" class="w-4 h-4 text-amber-700"></i>
                    <span>Oportunidad de Promociones en Días Clave</span>
                  </div>
                  <button type="button" onclick="window.reports.openPromotionsModal('${lowestDay1}', '${lowestDay2}')" class="text-[10px] font-bold text-amber-800 hover:text-amber-950 bg-amber-100/90 px-2 py-0.5 rounded-lg hover:underline transition border border-amber-200 shadow-2xs">
                    Ver todas (6) →
                  </button>
                </div>

                <p class="text-slate-700 leading-relaxed text-[11px] mt-1">
                  Los <strong>${lowestDay1}</strong> y <strong>${lowestDay2}</strong> presentan el menor volumen de ventas de la semana:
                </p>

                <div class="space-y-1.5 max-h-[84px] overflow-y-auto pr-1 mt-1.5 custom-scrollbar">
                  <div class="flex items-center justify-between p-1.5 px-2.5 bg-white rounded-xl border border-amber-200 hover:border-amber-300 transition text-[11px]">
                    <span class="font-bold text-slate-800 truncate">🍹 2x1 en Cócteles de Autor (${lowestDay1})</span>
                    <span class="font-black text-amber-700 shrink-0 ml-2">Happy Hour</span>
                  </div>
                  <div class="flex items-center justify-between p-1.5 px-2.5 bg-white rounded-xl border border-amber-200 hover:border-amber-300 transition text-[11px]">
                    <span class="font-bold text-slate-800 truncate">🥩 Combo Parrilla & Fuego (-15% OFF)</span>
                    <span class="font-black text-amber-700 shrink-0 ml-2">Del Fuego</span>
                  </div>
                  <div class="flex items-center justify-between p-1.5 px-2.5 bg-white rounded-xl border border-amber-200 hover:border-amber-300 transition text-[11px]">
                    <span class="font-bold text-slate-800 truncate">🍻 Jueves de Amigos & Entradas (20% OFF)</span>
                    <span class="font-black text-amber-700 shrink-0 ml-2">Para Compartir</span>
                  </div>
                  <div class="flex items-center justify-between p-1.5 px-2.5 bg-white rounded-xl border border-amber-200 hover:border-amber-300 transition text-[11px]">
                    <span class="font-bold text-slate-800 truncate">🛵 Domicilio Gratis (${lowestDay2} por > $40k)</span>
                    <span class="font-black text-emerald-700 shrink-0 ml-2">Delivery</span>
                  </div>
                  <div class="flex items-center justify-between p-1.5 px-2.5 bg-white rounded-xl border border-amber-200 hover:border-amber-300 transition text-[11px]">
                    <span class="font-bold text-slate-800 truncate">🎂 Cumpleañero Sikki (Postre Volcán Gratis)</span>
                    <span class="font-black text-purple-700 shrink-0 ml-2">Mesa 4+</span>
                  </div>
                  <div class="flex items-center justify-between p-1.5 px-2.5 bg-white rounded-xl border border-amber-200 hover:border-amber-300 transition text-[11px]">
                    <span class="font-bold text-slate-800 truncate">🍸 Noche Acústica & Shots de Bienvenida</span>
                    <span class="font-black text-rose-700 shrink-0 ml-2">Experiencia</span>
                  </div>
                </div>

                <p class="text-[10px] text-amber-900 font-semibold pt-1">
                  👉 <em>Sugerencia: Desliza arriba/abajo para verlas todas o haz clic en "Ver todas".</em>
                </p>
              </div>
            </div>

            <!-- Sugerencia 2: Platos con margen a optimizar -->
            <div class="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2 text-purple-950 font-black">
                    <i data-lucide="scale" class="w-4 h-4 text-purple-700"></i>
                    <span>Optimización de Platos & Insumos</span>
                  </div>
                  ${lowMarginProducts.length > 0 ? `
                    <button type="button" onclick="window.reports.openLowMarginModal()" class="text-[10px] font-bold text-purple-700 hover:text-purple-900 bg-purple-100/90 px-2 py-0.5 rounded-lg hover:underline transition border border-purple-200 shadow-2xs">
                      Ver todos (${lowMarginProducts.length}) →
                    </button>
                  ` : ''}
                </div>

                ${lowMarginProducts.length > 0 ? `
                  <p class="text-slate-700 leading-relaxed text-[11px] mt-1">
                    Se detectaron <strong>${lowMarginProducts.length} producto(s)</strong> con margen inferior al 45%:
                  </p>
                  <div class="space-y-1.5 max-h-[84px] overflow-y-auto pr-1 mt-1.5 custom-scrollbar">
                    ${lowMarginProducts.map(p => {
                      const m = (((p.price - p.cost) / p.price) * 100).toFixed(0);
                      return `
                        <div class="flex items-center justify-between p-1.5 px-2.5 bg-white rounded-xl border border-purple-200 hover:border-purple-300 transition text-[11px]">
                          <span class="font-bold text-slate-800 truncate">${p.name}</span>
                          <span class="font-black text-rose-600 shrink-0 ml-2">Margen: ${m}%</span>
                        </div>
                      `;
                    }).join('')}
                  </div>
                  <p class="text-[10px] text-purple-900 font-semibold pt-1">
                    👉 <em>Sugerencia: Desliza arriba/abajo para verlos todos o haz clic en "Ver todos".</em>
                  </p>
                ` : `
                  <p class="text-slate-700 leading-relaxed mt-1">
                    Todos tus platos y cócteles cuentan con un margen saludable superior al 45% sobre su costo de insumos.
                  </p>
                  <div class="p-2.5 bg-white rounded-xl border border-purple-200 text-[11px] text-emerald-700 font-bold mt-1">
                    ✓ Costos de carta equilibrados y estandarizados.
                  </div>
                `}
              </div>
            </div>

          </div>
        </div>

      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  openLowMarginModal() {
    const products = window.db.getProducts();
    const categories = window.db.getCategories();
    const lowMarginProducts = products.filter(p => {
      if (!p.price || p.price <= 0) return false;
      const margin = ((p.price - (p.cost || 0)) / p.price) * 100;
      return margin < 45;
    }).sort((a, b) => {
      const mA = ((a.price - (a.cost || 0)) / a.price);
      const mB = ((b.price - (b.cost || 0)) / b.price);
      return mA - mB;
    });

    const modalHTML = `
      <div id="low-margin-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden modal-content shadow-2xl border border-slate-200 flex flex-col">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2.5">
              <span class="p-2 bg-[#FFA841]/20 text-[#FFA841] rounded-2xl border border-[#FFA841]/30">
                <i data-lucide="scale" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Listado Completo de Productos con Margen Bajo</h3>
                <span class="text-[11px] text-[#FFA841] font-semibold">${lowMarginProducts.length} productos detectados con rentabilidad menor al 45%</span>
              </div>
            </div>
            <button onclick="document.getElementById('low-margin-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
            <div class="p-3 bg-purple-50 border border-purple-200 rounded-2xl text-xs text-purple-900 leading-relaxed">
              💡 <strong>Criterio de Rentabilidad Sikki:</strong> Para mantener una operación gastronómica y coctelería rentable, se recomienda que el costo de insumos no supere el 55% del precio de venta (Margen bruto ≥ 45%).
            </div>

            <div class="overflow-hidden border border-slate-200 rounded-2xl shadow-2xs">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th class="p-3">Producto / Plato</th>
                    <th class="p-3 text-right">Precio Venta</th>
                    <th class="p-3 text-right">Costo Insumos</th>
                    <th class="p-3 text-center">Margen Actual</th>
                    <th class="p-3 text-right">Ganancia Neta</th>
                    <th class="p-3 text-right text-emerald-700">Precio Sugerido (50% Margen)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${lowMarginProducts.map(p => {
                    const price = p.price || 0;
                    const cost = p.cost || 0;
                    const profit = price - cost;
                    const margin = price > 0 ? (((price - cost) / price) * 100).toFixed(0) : 0;
                    const suggestedPrice = cost > 0 ? Math.ceil((cost / 0.5) / 1000) * 1000 : price;
                    const cat = categories.find(c => c.id === p.categoryId);

                    return `
                      <tr class="hover:bg-slate-50 transition">
                        <td class="p-3">
                          <div class="font-bold text-slate-900">${p.name}</div>
                          <div class="text-[10px] text-slate-400">${cat ? cat.name : 'General'}</div>
                        </td>
                        <td class="p-3 text-right font-mono font-bold text-slate-800">${window.db.formatMoney(price)}</td>
                        <td class="p-3 text-right font-mono text-slate-600">${window.db.formatMoney(cost)}</td>
                        <td class="p-3 text-center">
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${margin < 35 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}">
                            ${margin}%
                          </span>
                        </td>
                        <td class="p-3 text-right font-mono font-bold text-emerald-700">${window.db.formatMoney(profit)}</td>
                        <td class="p-3 text-right font-mono font-black text-emerald-600 bg-emerald-50/50">
                          ${window.db.formatMoney(suggestedPrice)}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('low-margin-modal').remove()" class="px-5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl transition shadow-xs">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  openPromotionsModal(day1 = 'Domingos', day2 = 'Miércoles') {
    const promotions = [
      {
        title: `🍹 Happy Hour 2x1 en Cócteles (${day1})`,
        category: 'Coctelería de Autor',
        time: '5:30 PM a 8:00 PM',
        desc: 'Incentiva la llegada temprana de mesas en el día con menor tráfico. Aplica para Gin Tonic Sikki, Mojitos y Cócteles frutales.',
        impact: '+35% en ticket promedio temprano',
        color: 'amber'
      },
      {
        title: `🥩 Combo Brasa & Fuego (-15% Descuento)`,
        category: 'Cocina & Parrilla',
        time: 'Toda la noche',
        desc: 'Arma paquetes con plato fuerte + bebida/cerveza nacional para aumentar la rotación de carnes y platos al fuego.',
        impact: '+25% rotación de insumos',
        color: 'rose'
      },
      {
        title: `🍻 Jueves de Amigos & Entradas (20% OFF)`,
        category: 'Para Compartir',
        time: 'Mesas de 3+ personas',
        desc: 'Descuento en Tequeños, Areponas, Alitas y Platos del Centro. Fomenta el consumo grupal y rondas de tragos.',
        impact: '+40% ocupación de mesas grandes',
        color: 'orange'
      },
      {
        title: `🛵 Domicilio Gratis (${day2} compras > $40.000)`,
        category: 'Canal Delivery',
        time: 'Turno completo',
        desc: 'Activa flete gratis en autopedidos móviles de WhatsApp para reactivar el flujo de pedidos a domicilio en el segundo día más frío.',
        impact: '+50% pedidos digitales',
        color: 'emerald'
      },
      {
        title: `🎂 Cumpleañero Sikki (Postre Volcán de Cortesía)`,
        category: 'Fidelización',
        time: 'Mesas con reserva',
        desc: 'Postre Volcán de Chocolate gratis al cumpleañero por mesa con consumo superior a $80.000 COP.',
        impact: 'Fidelización & Fotos en Redes',
        color: 'purple'
      },
      {
        title: `🍸 Noche Acústica & Shots de Bienvenida`,
        category: 'Experiencia & Barra',
        time: '7:30 PM a 10:30 PM',
        desc: 'Música en vivo o playlist especial con shot de bienvenida a los primeros 15 comensales de la noche.',
        impact: 'Atracción de clientes nuevos',
        color: 'crimson'
      }
    ];

    const modalHTML = `
      <div id="promotions-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden modal-content shadow-2xl border border-slate-200 flex flex-col">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2.5">
              <span class="p-2 bg-[#FFA841]/20 text-[#FFA841] rounded-2xl border border-[#FFA841]/30">
                <i data-lucide="sparkles" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Estrategias y Promociones Recomendadas</h3>
                <span class="text-[11px] text-[#FFA841] font-semibold">Impulso de ventas para días clave (${day1} y ${day2})</span>
              </div>
            </div>
            <button onclick="document.getElementById('promotions-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="p-5 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
            <div class="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-950 leading-relaxed">
              💡 <strong>Diagnóstico de Demanda:</strong> Hemos detectado que los días <strong>${day1}</strong> y <strong>${day2}</strong> concentran el menor flujo de clientes. Implementar promociones puntuales en estos días incrementa el tráfico sin castigar los fines de semana de alta afluencia.
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${promotions.map(p => `
                <div class="p-4 bg-slate-50 border border-slate-200 hover:border-[#FFA841] rounded-2xl space-y-2 transition shadow-2xs">
                  <div class="flex items-center justify-between">
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-[#742622]/10 text-[#742622]">
                      ${p.category}
                    </span>
                    <span class="text-[10px] font-bold text-slate-500">${p.time}</span>
                  </div>
                  <h4 class="text-xs font-black text-slate-900">${p.title}</h4>
                  <p class="text-[11px] text-slate-600 leading-relaxed">${p.desc}</p>
                  <div class="pt-1 flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                    <i data-lucide="trending-up" class="w-3 h-3 text-emerald-600"></i>
                    <span>Impacto esperado: ${p.impact}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button type="button" onclick="document.getElementById('promotions-modal').remove()" class="px-5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl transition shadow-xs">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  scrollToSuggestions() {
    const el = document.getElementById('smart-suggestions-panel');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // --- 2. RESÚMENES COMPARATIVOS (SEMANA VS ANTERIOR & MES VS ANTERIOR) ---
  renderComparativeSummaries() {
    const container = document.getElementById('reports-comparative-container');
    if (!container) return;

    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const expenses = window.db.getExpenses();

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    // Dates for Week Comparison
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    // Current Week vs Previous Week
    const curWeekSales = sales.filter(s => new Date(s.date) >= sevenDaysAgo).reduce((a, s) => a + (s.total || 0), 0);
    const curWeekExp = expenses.filter(e => new Date(e.date) >= sevenDaysAgo).reduce((a, e) => a + (e.amount || 0), 0);
    const curWeekProfit = curWeekSales - curWeekExp;

    const prevWeekSales = sales.filter(s => new Date(s.date) >= fourteenDaysAgo && new Date(s.date) < sevenDaysAgo).reduce((a, s) => a + (s.total || 0), 0);
    const prevWeekExp = expenses.filter(e => new Date(e.date) >= fourteenDaysAgo && new Date(e.date) < sevenDaysAgo).reduce((a, e) => a + (e.amount || 0), 0);
    const prevWeekProfit = prevWeekSales - prevWeekExp;

    const weekSalesDiff = prevWeekSales > 0 ? (((curWeekSales - prevWeekSales) / prevWeekSales) * 100).toFixed(1) : 0;
    const weekProfitDiff = prevWeekProfit !== 0 ? (((curWeekProfit - prevWeekProfit) / Math.abs(prevWeekProfit)) * 100).toFixed(1) : 0;

    // Month Comparison
    const curYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const prevMonthDate = new Date();
    prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
    const prevYearMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;

    const curMonthSales = sales.filter(s => s.date && s.date.startsWith(curYearMonth)).reduce((a, s) => a + (s.total || 0), 0);
    const curMonthExp = expenses.filter(e => e.date && e.date.startsWith(curYearMonth)).reduce((a, e) => a + (e.amount || 0), 0);
    const curMonthProfit = curMonthSales - curMonthExp;

    const prevMonthSales = sales.filter(s => s.date && s.date.startsWith(prevYearMonth)).reduce((a, s) => a + (s.total || 0), 0);
    const prevMonthExp = expenses.filter(e => e.date && e.date.startsWith(prevYearMonth)).reduce((a, e) => a + (e.amount || 0), 0);
    const prevMonthProfit = prevMonthSales - prevMonthExp;

    const monthSalesDiff = prevMonthSales > 0 ? (((curMonthSales - prevMonthSales) / prevMonthSales) * 100).toFixed(1) : 0;
    const monthProfitDiff = prevMonthProfit !== 0 ? (((curMonthProfit - prevMonthProfit) / Math.abs(prevMonthProfit)) * 100).toFixed(1) : 0;

    let html = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        <!-- Tarjeta Comparativa: Semana en Curso vs Semana Anterior -->
        <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div class="flex items-center gap-2">
              <span class="p-2 bg-[#742622]/10 text-[#742622] rounded-xl">
                <i data-lucide="calendar-range" class="w-4 h-4"></i>
              </span>
              <div>
                <h4 class="text-xs font-black text-[#230905] uppercase tracking-wider">Semana en Curso vs Semana Anterior</h4>
                <p class="text-[10px] text-slate-400 font-medium">Comparativo de últimos 7 días contra los 7 días previos</p>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-black ${Number(weekProfitDiff) >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
              ${Number(weekProfitDiff) >= 0 ? '▲ +' : '▼ '}${weekProfitDiff}% Utilidad
            </span>
          </div>

          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="p-3 bg-slate-50 rounded-2xl">
              <span class="text-[10px] font-bold text-slate-400 uppercase block">Ventas Semana</span>
              <h5 class="text-base font-black text-[#230905] mt-0.5">${window.db.formatMoney(curWeekSales)}</h5>
              <span class="text-[10px] font-bold ${Number(weekSalesDiff) >= 0 ? 'text-emerald-600' : 'text-rose-600'}">
                ${Number(weekSalesDiff) >= 0 ? '+' : ''}${weekSalesDiff}% vs anterior
              </span>
            </div>

            <div class="p-3 bg-slate-50 rounded-2xl">
              <span class="text-[10px] font-bold text-slate-400 uppercase block">Gastos Semana</span>
              <h5 class="text-base font-black text-rose-600 mt-0.5">${window.db.formatMoney(curWeekExp)}</h5>
              <span class="text-[10px] font-bold text-slate-400">
                Ant: ${window.db.formatMoney(prevWeekExp)}
              </span>
            </div>

            <div class="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl">
              <span class="text-[10px] font-black text-amber-900 uppercase block">Utilidad Neta</span>
              <h5 class="text-base font-black ${curWeekProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'} mt-0.5">${window.db.formatMoney(curWeekProfit)}</h5>
              <span class="text-[10px] font-bold text-slate-500">
                Ant: ${window.db.formatMoney(prevWeekProfit)}
              </span>
            </div>
          </div>
        </div>

        <!-- Tarjeta Comparativa: Mes en Curso vs Mes Anterior -->
        <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div class="flex items-center gap-2">
              <span class="p-2 bg-[#FFA841]/20 text-[#742622] rounded-xl">
                <i data-lucide="bar-chart-2" class="w-4 h-4 text-[#FFA841]"></i>
              </span>
              <div>
                <h4 class="text-xs font-black text-[#230905] uppercase tracking-wider">Mes en Curso vs Mes Anterior</h4>
                <p class="text-[10px] text-slate-400 font-medium">Comparativo del mes actual frente al cierre del mes previo</p>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-black ${Number(monthProfitDiff) >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
              ${Number(monthProfitDiff) >= 0 ? '▲ +' : '▼ '}${monthProfitDiff}% Crecimiento
            </span>
          </div>

          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="p-3 bg-slate-50 rounded-2xl">
              <span class="text-[10px] font-bold text-slate-400 uppercase block">Ventas Mes</span>
              <h5 class="text-base font-black text-[#230905] mt-0.5">${window.db.formatMoney(curMonthSales)}</h5>
              <span class="text-[10px] font-bold ${Number(monthSalesDiff) >= 0 ? 'text-emerald-600' : 'text-rose-600'}">
                ${Number(monthSalesDiff) >= 0 ? '+' : ''}${monthSalesDiff}% vs anterior
              </span>
            </div>

            <div class="p-3 bg-slate-50 rounded-2xl">
              <span class="text-[10px] font-bold text-slate-400 uppercase block">Gastos Mes</span>
              <h5 class="text-base font-black text-rose-600 mt-0.5">${window.db.formatMoney(curMonthExp)}</h5>
              <span class="text-[10px] font-bold text-slate-400">
                Ant: ${window.db.formatMoney(prevMonthExp)}
              </span>
            </div>

            <div class="p-3 bg-[#742622]/10 border border-[#742622]/20 rounded-2xl">
              <span class="text-[10px] font-black text-[#742622] uppercase block">Utilidad Mes</span>
              <h5 class="text-base font-black ${curMonthProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'} mt-0.5">${window.db.formatMoney(curMonthProfit)}</h5>
              <span class="text-[10px] font-bold text-slate-500">
                Ant: ${window.db.formatMoney(prevMonthProfit)}
              </span>
            </div>
          </div>
        </div>

      </div>
    `;

    container.innerHTML = html;
    lucide.createIcons();
  }

  // --- 3. BARRAS DE PROCESOS: OBLIGACIONES & METAS MENSUALES ---
  renderMonthlyObligations() {
    const container = document.getElementById('reports-obligations-container');
    if (!container) return;

    const obligations = window.db.getMonthlyObligations();
    const totalTarget = obligations.reduce((a, o) => a + (o.targetAmount || 0), 0);
    const totalPaid = obligations.reduce((a, o) => a + (o.paidAmount || 0), 0);
    const totalRemaining = Math.max(0, totalTarget - totalPaid);
    const globalProgress = totalTarget > 0 ? Math.min(100, Math.round((totalPaid / totalTarget) * 100)) : 0;

    let html = `
      <div class="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="p-2 bg-[#742622]/10 text-[#742622] rounded-xl">
                <i data-lucide="check-square" class="w-4 h-4"></i>
              </span>
              <div>
                <h4 class="text-xs font-black text-[#230905] uppercase tracking-wider">Control de Obligaciones & Cuotas Mensuales</h4>
                <p class="text-[11px] text-slate-400">Seguimiento a cuotas de créditos, arriendo, nómina fija y servicios del mes</p>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <div class="text-right hidden sm:block">
              <span class="text-[10px] font-bold text-slate-400 uppercase">Cumplimiento Global</span>
              <span class="text-sm font-black text-[#742622] block">${globalProgress}% (${window.db.formatMoney(totalPaid)} / ${window.db.formatMoney(totalTarget)})</span>
            </div>
            <button onclick="window.reports.openObligationModal()" class="px-3.5 py-2 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl shadow-md transition flex items-center gap-1.5">
              <i data-lucide="plus" class="w-3.5 h-3.5 text-[#FFA841]"></i> Nueva Obligación
            </button>
          </div>
        </div>

        <!-- Global Progress Bar -->
        <div class="space-y-1.5 p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div class="flex justify-between text-xs font-bold text-slate-700">
            <span>Progreso Total de Pago de Obligaciones del Mes:</span>
            <span class="font-black text-[#742622]">${globalProgress}% Pagado • Restante: ${window.db.formatMoney(totalRemaining)}</span>
          </div>
          <div class="w-full h-3.5 bg-slate-200 rounded-full overflow-hidden p-0.5">
            <div class="h-full bg-gradient-to-r from-[#FFA841] to-[#742622] rounded-full transition-all duration-500" style="width: ${globalProgress}%"></div>
          </div>
        </div>

        <!-- Individual Obligations Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${obligations.map(obl => {
            const target = obl.targetAmount || 0;
            const paid = obl.paidAmount || 0;
            const remaining = Math.max(0, target - paid);
            const pct = target > 0 ? Math.min(100, Math.round((paid / target) * 100)) : 0;
            const isCompleted = paid >= target && target > 0;

            let barColor = 'bg-rose-500';
            if (pct >= 100) barColor = 'bg-emerald-600';
            else if (pct >= 50) barColor = 'bg-[#FFA841]';

            return `
              <div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3 hover:border-[#FFA841]/50 transition">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">${obl.category || 'Compromiso'} • Vence día ${obl.dueDay}</span>
                    <h5 class="text-sm font-black text-slate-900 mt-0.5">${obl.title}</h5>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}">
                    ${isCompleted ? '✓ Pagado 100%' : `${pct}% Cubierto`}
                  </span>
                </div>

                <!-- Progress Bar -->
                <div class="space-y-1">
                  <div class="flex justify-between text-[11px] font-bold">
                    <span class="text-slate-600">Abonado: <strong class="text-slate-900">${window.db.formatMoney(paid)}</strong></span>
                    <span class="text-slate-400">Meta: <strong>${window.db.formatMoney(target)}</strong></span>
                  </div>
                  <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full ${barColor} rounded-full transition-all duration-500" style="width: ${pct}%"></div>
                  </div>
                  <div class="flex justify-between text-[10px] text-slate-400 pt-0.5">
                    <span>${obl.notes || 'Sin observaciones'}</span>
                    <span class="font-bold ${remaining > 0 ? 'text-rose-600' : 'text-emerald-600'}">
                      ${remaining > 0 ? `Faltan ${window.db.formatMoney(remaining)}` : 'Obligación al día'}
                    </span>
                  </div>
                </div>

                <!-- Action buttons -->
                <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1">
                    <button type="button" onclick="window.reports.openObligationPaymentModal('${obl.id}')" class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-black transition flex items-center gap-1">
                      <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> + Abono
                    </button>
                    <button type="button" onclick="window.reports.openObligationModal('${obl.id}')" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1" title="Editar Monto o Fechas">
                      <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Editar
                    </button>
                  </div>
                  <button type="button" onclick="window.reports.confirmDeleteObligation('${obl.id}', '${obl.title}')" class="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar Obligación">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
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

  // --- MODALS DE OBLIGACIONES MENSUALES ---
  openObligationModal(obligationId = null) {
    const isEdit = !!obligationId;
    const obl = isEdit ? window.db.getMonthlyObligations().find(o => o.id === obligationId) : {
      title: '',
      targetAmount: '',
      paidAmount: 0,
      dueDay: 15,
      category: 'Financiero',
      notes: ''
    };

    const modalHTML = `
      <div id="obligation-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-[#FFA841]/20 text-[#FFA841] rounded-xl border border-[#FFA841]/30">
                <i data-lucide="calendar" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">${isEdit ? 'Editar Obligación Mensual' : 'Nueva Obligación / Meta Mensual'}</h3>
                <span class="text-[10px] text-[#FFA841]">Sikki Gastro Bar</span>
              </div>
            </div>
            <button onclick="document.getElementById('obligation-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.reports.handleSaveObligation(event, '${obligationId || ''}')" class="p-5 space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Concepto / Obligación *</label>
              <input type="text" id="obl-title" value="${obl.title}" required placeholder="Ej: Cuota Crédito Bancario, Alquiler, Nómina..." class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-[#FFA841] outline-none">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto Meta ($ COP) *</label>
                <input type="number" step="1" id="obl-target" value="${obl.targetAmount}" required placeholder="Ej: 850000" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-black text-[#742622] focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Día de Pago / Vence *</label>
                <input type="number" min="1" max="31" id="obl-due-day" value="${obl.dueDay || 15}" required class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-[#FFA841] outline-none">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Categoría</label>
              <select id="obl-category" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 outline-none">
                <option value="Financiero" ${obl.category === 'Financiero' ? 'selected' : ''}>Financiero / Bancario</option>
                <option value="Arrendamiento" ${obl.category === 'Arrendamiento' ? 'selected' : ''}>Arrendamiento & Local</option>
                <option value="Nómina" ${obl.category === 'Nómina' ? 'selected' : ''}>Nómina & Personal</option>
                <option value="Servicios" ${obl.category === 'Servicios' ? 'selected' : ''}>Servicios Públicos & Gas</option>
                <option value="Proveedores" ${obl.category === 'Proveedores' ? 'selected' : ''}>Proveedores de Insumos</option>
                <option value="Impuestos" ${obl.category === 'Impuestos' ? 'selected' : ''}>Impuestos & Legal</option>
                <option value="Otra Obligación" ${obl.category === 'Otra Obligación' ? 'selected' : ''}>Otra Obligación</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Notas / Detalle</label>
              <input type="text" id="obl-notes" value="${obl.notes || ''}" placeholder="Ej: Banco Davivienda cuenta #1234..." class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none">
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('obligation-modal').remove()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 bg-[#742622] hover:bg-[#521815] text-white font-black text-xs rounded-xl transition shadow-md flex items-center gap-1.5">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> ${isEdit ? 'Guardar Cambios' : 'Registrar Obligación'}
              </button>
            </div>
          </form>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  handleSaveObligation(e, obligationId) {
    e.preventDefault();
    const title = document.getElementById('obl-title').value;
    const targetAmount = parseFloat(document.getElementById('obl-target').value) || 0;
    const dueDay = parseInt(document.getElementById('obl-due-day').value, 10) || 15;
    const category = document.getElementById('obl-category').value;
    const notes = document.getElementById('obl-notes').value.trim();

    const data = {
      title,
      targetAmount,
      dueDay,
      category,
      notes
    };

    if (obligationId) {
      data.id = obligationId;
      window.db.updateMonthlyObligation(data);
      window.app.showToast('Obligación mensual actualizada', 'success');
    } else {
      window.db.addMonthlyObligation(data);
      window.app.showToast('Nueva obligación mensual registrada', 'success');
    }

    const modal = document.getElementById('obligation-modal');
    if (modal) modal.remove();

    this.renderMonthlyObligations();
  }

  openObligationPaymentModal(obligationId) {
    const obl = window.db.getMonthlyObligations().find(o => o.id === obligationId);
    if (!obl) return;

    const remaining = Math.max(0, (obl.targetAmount || 0) - (obl.paidAmount || 0));

    const modalHTML = `
      <div id="obligation-pay-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          
          <div class="p-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-[#742622] text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="p-1.5 bg-white/20 text-white rounded-xl">
                <i data-lucide="hand-coins" class="w-5 h-5"></i>
              </span>
              <div>
                <h3 class="text-sm font-black text-white">Registrar Abono a Obligación</h3>
                <span class="text-[10px] text-emerald-200">${obl.title}</span>
              </div>
            </div>
            <button onclick="document.getElementById('obligation-pay-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form onsubmit="window.reports.handleSaveObligationPayment(event, '${obligationId}')" class="p-5 space-y-4">
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs flex justify-between items-center">
              <div>
                <span class="text-slate-400 font-bold block">Meta Total:</span>
                <span class="font-black text-slate-900">${window.db.formatMoney(obl.targetAmount)}</span>
              </div>
              <div class="text-right">
                <span class="text-slate-400 font-bold block">Saldo Pendiente:</span>
                <span class="font-black text-rose-600">${window.db.formatMoney(remaining)}</span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Monto del Abono ($ COP) *</label>
              <input type="number" step="1" min="1" id="obl-pay-amount" value="${remaining > 0 ? remaining : ''}" required placeholder="Ej: 400000" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-lg font-black text-emerald-700 focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Método de Pago *</label>
              <select id="obl-pay-method" class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                <option value="Transferencia">Transferencia Bancaria / Nequi</option>
                <option value="Efectivo">Efectivo (Caja Chica)</option>
                <option value="Tarjeta">Tarjeta Débito / Crédito</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nota / N° Transacción</label>
              <input type="text" id="obl-pay-notes" placeholder="Ej: Comprobante Nequi M12389" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none">
            </div>

            <div class="pt-2 flex justify-end gap-2">
              <button type="button" onclick="document.getElementById('obligation-pay-modal').remove()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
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

  handleSaveObligationPayment(e, obligationId) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('obl-pay-amount').value) || 0;
    const method = document.getElementById('obl-pay-method').value;
    const notes = document.getElementById('obl-pay-notes').value.trim();

    if (amount <= 0) return;

    window.db.recordObligationPayment(obligationId, amount, method, notes);
    window.app.showToast(`Abono de ${window.db.formatMoney(amount)} registrado a la obligación`, 'success');

    const modal = document.getElementById('obligation-pay-modal');
    if (modal) modal.remove();

    this.renderMonthlyObligations();
  }

  confirmDeleteObligation(obligationId, title) {
    if (confirm(`¿Estás seguro de eliminar la obligación "${title}"?`)) {
      window.db.deleteMonthlyObligation(obligationId);
      window.app.showToast(`Obligación "${title}" eliminada`, 'info');
      this.renderMonthlyObligations();
    }
  }

  // --- 4. OVERALL FINANCIAL KPIS ---
  renderKPIs() {
    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const expenses = window.db.getExpenses();

    const totalSales = sales.reduce((acc, s) => acc + (s.total || 0), 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
    const netProfit = totalSales - totalExpenses;
    const profitMargin = totalSales > 0 ? ((netProfit / totalSales) * 100).toFixed(1) : 0;
    const averageTicket = sales.length > 0 ? (totalSales / sales.length).toFixed(0) : '0';

    const kpiContainer = document.getElementById('reports-kpi-container');
    if (!kpiContainer) return;

    kpiContainer.innerHTML = `
      <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Ingresos Totales (Ventas)</span>
          <h3 class="text-2xl font-black text-[#230905] mt-1">${window.db.formatMoney(totalSales)}</h3>
          <span class="text-xs font-bold text-emerald-600 flex items-center gap-1 mt-1">
            <i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i> ${sales.length} pedidos realizados
          </span>
        </div>
        <div class="w-14 h-14 bg-[#FFA841]/10 text-[#742622] rounded-2xl flex items-center justify-center border border-[#FFA841]/20">
          <i data-lucide="dollar-sign" class="w-7 h-7"></i>
        </div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Gastos Totales</span>
          <h3 class="text-2xl font-black text-rose-600 mt-1">${window.db.formatMoney(totalExpenses)}</h3>
          <span class="text-xs font-medium text-slate-400 mt-1 block">Insumos y operación</span>
        </div>
        <div class="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
          <i data-lucide="trending-down" class="w-7 h-7"></i>
        </div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Utilidad Neta</span>
          <h3 class="text-2xl font-black ${netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'} mt-1">
            ${window.db.formatMoney(netProfit)}
          </h3>
          <span class="text-xs font-bold ${netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'} mt-1 block">
            Margen Neto: ${profitMargin}%
          </span>
        </div>
        <div class="w-14 h-14 ${netProfit >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'} rounded-2xl flex items-center justify-center">
          <i data-lucide="${netProfit >= 0 ? 'trending-up' : 'alert-octagon'}" class="w-7 h-7"></i>
        </div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Ticket Promedio</span>
          <h3 class="text-2xl font-black text-[#230905] mt-1">${window.db.formatMoney(averageTicket)}</h3>
          <span class="text-xs font-medium text-slate-400 mt-1 block">Por cliente / mesa</span>
        </div>
        <div class="w-14 h-14 bg-[#BABD92]/20 text-[#230905] rounded-2xl flex items-center justify-center border border-[#BABD92]">
          <i data-lucide="receipt" class="w-7 h-7"></i>
        </div>
      </div>
    `;
    lucide.createIcons();
  }

  // --- TOP PRODUCTS (ÚLTIMOS 15 DÍAS) ---
  renderTopProducts() {
    const container = document.getElementById('reports-top-products');
    if (!container) return;

    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');

    // 15 days window filter
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
    fifteenDaysAgo.setHours(0, 0, 0, 0);

    const recentSales = sales.filter(s => {
      if (!s.date) return true;
      const saleDate = new Date(s.date);
      return saleDate >= fifteenDaysAgo;
    });

    const productSalesMap = {};

    recentSales.forEach(s => {
      if (s.items) {
        s.items.forEach(item => {
          if (!productSalesMap[item.name]) {
            productSalesMap[item.name] = {
              name: item.name,
              qty: 0,
              revenue: 0
            };
          }
          productSalesMap[item.name].qty += item.quantity;
          productSalesMap[item.name].revenue += item.subtotal;
        });
      }
    });

    const sortedProducts = Object.values(productSalesMap).sort((a, b) => b.qty - a.qty).slice(0, 5);

    if (sortedProducts.length === 0) {
      container.innerHTML = `<p class="text-xs text-slate-400 py-6 text-center">No hay ventas registradas en los últimos 15 días.</p>`;
      return;
    }

    let html = `<div class="space-y-2.5">`;

    sortedProducts.forEach((p, idx) => {
      html += `
        <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-[#FFA841]/40 transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-6 h-6 rounded-full bg-[#FFA841]/20 text-[#742622] font-black text-xs flex items-center justify-center shrink-0">#${idx + 1}</span>
            <div class="min-w-0">
              <h5 class="text-xs font-bold text-slate-800 truncate">${p.name}</h5>
              <span class="text-[10px] text-slate-400 font-semibold">${p.qty} vendidos en 15 días</span>
            </div>
          </div>
          <span class="text-xs font-black text-[#742622] shrink-0 ml-2">${window.db.formatMoney(p.revenue)}</span>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;
  }

  // --- CHARTS INITIALIZATION ---
  initCharts() {
    this.initTodayHourlyChart();
    this.initSalesEvolutionChart();
    this.initCategoryBreakdownChart();
  }

  // 1. Gráfica de Ritmo de Ventas y Balance de Hoy (Intradía por horas)
  initTodayHourlyChart() {
    const canvas = document.getElementById('chart-today-hourly');
    if (!canvas) return;

    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const expenses = window.db.getExpenses();
    const todayStr = window.db.getLocalDateStr();

    const todaySales = sales.filter(s => s.date && (s.date.startsWith(todayStr) || window.db.getLocalDateStr(s.date) === todayStr));
    const todayExpenses = expenses.filter(e => e.date && (e.date.startsWith(todayStr) || window.db.getLocalDateStr(e.date) === todayStr));

    const totalTodayRevenue = todaySales.reduce((acc, s) => acc + (s.total || 0), 0);
    const totalTodayExpense = todayExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);

    const totalBadge = document.getElementById('dash-today-chart-total');
    if (totalBadge) {
      totalBadge.innerText = `Total Hoy: ${window.db.formatMoney(totalTodayRevenue)}`;
    }

    // Turno Gastro Bar: 5:30 PM a 11:30 PM
    const hourLabels = ['5:30 PM', '6:30 PM', '7:30 PM', '8:30 PM', '9:30 PM', '10:30 PM', '11:30 PM'];
    const salesByHour = new Array(hourLabels.length).fill(0);
    const expensesByHour = new Array(hourLabels.length).fill(0);

    todaySales.forEach(s => {
      const dateObj = new Date(s.date);
      const totalMinutes = dateObj.getHours() * 60 + dateObj.getMinutes();
      // Base: 17:30 = 1050 min
      const diffHours = (totalMinutes - 1050) / 60;
      let index = Math.round(diffHours);
      if (index < 0) index = 0;
      if (index >= hourLabels.length) index = hourLabels.length - 1;
      salesByHour[index] += s.total || 0;
    });

    todayExpenses.forEach(e => {
      const dateObj = new Date(e.date);
      const totalMinutes = dateObj.getHours() * 60 + dateObj.getMinutes();
      const diffHours = (totalMinutes - 1050) / 60;
      let index = Math.round(diffHours);
      if (index < 0) index = 0;
      if (index >= hourLabels.length) index = hourLabels.length - 1;
      expensesByHour[index] += e.amount || 0;
    });

    if (this.todayHourlyChart) this.todayHourlyChart.destroy();

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(255, 168, 65, 0.4)');
    gradient.addColorStop(1, 'rgba(255, 168, 65, 0.0)');

    this.todayHourlyChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: hourLabels,
        datasets: [
          {
            label: 'Ventas de Hoy ($ COP)',
            data: salesByHour,
            borderColor: '#742622',
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            borderWidth: 3,
            pointBackgroundColor: '#FFA841',
            pointBorderColor: '#742622',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          },
          {
            label: 'Gastos de Hoy ($ COP)',
            data: expensesByHour,
            borderColor: '#e11d48',
            backgroundColor: 'rgba(225, 29, 72, 0.05)',
            borderDash: [5, 5],
            fill: false,
            tension: 0.3,
            borderWidth: 2,
            pointBackgroundColor: '#e11d48',
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { family: 'Plus Jakarta Sans', weight: 'bold', size: 11 } }
          },
          tooltip: {
            callbacks: {
              label: (context) => `${context.dataset.label}: ${window.db.formatMoney(context.raw)}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value) => '$ ' + (value >= 1000 ? (value / 1000) + 'k' : value)
            },
            grid: { color: '#f1f5f9' }
          },
          x: {
            grid: { display: false }
          }
        }
      }
    });
  }

  // 2. Gráfica de Evolución de 7 Días
  initSalesEvolutionChart() {
    const canvasIds = ['chart-sales-evolution', 'chart-sales-evolution-reports'];
    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const expenses = window.db.getExpenses();

    const dates = [];
    const salesData = [];
    const expensesData = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = window.db.getLocalDateStr(d);
      const label = d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' });
      dates.push(label);

      const daySales = sales
        .filter(s => s.date && (s.date.startsWith(dateStr) || window.db.getLocalDateStr(s.date) === dateStr))
        .reduce((acc, s) => acc + (Number(s.total) || 0), 0);

      const dayExpenses = expenses
        .filter(e => e.date && (e.date.startsWith(dateStr) || window.db.getLocalDateStr(e.date) === dateStr))
        .reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

      salesData.push(daySales);
      expensesData.push(dayExpenses);
    }

    canvasIds.forEach(id => {
      const salesCanvas = document.getElementById(id);
      if (!salesCanvas) return;

      const existingChart = Chart.getChart(salesCanvas);
      if (existingChart) existingChart.destroy();

      new Chart(salesCanvas, {
        type: 'bar',
        data: {
          labels: dates,
          datasets: [
            {
              label: 'Ventas ($ COP)',
              data: salesData,
              backgroundColor: '#742622',
              borderRadius: 8
            },
            {
              label: 'Gastos ($ COP)',
              data: expensesData,
              backgroundColor: '#f43f5e',
              borderRadius: 8
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: { font: { family: 'Plus Jakarta Sans', weight: 'bold', size: 11 } }
            },
            tooltip: {
              callbacks: {
                label: (context) => `${context.dataset.label}: ${window.db.formatMoney(context.raw)}`
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: (value) => '$ ' + (value >= 1000 ? (value / 1000) + 'k' : value)
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              grid: { display: false }
            }
          }
        }
      });
    });
  }

  // 3. Gráfica de Ventas por Categoría
  initCategoryBreakdownChart() {
    const canvasIds = ['chart-category-breakdown', 'chart-category-breakdown-reports'];
    const categories = window.db.getCategories();
    const products = window.db.getProducts();
    const sales = window.db.getSales().filter(s => s.status !== 'Eliminada');
    const catMap = {};

    categories.forEach(c => { catMap[c.id] = { name: c.name, total: 0 }; });

    sales.forEach(s => {
      if (s.items) {
        s.items.forEach(item => {
          const prod = products.find(p => p.id === item.productId);
          if (prod && catMap[prod.categoryId]) {
            catMap[prod.categoryId].total += item.subtotal;
          }
        });
      }
    });

    const catLabels = Object.values(catMap).map(c => c.name);
    const catTotals = Object.values(catMap).map(c => c.total);

    canvasIds.forEach(id => {
      const categoryCanvas = document.getElementById(id);
      if (!categoryCanvas) return;

      const existingChart = Chart.getChart(categoryCanvas);
      if (existingChart) existingChart.destroy();

      new Chart(categoryCanvas, {
        type: 'doughnut',
        data: {
          labels: catLabels,
          datasets: [{
            data: catTotals.length > 0 && catTotals.some(t => t > 0) ? catTotals : [1],
            backgroundColor: ['#742622', '#FFA841', '#BABD92', '#3b82f6', '#ec4899', '#64748b'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { font: { family: 'Plus Jakarta Sans', size: 10 } }
            },
            tooltip: {
              callbacks: {
                label: (context) => `${context.label}: ${window.db.formatMoney(context.raw)}`
              }
            }
          },
          cutout: '70%'
        }
      });
    });
  }

  // --- 📊 CENTRO AVANZADO DE EXPORTACIÓN A EXCEL (.XLSX) ---
  openExcelExportModal() {
    if (typeof XLSX === 'undefined') {
      window.app.showToast('Cargando motor de Excel...', 'info');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    const modalHTML = `
      <div id="excel-export-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-hidden modal-content shadow-2xl border border-slate-200 flex flex-col">
          
          <!-- Header -->
          <div class="p-5 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-3">
              <span class="p-2.5 bg-emerald-500/20 text-emerald-300 rounded-2xl border border-emerald-400/30">
                <i data-lucide="file-spreadsheet" class="w-6 h-6"></i>
              </span>
              <div>
                <h3 class="text-base font-black text-white">Centro de Reportes & Descarga Excel (.xlsx)</h3>
                <p class="text-xs text-[#FFA841]">Genera reportes ejecutivos con totales, filtros de fecha y desglose por módulos</p>
              </div>
            </div>
            <button onclick="document.getElementById('excel-export-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Body -->
          <div class="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
            
            <!-- 1. Date Range Filter -->
            <div class="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <i data-lucide="calendar" class="w-4 h-4 text-[#742622]"></i> 1. Selecciona el Período del Reporte
                </h4>
                <span class="text-[10px] font-bold text-slate-500">Moneda: $ COP</span>
              </div>

              <!-- Preset Date Chips -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button type="button" onclick="window.reports.selectExcelDateRange('today')" id="btn-excel-range-today" class="excel-range-btn py-2 px-3 rounded-xl border text-xs font-black transition border-[#FFA841] bg-[#742622] text-white shadow-xs">
                  🔥 Hoy (Turno)
                </button>
                <button type="button" onclick="window.reports.selectExcelDateRange('7days')" id="btn-excel-range-7days" class="excel-range-btn py-2 px-3 rounded-xl border text-xs font-bold transition border-slate-200 bg-white text-slate-700 hover:bg-slate-100">
                  📅 Últimos 7 Días
                </button>
                <button type="button" onclick="window.reports.selectExcelDateRange('month')" id="btn-excel-range-month" class="excel-range-btn py-2 px-3 rounded-xl border text-xs font-bold transition border-slate-200 bg-white text-slate-700 hover:bg-slate-100">
                  📆 Este Mes
                </button>
                <button type="button" onclick="window.reports.selectExcelDateRange('all')" id="btn-excel-range-all" class="excel-range-btn py-2 px-3 rounded-xl border text-xs font-bold transition border-slate-200 bg-white text-slate-700 hover:bg-slate-100">
                  🌐 Todo el Historial
                </button>
              </div>

              <!-- Custom Range Inputs (Optional) -->
              <div class="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Fecha Desde:</label>
                  <input type="date" id="excel-custom-start" value="${todayStr}" onchange="window.reports.setExcelCustomRange()" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Fecha Hasta:</label>
                  <input type="date" id="excel-custom-end" value="${todayStr}" onchange="window.reports.setExcelCustomRange()" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none">
                </div>
              </div>
            </div>

            <!-- 2. Modules to Include -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <i data-lucide="layers" class="w-4 h-4 text-[#742622]"></i> 2. Módulos & Pestañas para el Libro Excel
                </h4>
                <div class="flex items-center gap-2">
                  <button type="button" onclick="window.reports.toggleAllExcelModules(true)" class="text-[11px] font-bold text-[#742622] hover:underline">Marcar Todos</button>
                  <span class="text-slate-300">•</span>
                  <button type="button" onclick="window.reports.toggleAllExcelModules(false)" class="text-[11px] font-bold text-slate-500 hover:underline">Desmarcar</button>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                
                <label class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-[#FFA841] transition shadow-2xs">
                  <input type="checkbox" id="excel-mod-executive" checked class="w-4 h-4 rounded text-emerald-600 accent-emerald-600">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">📊 Resumen Ejecutivo & KPIs</span>
                    <span class="text-[10px] text-slate-500">Totales de ventas, gastos, propinas y margen neto</span>
                  </div>
                </label>

                <label class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-[#FFA841] transition shadow-2xs">
                  <input type="checkbox" id="excel-mod-sales" checked class="w-4 h-4 rounded text-emerald-600 accent-emerald-600">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">🧾 Ventas Detalladas (Factura x Factura)</span>
                    <span class="text-[10px] text-slate-500">Mesas, meseras, medios de pago y propina</span>
                  </div>
                </label>

                <label class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-[#FFA841] transition shadow-2xs">
                  <input type="checkbox" id="excel-mod-cash" checked class="w-4 h-4 rounded text-emerald-600 accent-emerald-600">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">💰 Cierres de Caja & Arqueos</span>
                    <span class="text-[10px] text-slate-500">Sesiones de turno, efectivo contado y descuadres</span>
                  </div>
                </label>

                <label class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-[#FFA841] transition shadow-2xs">
                  <input type="checkbox" id="excel-mod-deliveries" checked class="w-4 h-4 rounded text-emerald-600 accent-emerald-600">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">🛵 Domicilios & Despachos</span>
                    <span class="text-[10px] text-slate-500">Repartidores, fletes, tiempos y direcciones</span>
                  </div>
                </label>

                <label class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-[#FFA841] transition shadow-2xs">
                  <input type="checkbox" id="excel-mod-expenses" checked class="w-4 h-4 rounded text-emerald-600 accent-emerald-600">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">📉 Gastos & Compras Operativas</span>
                    <span class="text-[10px] text-slate-500">Proveedores, facturas, insumos y montos</span>
                  </div>
                </label>

                <label class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-[#FFA841] transition shadow-2xs">
                  <input type="checkbox" id="excel-mod-inventory" checked class="w-4 h-4 rounded text-emerald-600 accent-emerald-600">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">📦 Inventario & Stock Valorizado</span>
                    <span class="text-[10px] text-slate-500">Cantidades, costos unitarios y valor en bodega</span>
                  </div>
                </label>

                <label class="p-3 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-[#FFA841] transition shadow-2xs sm:col-span-2">
                  <input type="checkbox" id="excel-mod-menu" checked class="w-4 h-4 rounded text-emerald-600 accent-emerald-600">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">🥩🍸 Carta Oficial, Platos & Rentabilidad</span>
                    <span class="text-[10px] text-slate-500">Precios de venta, costo de receta y margen bruto por plato</span>
                  </div>
                </label>

              </div>
            </div>

          </div>

          <!-- Footer Actions -->
          <div class="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <button type="button" onclick="document.getElementById('excel-export-modal').remove()" class="w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition">
              Cancelar
            </button>

            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button type="button" onclick="window.reports.generateCustomExcel(true)" class="flex-1 sm:flex-initial px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 border border-emerald-500 active:scale-98">
                <i data-lucide="download" class="w-4 h-4 text-emerald-200"></i> Descargar Libro Excel (.xlsx)
              </button>
            </div>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
    this.currentExcelRange = 'today';
  }

  selectExcelDateRange(range) {
    this.currentExcelRange = range;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const startInput = document.getElementById('excel-custom-start');
    const endInput = document.getElementById('excel-custom-end');

    document.querySelectorAll('.excel-range-btn').forEach(btn => {
      btn.className = 'excel-range-btn py-2 px-3 rounded-xl border text-xs font-bold transition border-slate-200 bg-white text-slate-700 hover:bg-slate-100';
    });

    const activeBtn = document.getElementById(`btn-excel-range-${range}`);
    if (activeBtn) {
      activeBtn.className = 'excel-range-btn py-2 px-3 rounded-xl border text-xs font-black transition border-[#FFA841] bg-[#742622] text-white shadow-xs';
    }

    if (range === 'today') {
      if (startInput) startInput.value = todayStr;
      if (endInput) endInput.value = todayStr;
    } else if (range === '7days') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      if (startInput) startInput.value = d.toISOString().split('T')[0];
      if (endInput) endInput.value = todayStr;
    } else if (range === 'month') {
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      if (startInput) startInput.value = `${y}-${m}-01`;
      if (endInput) endInput.value = todayStr;
    } else if (range === 'all') {
      if (startInput) startInput.value = '2025-01-01';
      if (endInput) endInput.value = todayStr;
    }
  }

  setExcelCustomRange() {
    document.querySelectorAll('.excel-range-btn').forEach(btn => {
      btn.className = 'excel-range-btn py-2 px-3 rounded-xl border text-xs font-bold transition border-slate-200 bg-white text-slate-700 hover:bg-slate-100';
    });
    this.currentExcelRange = 'custom';
  }

  toggleAllExcelModules(enable) {
    const ids = [
      'excel-mod-executive',
      'excel-mod-sales',
      'excel-mod-cash',
      'excel-mod-deliveries',
      'excel-mod-expenses',
      'excel-mod-inventory',
      'excel-mod-menu'
    ];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.checked = !!enable;
    });
  }

  // --- GENERACIÓN DEL LIBRO EXCEL PROFESIONAL CON TOTALES & FILTROS ---
  generateCustomExcel(closeModal = true) {
    if (typeof XLSX === 'undefined') {
      window.app.showToast('Librería XLSX no disponible', 'error');
      return;
    }

    const settings = window.db.getSettings();
    const startDate = document.getElementById('excel-custom-start')?.value || '2025-01-01';
    const endDate = document.getElementById('excel-custom-end')?.value || new Date().toISOString().split('T')[0];

    // Filter Sales by Date
    const allSales = window.db.getSales();
    const sales = allSales.filter(s => {
      if (!s.date) return false;
      const sDate = s.date.split('T')[0];
      return sDate >= startDate && sDate <= endDate;
    });

    // Filter Expenses by Date
    const allExpenses = window.db.getExpenses();
    const expenses = allExpenses.filter(e => {
      if (!e.date) return false;
      const eDate = e.date.split('T')[0];
      return eDate >= startDate && eDate <= endDate;
    });

    // Filter Cash Sessions by Date
    const allSessions = window.db.getCashSessions();
    const sessions = allSessions.filter(cs => {
      const d = (cs.date || cs.openedAt || '').split('T')[0];
      return d >= startDate && d <= endDate;
    });

    // Filter Deliveries by Date
    const allDeliveries = window.db.getDeliveries();
    const deliveries = allDeliveries.filter(del => {
      const d = (del.createdAt || '').split('T')[0];
      return d >= startDate && d <= endDate;
    });

    const products = window.db.getProducts();
    const ingredients = window.db.getIngredients();
    const categories = window.db.getCategories();

    const wb = XLSX.utils.book_new();

    // Check which modules are selected
    const incExecutive = document.getElementById('excel-mod-executive')?.checked;
    const incSales = document.getElementById('excel-mod-sales')?.checked;
    const incCash = document.getElementById('excel-mod-cash')?.checked;
    const incDeliveries = document.getElementById('excel-mod-deliveries')?.checked;
    const incExpenses = document.getElementById('excel-mod-expenses')?.checked;
    const incInventory = document.getElementById('excel-mod-inventory')?.checked;
    const incMenu = document.getElementById('excel-mod-menu')?.checked;

    // 1. 📊 HOJA: RESUMEN EJECUTIVO
    if (incExecutive) {
      const completedSales = sales.filter(s => s.status !== 'Eliminada');
      const totalSalesAmt = completedSales.reduce((a, s) => a + (s.total || 0), 0);
      const totalTipAmt = completedSales.reduce((a, s) => a + (s.tip || 0), 0);
      const totalDiscounts = completedSales.reduce((a, s) => a + (s.discount || 0), 0);
      const totalExpensesAmt = expenses.reduce((a, e) => a + (e.amount || 0), 0);
      const netProfit = totalSalesAmt - totalExpensesAmt;
      const profitMarginPct = totalSalesAmt > 0 ? ((netProfit / totalSalesAmt) * 100).toFixed(1) : '0';
      const avgTicket = completedSales.length > 0 ? Math.round(totalSalesAmt / completedSales.length) : 0;

      // Sales by payment method
      const cashSales = completedSales.filter(s => s.paymentMethod && s.paymentMethod.includes('Efectivo')).reduce((a, s) => a + s.total, 0);
      const transferSales = completedSales.filter(s => s.paymentMethod && s.paymentMethod.includes('Transferencia')).reduce((a, s) => a + s.total, 0);
      const cardSales = completedSales.filter(s => s.paymentMethod && s.paymentMethod.includes('Tarjeta')).reduce((a, s) => a + s.total, 0);
      const mixedSales = completedSales.filter(s => s.paymentMethod && s.paymentMethod.includes('Mixto')).reduce((a, s) => a + s.total, 0);

      const executiveRows = [
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'NEGOCIO', 'VALOR / RESULTADO': settings.restaurantName || 'Sikki Gastro Bar' },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'ESLOGAN', 'VALOR / RESULTADO': settings.slogan || 'Nacidos del fuego, hechos para el antojo.' },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'PERÍODO CONSULTADO', 'VALOR / RESULTADO': `Desde ${startDate} hasta ${endDate}` },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'FECHA DE EMISIÓN', 'VALOR / RESULTADO': new Date().toLocaleString('es-CO') },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'MONEDA', 'VALOR / RESULTADO': 'Pesos Colombianos ($ COP)' },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': '', 'VALOR / RESULTADO': '' },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': '--- BALANCES FINANCIEROS CLAVE ---', 'VALOR / RESULTADO': '' },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'TOTAL VENTAS COBRADAS ($ COP)', 'VALOR / RESULTADO': totalSalesAmt },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'TOTAL PROPINAS RECAUDADAS ($ COP)', 'VALOR / RESULTADO': totalTipAmt },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'TOTAL DESCUENTOS Y CORTESÍAS ($ COP)', 'VALOR / RESULTADO': totalDiscounts },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'TOTAL GASTOS OPERATIVOS ($ COP)', 'VALOR / RESULTADO': totalExpensesAmt },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'UTILIDAD NETA ESTIMADA ($ COP)', 'VALOR / RESULTADO': netProfit },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'MARGEN DE RENTABILIDAD NETA', 'VALOR / RESULTADO': `${profitMarginPct}%` },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'TICKET PROMEDIO POR COMANDA ($ COP)', 'VALOR / RESULTADO': avgTicket },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'NÚMERO DE COMANDAS ATENDIDAS', 'VALOR / RESULTADO': completedSales.length },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': '', 'VALOR / RESULTADO': '' },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': '--- DESGLOSE POR CANAL DE PAGO ---', 'VALOR / RESULTADO': '' },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'Ventas en Efectivo ($ COP)', 'VALOR / RESULTADO': cashSales },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'Ventas por Transferencia / Nequi / Daviplata ($ COP)', 'VALOR / RESULTADO': transferSales },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'Ventas por Datáfono / Tarjeta ($ COP)', 'VALOR / RESULTADO': cardSales },
        { 'SIKKI GASTRO BAR - INFORME EJECUTIVO': 'Ventas con Pago Mixto ($ COP)', 'VALOR / RESULTADO': mixedSales }
      ];

      const wsExec = XLSX.utils.json_to_sheet(executiveRows);
      wsExec['!cols'] = [{ wch: 45 }, { wch: 35 }];
      XLSX.utils.book_append_sheet(wb, wsExec, 'Resumen Ejecutivo');
    }

    // 2. 🧾 HOJA: VENTAS DETALLADAS
    if (incSales) {
      const salesRows = [];
      let sumSubtotal = 0;
      let sumDiscount = 0;
      let sumTip = 0;
      let sumTotal = 0;

      sales.forEach(s => {
        const sub = s.subtotal || 0;
        const disc = s.discount || 0;
        const tip = s.tip || 0;
        const tot = s.total || 0;

        if (s.status !== 'Eliminada') {
          sumSubtotal += sub;
          sumDiscount += disc;
          sumTip += tip;
          sumTotal += tot;
        }

        const itemsSummary = (s.items || []).map(i => `${i.quantity}x ${i.name}`).join(' | ');

        salesRows.push({
          'N° Factura': `#${s.saleNumber}`,
          'Fecha': s.date ? s.date.split('T')[0] : '',
          'Hora': s.date && s.date.includes('T') ? s.date.split('T')[1].substring(0, 5) : '',
          'Tipo Comanda': s.type || 'Salón',
          'Mesa / Ubicación': s.tableOrRef || '',
          'Cliente': s.customerName || 'Cliente General',
          'Atendido Por': s.sellerName || 'Personal',
          'Método de Pago': s.paymentMethod || 'Efectivo',
          'Subtotal ($)': sub,
          'Descuento ($)': disc,
          'Propina Voluntaria ($)': tip,
          'Total Cobrado ($ COP)': tot,
          'Estado': s.status || 'Completada',
          'Detalle de Productos': itemsSummary,
          'Notas': s.notes || ''
        });
      });

      // Add Total Row
      salesRows.push({
        'N° Factura': '=== TOTALES GENERALES ===',
        'Fecha': '',
        'Hora': '',
        'Tipo Comanda': '',
        'Mesa / Ubicación': '',
        'Cliente': '',
        'Atendido Por': `${sales.filter(s => s.status !== 'Eliminada').length} Facturas`,
        'Método de Pago': '',
        'Subtotal ($)': sumSubtotal,
        'Descuento ($)': sumDiscount,
        'Propina Voluntaria ($)': sumTip,
        'Total Cobrado ($ COP)': sumTotal,
        'Estado': 'TOTAL',
        'Detalle de Productos': '',
        'Notas': ''
      });

      const wsSales = XLSX.utils.json_to_sheet(salesRows);
      wsSales['!cols'] = [
        { wch: 12 }, { wch: 12 }, { wch: 8 }, { wch: 14 }, { wch: 16 },
        { wch: 20 }, { wch: 18 }, { wch: 20 }, { wch: 14 }, { wch: 14 },
        { wch: 18 }, { wch: 18 }, { wch: 14 }, { wch: 45 }, { wch: 20 }
      ];
      XLSX.utils.book_append_sheet(wb, wsSales, 'Ventas Detalladas');
    }

    // 3. 💰 HOJA: CIERRES DE CAJA & ARQUEOS
    if (incCash) {
      const cashRows = sessions.map(cs => {
        const openedStr = cs.openedAt ? new Date(cs.openedAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : '-';
        const closedStr = cs.closedAt ? new Date(cs.closedAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : 'Abierta';
        const diff = cs.difference !== undefined ? cs.difference : 0;

        return {
          'ID Sesión': cs.id,
          'Fecha': cs.date || (cs.openedAt ? cs.openedAt.split('T')[0] : ''),
          'Hora Apertura': openedStr,
          'Hora Cierre': closedStr,
          'Responsable / Cajero': cs.cashier || 'Personal',
          'Fondo Inicial ($)': cs.initialCash || 0,
          'Ventas Efectivo ($)': cs.cashSales || 0,
          'Ventas Tarjeta ($)': cs.cardSales || 0,
          'Ventas Nequi/Transfer ($)': cs.transferSales || 0,
          'Total Ventas Turno ($)': cs.totalSales || 0,
          'Gastos Pagados en Caja ($)': cs.totalExpenses || 0,
          'Efectivo Esperado en Caja ($)': cs.expectedCash || 0,
          'Efectivo Real Contado ($)': cs.actualCash !== undefined ? cs.actualCash : '-',
          'Descuadre / Diferencia ($)': diff === 0 ? '$ 0 (Cuadre Exacto)' : diff > 0 ? `Sobró: $ ${diff}` : `Faltó: $ ${Math.abs(diff)}`,
          'Estado de Caja': cs.status || 'Abierta',
          'Observaciones': cs.notes || ''
        };
      });

      const wsCash = XLSX.utils.json_to_sheet(cashRows);
      wsCash['!cols'] = [
        { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 20 },
        { wch: 15 }, { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 18 },
        { wch: 20 }, { wch: 22 }, { wch: 20 }, { wch: 22 }, { wch: 14 }, { wch: 30 }
      ];
      XLSX.utils.book_append_sheet(wb, wsCash, 'Cierres de Caja');
    }

    // 4. 🛵 HOJA: DOMICILIOS & DESPACHOS
    if (incDeliveries) {
      const delRows = deliveries.map(d => ({
        'N° Pedido': d.deliveryNumber || d.id,
        'Fecha y Hora': d.createdAt ? d.createdAt.replace('T', ' ').substring(0, 16) : '',
        'Modalidad': d.type || 'Delivery',
        'Cliente': d.customerName,
        'Teléfono': d.customerPhone || '',
        'Dirección': d.address || '',
        'Barrio': d.neighborhood || '',
        'Repartidor': d.driverName || 'Por Asignar',
        'Tiempo Estimado': d.estimatedTime || '35 a 45 min',
        'Flete ($)': d.deliveryFee || 0,
        'Subtotal ($)': d.subtotal || 0,
        'Total Cobrado ($)': d.total || 0,
        'Medio de Pago': d.paymentMethod,
        'Estado': d.status || 'entregado',
        'Observación': d.notes || ''
      }));

      const wsDeliveries = XLSX.utils.json_to_sheet(delRows);
      wsDeliveries['!cols'] = [
        { wch: 12 }, { wch: 16 }, { wch: 12 }, { wch: 20 }, { wch: 14 },
        { wch: 24 }, { wch: 16 }, { wch: 16 }, { wch: 14 }, { wch: 12 },
        { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 14 }, { wch: 25 }
      ];
      XLSX.utils.book_append_sheet(wb, wsDeliveries, 'Domicilios y Envíos');
    }

    // 5. 📉 HOJA: GASTOS & COMPRAS
    if (incExpenses) {
      let sumExpenses = 0;
      const expenseRows = expenses.map(e => {
        const amt = e.amount || 0;
        sumExpenses += amt;
        return {
          'N° Gasto': e.expenseNumber || e.id,
          'Fecha': e.date ? e.date.split('T')[0] : '',
          'Hora': e.date && e.date.includes('T') ? e.date.split('T')[1].substring(0, 5) : '',
          'Categoría': e.category,
          'Concepto': e.description,
          'Proveedor': e.supplier || 'Varios',
          'N° Factura / Recibo': e.receiptNumber || '',
          'Medio de Pago': e.paymentMethod,
          'Monto ($ COP)': amt,
          'Observaciones': e.notes || ''
        };
      });

      expenseRows.push({
        'N° Gasto': '=== TOTAL GASTOS ===',
        'Fecha': '',
        'Hora': '',
        'Categoría': '',
        'Concepto': '',
        'Proveedor': '',
        'N° Factura / Recibo': '',
        'Medio de Pago': '',
        'Monto ($ COP)': sumExpenses,
        'Observaciones': ''
      });

      const wsExp = XLSX.utils.json_to_sheet(expenseRows);
      wsExp['!cols'] = [
        { wch: 14 }, { wch: 12 }, { wch: 8 }, { wch: 18 }, { wch: 30 },
        { wch: 20 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 25 }
      ];
      XLSX.utils.book_append_sheet(wb, wsExp, 'Gastos Operativos');
    }

    // 6. 🥩 HOJA: CARTA OFICIAL & RENTABILIDAD
    if (incMenu) {
      const menuRows = products.map(p => {
        const cat = categories.find(c => c.id === p.categoryId);
        const price = p.price || 0;
        const cost = p.cost || 0;
        const marginAmt = price - cost;
        const marginPct = price > 0 ? ((marginAmt / price) * 100).toFixed(1) : 0;

        return {
          'Categoría': cat ? cat.name : 'General',
          'Plato / Cóctel': p.name,
          'Descripción / Notas': p.description || '',
          'Precio Venta ($ COP)': price,
          'Costo Materia Prima ($ COP)': cost,
          'Margen Bruto ($ COP)': marginAmt,
          'Margen Rentabilidad (%)': `${marginPct}%`,
          'Control de Stock': p.trackStockDirectly ? 'Directo (Unidades)' : 'Receta / Cocina',
          'Stock Actual': p.trackStockDirectly ? (p.stock || 0) : 'Al Fuego',
          'Estado': p.active !== false ? 'Activo en Carta' : 'Inactivo'
        };
      });

      const wsMenu = XLSX.utils.json_to_sheet(menuRows);
      wsMenu['!cols'] = [
        { wch: 18 }, { wch: 32 }, { wch: 45 }, { wch: 18 }, { wch: 18 },
        { wch: 18 }, { wch: 16 }, { wch: 18 }, { wch: 14 }, { wch: 14 }
      ];
      XLSX.utils.book_append_sheet(wb, wsMenu, 'Carta y Precios');
    }

    // 7. 📦 HOJA: INVENTARIO & STOCK VALORIZADO
    if (incInventory) {
      let totalInventoryValuation = 0;
      const invRows = ingredients.map(i => {
        const stk = i.stock || 0;
        const cst = i.cost || 0;
        const val = stk * cst;
        totalInventoryValuation += val;

        return {
          'Insumo / Ingrediente': i.name,
          'Unidad de Medida': i.unit || 'uds',
          'Stock Físico Actual': stk,
          'Stock Mínimo Alerta': i.minStock || 0,
          'Costo Unitario ($ COP)': cst,
          'Valor Total en Bodega ($ COP)': val,
          'Estado de Abastecimiento': stk <= 0 ? '❌ Agotado' : stk <= (i.minStock || 0) ? '⚠️ Stock Bajo' : '✅ Óptimo'
        };
      });

      invRows.push({
        'Insumo / Ingrediente': '=== VALORACIÓN TOTAL BODEGA ===',
        'Unidad de Medida': '',
        'Stock Físico Actual': '',
        'Stock Mínimo Alerta': '',
        'Costo Unitario ($ COP)': '',
        'Valor Total en Bodega ($ COP)': totalInventoryValuation,
        'Estado de Abastecimiento': 'TOTAL VALORIZADO'
      });

      const wsInv = XLSX.utils.json_to_sheet(invRows);
      wsInv['!cols'] = [
        { wch: 30 }, { wch: 16 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 24 }, { wch: 18 }
      ];
      XLSX.utils.book_append_sheet(wb, wsInv, 'Inventario y Stock');
    }

    const rangeTag = startDate === endDate ? startDate : `${startDate}_al_${endDate}`;
    const fileName = `Sikki_Reporte_GastroBar_${rangeTag}.xlsx`;

    XLSX.writeFile(wb, fileName);
    window.app.showToast(`¡Libro Excel (${fileName}) generado y descargado!`, 'success');

    if (closeModal) {
      const modal = document.getElementById('excel-export-modal');
      if (modal) modal.remove();
    }
  }

  // Compatibilidad con botón directo
  exportToExcel() {
    this.openExcelExportModal();
  }
}

// Global Reports instance
window.reports = new SikiReports();
