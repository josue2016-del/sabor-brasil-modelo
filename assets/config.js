/* ============================================================
   Sabor Brasil Market — modelo demonstrativo
   Configuração central. Tudo aqui é fictício.
   ============================================================ */

const STORE = {
  name: 'Sabor Brasil Market',
  location: 'Dublin',
  headline: 'O sabor do Brasil, entregue na Irlanda',
  whatsapp: '+353 00 000 0000',
  /* Número que recebe os pedidos pelo wa.me (DDI + número, só dígitos).
     Vazio = abre o WhatsApp com a mensagem pronta para escolher o contato. */
  whatsappNumber: '',
  eircode: 'D02 X285',
  address: 'Rua Modelo, 12 — Dublin 1',
  freeShippingThreshold: 50.00,
  dublinShippingFee: 4.99,
  anpostShippingFee: 7.50,
  orderPrefix: 'SB'
};

const CATEGORIES = [
  'Todos',
  'Açougue & Churrasco',
  'Mercearia',
  'Bebidas',
  'Frios & Laticínios',
  'Padaria & Salgados'
];

/* Tiles visuais de categoria (fotos já existentes em assets/img). */
const CATEGORY_TILES = [
  { label: 'Açougue & Churrasco', art: 'linguica' },
  { label: 'Mercearia', art: 'arroz' },
  { label: 'Bebidas', art: 'guarana' },
  { label: 'Frios & Laticínios', art: 'requeijao' },
  { label: 'Padaria & Salgados', art: 'paoDeQueijo' }
];

const PRODUCTS = [
  { id: 1,  name: 'Picanha maturada, peça 1,1 kg',        category: 'Açougue & Churrasco', price: 18.90, unit: 'Peça ~1,1 kg',  badge: 'Mais pedido',   art: 'picanha' },
  { id: 2,  name: 'Linguiça toscana para churrasco',      category: 'Açougue & Churrasco', price: 6.50,  unit: 'Bandeja 500 g', badge: '',              art: 'linguica' },
  { id: 3,  name: 'Feijão carioca tipo 1',                category: 'Mercearia',            price: 3.80,  unit: 'Pacote 1 kg',   badge: 'Essencial',     art: 'feijao' },
  { id: 4,  name: 'Farofa de mandioca temperada',         category: 'Mercearia',            price: 3.50,  unit: 'Pacote 400 g',  badge: '',              art: 'farofa' },
  { id: 5,  name: 'Arroz branco tipo 1',                  category: 'Mercearia',            price: 9.90,  unit: 'Pacote 5 kg',   badge: 'Oferta',        art: 'arroz' },
  { id: 6,  name: 'Guaraná, pack com 6 latas',            category: 'Bebidas',              price: 7.20,  unit: 'Pack 6 × 350 ml', badge: 'Gelado',      art: 'guarana' },
  { id: 7,  name: 'Requeijão cremoso',                    category: 'Frios & Laticínios',   price: 4.50,  unit: 'Copo 200 g',    badge: '',              art: 'requeijao' },
  { id: 8,  name: 'Queijo coalho no espeto',              category: 'Frios & Laticínios',   price: 7.90,  unit: 'Pacote 7 un',   badge: 'Para o churrasco', art: 'queijoCoalho' },
  { id: 9,  name: 'Pão de queijo congelado',              category: 'Padaria & Salgados',   price: 8.50,  unit: 'Pacote 1 kg',   badge: 'Favorito',      art: 'paoDeQueijo' },
  { id: 10, name: 'Coxinha de frango com requeijão',      category: 'Padaria & Salgados',   price: 9.00,  unit: 'Pacote 12 un',  badge: 'Pronto p/ fritar', art: 'coxinha' },
  { id: 11, name: 'Erva-mate para chimarrão',             category: 'Bebidas',              price: 5.90,  unit: 'Pacote 500 g',  badge: '',              art: 'ervaMate' },
  { id: 12, name: 'Leite condensado',                     category: 'Mercearia',            price: 3.20,  unit: 'Lata 395 g',    badge: '',              art: 'leiteCondensado' }
];

/* Fallback remoto, usado apenas se o arquivo local falhar. */
const PHOTO_URLS = {
  picanha: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
  linguica: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Chouri%C3%A7o_%C3%A0_bombeiro_11.jpg/960px-Chouri%C3%A7o_%C3%A0_bombeiro_11.jpg',
  feijao: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Pinto_beans_2.jpg/960px-Pinto_beans_2.jpg',
  farofa: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Farofa_brazil.jpg/960px-Farofa_brazil.jpg',
  arroz: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/A_bowl_of_rice.jpg/960px-A_bowl_of_rice.jpg',
  paoDeQueijo: 'https://images.unsplash.com/photo-1598142982901-df6cec10ae35?auto=format&fit=crop&w=600&q=80',
  queijoCoalho: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Queijo_coalho.jpg/960px-Queijo_coalho.jpg',
  coxinha: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Coxinha_-_iguaria_brasileira_01.jpg/960px-Coxinha_-_iguaria_brasileira_01.jpg',
  ervaMate: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Erva_mate_chimarrao_in_big_cuia.jpg/960px-Erva_mate_chimarrao_in_big_cuia.jpg'
};

