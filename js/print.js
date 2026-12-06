/**
 * Sikki | Gastro Bar — Silent Thermal Print Engine (80mm POSPrinter POS80)
 * Imprime directamente sin abrir el cuadro de impresión cuando el puente local está activo,
 * con respaldo automático a window.print() si se ejecuta sin servidor local.
 */
class SikiPrinter {
  constructor() {
    this.isPrinting = false;
  }

  isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
  }

  getPrintEndpoints() {
    const endpoints = [];
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      endpoints.push(`${window.location.origin}/api/print`);
    }
    if (!this.isMobileDevice()) {
      const localUrl = 'http://127.0.0.1:8080/api/print';
      if (!endpoints.includes(localUrl)) {
        endpoints.push(localUrl);
      }
    }
    return endpoints;
  }

  showToast(msg, type = 'info') {
    if (window.app && typeof window.app.showToast === 'function') {
      window.app.showToast(msg, type);
    } else if (window.pos && typeof window.pos.showToast === 'function') {
      window.pos.showToast(msg, type);
    }
  }

  async sendDirect(tickets, fallbackFn = null) {
    const settings = window.db ? window.db.getSettings() : {};
    const directEnabled = settings.directSilentPrint !== false;

    if (!directEnabled) {
      if (typeof fallbackFn === 'function') fallbackFn();
      return { printedDirectly: false, reason: 'disabled' };
    }

    if (this.isPrinting) return { printedDirectly: false, reason: 'busy' };
    this.isPrinting = true;

    const payload = {
      printerName: settings.printerName || 'POSPrinter POS80',
      tickets: Array.isArray(tickets) ? tickets : [tickets]
    };

    let lastError = '';
    try {
      for (const endpoint of this.getPrintEndpoints()) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
          });
          clearTimeout(timer);

          const data = await res.json().catch(() => null);
          if (res.ok && data && data.ok) {
            this.showToast(`🖨️ Impreso directo en ${data.printer || 'POSPrinter POS80'}`, 'success');
            return { printedDirectly: true, data };
          }
          if (data && data.error) {
            lastError = data.error;
          }
        } catch (err) {
          clearTimeout(timer);
          lastError = err && err.message ? err.message : 'Error de red';
        }
      }

      if (this.isMobileDevice()) {
        this.showToast(`⚠️ No se pudo imprimir en el PC${lastError ? ` (${lastError})` : ''}. Abre Sikki desde la IP local del PC en la misma red Wi-Fi.`, 'error');
        return { printedDirectly: false, reason: 'mobile_unreachable', error: lastError };
      }

      // Fallback to desktop browser print if local print bridge is unavailable
      if (typeof fallbackFn === 'function') {
        this.showToast('Puente de impresión directa no detectado; abriendo vista de impresión...', 'warning');
        fallbackFn();
      } else {
        this.showToast('No se pudo conectar con la impresora directa. Verifica Iniciar-Sikki.bat.', 'warning');
      }
      return { printedDirectly: false, reason: 'unavailable' };
    } finally {
      this.isPrinting = false;
    }
  }

  buildComandaTicket({ target, orderType, tableOrRef, formattedTime, formattedDate, sellerName, customerName, items, totalDishes, isReprint = false, saleNumber = '', settings = {} }) {
    const title = isReprint
      ? (target === 'kitchen' ? '*** REIMPRESIÓN COCINA ***' : target === 'bar' ? '*** REIMPRESIÓN BARRA ***' : '*** REIMPRESIÓN COMANDA ***')
      : (target === 'kitchen' ? '*** COMANDA DE COCINA ***' : target === 'bar' ? '*** COMANDA DE BARRA ***' : '*** COMANDA GENERAL ***');

    const headerLines = [];
    if (isReprint) {
      headerLines.push(settings.restaurantName || 'SIKKI | GASTRO BAR');
    } else {
      if (settings.printComandaSlogan) headerLines.push(settings.slogan || 'Nacidos del fuego, hechos para el antojo.');
      if (settings.printComandaAddressPhone && settings.address) headerLines.push(settings.address);
      if (settings.printComandaAddressPhone && settings.phone) headerLines.push(`Tel / Cel: ${settings.phone}`);
    }

    const metaLines = [];
    if (isReprint || settings.printComandaTime !== false) {
      metaLines.push({ left: `HORA: ${formattedTime}`, right: `FECHA: ${formattedDate}` });
    }
    if (isReprint || settings.printComandaWaiter !== false) {
      metaLines.push({ left: isReprint ? 'ATENDIDO POR:' : 'MESERA / CAJA:', right: (sellerName || 'Paula Peñaranda').toUpperCase() });
    }
    const cleanCustomer = customerName ? customerName.trim() : '';
    if (cleanCustomer && cleanCustomer.toLowerCase() !== 'cliente general' && (isReprint || settings.printComandaCustomer !== false)) {
      metaLines.push({ left: 'CLIENTE:', right: cleanCustomer });
    }

    const formattedItems = (items || []).map(item => ({
      qty: `[ ${item.quantity} ]`,
      name: String(item.name || '').toUpperCase(),
      price: '',
      notes: (isReprint || settings.printComandaNotes !== false) && item.notes ? item.notes : ''
    }));

    const totals = [];
    if (isReprint || settings.printComandaItemCount !== false) {
      totals.push({
        label: isReprint ? 'TOTAL ÍTEMS:' : 'TOTAL A PREPARAR:',
        value: `${totalDishes} UNIDADES`,
        highlight: true
      });
    }

    return {
      kind: 'comanda',
      showLogo: !isReprint && !!settings.printComandaLogo,
      logoPath: settings.logoUrl || 'assets/logo.png',
      title,
      headerLines,
      badgeSubtitle: isReprint ? 'UBICACIÓN / TICKET:' : 'UBICACIÓN / DESTINO:',
      badgeBox: saleNumber ? `${orderType}: ${tableOrRef} (#${saleNumber})` : `${orderType}: ${tableOrRef}`,
      metaLines,
      columns: ['CANT', 'DESCRIPCIÓN'],
      items: formattedItems,
      totals,
      footerLines: [isReprint ? '--- COPIA DE AUDITORÍA SIKKI ---' : '--- FIN DE COMANDA SIKKI ---']
    };
  }

  buildPreReceiptTicket({ orderType, tableOrRef, formattedDate, formattedTime, customerName, sellerName, items, subtotal, discount, tip, tipPercent, isCustomTip, totalWithTip, settings = {} }) {
    const headerLines = [];
    if (settings.printReceiptSlogan !== false) headerLines.push(settings.slogan || 'Nacidos del fuego, hechos para el antojo.');
    if (settings.printReceiptAddress !== false && settings.address) headerLines.push(settings.address);
    if (settings.printReceiptPhone !== false && settings.phone) headerLines.push(`Tel / Cel: ${settings.phone}`);

    const metaLines = [
      { banner: '*** ESTADO DE CUENTA PROVISIONAL ***' },
      { left: 'UBICACIÓN:', right: `${orderType} - ${tableOrRef}` },
      { left: 'FECHA Y HORA:', right: `${formattedDate} ${formattedTime}` }
    ];
    const cleanCustomer = customerName ? customerName.trim() : '';
    if (cleanCustomer && cleanCustomer.toLowerCase() !== 'cliente general') {
      metaLines.push({ left: 'CLIENTE:', right: cleanCustomer });
    }
    metaLines.push({ left: 'ATENDIDO POR:', right: sellerName || 'Paula Peñaranda' });

    const formattedItems = (items || []).map(item => ({
      qty: `${item.quantity}x`,
      name: String(item.name || '').toUpperCase(),
      price: window.db.formatMoney(item.subtotal),
      notes: ''
    }));

    const totals = [{ label: 'SUBTOTAL:', value: window.db.formatMoney(subtotal) }];
    if (discount > 0) {
      totals.push({ label: 'DESCUENTO:', value: `-${window.db.formatMoney(discount)}` });
    }
    totals.push({
      label: `PROPINA VOLUNTARIA ${isCustomTip ? '(Personalizada)' : `(${tipPercent}%)`}:`,
      value: `+${window.db.formatMoney(tip)}`
    });
    totals.push({ label: 'TOTAL SUGERIDO:', value: window.db.formatMoney(totalWithTip), highlight: true });

    return {
      kind: 'precuenta',
      showLogo: settings.printReceiptLogo !== false,
      logoPath: settings.logoUrl || 'assets/logo.png',
      title: settings.printReceiptName !== false ? (settings.restaurantName || 'SIKKI | GASTRO BAR') : '',
      headerLines,
      metaLines,
      columns: ['CANT', 'DESCRIPCIÓN', 'TOTAL'],
      items: formattedItems,
      totals,
      footerLines: [
        '¡Gracias por visitarnos en Sikki Gastro Bar!',
        '--- DOCUMENTO PROVISIONAL PARA PAGO ---',
        'No válido como factura de venta final'
      ]
    };
  }

  buildSaleReceiptTicket({ sale, formattedDate, settings = {} }) {
    const headerLines = [];
    if (settings.printReceiptSlogan !== false) headerLines.push(settings.slogan || 'Nacidos del fuego, hechos para el antojo.');
    if (settings.printReceiptAddress !== false && settings.address) headerLines.push(settings.address);
    if (settings.printReceiptPhone !== false && settings.phone) headerLines.push(`Tel / Cel: ${settings.phone}`);
    if (settings.printReceiptTaxId && settings.taxId) headerLines.push(settings.taxId);

    const metaLines = [
      { left: 'FACTURA N°:', right: sale.saleNumber },
      { left: 'FECHA:', right: formattedDate }
    ];
    const cleanCustomer = sale.customerName ? sale.customerName.trim() : '';
    if (settings.printReceiptCustomer !== false && cleanCustomer && cleanCustomer.toLowerCase() !== 'cliente general') {
      metaLines.push({ left: 'CLIENTE:', right: cleanCustomer });
    }
    if (settings.printReceiptWaiter !== false) {
      metaLines.push({ left: 'ATENDIDO POR:', right: sale.sellerName || 'Paula Peñaranda' });
    }

    const formattedItems = (sale.items || []).map(item => ({
      qty: `${item.quantity}x`,
      name: String(item.name || '').toUpperCase(),
      price: window.db.formatMoney(item.subtotal),
      notes: ''
    }));

    const totals = [{ label: 'SUBTOTAL:', value: window.db.formatMoney(sale.subtotal) }];
    if (sale.discount > 0) {
      totals.push({ label: 'DESCUENTO:', value: `-${window.db.formatMoney(sale.discount)}` });
    }
    if (settings.printReceiptTip !== false && sale.tip > 0) {
      totals.push({ label: `PROPINA SERVICIO (${sale.tipPercent || 10}%):`, value: `+${window.db.formatMoney(sale.tip)}` });
    }
    totals.push({ label: 'TOTAL A PAGAR:', value: window.db.formatMoney(sale.total), highlight: true });

    if (settings.printReceiptSplit !== false && sale.splitCount > 1) {
      totals.push({
        label: `Dividido (${sale.splitCount} pers):`,
        value: `${window.db.formatMoney(Math.ceil(sale.total / sale.splitCount))} c/u`
      });
    }

    const extraLines = [
      { left: 'MÉTODO DE PAGO:', right: String(sale.paymentMethod || '').toUpperCase() }
    ];
    if (sale.mixedDetails) {
      extraLines.push({ left: '• Efectivo:', right: window.db.formatMoney(sale.mixedDetails.cash) });
      extraLines.push({ left: `• ${sale.mixedDetails.digitalType}:`, right: window.db.formatMoney(sale.mixedDetails.digital) });
      if (sale.mixedDetails.cashReceived > sale.mixedDetails.cash) {
        extraLines.push({ left: 'EFECTIVO ENTREGADO:', right: window.db.formatMoney(sale.mixedDetails.cashReceived) });
        extraLines.push({ left: 'CAMBIO / VUELTO:', right: window.db.formatMoney(sale.change) });
      }
    } else if (sale.paymentMethod === 'Efectivo') {
      extraLines.push({ left: 'EFECTIVO RECIBIDO:', right: window.db.formatMoney(sale.amountPaid) });
      extraLines.push({ left: 'CAMBIO / VUELTO:', right: window.db.formatMoney(sale.change) });
    }

    if (settings.printPaymentInfoReceipt !== false && (settings.nequiPhone || settings.daviplataPhone)) {
      extraLines.push({ center: `Nequi / Daviplata: ${settings.nequiPhone || settings.daviplataPhone}` });
      if (settings.nequiName) {
        extraLines.push({ center: `Titular: ${settings.nequiName}` });
      }
    }

    const footerLines = [];
    if (settings.printReceiptFooter !== false) {
      footerLines.push(settings.ticketFooter || '¡Gracias por visitarnos en Sikki Gastro Bar!');
      footerLines.push('Nacidos del fuego, hechos para el antojo.');
    }
    footerLines.push('--- CONTROL INTERNO GASTRO BAR ---');

    return {
      kind: 'receipt',
      showLogo: settings.printReceiptLogo !== false,
      logoPath: settings.logoUrl || 'assets/logo.png',
      title: settings.printReceiptName !== false ? (settings.restaurantName || 'SIKKI | GASTRO BAR') : '',
      headerLines,
      metaLines,
      columns: ['CANT', 'DESCRIPCIÓN', 'TOTAL'],
      items: formattedItems,
      totals,
      extraLines,
      footerLines
    };
  }

  buildDeliveryTickets({ d, settings = {}, products = [] }) {
    const timeStr = d.createdAt
      ? new Date(d.createdAt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
      : new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    const dateStr = d.createdAt
      ? new Date(d.createdAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
      : new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });

    const cocinaItems = [];
    const barraItems = [];
    const categories = window.db ? window.db.getCategories() : [];
    (d.items || []).forEach(it => {
      const isBar = window.db && window.db.isBarItem ? window.db.isBarItem(it, products, categories) : false;
      if (isBar) barraItems.push(it);
      else cocinaItems.push(it);
    });

    const tickets = [];
    const makeDeliveryComanda = (title, sectionHeader, totalLabel, items) => {
      const metaLines = [
        { left: `HORA: ${timeStr}`, right: `FECHA: ${dateStr}` },
        { left: 'CLIENTE:', right: d.customerName },
        d.type === 'Delivery'
          ? { left: `DIRECCIÓN: ${d.address}${d.neighborhood ? ` (${d.neighborhood})` : ''}`, right: '' }
          : { left: 'MODO:', right: 'RETIRO EN BARRA' }
      ];
      if (d.notes) metaLines.push({ left: `OBS: ${d.notes}`, right: '' });

      return {
        kind: 'comanda',
        showLogo: false,
        title,
        headerLines: [settings.restaurantName || 'SIKKI | GASTRO BAR'],
        badgeBox: `[ ${d.deliveryNumber} ] - ${String(d.type || '').toUpperCase()}`,
        metaLines,
        sectionHeader,
        columns: ['CANT', 'DESCRIPCIÓN'],
        items: items.map(it => ({
          qty: `[ ${it.quantity} ]`,
          name: String(it.name || '').toUpperCase(),
          price: '',
          notes: it.notes || ''
        })),
        totals: [{
          label: totalLabel,
          value: `${items.reduce((a, i) => a + i.quantity, 0)} UNIDADES`,
          highlight: true
        }]
      };
    };

    if (cocinaItems.length > 0) {
      tickets.push(makeDeliveryComanda('*** COMANDA DE COCINA ***', 'PLATOS AL FUEGO & COCINA:', 'TOTAL PLATOS COCINA:', cocinaItems));
    }
    if (barraItems.length > 0) {
      tickets.push(makeDeliveryComanda('*** COMANDA DE BARRA ***', 'CÓCTELES DE AUTOR & BEBIDAS:', 'TOTAL BEBIDAS BARRA:', barraItems));
    }

    // Dispatch label
    const dispatchMeta = [
      { left: 'CLIENTE:', right: d.customerName },
      { left: 'CELULAR:', right: d.customerPhone || 'Sin celular' }
    ];
    if (d.type === 'Delivery') {
      dispatchMeta.push({ left: `DIRECCIÓN: ${d.address}`, right: '' });
      dispatchMeta.push({ left: 'BARRIO:', right: d.neighborhood || 'N/A' });
      dispatchMeta.push({ left: 'REF:', right: d.reference || 'Ninguna' });
    } else {
      dispatchMeta.push({ left: 'RETIRO:', right: 'EN BARRA SIKKI' });
    }

    const dispatchTotals = [{ label: 'SUBTOTAL:', value: window.db.formatMoney(d.subtotal) }];
    if (d.deliveryFee > 0) {
      dispatchTotals.push({ label: 'FLETE DOMICILIO:', value: window.db.formatMoney(d.deliveryFee) });
    }
    dispatchTotals.push({ label: 'TOTAL A COBRAR:', value: window.db.formatMoney(d.total), highlight: true });

    const extraLines = [
      { left: 'MÉTODO DE PAGO:', right: d.paymentMethod }
    ];
    if (d.changeNeeded > 0) {
      extraLines.push({ left: 'PAGA CON:', right: window.db.formatMoney(d.paymentWith) });
      extraLines.push({ left: 'CAMBIO A LLEVAR:', right: window.db.formatMoney(d.changeNeeded) });
    } else {
      extraLines.push({ left: 'CAMBIO:', right: 'VALOR EXACTO' });
    }
    extraLines.push({ left: 'REPARTIDOR:', right: d.driverName || 'Asignado' });
    extraLines.push({ left: 'TIEMPO ESTIMADO:', right: d.estimatedTime || '30-40 min' });
    if (d.notes) extraLines.push({ left: `NOTAS: ${d.notes}`, right: '' });

    tickets.push({
      kind: 'delivery',
      showLogo: false,
      title: settings.restaurantName || 'SIKKI GASTRO BAR',
      headerLines: ['Nacidos del fuego, hechos para el antojo', settings.taxId || 'NIT: 901.482.910-4'],
      badgeSubtitle: 'RÓTULO DE DESPACHO & BOLSA',
      badgeBox: `[ ${d.deliveryNumber} ] - ${String(d.type || '').toUpperCase()}`,
      metaLines: dispatchMeta,
      sectionHeader: 'DETALLE DE PRODUCTOS:',
      columns: ['CANT', 'DESCRIPCIÓN', 'TOTAL'],
      items: (d.items || []).map(it => ({
        qty: `${it.quantity}x`,
        name: String(it.name || '').toUpperCase(),
        price: window.db.formatMoney(it.subtotal),
        notes: it.notes || ''
      })),
      totals: dispatchTotals,
      extraLines,
      footerLines: [`Hora salida: ${timeStr} - ¡Gracias por su compra!`]
    });

    return tickets;
  }
}

window.sikkiPrint = new SikiPrinter();
