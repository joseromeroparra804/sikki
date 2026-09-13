// Colección de Frases Inspiracionales: Trabajo en Equipo (~45%), Finanzas (~40%) y Fe (~15%)
const SIKKI_DASHBOARD_QUOTES = [
  // --- 🤝 TRABAJO EN EQUIPO & SERVICIO EXCELENTE (~45%) ---
  {
    text: 'El talento gana partidos, pero el trabajo en equipo y la inteligencia ganan campeonatos.',
    author: 'Michael Jordan',
    tag: 'Trabajo en Equipo',
    icon: 'users',
    type: 'team'
  },
  {
    text: 'Solos podemos hacer poco, pero juntos como equipo podemos conquistar cualquier meta.',
    author: 'Helen Keller',
    tag: 'Trabajo en Equipo',
    icon: 'users',
    type: 'team'
  },
  {
    text: 'La excelencia de Sikki no está en un solo plato o cóctel, sino en la pasión y sincronía de todo el equipo.',
    author: 'Cultura Sikki',
    tag: 'Excelencia Sikki',
    icon: 'flame',
    type: 'team'
  },
  {
    text: 'Ninguno de nosotros es tan bueno solo como todos nosotros trabajando juntos en cada servicio.',
    author: 'Ray Kroc',
    tag: 'Trabajo en Equipo',
    icon: 'users',
    type: 'team'
  },
  {
    text: 'El trabajo en equipo divide el esfuerzo de cada turno y multiplica los resultados y las sonrisas de los comensales.',
    author: 'Cultura de Servicio',
    tag: 'Excelencia en Servicio',
    icon: 'sparkles',
    type: 'team'
  },
  {
    text: 'Un gran servicio no ocurre por casualidad; ocurre cuando la cocina, la barra y el salón laten al mismo ritmo.',
    author: 'Filosofía Gastronómica',
    tag: 'Sincronía & Servicio',
    icon: 'utensils',
    type: 'team'
  },
  {
    text: 'Cuiden con esmero a su equipo y su equipo cuidará con amor a cada comensal que visite el local.',
    author: 'J.W. Marriott',
    tag: 'Liderazgo & Servicio',
    icon: 'heart-handshake',
    type: 'team'
  },
  {
    text: 'La disciplina y la buena actitud en cada turno son el puente directo entre las metas y los logros.',
    author: 'Filosofía Sikki',
    tag: 'Disciplina & Actitud',
    icon: 'award',
    type: 'team'
  },
  {
    text: 'Grandes cosas en los negocios nunca son hechas por una sola persona; son hechas por un gran equipo.',
    author: 'Steve Jobs',
    tag: 'Trabajo en Equipo',
    icon: 'users',
    type: 'team'
  },
  {
    text: 'La amabilidad no cuesta nada pero compra la lealtad y el regreso de cada cliente que nos visita.',
    author: 'Hospitalidad Sikki',
    tag: 'Hospitalidad',
    icon: 'heart',
    type: 'team'
  },

  // --- 💡 CONSEJOS & SABIDURÍA FINANCIERA (~40%) ---
  {
    text: 'Cuida los centavos en los insumos y las porciones; los millones en utilidades se cuidarán solos.',
    author: 'Sabiduría Financiera',
    tag: 'Consejo Financiero',
    icon: 'wallet',
    type: 'finance'
  },
  {
    text: 'La rentabilidad real no es cuánto dinero entra por caja, sino cuánto logras retener tras cubrir costos.',
    author: 'Finanzas de Restaurante',
    tag: 'Rentabilidad & Control',
    icon: 'trending-up',
    type: 'finance'
  },
  {
    text: 'El flujo de caja es el oxígeno del negocio. Mantén la liquidez al día y tus obligaciones controladas.',
    author: 'Gestión Gastronómica',
    tag: 'Flujo de Caja',
    icon: 'badge-dollar-sign',
    type: 'finance'
  },
  {
    text: 'El control diario de mermas, inventario y recetas estándar es la mayor ganancia silenciosa de un gastrobar.',
    author: 'Costeo & Rendimiento',
    tag: 'Control de Costos',
    icon: 'scale',
    type: 'finance'
  },
  {
    text: 'Un presupuesto mensual no te limita; te indica a dónde enviar tu dinero en vez de preguntarte a dónde se fue.',
    author: 'Dave Ramsey',
    tag: 'Presupuesto Inteligente',
    icon: 'target',
    type: 'finance'
  },
  {
    text: 'El punto de equilibrio es tu brújula: conócelo cada día para saber cuándo empieza tu ganancia neta pura.',
    author: 'Administración Sikki',
    tag: 'Punto de Equilibrio',
    icon: 'target',
    type: 'finance'
  },
  {
    text: 'No compitas bajando tus precios; compite elevando la calidad de los platos al fuego y la experiencia.',
    author: 'Estrategia de Valor',
    tag: 'Estrategia & Margen',
    icon: 'sparkles',
    type: 'finance'
  },
  {
    text: 'Paga tus obligaciones a tiempo, ahorra un porcentaje mensual y reinvierte con visión en tu negocio.',
    author: 'Educación Financiera',
    tag: 'Ahorro & Crecimiento',
    icon: 'piggy-bank',
    type: 'finance'
  },
  {
    text: 'La diferencia entre un gastrobar que sobrevive y uno que prospera es la rigurosidad en el arqueo y caja.',
    author: 'Control de Gestión',
    tag: 'Arqueo & Caja',
    icon: 'vault',
    type: 'finance'
  },

  // --- 🙏 FRASES DE FE, GRATITUD & BENDICIÓN (~15%) ---
  {
    text: 'Encomienda al Señor tus obras, y tus proyectos y pensamientos serán afirmados y prosperados.',
    author: 'Proverbios 16:3',
    tag: 'Fe & Sabiduría',
    icon: 'sun',
    type: 'faith'
  },
  {
    text: 'Todo lo puedo en Cristo que me fortalece para superar cualquier desafío en cada jornada de trabajo.',
    author: 'Filipenses 4:13',
    tag: 'Fe & Fortaleza',
    icon: 'sun',
    type: 'faith'
  },
  {
    text: 'El trabajo realizado con honradez, amor y perseverancia siempre da fruto abundante y bendición.',
    author: 'Sabiduría de Fe',
    tag: 'Bendición & Trabajo',
    icon: 'heart',
    type: 'faith'
  },
  {
    text: 'No nos cansemos de hacer el bien y servir con excelencia, porque a su debido tiempo cosecharemos.',
    author: 'Gálatas 6:9',
    tag: 'Perseverancia & Fe',
    icon: 'sparkles',
    type: 'faith'
  },
  {
    text: 'Que la paz, la sabiduría y la bendición de Dios guíen cada decisión y cada servicio de este turno.',
    author: 'Bendición Diaria',
    tag: 'Paz & Bendición',
    icon: 'sun',
    type: 'faith'
  }
];

class SikiApp {
  constructor() {
    this.currentView = 'dashboard';
    this.currentUser = null;
    this.theme = localStorage.getItem('siki_theme') || 'light';
  }

  init() {
    this.initTheme();
    this.bindNavigation();
    this.bindSettings();
    this.bindAuthEvents();

    if (window.inventory && window.inventory.init) window.inventory.init();
    if (window.pos && window.pos.init) window.pos.init();
    if (window.deliveries && window.deliveries.init) window.deliveries.init();
    if (window.expenses && window.expenses.init) window.expenses.init();
    if (window.cash && window.cash.init) window.cash.init();
    if (window.reports && window.reports.init) window.reports.init();
    if (window.credits && window.credits.init) window.credits.init();
    if (window.budget && window.budget.init) window.budget.init();

    this.renderRandomDashboardQuote();
    this.checkAuth();
  }

  // --- 🌙 THEME SYSTEM (MODO NOCHE GASTRO BAR) ---
  initTheme() {
    const savedTheme = localStorage.getItem('siki_theme') || 'light';
    this.applyTheme(savedTheme);
  }

  toggleTheme() {
    const nextTheme = this.theme === 'dark' ? 'light' : 'dark';
    this.applyTheme(nextTheme);
    this.showToast(`Modo ${nextTheme === 'dark' ? 'Noche 🌙' : 'Día ☀️'} activado`, 'info');
  }

  applyTheme(theme) {
    this.theme = theme;
    localStorage.setItem('siki_theme', theme);

    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }

