/* Sabor Brasil Market — frente de loja (modelo demonstrativo) */

(function () {
  'use strict';

  let cart = readJSON(STORAGE.cart, []);
  let category = 'Todos';
  let query = '';
  let mode = 'whatsapp';
  let payMethodId = '';
  let lastFocused = null;
  let toastTimer = null;
  let suggestItems = [];
  let suggestIndex = -1;
  let accountTab = 'login';
  let accountOpenFrom = null;
  let coupon = null;

  const $ = function (id) { return document.getElementById(id); };
  const t = SB.t;
  const esc = SB.escape;

  function products() { return SB.getProducts(); }

  /* Busca: normaliza acentos e casa por texto, iniciais ("pdq" → Pão de queijo),
     iniciais de palavras-chave e subsequência ("pcnh" → Picanha). */
  const STOP_WORDS = ['de', 'da', 'do', 'das', 'dos', 'com', 'para', 'tipo', 'no', 'na', 'nos', 'nas', 'e', 'a', 'o', 'em', 'por', 'sem'];

  function normalizeText(value) {
    return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function isSubsequence(needle, haystack) {
    let i = 0;
    for (let j = 0; j < haystack.length && i < needle.length; j++) {
      if (haystack.charAt(j) === needle.charAt(i)) i++;
    }
    return i === needle.length;
  }

  function scoreProduct(product, rawQuery) {
    const q = normalizeText(rawQuery).replace(/\s+/g, ' ').trim();
    if (!q) return 0;
    const name = normalizeText(product.name);
    const categoryName = normalizeText(product.category);
    const compact = q.replace(/\s+/g, '');
    const words = name.split(/[^a-z0-9]+/).filter(Boolean);
    const keyWords = words.filter(function (w) { return STOP_WORDS.indexOf(w) === -1; });
    const initialsAll = words.map(function (w) { return w.charAt(0); }).join('');
    const initialsKey = (keyWords.length ? keyWords : words).map(function (w) { return w.charAt(0); }).join('');
    let score = 0;

    const nameIndex = name.indexOf(q);
    if (nameIndex === 0) score = Math.max(score, 120);
    else if (nameIndex > 0 && compact.length >= 2) score = Math.max(120 - Math.min(nameIndex, 20), score);

    /* Uma letra só: início do nome vale mais; senão, início de palavra relevante. */
    if (compact.length === 1) {
      if (name.charAt(0) === compact) return 120;
      return keyWords.some(function (w) { return w.charAt(0) === compact; }) ? 100 : 0;
    }

    if (compact.length >= 2 && categoryName.indexOf(q) !== -1) score = Math.max(score, 60);

    if (compact.length >= 2) {
      [initialsAll, initialsKey].forEach(function (initials) {
        if (initials.indexOf(compact) === 0) score = Math.max(score, 110);
        else if (initials.indexOf(compact) !== -1) score = Math.max(score, 90);
        else if (isSubsequence(compact, initials)) score = Math.max(score, 80);
      });
      if (words.some(function (w) { return w.indexOf(compact) === 0; })) score = Math.max(score, 85);
    }

    const tokens = q.split(' ').filter(Boolean);
    if (tokens.length > 1) {
      const allMatch = tokens.every(function (token) {
        return words.some(function (w) { return w.indexOf(token) === 0; }) || name.indexOf(token) !== -1;
      });
      if (allMatch) score = Math.max(score, 95);
    }

    if (!score && compact.length >= 2 && isSubsequence(compact, name)) score = 55;
    return score;
  }

  function searchProducts(rawQuery) {
    return products().map(function (product) {
      return { product: product, score: scoreProduct(product, rawQuery) };
    }).filter(function (entry) { return entry.score > 0; })
      .sort(function (a, b) {
        return b.score - a.score || a.product.name.localeCompare(b.product.name, 'pt-BR');
      })
      .map(function (entry) { return entry.product; });
  }

  function deliveryMethod() {
    const checked = document.querySelector('input[name="delivery"]:checked');
    return checked ? checked.value : 'dublin';
  }

  function deliveryLabel(method) {
    if (method === 'anpost') return t('deliveryAnpostLabel');
    if (method === 'pickup') return t('deliveryPickupLabel');
    return t('deliveryDublinLabel');
  }

  function totals() {
    const lines = orderLines().filter(function (line) { return line.price != null; });
    const subtotal = lines.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
    const method = deliveryMethod();
    let shipping = 0;
    if (subtotal > 0) {
      if (method === 'dublin') {
        shipping = subtotal >= STORE.freeShippingThreshold ? 0 : STORE.dublinShippingFee;
      } else if (method === 'anpost') {
        shipping = STORE.anpostShippingFee;
      }
    }
    const discount = coupon ? Math.min(SB.couponDiscount(coupon, lines), subtotal) : 0;
    const total = Math.max(0, subtotal + shipping - discount);
    return { subtotal: subtotal, shipping: shipping, discount: discount, total: total };
  }

  function itemCount() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  /* ---------- cabeçalho, banner, faixa de entrega ---------- */
  /* Logo da loja: quando definida no painel, ocupa o lugar da marca padrão
     (ícone + nome). Altura fixa no CSS, então o topo nunca quebra. */
  function applyLogo(image) {
    const logo = $('brandLogo');
    const fallback = $('brandDefault');
    if (!logo) return;
    if (image) {
      logo.onerror = function () {
        logo.hidden = true;
        if (fallback) fallback.hidden = false;
      };
      logo.src = image;
      logo.hidden = false;
      if (fallback) fallback.hidden = true;
    } else {
      logo.hidden = true;
      logo.removeAttribute('src');
      if (fallback) fallback.hidden = false;
    }
  }

  function renderChrome() {
    const settings = SB.getSettings();
    const banner = settings.banner;

    $('searchIcon').innerHTML = icon('search', 18);
    $('cartIcon').innerHTML = icon('cart', 18);
    $('closeCart').innerHTML = icon('close', 18);
    $('closeModal').innerHTML = icon('close', 18);
    $('closeAccount').innerHTML = icon('close', 18);
    $('closePopup').innerHTML = icon('close', 18);
    $('regionChip').innerHTML = icon('pin', 16) + '<span>' + t('regionChip') + '</span>';

    /* logo da loja (definida no painel) substitui a marca padrão do topo */
    applyLogo(settings.logo && settings.logo.image);

    /* botão flutuante do WhatsApp (configurável no painel) */
    renderWhatsAppFloat();

    /* idioma: duas bandeiras clicáveis (Brasil / Irlanda) */
    const currentLang = SB.getLang();
    document.querySelectorAll('#langSwitch .lang-flag').forEach(function (btn) {
      const active = btn.dataset.lang === currentLang;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    });

    /* banner principal configurável no painel */
    const hero = document.querySelector('.hero');
    if (hero) hero.hidden = banner.visible === false;
    /* Texto padrão do banner acompanha o idioma; texto personalizado no painel é mantido. */
    const pick = function (value, key) {
      return !value || value === SB.t(key, null, 'pt-BR') ? t(key) : value;
    };
    $('heroEyebrow').textContent = pick(banner.eyebrow, 'heroEyebrow');
    $('heroTitle').textContent = pick(banner.headline, 'heroTitle');
    $('heroCopy').textContent = pick(banner.copy, 'heroCopy');
    $('heroCta').innerHTML = esc(pick(banner.cta, 'heroCtaProducts')) + ' ' + icon('right', 16);

    $('heroArt').innerHTML = ART.hero + '<figcaption>' + esc(t('heroArtCaption')) + '</figcaption>';
    const bannerImage = banner.image || HERO_IMAGE;
    if (bannerImage) {
      const img = document.createElement('img');
      img.className = 'hero-photo';
      img.src = bannerImage;
      img.alt = banner.headline || t('heroArtAlt');
      img.width = 1280; img.height = 720;
      img.loading = 'eager';
      img.decoding = 'async';
      img.fetchPriority = 'high';
      img.onload = function () {
        $('heroArt').classList.add('has-photo');
        const caption = $('heroArt').querySelector('figcaption');
        if (caption) caption.textContent = t('heroArtCaptionPhoto');
      };
      img.onerror = function () { img.remove(); };
      $('heroArt').prepend(img);
    }

    const strip = [
      [icon('truck', 20), t('deliveryDublin'), formatEuro(STORE.dublinShippingFee) + ' · ' + t('deliveryDublinNote').toLowerCase()],
      [icon('package', 20), t('deliveryAnpost'), formatEuro(STORE.anpostShippingFee) + ' · 1–2 ' + (SB.getLang() === 'en-IE' ? 'working days' : 'dias úteis')],
      [icon('store', 20), t('deliveryPickup'), t('free') + ' · Dublin 1']
    ];
    $('deliveryStrip').innerHTML = strip.map(function (item) {
      return '<div class="delivery-item">' + item[0] +
        '<div><strong>' + esc(item[1]) + '</strong><span>' + esc(item[2]) + '</span></div></div>';
    }).join('') +
      '<button class="delivery-cta" id="deliveryCta" type="button">' +
      icon('truck', 16) + ' ' + (SB.getLang() === 'en-IE' ? 'See delivery times' : 'Ver horários de entrega') + '</button>';

    renderAccountButton();
    SB.applyI18n();
  }

  function renderAccountButton() {
    const customer = SB.currentCustomer();
    $('accountIcon').innerHTML = icon(customer ? 'user' : 'user', 15);
    $('accountLabel').textContent = customer ? customer.name.split(' ')[0] : t('accountButton');
    $('accountButton').classList.toggle('is-logged', !!customer);
    if ($('navAccountIcon')) {
      $('navAccountIcon').innerHTML = icon('user', 20);
      $('navAccountIcon').classList.toggle('is-on', !!customer);
    }
    if ($('navCartIcon')) $('navCartIcon').innerHTML = icon('cart', 20);
    if ($('navHomeIcon')) $('navHomeIcon').innerHTML = icon('home', 20);
    if ($('navProductsIcon')) $('navProductsIcon').innerHTML = icon('store', 20);
    if ($('navSearchIcon')) $('navSearchIcon').innerHTML = icon('search', 20);
    if ($('cartBarBtnIcon')) $('cartBarBtnIcon').innerHTML = icon('cart', 15);
  }

  /* ---------- etapas do pedido (orientação no telefone) ---------- */
  function renderSteps() {
    const wrap = $('checkoutSteps');
    if (!wrap) return;
    const count = itemCount();
    const details = !!($('custName').value.trim() && $('custPhone').value.trim() && $('custAddress').value.trim());
    const steps = [
      { label: t('stepItems'), done: count > 0 },
      { label: t('stepDetails'), done: count > 0 && details },
      { label: t('stepFinish'), done: false }
    ];
    let current = 0;
    if (count > 0) current = 1;
    if (count > 0 && details) current = 2;
    wrap.innerHTML = steps.map(function (step, index) {
      const state = index < current ? 'is-done' : index === current ? 'is-current' : '';
      return '<li class="' + state + '">' +
        '<span class="step-num">' + (index < current ? icon('check', 11) : (index + 1)) + '</span>' +
        '<span>' + esc(step.label) + '</span></li>';
    }).join('');
  }

  /* ---------- barra de carrinho flutuante ---------- */
  function renderCartBar() {
    const bar = $('cartBar');
    if (!bar) return;
    const count = itemCount();
    const open = $('cartDrawer').classList.contains('is-open') ||
      $('checkoutModal').open || $('accountModal').open || $('popupModal').open;
    const show = count > 0 && !open;
    bar.hidden = !show;
    if (!show) return;
    const tt = totals();
    $('cartBarCount').textContent = count === 1 ? t('cartBarOne') : t('cartBarMany', { n: count });
    $('cartBarTotal').textContent = formatEuro(tt.total);
    if ($('navCartCount')) {
      $('navCartCount').hidden = count === 0;
      $('navCartCount').textContent = count;
    }
  }

  /* ---------- navegação fixa do telefone ---------- */
  function setActiveNav(name) {
    document.querySelectorAll('.mobile-nav-item').forEach(function (item) {
      const on = item.dataset.nav === name;
      item.classList.toggle('is-active', on);
      if (on) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
  }

  function updateActiveNav() {
    if (!document.querySelector('.mobile-nav-item')) return;
    const catalog = $('catalogo');
    const top = catalog.getBoundingClientRect().top;
    if (top <= window.innerHeight * 0.45) setActiveNav('products');
    else setActiveNav('home');
  }

  /* ---------- categorias e produtos ---------- */
  function renderTabs() {
    $('categoryTabs').innerHTML = SB.getCategories(true).map(function (cat) {
      return '<button class="tab" type="button" role="tab" data-category="' + esc(cat) + '" ' +
        'aria-selected="' + (cat === category) + '">' + esc(cat) + '</button>';
    }).join('');
  }

  /* Foto local primeiro; se falhar, tenta a URL remota; se falhar, usa o SVG. */
  function imageTag(key, alt) {
    const size = PHOTO_SIZES[key] || [400, 400];
    let handler = "this.onerror=null;this.src=artDataURI('" + key + "');";
    if (PHOTO_URLS[key]) {
      handler = "this.onerror=function(){this.onerror=null;this.src='" + PHOTO_URLS[key] +
        "';this.onerror=function(){this.onerror=null;this.src=artDataURI('" + key + "')}};";
    }
    return '<img src="assets/img/' + key + '.jpg" alt="' + esc(alt) +
      '" width="' + size[0] + '" height="' + size[1] + '" loading="lazy" decoding="async" onerror="' + handler + '">';
  }

  function productArt(product) {
    if (product && product.image) {
      return '<img src="' + esc(product.image) + '" alt="' + esc(product.name) +
        '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=artDataURI(\'' +
        esc(product.art || 'arroz') + '\')">';
    }
    return imageTag(product.art, product.name);
  }

  function renderCategoryTiles() {
    $('categoryTiles').innerHTML = CATEGORY_TILES.map(function (tile) {
      const active = tile.label === category;
      return '<button type="button" class="category-tile' + (active ? ' is-active' : '') +
        '" data-category="' + esc(tile.label) + '">' +
        '<span class="category-tile-media">' + imageTag(tile.art, tile.label) + '</span>' +
        '<span class="category-tile-label">' + esc(tile.label) + '</span>' +
        '</button>';
    }).join('');
  }

  /* URL pública de um produto. Serve de destino dos botões de compartilhar e
     de link direto (?produto=<id>) — o applySeo() reconhece esse parâmetro. */
  function productUrl(p) {
    return location.origin + location.pathname + '?produto=' + encodeURIComponent(String(p.id));
  }

  function renderProducts() {
    const list = products();
    const visible = list.filter(function (p) {
      const matchCategory = category === 'Todos' || p.category === category;
      return matchCategory && (!query || scoreProduct(p, query) > 0);
    });

    $('catalogTitle').textContent = category === 'Todos' ? t('catalogAll') : category;
    $('catalogCount').textContent = visible.length + ' ' + (visible.length === 1 ? t('catalogItem') : t('catalogItems'));
    $('catalogMeta').textContent = t('catalogMeta');

    if (!visible.length) {
      $('productsGrid').innerHTML =
        '<div class="empty-state"><h3>' + t('searchEmpty') + '</h3>' +
        '<p>' + t('searchEmptyHint') + '</p>' +
        '<button class="btn btn-outline" type="button" id="resetFilters">' + t('searchClear') + '</button></div>';
      $('resetFilters').addEventListener('click', function () {
        query = ''; category = 'Todos'; $('searchInput').value = '';
        closeSuggestions();
        renderTabs(); renderCategoryTiles(); renderProducts();
      });
      return;
    }

    $('productsGrid').innerHTML = visible.map(function (p) {
      const available = inStock(p);
      const line = cart.find(function (item) { return item.id === p.id; });
      const qty = line ? line.qty : 0;
      return '<article class="product-card" data-product="' + p.id + '">' +
        '<div class="product-media">' +
          productArt(p) +
          (p.badge ? '<span class="product-badge">' + esc(p.badge) + '</span>' : '') +
          (available ? '' : '<span class="product-badge">' + t('paused') + '</span>') +
        '</div>' +
        '<div class="product-body">' +
          '<span class="product-category">' + esc(p.category) + '</span>' +
          '<h3 class="product-name">' + esc(p.name) + '</h3>' +
          '<span class="product-unit">' + esc(p.unit) + '</span>' +
          '<div class="product-bottom">' +
            '<span class="product-price">' + formatEuro(effectivePrice(p)) + '</span>' +
            (available
              ? (qty === 0
                ? '<button class="btn btn-outline btn-sm" type="button" data-add="' + p.id + '">' + t('add') + '</button>'
                : '<div class="stepper"><button type="button" data-qty="' + p.id + '" data-delta="-1" aria-label="' + t('decrease') + '">' + icon('minus', 15) + '</button>' +
                  '<span>' + qty + '</span><button type="button" data-qty="' + p.id + '" data-delta="1" aria-label="' + t('increase') + '">' + icon('plus', 15) + '</button></div>')
              : '<button class="btn btn-outline btn-sm" type="button" disabled>' + t('unavailable') + '</button>') +
          '</div>' +
          '<div class="product-share">' +
            '<span class="product-share-label">' + t('shareLabel') + '</span>' +
            '<a class="product-share-btn" href="https://wa.me/?text=' + encodeURIComponent(p.name + ' — ' + formatEuro(effectivePrice(p)) + ' | ' + productUrl(p)) + '" target="_blank" rel="noopener" aria-label="' + t('shareWhatsapp') + ': ' + esc(p.name) + '" title="' + t('shareWhatsapp') + '">' + icon('message', 15) + '</a>' +
            '<a class="product-share-btn" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(productUrl(p)) + '" target="_blank" rel="noopener" aria-label="' + t('shareFacebook') + ': ' + esc(p.name) + '" title="' + t('shareFacebook') + '">' + icon('facebook', 15) + '</a>' +
            '<a class="product-share-btn" href="https://twitter.com/intent/tweet?url=' + encodeURIComponent(productUrl(p)) + '&text=' + encodeURIComponent(p.name) + '" target="_blank" rel="noopener" aria-label="' + t('shareX') + ': ' + esc(p.name) + '" title="' + t('shareX') + '">' + icon('x', 15) + '</a>' +
            '<button class="product-share-btn" type="button" data-share-copy="' + p.id + '" aria-label="' + t('shareCopy') + ': ' + esc(p.name) + '" title="' + t('shareCopy') + '">' + icon('copy', 15) + '</button>' +
            (navigator.share ? '<button class="product-share-btn" type="button" data-share-native="' + p.id + '" aria-label="' + t('shareNative') + ': ' + esc(p.name) + '" title="' + t('shareNative') + '">' + icon('share', 15) + '</button>' : '') +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- busca ---------- */
  function renderSuggestions() {
    const box = $('searchSuggest');
    const input = $('searchInput');
    if (!box || !input) return;
    const raw = input.value.trim();
    suggestItems = raw ? searchProducts(raw).slice(0, 6) : [];
    suggestIndex = -1;

    if (!raw) {
      box.hidden = true;
      box.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      return;
    }

    if (!suggestItems.length) {
      box.innerHTML = '<p class="search-suggest-empty">' + esc(t('searchNoResults', { q: raw })) + '</p>';
      box.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      input.removeAttribute('aria-activedescendant');
      return;
    }

    box.innerHTML = suggestItems.map(function (p, index) {
      return '<button class="search-suggest-item" type="button" role="option" id="searchOpt' + index +
        '" aria-selected="false" data-suggest-id="' + p.id + '">' +
        '<span class="search-suggest-thumb">' + productArt(p) + '</span>' +
        '<span class="search-suggest-info">' +
          '<span class="search-suggest-name">' + esc(p.name) + '</span>' +
          '<span class="search-suggest-meta">' + esc(p.category) + '</span>' +
        '</span>' +
        '<span class="search-suggest-price">' + formatEuro(effectivePrice(p)) + '</span>' +
      '</button>';
    }).join('');
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function closeSuggestions() {
    const box = $('searchSuggest');
    const input = $('searchInput');
    if (!box || !input) return;
    box.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    suggestIndex = -1;
  }

  function highlightSuggestion(nextIndex) {
    const box = $('searchSuggest');
    const input = $('searchInput');
    if (!box || !input || !suggestItems.length) return;
    const options = box.querySelectorAll('.search-suggest-item');
    if (!options.length) return;
    if (nextIndex < 0) nextIndex = options.length - 1;
    if (nextIndex >= options.length) nextIndex = 0;
    suggestIndex = nextIndex;
    options.forEach(function (option, index) {
      option.setAttribute('aria-selected', String(index === suggestIndex));
      option.classList.toggle('is-active', index === suggestIndex);
    });
    input.setAttribute('aria-activedescendant', 'searchOpt' + suggestIndex);
    options[suggestIndex].scrollIntoView({ block: 'nearest' });
  }

  /* Ao escolher uma sugestão: filtra a grade pelo produto e rola até ele. */
  function chooseSuggestion(id) {
    const product = getProduct(id);
    if (!product) return;
    const input = $('searchInput');
    input.value = product.name;
    query = product.name;
    category = 'Todos';
    closeSuggestions();
    renderTabs();
    renderCategoryTiles();
    renderProducts();
    const card = Array.prototype.find.call(
      document.querySelectorAll('#productsGrid .product-card'),
      function (el) { return el.querySelector('.product-name') && el.querySelector('.product-name').textContent === product.name; }
    );
    if (card) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      card.classList.add('is-highlighted');
      window.setTimeout(function () { card.classList.remove('is-highlighted'); }, 1600);
    }
  }

  /* ---------- carrinho ---------- */
  function renderCartLines() {
    if (!cart.length) {
      $('cartItems').innerHTML = '<p class="cart-empty">' + t('cartEmpty') + '</p>';
      return;
    }
    $('cartItems').innerHTML = cart.map(function (item) {
      const p = getProduct(item.id);
      if (!p) return '';
      return '<div class="cart-line">' +
        '<div class="cart-line-info"><p>' + esc(p.name) + '</p>' +
        '<span>' + formatEuro(effectivePrice(p) * item.qty) + '</span></div>' +
        '<div class="stepper">' +
          '<button type="button" data-qty="' + p.id + '" data-delta="-1" aria-label="' + t('decrease') + '">' + icon('minus', 14) + '</button>' +
          '<span>' + item.qty + '</span>' +
          '<button type="button" data-qty="' + p.id + '" data-delta="1" aria-label="' + t('increase') + '">' + icon('plus', 14) + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderCoupon() {
    const hint = $('couponHint');
    if (!hint) return;
    if (coupon) {
      const value = Math.min(SB.couponDiscount(coupon, orderLines()), totals().subtotal);
      hint.hidden = false;
      hint.classList.remove('is-error');
      hint.textContent = t('couponApplied', { code: coupon.code, value: formatEuro(value) });
    } else {
      hint.hidden = true;
      hint.classList.remove('is-error');
      hint.textContent = '';
    }
  }

  function updateUI() {
    const tt = totals();
    const count = itemCount();

    $('headerCartCount').textContent = count;
    $('headerCartTotal').textContent = formatEuro(tt.total);
    $('drawerItemCount').textContent = count === 1 ? t('cartCountOne') : t('cartCountMany', { n: count });

    const remaining = Math.max(0, STORE.freeShippingThreshold - tt.subtotal);
    const percent = Math.min(100, Math.round((tt.subtotal / STORE.freeShippingThreshold) * 100));
    $('freeShippingText').textContent = remaining === 0
      ? t('freeShippingUnlocked')
      : t('freeShippingRemaining', { value: formatEuro(remaining) });
    $('freeShippingPercent').textContent = percent + '%';
    $('freeShippingBar').style.width = percent + '%';
    $('shippingProgress').classList.toggle('is-empty', percent === 0);
    $('dublinPrice').textContent = tt.subtotal >= STORE.freeShippingThreshold ? t('free') : formatEuro(STORE.dublinShippingFee);

    $('summarySubtotal').textContent = formatEuro(tt.subtotal);
    $('summaryDiscountRow').hidden = !(tt.discount > 0);
    $('summaryDiscount').textContent = '− ' + formatEuro(tt.discount);
    $('summaryShipping').textContent = tt.shipping === 0 ? t('free') : formatEuro(tt.shipping);
    $('summaryTotal').textContent = formatEuro(tt.total);
    $('checkoutButton').disabled = count === 0;
    renderCoupon();
    renderPayMethods();
    renderSteps();
    renderCartBar();
    if ($('navCartCount')) {
      $('navCartCount').hidden = count === 0;
      $('navCartCount').textContent = count;
    }
  }

  function refresh() {
    renderProducts();
    renderCartLines();
    updateUI();
  }

  function addToCart(id) {
    const product = getProduct(id);
    if (!product || !inStock(product)) return;
    const limit = stockQty(product);
    const line = cart.find(function (item) { return item.id === id; });
    const next = (line ? line.qty : 0) + 1;
    if (limit !== null && next > limit) { toast(t('toastStockLimit', { name: product.name })); return; }
    if (line) line.qty = next;
    else cart.push({ id: id, qty: 1 });
    saveCart(); refresh(); toast(t('toastAdded'));
  }

  function changeQty(id, delta) {
    const index = cart.findIndex(function (item) { return item.id === id; });
    if (index === -1) return;
    const product = getProduct(id);
    const limit = product ? stockQty(product) : null;
    let next = cart[index].qty + delta;
    if (limit !== null && next > limit) {
      next = limit;
      if (product) toast(t('toastStockLimit', { name: product.name }));
    }
    cart[index].qty = next;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    saveCart(); refresh();
  }

  function saveCart() { writeJSON(STORAGE.cart, cart); }

  function toggleCart(open) {
    const drawer = $('cartDrawer');
    drawer.classList.toggle('is-open', open);
    $('cartOverlay').classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open);
    if (open) {
      lastFocused = document.activeElement;
      $('closeCart').focus();
    } else if (lastFocused && !$('checkoutModal').classList.contains('is-open')) {
      lastFocused.focus();
    }
    renderCartBar();
  }

  function openModal(title, body, foot) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = body;
    $('modalFoot').innerHTML = foot;
    document.body.classList.add('is-locked');
    $('checkoutModal').showModal();
    $('closeModal').focus();
  }

  function closeModal() {
    if ($('checkoutModal').open) $('checkoutModal').close();
  }

  function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2400);
  }

  function copyText(text, message) {
    const done = function () { toast(message || t('toastCopied')); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, message); });
    } else {
      fallbackCopy(text, message);
    }
  }

  function fallbackCopy(text, message) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); toast(message || t('toastCopied')); }
    catch (error) { toast(message || t('toastCopied')); }
    document.body.removeChild(area);
  }

  /* ---------- cliente do pedido ---------- */
  function customer() {
    const logged = SB.currentCustomer();
    return {
      name: $('custName').value.trim() || (logged ? logged.name : 'Cliente de demonstração'),
      phone: $('custPhone').value.trim() || (logged ? logged.phone : STORE.whatsapp),
      eircode: $('custEircode').value.trim().toUpperCase() || (logged ? logged.eircode : STORE.eircode),
      address: $('custAddress').value.trim() || (logged ? logged.address : STORE.address),
      lat: logged && typeof logged.lat === 'number' ? logged.lat : null,
      lng: logged && typeof logged.lng === 'number' ? logged.lng : null,
      customerId: logged ? logged.id : null
    };
  }

  function prefillCustomer() {
    const logged = SB.currentCustomer();
    if (!logged) { $('customerHint').hidden = true; return; }
    if (!$('custName').value.trim()) $('custName').value = logged.name;
    if (!$('custPhone').value.trim()) $('custPhone').value = logged.phone;
    if (!$('custEircode').value.trim()) $('custEircode').value = logged.eircode || '';
    if (!$('custAddress').value.trim()) $('custAddress').value = logged.address;
    $('customerHint').hidden = false;
    $('customerHint').textContent = t('accountLoggedIn', { name: logged.name }) + ' · ' +
      (logged.lat != null ? t('accountLocationOk', { lat: logged.lat.toFixed(4), lng: logged.lng.toFixed(4) }) : t('accountLocationNone'));
    renderSteps();
  }

  function validateOrderContact() {
    const person = customer();
    const nameFilled = $('custName').value.trim().length > 0;
    const phoneFilled = $('custPhone').value.trim().length > 0;
    const addressFilled = $('custAddress').value.trim().length > 0;
    if (!nameFilled || !phoneFilled) {
      toast(t('toastContactRequired'));
      ($('custName').value.trim() ? $('custPhone') : $('custName')).focus();
      return false;
    }
    if (!addressFilled) {
      toast(t('toastAddressRequired'));
      $('custAddress').focus();
      return false;
    }
    return !!person;
  }

  /* ---------- formas de pagamento ---------- */
  function activePayments() {
    const list = SB.getPayments().filter(function (p) { return p.enabled && p.showPanel; });
    return list.length ? list : SB.getPayments().filter(function (p) { return p.enabled; });
  }

  function ensurePayMethod() {
    const list = activePayments();
    if (!list.length) return null;
    if (!list.some(function (p) { return p.id === payMethodId; })) payMethodId = list[0].id;
    return list.find(function (p) { return p.id === payMethodId; });
  }

  function renderPayMethods() {
    const wrap = $('drawerPayMethods');
    if (!wrap) return;
    const show = mode === 'payment';
    wrap.hidden = !show;
    if (!show) return;
    const list = activePayments();
    if (!list.length) {
      wrap.innerHTML = '<p class="hint">' + (SB.getLang() === 'en-IE' ? 'No payment method enabled in the panel.' : 'Nenhuma forma de pagamento ativa no painel.') + '</p>';
      return;
    }
    const current = ensurePayMethod();
    wrap.innerHTML = '<p class="pay-methods-label">' + t('paymentMethod') + '</p>' +
      '<div class="pay-chips">' + list.map(function (p) {
        return '<button type="button" class="pay-chip" data-pay-method="' + esc(p.id) + '" aria-pressed="' + (current && current.id === p.id) + '">' +
          icon(p.kind === 'cash' ? 'cash' : p.kind === 'pix' ? 'qr' : p.kind === 'iban' ? 'wallet' : 'card', 14) +
          ' ' + esc(p.label) + '</button>';
      }).join('') + '</div>';
  }

  function orderLines() {
    return cart.map(function (item) {
      const p = getProduct(item.id);
      return { id: p.id, name: p.name, category: p.category, qty: item.qty, price: effectivePrice(p) };
    });
  }

  function whatsappMessage() {
    const tt = totals();
    const person = customer();
    const en = SB.getLang() === 'en-IE';
    const lines = orderLines().map(function (line) {
      return '• ' + line.qty + 'x ' + line.name + ' — ' + formatEuro(line.price * line.qty);
    }).join('\n');
    const location = person.lat != null ? (en ? 'Location: ' : 'Localização: ') + person.lat.toFixed(5) + ', ' + person.lng.toFixed(5) + '\n' : '';
    if (en) {
      return 'NEW ORDER — ' + STORE.name.toUpperCase() + '\n' +
        '----------------------------\n' +
        'Customer: ' + person.name + '\n' +
        'Phone: ' + person.phone + '\n' +
        'Eircode: ' + person.eircode + '\n' +
        'Address: ' + person.address + '\n' + location +
        'Delivery: ' + deliveryLabel(deliveryMethod()) + '\n' +
        'Payment: WhatsApp (arrange with the store)\n' +
        '----------------------------\n' +
        'Items:\n' + lines + '\n\n' +
        'Subtotal: ' + formatEuro(tt.subtotal) + '\n' +
        'Delivery: ' + (tt.shipping === 0 ? 'Free' : formatEuro(tt.shipping)) + '\n' +
        (tt.discount > 0 ? 'Coupon ' + (coupon ? coupon.code : '') + ': − ' + formatEuro(tt.discount) + '\n' : '') +
        'TOTAL: ' + formatEuro(tt.total) + '\n\n' +
        'Order created by the demo model. Fictional WhatsApp number.';
    }
    return 'NOVO PEDIDO — ' + STORE.name.toUpperCase() + '\n' +
      '----------------------------\n' +
      'Cliente: ' + person.name + '\n' +
      'Telefone: ' + person.phone + '\n' +
      'Eircode: ' + person.eircode + '\n' +
      'Endereço: ' + person.address + '\n' + location +
      'Entrega: ' + deliveryLabel(deliveryMethod()) + '\n' +
      'Pagamento: WhatsApp (combinar com a loja)\n' +
      '----------------------------\n' +
      'Itens:\n' + lines + '\n\n' +
      'Subtotal: ' + formatEuro(tt.subtotal) + '\n' +
      'Entrega: ' + (tt.shipping === 0 ? 'Grátis' : formatEuro(tt.shipping)) + '\n' +
      (tt.discount > 0 ? 'Cupom ' + (coupon ? coupon.code : '') + ': − ' + formatEuro(tt.discount) + '\n' : '') +
      'TOTAL: ' + formatEuro(tt.total) + '\n\n' +
      'Pedido gerado pelo modelo demonstrativo. Número de WhatsApp fictício.';
  }

  /* Configuração de WhatsApp definida no painel (número, liga/desliga do
     checkout e botão flutuante). O número do config.js serve de fallback. */
  function whatsappConfig() {
    const settings = SB.getSettings();
    return (settings && settings.whatsapp) || {};
  }

  function whatsappNumber() {
    const configured = String(whatsappConfig().number || '').replace(/\D/g, '');
    return configured || String(STORE.whatsappNumber || '').replace(/\D/g, '');
  }

  function whatsappLink(message) {
    return 'https://wa.me/' + whatsappNumber() + '?text=' + encodeURIComponent(message);
  }

  function whatsappEnabled() {
    return whatsappConfig().enabled !== false;
  }

  /* Botão flutuante do WhatsApp (canto inferior direito), opcional no painel. */
  function renderWhatsAppFloat() {
    const el = $('waFloat');
    if (!el) return;
    const config = whatsappConfig();
    if (!config.floatEnabled) { el.hidden = true; return; }
    el.hidden = false;
    el.href = whatsappLink(t('waFloatText'));
    el.classList.toggle('is-pulsing', config.floatPulse !== false);
  }

  /* Finalizar no WhatsApp: registra o pedido no painel e abre o WhatsApp com a
     mensagem pronta; o modal mantém "Copiar mensagem" como reserva. */
  function showWhatsappCheckout() {
    if (!validateOrderContact()) return;
    const message = whatsappMessage();
    const url = whatsappLink(message);
    const order = createOrder({
      channel: 'WhatsApp (demo)',
      payment: 'WhatsApp — combinar com a loja',
      paymentStatus: 'A combinar'
    });

    writeJSON(STORAGE.cart, []);
    cart = [];
    refresh();
    toggleCart(false);

    openModal(t('modalSentTitle'),
      '<p class="demo-note">' + esc(t('modalSentNote')) + '</p>' +
      '<div class="message-preview">' + esc(message) + '</div>',
      '<button class="btn btn-outline" type="button" id="copyMessage">' + icon('copy', 16) + ' ' + t('copyMessage') + '</button>' +
      '<button class="btn btn-primary" type="button" id="openWhatsapp">' + icon('message', 16) + ' ' + t('openWhatsapp') + '</button>');

    $('copyMessage').addEventListener('click', function () { copyText(message); });
    $('openWhatsapp').addEventListener('click', function () { window.open(url, '_blank', 'noopener'); });

    window.open(url, '_blank', 'noopener');
    toast(t('toastOrderPanel', { id: order.id }));
  }

  function paymentFieldsHTML(method) {
    if (method.kind === 'cash') {
      return '<p class="demo-note">' + esc(t('payHintCash')) + '</p>' +
        '<div class="field"><label for="cashNote">' + (SB.getLang() === 'en-IE' ? 'Change needed (optional)' : 'Troco para (opcional)') + '</label>' +
        '<input id="cashNote" placeholder="' + (SB.getLang() === 'en-IE' ? 'e.g. € 50' : 'ex.: € 50') + '" inputmode="decimal" autocomplete="off"></div>';
    }
    if (method.kind === 'pix') {
      return '<p class="demo-note">' + esc(t('payHintPix')) + '</p>' +
        '<div class="field"><label>' + t('pixKey') + '</label>' +
        '<div class="copy-row"><input id="pixKey" value="pagamentos@saborbrasil.demo" readonly>' +
        '<button class="btn btn-outline btn-sm" type="button" id="copyPix">' + icon('copy', 14) + ' ' + t('copyMessage') + '</button></div></div>';
    }
    if (method.kind === 'iban') {
      return '<p class="demo-note">' + esc(t('payHintIban')) + '</p>' +
        '<div class="field"><label>' + t('ibanLabel') + '</label>' +
        '<div class="copy-row"><input id="ibanValue" value="IE00 DEMO 0000 0000 0000 00" readonly>' +
        '<button class="btn btn-outline btn-sm" type="button" id="copyIban">' + icon('copy', 14) + ' ' + t('copyMessage') + '</button></div></div>' +
        '<div class="field"><label>' + t('ibanHolder') + '</label><input value="Sabor Brasil Market (demo)" readonly></div>';
    }
    return '<div class="field-stack" id="paymentFields">' +
      '<div class="field"><label for="cardNumber">' + t('cardNumber') + '</label>' +
      '<input id="cardNumber" inputmode="numeric" placeholder="0000 0000 0000 0000" autocomplete="off"></div>' +
      '<div class="field"><label for="cardName">' + t('cardName') + '</label>' +
      '<input id="cardName" placeholder="' + (SB.getLang() === 'en-IE' ? 'Name as printed on card' : 'Nome impresso no cartão') + '" autocomplete="off"></div>' +
      '<div class="field-row">' +
        '<div class="field"><label for="cardExpiry">' + t('cardExpiry') + '</label><input id="cardExpiry" placeholder="00/00" autocomplete="off"></div>' +
        '<div class="field"><label for="cardCvc">' + t('cardCvc') + '</label><input id="cardCvc" placeholder="000" autocomplete="off"></div>' +
      '</div>' +
      '<p class="hint">' + esc(t('payHint')) + '</p>' +
    '</div>';
  }

  function paymentLabel(method) {
    const en = SB.getLang() === 'en-IE';
    if (method.kind === 'cash') return method.label + ' — ' + (en ? 'on delivery (demo)' : 'na entrega (demo)');
    if (method.kind === 'pix') return method.label + ' — ' + (en ? 'simulated (demo)' : 'simulado (demo)');
    if (method.kind === 'iban') return method.label + ' — ' + (en ? 'simulated (demo)' : 'simulado (demo)');
    return method.label + ' — ' + (en ? 'simulated (demo)' : 'simulado (demo)');
  }

  function showPayment() {
    if (!validateOrderContact()) return;
    const list = activePayments();
    const current = ensurePayMethod();
    if (!current) { toast('Nenhuma forma de pagamento ativa'); return; }

    openModal(t('modalPayTitle'),
      '<p class="demo-note">' + esc(t('modalPayNote')) + '</p>' +
      '<div class="pay-methods" style="margin-bottom:16px">' +
        '<p class="pay-methods-label">' + t('paymentMethod') + '</p>' +
        '<div class="pay-chips" id="modalPayChips">' + list.map(function (p) {
          return '<button type="button" class="pay-chip" data-pay-method="' + esc(p.id) + '" aria-pressed="' + (p.id === current.id) + '">' +
            icon(p.kind === 'cash' ? 'cash' : p.kind === 'pix' ? 'qr' : p.kind === 'iban' ? 'wallet' : 'card', 14) +
            ' ' + esc(p.label) + '</button>';
        }).join('') + '</div>' +
      '</div>' +
      '<div id="paymentMethodFields">' + paymentFieldsHTML(current) + '</div>' +
      '<div class="pay-state" id="payState" hidden>' +
        '<strong>' + t('processing') + '</strong>' +
        '<p>' + t('processingNote') + '</p>' +
        '<div class="pay-line" id="payLine"><i></i></div>' +
      '</div>',
      '<button class="btn btn-outline" type="button" id="cancelPayment">' + t('cancel') + '</button>' +
      '<button class="btn btn-primary" type="button" id="confirmPayment">' + t('confirmPayment') + '</button>');

    $('cancelPayment').addEventListener('click', closeModal);
    $('modalPayChips').addEventListener('click', function (event) {
      const button = event.target.closest('[data-pay-method]');
      if (!button) return;
      payMethodId = button.dataset.payMethod;
      const chosen = activePayments().find(function (p) { return p.id === payMethodId; });
      if (!chosen) return;
      $('modalPayChips').querySelectorAll('.pay-chip').forEach(function (chip) {
        chip.setAttribute('aria-pressed', String(chip.dataset.payMethod === payMethodId));
      });
      $('paymentMethodFields').innerHTML = paymentFieldsHTML(chosen);
      bindPaymentHelpers();
    });
    bindPaymentHelpers();

    $('confirmPayment').addEventListener('click', function () {
      const method = activePayments().find(function (p) { return p.id === payMethodId; }) || current;
      if (method.kind === 'card') {
        const fields = ['cardNumber', 'cardExpiry', 'cardCvc'];
        const filled = fields.every(function (id) { return $(id) && $(id).value.trim().length > 0; });
        if (!filled) { toast(t('toastFillFields')); return; }
        fields.forEach(function (id) { if ($(id)) $(id).disabled = true; });
        if ($('cardName')) $('cardName').disabled = true;
      }
      $('confirmPayment').disabled = true;
      $('cancelPayment').disabled = true;
      $('paymentMethodFields').hidden = true;
      $('payState').hidden = false;
      $('payLine').classList.add('is-running');

      setTimeout(function () {
        const order = createOrder({
          channel: 'Pagamento simulado',
          payment: paymentLabel(method),
          paymentStatus: method.kind === 'cash' ? 'A combinar' : 'PAGO',
          paymentMethod: method.label,
          paymentKind: method.kind
        });
        ['cardNumber', 'cardName', 'cardExpiry', 'cardCvc'].forEach(function (id) { if ($(id)) $(id).value = ''; });
        writeJSON(STORAGE.cart, []);
        cart = [];
        window.location.href = 'sucesso.html?pedido=' + encodeURIComponent(order.id);
      }, 950);
    });
  }

  function bindPaymentHelpers() {
    const pix = $('copyPix');
    if (pix) pix.addEventListener('click', function () { copyText($('pixKey').value); });
    const iban = $('copyIban');
    if (iban) iban.addEventListener('click', function () { copyText($('ibanValue').value); });
  }

  function createOrder(options) {
    const opts = options || {};
    const tt = totals();
    const order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      status: 'novo',
      paymentStatus: opts.paymentStatus || 'PAGO',
      payment: opts.payment || 'Cartão simulado (demo)',
      paymentMethod: opts.paymentMethod || '',
      paymentKind: opts.paymentKind || '',
      channel: opts.channel || 'Pagamento simulado',
      items: orderLines(),
      subtotal: tt.subtotal,
      shipping: tt.shipping,
      discount: tt.discount,
      coupon: coupon ? coupon.code : '',
      total: tt.total,
      delivery: deliveryLabel(deliveryMethod()),
      customer: customer()
    };
    const orders = readJSON(STORAGE.orders, []);
    orders.unshift(order);
    writeJSON(STORAGE.orders, orders.slice(0, 60));
    /* baixa de estoque dos itens vendidos */
    order.items.forEach(function (line) { SB.takeStock(line.id, line.qty); });
    coupon = null;
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel('sabor-brasil-orders');
      channel.postMessage({ type: 'new-order', order: order });
      channel.close();
    }
    return order;
  }

  /* ---------- área do cliente ---------- */
  function customerOrders(customerRecord) {
    if (!customerRecord) return [];
    const phone = SB.digits(customerRecord.phone);
    return SB.getOrders().filter(function (order) {
      const orderPhone = order.customer && order.customer.phone ? SB.digits(order.customer.phone) : '';
      return orderPhone && orderPhone === phone;
    });
  }

  function statusStepsHTML(status) {
    const steps = SB.ORDER_STATUSES;
    const index = Math.max(0, steps.findIndex(function (s) { return s.key === status; }));
    return '<ol class="track-steps">' + steps.map(function (step, i) {
      return '<li class="' + (i < index ? 'is-done' : i === index ? 'is-current' : '') + '">' +
        '<span class="track-dot">' + (i < index ? icon('check', 12) : (i + 1)) + '</span>' +
        '<span>' + t(step.labelKey) + '</span></li>';
    }).join('') + '</ol>';
  }

  function openAccount(tab) {
    accountTab = tab || (SB.currentCustomer() ? 'profile' : 'login');
    if (!$('accountModal').open) {
      accountOpenFrom = document.activeElement;
      renderAccount();
      document.body.classList.add('is-locked');
      $('accountModal').showModal();
      $('closeAccount').focus();
    } else {
      renderAccount();
    }
  }

  function renderAccount(tab) {
    if (tab) accountTab = tab;
    const customer = SB.currentCustomer();
    $('accountTitle').textContent = t('accountTitle');

    if (customer) {
      const orders = customerOrders(customer);
      const ordersHTML = orders.length
        ? orders.map(function (order) {
            return '<article class="account-order">' +
              '<header><strong>' + esc(order.id) + '</strong><span class="mono">' + formatEuro(order.total) + '</span></header>' +
              '<p class="muted">' + new Date(order.createdAt).toLocaleString(SB.getLang() === 'en-IE' ? 'en-IE' : 'pt-BR') +
                ' · ' + esc(order.delivery || '') + '</p>' +
              statusStepsHTML(order.status) +
              '<p class="account-order-pay">' + icon('card', 13) + ' ' + esc(order.payment || '—') + '</p>' +
              '<button class="btn btn-outline btn-sm" type="button" data-track="' + esc(order.id) + '">' +
                icon('message', 14) + ' ' + t('accountTrack') + '</button>' +
            '</article>';
          }).join('')
        : '<p class="hint">' + t('accountNoOrders') + '</p>';

      const loyalty = SB.loyaltyProgress(customer);
      const loyaltyHTML = loyalty.enabled
        ? '<div class="loyalty-card' + (loyalty.reached ? ' is-reached' : '') + '">' +
            '<div class="loyalty-card-head">' + icon('star', 16) + ' <strong>' + t('loyaltyTitle') + '</strong></div>' +
            '<div class="loyalty-bar" aria-hidden="true"><span style="width:' + Math.round((loyalty.shown / loyalty.goal) * 100) + '%"></span></div>' +
            '<p class="loyalty-card-count">' + t('loyaltyCount', { count: loyalty.shown, goal: loyalty.goal }) + '</p>' +
            '<p class="loyalty-card-note">' + (loyalty.reached
              ? t('loyaltyReached') + (loyalty.gift ? ' · ' + t('loyaltyGift', { gift: loyalty.gift }) : '')
              : t('loyaltyRemaining', { n: loyalty.remaining }) + (loyalty.gift ? ' · ' + t('loyaltyGift', { gift: loyalty.gift }) : '')) + '</p>' +
          '</div>'
        : '';

      $('accountBody').innerHTML =
        '<div class="account-head">' +
          '<span class="account-avatar">' + icon('user', 20) + '</span>' +
          '<div><strong>' + esc(customer.name) + '</strong>' +
          '<p class="mono muted">' + esc(customer.phone) + '</p></div>' +
        '</div>' +
        loyaltyHTML +
        '<div class="field-stack" style="margin-top:18px">' +
          '<div class="field"><label for="accName">' + t('accountName') + '</label><input id="accName" value="' + esc(customer.name) + '" autocomplete="name"></div>' +
          '<div class="field-row">' +
            '<div class="field"><label for="accPhone">' + t('accountPhone') + '</label><input id="accPhone" value="' + esc(customer.phone) + '" autocomplete="tel"></div>' +
            '<div class="field"><label for="accEircode">' + t('accountEircode') + '</label><input id="accEircode" value="' + esc(customer.eircode || '') + '" autocomplete="postal-code"></div>' +
          '</div>' +
          '<div class="field"><label for="accAddress">' + t('fieldAddressRequired') + '</label><input id="accAddress" value="' + esc(customer.address) + '" autocomplete="street-address"></div>' +
          '<div class="location-box">' +
            '<div><strong>' + t('accountLocation') + '</strong>' +
              '<p class="hint" id="accLocationText">' + (customer.lat != null
                ? t('accountLocationOk', { lat: customer.lat.toFixed(5), lng: customer.lng.toFixed(5) })
                : t('accountLocationNone')) + '</p></div>' +
            '<button class="btn btn-outline btn-sm" type="button" id="accLocationBtn">' + icon('pin', 14) + ' ' + t('accountLocationAsk') + '</button>' +
          '</div>' +
          '<p class="hint">' + t('accountLocationNote') + '</p>' +
          '<button class="btn btn-primary" type="button" id="accSave">' + icon('save', 15) + ' ' + t('accountEdit') + '</button>' +
        '</div>' +
        '<div class="account-orders"><h3>' + t('accountOrders') + '</h3>' + ordersHTML + '</div>' +
        '<p class="hint" style="margin-top:12px">' + t('trackNote') + '</p>';

      $('accountFoot').innerHTML =
        '<button class="btn btn-outline" type="button" id="accLogout">' + icon('logout', 15) + ' ' + t('accountLogout') + '</button>' +
        '<button class="btn btn-primary" type="button" id="accClose">' + t('popupClose') + '</button>';

      $('accSave').addEventListener('click', function () {
        const result = SB.updateCustomer(customer.id, {
          name: $('accName').value.trim(),
          phone: $('accPhone').value.trim(),
          eircode: $('accEircode').value.trim().toUpperCase(),
          address: $('accAddress').value.trim()
        });
        if (!result.ok) { toast(t(result.error)); return; }
        toast(t('accountSaved'));
        renderAccount();
        renderAccountButton();
        prefillCustomer();
      });

      $('accLocationBtn').addEventListener('click', function () {
        const button = $('accLocationBtn');
        if (!navigator.geolocation) {
          toast(SB.getLang() === 'en-IE' ? 'Geolocation not available in this browser' : 'Geolocalização indisponível neste navegador');
          return;
        }
        button.disabled = true;
        button.textContent = SB.getLang() === 'en-IE' ? 'Capturing…' : 'Capturando…';
        navigator.geolocation.getCurrentPosition(function (position) {
          const result = SB.setCustomerLocation(customer.id, position.coords.latitude, position.coords.longitude, position.coords.accuracy);
          if (result.ok) {
            toast(t('accountLocationOk', { lat: position.coords.latitude.toFixed(4), lng: position.coords.longitude.toFixed(4) }));
            renderAccount();
            prefillCustomer();
          }
        }, function () {
          button.disabled = false;
          button.innerHTML = icon('pin', 14) + ' ' + t('accountLocationAsk');
          toast(SB.getLang() === 'en-IE' ? 'Location permission denied' : 'Permissão de localização negada');
        }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
      });

      $('accLogout').addEventListener('click', function () {
        SB.logoutCustomer();
        toast(t('accountLoggedOut'));
        renderAccountButton();
        $('customerHint').hidden = true;
        renderAccount('login');
      });

      $('accClose').addEventListener('click', closeAccount);

      $('accountBody').querySelectorAll('[data-track]').forEach(function (button) {
        button.addEventListener('click', function () {
          const order = SB.getOrders().find(function (o) { return o.id === button.dataset.track; });
          if (!order) return;
          const message = SB.trackMessage(order);
          copyText(message);
          window.open(whatsappLink(message), '_blank', 'noopener');
        });
      });
      return;
    }

    /* não logado: entrar ou cadastrar */
    const isLogin = accountTab !== 'register';
    $('accountBody').innerHTML =
      '<div class="account-tabs" role="tablist">' +
        '<button type="button" role="tab" class="account-tab" data-account-tab="login" aria-selected="' + isLogin + '">' + t('accountLogin') + '</button>' +
        '<button type="button" role="tab" class="account-tab" data-account-tab="register" aria-selected="' + !isLogin + '">' + t('accountRegister') + '</button>' +
      '</div>' +
      (isLogin
        ? '<p class="demo-note">' + t('accountLoginNote') + '</p>' +
          '<div class="field-stack">' +
            '<div class="field"><label for="accLoginPhone">' + t('accountPhone') + '</label>' +
            '<input id="accLoginPhone" type="tel" placeholder="+353 00 000 0000" autocomplete="tel"></div>' +
            '<button class="btn btn-primary" type="button" id="accLoginBtn">' + icon('user', 15) + ' ' + t('accountEnter') + '</button>' +
          '</div>'
        : '<p class="demo-note">' + t('accountRegisterNote') + '</p>' +
          '<div class="field-stack">' +
            '<div class="field"><label for="accRegName">' + t('accountName') + '</label><input id="accRegName" autocomplete="name"></div>' +
            '<div class="field"><label for="accRegPhone">' + t('accountPhone') + '</label><input id="accRegPhone" type="tel" placeholder="+353 00 000 0000" autocomplete="tel"></div>' +
            '<div class="field"><label for="accRegAddress">' + t('fieldAddressRequired') + '</label><input id="accRegAddress" placeholder="Rua Modelo, 12 — Dublin 1" autocomplete="street-address"></div>' +
            '<div class="field"><label for="accRegEircode">' + t('accountEircode') + '</label><input id="accRegEircode" placeholder="D02 X285" autocomplete="postal-code"></div>' +
            '<button class="btn btn-primary" type="button" id="accRegisterBtn">' + icon('save', 15) + ' ' + t('accountCreate') + '</button>' +
          '</div>') +
      '<p class="hint" style="margin-top:14px">' + (SB.getLang() === 'en-IE'
        ? 'Demo only: the account stays in this browser. Address is required; location is optional and captured inside your account.'
        : 'Apenas demonstração: a conta fica neste navegador. O endereço é obrigatório; a localização é opcional e capturada dentro da sua conta.') + '</p>';

    $('accountFoot').innerHTML = '<button class="btn btn-outline" type="button" id="accClose2">' + t('popupClose') + '</button>';
    $('accClose2').addEventListener('click', closeAccount);

    $('accountBody').querySelectorAll('[data-account-tab]').forEach(function (button) {
      button.addEventListener('click', function () { renderAccount(button.dataset.accountTab); });
    });

    if (isLogin) {
      $('accLoginBtn').addEventListener('click', function () {
        const result = SB.loginCustomer($('accLoginPhone').value);
        if (!result.ok) { toast(t(result.error)); return; }
        toast(t('accountLoggedIn', { name: result.customer.name }));
        renderAccountButton();
        prefillCustomer();
        renderAccount();
      });
    } else {
      $('accRegisterBtn').addEventListener('click', function () {
        const result = SB.registerCustomer({
          name: $('accRegName').value,
          phone: $('accRegPhone').value,
          address: $('accRegAddress').value,
          eircode: $('accRegEircode').value
        });
        if (!result.ok) { toast(t(result.error)); return; }
        toast(t('accountCreated'));
        renderAccountButton();
        prefillCustomer();
        renderAccount();
      });
    }
  }

  function closeAccount() {
    if ($('accountModal').open) $('accountModal').close();
  }

  /* ---------- pop-up da loja ---------- */
  function maybeShowPopup() {
    const popup = SB.getSettings().popup;
    if (!popup || !popup.enabled) return;
    const seen = popup.oncePerSession ? sessionStorage.getItem(STORAGE.popupSeen) : localStorage.getItem(STORAGE.popupSeen);
    if (seen) return;
    if ($('checkoutModal').open || $('accountModal').open) return;

    $('popupTitle').textContent = popup.title || t('popupClose');
    const popupImage = popup.image
      ? '<img class="popup-image" src="' + esc(popup.image) + '" alt="" width="1600" height="900" decoding="async">'
      : '';
    $('popupBody').innerHTML = popupImage + '<p class="popup-text">' + esc(popup.text || '') + '</p>';
    $('popupFoot').innerHTML =
      '<button class="btn btn-outline" type="button" id="popupDismiss">' + t('popupDismiss') + '</button>' +
      (popup.button ? '<a class="btn btn-primary" href="' + esc(popup.link || '#catalogo') + '" id="popupCta">' + esc(popup.button) + '</a>' : '');
    document.body.classList.add('is-locked');
    $('popupModal').showModal();
    $('closePopup').focus();

    const markSeen = function () {
      if (popup.oncePerSession) sessionStorage.setItem(STORAGE.popupSeen, '1');
      localStorage.setItem(STORAGE.popupSeen, '1');
    };
    $('popupDismiss').addEventListener('click', function () { markSeen(); $('popupModal').close(); });
    $('closePopup').addEventListener('click', function () { markSeen(); $('popupModal').close(); });
    const cta = $('popupCta');
    if (cta) cta.addEventListener('click', function () { markSeen(); $('popupModal').close(); });
  }

  function setMode(next) {
    const allowed = whatsappEnabled();
    if (!allowed) next = 'payment';
    mode = next;
    const waButton = $('modeWhatsapp');
    if (waButton) waButton.hidden = !allowed;
    waButton.setAttribute('aria-pressed', String(mode === 'whatsapp'));
    $('modePayment').setAttribute('aria-pressed', String(mode === 'payment'));
    const hint = $('checkoutHint');
    if (hint) hint.textContent = allowed ? t('checkoutHint') : t('checkoutHintPay');
    $('checkoutButton').innerHTML = icon(mode === 'whatsapp' ? 'message' : 'card', 17) + ' ' +
      (mode === 'whatsapp' ? t('checkoutWhatsapp') : t('checkoutPay'));
    renderPayMethods();
  }

  function applyLanguage() {
    SB.applyI18n();
    renderChrome();
    renderTabs();
    renderCategoryTiles();
    refresh();
    renderSocial();
    clearAddressResults();
    addressHint('');
    setMode(mode);
    prefillCustomer();
    if ($('accountModal').open) renderAccount();
  }

  function bind() {
    $('cartButton').addEventListener('click', function () { toggleCart(true); });
    $('closeCart').addEventListener('click', function () { toggleCart(false); });
    $('cartOverlay').addEventListener('click', function () { toggleCart(false); });
    $('closeModal').addEventListener('click', closeModal);
    $('accountButton').addEventListener('click', function () { openAccount(); });
    $('closeAccount').addEventListener('click', closeAccount);

    /* barra flutuante do carrinho */
    $('cartBarBtn').addEventListener('click', function () { toggleCart(true); });

    /* navegação fixa do telefone */
    $('mobileNav').addEventListener('click', function (event) {
      const button = event.target.closest('[data-nav]');
      if (!button) return;
      const action = button.dataset.nav;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (action === 'home') {
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        setActiveNav('home');
      } else if (action === 'products') {
        $('catalogo').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        setActiveNav('products');
      } else if (action === 'search') {
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        window.setTimeout(function () { $('searchInput').focus(); }, reduce ? 0 : 260);
      } else if (action === 'account') {
        openAccount();
      } else if (action === 'cart') {
        toggleCart(true);
      }
    });

    window.addEventListener('scroll', updateActiveNav, { passive: true });

    /* os passos do pedido acompanham o preenchimento dos dados */
    ['custName', 'custPhone', 'custAddress'].forEach(function (id) {
      $(id).addEventListener('input', renderSteps);
    });

    $('checkoutModal').addEventListener('close', function () {
      const drawerOpen = $('cartDrawer').classList.contains('is-open');
      document.body.classList.toggle('is-locked', drawerOpen || $('accountModal').open || $('popupModal').open);
      const target = drawerOpen ? $('closeCart') : lastFocused;
      if (target && document.contains(target)) target.focus();
      renderCartBar();
    });
    $('accountModal').addEventListener('close', function () {
      document.body.classList.toggle('is-locked', $('cartDrawer').classList.contains('is-open') || $('popupModal').open);
      if (accountOpenFrom && document.contains(accountOpenFrom)) accountOpenFrom.focus();
      renderCartBar();
    });
    $('popupModal').addEventListener('close', function () {
      document.body.classList.toggle('is-locked', $('cartDrawer').classList.contains('is-open'));
      renderCartBar();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if ($('checkoutModal').open || $('accountModal').open || $('popupModal').open) return;
      if ($('cartDrawer').classList.contains('is-open')) toggleCart(false);
    });

    document.querySelectorAll('#langSwitch .lang-flag').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const code = btn.dataset.lang;
        if (code === SB.getLang()) return;
        SB.setLang(code);
        applyLanguage();
        toast(code === 'en-IE' ? 'Language: English (IE)' : 'Idioma: Português (BR)');
      });
    });

    $('searchInput').addEventListener('input', function (event) {
      query = event.target.value.trim();
      renderSuggestions();
      renderProducts();
    });

    $('searchInput').addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        if ($('searchSuggest').hidden) renderSuggestions();
        if (!$('searchSuggest').hidden && suggestItems.length) { event.preventDefault(); highlightSuggestion(suggestIndex + 1); }
      } else if (event.key === 'ArrowUp') {
        if (!$('searchSuggest').hidden && suggestItems.length) { event.preventDefault(); highlightSuggestion(suggestIndex - 1); }
      } else if (event.key === 'Enter') {
        if (!$('searchSuggest').hidden && suggestItems.length) {
          event.preventDefault();
          const pick = suggestIndex >= 0 ? suggestItems[suggestIndex] : suggestItems[0];
          chooseSuggestion(pick.id);
        }
      } else if (event.key === 'Escape') {
        if (!$('searchSuggest').hidden) { event.stopPropagation(); closeSuggestions(); }
      }
    });

    $('searchSuggest').addEventListener('mousedown', function (event) {
      event.preventDefault();
    });

    $('searchSuggest').addEventListener('click', function (event) {
      const option = event.target.closest('[data-suggest-id]');
      if (option) chooseSuggestion(Number(option.dataset.suggestId));
    });

    document.addEventListener('pointerdown', function (event) {
      if (!$('searchSuggest').hidden && !event.target.closest('.search-wrap')) closeSuggestions();
    });

    $('searchInput').addEventListener('blur', function () {
      window.setTimeout(function () {
        if (document.activeElement !== $('searchInput')) closeSuggestions();
      }, 120);
    });

    $('searchInput').addEventListener('focus', function () {
      if ($('searchInput').value.trim()) renderSuggestions();
    });

    $('categoryTabs').addEventListener('click', function (event) {
      const button = event.target.closest('[data-category]');
      if (!button) return;
      category = button.dataset.category;
      renderTabs();
      renderCategoryTiles();
      renderProducts();
    });

    $('categoryTiles').addEventListener('click', function (event) {
      const button = event.target.closest('[data-category]');
      if (!button) return;
      category = button.dataset.category;
      renderTabs();
      renderCategoryTiles();
      renderProducts();
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('catalogo').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });

    $('deliveryStrip').addEventListener('click', function (event) {
      if (event.target.closest('#deliveryCta')) toggleCart(true);
    });

    if ($('addressLookupBtn')) {
      $('addressLookupBtn').addEventListener('click', function () { lookupAddress(); });
      $('addressResults').addEventListener('click', function (event) {
        const choice = event.target.closest('[data-address-index]');
        if (!choice) return;
        const row = addressRows[Number(choice.dataset.addressIndex)];
        if (row) fillAddress(row);
      });
    }

    $('productsGrid').addEventListener('click', function (event) {
      const add = event.target.closest('[data-add]');
      if (add) { addToCart(Number(add.dataset.add)); return; }
      const qty = event.target.closest('[data-qty]');
      if (qty) { changeQty(Number(qty.dataset.qty), Number(qty.dataset.delta)); return; }
      const copy = event.target.closest('[data-share-copy]');
      if (copy) {
        const item = products().find(function (p) { return String(p.id) === String(copy.dataset.shareCopy); });
        if (item) copyText(productUrl(item), t('shareCopied'));
        return;
      }
      const native = event.target.closest('[data-share-native]');
      if (native && navigator.share) {
        const item = products().find(function (p) { return String(p.id) === String(native.dataset.shareNative); });
        if (item) navigator.share({ title: item.name, text: item.name + ' — Sabor Brasil Market', url: productUrl(item) }).catch(function () {});
      }
    });

    $('cartItems').addEventListener('click', function (event) {
      const qty = event.target.closest('[data-qty]');
      if (qty) changeQty(Number(qty.dataset.qty), Number(qty.dataset.delta));
    });

    $('drawerPayMethods').addEventListener('click', function (event) {
      const button = event.target.closest('[data-pay-method]');
      if (!button) return;
      payMethodId = button.dataset.payMethod;
      renderPayMethods();
    });

    $('deliveryOptions').addEventListener('change', updateUI);
    $('couponApply').addEventListener('click', function () {
      const entered = $('couponInput').value.trim().toUpperCase();
      const found = SB.findCoupon(entered);
      if (!found) {
        const hint = $('couponHint');
        hint.hidden = false;
        hint.classList.add('is-error');
        hint.textContent = t('couponNotFound', { code: entered || '—' });
        return;
      }
      coupon = found;
      $('couponInput').value = found.code;
      updateUI();
      toast(t('couponApplied', {
        code: found.code,
        value: formatEuro(Math.min(SB.couponDiscount(found, orderLines()), totals().subtotal))
      }));
    });
    $('couponClear').addEventListener('click', function () {
      coupon = null;
      $('couponInput').value = '';
      updateUI();
    });
    $('couponInput').addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      $('couponApply').click();
    });
    $('modeWhatsapp').addEventListener('click', function () { setMode('whatsapp'); });
    $('modePayment').addEventListener('click', function () { setMode('payment'); });
    $('checkoutButton').addEventListener('click', function () {
      if (!cart.length) return;
      if (mode === 'whatsapp') showWhatsappCheckout();
      else showPayment();
    });
  }

  /* Endereço: consulta manual ao Nominatim (OpenStreetMap).
     A política do serviço proíbe autocomplete no cliente: só consulta quando o
     usuário clica, no máximo 1 requisição/segundo, com cache e atribuição visível. */
  let addressRows = [];
  let addressLastRequest = 0;
  let addressController = null;
  const addressCache = new Map();

  function addressHint(message, isError) {
    const el = $('addressLookupHint');
    if (!el) return;
    if (!message) { el.hidden = true; el.textContent = ''; el.classList.remove('is-error'); return; }
    el.hidden = false;
    el.textContent = message;
    el.classList.toggle('is-error', !!isError);
  }

  function clearAddressResults() {
    const box = $('addressResults');
    if (box) { box.hidden = true; box.innerHTML = ''; }
    const attrib = $('addressAttrib');
    if (attrib) attrib.hidden = true;
    addressRows = [];
  }

  function fillAddress(row) {
    const a = row.address || {};
    const short = [a.house_number, a.road, a.suburb || a.neighbourhood, a.city || a.town || a.village, a.postcode].filter(Boolean).join(', ');
    const input = $('custAddress');
    if (input) input.value = short || row.display_name;
    if (a.postcode && $('custEircode')) $('custEircode').value = String(a.postcode).toUpperCase();
    addressHint(t('addressLookupFilled'), false);
    clearAddressResults();
  }

  async function lookupAddress() {
    const btn = $('addressLookupBtn');
    const input = $('custAddress');
    if (!btn || !input) return;
    const raw = input.value.trim();
    if (raw.length < 3) { clearAddressResults(); addressHint(t('addressLookupEmpty'), true); return; }
    const now = Date.now();
    if (now - addressLastRequest < 1000) { addressHint(t('addressLookupWait'), true); return; }
    addressLastRequest = now;
    const key = raw.toLowerCase().replace(/\s+/g, ' ');
    if (addressController) addressController.abort();
    addressController = new AbortController();
    btn.disabled = true;
    clearAddressResults();
    addressHint(t('addressLookupBusy'), false);
    try {
      let rows = addressCache.get(key);
      if (!rows) {
        const params = new URLSearchParams({
          format: 'jsonv2', q: raw, addressdetails: '1', limit: '3',
          'accept-language': 'en', countrycodes: 'ie', layer: 'address'
        });
        const response = await fetch('https://nominatim.openstreetmap.org/search?' + params.toString(), { signal: addressController.signal });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        rows = await response.json();
        rows = Array.isArray(rows) ? rows : [];
        addressCache.set(key, rows);
      }
      if (!rows.length) { addressHint(t('addressLookupNone'), false); return; }
      addressRows = rows;
      const box = $('addressResults');
      box.innerHTML = rows.map(function (row, i) {
        return '<button type="button" class="address-result" data-address-index="' + i + '">' + esc(row.display_name) + '</button>';
      }).join('');
      box.hidden = false;
      const attrib = $('addressAttrib');
      if (attrib) attrib.hidden = false;
      addressHint(t('addressLookupFound'), false);
    } catch (error) {
      if (!error || error.name !== 'AbortError') addressHint(t('addressLookupError'), true);
    } finally {
      btn.disabled = false;
      addressController = null;
    }
  }

  /* Rodapé: ícones sociais só aparecem se o painel tiver as URLs preenchidas. */
  function renderSocial() {
    const box = $('footerSocial');
    if (!box) return;
    const social = SB.getSettings().social || {};
    const links = [
      { id: 'footerFacebook', url: social.facebook, icon: 'facebook', key: 'footerFacebook' },
      { id: 'footerInstagram', url: social.instagram, icon: 'instagram', key: 'footerInstagram' }
    ];
    let shown = false;
    links.forEach(function (link) {
      const el = $(link.id);
      if (!el) return;
      if (!link.url) {
        el.hidden = true;
        el.removeAttribute('href');
        return;
      }
      el.hidden = false;
      el.href = link.url;
      const label = t(link.key);
      el.setAttribute('aria-label', label);
      el.title = label;
      if (!el.firstChild) el.innerHTML = icon(link.icon, 16);
      shown = true;
    });
    box.hidden = !shown;
  }

  /* ---------- SEO: Open Graph, Twitter Cards e JSON-LD ---------- */
  function setJsonLd(id, data) {
    const el = $(id);
    if (el) el.textContent = JSON.stringify(data);
  }

  function applySeo() {
    const pageUrl = location.origin + location.pathname;
    const requested = new URLSearchParams(location.search).get('produto');
    const product = requested ? products().find(function (p) { return String(p.id) === String(requested); }) : null;
    const hero = new URL('assets/img/hero-banner.png', pageUrl).href;

    function imageOf(p) {
      return p.image && !/^data:/i.test(p.image) ? new URL(p.image, pageUrl).href : hero;
    }
    function setMeta(id, value) {
      const el = $(id);
      if (el && value) el.setAttribute('content', value);
    }

    if (product) {
      const url = productUrl(product);
      const price = effectivePrice(product);
      const image = imageOf(product);
      const title = product.name + ' | Sabor Brasil Market';
      const description = product.name + ' — ' + product.category + ', ' + product.unit + '. Preço demonstrativo: ' + formatEuro(price) + '. Loja modelo: nenhum dado é real.';
      document.title = title;
      setMeta('ogType', 'product');
      setMeta('ogTitle', title);
      setMeta('ogDescription', description);
      setMeta('ogUrl', url);
      setMeta('ogImage', image);
      setMeta('ogImageAlt', product.name);
      setMeta('twTitle', title);
      setMeta('twDescription', description);
      setMeta('twImage', image);
      if ($('canonicalUrl')) $('canonicalUrl').setAttribute('href', url);
      setJsonLd('catalogJsonLd', {
        '@context': 'https://schema.org',
        '@type': 'Product',
        '@id': url + '#product',
        name: product.name,
        image: [image],
        description: description,
        sku: 'SB-PROD-' + product.id,
        brand: { '@type': 'Brand', name: 'Sabor Brasil Market' },
        offers: {
          '@type': 'Offer', url: url, priceCurrency: 'EUR', price: price.toFixed(2),
          availability: inStock(product) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
        }
      });
      window.setTimeout(function () {
        const card = document.querySelector('#productsGrid .product-card[data-product="' + product.id + '"]');
        if (!card) return;
        card.scrollIntoView({ block: 'center', behavior: 'smooth' });
        card.classList.add('is-highlighted');
        window.setTimeout(function () { card.classList.remove('is-highlighted'); }, 1800);
      }, 350);
    } else {
      const items = products().map(function (p) {
        const url = productUrl(p);
        return {
          '@type': 'Product', '@id': url + '#product', name: p.name, image: [imageOf(p)],
          sku: 'SB-PROD-' + p.id,
          offers: {
            '@type': 'Offer', url: url, priceCurrency: 'EUR', price: effectivePrice(p).toFixed(2),
            availability: inStock(p) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
          }
        };
      });
      setJsonLd('catalogJsonLd', {
        '@context': 'https://schema.org', '@type': 'ItemList', numberOfItems: items.length,
        itemListElement: items.map(function (item, i) { return { '@type': 'ListItem', position: i + 1, item: item }; })
      });
    }
  }

  function init() {
    SB.setLang(SB.getLang());
    renderChrome();
    renderTabs();
    renderCategoryTiles();
    bind();
    refresh();
    applySeo();
    renderSocial();
    setMode(whatsappEnabled() ? 'whatsapp' : 'payment');
    prefillCustomer();
    updateActiveNav();
    window.setTimeout(maybeShowPopup, 1200);
  }

  init();
})();
