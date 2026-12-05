/**
 * Sikki | Gastro Bar — Real-Time Multi-Device Sync Engine
 * Sincroniza mesas, comandas, ventas, domicilios, caja e inventario en tiempo real
 * entre el computador principal, celulares y tablets en la misma red Wi-Fi.
 */
class SikiSyncEngine {
  constructor() {
    this.clientId = 'cli_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now();
    this.version = 0;
    this.connected = false;
    this.isApplyingRemote = false;
    this.suppressKeySync = false;
    this.writeQueue = Promise.resolve();
    this.pulling = false;
    this.pendingPull = false;
    this.eventSource = null;
    this.pollTimer = null;
    this.lastSyncToastAt = 0;

    this.sharedKeys = [
      'siki_settings',
      'siki_categories',
      'siki_products',
      'siki_ingredients',
      'siki_sales',
      'siki_expenses',
      'siki_cash_sessions',
      'siki_inventory_movements',
      'siki_users',
      'siki_tables',
      'siki_open_tabs',
      'siki_expense_categories',
      'siki_monthly_obligations',
      'siki_credits',
      'siki_expense_kpi_config',
      'siki_deliveries',
      'siki_delivery_drivers',
      'siki_saved_customers',
      'siki_monthly_budget',
      'siki_budget_categories',
      'siki_payroll_config',
      'siki_ticket_sequence',
      'siki_role_permissions'
    ];
  }