    // Update Topbar button UI
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      const isDark = theme === 'dark';
      themeBtn.innerHTML = `
        <i data-lucide="${isDark ? 'sun' : 'moon'}" class="w-4 h-4 text-[#FFA841]"></i>
        <span class="hidden sm:inline">${isDark ? 'Modo Día' : 'Modo Noche'}</span>
      `;
      themeBtn.title = isDark ? 'Cambiar a Modo Día' : 'Cambiar a Modo Noche Gastro Bar';
      if (window.lucide) lucide.createIcons();
    }
  }

  // --- AUTHENTICATION & SESSIONS ---
  checkAuth() {
    // Check if user chose not to remember and closed session
    const rememberMe = localStorage.getItem('siki_remember_user');
    let user = window.db.getCurrentUser();

    if (rememberMe === 'false' && !sessionStorage.getItem('siki_active_session')) {
      user = null;
      window.db.setCurrentUser(null);
    }

    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');

    if (!user) {
      this.currentUser = null;
      if (loginScreen) loginScreen.classList.remove('hidden');
      if (appShell) appShell.classList.add('hidden');
    } else {
      this.currentUser = user;
      sessionStorage.setItem('siki_active_session', 'true');
      if (loginScreen) loginScreen.classList.add('hidden');
      if (appShell) appShell.classList.remove('hidden');
      
      this.applyRolePermissions();
      this.updateUserProfileUI();
      this.updateActiveCashBadge();

      // Open dashboard view
      this.navigateTo('dashboard');
    }
  }

  bindAuthEvents() {
    // Login form submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const usernameInput = document.getElementById('login-username');
        const passwordInput = document.getElementById('login-password');
        const rememberCheck = document.getElementById('login-remember-me');
        
        const username = usernameInput ? usernameInput.value.trim() : '';
        const password = passwordInput ? passwordInput.value : '';
        const rememberMe = rememberCheck ? rememberCheck.checked : true;

        this.login(username, password, rememberMe);
      });
    }

    // Toggle password visibility
    const togglePassBtn = document.getElementById('toggle-password-vis');
    if (togglePassBtn) {
      togglePassBtn.addEventListener('click', () => {
        const passInput = document.getElementById('login-password');
        if (passInput) {
          const isPass = passInput.type === 'password';
          passInput.type = isPass ? 'text' : 'password';
          togglePassBtn.innerHTML = isPass ? '<i data-lucide="eye-off" class="w-4 h-4 text-slate-400"></i>' : '<i data-lucide="eye" class="w-4 h-4 text-slate-400"></i>';
          lucide.createIcons();
        }
      });
    }
  }

  login(username, password, rememberMe = true) {
    const auth = window.db.authenticate(username, password);
    if (auth.success) {
      this.currentUser = auth.user;
      localStorage.setItem('siki_remember_user', rememberMe ? 'true' : 'false');
      sessionStorage.setItem('siki_active_session', 'true');
      this.showToast(`¡Bienvenido/a, ${auth.user.name}!`, 'success');
      this.checkAuth();
    } else {
      this.showToast(auth.error || 'Credenciales inválidas', 'error');
    }
  }

  logout() {
    if (confirm('¿Deseas cerrar sesión en Sikki?')) {
      window.db.setCurrentUser(null);
      sessionStorage.removeItem('siki_active_session');
      localStorage.removeItem('siki_remember_user');
      this.currentUser = null;
      this.showToast('Sesión finalizada', 'info');
      this.checkAuth();
    }
  }

  // --- MATRIZ DINÁMICA DE PERMISOS POR ROL ---
  openRolePermissionsModal() {
    const rolesConfig = window.db.getRolePermissions();

    const modules = [
      { id: 'dashboard', name: 'Panel Principal (Dashboard)', group: 'Operación en Vivo', desc: 'Acceso a la vista inicial y métricas generales' },
      { id: 'pos', name: 'Punto de Venta (POS)', group: 'Operación en Vivo', desc: 'Toma de pedidos en salón/barra, adición de platos y comanda' },
      { id: 'deliveries', name: 'Domicilios & Despacho', group: 'Operación en Vivo', desc: 'Pipeline de 3 pasos, cuenta regresiva y despachos' },
      { id: 'cash', name: 'Caja & Arqueo', group: 'Finanzas & Control', desc: 'Apertura de turno, cuadre y cierre de caja' },
      { id: 'sales', name: 'Historial de Ventas', group: 'Finanzas & Control', desc: 'Revisión y reimpresión de comprobantes emitidos' },
      { id: 'expenses', name: 'Gastos & Compras', group: 'Finanzas & Control', desc: 'Registro de egresos y compras de insumos' },
      { id: 'credits', name: 'Créditos & Cobranzas', group: 'Finanzas & Control', desc: 'Cuentas por cobrar de clientes frecuentes' },
      { id: 'budget', name: 'Presupuesto & Punto de Equilibrio', group: 'Finanzas & Control', desc: 'Control de costos fijos, metas y cálculo de break-even' },
      { id: 'reports', name: 'Reportes & Rentabilidad', group: 'Finanzas & Control', desc: 'Métricas de utilidad, margen y metas mensuales' },
      { id: 'inventory', name: 'Carta, Insumos & Recetas', group: 'Gestión & Carta', desc: 'Gestión de productos, categorías y ajuste de stock' },
      { id: 'users', name: 'Usuarios & Personal', group: 'Gestión & Carta', desc: 'Creación y modificación de colaboradores' },
      { id: 'settings', name: 'Configuración & Copias', group: 'Gestión & Carta', desc: 'Ajustes de local, impresión y copias de seguridad' }
    ];

    const modalHTML = `
      <div id="role-permissions-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden modal-content shadow-2xl border border-slate-200 flex flex-col">
          
          <!-- Modal Header -->
          <div class="p-5 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2.5">
              <span class="p-2 bg-[#FFA841]/20 text-[#FFA841] rounded-2xl border border-[#FFA841]/30">
                <i data-lucide="shield-check" class="w-6 h-6"></i>
              </span>
              <div>
                <h3 class="text-base font-black text-white">Matriz Dinámica de Permisos por Rol</h3>
                <span class="text-xs text-[#FFA841]">Activa o desactiva módulos para cada puesto de trabajo</span>
              </div>
            </div>
            <button onclick="document.getElementById('role-permissions-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Body -->
          <div class="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
            <p class="text-xs text-slate-500">
              Marca o desmarca las casillas correspondientes a las secciones que deseas autorizar para cada rol. Los cambios se aplicarán en tiempo real al guardar.
            </p>

            <!-- Roles Tabs / Matrix Table -->
            <div class="space-y-6">
              ${['VENDEDORA', 'BARTENDER', 'ADMIN'].map(roleKey => {
                const r = rolesConfig[roleKey];
                if (!r) return '';
                const allowed = r.allowedViews || [];

                return `
                  <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                    <div class="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <div class="flex items-center gap-2">
                        <span class="px-2.5 py-1 rounded-xl text-xs font-black uppercase ${r.badgeClass}">
                          ${r.name}
                        </span>
                        <span class="text-xs text-slate-400 font-mono">(${roleKey})</span>
                      </div>
                      ${roleKey === 'ADMIN' ? `<span class="text-[11px] font-bold text-[#742622]">★ Acceso Total por Defecto</span>` : ''}
                    </div>

                    <!-- Permissions Grid -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      ${modules.map(m => {
                        const isChecked = allowed.includes(m.id);
                        return `
                          <label class="flex items-start gap-2.5 p-2 bg-white rounded-xl border border-slate-200 hover:border-[#FFA841] cursor-pointer transition select-none">
                            <input type="checkbox" data-role="${roleKey}" data-view="${m.id}" ${isChecked ? 'checked' : ''} class="perm-checkbox w-4 h-4 text-[#742622] rounded border-slate-300 focus:ring-[#FFA841] mt-0.5">
                            <div class="min-w-0">
                              <span class="text-xs font-bold text-slate-800 block">${m.name}</span>
                              <span class="text-[10px] text-slate-400 block truncate">${m.desc}</span>
                            </div>
                          </label>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button type="button" onclick="window.app.resetRolePermissionsToDefault()" class="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition flex items-center gap-1.5">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Restaurar Valores Iniciales
            </button>

            <div class="flex items-center gap-2">
              <button type="button" onclick="document.getElementById('role-permissions-modal').remove()" class="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition">
                Cancelar
              </button>
              <button type="button" onclick="window.app.saveRolePermissionsFromModal()" class="px-5 py-2.5 text-xs font-black text-white bg-[#742622] hover:bg-[#521815] rounded-xl shadow-md transition flex items-center gap-2 border border-[#FFA841]/40">
                <i data-lucide="check" class="w-4 h-4 text-[#FFA841]"></i> Guardar Matriz de Permisos
              </button>
            </div>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  saveRolePermissionsFromModal() {
    const rolesConfig = window.db.getRolePermissions();

    ['ADMIN', 'VENDEDORA', 'BARTENDER'].forEach(roleKey => {
      if (rolesConfig[roleKey]) {
        const checkboxes = document.querySelectorAll(`.perm-checkbox[data-role="${roleKey}"]`);
        const allowedViews = [];
        checkboxes.forEach(cb => {
          if (cb.checked) allowedViews.push(cb.dataset.view);
        });
        rolesConfig[roleKey].allowedViews = allowedViews;
      }
    });

    window.db.saveRolePermissions(rolesConfig);
    this.applyRolePermissions();
    this.showToast('Matriz de permisos actualizada correctamente', 'success');

    const modal = document.getElementById('role-permissions-modal');
    if (modal) modal.remove();
  }

  // --- 📱 MENÚ QR & LINKS MÓVILES (CENTER MODAL) ---
  openQrCenterModal() {
    const currentUrl = window.location.href.split('#')[0].replace('index.html', '');
    const mobileMenuUrl = currentUrl.endsWith('/') ? currentUrl + 'pedir.html' : currentUrl + '/pedir.html';

    const tables = ['Mesa 1', 'Mesa 2', 'Mesa 3', 'Mesa 4', 'Mesa 5', 'Mesa 6'];
    const bar = ['Barra 1', 'Barra 2', 'Barra 3', 'Barra 4'];

    const modalHTML = `
      <div id="qr-center-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-hidden modal-content shadow-2xl border border-slate-200 flex flex-col">
          
          <!-- Header -->
          <div class="p-5 bg-gradient-to-r from-[#230905] via-[#4d1714] to-[#742622] text-white flex items-center justify-between shrink-0">
            <div class="flex items-center gap-3">
              <span class="p-2.5 bg-[#FFA841]/20 text-[#FFA841] rounded-2xl border border-[#FFA841]/30">
                <i data-lucide="qr-code" class="w-6 h-6"></i>
              </span>
              <div>
                <h3 class="text-base font-black text-white">Menú QR & Links para Celulares</h3>
                <p class="text-xs text-[#FFA841]">Genera enlaces y códigos QR listos para imprimir para tus mesas y redes</p>
              </div>
            </div>
            <button onclick="document.getElementById('qr-center-modal').remove()" class="p-1 text-slate-300 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <!-- Body -->
          <div class="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
            
            <!-- Direct Link Card -->
            <div class="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-[#742622] uppercase tracking-wider flex items-center gap-1.5">
                  <i data-lucide="link" class="w-4 h-4 text-[#FFA841]"></i> Link Oficial de Menú & Autopedidos
                </span>
                <span class="text-[10px] font-bold text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded-md">Para Celulares</span>
              </div>

              <div class="flex items-center gap-2">
                <input type="text" id="qr-direct-link-input" readonly value="${mobileMenuUrl}" class="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none select-all">
                
                <button onclick="window.app.copyMobileLink()" class="px-4 py-2 bg-[#742622] hover:bg-[#521815] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shrink-0 shadow-xs">
                  <i data-lucide="copy" class="w-3.5 h-3.5 text-[#FFA841]"></i> Copiar
                </button>
                
                <a href="${mobileMenuUrl}" target="_blank" class="p-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl transition shrink-0" title="Abrir en pestaña nueva">
                  <i data-lucide="external-link" class="w-4 h-4 text-[#FFA841]"></i>
                </a>
              </div>
              <p class="text-[11px] text-slate-500">Pega este enlace en tu biografía de Instagram o en el mensaje de bienvenida de tu WhatsApp Business.</p>
            </div>

            <!-- General QR Code Preview -->
            <div class="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-5">
              <div class="w-36 h-36 bg-white p-2.5 rounded-2xl border border-slate-300 shadow-md shrink-0 flex items-center justify-center">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(mobileMenuUrl)}&color=23-9-5" alt="QR Sikki" class="w-full h-full object-contain">
              </div>
              
              <div class="space-y-2 text-center sm:text-left">
                <span class="px-2.5 py-0.5 rounded-lg bg-[#FFA841]/20 text-[#742622] text-xs font-black">QR General</span>
                <h4 class="text-sm font-black text-slate-900">Código QR Oficial de Sikki Gastro Bar</h4>
                <p class="text-xs text-slate-500">Al escanearlo con la cámara del celular, el cliente ve toda la carta de platos al fuego, cócteles y puede enviar su pedido directo a WhatsApp.</p>
                
                <a href="https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(mobileMenuUrl)}&color=23-9-5" download="QR_Sikki_General.png" target="_blank" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition">
                  <i data-lucide="download" class="w-3.5 h-3.5 text-[#FFA841]"></i> Descargar Imagen QR
                </a>
              </div>
            </div>

            <!-- Table & Bar Specific QRs -->
            <div class="space-y-3">
              <div class="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <h4 class="text-xs font-black uppercase tracking-wider text-slate-900">Códigos QR por Cada Mesa & Barra</h4>
                  <p class="text-[11px] text-slate-400">Al escanearlos, el sistema ya sabe automáticamente qué mesa está pidiendo.</p>
                </div>
                
                <button onclick="window.app.printAllTableQrs()" class="px-3 py-1.5 bg-[#FFA841] hover:bg-[#ff9a24] text-[#230905] font-black text-xs rounded-xl shadow transition flex items-center gap-1.5">
                  <i data-lucide="printer" class="w-3.5 h-3.5 text-[#230905]"></i> Imprimir Lámina para Mesas
                </button>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                ${tables.map(t => {
                  const tableNum = t.replace('Mesa ', '');
                  const tableUrl = `${mobileMenuUrl}?mesa=${tableNum}`;
                  const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(tableUrl)}&color=23-9-5`;
                  return `
                    <div class="p-3 bg-white border border-slate-200 rounded-2xl text-center space-y-1.5 shadow-2xs hover:border-[#FFA841] transition">
                      <span class="text-xs font-black text-slate-900 block">🍽️ ${t}</span>
                      <img src="${qrImg}" alt="${t}" class="w-24 h-24 mx-auto object-contain">
                      <a href="${qrImg}" target="_blank" download="QR_${t.replace(' ', '_')}.png" class="text-[10px] text-[#742622] font-bold hover:underline block">
                        Descargar QR
                      </a>
                    </div>
                  `;
                }).join('')}

                ${bar.map(b => {
                  const barNum = b.replace('Barra ', '');
                  const barUrl = `${mobileMenuUrl}?barra=${barNum}`;
                  const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(barUrl)}&color=23-9-5`;
                  return `
                    <div class="p-3 bg-white border border-slate-200 rounded-2xl text-center space-y-1.5 shadow-2xs hover:border-[#FFA841] transition">
                      <span class="text-xs font-black text-slate-900 block">🍸 ${b}</span>
                      <img src="${qrImg}" alt="${b}" class="w-24 h-24 mx-auto object-contain">
                      <a href="${qrImg}" target="_blank" download="QR_${b.replace(' ', '_')}.png" class="text-[10px] text-[#742622] font-bold hover:underline block">
                        Descargar QR
                      </a>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

          </div>

          <!-- Footer -->
          <div class="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
            <button type="button" onclick="document.getElementById('qr-center-modal').remove()" class="px-5 py-2 text-xs font-bold text-slate-700 bg-slate-200 hover:bg-slate-300 rounded-xl transition">
              Cerrar
            </button>
          </div>

        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();
  }

  copyMobileLink() {
    const input = document.getElementById('qr-direct-link-input');
    if (input) {
      input.select();
      navigator.clipboard.writeText(input.value).then(() => {
        this.showToast('¡Enlace de pedidos copiado al portapapeles!', 'success');
      }).catch(() => {
        document.execCommand('copy');
        this.showToast('¡Enlace de pedidos copiado!', 'success');
      });
    }
  }

  printAllTableQrs() {
    const currentUrl = window.location.href.split('#')[0].replace('index.html', '');
    const mobileMenuUrl = currentUrl.endsWith('/') ? currentUrl + 'pedir.html' : currentUrl + '/pedir.html';

    const items = [
      { name: 'Mesa 1 (Salón)', param: 'mesa=1' },
      { name: 'Mesa 2 (Salón)', param: 'mesa=2' },
      { name: 'Mesa 3 (Salón)', param: 'mesa=3' },
      { name: 'Mesa 4 (Salón)', param: 'mesa=4' },
      { name: 'Mesa 5 (Salón)', param: 'mesa=5' },
      { name: 'Mesa 6 (Salón)', param: 'mesa=6' },
      { name: 'Barra 1 (Puesto)', param: 'barra=1' },
      { name: 'Barra 2 (Puesto)', param: 'barra=2' },
      { name: 'Barra 3 (Puesto)', param: 'barra=3' },
      { name: 'Barra 4 (Puesto)', param: 'barra=4' }
    ];

    const printWin = window.open('', '_blank');
    if (!printWin) {
      alert('Por favor permite las ventanas emergentes para imprimir los códigos QR.');
      return;
    }

    const printHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Sikki Gastro Bar - Códigos QR para Mesas</title>
        <style>
          @page { size: letter; margin: 10mm; }
          body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #fff; color: #160503; margin: 0; padding: 10px; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
          .card { border: 2px dashed #742622; border-radius: 15px; padding: 15px; text-align: center; background: #faf9f6; page-break-inside: avoid; }
          .logo { width: 50px; height: 50px; object-fit: contain; }
          .title { font-size: 16px; font-weight: 900; color: #230905; margin: 5px 0 2px 0; }
          .slogan { font-size: 9px; color: #742622; font-style: italic; margin-bottom: 10px; }
          .qr { width: 140px; height: 140px; margin: 0 auto; display: block; border-radius: 10px; border: 1px solid #ddd; }
          .table-tag { display: inline-block; background: #FFA841; color: #230905; font-weight: 900; font-size: 13px; padding: 4px 12px; border-radius: 20px; margin-top: 10px; }
          .scan-text { font-size: 10px; font-weight: bold; color: #555; margin-top: 6px; }
        </style>
      </head>
      <body>
        <div style="text-align: center; margin-bottom: 15px;">
          <h2 style="margin:0; color: #742622;">Sikki Gastro Bar — Lámina de Códigos QR para Mesas</h2>
          <p style="font-size: 11px; color: #666; margin: 4px 0 0 0;">Imprime, recorta y colócalos en los parantes de acrílico o stickers de cada mesa.</p>
        </div>

        <div class="grid">
          ${items.map(item => {
            const fullUrl = `${mobileMenuUrl}?${item.param}`;
            const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(fullUrl)}&color=23-9-5`;
            return `
              <div class="card">
                <img src="assets/logo.png" alt="Sikki" class="logo">
                <div class="title">Sikki | Gastro Bar</div>
                <div class="slogan">"Nacidos del fuego, hechos para el antojo."</div>
                <img src="${qrImg}" class="qr">
                <div><span class="table-tag">${item.name}</span></div>
                <div class="scan-text">📲 Escanea con tu cámara para ver el menú y pedir</div>
              </div>
            `;
          }).join('')}
        </div>

        <script>
          setTimeout(() => { window.print(); }, 800);
        <\/script>
      </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(printHTML);
    printWin.document.close();
  }

  // Apply Role Permissions to Navigation & Buttons
  applyRolePermissions() {
    if (!this.currentUser) return;

    const userRole = this.currentUser.role;
    const rolesConfig = window.db.getRolePermissions();
    const roleConfig = rolesConfig[userRole] || rolesConfig.ADMIN;
    const allowedViews = roleConfig.allowedViews || ['dashboard', 'pos', 'deliveries'];

    // Filter Navigation buttons
    document.querySelectorAll('.nav-item').forEach(btn => {
      const view = btn.dataset.view;
      if (view) {
        if (allowedViews.includes(view)) {
          btn.style.display = 'flex';
        } else {
          btn.style.display = 'none';
        }
      }
    });

    // POS, Dashboard & Inventory Permissions based on Role
    const adminElements = document.querySelectorAll('.admin-only');
    adminElements.forEach(el => {
      if (userRole === 'ADMIN') {
        el.classList.remove('hidden');
        if (el.classList.contains('nav-item')) el.style.display = 'flex';
      } else {
        el.classList.add('hidden');
        if (el.classList.contains('nav-item')) el.style.display = 'none';
      }
    });
  }

  updateUserProfileUI() {
    if (!this.currentUser) return;

    const rolesConfig = window.db.getRolePermissions();
    const roleDef = rolesConfig[this.currentUser.role] || { name: this.currentUser.role, badgeClass: 'bg-purple-100 text-purple-800' };

    // Update sidebar profile
    const userNameElements = document.querySelectorAll('.current-user-name');
    const userRoleElements = document.querySelectorAll('.current-user-role');
    const userAvatarElements = document.querySelectorAll('.current-user-avatar');

    userNameElements.forEach(el => el.innerText = this.currentUser.name);
    userRoleElements.forEach(el => {
      el.innerText = roleDef.name;
      el.className = `current-user-role px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${roleDef.badgeClass}`;
    });
    userAvatarElements.forEach(el => el.innerText = this.currentUser.name.charAt(0).toUpperCase());
  }

  bindNavigation() {
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = e.currentTarget.dataset.view;
        this.navigateTo(view);

        // Close mobile drawer if open
        const mobileSidebar = document.getElementById('sidebar');
        if (mobileSidebar && window.innerWidth < 1024) {
          mobileSidebar.classList.add('-translate-x-full');
        }
      });
    });

    const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
          sidebar.classList.toggle('-translate-x-full');
        }
      });
    }
  }

  navigateTo(viewName) {
    if (!this.currentUser) {
      this.checkAuth();
      return;
    }

    const rolesConfig = window.db.getRolePermissions();
    const roleConfig = rolesConfig[this.currentUser.role] || rolesConfig.ADMIN;
    const allowedViews = roleConfig.allowedViews || ['dashboard', 'pos', 'deliveries'];

    if (!allowedViews.includes(viewName)) {
      this.showToast(`Tu rol de ${roleConfig.name} no tiene permisos para acceder a esta sección.`, 'warning');
      viewName = allowedViews[0] || 'pos';
    }

    this.currentView = viewName;

    // Update nav buttons
    document.querySelectorAll('.nav-item').forEach(b => {
      if (b.dataset.view === viewName) {
        b.classList.add('active');
        b.classList.remove('text-slate-400', 'hover:bg-slate-800/80');
      } else {
        b.classList.remove('active');
        b.classList.add('text-slate-400', 'hover:bg-slate-800/80');
      }
    });

    // Switch views
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.add('hidden');
    });

    const targetView = document.getElementById(`view-${viewName}`);
    if (targetView) {
      targetView.classList.remove('hidden');
    }

    // Trigger view-specific renderers
    if (viewName === 'dashboard') {
      if (window.reports) window.reports.render();
      this.renderDashboardOverview();
    } else if (viewName === 'pos') {
      if (window.pos) window.pos.render();
    } else if (viewName === 'deliveries') {
      if (window.deliveries) window.deliveries.render();
    } else if (viewName === 'inventory') {
      if (window.inventory) window.inventory.render();
    } else if (viewName === 'sales') {
      const salesContainer = document.getElementById('sales-history-table-container');
      if (salesContainer && window.pos) window.pos.renderSalesHistory(salesContainer);
    } else if (viewName === 'expenses') {
      if (window.expenses) window.expenses.render();
    } else if (viewName === 'cash') {
      if (window.cash) window.cash.render();
    } else if (viewName === 'reports') {
      if (window.reports) window.reports.render();
    } else if (viewName === 'credits') {
      if (window.credits) window.credits.render();
    } else if (viewName === 'budget') {
      if (window.budget) window.budget.render();
    } else if (viewName === 'users') {
      this.renderUsersView();
    } else if (viewName === 'settings') {
      this.renderSettingsView();
    }

    lucide.createIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateActiveCashBadge() {
    const badge = document.getElementById('topbar-cash-badge');
    if (!badge) return;

    const activeSession = window.db.getActiveCashSession();
    if (activeSession) {
      badge.innerHTML = `
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span class="text-xs font-bold text-emerald-700">Caja Abierta (${activeSession.cashier || 'Turno'})</span>
      `;
      badge.className = 'flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full cursor-pointer hover:bg-emerald-100 transition';
      badge.onclick = () => this.navigateTo('cash');
    } else {
      badge.innerHTML = `
        <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
        <span class="text-xs font-bold text-rose-700">Caja Cerrada</span>
      `;
      badge.className = 'flex items-center gap-2 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-full cursor-pointer hover:bg-rose-100 transition';
      badge.onclick = () => this.navigateTo('cash');
    }
  }

  navigateToStockAlerts() {
    this.navigateTo('inventory');
    if (window.inventory) {
      window.inventory.setTab('ingredients');
      window.inventory.setStockFilter('low');
    }
  }

  renderDashboardOverview() {
    try {
      const todayStr = window.db.getLocalDateStr();

      const allSales = window.db.getSales();
      const validSalesToday = allSales.filter(s => {
        if (s.status === 'Eliminada' || !s.date) return false;
        const sDateStr = window.db.getLocalDateStr(s.date);
        return sDateStr === todayStr || s.date.startsWith(todayStr);
      });

      let todayCash = 0;
      let todayDigital = 0;
      let todayCard = 0;

      validSalesToday.forEach(s => {
        if (s.mixedDetails) {
          const cashPart = Number(s.mixedDetails.cash) || 0;
          const digitalPart = Number(s.mixedDetails.digital) || 0;
          const digitalType = (s.mixedDetails.digitalType || '').toLowerCase();

          todayCash += cashPart;
          if (digitalType.includes('tarjeta') || digitalType.includes('datáfono') || digitalType.includes('datafono')) {
            todayCard += digitalPart;
          } else {
            todayDigital += digitalPart;
          }
        } else {
          const method = (s.paymentMethod || 'Efectivo').toLowerCase();
          const total = Number(s.total) || 0;

          if (method.includes('tarjeta') || method.includes('datáfono') || method.includes('datafono')) {
            todayCard += total;
          } else if (
            method.includes('transferencia') ||
            method.includes('nequi') ||
            method.includes('daviplata') ||
            method.includes('bancolombia') ||
            method.includes('yape') ||
            method.includes('digital') ||
            method.includes('qr')
          ) {
            todayDigital += total;
          } else {
            todayCash += total;
          }
        }
      });

      const todaySales = todayCash + todayDigital + todayCard;

      const todayExpenses = window.db.getExpenses()
        .filter(e => e.date && (e.date.startsWith(todayStr) || window.db.getLocalDateStr(e.date) === todayStr))
        .reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

      const todayProfit = todaySales - todayExpenses;
      const isPositive = todayProfit >= 0;

      const todaySalesEl = document.getElementById('dash-today-sales');
      const todaySalesBreakdownEl = document.getElementById('dash-today-sales-breakdown');
      const todayExpensesEl = document.getElementById('dash-today-expenses');
      const todayProfitEl = document.getElementById('dash-today-profit');
      const todayProfitBadge = document.getElementById('dash-today-profit-badge');
      const todayProfitIconContainer = document.getElementById('dash-today-profit-icon-container');

      if (todaySalesEl) todaySalesEl.innerText = window.db.formatMoney(todaySales);
      if (todaySalesBreakdownEl) {
        const parts = [];
        if (todayCash > 0) parts.push(`💵 Efectivo: ${window.db.formatMoney(todayCash)}`);
        if (todayDigital > 0) parts.push(`📱 Transf: ${window.db.formatMoney(todayDigital)}`);
        if (todayCard > 0) parts.push(`💳 Tarjeta: ${window.db.formatMoney(todayCard)}`);
        todaySalesBreakdownEl.innerText = parts.length > 0 ? parts.join(' • ') : '0 ventas registradas hoy';
      }
      if (todayExpensesEl) todayExpensesEl.innerText = window.db.formatMoney(todayExpenses);
      
      if (todayProfitEl) {
        todayProfitEl.innerText = (isPositive ? '+ ' : '- ') + window.db.formatMoney(Math.abs(todayProfit));
        todayProfitEl.className = `text-2xl font-black mt-1 ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`;
      }

      if (todayProfitBadge) {
        todayProfitBadge.innerHTML = `
          <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
          <span>${isPositive ? 'Ganancia neta del día' : 'Déficit / Saldo negativo'}</span>
        `;
        todayProfitBadge.className = `text-[11px] font-bold flex items-center gap-1 ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`;
      }

      if (todayProfitIconContainer) {
        todayProfitIconContainer.className = `w-12 h-12 rounded-xl flex items-center justify-center transition shadow-xs ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`;
        todayProfitIconContainer.innerHTML = `<i data-lucide="${isPositive ? 'trending-up' : 'trending-down'}" class="w-6 h-6"></i>`;
      }

      const ingredients = window.db.getIngredients();
      const products = window.db.getProducts();
      const lowStockCount = ingredients.filter(i => i.stock <= i.minStock).length +
        products.filter(p => p.trackStockDirectly && p.stock <= p.minStock).length;

      const dashStockBadge = document.getElementById('dash-low-stock-count');
      if (dashStockBadge) dashStockBadge.innerText = lowStockCount;

      // Render new dashboard widgets
      this.renderDashboardTablesMap();
      this.renderDashboardKitchenBarRatio();
      this.renderRandomDashboardQuote();

      try {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          window.lucide.createIcons();
        }
      } catch (e) {}
    } catch (err) {
      console.error('Error in renderDashboardOverview:', err);
    }
  }

  // --- 💬 FRASES ALEATORIAS MOTIVACIONALES, FINANCIERAS Y DE FE ---
  renderRandomDashboardQuote(animate = false) {
    const textEl = document.getElementById('dash-quote-text');
    const tagEl = document.getElementById('dash-quote-tag');
    const authorEl = document.getElementById('dash-quote-author');
    const iconEl = document.getElementById('dash-quote-icon');
    const iconContainer = document.getElementById('dash-quote-icon-container');
    const container = document.getElementById('dash-quote-container');

    if (!textEl || !tagEl) return;

    // Pick a random quote from the library
    const quote = SIKKI_DASHBOARD_QUOTES[Math.floor(Math.random() * SIKKI_DASHBOARD_QUOTES.length)];
    if (!quote) return;

    const tagColors = {
      team: { tagBg: 'bg-[#FFA841] text-[#230905]', iconBg: 'bg-[#FFA841]/20 text-[#FFA841] border-[#FFA841]/30' },
      finance: { tagBg: 'bg-emerald-400 text-emerald-950', iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' },
      faith: { tagBg: 'bg-purple-300 text-purple-950', iconBg: 'bg-purple-500/20 text-purple-300 border-purple-400/30' }
    };
    const style = tagColors[quote.type] || tagColors.team;

    if (animate && container) {
      container.classList.add('opacity-50', 'scale-[0.99]');
      setTimeout(() => {
        textEl.innerText = `"${quote.text}"`;
        tagEl.innerText = quote.tag;
        tagEl.className = `px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${style.tagBg}`;
        if (authorEl) authorEl.innerText = quote.author ? `— ${quote.author}` : '';
        if (iconEl) iconEl.setAttribute('data-lucide', quote.icon || 'sparkles');
        if (iconContainer) iconContainer.className = `p-2 rounded-xl shrink-0 mt-0.5 border flex items-center justify-center ${style.iconBg}`;
        if (window.lucide) lucide.createIcons();
        container.classList.remove('opacity-50', 'scale-[0.99]');
      }, 150);
    } else {
      textEl.innerText = `"${quote.text}"`;
      tagEl.innerText = quote.tag;
      tagEl.className = `px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${style.tagBg}`;
      if (authorEl) authorEl.innerText = quote.author ? `— ${quote.author}` : '';
      if (iconEl) iconEl.setAttribute('data-lucide', quote.icon || 'sparkles');
      if (iconContainer) iconContainer.className = `p-2 rounded-xl shrink-0 mt-0.5 border flex items-center justify-center ${style.iconBg}`;
      if (window.lucide) lucide.createIcons();
    }
  }

  // 1. Live Floor Map: 6 Mesas & 4 Puestos de Barra
  renderDashboardTablesMap() {
    const container = document.getElementById('dash-live-tables-container');
    const pillsContainer = document.getElementById('dash-tables-summary-pills');
    if (!container) return;

    const tables = window.db.getTables();
    const openTabs = window.db.getOpenTabs();
    let occupiedCount = 0;
    let cobradaCount = 0;
    let freeCount = 0;

    let html = '';
    tables.forEach(t => {
      const isBarra = t.type === 'Barra';
      const tab = openTabs[t.name];
      const hasActiveTab = tab && tab.cart && tab.cart.length > 0;
      const isCobrada = tab && tab.status === 'Cobrada';
      const isOccupied = hasActiveTab || t.status === 'Ocupada' || isCobrada;
      const tabTotal = hasActiveTab ? (tab.paymentInfo ? tab.paymentInfo.total : tab.cart.reduce((acc, i) => acc + (i.subtotal || 0), 0)) : 0;
      const itemCount = hasActiveTab ? tab.cart.reduce((acc, i) => acc + (i.quantity || 0), 0) : 0;

      if (isCobrada) cobradaCount++;
      else if (isOccupied) occupiedCount++;
      else freeCount++;

      let cardClasses = 'bg-slate-50/70 border-slate-200 hover:border-[#FFA841] hover:bg-amber-50/40';
      let badgeClasses = 'bg-emerald-100 text-emerald-800';
      let statusLabel = 'Libre';

      if (isCobrada) {
        cardClasses = 'bg-amber-50 border-amber-300 hover:border-amber-500 shadow-xs';
        badgeClasses = 'bg-amber-500 text-white font-black shadow-xs';
        statusLabel = '💰 Cobrada';
      } else if (isOccupied) {
        cardClasses = 'bg-[#742622]/5 border-[#742622]/40 hover:border-[#742622]';
        badgeClasses = 'bg-[#742622] text-white shadow-xs';
        statusLabel = 'Ocupada';
      }

      html += `
        <div onclick="window.app.openTableInPOS('${t.name}', '${t.type}')" class="p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group hover:shadow-md ${cardClasses}">
          <div class="flex items-center justify-between gap-1 mb-2">
            <span class="text-base">${isCobrada ? '💰' : isBarra ? '🍸' : '🍽️'}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase ${badgeClasses}">
              ${statusLabel}
            </span>
          </div>

          <div>
            <h5 class="font-extrabold text-xs text-[#230905] leading-tight group-hover:text-[#742622] transition">${t.name}</h5>
            <span class="text-[10px] text-slate-500 font-medium block mt-0.5">
              ${isOccupied && tabTotal > 0 ? `<strong class="text-[#742622] font-black">${window.db.formatMoney(tabTotal)}</strong> (${itemCount} ítems)` : isBarra ? '1 puesto' : `${t.capacity} sillas`}
            </span>
          </div>

          <div class="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
            <span class="text-slate-400 group-hover:text-[#742622] font-bold">${isCobrada ? 'Cerrar Mesa (Admin) →' : isOccupied ? 'Ver / Editar Comanda →' : 'Atender →'}</span>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    if (pillsContainer) {
      pillsContainer.innerHTML = `
        <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span> ${freeCount} Disponibles
        </span>
        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${occupiedCount > 0 ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-600'} flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full ${occupiedCount > 0 ? 'bg-rose-500 animate-pulse' : 'bg-slate-400'}"></span> ${occupiedCount} En Consumo
        </span>
        ${cobradaCount > 0 ? `
          <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5 animate-pulse">
            <span class="w-2 h-2 rounded-full bg-amber-500"></span> ${cobradaCount} Cobradas (Pendiente Cierre)
          </span>
        ` : ''}
        <button onclick="window.app.navigateTo('pos')" class="px-3 py-1 bg-[#FFA841] hover:bg-[#ff9a24] text-[#230905] font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1">
          <i data-lucide="plus" class="w-3.5 h-3.5 text-[#230905]"></i> Nueva Orden
        </button>
      `;
    }
  }

  openTableInPOS(tableName, type) {
    this.navigateTo('pos');
    if (window.pos) {
      window.pos.selectTable(tableName, type === 'Barra' ? 'Barra' : 'Salón');
    }
  }

  // 2. Ratio Cocina vs. Barra (Turno Hoy)
  renderDashboardKitchenBarRatio() {
    const container = document.getElementById('dash-kitchen-bar-content');
    if (!container) return;

    const sales = window.db.getSales();
    const products = window.db.getProducts();
    const todayStr = new Date().toISOString().split('T')[0];

    const todaySales = sales.filter(s => s.date && s.date.startsWith(todayStr));

    let cocinaTotal = 0;
    let barraTotal = 0;
    let cocinaCount = 0;
    let barraCount = 0;

    todaySales.forEach(s => {
      if (s.items) {
        s.items.forEach(item => {
          const prod = products.find(p => p.id === item.productId);
          const isBar = prod && (prod.categoryId === 'cat_3' || prod.categoryId === 'cat_4');
          if (isBar) {
            barraTotal += item.subtotal || 0;
            barraCount += item.quantity || 0;
          } else {
            cocinaTotal += item.subtotal || 0;
            cocinaCount += item.quantity || 0;
          }
        });
      }
    });

    const grandTotal = cocinaTotal + barraTotal;
    const cocinaPct = grandTotal > 0 ? Math.round((cocinaTotal / grandTotal) * 100) : 50;
    const barraPct = grandTotal > 0 ? (100 - cocinaPct) : 50;

    container.innerHTML = `
      <!-- Ratio Progress Bar -->
      <div class="space-y-1.5">
        <div class="flex justify-between text-xs font-bold">
          <span class="text-[#742622] flex items-center gap-1.5">
            <span>🥩 Cocina al Fuego:</span>
            <strong>${cocinaPct}%</strong>
          </span>
          <span class="text-amber-800 flex items-center gap-1.5">
            <span>🍸 Barra de Cócteles:</span>
            <strong>${barraPct}%</strong>
          </span>
        </div>
        <div class="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex p-0.5 border border-slate-200">
          <div class="h-full bg-gradient-to-r from-[#742622] to-[#521815] rounded-l-full transition-all duration-500" style="width: ${cocinaPct}%"></div>
          <div class="h-full bg-gradient-to-r from-[#FFA841] to-[#ff9a24] rounded-r-full transition-all duration-500" style="width: ${barraPct}%"></div>
        </div>
      </div>

      <!-- Breakdown Metric Cards -->
      <div class="grid grid-cols-2 gap-3 pt-2">
        <div class="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between">
          <div class="flex items-center gap-2 mb-1">
            <div class="w-6 h-6 rounded-lg bg-[#742622] text-white flex items-center justify-center text-xs font-bold">🥩</div>
            <span class="text-xs font-bold text-slate-700">Cocina & Platos</span>
          </div>
          <div>
            <h5 class="text-lg font-black text-[#742622]">${window.db.formatMoney(cocinaTotal)}</h5>
            <span class="text-[10px] text-slate-400 font-semibold">${cocinaCount} platos despachados</span>
          </div>
        </div>

        <div class="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-200/80 flex flex-col justify-between">
          <div class="flex items-center gap-2 mb-1">
            <div class="w-6 h-6 rounded-lg bg-[#FFA841] text-[#230905] flex items-center justify-center text-xs font-bold">🍸</div>
            <span class="text-xs font-bold text-amber-950">Barra & Tragos</span>
          </div>
          <div>
            <h5 class="text-lg font-black text-amber-900">${window.db.formatMoney(barraTotal)}</h5>
            <span class="text-[10px] text-amber-700 font-semibold">${barraCount} bebidas servidas</span>
          </div>
        </div>
      </div>

      <div class="p-2.5 bg-slate-100/70 rounded-xl text-[11px] text-slate-600 font-medium flex items-center gap-2">
        <i data-lucide="info" class="w-4 h-4 text-[#FFA841] shrink-0"></i>
        <span>${grandTotal > 0 ? (barraTotal > cocinaTotal ? '🔥 La Barra lidera las ventas hoy con gran salida de cócteles.' : '🔥 La Cocina lidera las ventas de la noche con platos al fuego.') : 'Sin ventas registradas en el turno de hoy todavía.'}</span>
      </div>
    `;
  }

  // --- USER MANAGEMENT (CRUD FOR ROLES) ---
  renderUsersView() {
    const container = document.getElementById('users-table-container');
    if (!container) return;

    const users = window.db.getUsers();
    let html = `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-600">
            <thead class="bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th class="py-3 px-4">Usuario / Nombre</th>
                <th class="py-3 px-4">Usuario (Login)</th>
                <th class="py-3 px-4">Rol & Permisos</th>
                <th class="py-3 px-4">Contraseña</th>
                <th class="py-3 px-4">Teléfono</th>
                <th class="py-3 px-4">Estado</th>
                <th class="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
    `;

    users.forEach(u => {
      const roleDef = window.SIKI_ROLES[u.role] || { name: u.role, badgeClass: 'bg-slate-100 text-slate-800' };
      const isCurrent = this.currentUser && this.currentUser.id === u.id;

      html += `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                ${u.name.charAt(0)}
              </div>
              <div>
                <p class="font-bold text-slate-900">${u.name} ${isCurrent ? '<span class="text-[10px] text-amber-600 font-bold">(Tú)</span>' : ''}</p>
                <p class="text-xs text-slate-400 font-mono">ID: ${u.id}</p>
              </div>
            </div>
          </td>
          <td class="py-3.5 px-4 font-mono font-bold text-slate-800">${u.username}</td>
          <td class="py-3.5 px-4">
            <span class="px-2.5 py-1 rounded-full text-xs font-bold border ${roleDef.badgeClass}">
              ${roleDef.name}
            </span>
          </td>
          <td class="py-3.5 px-4 font-mono text-xs font-semibold text-slate-700">
            <span class="bg-slate-100 px-2 py-1 rounded">${u.password}</span>
          </td>
          <td class="py-3.5 px-4 text-xs text-slate-500">${u.phone || '-'}</td>
          <td class="py-3.5 px-4">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${u.active !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
              ${u.active !== false ? 'Activo' : 'Inactivo'}
            </span>
          </td>
          <td class="py-3.5 px-4 text-right">
            <div class="flex items-center justify-end gap-1">
              <button onclick="window.app.openUserModal('${u.id}')" class="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition" title="Editar Usuario">
                <i data-lucide="edit-3" class="w-4 h-4"></i>
              </button>
              ${!isCurrent ? `
                <button onclick="window.app.confirmDeleteUser('${u.id}', '${u.name}')" class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Eliminar Usuario">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              ` : ''}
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

  openUserModal(userId = null) {
    const isEdit = !!userId;
    const user = isEdit ? window.db.getUsers().find(u => u.id === userId) : {
      name: '',
      username: '',
      password: '',
      role: 'VENDEDORA',
      phone: '',
      active: true
    };

    const modalHTML = `
      <div id="user-modal" class="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        <div class="bg-white rounded-3xl max-w-md w-full modal-content shadow-2xl border border-slate-200 overflow-hidden">
          <div class="p-5 bg-gradient-to-r from-purple-900 to-slate-900 text-white flex items-center justify-between">
            <h3 class="text-base font-bold text-white">${isEdit ? 'Editar Usuario & Rol' : 'Crear Nuevo Usuario'}</h3>
            <button onclick="document.getElementById('user-modal').remove()" class="p-1 text-slate-400 hover:text-white rounded-lg">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form id="user-form" class="p-6 space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre Completo del Colaborador *</label>
              <input type="text" id="user-fullname" required value="${user.name}" placeholder="Ej: María Gómez" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-semibold">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Usuario (Login) *</label>
                <input type="text" id="user-username" required value="${user.username}" placeholder="Ej: maria" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-mono font-bold">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Contraseña / PIN *</label>
                <input type="text" id="user-password" required value="${user.password}" placeholder="Ej: 1234 o clave" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-mono font-bold">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Rol / Cargo en el Restaurante *</label>
              <select id="user-role" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-bold text-slate-800">
                <option value="ADMIN" ${user.role === 'ADMIN' ? 'selected' : ''}>👑 Administrador (Acceso Total a todo el sistema)</option>
                <option value="VENDEDORA" ${user.role === 'VENDEDORA' ? 'selected' : ''}>🛍️ Vendedora / Moza (Punto de Venta, Ventas, Stock)</option>
                <option value="BARTENDER" ${user.role === 'BARTENDER' ? 'selected' : ''}>🍸 Bartender / Barra (Barra, Bebidas, Ventas de bar)</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Teléfono / WhatsApp (Opcional)</label>
              <input type="text" id="user-phone" value="${user.phone || ''}" placeholder="+51 900..." class="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs">
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button type="button" onclick="document.getElementById('user-modal').remove()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition">
                Cancelar
              </button>
              <button type="submit" class="px-5 py-2.5 text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition shadow-md">
                ${isEdit ? 'Guardar Cambios' : 'Crear Usuario'}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
    lucide.createIcons();

    document.getElementById('user-form').addEventListener('submit', (e) => {
      e.preventDefault();

      const userData = {
        name: document.getElementById('user-fullname').value.trim(),
        username: document.getElementById('user-username').value.trim(),
        password: document.getElementById('user-password').value.trim(),
        role: document.getElementById('user-role').value,
        phone: document.getElementById('user-phone').value.trim(),
        active: true
      };

      try {
        if (isEdit) {
          userData.id = userId;
          window.db.updateUser(userData);
          this.showToast('Usuario actualizado con éxito', 'success');
        } else {
          window.db.addUser(userData);
          this.showToast('Nuevo usuario creado exitosamente', 'success');
        }
        document.getElementById('user-modal').remove();
        this.renderUsersView();
        this.updateUserProfileUI();
      } catch (err) {
        this.showToast(err.message || 'Error al guardar usuario', 'error');
      }
    });
  }

  confirmDeleteUser(userId, name) {
    if (confirm(`¿Estás seguro de eliminar al usuario "${name}"?`)) {
      try {
        window.db.deleteUser(userId);
        this.showToast(`Usuario "${name}" eliminado`, 'info');
        this.renderUsersView();
      } catch (err) {
        this.showToast(err.message || 'Error al eliminar', 'error');
      }
    }
  }

  // --- SETTINGS VIEW ---
  renderSettingsView() {
    const settings = window.db.getSettings();

    const nameInput = document.getElementById('setting-restaurant-name');
    const sloganInput = document.getElementById('setting-slogan');
    const addressInput = document.getElementById('setting-address');
    const phoneInput = document.getElementById('setting-phone');
    const taxIdInput = document.getElementById('setting-tax-id');
    const currencyInput = document.getElementById('setting-currency');
    const footerInput = document.getElementById('setting-ticket-footer');
    const autoPrintInput = document.getElementById('setting-autoprint');

    if (nameInput) nameInput.value = settings.restaurantName || '';
    if (sloganInput) sloganInput.value = settings.slogan || '';
    if (addressInput) addressInput.value = settings.address || '';
    if (phoneInput) phoneInput.value = settings.phone || '';
    if (taxIdInput) taxIdInput.value = settings.taxId || '';
    if (currencyInput) currencyInput.value = settings.currency || '$ COP';
    if (footerInput) footerInput.value = settings.ticketFooter || '';
    if (autoPrintInput) autoPrintInput.checked = !!settings.autoPrintTicket;

    // 💳 Cuentas de Transferencia & Medios de Pago Digitales
    const nequiPhoneInput = document.getElementById('setting-nequi-phone');
    const nequiNameInput = document.getElementById('setting-nequi-name');
    const daviplataPhoneInput = document.getElementById('setting-daviplata-phone');
    const daviplataNameInput = document.getElementById('setting-daviplata-name');
    const bancolombiaAccountInput = document.getElementById('setting-bancolombia-account');
    const bancolombiaNameInput = document.getElementById('setting-bancolombia-name');
    const printPaymentInfoInput = document.getElementById('setting-print-payment-info');
    const qrPreview = document.getElementById('payment-qr-preview');

    if (nequiPhoneInput) nequiPhoneInput.value = settings.nequiPhone || '300 123 4567';
    if (nequiNameInput) nequiNameInput.value = settings.nequiName || 'Sikki Gastro Bar';
    if (daviplataPhoneInput) daviplataPhoneInput.value = settings.daviplataPhone || '300 123 4567';
    if (daviplataNameInput) daviplataNameInput.value = settings.daviplataName || 'Sikki Gastro Bar';
    if (bancolombiaAccountInput) bancolombiaAccountInput.value = settings.bancolombiaAccount || '';
    if (bancolombiaNameInput) bancolombiaNameInput.value = settings.bancolombiaName || '';
    if (printPaymentInfoInput) printPaymentInfoInput.checked = settings.printPaymentInfoReceipt !== false;
    if (qrPreview) qrPreview.src = settings.paymentQrImage || 'assets/logo.png';

    const deliveryFeeInput = document.getElementById('setting-delivery-fee');
    const deliveryEstimatedTimeInput = document.getElementById('setting-delivery-estimated-time');
    if (deliveryFeeInput) deliveryFeeInput.value = settings.deliveryFee !== undefined ? settings.deliveryFee : 5000;
    if (deliveryEstimatedTimeInput) deliveryEstimatedTimeInput.value = settings.deliveryEstimatedTime || '35 a 45 min';

    const deliveryAutoDeliverInput = document.getElementById('setting-delivery-autodeliver');
    const deliveryAutoDeliverMinsInput = document.getElementById('setting-delivery-autodeliver-mins');
    if (deliveryAutoDeliverInput) deliveryAutoDeliverInput.checked = settings.deliveryAutoDeliverEnabled !== false;
    if (deliveryAutoDeliverMinsInput) deliveryAutoDeliverMinsInput.value = settings.deliveryAutoDeliverMinutes || 20;

    // 🧾 Thermal Print Checkboxes - Receipts
    const receiptChecks = {
      'setting-print-receipt-logo': settings.printReceiptLogo !== false,
      'setting-print-receipt-name': settings.printReceiptName !== false,
      'setting-print-receipt-slogan': settings.printReceiptSlogan !== false,
      'setting-print-receipt-address': settings.printReceiptAddress !== false,
      'setting-print-receipt-phone': settings.printReceiptPhone !== false,
      'setting-print-receipt-taxid': !!settings.printReceiptTaxId,
      'setting-print-receipt-customer': settings.printReceiptCustomer !== false,
      'setting-print-receipt-waiter': settings.printReceiptWaiter !== false,
      'setting-print-receipt-tip': settings.printReceiptTip !== false,
      'setting-print-receipt-split': settings.printReceiptSplit !== false,
      'setting-print-receipt-footer': settings.printReceiptFooter !== false,
      
      // 🥩🍸 Thermal Print Checkboxes - Comandas
      'setting-print-comanda-logo': !!settings.printComandaLogo,
      'setting-print-comanda-slogan': !!settings.printComandaSlogan,
      'setting-print-comanda-addressphone': !!settings.printComandaAddressPhone,
      'setting-print-comanda-customer': settings.printComandaCustomer !== false,
      'setting-print-comanda-waiter': settings.printComandaWaiter !== false,
      'setting-print-comanda-time': settings.printComandaTime !== false,
      'setting-print-comanda-notes': settings.printComandaNotes !== false,
      'setting-print-comanda-itemcount': settings.printComandaItemCount !== false
    };

    for (const [id, checked] of Object.entries(receiptChecks)) {
      const el = document.getElementById(id);
      if (el) el.checked = checked;
    }
  }

  handlePaymentQrUpload(input) {
    const file = input.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.showToast('Por favor selecciona un archivo de imagen válido (PNG, JPG, JPEG).', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target.result;
      const settings = window.db.getSettings();
      settings.paymentQrImage = base64Data;
      window.db.saveSettings(settings);

      const qrPreview = document.getElementById('payment-qr-preview');
      if (qrPreview) qrPreview.src = base64Data;

      this.showToast('Imagen de Código QR guardada con éxito', 'success');
    };
    reader.readAsDataURL(file);
  }

  removePaymentQr() {
    const settings = window.db.getSettings();
    settings.paymentQrImage = '';
    window.db.saveSettings(settings);

    const qrPreview = document.getElementById('payment-qr-preview');
    if (qrPreview) qrPreview.src = 'assets/logo.png';

    const fileInput = document.getElementById('setting-payment-qr-file');
    if (fileInput) fileInput.value = '';

    this.showToast('Imagen de QR removida', 'info');
  }

  bindSettings() {
    const settingsForm = document.getElementById('settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const currentSettings = window.db.getSettings();

        const newSettings = {
          ...currentSettings,
          restaurantName: document.getElementById('setting-restaurant-name').value.trim(),
          slogan: document.getElementById('setting-slogan').value.trim(),
          address: document.getElementById('setting-address').value.trim(),
          phone: document.getElementById('setting-phone').value.trim(),
          taxId: document.getElementById('setting-tax-id').value.trim(),
          currency: document.getElementById('setting-currency').value.trim() || '$ COP',
          ticketFooter: document.getElementById('setting-ticket-footer').value.trim(),
          autoPrintTicket: document.getElementById('setting-autoprint').checked,

          // 💳 Medios de Pago Digitales & Transferencia
          nequiPhone: document.getElementById('setting-nequi-phone') ? document.getElementById('setting-nequi-phone').value.trim() : '300 123 4567',
          nequiName: document.getElementById('setting-nequi-name') ? document.getElementById('setting-nequi-name').value.trim() : 'Sikki Gastro Bar',
          daviplataPhone: document.getElementById('setting-daviplata-phone') ? document.getElementById('setting-daviplata-phone').value.trim() : '300 123 4567',
          daviplataName: document.getElementById('setting-daviplata-name') ? document.getElementById('setting-daviplata-name').value.trim() : 'Sikki Gastro Bar',
          bancolombiaAccount: document.getElementById('setting-bancolombia-account') ? document.getElementById('setting-bancolombia-account').value.trim() : '',
          bancolombiaName: document.getElementById('setting-bancolombia-name') ? document.getElementById('setting-bancolombia-name').value.trim() : '',
          printPaymentInfoReceipt: document.getElementById('setting-print-payment-info') ? document.getElementById('setting-print-payment-info').checked : true,

          // Domicilios & Despachos
          deliveryFee: document.getElementById('setting-delivery-fee') ? (parseFloat(document.getElementById('setting-delivery-fee').value) || 5000) : 5000,
          deliveryEstimatedTime: document.getElementById('setting-delivery-estimated-time') ? document.getElementById('setting-delivery-estimated-time').value.trim() : '35 a 45 min',
          deliveryAutoDeliverEnabled: document.getElementById('setting-delivery-autodeliver') ? document.getElementById('setting-delivery-autodeliver').checked : true,
          deliveryAutoDeliverMinutes: document.getElementById('setting-delivery-autodeliver-mins') ? (parseInt(document.getElementById('setting-delivery-autodeliver-mins').value, 10) || 20) : 20,

          // Thermal Print Flags - Receipts
          printReceiptLogo: document.getElementById('setting-print-receipt-logo') ? document.getElementById('setting-print-receipt-logo').checked : true,
          printReceiptName: document.getElementById('setting-print-receipt-name') ? document.getElementById('setting-print-receipt-name').checked : true,
          printReceiptSlogan: document.getElementById('setting-print-receipt-slogan') ? document.getElementById('setting-print-receipt-slogan').checked : true,
          printReceiptAddress: document.getElementById('setting-print-receipt-address') ? document.getElementById('setting-print-receipt-address').checked : true,
          printReceiptPhone: document.getElementById('setting-print-receipt-phone') ? document.getElementById('setting-print-receipt-phone').checked : true,
          printReceiptTaxId: document.getElementById('setting-print-receipt-taxid') ? document.getElementById('setting-print-receipt-taxid').checked : false,
          printReceiptCustomer: document.getElementById('setting-print-receipt-customer') ? document.getElementById('setting-print-receipt-customer').checked : true,
          printReceiptWaiter: document.getElementById('setting-print-receipt-waiter') ? document.getElementById('setting-print-receipt-waiter').checked : true,
          printReceiptTip: document.getElementById('setting-print-receipt-tip') ? document.getElementById('setting-print-receipt-tip').checked : true,
          printReceiptSplit: document.getElementById('setting-print-receipt-split') ? document.getElementById('setting-print-receipt-split').checked : true,
          printReceiptFooter: document.getElementById('setting-print-receipt-footer') ? document.getElementById('setting-print-receipt-footer').checked : true,

          // Thermal Print Flags - Comandas
          printComandaLogo: document.getElementById('setting-print-comanda-logo') ? document.getElementById('setting-print-comanda-logo').checked : false,
          printComandaSlogan: document.getElementById('setting-print-comanda-slogan') ? document.getElementById('setting-print-comanda-slogan').checked : false,
          printComandaAddressPhone: document.getElementById('setting-print-comanda-addressphone') ? document.getElementById('setting-print-comanda-addressphone').checked : false,
          printComandaCustomer: document.getElementById('setting-print-comanda-customer') ? document.getElementById('setting-print-comanda-customer').checked : true,
          printComandaWaiter: document.getElementById('setting-print-comanda-waiter') ? document.getElementById('setting-print-comanda-waiter').checked : true,
          printComandaTime: document.getElementById('setting-print-comanda-time') ? document.getElementById('setting-print-comanda-time').checked : true,
          printComandaNotes: document.getElementById('setting-print-comanda-notes') ? document.getElementById('setting-print-comanda-notes').checked : true,
          printComandaItemCount: document.getElementById('setting-print-comanda-itemcount') ? document.getElementById('setting-print-comanda-itemcount').checked : true
        };

        window.db.saveSettings(newSettings);
        this.showToast('Configuración y cuentas de pago guardadas exitosamente', 'success');

        const brandNames = document.querySelectorAll('.brand-restaurant-name');
        brandNames.forEach(el => el.innerText = newSettings.restaurantName);
      });
    }
  }

  // Backup & Restore
  exportBackup() {
    const jsonStr = window.db.exportFullBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Siki_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.showToast('Copia de seguridad descargada', 'success');
  }

  importBackup(fileInput) {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const success = window.db.importFullBackup(content);
      if (success) {
        this.showToast('Datos restaurados correctamente', 'success');
        setTimeout(() => location.reload(), 800);
      } else {
        this.showToast('Error: El archivo de copia de seguridad no es válido', 'error');
      }
    };
    reader.readAsText(file);
  }

  resetAllData() {
    if (confirm('¡ADVERTENCIA! ¿Estás seguro de que deseas restablecer todos los datos a los valores de fábrica? Esta acción no se puede deshacer.')) {
      window.db.resetToDefault();
      this.showToast('Datos restablecidos a valores iniciales', 'info');
      setTimeout(() => location.reload(), 500);
    }
  }

  // Toast System
  showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toastId = 'toast_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    let bgClass = 'bg-[#230905] text-white border border-[#FFA841]/50';
    let icon = 'info';

    if (type === 'success') {
      bgClass = 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40 border border-emerald-400/30';
      icon = 'check-circle-2';
    } else if (type === 'error') {
      bgClass = 'bg-rose-600 text-white shadow-lg shadow-rose-900/40 border border-rose-400/30';
      icon = 'alert-circle';
    } else if (type === 'warning') {
      bgClass = 'bg-[#FFA841] text-[#230905] shadow-lg shadow-amber-900/40 border border-amber-600/30 font-black';
      icon = 'alert-triangle';
    }

    const toastHTML = `
      <div id="${toastId}" class="toast flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-2xl ${bgClass} text-xs font-black pointer-events-auto">
        <i data-lucide="${icon}" class="w-4 h-4 shrink-0"></i>
        <span class="leading-tight">${message}</span>
      </div>
    `;

    container.insertAdjacentHTML('beforeend', toastHTML);

    try {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    } catch (e) {
      console.warn('Lucide icon warning:', e);
    }

    setTimeout(() => {
      const el = document.getElementById(toastId);
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(10px)';
        setTimeout(() => el.remove(), 300);
      }
    }, 3500);
  }
}

// Global App instance
window.app = new SikiApp();

document.addEventListener('DOMContentLoaded', () => {
  window.app.init();
});