/* Hero: salve a imagem enviada em assets/img/hero-banner.png.
   Se o arquivo não existir, a arte SVG local continua aparecendo. */
const HERO_IMAGE = 'assets/img/hero-banner.png';

/* Dimensões intrínsecas das fotos locais: reservam espaço e evitam CLS. */
const PHOTO_SIZES = {
  arroz: [554, 554], coxinha: [335, 597], ervaMate: [225, 225], farofa: [447, 447],
  feijao: [282, 384], guarana: [254, 198], leiteCondensado: [447, 447],
  linguica: [503, 397], paoDeQueijo: [390, 512], picanha: [225, 225],
  queijoCoalho: [960, 631], requeijao: [174, 290]
};

const STORAGE = {
  cart: 'sbm_cart',
  prices: 'sbm_prices',
  stock: 'sbm_stock',
  orders: 'sbm_orders',
  session: 'sbm_admin_session',
  products: 'sbm_products',
  categories: 'sbm_categories',
  payments: 'sbm_payments',
  settings: 'sbm_settings',
  customers: 'sbm_customers',
  customerSession: 'sbm_customer',
  sellers: 'sbm_sellers',
  cash: 'sbm_cash',
  cashSessions: 'sbm_cash_sessions',
  coupons: 'sbm_coupons',
  lang: 'sbm_lang',
  popupSeen: 'sbm_popup_seen'
};

function formatEuro(value) {
  return '€ ' + Number(value).toFixed(2).replace('.', ',');
}

function getProduct(id) {
  const list = typeof getProducts === 'function' ? getProducts() : PRODUCTS;
  return list.find(function (p) { return p.id === Number(id); });
}

function effectivePrice(product) {
  const overrides = readJSON(STORAGE.prices, {});
  return Object.prototype.hasOwnProperty.call(overrides, product.id)
    ? Number(overrides[product.id])
    : product.price;
}

/* Estoque simples: número inteiro por produto.
   - ausente = sem controle (vende sempre);
   - false (dados antigos) = 0 (esgotado);
   - number = quantidade disponível (0 = esgotado). */
function stockQty(product) {
  const stock = readJSON(STORAGE.stock, {});
  const key = String(product.id);
  if (!Object.prototype.hasOwnProperty.call(stock, key)) return null;
  const value = stock[key];
  if (value === false) return 0;
  const qty = Math.floor(Number(value));
  return isNaN(qty) ? null : Math.max(0, qty);
}

function inStock(product) {
  const qty = stockQty(product);
  return qty === null || qty > 0;
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function makeOrderId() {
  const now = new Date();
  const stamp = String(now.getFullYear()).slice(2) +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0');
  const seq = Math.floor(100 + Math.random() * 900);
  return STORE.orderPrefix + '-' + stamp + '-' + seq;
}

const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  cart: '<path d="M3 4h2l2.2 10.2h9.9L20 7H6.4"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  right: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.5"/><circle cx="18" cy="18" r="1.5"/>',
  store: '<path d="M4 9h16l-1-4H5L4 9Zm1 0v10h14V9M9 19v-6h6v6"/>',
  package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  message: '<path d="M20 12a8 8 0 0 1-11.4 7.2L4 20l.8-4.6A8 8 0 1 1 20 12Z"/>',
  printer: '<path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v6H7z"/>',
  bell: '<path d="M18 16H6l1.5-2v-4a4.5 4.5 0 0 1 9 0v4L18 16ZM10 19h4"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
  user: '<circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.8M18 20a5.6 5.6 0 0 0-2-4.3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h12v4M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H5"/><circle cx="16" cy="14" r="1.2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  tag: '<path d="M3 12V4h8l9 9-8 8-9-9Z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  megaphone: '<path d="M4 10v4l12 5V5L4 10ZM16 9h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M7 14v5h3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h7V3M8 21v-7h8v7"/>',
  trendUp: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
  trendDown: '<path d="m3 7 6 6 4-4 8 8M15 17h6v-6"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3Z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h7"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
  home: '<path d="M4 11 12 4l8 7v9h-6v-6h-4v6H4v-9Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M8.6 10.5l6.8-4"/>',
  facebook: '<path d="M13 21v-8h3l1-4h-4V7a2 2 0 0 1 2-2h2V1h-3a5 5 0 0 0-5 5v3H6v4h3v8h4Z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1.1"/>',
  x: '<path d="M5 5 19 19M19 5 5 19"/>'
};

function icon(name, size) {
  const path = ICON_PATHS[name] || '';
  return '<svg class="icon" width="' + (size || 18) + '" height="' + (size || 18) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
}
