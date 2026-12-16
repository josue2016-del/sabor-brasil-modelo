/* ============================================================
   Sabor Brasil Market — camada de dados demo + idiomas
   Tudo fica no localStorage deste navegador. Nada é enviado.
   ============================================================ */

const SB = (function () {
  'use strict';

  /* ---------- utilidades ---------- */
  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function sbEscape(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function digits(text) { return String(text || '').replace(/\D/g, ''); }

  function newId(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 900 + 100);
  }

  /* ---------- idiomas ---------- */
  const LANGS = [
    { code: 'pt-BR', label: 'Português (BR)', short: 'PT' },
    { code: 'en-IE', label: 'English (IE)', short: 'EN' }
  ];

  const I18N = {
    'pt-BR': {
      notice: 'Modelo demonstrativo — todos os produtos, preços, endereços e pagamentos são fictícios',
      searchPlaceholder: 'Buscar picanha, feijão, pão de queijo',
      searchLabel: 'Buscar produtos',
      regionChip: 'Dublin &amp; Irlanda',
      langLabel: 'Idioma',
      accountButton: 'Entrar',
      accountButtonLogged: 'Minha conta',
      heroEyebrow: 'Loja modelo para mercados brasileiros',
      heroTitle: 'O sabor do Brasil, entregue na Irlanda',
      heroCopy: 'Açougue, mercearia e salgados com entrega em Dublin e envio para toda a Irlanda. Monte seu pedido e veja os dois fluxos de checkout deste modelo.',
      heroCtaProducts: 'Ver produtos',
      heroCtaHow: 'Como funciona',
      heroCtaScroll: 'Ver vitrine em scroll',
      heroArtCaption: 'Ilustração local · substituível por foto',
      heroArtCaptionPhoto: 'Composição com fotos dos produtos',
      heroArtAlt: 'Vitrine do mercado',
      catalogAll: 'Seleção da semana',
      catalogMeta: 'EUR · Dublin',
      catalogItem: 'item',
      catalogItems: 'itens',
      howTitle: 'Como este modelo funciona',
      howDesc: 'Uma demonstração completa, sem backend e sem cobrança real.',
      how1Tag: '01 / Montar',
      how1Title: 'Escolha os produtos',
      how1Text: 'Busca instantânea, filtros por categoria e carrinho salvo no navegador.',
      how2Tag: '02 / Entrega',
      how2Title: 'Defina a entrega',
      how2Text: 'Motoboy em Dublin, An Post para o interior ou retirada na loja.',
      how3Tag: '03 / Checkout',
      how3Title: 'Veja os dois fluxos',
      how3Text: 'Pedido direto para WhatsApp ou pagamento simulado com confirmação.',
      footerAbout: 'Loja modelo criada por Miolix Studio para mercados, açougues e distribuidoras brasileiras na Irlanda. Nenhum dado desta página é real.',
      footerProducts: 'Produtos',
      footerAdmin: 'Painel demo',
      footerConfirm: 'Confirmação demo',
      footerCredit: 'produzido por Miolix Studio',
      shareLabel: 'Compartilhar',
      shareWhatsapp: 'Compartilhar no WhatsApp',
      shareFacebook: 'Compartilhar no Facebook',
      shareX: 'Compartilhar no X',
      shareCopy: 'Copiar link do produto',
      shareCopied: 'Link do produto copiado',
      shareNative: 'Compartilhar',
      footerFacebook: 'Facebook da loja',
      footerInstagram: 'Instagram da loja',
      addressLookupBtn: 'Buscar endereço',
      addressLookupEmpty: 'Digite um endereço acima para consultar.',
      addressLookupBusy: 'Consultando no OpenStreetMap…',
      addressLookupWait: 'Aguarde um segundo entre consultas.',
      addressLookupNone: 'Nenhum endereço encontrado. Você pode digitar manualmente.',
      addressLookupError: 'Não foi possível consultar agora. Digite o endereço manualmente.',
      addressLookupFound: 'Escolha o endereço encontrado:',
      addressLookupFilled: 'Endereço preenchido. Confira antes de continuar.',
      cartTitle: 'Seu carrinho',
      cartEmpty: 'Seu carrinho está vazio. Escolha alguns produtos brasileiros.',
      cartCountOne: '1 item · demonstração',
      cartCountMany: '{n} itens · demonstração',
      freeShippingUnlocked: 'Frete grátis em Dublin desbloqueado',
      freeShippingRemaining: 'Faltam {value} para frete grátis em Dublin',
      deliveryTitle: 'Entrega na Irlanda',
      deliveryDublin: 'Motoboy em Dublin',
      deliveryDublinNote: 'Grátis acima de € 50,00',
      deliveryAnpost: 'An Post para toda a Irlanda',
      deliveryAnpostNote: 'Cork, Galway, Limerick e interior',
      deliveryPickup: 'Retirar na loja',
      deliveryPickupNote: 'Dublin 1 · pronto em 30 minutos',
      free: 'Grátis',
      fieldName: 'Nome completo',
      fieldPhone: 'Telefone (+353)',
      fieldEircode: 'Eircode',
      fieldAddress: 'Endereço',
      fieldAddressRequired: 'Endereço (obrigatório)',
      checkoutFlow: 'Fluxo de checkout',
      modeWhatsapp: 'WhatsApp (demo)',
      modeWhatsappNote: 'Envia o pedido pronto',
      modePayment: 'Pagamento (demo)',
      modePaymentNote: 'Cartão, dinheiro, Pix ou IBAN',
      checkoutHint: 'WhatsApp abre com o pedido pronto; pagamento é simulado. Nada é cobrado.',
      subtotal: 'Subtotal',
      discount: 'Desconto',
      couponLabel: 'Cupom de desconto (opcional)',
      couponApply: 'Aplicar',
      couponClear: 'Remover',
      couponNone: 'Sem cupom: o total usa o valor cheio.',
      couponNotFound: 'Cupom não encontrado: {code}.',
      couponApplied: 'Cupom {code} aplicado: − {value}.',
      toastStockLimit: 'Sem estoque suficiente de {name}.',
      shipping: 'Entrega',
      total: 'Total',
      checkoutWhatsapp: 'Finalizar no WhatsApp',
      checkoutPay: 'Pagar agora (demo)',
      checkoutHintPay: 'Pagamento simulado neste modelo. Nada é cobrado.',
      waFloatText: 'Olá! Vi a loja e quero fazer um pedido.',
      waFloatLabel: 'Falar com a loja no WhatsApp',
      modalSentTitle: 'Pedido enviado ao WhatsApp',
      modalSentNote: 'Demonstração: o WhatsApp abre em outra aba com a mensagem pronta — confira e toque em enviar. Se o navegador bloquear a aba, use "Copiar mensagem". O número da loja é fictício.',
      copyMessage: 'Copiar mensagem',
      openWhatsapp: 'Abrir WhatsApp',
      modalPayTitle: 'Pagamento simulado',
      modalPayNote: 'Demonstração: preencha com dados fictícios. Nenhum valor será cobrado e nada será armazenado.',
      paymentMethod: 'Forma de pagamento',
      cardNumber: 'Número do cartão',
      cardExpiry: 'Validade',
      cardCvc: 'CVC',
      cardName: 'Nome no cartão',
      payHint: 'Cartão, Revolut, Apple Pay, Google Pay, Stripe e SumUp aparecem aqui apenas como conceito visual.',
      payHintCash: 'Pagamento em dinheiro na entrega (demonstração, nada é cobrado).',
      payHintPix: 'Pix simulado: o código copia e cola aparece só como conceito visual.',
      payHintIban: 'Transferência por IBAN simulada: os dados bancários são fictícios.',
      pixKey: 'Chave Pix (fictícia)',
      ibanLabel: 'IBAN (fictício)',
      ibanHolder: 'Titular',
      cancel: 'Cancelar',
      confirmPayment: 'Confirmar pagamento',
      processing: 'Processando pagamento',
      processingNote: 'Confirmando pedido de demonstração...',
      accountTitle: 'Área do cliente',
      accountLogin: 'Entrar',
      accountRegister: 'Criar cadastro',
      accountLoginNote: 'Entre com o telefone cadastrado. Cadastro e login são apenas uma demonstração local.',
      accountRegisterNote: 'Cadastro demonstrativo: nome, telefone e endereço. O endereço é obrigatório.',
      accountName: 'Nome completo',
      accountPhone: 'Telefone / WhatsApp',
      accountAddress: 'Endereço completo',
      accountEircode: 'Eircode',
      accountPassword: 'Senha (opcional nesta demo)',
      accountEnter: 'Entrar na minha conta',
      accountCreate: 'Salvar cadastro',
      accountLogout: 'Sair da conta',
      accountLocation: 'Localização',
      accountLocationAsk: 'Capturar minha localização',
      accountLocationNote: 'A localização é opcional e fica salva junto com o endereço para facilitar a entrega.',
      accountLocationOk: 'Localização salva: {lat}, {lng}',
      accountLocationNone: 'Localização ainda não capturada',
      accountOrders: 'Meus pedidos',
      accountNoOrders: 'Nenhum pedido encontrado para este telefone.',
      loyaltyTitle: 'Cartão fidelidade',
      loyaltyCount: '{count} de {goal} compras',
      loyaltyRemaining: 'Faltam {n} compra(s) para o brinde',
      loyaltyReached: 'Brinde liberado!',
      loyaltyGift: 'Brinde: {gift}',
      loyaltyNote: 'A cada {goal} compras o cliente ganha o brinde definido na loja.',
      accountTrack: 'Acompanhar no WhatsApp',
      accountTrackSend: 'Avisar no WhatsApp',
      accountEdit: 'Atualizar meus dados',
      accountSaved: 'Dados atualizados',
      accountNeedLogin: 'Entre ou crie seu cadastro para continuar.',
      accountExisting: 'Este telefone já tem cadastro. Use a aba Entrar.',
      accountNotFound: 'Telefone não encontrado. Crie seu cadastro.',
      accountMissing: 'Preencha nome, telefone e endereço.',
      accountLoggedIn: 'Olá, {name}!',
      accountLoggedOut: 'Você saiu da conta',
      accountCreated: 'Cadastro criado',
      toastAdded: 'Produto adicionado ao carrinho',
      toastCopied: 'Mensagem copiada',
      toastFillFields: 'Preencha os campos obrigatórios',
      toastAddressRequired: 'Informe o endereço de entrega',
      toastContactRequired: 'Informe nome e telefone para o pedido',
      toastOrderPanel: 'Pedido {id} registrado no painel',
      toastOrderTrack: 'Pedido {id} criado. Acompanhe em Minha conta.',
      searchNoResults: 'Nenhum produto encontrado para “{q}”. Tente as iniciais, como “pdq”.',
      searchEmpty: 'Nenhum produto encontrado',
      searchEmptyHint: 'Tente outro termo ou volte para todas as categorias.',
      searchClear: 'Limpar filtros',
      deliveryDublinLabel: 'Motoboy — Dublin',
      deliveryAnpostLabel: 'An Post — toda a Irlanda',
      deliveryPickupLabel: 'Retirada na loja — Dublin 1',
      popupClose: 'Fechar',
      popupDismiss: 'Agora não',
      statusNovo: 'Novo pedido',
      statusSeparacao: 'Em separação',
      statusEntrega: 'Saiu para entrega',
      statusConcluido: 'Concluído',
      trackTitle: 'Acompanhamento do pedido',
      trackWhatsapp: 'Receber aviso no WhatsApp',
      trackNote: 'O aviso abre o WhatsApp com o status atual do pedido pronto para enviar.',
      payMethodCard: 'Cartão',
      payMethodCash: 'Dinheiro',
      payMethodPix: 'Pix',
      payMethodIban: 'IBAN / transferência',
      unavailable: 'Indisponível',
      paused: 'Pausado',
      add: 'Adicionar',
      decrease: 'Diminuir',
      increase: 'Aumentar',
      navHome: 'Início',
      navProducts: 'Produtos',
      navSearch: 'Buscar',
      navAccount: 'Conta',
      navCart: 'Carrinho',
      navLabel: 'Navegação rápida',
      cartBarOne: '1 item no carrinho',
      cartBarMany: '{n} itens no carrinho',
      cartBarCta: 'Ver carrinho',
      stepItems: 'Itens',
      stepDetails: 'Entrega e dados',
      stepFinish: 'Finalizar',
      searchTip: 'Digite as iniciais: “pdq” → pão de queijo',
      scrollTop: 'Voltar ao topo'
    },
    'en-IE': {
      notice: 'Demo model — all products, prices, addresses and payments are fictional',
      searchPlaceholder: 'Search picanha, beans, cheese bread',
      searchLabel: 'Search products',
      regionChip: 'Dublin &amp; Ireland',
      langLabel: 'Language',
      accountButton: 'Sign in',
      accountButtonLogged: 'My account',
      heroEyebrow: 'Demo store for Brazilian groceries',
      heroTitle: 'The taste of Brazil, delivered in Ireland',
      heroCopy: 'Butcher, grocery and snacks with courier delivery in Dublin and An Post nationwide. Build your order and try both checkout flows in this demo.',
      heroCtaProducts: 'Shop products',
      heroCtaHow: 'How it works',
      heroCtaScroll: 'See scrolling showcase',
      heroArtCaption: 'Local illustration · replaceable by a photo',
      heroArtCaptionPhoto: 'Composition with product photos',
      heroArtAlt: 'Market showcase',
      catalogAll: 'Weekly picks',
      catalogMeta: 'EUR · Dublin',
      catalogItem: 'item',
      catalogItems: 'items',
      howTitle: 'How this model works',
      howDesc: 'A complete demo, no backend and no real charges.',
      how1Tag: '01 / Build',
      how1Title: 'Pick your products',
      how1Text: 'Instant search, category filters and a cart saved in your browser.',
      how2Tag: '02 / Delivery',
      how2Title: 'Choose delivery',
      how2Text: 'Courier in Dublin, An Post nationwide or store pickup.',
      how3Tag: '03 / Checkout',
      how3Title: 'Try both flows',
      how3Text: 'Order straight to WhatsApp or a simulated payment with confirmation.',
      footerAbout: 'Demo store created by Miolix Studio for Brazilian groceries, butchers and distributors in Ireland. No data on this page is real.',
      footerProducts: 'Products',
      footerAdmin: 'Demo panel',
      footerConfirm: 'Demo confirmation',
      footerCredit: 'made by Miolix Studio',
      shareLabel: 'Share',
      shareWhatsapp: 'Share on WhatsApp',
      shareFacebook: 'Share on Facebook',
      shareX: 'Share on X',
      shareCopy: 'Copy product link',
      shareCopied: 'Product link copied',
      shareNative: 'Share',
      footerFacebook: 'Store Facebook',
      footerInstagram: 'Store Instagram',
      addressLookupBtn: 'Look up address',
      addressLookupEmpty: 'Type an address above to look it up.',
      addressLookupBusy: 'Looking up on OpenStreetMap…',
      addressLookupWait: 'Wait a second between lookups.',
      addressLookupNone: 'No address found. You can type it manually.',
      addressLookupError: 'Lookup unavailable. Type the address manually.',
      addressLookupFound: 'Choose the address found:',
      addressLookupFilled: 'Address filled. Check it before continuing.',
      cartTitle: 'Your cart',
      cartEmpty: 'Your cart is empty. Pick a few Brazilian products.',
      cartCountOne: '1 item · demo',
      cartCountMany: '{n} items · demo',
      freeShippingUnlocked: 'Free Dublin delivery unlocked',
      freeShippingRemaining: '{value} away from free Dublin delivery',
      deliveryTitle: 'Delivery in Ireland',
      deliveryDublin: 'Courier in Dublin',
      deliveryDublinNote: 'Free over € 50.00',
      deliveryAnpost: 'An Post nationwide',
      deliveryAnpostNote: 'Cork, Galway, Limerick and countryside',
      deliveryPickup: 'Store pickup',
      deliveryPickupNote: 'Dublin 1 · ready in 30 minutes',
      free: 'Free',
      fieldName: 'Full name',
      fieldPhone: 'Phone (+353)',
      fieldEircode: 'Eircode',
      fieldAddress: 'Address',
      fieldAddressRequired: 'Address (required)',
      checkoutFlow: 'Checkout flow',
      modeWhatsapp: 'WhatsApp (demo)',
      modeWhatsappNote: 'Sends the ready order',
      modePayment: 'Payment (demo)',
      modePaymentNote: 'Card, cash, Pix or IBAN',
      checkoutHint: 'WhatsApp opens with the order ready; payment is simulated. Nothing is charged.',
      subtotal: 'Subtotal',
      discount: 'Discount',
      couponLabel: 'Discount coupon (optional)',
      couponApply: 'Apply',
      couponClear: 'Remove',
      couponNone: 'No coupon: the total uses the full price.',
      couponNotFound: 'Coupon not found: {code}.',
      couponApplied: 'Coupon {code} applied: − {value}.',
      toastStockLimit: 'Not enough stock for {name}.',
      shipping: 'Delivery',
      total: 'Total',
      checkoutWhatsapp: 'Finish on WhatsApp',
      checkoutPay: 'Pay now (demo)',
      checkoutHintPay: 'Payment is simulated in this model. Nothing is charged.',
      waFloatText: 'Hi! I saw your store and would like to order.',
      waFloatLabel: 'Chat with the store on WhatsApp',
      modalSentTitle: 'Order sent to WhatsApp',
      modalSentNote: 'Demo: WhatsApp opens in a new tab with the message ready — check it and tap send. If your browser blocks the tab, use "Copy message". The store number is fictional.',
      copyMessage: 'Copy message',
      openWhatsapp: 'Open WhatsApp',
      modalPayTitle: 'Simulated payment',
      modalPayNote: 'Demo: fill in fictional details. Nothing is charged and nothing is stored.',
      paymentMethod: 'Payment method',
      cardNumber: 'Card number',
      cardExpiry: 'Expiry',
      cardCvc: 'CVC',
      cardName: 'Name on card',
      payHint: 'Card, Revolut, Apple Pay, Google Pay, Stripe and SumUp appear here as a visual concept only.',
      payHintCash: 'Cash on delivery (demo, nothing is charged).',
      payHintPix: 'Simulated Pix: the copy-and-paste code is a visual concept only.',
      payHintIban: 'Simulated IBAN transfer: bank details are fictional.',
      pixKey: 'Pix key (fictional)',
      ibanLabel: 'IBAN (fictional)',
      ibanHolder: 'Account holder',
      cancel: 'Cancel',
      confirmPayment: 'Confirm payment',
      processing: 'Processing payment',
      processingNote: 'Confirming demo order...',
      accountTitle: 'Customer area',
      accountLogin: 'Sign in',
      accountRegister: 'Create account',
      accountLoginNote: 'Sign in with your registered phone. Sign-up and login are a local demo only.',
      accountRegisterNote: 'Demo sign-up: name, phone and address. Address is required.',
      accountName: 'Full name',
      accountPhone: 'Phone / WhatsApp',
      accountAddress: 'Full address',
      accountEircode: 'Eircode',
      accountPassword: 'Password (optional in this demo)',
      accountEnter: 'Sign in to my account',
      accountCreate: 'Save account',
      accountLogout: 'Sign out',
      accountLocation: 'Location',
      accountLocationAsk: 'Capture my location',
      accountLocationNote: 'Location is optional and is saved with the address to help delivery.',
      accountLocationOk: 'Location saved: {lat}, {lng}',
      accountLocationNone: 'Location not captured yet',
      accountOrders: 'My orders',
      accountNoOrders: 'No orders found for this phone number.',
      loyaltyTitle: 'Loyalty card',
      loyaltyCount: '{count} of {goal} orders',
      loyaltyRemaining: '{n} order(s) to the next gift',
      loyaltyReached: 'Gift unlocked!',
      loyaltyGift: 'Gift: {gift}',
      loyaltyNote: 'Every {goal} orders the customer earns the gift set in the store.',
      accountTrack: 'Track on WhatsApp',
      accountTrackSend: 'Notify on WhatsApp',
      accountEdit: 'Update my details',
      accountSaved: 'Details updated',
      accountNeedLogin: 'Sign in or create an account to continue.',
      accountExisting: 'This phone already has an account. Use the Sign in tab.',
      accountNotFound: 'Phone not found. Create an account.',
      accountMissing: 'Fill in name, phone and address.',
      accountLoggedIn: 'Hi, {name}!',
      accountLoggedOut: 'You signed out',
      accountCreated: 'Account created',
      toastAdded: 'Product added to cart',
      toastCopied: 'Message copied',
      toastFillFields: 'Fill in the required fields',
      toastAddressRequired: 'Enter the delivery address',
      toastContactRequired: 'Enter name and phone for the order',
      toastOrderPanel: 'Order {id} registered in the panel',
      toastOrderTrack: 'Order {id} created. Track it in My account.',
      searchNoResults: 'No products found for “{q}”. Try initials, like “pdq”.',
      searchEmpty: 'No products found',
      searchEmptyHint: 'Try another term or go back to all categories.',
      searchClear: 'Clear filters',
      deliveryDublinLabel: 'Courier — Dublin',
      deliveryAnpostLabel: 'An Post — nationwide',
      deliveryPickupLabel: 'Store pickup — Dublin 1',
      popupClose: 'Close',
      popupDismiss: 'Not now',
      statusNovo: 'New order',
      statusSeparacao: 'Preparing',
      statusEntrega: 'Out for delivery',
      statusConcluido: 'Completed',
      trackTitle: 'Order tracking',
      trackWhatsapp: 'Get WhatsApp updates',
      trackNote: 'The update opens WhatsApp with the current order status ready to send.',
      payMethodCard: 'Card',
      payMethodCash: 'Cash',
      payMethodPix: 'Pix',
      payMethodIban: 'IBAN / transfer',
      unavailable: 'Unavailable',
      paused: 'Paused',
      add: 'Add',
      decrease: 'Decrease',
      increase: 'Increase',
      navHome: 'Home',
      navProducts: 'Products',
      navSearch: 'Search',
      navAccount: 'Account',
      navCart: 'Cart',
      navLabel: 'Quick navigation',
      cartBarOne: '1 item in cart',
      cartBarMany: '{n} items in cart',
      cartBarCta: 'View cart',
      stepItems: 'Items',
      stepDetails: 'Delivery & details',
      stepFinish: 'Finish',
      searchTip: 'Type initials: “pdq” → cheese bread',
      scrollTop: 'Back to top'
    }
  };

  function getLang() {
    const stored = localStorage.getItem(STORAGE.lang);
    return stored && I18N[stored] ? stored : 'pt-BR';
  }

  function setLang(lang) {
    const next = I18N[lang] ? lang : 'pt-BR';
    localStorage.setItem(STORAGE.lang, next);
    document.documentElement.lang = next;
    return next;
  }

  function t(key, vars, lang) {
    const code = lang && I18N[lang] ? lang : getLang();
    const table = I18N[code] || I18N['pt-BR'];
    let text = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : (I18N['pt-BR'][key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        text = text.replace(new RegExp('\\{' + name + '\\}', 'g'), String(vars[name]));
      });
    }
    return text;
  }

  /* Traduz elementos marcados com data-i18n, data-i18n-placeholder e data-i18n-aria. */
  function applyI18n(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n'));
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    document.documentElement.lang = getLang();
  }

  /* ---------- catálogo ---------- */
  function getProducts() {
    const custom = readJSON(STORAGE.products, []);
    const extras = custom.filter(function (p) {
      return !PRODUCTS.some(function (base) { return Number(base.id) === Number(p.id); });
    });
    return PRODUCTS.concat(extras);
  }

  function addProduct(data) {
    const custom = readJSON(STORAGE.products, []);
    const all = getProducts();
    const maxId = all.reduce(function (max, p) { return Math.max(max, Number(p.id) || 0); }, 0);
    const product = {
      id: Math.max(100, maxId + 1),
      name: String(data.name || '').trim(),
      category: String(data.category || '').trim() || getCategories(false)[0] || 'Mercearia',
      price: Math.max(0, Number(data.price) || 0),
      unit: String(data.unit || '').trim() || 'Unidade',
      badge: String(data.badge || '').trim(),
      art: data.art || 'arroz',
      image: String(data.image || '').trim(),
      custom: true
    };
    custom.push(product);
    writeJSON(STORAGE.products, custom);
    return product;
  }

  function removeProduct(id) {
    const custom = readJSON(STORAGE.products, []).filter(function (p) { return Number(p.id) !== Number(id); });
    writeJSON(STORAGE.products, custom);
    return true;
  }

  /* ---------- estoque simples (quantidade por produto) ---------- */
  function getStock() {
    const stored = readJSON(STORAGE.stock, {});
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  }

  /* Define a quantidade: '' ou null remove o controle (vende sem limite). */
  function setStock(id, qty) {
    const stock = getStock();
    const key = String(id);
    if (qty === '' || qty === null || typeof qty === 'undefined') delete stock[key];
    else stock[key] = Math.max(0, Math.floor(Number(qty) || 0));
    writeJSON(STORAGE.stock, stock);
    return Object.prototype.hasOwnProperty.call(stock, key) ? stock[key] : null;
  }

  /* Baixa de estoque na venda. Retorna null se o produto não tem controle. */
  function takeStock(id, qty) {
    const stock = getStock();
    const key = String(id);
    if (!Object.prototype.hasOwnProperty.call(stock, key)) return null;
    const current = stock[key] === false ? 0 : Math.max(0, Math.floor(Number(stock[key]) || 0));
    const next = Math.max(0, current - Math.max(0, Math.floor(Number(qty) || 0)));
    stock[key] = next;
    writeJSON(STORAGE.stock, stock);
    return next;
  }

  /* Confere se há quantidade suficiente para vender (sem controle = sempre ok). */
  function canSell(product, qty) {
    const available = stockQty(product);
    if (available === null) return true;
    return available >= Math.max(1, Math.floor(Number(qty) || 1));
  }

  function getCategories(includeAll) {
    const custom = readJSON(STORAGE.categories, []);
    const list = [];
    CATEGORIES.concat(custom).forEach(function (cat) {
      if (!cat) return;
      if (!includeAll && cat === 'Todos') return;
      if (list.indexOf(cat) === -1) list.push(cat);
    });
    return list;
  }

  function addCategory(name) {
    const clean = String(name || '').trim();
    if (!clean) return { ok: false, error: 'Informe o nome da categoria.' };
    if (clean === 'Todos') return { ok: false, error: 'Este nome é reservado.' };
    if (getCategories(true).some(function (c) { return c.toLowerCase() === clean.toLowerCase(); })) {
      return { ok: false, error: 'Categoria já cadastrada.' };
    }
    const custom = readJSON(STORAGE.categories, []);
    custom.push(clean);
    writeJSON(STORAGE.categories, custom);
    return { ok: true, category: clean };
  }

  function removeCategory(name) {
    const custom = readJSON(STORAGE.categories, []).filter(function (c) { return c !== name; });
    writeJSON(STORAGE.categories, custom);
    return true;
  }

  /* ---------- formas de pagamento ---------- */
  const DEFAULT_PAYMENTS = [
    { id: 'card', label: 'Cartão', kind: 'card', enabled: true, showPanel: true },
    { id: 'cash', label: 'Dinheiro', kind: 'cash', enabled: true, showPanel: true },
    { id: 'pix', label: 'Pix', kind: 'pix', enabled: true, showPanel: true },
    { id: 'iban', label: 'IBAN / transferência', kind: 'iban', enabled: true, showPanel: true }
  ];

  const PAYMENT_KINDS = [
    { key: 'card', label: 'Cartão' },
    { key: 'cash', label: 'Dinheiro' },
    { key: 'pix', label: 'Pix' },
    { key: 'iban', label: 'IBAN' }
  ];

  function getPayments() {
    const stored = readJSON(STORAGE.payments, null);
    if (!stored || !Array.isArray(stored) || !stored.length) return clone(DEFAULT_PAYMENTS);
    return stored;
  }

  function savePayments(list) { writeJSON(STORAGE.payments, list); }

  function addPayment(data) {
    const list = getPayments();
    const label = String(data.label || '').trim();
    if (!label) return { ok: false, error: 'Informe o nome da forma de pagamento.' };
    if (list.some(function (p) { return p.label.toLowerCase() === label.toLowerCase(); })) {
      return { ok: false, error: 'Forma de pagamento já cadastrada.' };
    }
    const payment = {
      id: newId('pay'),
      label: label,
      kind: PAYMENT_KINDS.some(function (k) { return k.key === data.kind; }) ? data.kind : 'card',
      enabled: true,
      showPanel: true
    };
    list.push(payment);
    savePayments(list);
    return { ok: true, payment: payment };
  }

  function removePayment(id) {
    const list = getPayments().filter(function (p) { return p.id !== id; });
    if (!list.length) return { ok: false, error: 'Mantenha pelo menos uma forma de pagamento.' };
    savePayments(list);
    return { ok: true };
  }

  /* ---------- vitrine: banner e pop-up ---------- */
  const DEFAULT_SETTINGS = {
    banner: {
      visible: true,
      eyebrow: 'Loja modelo para mercados brasileiros',
      headline: 'O sabor do Brasil, entregue na Irlanda',
      copy: 'Açougue, mercearia e salgados com entrega em Dublin e envio para toda a Irlanda. Monte seu pedido e veja os dois fluxos de checkout deste modelo.',
      image: '',
      cta: 'Ver produtos'
    },
    popup: {
      enabled: false,
      title: 'Bem-vindo ao Sabor Brasil',
      text: 'Frete grátis em Dublin acima de € 50,00. Use o cupom fictício BRASIL10 e monte seu pedido de demonstração.',
      image: '',
      button: 'Ver ofertas',
      link: '#catalogo',
      oncePerSession: true
    },
    /* Logo da loja: imagem quadrada (256×256, fundo transparente), usada na
       marca do topo no lugar do ícone + nome padrão. Em branco = marca padrão. */
    logo: {
      image: ''
    },
    /* Cartão fidelidade: a cada `goal` compras do mesmo cliente, `gift` de brinde. */
    loyalty: {
      enabled: true,
      goal: 5,
      gift: 'Um pão de queijo grátis'
    },
    /* WhatsApp: liga/desliga o checkout pelo WhatsApp, o número que recebe os
       pedidos e o botão flutuante da loja (canto inferior direito).
       Número vazio = abre o WhatsApp com a mensagem pronta para escolher o contato. */
    whatsapp: {
      enabled: true,
      number: '',
      floatEnabled: false,
      floatPulse: true
    },
    /* Redes sociais no rodapé da loja. Em branco = ícone oculto.
       O pop-up da loja continua só com a logo, por decisão do usuário. */
    social: {
      facebook: '',
      instagram: ''
    }
  };

  function getSettings() {
    const stored = readJSON(STORAGE.settings, {});
    const base = clone(DEFAULT_SETTINGS);
    if (stored && typeof stored === 'object') {
      Object.keys(base).forEach(function (section) {
        if (stored[section] && typeof stored[section] === 'object') {
          Object.keys(base[section]).forEach(function (key) {
            if (Object.prototype.hasOwnProperty.call(stored[section], key)) base[section][key] = stored[section][key];
          });
        }
      });
    }
    return base;
  }

  function saveSettings(partial) {
    const next = getSettings();
    Object.keys(partial || {}).forEach(function (section) {
      if (next[section] && typeof next[section] === 'object' && partial[section] && typeof partial[section] === 'object') {
        Object.keys(partial[section]).forEach(function (key) { next[section][key] = partial[section][key]; });
      } else {
        next[section] = partial[section];
      }
    });
    writeJSON(STORAGE.settings, next);
    return next;
  }

  /* ---------- vendedores e turnos ---------- */
  const DEFAULT_SELLERS = [
    { id: 'sel-1', name: 'Ana Ribeiro', shift: 'Manhã · 08:00–14:00', password: '2718', active: true },
    { id: 'sel-2', name: 'Lucas Ferreira', shift: 'Tarde · 14:00–20:00', password: '3141', active: true }
  ];
  const BAD_SELLER_PINS = ['1234', '4321'];

  function getSellers() {
    const stored = readJSON(STORAGE.sellers, null);
    return stored && Array.isArray(stored) ? stored : clone(DEFAULT_SELLERS);
  }

  function saveSellers(list) { writeJSON(STORAGE.sellers, list); }

  /* Senha do PDV: exatamente 4 números, nunca 1234 nem 4321. */
  function validateSellerPin(pin) {
    const clean = String(pin == null ? '' : pin).trim();
    if (!/^\d{4}$/.test(clean)) return { ok: false, error: 'A senha do vendedor precisa ter exatamente 4 números.' };
    if (BAD_SELLER_PINS.indexOf(clean) !== -1) return { ok: false, error: 'Escolha uma senha diferente de 1234 e 4321.' };
    return { ok: true, pin: clean };
  }

  function addSeller(data) {
    const list = getSellers();
    const name = String(data.name || '').trim();
    const shift = String(data.shift || '').trim();
    if (!name) return { ok: false, error: 'Informe o nome do vendedor.' };
    if (!shift) return { ok: false, error: 'Informe o turno de caixa.' };
    const pinCheck = validateSellerPin(data.password);
    if (!pinCheck.ok) return pinCheck;
    const seller = { id: newId('sel'), name: name, shift: shift, password: pinCheck.pin, active: true };
    list.push(seller);
    saveSellers(list);
    return { ok: true, seller: seller };
  }

  function removeSeller(id) {
    saveSellers(getSellers().filter(function (s) { return s.id !== id; }));
    return true;
  }

  function findSeller(id) {
    return getSellers().find(function (s) { return s.id === id; }) || null;
  }

  function checkSellerPin(id, pin) {
    const seller = findSeller(id);
    if (!seller) return { ok: false, error: 'Vendedor não encontrado.' };
    if (!seller.password) return { ok: false, error: 'Este vendedor ainda não tem senha cadastrada.' };
    if (String(seller.password) !== String(pin == null ? '' : pin).trim()) return { ok: false, error: 'Senha incorreta.' };
    return { ok: true, seller: seller };
  }

  /* ---------- caixa: entradas e saídas ---------- */
  function getCash() {
    const stored = readJSON(STORAGE.cash, []);
    return Array.isArray(stored) ? stored : [];
  }

  function addCashEntry(data) {
    const amount = Math.round((Number(data.amount) || 0) * 100) / 100;
    if (!(amount > 0)) return { ok: false, error: 'Informe um valor maior que zero.' };
    const payments = getPayments();
    const method = payments.find(function (p) { return p.id === data.methodId; }) || payments[0];
    const openSession = currentCashSession();
    const entry = {
      id: newId('cx'),
      sessionId: openSession ? openSession.id : '',
      type: data.type === 'out' ? 'out' : 'in',
      amount: amount,
      methodId: method.id,
      methodLabel: method.label,
      methodKind: method.kind,
      sellerId: data.sellerId || '',
      sellerName: data.sellerName || '',
      shift: data.shift || '',
      note: String(data.note || '').trim(),
      createdAt: new Date().toISOString()
    };
    const list = getCash();
    list.unshift(entry);
    writeJSON(STORAGE.cash, list.slice(0, 300));
    return { ok: true, entry: entry };
  }

  function removeCashEntry(id) {
    writeJSON(STORAGE.cash, getCash().filter(function (e) { return e.id !== id; }));
    return true;
  }

  function cashSummary(entries) {
    const list = entries || getCash();
    const summary = { in: 0, out: 0, balance: 0, byMethod: {} };
    getPayments().forEach(function (p) {
      summary.byMethod[p.id] = { label: p.label, kind: p.kind, in: 0, out: 0, net: 0 };
    });
    list.forEach(function (entry) {
      const value = Number(entry.amount) || 0;
      if (!summary.byMethod[entry.methodId]) {
        summary.byMethod[entry.methodId] = { label: entry.methodLabel || entry.methodId, kind: entry.methodKind || 'card', in: 0, out: 0, net: 0 };
      }
      if (entry.type === 'out') {
        summary.out += value;
        summary.byMethod[entry.methodId].out += value;
        summary.byMethod[entry.methodId].net -= value;
      } else {
        summary.in += value;
        summary.byMethod[entry.methodId].in += value;
        summary.byMethod[entry.methodId].net += value;
      }
    });
    summary.balance = summary.in - summary.out;
    return summary;
  }

  /* ---------- turnos de caixa: abertura, fundo e fechamento ---------- */
  function getCashSessions() {
    const stored = readJSON(STORAGE.cashSessions, []);
    return Array.isArray(stored) ? stored : [];
  }

  function saveCashSessions(list) { writeJSON(STORAGE.cashSessions, list.slice(0, 200)); }

  function currentCashSession() {
    return getCashSessions().find(function (s) { return s.status === 'open'; }) || null;
  }

  /* Abre o turno com o fundo de caixa (valor inicial) e o vendedor responsável. */
  function openCashSession(data) {
    const input = data || {};
    if (currentCashSession()) return { ok: false, error: 'Já existe um caixa aberto. Feche o turno antes de abrir outro.' };
    const amount = Math.round((Number(input.amount) || 0) * 100) / 100;
    if (amount < 0) return { ok: false, error: 'Informe um fundo de caixa válido.' };
    const session = {
      id: newId('turno'),
      sellerId: input.sellerId || '',
      sellerName: input.sellerName || '',
      shift: input.shift || '',
      openingAmount: amount,
      closingAmount: null,
      note: '',
      status: 'open',
      openedAt: new Date().toISOString(),
      closedAt: null
    };
    const list = getCashSessions();
    list.unshift(session);
    saveCashSessions(list);
    return { ok: true, session: session };
  }

  function closeCashSession(data) {
    const input = data || {};
    const list = getCashSessions();
    const index = list.findIndex(function (s) { return s.status === 'open'; });
    if (index === -1) return { ok: false, error: 'Nenhum caixa aberto para fechar.' };
    const session = list[index];
    session.status = 'closed';
    session.closedAt = new Date().toISOString();
    session.closingAmount = Math.round((Number(input.amount) || 0) * 100) / 100;
    session.note = String(input.note || '').trim();
    saveCashSessions(list);
    return { ok: true, session: session };
  }

  /* Movimentos vinculados a um turno específico. */
  function sessionSummary(sessionId) {
    const entries = getCash().filter(function (e) { return e.sessionId === sessionId; });
    return cashSummary(entries);
  }

  /* ---------- cupons de desconto ---------- */
  function getCoupons() {
    const stored = readJSON(STORAGE.coupons, []);
    return Array.isArray(stored) ? stored : [];
  }

  function saveCoupons(list) { writeJSON(STORAGE.coupons, list.slice(0, 100)); }

  function addCoupon(data) {
    const input = data || {};
    const code = String(input.code || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!code) return { ok: false, error: 'Informe o código do cupom.' };
    if (getCoupons().some(function (c) { return c.code === code; })) {
      return { ok: false, error: 'Já existe um cupom com esse código.' };
    }
    const scope = ['all', 'category', 'product'].indexOf(input.scope) !== -1 ? input.scope : 'all';
    const type = input.type === 'fixed' ? 'fixed' : 'percent';
    const value = Math.round((Number(input.value) || 0) * 100) / 100;
    if (!(value > 0)) return { ok: false, error: 'Informe um desconto maior que zero.' };
    if (type === 'percent' && value > 100) return { ok: false, error: 'O percentual não pode passar de 100%.' };
    let target = '';
    if (scope === 'category') {
      target = String(input.target || '').trim();
      if (!target) return { ok: false, error: 'Escolha a categoria do cupom.' };
    } else if (scope === 'product') {
      target = String(input.target || '').trim();
      if (!target) return { ok: false, error: 'Escolha o produto do cupom.' };
    }
    const coupon = {
      id: newId('cupom'),
      code: code,
      scope: scope,
      type: type,
      value: value,
      target: target,
      active: true,
      createdAt: new Date().toISOString()
    };
    const list = getCoupons();
    list.unshift(coupon);
    saveCoupons(list);
    return { ok: true, coupon: coupon };
  }

  function removeCoupon(id) {
    saveCoupons(getCoupons().filter(function (c) { return c.id !== id; }));
    return true;
  }

  function findCoupon(code) {
    const wanted = String(code || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!wanted) return null;
    return getCoupons().find(function (c) { return c.code === wanted && c.active !== false; }) || null;
  }

  /* Base de cálculo do cupom sobre os itens do pedido ([{id, category, price, qty}]). */
  function couponBase(coupon, items) {
    const list = items || [];
    if (coupon.scope === 'product') {
      return list.filter(function (i) { return String(i.id) === String(coupon.target); })
        .reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
    }
    if (coupon.scope === 'category') {
      return list.filter(function (i) { return i.category === coupon.target; })
        .reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
    }
    return list.reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
  }

  function couponDiscount(coupon, items) {
    if (!coupon) return 0;
    const base = couponBase(coupon, items);
    const value = coupon.type === 'fixed' ? Math.min(coupon.value, base) : base * (coupon.value / 100);
    return Math.round(Math.max(0, value) * 100) / 100;
  }

  function couponScopeLabel(coupon) {
    if (coupon.scope === 'category') return 'categoria "' + coupon.target + '"';
    if (coupon.scope === 'product') {
      const product = getProducts().find(function (p) { return String(p.id) === String(coupon.target); });
      return 'produto "' + (product ? product.name : coupon.target) + '"';
    }
    return 'todo o pedido';
  }

  function couponLabel(coupon) {
    const amount = coupon.type === 'percent' ? coupon.value + '%' : formatEuro(coupon.value);
    return coupon.code + ' · ' + amount + ' em ' + couponScopeLabel(coupon);
  }

  /* ---------- clientes ---------- */
  function getCustomers() {
    const stored = readJSON(STORAGE.customers, []);
    return Array.isArray(stored) ? stored : [];
  }

  function saveCustomers(list) { writeJSON(STORAGE.customers, list.slice(0, 200)); }

  function currentCustomer() {
    const id = localStorage.getItem(STORAGE.customerSession);
    if (!id) return null;
    return getCustomers().find(function (c) { return c.id === id; }) || null;
  }

  function registerCustomer(data) {
    const name = String(data.name || '').trim();
    const phone = String(data.phone || '').trim();
    const address = String(data.address || '').trim();
    if (!name || !phone || !address) return { ok: false, error: 'accountMissing' };
    if (digits(phone).length < 8) return { ok: false, error: 'accountMissing' };
    const list = getCustomers();
    if (list.some(function (c) { return digits(c.phone) === digits(phone); })) {
      return { ok: false, error: 'accountExisting' };
    }
    const customer = {
      id: newId('cli'),
      name: name,
      phone: phone,
      address: address,
      eircode: String(data.eircode || '').trim().toUpperCase(),
      lat: null,
      lng: null,
      accuracy: null,
      createdAt: new Date().toISOString()
    };
    list.unshift(customer);
    saveCustomers(list);
    localStorage.setItem(STORAGE.customerSession, customer.id);
    return { ok: true, customer: customer };
  }

  /* Cadastro manual no painel: não faz login na loja (sem sessão de cliente). */
  function addCustomer(data) {
    const input = data || {};
    const name = String(input.name || '').trim();
    const phone = String(input.phone || '').trim();
    const address = String(input.address || '').trim();
    if (!name) return { ok: false, error: 'Informe o nome do cliente.' };
    if (digits(phone).length < 8) return { ok: false, error: 'Informe um telefone válido (com DDD).' };
    if (getCustomers().some(function (c) { return digits(c.phone) === digits(phone); })) {
      return { ok: false, error: 'Já existe um cliente com esse telefone.' };
    }
    const customer = {
      id: newId('cli'),
      name: name,
      phone: phone,
      address: address,
      eircode: String(input.eircode || '').trim().toUpperCase(),
      lat: null,
      lng: null,
      accuracy: null,
      manual: true,
      createdAt: new Date().toISOString()
    };
    const list = getCustomers();
    list.unshift(customer);
    saveCustomers(list);
    return { ok: true, customer: customer };
  }

  function loginCustomer(phone) {
    const found = getCustomers().find(function (c) { return digits(c.phone) === digits(phone); });
    if (!found) return { ok: false, error: 'accountNotFound' };
    localStorage.setItem(STORAGE.customerSession, found.id);
    return { ok: true, customer: found };
  }

  function logoutCustomer() {
    localStorage.removeItem(STORAGE.customerSession);
  }

  function updateCustomer(id, patch) {
    const list = getCustomers();
    const index = list.findIndex(function (c) { return c.id === id; });
    if (index === -1) return { ok: false, error: 'accountNotFound' };
    const next = Object.assign({}, list[index], patch);
    if (!String(next.name || '').trim() || !String(next.phone || '').trim() || !String(next.address || '').trim()) {
      return { ok: false, error: 'accountMissing' };
    }
    list[index] = next;
    saveCustomers(list);
    return { ok: true, customer: next };
  }

  function setCustomerLocation(id, lat, lng, accuracy) {
    return updateCustomer(id, { lat: lat, lng: lng, accuracy: accuracy || null });
  }

  /* Compras de um cliente, casadas pelo telefone (loja e balcão). */
  function customerOrders(phone) {
    const wanted = digits(phone);
    if (!wanted) return [];
    return getOrders().filter(function (order) {
      const orderPhone = order.customer && order.customer.phone ? digits(order.customer.phone) : '';
      return orderPhone && orderPhone === wanted;
    });
  }

  /* Progresso do cartão fidelidade: a cada `goal` compras o cliente ganha o brinde. */
  function loyaltyProgress(customer) {
    const settings = getSettings();
    const loyalty = settings.loyalty || {};
    const goal = Math.max(1, parseInt(loyalty.goal, 10) || 5);
    const count = customer ? customerOrders(customer.phone).length : 0;
    const into = count % goal;
    const reached = count > 0 && into === 0;
    const shown = reached ? goal : into;
    return {
      enabled: loyalty.enabled !== false,
      goal: goal,
      gift: String(loyalty.gift || '').trim(),
      count: count,
      shown: shown,
      remaining: reached ? 0 : goal - into,
      reached: reached
    };
  }

  /* ---------- pedidos / acompanhamento ---------- */
  const ORDER_STATUSES = [
    { key: 'novo', labelKey: 'statusNovo' },
    { key: 'separacao', labelKey: 'statusSeparacao' },
    { key: 'entrega', labelKey: 'statusEntrega' },
    { key: 'concluido', labelKey: 'statusConcluido' }
  ];

  function getOrders() {
    const stored = readJSON(STORAGE.orders, []);
    return Array.isArray(stored) ? stored : [];
  }

  function statusLabel(status) {
    const found = ORDER_STATUSES.find(function (s) { return s.key === status; });
    return t(found ? found.labelKey : 'statusNovo');
  }

  function trackMessage(order, lang) {
    const l = lang || getLang();
    const en = l === 'en-IE';
    const lines = (order.items || []).map(function (item) {
      return '• ' + item.qty + 'x ' + item.name + ' — ' + formatEuro(item.price * item.qty);
    }).join('\n');
    const customer = order.customer || {};
    return (en ? 'ORDER UPDATE — ' : 'ATUALIZAÇÃO DO PEDIDO — ') + STORE.name.toUpperCase() + '\n' +
      (en ? 'Order: ' : 'Pedido: ') + order.id + '\n' +
      (en ? 'Status: ' : 'Status: ') + statusLabel(order.status) + '\n' +
      (en ? 'Customer: ' : 'Cliente: ') + (customer.name || '—') + '\n' +
      (en ? 'Delivery: ' : 'Entrega: ') + (order.delivery || '—') + '\n' +
      (en ? 'Payment: ' : 'Pagamento: ') + (order.payment || '—') + '\n' +
      (en ? 'Items:\n' : 'Itens:\n') + lines + '\n\n' +
      (en ? 'Total: ' : 'Total: ') + formatEuro(order.total) + '\n\n' +
      (en ? 'Demo message from the store model. Fictional WhatsApp number.' : 'Mensagem demonstrativa do modelo de loja. Número de WhatsApp fictício.');
  }

  return {
    escape: sbEscape,
    digits: digits,
    newId: newId,
    LANGS: LANGS,
    getLang: getLang,
    setLang: setLang,
    t: t,
    applyI18n: applyI18n,
    getProducts: getProducts,
    addProduct: addProduct,
    removeProduct: removeProduct,
    getStock: getStock,
    setStock: setStock,
    takeStock: takeStock,
    canSell: canSell,
    getCategories: getCategories,
    addCategory: addCategory,
    removeCategory: removeCategory,
    getPayments: getPayments,
    addPayment: addPayment,
    removePayment: removePayment,
    PAYMENT_KINDS: PAYMENT_KINDS,
    getSettings: getSettings,
    saveSettings: saveSettings,
    getSellers: getSellers,
    saveSellers: saveSellers,
    addSeller: addSeller,
    removeSeller: removeSeller,
    findSeller: findSeller,
    checkSellerPin: checkSellerPin,
    validateSellerPin: validateSellerPin,
    getCash: getCash,
    addCashEntry: addCashEntry,
    removeCashEntry: removeCashEntry,
    cashSummary: cashSummary,
    getCashSessions: getCashSessions,
    currentCashSession: currentCashSession,
    openCashSession: openCashSession,
    closeCashSession: closeCashSession,
    sessionSummary: sessionSummary,
    getCoupons: getCoupons,
    addCoupon: addCoupon,
    removeCoupon: removeCoupon,
    findCoupon: findCoupon,
    couponDiscount: couponDiscount,
    couponLabel: couponLabel,
    couponScopeLabel: couponScopeLabel,
    getCustomers: getCustomers,
    currentCustomer: currentCustomer,
    registerCustomer: registerCustomer,
    addCustomer: addCustomer,
    loginCustomer: loginCustomer,
    logoutCustomer: logoutCustomer,
    updateCustomer: updateCustomer,
    setCustomerLocation: setCustomerLocation,
    customerOrders: customerOrders,
    loyaltyProgress: loyaltyProgress,
    getOrders: getOrders,
    ORDER_STATUSES: ORDER_STATUSES,
    statusLabel: statusLabel,
    trackMessage: trackMessage
  };
})();

/* getProducts() é usado também por getProduct() em config.js. */
function getProducts() { return SB.getProducts(); }
