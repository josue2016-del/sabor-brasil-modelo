/* Sabor Brasil Market — painel administrativo demonstrativo */

(function () {
  'use strict';

  const NAMES = ['Ana Ribeiro', 'Lucas Ferreira', 'Mariana Costa', 'Pedro Alves', 'Carla Nunes', 'Rafael Lima'];
  const EIRCODES = ['D01 X285', 'D02 F417', 'D04 T920', 'D08 Z114'];
  const PHONES = ['+353 83 000 0001', '+353 85 000 0002', '+353 87 000 0003', '+353 89 000 0004'];
  const ART_KEYS = ['picanha', 'linguica', 'feijao', 'farofa', 'arroz', 'guarana', 'requeijao', 'queijoCoalho', 'paoDeQueijo', 'coxinha', 'ervaMate', 'leiteCondensado'];

  const $ = function (id) { return document.getElementById(id); };
  let orders = readJSON(STORAGE.orders, []);
  let soundOn = localStorage.getItem('sbm_sound') !== 'off';
  let highlighted = null;
  let toastTimer = null;
  let channel = null;
  let audioCtx = null;
  let activeTab = 'inicio';
  let dashHidden = readJSON('sbm_dash_hidden', []);
  let unseenCount = parseInt(localStorage.getItem('sbm_unseen'), 10);
  if (!Number.isFinite(unseenCount) || unseenCount < 0) unseenCount = 0;

  function saveOrders() { writeJSON(STORAGE.orders, orders.slice(0, 60)); }

  function escapeHTML(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function copyText(text) {
    const done = function () { toast('Mensagem copiada'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); });
    } else { fallbackCopy(text); }
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); toast('Mensagem copiada'); } catch (error) { /* silencioso */ }
    document.body.removeChild(area);
  }

  /* ---------- áudio ---------- */
  function ensureAudio() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (error) { return null; }
  }

  function unlockAudio() { ensureAudio(); }

  function playBell() {
    if (!soundOn) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const start = ctx.currentTime + 0.02;
      /* Três toques de campainha (dois tons cada) para chamar atenção. */
      [0, 0.42, 0.84].forEach(function (offset) {
        [880, 1174.7].forEach(function (frequency, index) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = frequency;
          const when = start + offset + index * 0.16;
          gain.gain.setValueAtTime(0.0001, when);
          gain.gain.exponentialRampToValueAtTime(0.25, when + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
          osc.connect(gain).connect(ctx.destination);
          osc.start(when);
          osc.stop(when + 0.24);
        });
      });
    } catch (error) { /* áudio é opcional */ }
  }

  function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2400);
  }

  function showHint(id, message, isError) {
    const el = $(id);
    if (!el) return;
    el.hidden = !message;
    el.textContent = message || '';
    el.classList.toggle('is-error', !!isError);
  }

  function isLoggedIn() { return sessionStorage.getItem(STORAGE.session) === 'demo'; }

  function showApp() {
    $('loginView').hidden = true;
    $('adminView').hidden = false;
    render();
  }

  function logout() {
    sessionStorage.removeItem(STORAGE.session);
    $('adminView').hidden = true;
    $('loginView').hidden = false;
    $('loginPassword').value = '';
  }

  /* ---------- sino de pedidos ---------- */
  function saveUnseen() {
    try { localStorage.setItem('sbm_unseen', String(unseenCount)); } catch (error) { /* silencioso */ }
  }

  function updateAlertBell() {
    const bell = $('alertBell');
    const badge = $('alertCount');
    if (!bell || !badge) return;
    const has = unseenCount > 0;
    badge.hidden = !has;
    badge.textContent = unseenCount > 99 ? '99+' : String(unseenCount);
    bell.setAttribute('data-alert', has ? 'on' : 'off');
    bell.classList.toggle('is-pulsing', has);
    const label = has
      ? (unseenCount === 1 ? '1 novo pedido' : unseenCount + ' novos pedidos')
      : 'Pedidos';
    bell.setAttribute('aria-label', label);
    bell.setAttribute('title', label);
  }

  function noteNewOrder() {
    unseenCount += 1;
    saveUnseen();
    updateAlertBell();
  }

  function clearAlertBell() {
    if (unseenCount === 0) return;
    unseenCount = 0;
    saveUnseen();
    updateAlertBell();
  }

  /* ---------- abas ---------- */
  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('#adminTabs .admin-tab').forEach(function (button) {
      button.setAttribute('aria-selected', String(button.dataset.tab === tab));
    });
    document.querySelectorAll('.admin-section').forEach(function (section) {
      section.hidden = section.dataset.panel !== tab;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (tab === 'pedidos') clearAlertBell();
    if (tab === 'pdv') { renderPdv(); if (pdv.readerOn) focusScan(); }
  }

  /* ---------- pedidos ---------- */
  function simulateOrder() {
    const list = SB.getProducts();
    const count = 2 + Math.floor(Math.random() * 2);
    const items = [];
    for (let i = 0; i < count; i += 1) {
      const product = list[Math.floor(Math.random() * list.length)];
      const existing = items.find(function (item) { return item.id === product.id; });
      const qty = 1 + Math.floor(Math.random() * 2);
      if (existing) existing.qty += qty;
      else items.push({ id: product.id, name: product.name, category: product.category, qty: qty, price: effectivePrice(product) });
    }
    const subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    const option = ['dublin', 'anpost', 'pickup'][Math.floor(Math.random() * 3)];
    const shipping = option === 'dublin'
      ? (subtotal >= STORE.freeShippingThreshold ? 0 : STORE.dublinShippingFee)
      : (option === 'anpost' ? STORE.anpostShippingFee : 0);
    const delivery = option === 'dublin' ? 'Motoboy — Dublin'
      : option === 'anpost' ? 'An Post — toda a Irlanda' : 'Retirada na loja — Dublin 1';
    const payList = SB.getPayments().filter(function (p) { return p.enabled; });
    const pay = payList[Math.floor(Math.random() * payList.length)] || { label: 'Dinheiro', kind: 'cash' };
    const seller = SB.getSellers()[Math.floor(Math.random() * SB.getSellers().length)];
    const order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      status: 'novo',
      channel: 'Pedido simulado no painel',
      payment: pay.label + ' (simulado)',
      paymentMethod: pay.label,
      paymentKind: pay.kind,
      paymentStatus: pay.kind === 'cash' ? 'A combinar' : 'PAGO',
      items: items,
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping,
      delivery: delivery,
      seller: seller ? seller.name : '',
      customer: {
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        phone: PHONES[Math.floor(Math.random() * PHONES.length)],
        eircode: EIRCODES[Math.floor(Math.random() * EIRCODES.length)],
        address: STORE.address
      }
    };
    highlighted = order.id;
    orders.unshift(order);
    noteNewOrder();
    saveOrders(); render(); playBell();
    toast('Novo pedido simulado: ' + order.id);
    if (channel) channel.postMessage({ type: 'new-order', order: order });
  }

  function receiveOrder(order) {
    if (!order || !order.id || orders.some(function (item) { return item.id === order.id; })) return;
    highlighted = order.id;
    orders.unshift(order);
    noteNewOrder();
    saveOrders(); render(); playBell();
    toast('Novo pedido de ' + (order.customer && order.customer.name ? order.customer.name : 'cliente') + ': ' + order.id);
    window.setTimeout(function () {
      if (highlighted === order.id) { highlighted = null; render(); }
    }, 15000);
  }

  function advance(id) {
    const order = orders.find(function (item) { return item.id === id; });
    if (!order) return;
    const index = SB.ORDER_STATUSES.findIndex(function (status) { return status.key === order.status; });
    if (index < SB.ORDER_STATUSES.length - 1) {
      order.status = SB.ORDER_STATUSES[index + 1].key;
      saveOrders(); render();
      toast('Pedido movido para ' + SB.statusLabel(order.status));
    }
  }

  function timeLabel(iso) {
    const date = new Date(iso);
    return String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
  }

  function dateLabel(iso) {
    const date = new Date(iso);
    return String(date.getDate()).padStart(2, '0') + '/' + String(date.getMonth() + 1).padStart(2, '0') + ' ' + timeLabel(iso);
  }

  function notifyWhatsapp(id) {
    const order = orders.find(function (item) { return item.id === id; });
    if (!order) return;
    const message = SB.trackMessage(order, 'pt-BR');
    const phone = order.customer && order.customer.phone ? SB.digits(order.customer.phone) : '';
    copyText(message);
    window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
  }

  /* Agrupa os itens por categoria para o card do painel. */
  function itemsByCategory(order) {
    const groups = [];
    (order.items || []).forEach(function (item) {
      const product = getProduct(item.id);
      const category = (product && product.category) || item.category || 'Outros';
      let group = groups.find(function (g) { return g.category === category; });
      if (!group) { group = { category: category, items: [] }; groups.push(group); }
      group.items.push(item);
    });
    return groups;
  }

  function orderCard(order) {
    const statusIndex = SB.ORDER_STATUSES.findIndex(function (status) { return status.key === order.status; });
    const next = statusIndex < SB.ORDER_STATUSES.length - 1 ? SB.ORDER_STATUSES[statusIndex + 1] : null;
    const person = order.customer || {};
    const groups = itemsByCategory(order).map(function (group) {
      const lines = group.items.map(function (item) {
        return '<li><span>' + item.qty + '× ' + escapeHTML(item.name) + '</span>' +
          '<span class="mono">' + formatEuro(item.price * item.qty) + '</span></li>';
      }).join('');
      return '<div class="order-group"><h4>' + escapeHTML(group.category) + '</h4><ul>' + lines + '</ul></div>';
    }).join('');
    const phone = person.phone || '';
    const phoneDigits = phone.replace(/[^\d+]/g, '');
    const payment = order.payment || (order.paymentStatus === 'PAGO' ? 'Cartão simulado (demo)' : (order.paymentStatus || 'A combinar'));
    const location = typeof person.lat === 'number' && typeof person.lng === 'number'
      ? '<p class="order-meta"><a href="https://www.google.com/maps?q=' + person.lat + ',' + person.lng +
        '" target="_blank" rel="noopener">' + icon('pin', 12) + ' Localização ' + person.lat.toFixed(4) + ', ' + person.lng.toFixed(4) + '</a></p>'
      : '';

    return '<article class="order-card' + (highlighted === order.id ? ' is-new' : '') + '">' +
      '<header><strong>' + escapeHTML(order.id) + '</strong><time>' + timeLabel(order.createdAt) + '</time></header>' +
      '<div class="order-customer">' +
        '<p class="order-name">' + icon('user', 13) + ' ' + escapeHTML(person.name || 'Cliente de demonstração') + '</p>' +
        '<p class="order-phone">' + icon('message', 13) + ' ' +
          (phoneDigits ? '<a href="https://wa.me/' + phoneDigits.replace(/\D/g, '') + '" target="_blank" rel="noopener">' + escapeHTML(phone) + '</a>' : escapeHTML(phone)) +
        '</p>' +
        '<p class="muted order-meta">' + escapeHTML(person.eircode || '') + ' · ' + escapeHTML(order.delivery || '') + '</p>' +
        (person.address ? '<p class="muted order-meta">' + escapeHTML(person.address) + '</p>' : '') +
        location +
      '</div>' +
      '<div class="order-groups">' + groups + '</div>' +
      '<p class="order-payment">' + icon('card', 13) + ' ' + escapeHTML(payment) + '</p>' +
      '<p class="order-total">' + formatEuro(order.total) + '</p>' +
      '<div class="order-card-actions">' +
        (next ? '<button class="btn btn-primary btn-sm" type="button" data-advance="' + order.id + '">' + next.label + '</button>' : '') +
        '<button class="btn btn-outline btn-sm" type="button" data-notify="' + order.id + '">' + icon('message', 13) + ' Avisar no WhatsApp</button>' +
        '<button class="btn btn-outline btn-sm" type="button" data-coupon="' + order.id + '">' + icon('printer', 14) + ' Cupom</button>' +
      '</div></article>';
  }

  function renderOrders() {
    const preparing = orders.filter(function (o) { return o.status === 'separacao' || o.status === 'entrega'; }).length;
    const done = orders.filter(function (o) { return o.status === 'concluido'; }).length;
    $('statOrders').textContent = orders.length;
    $('statTotal').textContent = orders.length;
    $('statPreparing').textContent = preparing;
    $('statDone').textContent = done;
    $('lastUpdate').textContent = 'Atualizado ' + timeLabel(new Date().toISOString());

    $('kanban').innerHTML = SB.ORDER_STATUSES.map(function (status) {
      const list = orders.filter(function (o) { return o.status === status.key; });
      return '<div class="kanban-col"><h3>' + SB.statusLabel(status.key) + '<span>' + list.length + '</span></h3>' +
        (list.length ? list.map(orderCard).join('') : '<p class="hint" style="margin-top:12px">Sem pedidos nesta etapa.</p>') +
        '</div>';
    }).join('');
  }

  /* ---------- produtos ---------- */
  function renderProductForm() {
    const categories = SB.getCategories(false);
    const select = $('prodCategory');
    const current = select.value;
    select.innerHTML = categories.map(function (cat) {
      return '<option value="' + escapeHTML(cat) + '">' + escapeHTML(cat) + '</option>';
    }).join('');
    if (current && categories.indexOf(current) !== -1) select.value = current;

    const art = $('prodArt');
    if (!art.options.length) {
      const artLabels = {
        picanha: 'Picanha', linguica: 'Linguiça', feijao: 'Feijão', farofa: 'Farofa', arroz: 'Arroz',
        guarana: 'Guaraná', requeijao: 'Requeijão', queijoCoalho: 'Queijo coalho',
        paoDeQueijo: 'Pão de queijo', coxinha: 'Coxinha', ervaMate: 'Erva-mate', leiteCondensado: 'Leite condensado'
      };
      art.innerHTML = ART_KEYS.map(function (key) {
        return '<option value="' + key + '">' + (artLabels[key] || key) + '</option>';
      }).join('');
      art.value = 'arroz';
    }
    renderImagePreview('product');
  }

  function renderProducts() {
    const list = SB.getProducts();
    const prices = readJSON(STORAGE.prices, {});
    $('productRows').innerHTML = list.map(function (product) {
      const price = Object.prototype.hasOwnProperty.call(prices, product.id) ? prices[product.id] : product.price;
      const qty = stockQty(product);
      const qtyValue = qty === null ? '' : qty;
      const statusClass = qty === null ? 'is-free' : qty > 0 ? 'is-ok' : 'is-out';
      const statusText = qty === null ? 'Sem controle' : qty > 0 ? qty + ' em estoque' : 'Esgotado';
      return '<div class="admin-row">' +
        '<div class="admin-row-info">' + productThumb(product, 'admin-row-thumb') +
          '<div><strong>' + escapeHTML(product.name) + '</strong>' +
          '<span class="admin-row-meta">' + escapeHTML(product.category) + ' · ' + escapeHTML(product.unit || '') +
          (product.custom ? ' · cadastrado no painel' : '') + '</span>' +
          '<span class="admin-row-stock ' + statusClass + '">' + escapeHTML(statusText) + '</span></div></div>' +
        '<div class="field"><label class="visually-hidden" for="price-' + product.id + '">Preço de ' + escapeHTML(product.name) + '</label>' +
        '<input id="price-' + product.id + '" type="number" step="0.01" min="0" value="' + Number(price).toFixed(2) + '" data-price="' + product.id + '"></div>' +
        '<div class="field"><label class="visually-hidden" for="qty-' + product.id + '">Estoque de ' + escapeHTML(product.name) + '</label>' +
        '<input id="qty-' + product.id + '" type="number" step="1" min="0" value="' + qtyValue + '" placeholder="sem controle" data-stock-qty="' + product.id + '"></div>' +
        (product.custom
          ? '<div class="admin-row-actions"><button class="stock-toggle" type="button" data-label="' + product.id + '" aria-label="Etiqueta QR de ' + escapeHTML(product.name) + '">' + icon('qr', 13) + ' QR</button>' +
            '<button class="stock-toggle danger" type="button" data-remove-product="' + product.id + '">Remover</button></div>'
          : '<div class="admin-row-actions"><button class="stock-toggle" type="button" data-label="' + product.id + '" aria-label="Etiqueta QR de ' + escapeHTML(product.name) + '">' + icon('qr', 13) + ' QR</button>' +
            '<span class="admin-row-tag">Padrão</span></div>') +
        '</div>';
    }).join('');
    renderProductForm();
  }

  /* ---------- categorias ---------- */
  function renderCategories() {
    const custom = readJSON(STORAGE.categories, []);
    $('categoryList').innerHTML = SB.getCategories(false).map(function (cat) {
      const removable = custom.indexOf(cat) !== -1;
      return '<span class="chip">' + escapeHTML(cat) +
        (removable
          ? '<button type="button" class="chip-x" data-remove-category="' + escapeHTML(cat) + '" aria-label="Remover ' + escapeHTML(cat) + '">' + icon('close', 12) + '</button>'
          : '<em>padrão</em>') +
        '</span>';
    }).join('');
  }

  /* ---------- pagamentos ---------- */
  function renderPayments() {
    const list = SB.getPayments();
    $('paymentList').innerHTML = list.map(function (payment) {
      const kindLabel = (SB.PAYMENT_KINDS.find(function (k) { return k.key === payment.kind; }) || { label: payment.kind }).label;
      return '<div class="pay-row">' +
        '<div class="pay-row-info">' +
          '<strong>' + escapeHTML(payment.label) + '</strong>' +
          (kindLabel.toLowerCase() !== payment.label.toLowerCase()
            ? '<span class="mono">' + escapeHTML(kindLabel) + '</span>' : '') +
        '</div>' +
        '<label class="check-line"><input type="checkbox" data-pay-enabled="' + payment.id + '"' + (payment.enabled ? ' checked' : '') + '><span>Ativo</span></label>' +
        '<label class="check-line"><input type="checkbox" data-pay-panel="' + payment.id + '"' + (payment.showPanel ? ' checked' : '') + '><span>Mostrar no resumo</span></label>' +
        '<button class="stock-toggle danger" type="button" data-remove-payment="' + payment.id + '">Remover</button>' +
        '</div>';
    }).join('');

    const kindSelect = $('payKind');
    if (!kindSelect.options.length) {
      kindSelect.innerHTML = SB.PAYMENT_KINDS.map(function (kind) {
        return '<option value="' + kind.key + '">' + kind.label + '</option>';
      }).join('');
    }

    const cashMethod = $('cashMethod');
    const keep = cashMethod.value;
    cashMethod.innerHTML = list.map(function (payment) {
      return '<option value="' + payment.id + '">' + escapeHTML(payment.label) + '</option>';
    }).join('');
    if (keep) cashMethod.value = keep;
  }

  /* ---------- vendedores ---------- */
  function renderSellers() {
    const sellers = SB.getSellers();
    $('sellerList').innerHTML = sellers.length ? sellers.map(function (seller) {
      return '<div class="seller-row">' +
        '<div><strong>' + escapeHTML(seller.name) + '</strong><span class="admin-row-meta">' + escapeHTML(seller.shift) + '</span>' +
        '<span class="admin-row-meta">Senha do PDV: <b class="mono">' + escapeHTML(seller.password || '—') + '</b> (demo)</span></div>' +
        '<button class="stock-toggle danger" type="button" data-remove-seller="' + seller.id + '">Remover</button>' +
        '</div>';
    }).join('') : '<p class="hint">Nenhum vendedor cadastrado.</p>';

    const select = $('cashSeller');
    const keep = select.value;
    select.innerHTML = '<option value="">Sem vendedor</option>' + sellers.map(function (seller) {
      return '<option value="' + seller.id + '">' + escapeHTML(seller.name) + ' — ' + escapeHTML(seller.shift) + '</option>';
    }).join('');
    if (keep) select.value = keep;

    const openSelect = $('cashOpenSeller');
    if (openSelect) {
      const keepOpen = openSelect.value;
      openSelect.innerHTML = sellers.length
        ? sellers.map(function (seller) {
            return '<option value="' + seller.id + '">' + escapeHTML(seller.name) + ' — ' + escapeHTML(seller.shift) + '</option>';
          }).join('')
        : '<option value="">Cadastre um vendedor primeiro</option>';
      if (keepOpen) openSelect.value = keepOpen;
    }

    $('dashShifts').innerHTML = sellers.length ? sellers.map(function (seller) {
      const shiftEntries = SB.getCash().filter(function (entry) { return entry.sellerId === seller.id; });
      const net = shiftEntries.reduce(function (sum, entry) {
        return sum + (entry.type === 'out' ? -entry.amount : entry.amount);
      }, 0);
      return '<div class="shift-row">' +
        '<span class="shift-avatar">' + icon('user', 15) + '</span>' +
        '<div class="shift-info"><strong>' + escapeHTML(seller.name) + '</strong><span>' + escapeHTML(seller.shift) + '</span></div>' +
        '<span class="shift-net mono">' + formatEuro(net) + '</span>' +
        '</div>';
    }).join('') : '<p class="hint">Cadastre vendedores para organizar os turnos.</p>';
  }

  /* ---------- caixa ---------- */
  function cashRow(entry) {
    const sign = entry.type === 'out' ? '−' : '+';
    return '<div class="cash-row">' +
      '<span class="cash-sign ' + (entry.type === 'out' ? 'is-out' : 'is-in') + '">' + icon(entry.type === 'out' ? 'trendDown' : 'trendUp', 15) + '</span>' +
      '<div class="cash-info">' +
        '<strong>' + escapeHTML(entry.note || (entry.type === 'out' ? 'Saída de caixa' : 'Entrada de caixa')) + '</strong>' +
        '<span>' + dateLabel(entry.createdAt) + ' · ' + escapeHTML(entry.methodLabel || '') +
        (entry.sellerName ? ' · ' + escapeHTML(entry.sellerName) : '') +
        (entry.shift ? ' · ' + escapeHTML(entry.shift) : '') + '</span>' +
      '</div>' +
      '<span class="cash-value mono ' + (entry.type === 'out' ? 'is-out' : 'is-in') + '">' + sign + ' ' + formatEuro(entry.amount) + '</span>' +
      '<button class="stock-toggle danger" type="button" data-remove-cash="' + entry.id + '" aria-label="Remover lançamento">' + icon('trash', 13) + '</button>' +
      '</div>';
  }

  function renderCash() {
    const entries = SB.getCash();
    const summary = SB.cashSummary(entries);
    $('cashIn').textContent = formatEuro(summary.in);
    $('cashOut').textContent = formatEuro(summary.out);
    $('cashBalance').textContent = formatEuro(summary.balance);
    $('cashIn2').textContent = formatEuro(summary.in);
    $('cashOut2').textContent = formatEuro(summary.out);
    $('cashBalance2').textContent = formatEuro(summary.balance);
    $('cashCount').textContent = entries.length;

    $('cashList').innerHTML = entries.length ? entries.map(cashRow).join('') : '<p class="hint">Nenhum lançamento de caixa ainda.</p>';
    $('dashCashList').innerHTML = entries.length ? entries.slice(0, 5).map(cashRow).join('') : '<p class="hint">Nenhum lançamento de caixa ainda.</p>';

    /* filtro do painel inicial por forma de pagamento */
    const payments = SB.getPayments();
    $('dashPayFilter').innerHTML = payments.map(function (payment) {
      const active = dashHidden.indexOf(payment.id) === -1;
      return '<button type="button" class="pay-chip" data-dash-pay="' + payment.id + '" aria-pressed="' + active + '">' +
        icon(payment.kind === 'cash' ? 'cash' : payment.kind === 'pix' ? 'qr' : payment.kind === 'iban' ? 'wallet' : 'card', 13) +
        ' ' + escapeHTML(payment.label) + '</button>';
    }).join('');

    const visibleMethods = payments.filter(function (payment) { return dashHidden.indexOf(payment.id) === -1; });
    $('dashMethods').innerHTML = visibleMethods.length ? visibleMethods.map(function (payment) {
      const row = summary.byMethod[payment.id] || { in: 0, out: 0, net: 0 };
      return '<div class="dash-method">' +
        '<div class="dash-method-head">' +
          icon(payment.kind === 'cash' ? 'cash' : payment.kind === 'pix' ? 'qr' : payment.kind === 'iban' ? 'wallet' : 'card', 16) +
          '<strong>' + escapeHTML(payment.label) + '</strong>' +
          '<span class="mono">' + formatEuro(row.net) + '</span>' +
        '</div>' +
        '<div class="dash-method-values">' +
          '<span>Entradas <b class="mono">' + formatEuro(row.in) + '</b></span>' +
          '<span>Saídas <b class="mono">' + formatEuro(row.out) + '</b></span>' +
        '</div>' +
      '</div>';
    }).join('') : '<p class="hint">Selecione ao menos uma forma de pagamento no filtro acima.</p>';

    renderSessions();
  }

  /* ---------- turnos de caixa ---------- */
  function sessionRow(session) {
    const summary = SB.sessionSummary(session.id);
    const open = session.status === 'open';
    return '<div class="session-row' + (open ? ' is-open' : '') + '">' +
      '<span class="session-dot" aria-hidden="true"></span>' +
      '<div class="session-info">' +
        '<strong>' + (open ? 'Caixa aberto' : 'Turno fechado') + '</strong>' +
        '<span>' + dateLabel(session.openedAt) + (session.sellerName ? ' · ' + escapeHTML(session.sellerName) : '') +
        (session.shift ? ' · ' + escapeHTML(session.shift) : '') + '</span>' +
        (open ? '' : '<span class="muted">Fechado em ' + dateLabel(session.closedAt) + (session.note ? ' · ' + escapeHTML(session.note) : '') + '</span>') +
      '</div>' +
      '<div class="session-numbers">' +
        '<span>Fundo <b class="mono">' + formatEuro(session.openingAmount) + '</b></span>' +
        '<span>Entradas <b class="mono">' + formatEuro(summary.in) + '</b></span>' +
        (open ? '' : '<span>Contado <b class="mono">' + formatEuro(session.closingAmount || 0) + '</b></span>') +
      '</div>' +
    '</div>';
  }

  function renderSessions() {
    const sessions = SB.getCashSessions();
    const current = SB.currentCashSession();
    if (!$('cashSessionState')) return;
    $('cashSessionState').textContent = current
      ? 'Caixa aberto · fundo ' + formatEuro(current.openingAmount)
      : 'Caixa fechado';
    $('cashSessionBox').innerHTML = current
      ? '<div class="session-active-card">' +
          '<strong>Turno em andamento</strong>' +
          '<span>Aberto ' + dateLabel(current.openedAt) + (current.sellerName ? ' por ' + escapeHTML(current.sellerName) : '') + '</span>' +
          '<span>Fundo de caixa: <b class="mono">' + formatEuro(current.openingAmount) + '</b></span>' +
          '<span>Entradas no turno: <b class="mono">' + formatEuro(SB.sessionSummary(current.id).in) + '</b></span>' +
        '</div>'
      : '<p class="hint">Nenhum caixa aberto. Abra o turno com o fundo e o vendedor para liberar o fechamento no PDV.</p>';
    $('cashOpenForm').hidden = !!current;
    $('cashCloseForm').hidden = !current;
    $('sessionList').innerHTML = sessions.length
      ? sessions.map(sessionRow).join('')
      : '<p class="hint">Nenhum turno registrado ainda.</p>';
  }

  /* ---------- cupons ---------- */
  function renderCoupons() {
    const coupons = SB.getCoupons();
    $('couponList').innerHTML = coupons.length ? coupons.map(function (coupon) {
      return '<div class="coupon-row">' +
        '<div class="coupon-info">' +
          '<strong class="mono">' + escapeHTML(coupon.code) + '</strong>' +
          '<span>' + (coupon.type === 'percent' ? coupon.value + '%' : formatEuro(coupon.value)) +
          ' em ' + escapeHTML(SB.couponScopeLabel(coupon)) + '</span>' +
        '</div>' +
        '<button class="stock-toggle danger" type="button" data-remove-coupon="' + coupon.id + '">Remover</button>' +
        '</div>';
    }).join('') : '<p class="hint">Nenhum cupom cadastrado. O cupom é opcional: sem ele, a loja e o balcão vendem pelo valor cheio.</p>';
    renderCouponTargets();
  }

  function renderCouponTargets() {
    const scope = $('couponScope').value;
    const field = $('couponTargetField');
    const select = $('couponTarget');
    if (!field || !select) return;
    field.hidden = scope === 'all';
    if (scope === 'all') { select.innerHTML = ''; return; }
    const keep = select.value;
    if (scope === 'category') {
      select.innerHTML = SB.getCategories(false).map(function (cat) {
        return '<option value="' + escapeHTML(cat) + '">' + escapeHTML(cat) + '</option>';
      }).join('');
    } else {
      select.innerHTML = SB.getProducts().map(function (p) {
        return '<option value="' + p.id + '">' + escapeHTML(p.name) + '</option>';
      }).join('');
    }
    if (keep) select.value = keep;
  }

  /* ---------- clientes ---------- */
  function customerHistoryFor(customer) {
    const wanted = SB.digits(customer.phone);
    return orders.filter(function (o) {
      return o.customer && o.customer.phone && SB.digits(o.customer.phone) === wanted;
    });
  }

  function customerHistoryHTML(history) {
    if (!history.length) {
      return '<p class="customer-history-empty">Nenhuma compra registrada para este telefone ainda.</p>';
    }
    const rows = history.slice(0, 8).map(function (o) {
      const items = (o.items || []).reduce(function (s, i) { return s + (Number(i.qty) || 0); }, 0);
      return '<li>' +
        '<time>' + escapeHTML(dateLabel(o.createdAt)) + '</time>' +
        '<span class="cust-order-id">' + escapeHTML(o.id) + '</span>' +
        '<span class="cust-order-items">' + items + (items === 1 ? ' item' : ' itens') + '</span>' +
        '<b>' + formatEuro(o.total) + '</b>' +
        '<span class="cust-order-status">' + escapeHTML(SB.statusLabel(o.status)) + '</span>' +
        '</li>';
    }).join('');
    const more = history.length > 8
      ? '<p class="customer-history-more">+ ' + (history.length - 8) + ' compra(s) mais antiga(s).</p>'
      : '';
    return '<ul class="customer-history-list">' + rows + '</ul>' + more;
  }

  function renderCustomers() {
    const customers = SB.getCustomers();
    $('customerCount').textContent = customers.length + (customers.length === 1 ? ' cliente' : ' clientes');
    $('customerList').innerHTML = customers.length ? customers.map(function (customer) {
      const phoneDigits = SB.digits(customer.phone);
      const history = customerHistoryFor(customer);
      const ordersCount = history.length;
      const spent = history.reduce(function (sum, o) { return sum + (Number(o.total) || 0); }, 0);
      const hasLocation = typeof customer.lat === 'number' && typeof customer.lng === 'number';
      const progress = SB.loyaltyProgress(customer);
      const pct = Math.round((progress.shown / progress.goal) * 100);

      const loyaltyHTML = progress.enabled
        ? '<div class="customer-loyalty">' +
            '<div class="loyalty-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
            '<p>' + icon('star', 12) + ' ' + (progress.reached
              ? 'Brinde liberado: <strong>' + escapeHTML(progress.gift || '—') + '</strong>'
              : progress.shown + ' de ' + progress.goal + ' compras · faltam <strong>' + progress.remaining + '</strong>' +
                (progress.gift ? ' (' + escapeHTML(progress.gift) + ')' : '')) + '</p>' +
          '</div>'
        : '';

      const firstName = (String(customer.name || '').trim().split(' ')[0]) || 'cliente';
      const followupText = (progress.enabled && !progress.reached)
        ? 'Olá ' + firstName + '! Aqui é da Sabor Brasil. Você já tem ' + progress.shown + ' de ' + progress.goal +
          ' compras no cartão fidelidade — faltam ' + progress.remaining + ' para ganhar ' + (progress.gift || 'o seu brinde') +
          '. Que tal fazer seu pedido esta semana?'
        : 'Olá ' + firstName + '! Aqui é da Sabor Brasil. Obrigado por comprar com a gente!';
      const followupBtn = phoneDigits
        ? '<a class="btn btn-outline btn-sm customer-followup" href="https://wa.me/' + phoneDigits +
          '?text=' + encodeURIComponent(followupText) + '" target="_blank" rel="noopener">' +
          icon('message', 14) + ' Follow-up no WhatsApp</a>'
        : '';

      return '<article class="customer-card">' +
        '<header>' +
          '<span class="account-avatar">' + icon('user', 16) + '</span>' +
          '<div><strong>' + escapeHTML(customer.name) + '</strong>' +
          '<a class="order-phone" href="https://wa.me/' + phoneDigits + '" target="_blank" rel="noopener">' + escapeHTML(customer.phone) + '</a></div>' +
          '<span class="customer-orders mono">' + ordersCount + (ordersCount === 1 ? ' pedido' : ' pedidos') + '</span>' +
        '</header>' +
        '<p class="order-meta">' + icon('pin', 12) + ' ' + escapeHTML(customer.address) + (customer.eircode ? ' · ' + escapeHTML(customer.eircode) : '') + '</p>' +
        (hasLocation
          ? '<p class="order-meta"><a href="https://www.google.com/maps?q=' + customer.lat + ',' + customer.lng + '" target="_blank" rel="noopener">' +
            icon('pin', 12) + ' Localização ' + customer.lat.toFixed(5) + ', ' + customer.lng.toFixed(5) +
            (customer.accuracy ? ' (±' + Math.round(customer.accuracy) + ' m)' : '') + '</a></p>'
          : '<p class="order-meta">Localização não capturada</p>') +
        '<p class="order-meta">Cadastro em ' + new Date(customer.createdAt).toLocaleString('pt-BR') + '</p>' +
        loyaltyHTML +
        '<div class="customer-history">' +
          '<p class="customer-history-head">' + icon('package', 12) + ' Histórico de compras' +
            (ordersCount ? ' <span>· ' + formatEuro(spent) + ' no total</span>' : '') + '</p>' +
          customerHistoryHTML(history) +
          (followupBtn || '') +
        '</div>' +
        '</article>';
    }).join('') : '<p class="hint">Nenhum cliente cadastrado ainda. O cadastro é feito na loja, em "Entrar".</p>';
  }

  /* ---------- fidelidade ---------- */
  function renderLoyalty() {
    const list = $('loyaltyList');
    if (!list) return;
    const settings = SB.getSettings();
    const loyalty = settings.loyalty || {};
    const goal = Math.max(1, parseInt(loyalty.goal, 10) || 5);
    const gift = String(loyalty.gift || '').trim();

    if ($('loyaltySummary')) {
      $('loyaltySummary').innerHTML = loyalty.enabled === false
        ? 'Cartão fidelidade <strong>desligado</strong> — o cliente não vê o cartão na loja.'
        : 'A cada <strong>' + goal + '</strong> compras do mesmo cliente ele ganha: <strong>' + escapeHTML(gift || '—') + '</strong>.';
    }

    const rows = SB.getCustomers().map(function (customer) {
      return { customer: customer, progress: SB.loyaltyProgress(customer) };
    }).sort(function (a, b) {
      return (b.progress.shown - a.progress.shown) || (b.progress.count - a.progress.count);
    });

    list.innerHTML = rows.length ? rows.map(function (row) {
      const p = row.progress;
      const digits = SB.digits(row.customer.phone);
      const pct = Math.round((p.shown / p.goal) * 100);
      return '<div class="loyalty-row">' +
        '<span class="account-avatar">' + icon('user', 15) + '</span>' +
        '<div class="loyalty-info">' +
          '<strong>' + escapeHTML(row.customer.name) + '</strong>' +
          '<span class="loyalty-bar loyalty-bar-inline"><span style="width:' + pct + '%"></span></span>' +
        '</div>' +
        '<span class="loyalty-count">' + p.shown + '/' + p.goal + '</span>' +
        '<span class="loyalty-total">' + p.count + (p.count === 1 ? ' compra' : ' compras') + '</span>' +
        (p.reached
          ? '<span class="loyalty-badge">Brinde liberado</span>'
          : '<span class="loyalty-badge is-off">Faltam ' + p.remaining + '</span>') +
        (digits
          ? '<a class="btn btn-quiet btn-sm" href="https://wa.me/' + digits + '" target="_blank" rel="noopener" aria-label="WhatsApp de ' + escapeHTML(row.customer.name) + '">' + icon('message', 14) + '</a>'
          : '') +
        '</div>';
    }).join('') : '<p class="hint">Nenhum cliente cadastrado ainda. O progresso aparece aqui conforme os clientes compram.</p>';
  }

  /* ---------- upload de imagem (banner / pop-up / produto) ---------- */
  const IMAGE_RULES = {
    maxBytes: 3 * 1024 * 1024,
    maxChars: 1500000,
    types: ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  };
  const IMAGE_KINDS = {
    banner:  { input: 'bannerImage', file: 'bannerImageFile', preview: 'bannerImagePreview', hint: 'bannerHint',      width: 1600, height: 900,  shape: '16:9 (1600×900)' },
    popup:   { input: 'popupImage',  file: 'popupImageFile',  preview: 'popupImagePreview',  hint: 'popupHint',       width: 1600, height: 900,  shape: '16:9 (1600×900)' },
    product: { input: 'prodImage',   file: 'prodImageFile',   preview: 'prodImagePreview',   hint: 'productFormHint', width: 1200, height: 1200, shape: 'quadrado (1200×1200)' },
    /* Logo: encaixe ("contain") em 256×256 com fundo transparente, sem cortar nada. */
    logo:    { input: 'logoImage',   file: 'logoImageFile',   preview: 'logoImagePreview',   hint: 'logoHint',        width: 256,  height: 256,  shape: 'quadrado 256×256, fundo transparente', fit: true }
  };

  function formatBytes(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function cropToDataUrl(image, width, height) {
    const tw = width;
    const th = height;
    const sw = image.naturalWidth || image.width;
    const sh = image.naturalHeight || image.height;
    if (!sw || !sh) throw new Error('imagem sem dimensões');
    const ratio = tw / th;
    let cw = sw, ch = sh, cx = 0, cy = 0;
    if (sw / sh > ratio) { cw = sh * ratio; cx = (sw - cw) / 2; }
    else { ch = sw / ratio; cy = (sh - ch) / 2; }
    const canvas = document.createElement('canvas');
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, cx, cy, cw, ch, 0, 0, tw, th);
    let dataUrl = canvas.toDataURL('image/webp', 0.82);
    if (dataUrl.indexOf('data:image/webp') !== 0) dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const mime = dataUrl.indexOf('data:image/jpeg') === 0 ? 'image/jpeg' : 'image/webp';
    let quality = 0.7;
    while (dataUrl.length > IMAGE_RULES.maxChars && quality >= 0.34) {
      dataUrl = canvas.toDataURL(mime, quality);
      quality -= 0.12;
    }
    if (dataUrl.length > IMAGE_RULES.maxChars) throw new Error('a imagem ficou grande demais mesmo recomprimida');
    return dataUrl;
  }

  function normalizeImage(file, width, height) {
    return new Promise(function (resolve, reject) {
      const objectUrl = URL.createObjectURL(file);
      const finish = function (fn, arg) {
        URL.revokeObjectURL(objectUrl);
        fn(arg);
      };
      const image = new Image();
      image.onload = function () {
        let dataUrl;
        try { dataUrl = cropToDataUrl(image, width, height); }
        catch (err) { finish(reject, err); return; }
        finish(resolve, dataUrl);
      };
      image.onerror = function () { finish(reject, new Error('não consegui ler este arquivo')); };
      image.src = objectUrl;
    });
  }

  /* Encaixe sem corte, centralizado, em fundo transparente (para a logo). */
  function fitToDataUrl(image, size) {
    const sw = image.naturalWidth || image.width;
    const sh = image.naturalHeight || image.height;
    if (!sw || !sh) throw new Error('imagem sem dimensões');
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const scale = Math.min(size / sw, size / sh, 1);
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));
    ctx.drawImage(image, Math.round((size - dw) / 2), Math.round((size - dh) / 2), dw, dh);
    let dataUrl = canvas.toDataURL('image/png');
    let quality = 0.92;
    while (dataUrl.length > IMAGE_RULES.maxChars && quality >= 0.4) {
      dataUrl = canvas.toDataURL('image/webp', quality);
      quality -= 0.12;
    }
    if (dataUrl.length > IMAGE_RULES.maxChars) throw new Error('a imagem ficou grande demais mesmo recomprimida');
    return dataUrl;
  }

  function normalizeImageFit(file, size) {
    return new Promise(function (resolve, reject) {
      const objectUrl = URL.createObjectURL(file);
      const finish = function (fn, arg) {
        URL.revokeObjectURL(objectUrl);
        fn(arg);
      };
      const image = new Image();
      image.onload = function () {
        let dataUrl;
        try { dataUrl = fitToDataUrl(image, size); }
        catch (err) { finish(reject, err); return; }
        finish(resolve, dataUrl);
      };
      image.onerror = function () { finish(reject, new Error('não consegui ler este arquivo')); };
      image.src = objectUrl;
    });
  }

  function renderImagePreview(kind) {
    const cfg = IMAGE_KINDS[kind];
    if (!cfg) return;
    const box = $(cfg.preview);
    const input = $(cfg.input);
    if (!box || !input) return;
    const value = input.value.trim();
    if (!value) { box.hidden = true; box.innerHTML = ''; return; }
    const isUpload = value.indexOf('data:') === 0;
    const meta = isUpload
      ? 'Imagem enviada · ' + (cfg.fit ? 'encaixada (sem corte)' : 'recortada') + ' e salva em ' + cfg.shape + '.'
      : 'Imagem por URL/caminho · ' + escapeHTML(value.length > 64 ? value.slice(0, 61) + '…' : value);
    box.hidden = false;
    box.innerHTML =
      '<img alt="Prévia da imagem" width="' + cfg.width + '" height="' + cfg.height +
      '" decoding="async" src="' + escapeHTML(value) + '">' +
      '<span class="upload-preview-meta">' + meta + '</span>';
  }

  function bindImageUpload(kind) {
    const cfg = IMAGE_KINDS[kind];
    if (!cfg) return;
    const input = $(cfg.input);
    const fileInput = $(cfg.file);
    const uploadBtn = document.querySelector('[data-upload="' + kind + '"]');
    const clearBtn = document.querySelector('[data-upload-clear="' + kind + '"]');
    if (!input) return;

    input.addEventListener('input', function () { renderImagePreview(kind); });
    input.addEventListener('change', function () { renderImagePreview(kind); });

    if (uploadBtn && fileInput) {
      uploadBtn.addEventListener('click', function () { fileInput.click(); });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        renderImagePreview(kind);
        if (kind === 'popup') renderPopupPreview();
        showHint(cfg.hint, 'Imagem removida. Salve para aplicar.');
      });
    }
    if (fileInput) {
      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        if (IMAGE_RULES.types.indexOf(file.type) === -1) {
          showHint(cfg.hint, 'Formato não aceito. Use JPG, PNG, WebP ou AVIF.', true);
          return;
        }
        if (file.size > IMAGE_RULES.maxBytes) {
          showHint(cfg.hint, 'Arquivo de ' + formatBytes(file.size) + ' acima do limite de 3 MB. Comprima e tente de novo.', true);
          return;
        }
        showHint(cfg.hint, (cfg.fit ? 'Preparando a imagem (' + cfg.shape + ')...' : 'Preparando a imagem (recorte ' + cfg.shape + ' + compressão)...'));
        const prepare = cfg.fit ? normalizeImageFit(file, cfg.width) : normalizeImage(file, cfg.width, cfg.height);
        prepare.then(function (dataUrl) {
          input.value = dataUrl;
          renderImagePreview(kind);
          if (kind === 'popup') renderPopupPreview();
          showHint(cfg.hint, 'Imagem pronta em ' + cfg.shape + '. Confira a prévia e clique em salvar.');
        }).catch(function (err) {
          showHint(cfg.hint, 'Não consegui usar esta imagem: ' + (err && err.message ? err.message : 'arquivo inválido') + '.', true);
        });
      });
    }
  }

  /* ---------- vitrine: banner e pop-up ---------- */
  function fillSettingsForms() {
    const settings = SB.getSettings();
    const banner = settings.banner;
    $('bannerEyebrow').value = banner.eyebrow || '';
    $('bannerHeadline').value = banner.headline || '';
    $('bannerCopy').value = banner.copy || '';
    $('bannerCta').value = banner.cta || '';
    $('bannerImage').value = banner.image || '';
    $('bannerVisible').checked = banner.visible !== false;

    const popup = settings.popup;
    $('popupTitleInput').value = popup.title || '';
    $('popupText').value = popup.text || '';
    $('popupImage').value = popup.image || '';
    $('popupButton').value = popup.button || '';
    $('popupLink').value = popup.link || '#catalogo';
    $('popupEnabled').checked = !!popup.enabled;
    $('popupOnce').checked = popup.oncePerSession !== false;

    const logo = settings.logo || {};
    $('logoImage').value = logo.image || '';

    const loyalty = settings.loyalty || {};
    $('loyaltyEnabled').checked = loyalty.enabled !== false;
    $('loyaltyGoal').value = loyalty.goal || 5;
    $('loyaltyGift').value = loyalty.gift || '';

    const whatsapp = settings.whatsapp || {};
    $('waEnabled').checked = whatsapp.enabled !== false;
    $('waNumber').value = whatsapp.number || '';
    $('waFloatEnabled').checked = !!whatsapp.floatEnabled;
    $('waFloatPulse').checked = whatsapp.floatPulse !== false;

    const social = settings.social || {};
    $('socialFacebook').value = social.facebook || '';
    $('socialInstagram').value = social.instagram || '';

    renderImagePreview('banner');
    renderImagePreview('popup');
    renderImagePreview('logo');
    renderPopupPreview();
    renderLoyalty();
  }

  function renderPopupPreview() {
    const title = $('popupTitleInput').value.trim() || 'Título do pop-up';
    const text = $('popupText').value.trim() || 'Mensagem do pop-up';
    const image = $('popupImage').value.trim();
    const button = $('popupButton').value.trim();
    $('popupPreview').innerHTML =
      '<div class="popup-preview-card">' +
        (image ? '<img class="popup-preview-img" alt="" decoding="async" src="' + escapeHTML(image) + '">' : '') +
        '<div class="popup-preview-head"><strong>' + escapeHTML(title) + '</strong>' +
        '<span class="popup-preview-x">' + icon('close', 12) + '</span></div>' +
        '<p>' + escapeHTML(text) + '</p>' +
        (button ? '<span class="popup-preview-btn">' + escapeHTML(button) + '</span>' : '') +
      '</div>';
  }

  /* ---------- cupom / nota ---------- */
  function printCoupon(id) {
    const order = orders.find(function (item) { return item.id === id; });
    if (!order) return;
    openReceipt(order);
  }

  /* ---------- leitor do pinpad (scanner HID) e QR ---------- */
  let pdv = { cart: [], paymentId: null, seller: null, coupon: null, readerOn: false, location: null };
  let scan = { buffer: '', last: 0 };
  let currentReceiptOrder = null;
  let receiptScale = localStorage.getItem('sbm_note_scale') || '1';
  let receiptQrOn = localStorage.getItem('sbm_note_qr') !== 'off';

  function productThumb(product, cls) {
    if (product && product.image) {
      return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + escapeHTML(product.image) +
        '" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.style.visibility=\'hidden\'">';
    }
    const key = product.art || 'arroz';
    const size = PHOTO_SIZES[key] || [300, 300];
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="assets/img/' + key + '.jpg" alt="" width="' +
      size[0] + '" height="' + size[1] + '" loading="lazy" decoding="async" onerror="this.onerror=null;this.style.visibility=\'hidden\'">';
  }

  function kindIcon(kind) {
    return kind === 'cash' ? 'cash' : kind === 'pix' ? 'qr' : kind === 'iban' ? 'wallet' : 'card';
  }

  function productCode(product) { return 'SB-PROD-' + product.id; }

  function searchProducts(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    return SB.getProducts().filter(function (product) {
      if (String(product.id) === q) return true;
      const haystack = (product.name + ' ' + (product.unit || '') + ' ' + (product.category || '')).toLowerCase();
      return haystack.indexOf(q) !== -1;
    }).sort(function (a, b) {
      const ai = a.name.toLowerCase().indexOf(q);
      const bi = b.name.toLowerCase().indexOf(q);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });
  }

  function pdvSubtotal() {
    return pdv.cart.reduce(function (sum, line) { return sum + line.price * line.qty; }, 0);
  }

  /* Desconto do cupom aplicado ao balcão (0 sem cupom). */
  function pdvDiscount() {
    if (!pdv.coupon) return 0;
    const items = pdv.cart.map(function (line) {
      return { id: line.id, category: line.category, price: line.price, qty: line.qty };
    });
    return SB.couponDiscount(pdv.coupon, items);
  }

  function addToPdv(product, qty) {
    if (!product) return;
    const amount = qty || 1;
    const existing = pdv.cart.find(function (line) { return String(line.id) === String(product.id); });
    const nextQty = (existing ? existing.qty : 0) + amount;
    if (!SB.canSell(product, nextQty)) {
      showHint('pdvHint', '"' + product.name + '" está esgotado (estoque ' + stockQty(product) + ').', true);
      return;
    }
    if (existing) existing.qty += amount;
    else pdv.cart.push({
      id: product.id, name: product.name, art: product.art, unit: product.unit,
      category: product.category, price: effectivePrice(product), qty: amount
    });
    renderPdvCart();
    toast(product.name.split(',')[0] + ' no balcão');
  }

  function renderPdvTiles() {
    $('pdvTiles').innerHTML = SB.getProducts().map(function (product) {
      return '<button class="pdv-tile" type="button" data-pdv-add="' + product.id + '">' +
        productThumb(product) +
        '<span class="pdv-tile-name">' + escapeHTML(product.name) + '</span>' +
        '<span class="pdv-tile-meta">' + escapeHTML(product.unit || product.category || '') + '</span>' +
        '<span class="pdv-tile-price">' + formatEuro(effectivePrice(product)) + '</span>' +
        '</button>';
    }).join('');
  }

  function renderPdvPayments() {
    let list = SB.getPayments().filter(function (p) { return p.enabled; });
    if (!list.length) list = SB.getPayments();
    if (!pdv.paymentId || !list.some(function (p) { return p.id === pdv.paymentId; })) {
      pdv.paymentId = list.length ? list[0].id : null;
    }
    $('pdvPayments').innerHTML = list.map(function (payment) {
      return '<button type="button" class="pay-chip" data-pdv-pay="' + payment.id + '" aria-pressed="' +
        (payment.id === pdv.paymentId) + '">' + icon(kindIcon(payment.kind), 13) + ' ' + escapeHTML(payment.label) + '</button>';
    }).join('');
  }

  function renderPdvCart() {
    const lines = pdv.cart;
    $('pdvLines').innerHTML = lines.length ? lines.map(function (line) {
      return '<div class="pdv-line">' + productThumb(line) +
        '<div class="pdv-line-info"><strong>' + escapeHTML(line.name) + '</strong>' +
          '<span>' + formatEuro(line.price) + ' × ' + line.qty + ' = ' + formatEuro(line.price * line.qty) + '</span></div>' +
        '<div class="pdv-line-controls">' +
          '<span class="pdv-qty">' +
            '<button type="button" data-pdv-dec="' + line.id + '" aria-label="Diminuir ' + escapeHTML(line.name) + '">' + icon('minus', 14) + '</button>' +
            '<span>' + line.qty + '</span>' +
            '<button type="button" data-pdv-inc="' + line.id + '" aria-label="Aumentar ' + escapeHTML(line.name) + '">' + icon('plus', 14) + '</button>' +
          '</span>' +
          '<button type="button" class="pdv-line-remove" data-pdv-remove="' + line.id + '" aria-label="Remover ' + escapeHTML(line.name) + '">' + icon('trash', 14) + '</button>' +
        '</div></div>';
    }).join('') : '<p class="hint">Nenhum item ainda. Adicione pela busca, pelo leitor do pinpad ou pela etiqueta QR.</p>';
    const subtotal = pdvSubtotal();
    const discount = pdvDiscount();
    const total = Math.max(0, subtotal - discount);
    $('pdvTotal').textContent = formatEuro(total);
    const discountLine = $('pdvDiscountLine');
    if (discountLine) {
      if (discount > 0) {
        discountLine.hidden = false;
        discountLine.textContent = 'Cupom ' + pdv.coupon.code + ' · desconto de ' + formatEuro(discount);
      } else {
        discountLine.hidden = true;
        discountLine.textContent = '';
      }
    }
    const count = lines.reduce(function (sum, line) { return sum + line.qty; }, 0);
    $('pdvCartCount').textContent = count ? count + (count === 1 ? ' item no pedido.' : ' itens no pedido.') : 'Nenhum item no pedido.';
  }

  /* Vendedor do balcão: senha de 4 dígitos pedida ao escolher/trocar. */
  function renderPdvSeller() {
    const seller = pdv.seller;
    $('pdvSellerName').textContent = seller ? seller.name + ' · ' + seller.shift : 'Nenhum vendedor selecionado';
    $('pdvSellerChange').textContent = seller ? 'Trocar vendedor' : 'Escolher vendedor';
    const select = $('pdvSellerSelect');
    if (!select) return;
    const sellers = SB.getSellers();
    const keep = select.value;
    select.innerHTML = sellers.length
      ? sellers.map(function (s) {
          return '<option value="' + s.id + '">' + escapeHTML(s.name) + ' — ' + escapeHTML(s.shift) + '</option>';
        }).join('')
      : '<option value="">Cadastre um vendedor primeiro</option>';
    if (keep) select.value = keep;
    else if (seller) select.value = seller.id;
  }

  function renderPdvCoupon() {
    const hint = $('pdvCouponHint');
    if (!hint) return;
    hint.hidden = false;
    hint.textContent = pdv.coupon
      ? 'Cupom ativo: ' + SB.couponLabel(pdv.coupon) + '.'
      : 'Cupom é opcional. Sem código, o balcão fecha pelo valor cheio.';
  }

  function renderPdvSuggest(query) {
    const box = $('pdvSuggest');
    const q = String(query || '').trim();
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    const list = searchProducts(q).slice(0, 6);
    box.hidden = false;
    box.innerHTML = list.length ? list.map(function (product, index) {
      return '<button type="button" class="pdv-suggest-item' + (index === 0 ? ' is-active' : '') + '" role="option" data-pdv-suggest="' + product.id + '">' +
        productThumb(product) +
        '<span class="pdv-suggest-info"><strong>' + escapeHTML(product.name) + '</strong><span>' + escapeHTML(product.unit || product.category || '') + '</span></span>' +
        '<span class="pdv-suggest-price">' + formatEuro(effectivePrice(product)) + '</span></button>';
    }).join('') : '<p class="pdv-suggest-empty">Nenhum produto com “' + escapeHTML(q) + '”.</p>';
  }

  function renderPdv() {
    renderPdvTiles();
    renderPdvPayments();
    renderPdvCart();
    renderPdvSeller();
    renderPdvCoupon();
  }

  function scanFeedback(message, isError) {
    const hint = $('pdvScanHint');
    hint.textContent = message;
    hint.style.color = isError ? 'var(--danger)' : 'var(--accent)';
  }

  function commitScan(value) {
    const raw = String(value == null ? '' : value).trim();
    $('pdvScanInput').value = '';
    if (!raw) return;
    const products = SB.getProducts();
    const digitsOnly = raw.replace(/^SB-PROD-/i, '').replace(/^SB[:\-\s]*/i, '').trim();
    let product = null;
    if (/^\d+$/.test(digitsOnly)) {
      product = products.find(function (p) { return String(p.id) === digitsOnly; });
    }
    if (!product) {
      product = products.find(function (p) { return p.name.toLowerCase() === raw.toLowerCase(); });
    }
    if (!product) {
      const matches = searchProducts(raw.toLowerCase());
      if (matches.length === 1) product = matches[0];
      else if (matches.length > 1) {
        $('pdvSearch').value = raw;
        renderPdvSuggest(raw);
        scanFeedback('Vários produtos com “' + raw + '”. Escolha na prévia.', true);
        return;
      }
    }
    if (!product) { scanFeedback('Código não encontrado: ' + raw, true); return; }
    addToPdv(product, 1);
    scanFeedback('✓ ' + product.name.split(',')[0] + ' · ' + formatEuro(effectivePrice(product)), false);
    if (pdv.readerOn) focusScan();
  }

  function focusScan() {
    const input = $('pdvScanInput');
    if (input) { try { input.focus(); } catch (error) { /* foco é opcional */ } }
  }

  function armReader(on) {
    pdv.readerOn = on;
    const button = $('pdvReaderBtn');
    button.setAttribute('aria-pressed', String(on));
    button.innerHTML = icon(on ? 'check' : 'qr', 14) + (on ? ' Leitor ligado' : ' Ligar leitor');
    document.querySelector('.pdv-scan').classList.toggle('is-armed', on);
    if (on) {
      scanFeedback('Leitor ligado. Passe o pinpad ou escaneie o QR — cada leitura entra no carrinho.', false);
      focusScan();
    } else {
      $('pdvScanHint').textContent = 'Leitor desligado. Ligue para capturar a leitura do pinpad.';
      $('pdvScanHint').style.color = '';
    }
  }

  function registerPdvCustomer(customer) {
    if (!customer || !customer.phone) return;
    const list = SB.getCustomers();
    if (list.some(function (c) { return SB.digits(c.phone) === SB.digits(customer.phone); })) return;
    list.unshift({
      id: SB.newId('cli'), name: customer.name, phone: customer.phone, address: customer.address,
      eircode: customer.eircode, lat: customer.lat, lng: customer.lng, accuracy: customer.accuracy,
      createdAt: new Date().toISOString()
    });
    writeJSON(STORAGE.customers, list.slice(0, 200));
  }

  function resetPdv() {
    pdv.cart = [];
    pdv.location = null;
    pdv.coupon = null;
    ['pdvName', 'pdvPhone', 'pdvEircode', 'pdvAddress', 'pdvNote', 'pdvSearch', 'pdvCoupon'].forEach(function (id) {
      const el = $(id); if (el) el.value = '';
    });
    $('pdvSuggest').hidden = true;
    renderPdvCart();
    renderPdvCoupon();
    if (pdv.readerOn) focusScan();
  }

  function finalizePdv() {
    if (!pdv.cart.length) { showHint('pdvHint', 'Adicione ao menos um produto ao balcão.', true); return; }
    const session = SB.currentCashSession();
    if (!session) { showHint('pdvHint', 'Abra o caixa do turno na aba Caixa antes de fechar uma venda no balcão.', true); return; }
    if (!pdv.seller) { showHint('pdvHint', 'Escolha o vendedor e confirme a senha de 4 dígitos antes de fechar.', true); return; }
    const products = SB.getProducts();
    const shortage = pdv.cart.find(function (line) {
      const product = products.find(function (p) { return String(p.id) === String(line.id); });
      return product && !SB.canSell(product, line.qty);
    });
    if (shortage) { showHint('pdvHint', 'Estoque insuficiente para "' + shortage.name + '". Ajuste a quantidade.', true); return; }
    const payList = SB.getPayments();
    const pay = payList.find(function (p) { return p.id === pdv.paymentId; }) || { id: '', label: 'Dinheiro', kind: 'cash' };
    const seller = pdv.seller;
    const delivery = $('pdvDelivery').value;
    const deliveryLabel = delivery === 'motoboy' ? 'Motoboy — Dublin'
      : delivery === 'anpost' ? 'An Post — toda a Irlanda' : 'Retirada no balcão — Dublin 1';
    const subtotal = pdvSubtotal();
    const shipping = delivery === 'motoboy' ? (subtotal >= STORE.freeShippingThreshold ? 0 : STORE.dublinShippingFee)
      : delivery === 'anpost' ? STORE.anpostShippingFee : 0;
    const discount = pdvDiscount();
    const total = Math.max(0, subtotal + shipping - discount);
    const order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      status: 'concluido',
      channel: 'PDV balcão',
      payment: pay.label + ' (balcão)',
      paymentMethod: pay.label,
      paymentKind: pay.kind,
      paymentStatus: pay.kind === 'cash' ? 'A combinar' : 'PAGO',
      items: pdv.cart.map(function (line) {
        return { id: line.id, name: line.name, category: line.category, qty: line.qty, price: line.price };
      }),
      subtotal: subtotal,
      shipping: shipping,
      discount: discount,
      coupon: pdv.coupon ? pdv.coupon.code : '',
      total: total,
      delivery: deliveryLabel,
      seller: seller.name,
      sellerId: seller.id,
      cashSessionId: session.id,
      note: $('pdvNote').value.trim(),
      customer: {
        name: $('pdvName').value.trim() || 'Consumidor final',
        phone: $('pdvPhone').value.trim(),
        eircode: $('pdvEircode').value.trim().toUpperCase(),
        address: $('pdvAddress').value.trim() || STORE.address,
        lat: pdv.location ? pdv.location.lat : null,
        lng: pdv.location ? pdv.location.lng : null,
        accuracy: pdv.location ? pdv.location.accuracy : null
      }
    };
    orders.unshift(order);
    saveOrders();
    registerPdvCustomer(order.customer);
    /* baixa de estoque dos itens vendidos */
    pdv.cart.forEach(function (line) { SB.takeStock(line.id, line.qty); });
    /* lança a venda como entrada no turno do caixa aberto */
    SB.addCashEntry({
      type: 'in',
      amount: total,
      methodId: pay.id,
      sellerId: seller.id,
      sellerName: seller.name,
      shift: seller.shift,
      note: 'Venda ' + order.id + (pdv.coupon ? ' · cupom ' + pdv.coupon.code : '')
    });
    render();
    showHint('pdvHint', 'Pedido ' + order.id + ' criado no balcão (' + order.items.length + ' itens).');
    toast('Pedido do balcão ' + order.id);
    if ($('pdvPrint').checked) openReceipt(order);
    resetPdv();
  }

  /* ---------- nota térmica e etiquetas QR ---------- */
  function mapsLink(order) {
    const customer = order.customer || {};
    if (typeof customer.lat === 'number' && typeof customer.lng === 'number') {
      return 'https://www.google.com/maps?q=' + customer.lat + ',' + customer.lng;
    }
    const query = [customer.address, customer.eircode, STORE.location].filter(Boolean).join(', ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query || STORE.address);
  }

  function receiptHTML(order) {
    const person = order.customer || {};
    const items = (order.items || []).map(function (item) {
      return '<li><span>' + item.qty + '× ' + escapeHTML(item.name) + '</span><span>' + formatEuro(item.price * item.qty) + '</span></li>';
    }).join('');
    const hasCoords = typeof person.lat === 'number' && typeof person.lng === 'number';
    let html = '';
    html += '<h1>' + escapeHTML(STORE.name) + '</h1>';
    html += '<p class="receipt-store">' + escapeHTML(STORE.address) + ' · ' + escapeHTML(STORE.eircode) + '<br>' + escapeHTML(STORE.location) + '</p>';
    html += '<div class="line"></div>';
    html += '<div class="row"><span>Pedido</span><span>' + escapeHTML(order.id) + '</span></div>';
    html += '<div class="row"><span>Data</span><span>' + dateLabel(order.createdAt) + '</span></div>';
    if (order.channel) html += '<div class="row"><span>Canal</span><span>' + escapeHTML(order.channel) + '</span></div>';
    if (order.seller) html += '<div class="row"><span>Vendedor</span><span>' + escapeHTML(order.seller) + '</span></div>';
    html += '<div class="line"></div>';
    html += '<div class="row"><span>Cliente</span><span>' + escapeHTML(person.name || 'Consumidor final') + '</span></div>';
    html += '<div class="row"><span>Telefone</span><span>' + escapeHTML(person.phone || '—') + '</span></div>';
    html += '<div class="row"><span>Endereço</span><span>' + escapeHTML(person.address || '—') + '</span></div>';
    if (person.eircode) html += '<div class="row"><span>Eircode</span><span>' + escapeHTML(person.eircode) + '</span></div>';
    html += '<div class="row"><span>Entrega</span><span>' + escapeHTML(order.delivery || '—') + '</span></div>';
    if (order.note) html += '<div class="row"><span>Obs.</span><span>' + escapeHTML(order.note) + '</span></div>';
    html += '<div class="line"></div>';
    html += '<ul class="items">' + items + '</ul>';
    html += '<div class="line"></div>';
    html += '<div class="row"><span>Subtotal</span><span>' + formatEuro(order.subtotal) + '</span></div>';
    html += '<div class="row"><span>Entrega</span><span>' + (order.shipping === 0 ? 'Grátis' : formatEuro(order.shipping)) + '</span></div>';
    if (order.discount > 0) {
      html += '<div class="row"><span>Cupom ' + escapeHTML(order.coupon || '') + '</span><span>− ' + formatEuro(order.discount) + '</span></div>';
    }
    html += '<div class="row total"><span>TOTAL</span><span>' + formatEuro(order.total) + '</span></div>';
    html += '<div class="line"></div>';
    html += '<div class="row"><span>Pagamento</span><span>' + escapeHTML(order.payment || order.paymentStatus || '—') + '</span></div>';
    if (receiptQrOn) {
      html += '<figure class="receipt-qr">' + SBQR.svg(mapsLink(order), { size: 132, margin: 2, label: 'Rota da entrega' }) +
        '<figcaption>' + (hasCoords ? 'Rota pelo GPS capturado' : 'Rota pelo endereço informado') + ' — aponte a câmera do motoboy</figcaption></figure>';
    }
    html += '<p class="receipt-foot">Documento demonstrativo. Sem valor fiscal.</p>';
    return html;
  }

  function renderReceiptPreview() {
    if (!currentReceiptOrder) return;
    const paper = $('receiptPreview');
    paper.style.setProperty('--note-scale', receiptScale);
    paper.innerHTML = receiptHTML(currentReceiptOrder);
  }

  function openReceipt(order) {
    currentReceiptOrder = order;
    renderReceiptPreview();
    const modal = $('receiptModal');
    if (modal && !modal.open) modal.showModal();
  }

  function ensurePrintPage(size, margin) {
    let style = document.getElementById('sbPrintPage');
    if (!style) {
      style = document.createElement('style');
      style.id = 'sbPrintPage';
      document.head.appendChild(style);
    }
    style.textContent = '@page { size: ' + size + '; margin: ' + margin + '; }';
  }

  function printMode(mode) {
    document.body.classList.remove('print-receipt', 'print-labels');
    document.body.classList.add(mode);
  }

  function clearPrintMode() {
    document.body.classList.remove('print-receipt', 'print-labels');
  }

  function printReceipt() {
    if (!currentReceiptOrder) return;
    ensurePrintPage('80mm auto', '3mm');
    $('couponPrint').innerHTML = '<div class="receipt-paper" style="--note-scale:' + receiptScale + '">' + receiptHTML(currentReceiptOrder) + '</div>';
    printMode('print-receipt');
    window.print();
  }

  /* Etiquetas 4×4 cm: descrição + QR + preço. O papel é A4 por padrão, com
     opção personalizada (mm) para outras impressoras. */
  let labelPaper = localStorage.getItem('sbm_label_paper') || 'a4';
  let labelPaperW = parseFloat(localStorage.getItem('sbm_label_paper_w')) || 100;
  let labelPaperH = parseFloat(localStorage.getItem('sbm_label_paper_h')) || 150;

  function labelCard(product) {
    return '<div class="label-card">' +
      '<span class="label-name">' + escapeHTML(product.name) + '</span>' +
      '<span class="label-qr">' + SBQR.svg(productCode(product), { size: 200, margin: 1, label: 'QR de ' + product.name }) + '</span>' +
      '<span class="label-foot">' +
        '<span class="label-price">' + formatEuro(effectivePrice(product)) + (product.unit ? ' · ' + escapeHTML(product.unit) : '') + '</span>' +
        '<span class="label-code">' + productCode(product) + '</span>' +
      '</span>' +
    '</div>';
  }

  function openLabels(ids) {
    const wanted = (ids || []).map(String);
    const products = SB.getProducts().filter(function (product) { return wanted.indexOf(String(product.id)) !== -1; });
    if (!products.length) return;
    $('labelTitle').textContent = products.length === 1 ? 'Etiqueta QR' : 'Etiquetas QR (' + products.length + ')';
    $('labelPreview').innerHTML = products.map(labelCard).join('');
    const modal = $('labelModal');
    if (modal && !modal.open) modal.showModal();
  }

  function labelPaperSize() {
    if (labelPaper === 'custom') {
      return labelPaperW + 'mm ' + labelPaperH + 'mm';
    }
    return 'A4';
  }

  function syncLabelPaperFields() {
    const select = $('labelPaper');
    if (!select) return;
    select.value = labelPaper;
    $('labelPaperW').value = labelPaperW;
    $('labelPaperH').value = labelPaperH;
    $('labelCustomWrap').hidden = labelPaper !== 'custom';
  }

  function bindLabelPaper() {
    const select = $('labelPaper');
    if (!select) return;
    syncLabelPaperFields();
    select.addEventListener('change', function () {
      labelPaper = select.value;
      localStorage.setItem('sbm_label_paper', labelPaper);
      syncLabelPaperFields();
    });
    $('labelPaperW').addEventListener('change', function () {
      labelPaperW = Math.max(40, Math.min(1000, parseFloat($('labelPaperW').value) || 100));
      localStorage.setItem('sbm_label_paper_w', labelPaperW);
      syncLabelPaperFields();
    });
    $('labelPaperH').addEventListener('change', function () {
      labelPaperH = Math.max(40, Math.min(1000, parseFloat($('labelPaperH').value) || 150));
      localStorage.setItem('sbm_label_paper_h', labelPaperH);
      syncLabelPaperFields();
    });
  }

  function printLabels() {
    ensurePrintPage(labelPaperSize(), '5mm');
    $('labelPrint').innerHTML = $('labelPreview').innerHTML;
    printMode('print-labels');
    window.print();
  }

  function receiptText(order) {
    const person = order.customer || {};
    const lines = (order.items || []).map(function (item) {
      return '• ' + item.qty + 'x ' + item.name + ' — ' + formatEuro(item.price * item.qty);
    }).join('\n');
    return STORE.name + '\n' + STORE.address + ' · ' + STORE.eircode + '\n' +
      'Pedido: ' + order.id + '\nCliente: ' + (person.name || '—') + '\nTelefone: ' + (person.phone || '—') +
      '\nEndereço: ' + (person.address || '—') + (person.eircode ? ' · ' + person.eircode : '') +
      '\nEntrega: ' + (order.delivery || '—') + '\nPagamento: ' + (order.payment || order.paymentStatus || '—') +
      (order.discount > 0 ? '\nCupom ' + order.coupon + ': − ' + formatEuro(order.discount) : '') +
      '\n' + lines + '\nTotal: ' + formatEuro(order.total) + '\nRota: ' + mapsLink(order);
  }

  function render() {
    renderOrders();
    renderProducts();
    renderCategories();
    renderPayments();
    renderSellers();
    renderCash();
    renderCoupons();
    renderCustomers();
    renderLoyalty();
    renderPdv();
  }

  function updateSoundButton() {
    $('soundBtn').innerHTML = icon('bell', 15) + ' ' + (soundOn ? 'Campainha ligada' : 'Campainha muda');
    $('soundBtn').setAttribute('aria-pressed', String(soundOn));
  }

  function bind() {
    $('loginForm').addEventListener('submit', function (event) {
      event.preventDefault();
      if ($('loginPassword').value.trim() !== 'demo') { $('loginError').hidden = false; return; }
      $('loginError').hidden = true;
      sessionStorage.setItem(STORAGE.session, 'demo');
      ensureAudio();
      showApp();
    });
    /* Qualquer clique/tecla no painel libera o áudio do navegador para a campainha. */
    document.addEventListener('pointerdown', unlockAudio, { once: false });
    document.addEventListener('keydown', unlockAudio, { once: false });
    $('logoutBtn').addEventListener('click', logout);
    $('simulateBtn').addEventListener('click', simulateOrder);
    $('simulateBtn').addEventListener('click', unlockAudio);
    $('alertBell').addEventListener('click', unlockAudio);
    $('alertBell').addEventListener('click', function () { setTab('pedidos'); });
    $('soundBtn').addEventListener('click', function () {
      soundOn = !soundOn;
      localStorage.setItem('sbm_sound', soundOn ? 'on' : 'off');
      updateSoundButton();
      toast(soundOn ? 'Campainha ativada' : 'Campainha silenciada');
    });

    $('adminTabs').addEventListener('click', function (event) {
      const button = event.target.closest('[data-tab]');
      if (button) setTab(button.dataset.tab);
    });
    document.addEventListener('click', function (event) {
      const goto = event.target.closest('[data-goto-tab]');
      if (goto) setTab(goto.dataset.gotoTab);
    });

    /* PDV de balcão */
    function bumpPdv(id, delta) {
      const line = pdv.cart.find(function (l) { return String(l.id) === String(id); });
      if (!line) return;
      line.qty = Math.max(1, line.qty + delta);
      renderPdvCart();
    }
    $('pdvTiles').addEventListener('click', function (event) {
      const tile = event.target.closest('[data-pdv-add]');
      if (!tile) return;
      const product = getProduct(tile.dataset.pdvAdd);
      if (product) addToPdv(product, 1);
    });
    $('pdvSearch').addEventListener('input', function () { renderPdvSuggest($('pdvSearch').value); });
    $('pdvSearch').addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { $('pdvSuggest').hidden = true; return; }
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const matches = searchProducts($('pdvSearch').value);
      if (matches.length) { addToPdv(matches[0], 1); $('pdvSearch').value = ''; renderPdvSuggest(''); }
    });
    $('pdvSuggest').addEventListener('click', function (event) {
      const item = event.target.closest('[data-pdv-suggest]');
      if (!item) return;
      const product = getProduct(item.dataset.pdvSuggest);
      if (product) addToPdv(product, 1);
      $('pdvSearch').value = '';
      renderPdvSuggest('');
    });
    $('pdvLines').addEventListener('click', function (event) {
      const inc = event.target.closest('[data-pdv-inc]');
      if (inc) { bumpPdv(inc.dataset.pdvInc, 1); return; }
      const dec = event.target.closest('[data-pdv-dec]');
      if (dec) { bumpPdv(dec.dataset.pdvDec, -1); return; }
      const remove = event.target.closest('[data-pdv-remove]');
      if (remove) {
        pdv.cart = pdv.cart.filter(function (l) { return String(l.id) !== String(remove.dataset.pdvRemove); });
        renderPdvCart();
      }
    });
    $('pdvClear').addEventListener('click', function () {
      if (!pdv.cart.length) { toast('O carrinho do balcão já está vazio'); return; }
      resetPdv();
      showHint('pdvHint', '');
      toast('Carrinho do balcão limpo');
    });
    $('pdvReaderBtn').addEventListener('click', function () { armReader(!pdv.readerOn); });
    $('pdvScanAdd').addEventListener('click', function () { commitScan($('pdvScanInput').value); });
    $('pdvScanInput').addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      commitScan($('pdvScanInput').value);
    });
    $('pdvPayments').addEventListener('click', function (event) {
      const chip = event.target.closest('[data-pdv-pay]');
      if (!chip) return;
      pdv.paymentId = chip.dataset.pdvPay;
      renderPdvPayments();
    });
    $('pdvLocate').addEventListener('click', function () {
      if (!navigator.geolocation) { showHint('pdvHint', 'Este navegador não expõe a localização.', true); return; }
      showHint('pdvHint', 'Buscando a localização para a rota…');
      navigator.geolocation.getCurrentPosition(function (position) {
        pdv.location = { lat: position.coords.latitude, lng: position.coords.longitude, accuracy: position.coords.accuracy };
        showHint('pdvHint', 'Localização capturada para o QR da rota.');
      }, function () {
        showHint('pdvHint', 'Localização não autorizada. A nota usa o endereço informado.', true);
      }, { enableHighAccuracy: true, timeout: 8000 });
    });
    $('pdvFinish').addEventListener('click', finalizePdv);

    /* vendedor do balcão (senha de 4 dígitos) e cupom */
    $('pdvSellerChange').addEventListener('click', function () {
      const box = $('pdvPinBox');
      box.hidden = !box.hidden;
      if (!box.hidden) {
        renderPdvSeller();
        $('pdvSellerPin').value = '';
        showHint('pdvSellerHint', 'Escolha o vendedor e digite a senha de 4 dígitos.');
        try { $('pdvSellerPin').focus(); } catch (error) { /* foco é opcional */ }
      }
    });
    $('pdvSellerConfirm').addEventListener('click', function () {
      const result = SB.checkSellerPin($('pdvSellerSelect').value, $('pdvSellerPin').value);
      if (!result.ok) { showHint('pdvSellerHint', result.error, true); return; }
      pdv.seller = { id: result.seller.id, name: result.seller.name, shift: result.seller.shift };
      $('pdvSellerPin').value = '';
      $('pdvPinBox').hidden = true;
      renderPdvSeller();
      showHint('pdvSellerHint', 'Vendedor ' + result.seller.name + ' confirmado para o balcão.');
      toast('Vendedor do balcão: ' + result.seller.name);
    });
    $('pdvSellerCancel').addEventListener('click', function () {
      $('pdvSellerPin').value = '';
      $('pdvPinBox').hidden = true;
    });
    $('pdvSellerPin').addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      $('pdvSellerConfirm').click();
    });
    $('pdvCouponApply').addEventListener('click', function () {
      const coupon = SB.findCoupon($('pdvCoupon').value);
      if (!coupon) {
        showHint('pdvCouponHint', 'Cupom não encontrado: ' + $('pdvCoupon').value.trim().toUpperCase() + '.', true);
        return;
      }
      pdv.coupon = coupon;
      renderPdvCart();
      renderPdvCoupon();
      showHint('pdvCouponHint', 'Cupom aplicado: ' + SB.couponLabel(coupon) + '.');
      toast('Cupom aplicado no balcão');
    });
    $('pdvCouponClear').addEventListener('click', function () {
      pdv.coupon = null;
      $('pdvCoupon').value = '';
      renderPdvCart();
      renderPdvCoupon();
      toast('Cupom removido do balcão');
    });

    /* Leitura global do pinpad quando o leitor está ligado e fora de um campo */
    document.addEventListener('keydown', function (event) {
      if (!pdv.readerOn || activeTab !== 'pdv') return;
      const target = event.target;
      const tagName = (target && target.tagName ? target.tagName : '').toLowerCase();
      const isEditor = tagName === 'input' || tagName === 'textarea' || tagName === 'select' || (target && target.isContentEditable);
      if (event.key === 'Enter') {
        if (isEditor) return;
        if (scan.buffer.length >= 3) { event.preventDefault(); commitScan(scan.buffer); }
        scan.buffer = '';
        return;
      }
      if (event.key.length !== 1) return;
      if (isEditor) { scan.buffer = ''; return; }
      const now = performance.now();
      if (now - scan.last > 80) scan.buffer = '';
      scan.last = now;
      scan.buffer += event.key;
    });

    /* Nota térmica */
    $('receiptScale').addEventListener('change', function () {
      receiptScale = $('receiptScale').value;
      localStorage.setItem('sbm_note_scale', receiptScale);
      renderReceiptPreview();
    });
    $('receiptQr').addEventListener('change', function () {
      receiptQrOn = $('receiptQr').checked;
      localStorage.setItem('sbm_note_qr', receiptQrOn ? 'on' : 'off');
      renderReceiptPreview();
    });
    $('receiptPrint').addEventListener('click', printReceipt);
    $('receiptCopy').addEventListener('click', function () {
      if (currentReceiptOrder) copyText(receiptText(currentReceiptOrder));
    });
    ['receiptClose', 'receiptClose2'].forEach(function (id) {
      $(id).addEventListener('click', function () { $('receiptModal').close(); });
    });

    /* Etiquetas QR */
    $('labelsAllBtn').addEventListener('click', function () {
      openLabels(SB.getProducts().map(function (p) { return p.id; }));
    });
    $('labelPrintBtn').addEventListener('click', printLabels);
    ['labelClose', 'labelClose2'].forEach(function (id) {
      $(id).addEventListener('click', function () { $('labelModal').close(); });
    });
    bindLabelPaper();
    window.addEventListener('afterprint', clearPrintMode);

    /* pedidos */
    $('kanban').addEventListener('click', function (event) {
      const advanceButton = event.target.closest('[data-advance]');
      if (advanceButton) { advance(advanceButton.dataset.advance); return; }
      const notifyButton = event.target.closest('[data-notify]');
      if (notifyButton) { notifyWhatsapp(notifyButton.dataset.notify); return; }
      const couponButton = event.target.closest('[data-coupon]');
      if (couponButton) printCoupon(couponButton.dataset.coupon);
    });

    /* produtos */
    $('productForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const name = $('prodName').value.trim();
      const price = Number($('prodPrice').value);
      if (!name || !(price >= 0)) { showHint('productFormHint', 'Informe nome e preço válidos.', true); return; }
      if (SB.getProducts().some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); })) {
        showHint('productFormHint', 'Já existe um produto com esse nome.', true); return;
      }
      let product;
      try {
        product = SB.addProduct({
          name: name,
          category: $('prodCategory').value,
          price: price,
          unit: $('prodUnit').value,
          badge: $('prodBadge').value,
          art: $('prodArt').value,
          image: $('prodImage').value.trim()
        });
      } catch (error) {
        showHint('productFormHint', 'Não consegui salvar: o armazenamento do navegador encheu. Use uma imagem por URL ou menor.', true);
        return;
      }
      const stockValue = $('prodStock').value.trim();
      try {
        SB.setStock(product.id, stockValue === '' ? null : stockValue);
      } catch (error) {
        showHint('productFormHint', 'Produto salvo, mas não consegui gravar o estoque: armazenamento cheio.', true);
      }
      $('productForm').reset();
      renderProducts();
      showHint('productFormHint', 'Produto "' + product.name + '" cadastrado. Ele já aparece na loja.');
      toast('Produto cadastrado');
    });

    $('productRows').addEventListener('change', function (event) {
      const priceInput = event.target.closest('[data-price]');
      if (priceInput) {
        const prices = readJSON(STORAGE.prices, {});
        prices[priceInput.dataset.price] = Math.max(0, Number(priceInput.value) || 0);
        writeJSON(STORAGE.prices, prices);
        toast('Preço atualizado neste navegador');
        return;
      }
      const stockInput = event.target.closest('[data-stock-qty]');
      if (stockInput) {
        const raw = stockInput.value.trim();
        SB.setStock(stockInput.dataset.stockQty, raw === '' ? null : raw);
        renderProducts();
        toast(raw === '' ? 'Estoque sem controle' : 'Estoque atualizado: ' + Math.max(0, Math.floor(Number(raw) || 0)) + ' unt.');
      }
    });
    $('productRows').addEventListener('click', function (event) {
      const removeButton = event.target.closest('[data-remove-product]');
      if (removeButton) {
        SB.removeProduct(removeButton.dataset.removeProduct);
        renderProducts();
        toast('Produto removido');
        return;
      }
      const labelButton = event.target.closest('[data-label]');
      if (labelButton) openLabels([labelButton.dataset.label]);
    });
    $('resetCatalog').addEventListener('click', function () {
      localStorage.removeItem(STORAGE.prices);
      localStorage.removeItem(STORAGE.stock);
      render(); toast('Catálogo restaurado');
    });

    /* categorias */
    $('categoryForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const result = SB.addCategory($('catName').value);
      if (!result.ok) { showHint('categoryHint', result.error, true); return; }
      $('categoryForm').reset();
      renderCategories(); renderProductForm();
      showHint('categoryHint', 'Categoria "' + result.category + '" cadastrada. Já aparece na loja.');
      toast('Categoria cadastrada');
    });
    $('categoryList').addEventListener('click', function (event) {
      const button = event.target.closest('[data-remove-category]');
      if (!button) return;
      SB.removeCategory(button.dataset.removeCategory);
      renderCategories(); renderProductForm();
      toast('Categoria removida');
    });

    /* pagamentos */
    $('paymentForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const result = SB.addPayment({ label: $('payLabel').value, kind: $('payKind').value });
      if (!result.ok) { showHint('paymentHint', result.error, true); return; }
      $('paymentForm').reset();
      renderPayments(); renderCash();
      showHint('paymentHint', 'Forma de pagamento "' + result.payment.label + '" cadastrada.');
      toast('Forma de pagamento cadastrada');
    });
    $('paymentList').addEventListener('change', function (event) {
      const enabled = event.target.closest('[data-pay-enabled]');
      const panel = event.target.closest('[data-pay-panel]');
      if (!enabled && !panel) return;
      const list = SB.getPayments();
      const id = (enabled || panel).dataset.payEnabled || (enabled || panel).dataset.payPanel;
      const target = list.find(function (p) { return p.id === id; });
      if (!target) return;
      if (enabled) target.enabled = enabled.checked;
      if (panel) target.showPanel = panel.checked;
      SB.savePayments(list);
      renderCash();
      toast('Forma de pagamento atualizada');
    });
    $('paymentList').addEventListener('click', function (event) {
      const button = event.target.closest('[data-remove-payment]');
      if (!button) return;
      const result = SB.removePayment(button.dataset.removePayment);
      if (!result.ok) { toast(result.error); return; }
      renderPayments(); renderCash();
      toast('Forma de pagamento removida');
    });
    $('dashPayFilter').addEventListener('click', function (event) {
      const button = event.target.closest('[data-dash-pay]');
      if (!button) return;
      const id = button.dataset.dashPay;
      if (dashHidden.indexOf(id) === -1) dashHidden.push(id);
      else dashHidden = dashHidden.filter(function (x) { return x !== id; });
      writeJSON('sbm_dash_hidden', dashHidden);
      renderCash();
    });

    /* vitrine */
    $('bannerForm').addEventListener('submit', function (event) {
      event.preventDefault();
      try {
        SB.saveSettings({
          banner: {
            eyebrow: $('bannerEyebrow').value.trim(),
            headline: $('bannerHeadline').value.trim(),
            copy: $('bannerCopy').value.trim(),
            cta: $('bannerCta').value.trim(),
            image: $('bannerImage').value.trim(),
            visible: $('bannerVisible').checked
          }
        });
      } catch (error) {
        showHint('bannerHint', 'Não consegui salvar: o armazenamento do navegador encheu. Use uma imagem menor ou uma URL.', true);
        return;
      }
      showHint('bannerHint', 'Banner salvo. Recarregue a loja para ver a alteração.');
      toast('Banner atualizado');
    });
    $('popupForm').addEventListener('submit', function (event) {
      event.preventDefault();
      try {
        SB.saveSettings({
          popup: {
            enabled: $('popupEnabled').checked,
            title: $('popupTitleInput').value.trim(),
            text: $('popupText').value.trim(),
            image: $('popupImage').value.trim(),
            button: $('popupButton').value.trim(),
            link: $('popupLink').value.trim() || '#catalogo',
            oncePerSession: $('popupOnce').checked
          }
        });
      } catch (error) {
        showHint('popupHint', 'Não consegui salvar: o armazenamento do navegador encheu. Use uma imagem menor ou uma URL.', true);
        return;
      }
      renderPopupPreview();
      showHint('popupHint', 'Pop-up salvo. Recarregue a loja para ver a alteração.');
      toast('Pop-up atualizado');
    });
    ['popupTitleInput', 'popupText', 'popupButton', 'popupImage'].forEach(function (id) {
      $(id).addEventListener('input', renderPopupPreview);
    });
    bindImageUpload('banner');
    bindImageUpload('popup');

    /* logo da loja */
    if ($('logoForm')) {
      $('logoForm').addEventListener('submit', function (event) {
        event.preventDefault();
        const image = $('logoImage').value.trim();
        try {
          SB.saveSettings({ logo: { image: image } });
        } catch (error) {
          showHint('logoHint', 'Não consegui salvar: o armazenamento do navegador encheu. Use uma imagem menor ou uma URL.', true);
          return;
        }
        showHint('logoHint', image
          ? 'Logo salva. Recarregue a loja para ver a alteração.'
          : 'Logo removida. A loja volta a usar a marca padrão (ícone + nome).');
        toast(image ? 'Logo atualizada' : 'Logo removida');
      });
      bindImageUpload('logo');
    }

    /* cartão fidelidade */
    if ($('loyaltyForm')) {
      $('loyaltyForm').addEventListener('submit', function (event) {
        event.preventDefault();
        const goal = Math.max(1, Math.min(100, parseInt($('loyaltyGoal').value, 10) || 5));
        const gift = $('loyaltyGift').value.trim();
        if ($('loyaltyEnabled').checked && !gift) {
          showHint('loyaltyHint', 'Descreva o brinde que o cliente ganha (ex.: "Um pão de queijo grátis").', true);
          return;
        }
        SB.saveSettings({
          loyalty: {
            enabled: $('loyaltyEnabled').checked,
            goal: goal,
            gift: gift
          }
        });
        $('loyaltyGoal').value = goal;
        renderLoyalty();
        showHint('loyaltyHint', 'Fidelidade salva: a cada ' + goal + ' compras o cliente ganha "' + gift + '".');
        toast('Fidelidade atualizada');
      });
    }

    /* WhatsApp: checkout pelo zap, número e botão flutuante da loja */
    if ($('whatsappForm')) {
      $('whatsappForm').addEventListener('submit', function (event) {
        event.preventDefault();
        const number = $('waNumber').value.replace(/[^\d+]/g, '');
        SB.saveSettings({
          whatsapp: {
            enabled: $('waEnabled').checked,
            number: number,
            floatEnabled: $('waFloatEnabled').checked,
            floatPulse: $('waFloatPulse').checked
          }
        });
        $('waNumber').value = number;
        showHint('whatsappHint', 'WhatsApp salvo. Recarregue a loja para ver a alteração.');
        toast('WhatsApp atualizado');
      });
    }

    /* redes sociais no rodapé da loja */
    if ($('socialForm')) {
      $('socialForm').addEventListener('submit', function (event) {
        event.preventDefault();
        function normalizeSocial(value, host) {
          let v = (value || '').trim();
          if (!v) return '';
          if (/^https?:\/\//i.test(v)) return v;
          if (/^www\./i.test(v)) return 'https://' + v;
          v = v.replace(/^@/, '').replace(/^\/+/, '');
          if (v.toLowerCase().indexOf(host) === 0) return 'https://' + v;
          return 'https://www.' + host + '/' + v;
        }
        const facebook = normalizeSocial($('socialFacebook').value, 'facebook.com');
        const instagram = normalizeSocial($('socialInstagram').value, 'instagram.com');
        SB.saveSettings({ social: { facebook: facebook, instagram: instagram } });
        $('socialFacebook').value = facebook;
        $('socialInstagram').value = instagram;
        showHint('socialHint', 'Redes sociais salvas. Recarregue a loja para ver os ícones no rodapé.');
        toast('Redes sociais atualizadas');
      });
    }

    /* vendedores */
    $('sellerForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const result = SB.addSeller({
        name: $('sellerName').value,
        shift: $('sellerShift').value,
        password: $('sellerPassword').value
      });
      if (!result.ok) { showHint('sellerHint', result.error, true); return; }
      $('sellerForm').reset();
      renderSellers();
      showHint('sellerHint', 'Vendedor "' + result.seller.name + '" cadastrado no turno ' + result.seller.shift + '.');
      toast('Vendedor cadastrado');
    });
    $('sellerList').addEventListener('click', function (event) {
      const button = event.target.closest('[data-remove-seller]');
      if (!button) return;
      SB.removeSeller(button.dataset.removeSeller);
      renderSellers();
      toast('Vendedor removido');
    });

    /* caixa */
    $('cashForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const sellers = SB.getSellers();
      const seller = sellers.find(function (s) { return s.id === $('cashSeller').value; });
      const result = SB.addCashEntry({
        type: $('cashType').value,
        amount: $('cashAmount').value,
        methodId: $('cashMethod').value,
        sellerId: seller ? seller.id : '',
        sellerName: seller ? seller.name : '',
        shift: seller ? seller.shift : '',
        note: $('cashNote').value
      });
      if (!result.ok) { toast(result.error); $('cashAmount').focus(); return; }
      $('cashForm').reset();
      renderCash(); renderSellers();
      toast(result.entry.type === 'out' ? 'Saída lançada no caixa' : 'Entrada lançada no caixa');
    });
    document.addEventListener('click', function (event) {
      const button = event.target.closest('[data-remove-cash]');
      if (!button) return;
      SB.removeCashEntry(button.dataset.removeCash);
      renderCash(); renderSellers();
      toast('Lançamento removido');
    });

    /* turnos de caixa */
    $('cashOpenForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const sellers = SB.getSellers();
      const seller = sellers.find(function (s) { return s.id === $('cashOpenSeller').value; });
      if (!seller) { showHint('cashSessionHint', 'Cadastre um vendedor antes de abrir o caixa.', true); return; }
      const pinCheck = SB.checkSellerPin(seller.id, $('cashOpenPin').value);
      if (!pinCheck.ok) { showHint('cashSessionHint', pinCheck.error, true); return; }
      const result = SB.openCashSession({
        amount: $('cashOpenAmount').value,
        sellerId: seller.id,
        sellerName: seller.name,
        shift: seller.shift
      });
      if (!result.ok) { showHint('cashSessionHint', result.error, true); return; }
      $('cashOpenForm').reset();
      renderCash();
      showHint('cashSessionHint', 'Caixa aberto com fundo de ' + formatEuro(result.session.openingAmount) + ' no turno de ' + seller.name + '.');
      toast('Caixa aberto');
    });
    $('cashCloseForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const result = SB.closeCashSession({
        amount: $('cashCloseAmount').value,
        note: $('cashCloseNote').value
      });
      if (!result.ok) { showHint('cashSessionHint', result.error, true); return; }
      $('cashCloseForm').reset();
      renderCash();
      showHint('cashSessionHint', 'Turno fechado. Para voltar a vender no balcão, abra um novo caixa com o novo fundo.');
      toast('Turno fechado');
    });

    /* cupons */
    $('couponForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const result = SB.addCoupon({
        code: $('couponCode').value,
        scope: $('couponScope').value,
        target: $('couponTarget').value,
        type: $('couponType').value,
        value: $('couponValue').value
      });
      if (!result.ok) { showHint('couponHint', result.error, true); return; }
      $('couponForm').reset();
      $('couponTargetField').hidden = true;
      renderCoupons();
      showHint('couponHint', 'Cupom ' + result.coupon.code + ' cadastrado (' + SB.couponScopeLabel(result.coupon) + ').');
      toast('Cupom cadastrado');
    });
    $('couponScope').addEventListener('change', renderCouponTargets);
    $('couponList').addEventListener('click', function (event) {
      const button = event.target.closest('[data-remove-coupon]');
      if (!button) return;
      SB.removeCoupon(button.dataset.removeCoupon);
      renderCoupons();
      toast('Cupom removido');
    });

    /* clientes */
    $('customerForm').addEventListener('submit', function (event) {
      event.preventDefault();
      const result = SB.addCustomer({
        name: $('custFormName').value,
        phone: $('custFormPhone').value,
        address: $('custFormAddress').value
      });
      if (!result.ok) { showHint('customerFormHint', result.error, true); return; }
      $('customerForm').reset();
      renderCustomers();
      showHint('customerFormHint', 'Cliente "' + result.customer.name + '" cadastrado.');
      toast('Cliente cadastrado');
    });

    window.addEventListener('storage', function (event) {
      if (event.key !== STORAGE.orders || !isLoggedIn()) return;
      const previous = orders.map(function (o) { return o.id; });
      const next = readJSON(STORAGE.orders, []);
      const fresh = next.find(function (o) { return previous.indexOf(o.id) === -1; });
      orders = next;
      if (fresh) {
        highlighted = fresh.id;
        noteNewOrder();
        render(); playBell();
        toast('Novo pedido de ' + (fresh.customer && fresh.customer.name ? fresh.customer.name : 'cliente') + ': ' + fresh.id);
      } else {
        render();
      }
    });
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel('sabor-brasil-orders');
      channel.onmessage = function (event) {
        if (event.data && event.data.type === 'new-order' && isLoggedIn()) receiveOrder(event.data.order);
      };
    }
  }

  function init() {
    $('simulateBtn').innerHTML = icon('refresh', 15) + ' Simular novo pedido';
    $('resetCatalog').innerHTML = icon('refresh', 14) + ' Restaurar catálogo';
    $('labelsAllBtn').innerHTML = icon('qr', 14) + ' Etiquetas QR';
    $('alertBell').insertAdjacentHTML('afterbegin', icon('bell', 18));
    document.querySelectorAll('#adminTabs .admin-tab').forEach(function (button) {
      const name = button.getAttribute('data-icon');
      if (name) button.insertAdjacentHTML('afterbegin', icon(name, 16));
    });
    $('receiptScale').value = receiptScale;
    $('receiptQr').checked = receiptQrOn;
    armReader(false);
    updateSoundButton();
    updateAlertBell();
    fillSettingsForms();
    bind();
    render();
    if (isLoggedIn()) showApp();
  }
  init();
})();