  getServerOrigin() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return window.location.origin;
    }
    return 'http://127.0.0.1:8080';
  }

  isSharedKey(key) {
    return this.sharedKeys.includes(key);
  }

  async fetchJson(path, options = {}, timeoutMs = 4000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${this.getServerOrigin()}${path}`, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      clearTimeout(timer);
      return null;
    }
  }

  applyServerKeys(keysObj) {
    if (!keysObj || typeof keysObj !== 'object') return [];
    const changed = [];
    this.isApplyingRemote = true;
    try {
      for (const [key, val] of Object.entries(keysObj)) {
        if (!this.isSharedKey(key)) continue;
        const serialized = JSON.stringify(val);
        const prev = localStorage.getItem(key);
        if (prev !== serialized) {
          localStorage.setItem(key, serialized);
          changed.push(key);
        }
      }
      if (Object.keys(keysObj).length > 0) {
        localStorage.setItem('siki_official_menu_v2', 'true');
      }
    } finally {
      this.isApplyingRemote = false;
    }
    return changed;
  }

  collectLocalSharedKeys() {
    const snapshot = {};
    this.sharedKeys.forEach(key => {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        try {
          snapshot[key] = JSON.parse(raw);
        } catch (e) {}
      }
    });
    return snapshot;
  }

  async bootstrap() {
    const state = await this.fetchJson('/api/state', { method: 'GET' }, 3000);
    if (!state || !state.ok) {
      this.setStatus(false);
      return false;
    }

    if (state.version > 0 && state.keys && Object.keys(state.keys).length > 0) {
      this.applyServerKeys(state.keys);
      this.version = state.version;
    } else {
      const localSnapshot = this.collectLocalSharedKeys();
      const bulkRes = await this.fetchJson('/api/state/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onlyIfEmpty: true,
          clientId: this.clientId,
          keys: localSnapshot
        })
      }, 4000);

      if (bulkRes && bulkRes.ok) {
        this.version = bulkRes.version || 1;
        if (!bulkRes.seeded && bulkRes.keys) {
          this.applyServerKeys(bulkRes.keys);
        }
      }
    }

    this.setStatus(true);
    this.loadNetworkInfo();
    this.startRealtime();
    return true;
  }

  async loadNetworkInfo() {
    const info = await this.fetchJson('/api/network-info', { method: 'GET' }, 2000);
    if (info && info.ok && info.primaryUrl) {
      this.lanUrl = info.primaryUrl;
      this.setStatus(this.connected);
    }
  }

  setStatus(isOnline) {
    this.connected = !!isOnline;
    const badges = document.querySelectorAll('.sync-status-badge');
    const urlText = this.lanUrl ? ` • Celular: ${this.lanUrl}` : '';
    badges.forEach(el => {
      if (isOnline) {
        el.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span><span>En Vivo${this.lanUrl ? ` (${this.lanUrl.replace('http://', '')})` : ''}</span>`;
        el.className = 'sync-status-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer hover:bg-emerald-100 transition';
        el.title = `Sincronizado en tiempo real${urlText} (Clic para copiar enlace del celular)`;
        el.onclick = () => {
          const url = this.lanUrl || window.location.origin;
          if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
          if (window.app && window.app.showToast) {
            window.app.showToast(`📱 Enlace para abrir en celular: ${url}`, 'info');
          }
        };
      } else {
        el.innerHTML = `<span class="w-2 h-2 rounded-full bg-rose-500"></span><span>Local</span>`;
        el.className = 'sync-status-badge inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200';
        el.title = 'Sin conexión en tiempo real al servidor del PC';
        el.onclick = null;
      }
    });
  }

  pushKey(key, value) {
    if (this.isApplyingRemote || this.suppressKeySync || !this.isSharedKey(key)) return;
    const cloned = value === undefined ? null : JSON.parse(JSON.stringify(value));

    this.writeQueue = this.writeQueue.then(async () => {
      const res = await this.fetchJson('/api/state/key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          key,
          value: cloned,
          clientId: this.clientId
        })
      }, 5000);

      if (res && res.ok) {
        if (res.version > this.version) this.version = res.version;
        this.setStatus(true);
      }
    }).catch(() => {});
  }

  pushTableTab(op, tableName, tabData, status) {
    if (this.isApplyingRemote) return;
    const clonedTab = tabData ? JSON.parse(JSON.stringify(tabData)) : null;

    this.writeQueue = this.writeQueue.then(async () => {
      const res = await this.fetchJson('/api/state/tab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          op,
          tableName,
          tabData: clonedTab,
          status: status || '',
          clientId: this.clientId
        })
      }, 5000);

      if (res && res.ok) {
        if (res.version > this.version) this.version = res.version;
        this.setStatus(true);
      }
    }).catch(() => {});
  }

  startRealtime() {
    if (this.eventSource) {
      try { this.eventSource.close(); } catch (e) {}
      this.eventSource = null;
    }

    try {
      const es = new EventSource(`${this.getServerOrigin()}/api/events`);
      es.addEventListener('open', () => {
        this.setStatus(true);
      });
      es.addEventListener('sync', (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.clientId === this.clientId && msg.version <= this.version) return;
          if (msg.version > this.version) {
            this.pullLatest();
          }
        } catch (e) {
          this.pullLatest();
        }
      });
      es.addEventListener('error', () => {
        this.setStatus(false);
      });
      this.eventSource = es;
    } catch (e) {
      console.warn('SSE unavailable, using polling:', e);
    }

    if (!this.pollTimer) {
      this.pollTimer = setInterval(() => {
        if (!document.hidden) {
          this.pullLatest();
        }
      }, 2500);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.pullLatest();
      }
    });
  }

  async pullLatest() {
    if (this.pulling) {
      this.pendingPull = true;
      return;
    }
    this.pulling = true;
    try {
      const state = await this.fetchJson('/api/state', { method: 'GET' }, 3500);
      if (!state || !state.ok) {
        this.setStatus(false);
        return;
      }
      this.setStatus(true);

      if (state.version > this.version) {
        const changedKeys = this.applyServerKeys(state.keys);
        this.version = state.version;
        if (changedKeys.length > 0 && window.app && typeof window.app.handleRemoteSync === 'function') {
          window.app.handleRemoteSync(changedKeys);
        }
      }
    } finally {
      this.pulling = false;
      if (this.pendingPull) {
        this.pendingPull = false;
        setTimeout(() => this.pullLatest(), 50);
      }
    }
  }
}

window.sikkiSync = new SikiSyncEngine();
