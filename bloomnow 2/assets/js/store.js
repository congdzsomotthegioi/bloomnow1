// =========================================================================
// BLOOMNOW V2 - SHARED STATE, LOCALSTORAGE PERSISTENCE & UI HELPERS
// =========================================================================
const STORAGE_KEY = 'bloomnow_state_v2';

let SHOPS = [];
let PRODUCTS = [];

const state = {
  district: 'binh-thanh',
  street: '218 Điện Biên Phủ, P.17',
  currentUserId: null,
  users: [],
  partnerApplications: [],
  pricingConfig: null,
  vouchers: [],
  cart: [],
  voucher: null,
  orders: [],
  limitOrders: [],
  activeChatShopId: 'bo-lat',
  pendingChatImg: null,
  chatHistory: {},
  softLockExpiresAt: null,
  activeOrderDraftCode: '',
  lastTickAt: Date.now()
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getPricingConfig() {
  if (!state.pricingConfig) {
    state.pricingConfig = deepClone(DEFAULT_PRICING_CONFIG);
  }
  return state.pricingConfig;
}

function getPlatformServiceFee() {
  return Number(getPricingConfig().platformServiceFee ?? 8000);
}

function getCurveSettings(curve) {
  const curves = getPricingConfig().curves;
  return curves[curve] || curves.heat;
}

function ensureShopMeta(s) {
  const def = DEFAULT_SHOP_TIERS[s.id] || { tier: 'Hạng Khởi Hành', commissionRate: 12.0, monthsActive: 1 };
  if (typeof s.commissionRate !== 'number') s.commissionRate = def.commissionRate;
  if (!s.tier) s.tier = def.tier;
  if (typeof s.monthsActive !== 'number') s.monthsActive = def.monthsActive;
  if (!s.status) s.status = 'active';
  if (!Array.isArray(s.reviews)) s.reviews = [];
}

function getShopCommissionRate(shopId) {
  const s = getShop(shopId);
  return typeof s.commissionRate === 'number' ? s.commissionRate : 12.0;
}

function getTierLabelByFee(fee) {
  if (fee <= 6) return 'Hạng Chiến Lược';
  if (fee <= 9.5) return 'Hạng Đồng Hành';
  return 'Hạng Khởi Hành';
}

function isProductPublic(p) {
  if (!p) return false;
  const shop = SHOPS.find(s => s.id === p.shopId);
  if (shop && shop.status === 'suspended') return false;
  return (p.approvalStatus || 'approved') === 'approved' && !p.isHidden;
}

function initProductEnhancements(p, forcedCurve, forcedFloorPct) {
  const extra = BASE_PRODUCT_EXTRAS[p.id];
  if (extra) {
    if (!p.occasions) p.occasions = deepClone(extra.occasions);
    if (!p.breakdown) p.breakdown = deepClone(extra.breakdown);
  }
  if (!p.occasions) p.occasions = [];
  if (!p.breakdown) {
    const rawPart = Math.round((p.price * 0.72) / 1000) * 1000;
    p.breakdown = [
      { name: 'Nguyên liệu tươi thủ công tại tiệm', qty: 1, unit: 'phần', unitPrice: rawPart },
      { name: 'Bao bì bảo quản & Công nghệ nhân', qty: 1, unit: 'bộ', unitPrice: Math.max(0, p.price - rawPart) }
    ];
  }
  if (typeof p.costPrice !== 'number' || p.costPrice < 0) {
    p.costPrice = Math.round((p.price * 0.54) / 1000) * 1000;
  }
  if (!p.approvalStatus) p.approvalStatus = 'approved';
  if (typeof p.isHidden !== 'boolean') p.isHidden = false;
  if (!Array.isArray(p.reviews)) p.reviews = [];

  let curve = forcedCurve || (p.ticker && p.ticker.curve);
  if (!curve) {
    if (p.category === 'banh-me') curve = 'heat';
    else if (p.category === 'banh-kem' || p.category === 'do-uong') curve = 'chilled';
    else curve = 'floral';
  }

  const cfg = getCurveSettings(curve);
  const intervalSec = Math.max(60, Math.round(cfg.intervalMin * 60));
  const stepPct = Math.max(0.01, cfg.stepPct / 100);
  const basePrice = p.originalPrice && p.originalPrice > p.price ? p.originalPrice : p.price;
  const roundTo = basePrice >= 200000 ? 5000 : 1000;
  const rawStep = Math.max(roundTo, Math.floor((basePrice * stepPct) / roundTo) * roundTo);
  const floorPct = forcedFloorPct || (cfg.defaultFloorPct / 100);
  const blindFloorPrice = Math.ceil((basePrice * floorPct) / roundTo) * roundTo;

  const seedHash = p.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const remainingSec = Math.max(95, intervalSec - ((seedHash * 73) % Math.floor(intervalSec * 0.72)));
  const competingBids = p.stock <= 2 ? (2 + (seedHash % 4)) : (1 + (seedHash % 3));

  p.basePrice = basePrice;
  p.ticker = {
    enabled: true,
    curve,
    curveLabel: cfg.label,
    curveNote: `Nhịp ${cfg.intervalMin} phút (-${cfg.stepPct}%)`,
    intervalSec,
    remainingSec,
    stepAmount: rawStep,
    roundTo,
    floorPct: Math.round(floorPct * 100),
    blindFloorPrice,
    reboundFreezeSec: 0,
    atFloor: p.price <= blindFloorPrice,
    competingBids
  };
}

function reapplyPricingConfigToProducts() {
  PRODUCTS.forEach(p => {
    if (!p.ticker) {
      initProductEnhancements(p);
      return;
    }
    const curve = p.ticker.curve || 'heat';
    const cfg = getCurveSettings(curve);
    const basePrice = p.basePrice || p.price;
    const roundTo = basePrice >= 200000 ? 5000 : 1000;
    const intervalSec = Math.max(60, Math.round(cfg.intervalMin * 60));
    const stepAmount = Math.max(roundTo, Math.floor((basePrice * (cfg.stepPct / 100)) / roundTo) * roundTo);
    const floorPct = (p.ticker.floorPct || cfg.defaultFloorPct) / 100;
    const blindFloorPrice = Math.ceil((basePrice * floorPct) / roundTo) * roundTo;

    p.ticker.curveLabel = cfg.label;
    p.ticker.curveNote = `Nhịp ${cfg.intervalMin} phút (-${cfg.stepPct}%)`;
    p.ticker.intervalSec = intervalSec;
    p.ticker.remainingSec = Math.min(p.ticker.remainingSec, intervalSec);
    p.ticker.stepAmount = stepAmount;
    p.ticker.roundTo = roundTo;
    p.ticker.blindFloorPrice = blindFloorPrice;
    p.ticker.atFloor = p.price <= blindFloorPrice;
  });
}

function loadStore() {
  let saved = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch (err) {
    saved = null;
  }

  if (saved && Array.isArray(saved.products) && saved.products.length > 0 && Array.isArray(saved.shops)) {
    state.pricingConfig = saved.pricingConfig || deepClone(DEFAULT_PRICING_CONFIG);
    state.vouchers = Array.isArray(saved.vouchers) ? saved.vouchers : deepClone(DEFAULT_VOUCHERS);
    state.users = Array.isArray(saved.users) && saved.users.length ? saved.users : deepClone(DEFAULT_USERS);
    state.currentUserId = saved.currentUserId || null;
    state.partnerApplications = Array.isArray(saved.partnerApplications) ? saved.partnerApplications : [];

    SHOPS = saved.shops;
    SHOPS.forEach(ensureShopMeta);

    PRODUCTS = saved.products;
    PRODUCTS.forEach(p => {
      if (!p.ticker || typeof p.costPrice !== 'number' || !p.approvalStatus) {
        initProductEnhancements(p);
      }
    });

    state.district = DISTRICTS[saved.district] ? saved.district : 'binh-thanh';
    state.street = saved.street || DISTRICTS[state.district].defaultStreet;
    state.cart = Array.isArray(saved.cart) ? saved.cart : [];
    state.voucher = saved.voucher || null;
    state.orders = Array.isArray(saved.orders) ? saved.orders : [];
    state.limitOrders = Array.isArray(saved.limitOrders) ? saved.limitOrders : [];
    state.activeChatShopId = saved.activeChatShopId || 'bo-lat';
    state.chatHistory = saved.chatHistory || deepClone(DEFAULT_CHAT_HISTORY);
    state.softLockExpiresAt = saved.softLockExpiresAt || null;
    state.activeOrderDraftCode = saved.activeOrderDraftCode || '';
    state.lastTickAt = saved.lastTickAt || Date.now();
  } else {
    state.pricingConfig = deepClone(DEFAULT_PRICING_CONFIG);
    state.vouchers = deepClone(DEFAULT_VOUCHERS);
    state.users = deepClone(DEFAULT_USERS);
    state.currentUserId = null;
    state.partnerApplications = deepClone(DEFAULT_PARTNER_APPLICATIONS);
    SHOPS = deepClone(DEFAULT_SHOPS);
    SHOPS.forEach(ensureShopMeta);

    PRODUCTS = [...deepClone(DEFAULT_PENDING_PRODUCTS), ...deepClone(DEFAULT_PRODUCTS)];
    PRODUCTS.forEach(p => initProductEnhancements(p));

    state.orders = deepClone(DEFAULT_ORDERS);
    state.limitOrders = [];
    state.cart = [];
    state.voucher = null;
    state.chatHistory = deepClone(DEFAULT_CHAT_HISTORY);
    state.lastTickAt = Date.now();
    saveStore();
  }

  // Tự đăng xuất nếu tài khoản đã bị Admin khóa hoặc xóa
  if (state.currentUserId) {
    const u = state.users.find(x => x.id === state.currentUserId);
    if (!u || u.status === 'locked') {
      state.currentUserId = null;
      saveStore();
    }
  }
}

function saveStore() {
  const payload = {
    district: state.district,
    street: state.street,
    currentUserId: state.currentUserId,
    users: state.users,
    partnerApplications: state.partnerApplications,
    pricingConfig: state.pricingConfig,
    vouchers: state.vouchers,
    cart: state.cart,
    voucher: state.voucher,
    orders: state.orders,
    limitOrders: state.limitOrders,
    activeChatShopId: state.activeChatShopId,
    chatHistory: state.chatHistory,
    softLockExpiresAt: state.softLockExpiresAt,
    activeOrderDraftCode: state.activeOrderDraftCode,
    lastTickAt: state.lastTickAt,
    shops: SHOPS,
    products: PRODUCTS
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('BloomNow: Không thể lưu vào localStorage (có thể do ảnh tải lên quá lớn).', err);
  }
}

function resetDemoData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {}
  window.location.href = 'index.html';
}

// =========================================================================
// COMMON UTILITIES
// =========================================================================
function formatVND(n) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(n) || 0)) + 'đ';
}

function formatCountdownMMSS(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
}

function fallbackImg(el, label) {
  el.onerror = null;
  el.src = `https://placehold.co/600x450/FFE8E7/595634?text=${encodeURIComponent(label || 'BloomNow')}`;
}

function getShop(shopId) {
  return SHOPS.find(s => s.id === shopId) || SHOPS[0];
}

function getShopKm(shopId) {
  const s = getShop(shopId);
  return (s && s.distances && s.distances[state.district]) ? s.distances[state.district] : 2.0;
}

function getEtaRange(km) {
  const minM = Math.max(15, Math.round(12 + km * 6));
  const maxM = Math.min(60, minM + 10);
  return `${minM}-${maxM} phút`;
}

function getDeliveryFees() {
  const km = state.cart.length > 0
    ? Math.min(...state.cart.map(i => getShopKm(i.shopId)))
    : 1.5;
  const grab = Math.min(38000, Math.max(22000, Math.round((18000 + km * 4500) / 1000) * 1000));
  const aha  = Math.min(32000, Math.max(18000, Math.round((15000 + km * 3800) / 1000) * 1000));
  return { km, grab, aha };
}

function getShopAvgRating(shop) {
  if (!shop || !shop.reviews || !shop.reviews.length) return '5.0';
  const avg = shop.reviews.reduce((s, r) => s + r.rating, 0) / shop.reviews.length;
  return avg.toFixed(1);
}

function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

function getNowTimeStr() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function getNowDateTimeStr() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()} ${getNowTimeStr()}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getOrderStepLabel(step) {
  return ['', 'Đã xác nhận', 'Đang chuẩn bị', 'Đang giao', 'Hoàn tất'][step] || 'Đã xác nhận';
}

function getApprovalBadgeHtml(p) {
  if (p.approvalStatus === 'pending') return '<span class="bn-badge bn-badge-warn">Chờ duyệt</span>';
  if (p.approvalStatus === 'rejected') return '<span class="bn-badge bn-badge-danger">Bị từ chối</span>';
  if (p.isHidden) return '<span class="bn-badge bn-badge-outline">Tạm ẩn</span>';
  return '<span class="bn-badge bn-badge-ok">Đang bán</span>';
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toastEl');
  const txt = document.getElementById('toastMsg');
  if (!el || !txt) return;
  txt.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

function copyToClipboard(text, message) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(message || 'Đã sao chép'))
      .catch(() => fallbackCopy(text, message));
    return;
  }
  fallbackCopy(text, message);
}

function fallbackCopy(text, message) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(message || 'Đã sao chép');
  } catch (e) {
    showToast('Không thể sao chép');
  }
  document.body.removeChild(ta);
}

// =========================================================================
// SHARED UI CARD BUILDERS (PRODUCT CARD + REVIEWS)
// =========================================================================
function renderCardTickerHtml(p) {
  if (!p.ticker || !p.ticker.enabled || p.stock <= 0) return '';
  const tk = p.ticker;
  const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  const myOrdersCount = user
    ? state.limitOrders.filter(o => o.productId === p.id && o.status === 'active' && o.buyerId === user.id).length
    : 0;

  if (tk.reboundFreezeSec > 0) {
    return `
      <div class="mt-2.5 px-2.5 py-1.5 rounded-xl bg-[#C8DBE4] border border-[#97B3C2] text-[10px] flex items-center justify-between gap-1.5">
        <span class="font-semibold text-[#1F313B] truncate">Vừa có người chốt • Đóng băng <span class="font-mono tabular-nums" data-ticker-id="${p.id}">${formatCountdownMMSS(tk.reboundFreezeSec)}</span></span>
      </div>
    `;
  }

  if (tk.atFloor) {
    return `
      <div class="mt-2.5 px-2.5 py-1.5 rounded-xl bg-[#EBEBBF] border border-[#B7B15A] text-[10px] flex items-center justify-between gap-1.5">
        <span class="font-semibold text-[#363518] truncate">Đã chạm giá bảo toàn của tiệm</span>
      </div>
    `;
  }

  return `
    <div class="mt-2.5 px-2.5 py-1.5 rounded-xl bg-[#FFE8E7] border border-[#FFCDCC] text-[10px] flex items-center justify-between gap-1.5">
      <div class="min-w-0 truncate">
        <span class="font-semibold text-[#3A391E]">${tk.curveLabel}:</span>
        <span class="text-[#4D4A2B]">Còn <strong class="font-mono tabular-nums" data-ticker-id="${p.id}">${formatCountdownMMSS(tk.remainingSec)}</strong> -${formatVND(tk.stepAmount)}</span>
      </div>
      <button type="button" onclick="openLimitOrderModal('${p.id}')" class="no-upper shrink-0 px-2 py-0.5 rounded-full font-semibold transition-colors ${myOrdersCount > 0 ? 'bg-[#EFA0A3] text-[#3B2022]' : 'bg-[#FFFAF4] text-[#3B2022] border border-[#EFA0A3] hover:bg-[#EFA0A3] hover:text-[#3B2022]'}">
        ${myOrdersCount > 0 ? `Đã đặt (${myOrdersCount})` : 'Lệnh chờ'}
      </button>
    </div>
  `;
}

function renderProductCardHtml(p) {
  const shop = getShop(p.shopId);
  const km = getShopKm(p.shopId);
  const eta = getEtaRange(km);
  const soldOut = p.stock <= 0;
  const stockText = soldOut
    ? 'Hết hàng mẻ này'
    : (p.stock === 1 ? `Duy nhất 1 ${p.unit}` : `Còn ${p.stock} ${p.unit}`);

  return `
    <article class="group bg-white border border-[#EDE4D6] hover:border-[#B7B15A] rounded-2xl overflow-hidden flex flex-col transition-colors duration-200 ${soldOut ? 'opacity-65 grayscale-[20%]' : ''}">
      <a href="product.html?id=${encodeURIComponent(p.id)}" class="block relative aspect-[4/3] bg-[#FFE8E7] overflow-hidden">
        <img src="${p.images[0]}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="fallbackImg(this, '${p.sku}')" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" />
        <div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#3A3422]/45 via-[#3A3422]/10 to-transparent pointer-events-none"></div>

        <span class="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-[#3A391E]/85 backdrop-blur-md text-[#FFFAF4]">
          <span class="w-1.5 h-1.5 rounded-full bg-[#EBEBBF]"></span>
          ${escapeHtml(p.timestamp)}
        </span>

        ${p.isEod ? `<span class="absolute top-2.5 right-2.5 px-2.5 py-1 text-[10px] font-bold rounded-full bg-[#FFCDCC]/95 text-[#4E2628] border border-[#EFA0A3]">${escapeHtml(p.eodDiscountLabel || 'Ưu đãi cuối ngày')}</span>` : ''}

        <div class="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span class="px-2.5 py-0.5 text-[10px] font-bold rounded-full ${soldOut ? 'bg-[#3A391E]/85 text-[#FFFAF4]' : (p.stock === 1 ? 'bg-[#EFA0A3] text-[#3B2022]' : 'bg-[#FFFAF4]/95 text-[#3A391E]')}">
            ${stockText}
          </span>
          <span class="px-2 py-0.5 text-[10px] font-mono font-semibold rounded-full bg-[#3A391E]/65 text-[#FFFAF4] tabular-nums">
            ${escapeHtml(p.sku)}
          </span>
        </div>
      </a>

      <div class="p-4 flex-1 flex flex-col">
        <div class="flex items-center justify-between gap-2 text-[11px] mb-1.5">
          <a href="store.html?id=${encodeURIComponent(shop.id)}" class="inline-flex items-center gap-1.5 font-semibold text-[#3A391E] truncate hover:underline">
            <img src="${shop.avatar}" alt="${escapeHtml(shop.name)}" onerror="fallbackImg(this, 'S')" class="w-4 h-4 rounded-full object-cover border border-[#E9E1D2] shrink-0" />
            <span class="truncate">${escapeHtml(shop.name)}</span>
          </a>
          <span class="shrink-0 text-[10px] font-semibold text-[#6F6A40] bg-[#FFFAF4] px-2 py-0.5 rounded-full border border-[#E9E1D2] tabular-nums">
            ${km} km • ${eta}
          </span>
        </div>

        <h3 class="text-[17px] leading-snug line-clamp-2 text-[#3A391E]">
          <a href="product.html?id=${encodeURIComponent(p.id)}" class="hover:underline underline-offset-2">${escapeHtml(p.name)}</a>
        </h3>

        <div class="text-[11px] text-[#6F6A40] mt-2 flex items-center gap-1.5 tabular-nums">
          <span>Đã bán <strong class="text-[#3A391E]">${p.soldTotal}</strong></span>
          <span class="text-[#DFD5C3]">•</span>
          <span>TB ${p.avgPerDay}/ngày</span>
        </div>

        ${renderCardTickerHtml(p)}

        <div class="mt-auto pt-3.5 border-t border-[#F3ECE0] flex items-center justify-between gap-2">
          <div>
            <div class="text-base font-extrabold text-[#3A391E] tabular-nums leading-none">${formatVND(p.price)}</div>
            ${(p.originalPrice && p.originalPrice > p.price)
              ? `<div class="text-[11px] text-[#9E9973] line-through tabular-nums mt-0.5">${formatVND(p.originalPrice)}</div>`
              : `<div class="text-[10px] text-[#6F6A40] mt-0.5">Giá niêm yết</div>`}
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <a href="product.html?id=${encodeURIComponent(p.id)}" class="px-2.5 py-2 text-xs font-semibold text-[#3A391E] bg-[#FFFAF4] hover:bg-[#FFE8E7] border border-[#E9E1D2] rounded-full transition-colors">
              Chi tiết
            </a>
            ${soldOut
              ? `<button type="button" disabled class="px-3.5 py-2 text-xs font-semibold bg-[#EAE2D3] text-[#6F6A40] rounded-full cursor-not-allowed">Hết hàng</button>`
              : `<button type="button" onclick="addProductToCart('${p.id}')" class="px-3.5 py-2 text-xs font-bold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full active:scale-95 transition-all">+ Thêm</button>`}
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderReviewCardsHtml(reviews) {
  if (!reviews || !reviews.length) {
    return `<div class="text-xs text-[#6F6A40] bg-white border border-[#E9E1D2] p-5 rounded-2xl">Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ ảnh thực tế!</div>`;
  }
  return reviews.map(r => `
    <div class="bg-white border border-[#E9E1D2] rounded-2xl p-4 text-xs space-y-1.5">
      <div class="flex items-center justify-between">
        <span class="font-bold text-[#3A391E]">${escapeHtml(r.user)}</span>
        <span class="text-[11px] text-[#6F6A40]">${escapeHtml(r.date)}</span>
      </div>
      <div class="text-[#595634] text-[11px]">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)} <span class="text-[#3A391E] font-semibold ml-1.5 bg-[#EBEBBF] px-2 py-0.5 rounded-full text-[10px]">Đã mua hàng</span></div>
      <p class="text-[#3A391E] leading-relaxed pt-0.5">${escapeHtml(r.text)}</p>
      ${r.photo ? `<img src="${r.photo}" alt="Ảnh khách chụp" onerror="this.style.display='none'" class="w-20 h-20 rounded-xl object-cover border border-[#E9E1D2] mt-1.5" />` : ''}
    </div>
  `).join('');
}

// =========================================================================
// CART, CROSS-SELL & DYNAMIC VOUCHERS
// =========================================================================
function addProductToCart(productId, goCheckoutNow = false) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p || !isProductPublic(p) || p.stock <= 0) {
    showToast('Sản phẩm hiện không khả dụng để đặt mua.');
    return;
  }

  const existing = state.cart.find(c => c.id === productId);
  if (existing) {
    if (existing.qty >= p.stock) {
      showToast(`Mẻ này chỉ còn tối đa ${p.stock} ${p.unit}`);
      return;
    }
    existing.qty++;
    existing.price = p.price;
    existing.costPrice = p.costPrice;
    existing.maxStock = p.stock;
  } else {
    state.cart.push({
      id: p.id, sku: p.sku, name: p.name, price: p.price,
      costPrice: p.costPrice,
      shopId: p.shopId, category: p.category, image: p.images[0],
      qty: 1, isCustom: false, maxStock: p.stock
    });
  }
  saveStore();
  updateCartUI();
  if (typeof window.onBloomCartChange === 'function') window.onBloomCartChange();

  if (goCheckoutNow) {
    window.location.href = 'checkout.html';
  } else {
    showToast(`Đã thêm ${p.name} vào giỏ`);
  }
}

function addCrossSellToCart(itemId) {
  const realProd = PRODUCTS.find(p => p.id === itemId && isProductPublic(p));
  if (realProd) {
    addProductToCart(realProd.id);
    return;
  }
  const addon = CROSS_SELL_ADDONS.find(a => a.id === itemId);
  if (!addon) return;
  const existing = state.cart.find(c => c.id === addon.id);
  if (existing) existing.qty++;
  else {
    const shopId = state.cart.length ? state.cart[0].shopId : 'bo-lat';
    state.cart.push({
      id: addon.id, sku: addon.sku, name: addon.name, price: addon.price,
      costPrice: Math.round(addon.price * 0.45),
      shopId, category: 'addon', image: addon.image, qty: 1, isCustom: false, maxStock: 20
    });
  }
  saveStore();
  updateCartUI();
  if (typeof window.onBloomCartChange === 'function') window.onBloomCartChange();
  showToast(`Đã thêm ${addon.name}`);
}

function updateCartQty(idx, delta) {
  const item = state.cart[idx];
  if (!item) return;
  const next = item.qty + delta;
  if (next > item.maxStock) {
    showToast(`Chỉ còn tối đa ${item.maxStock} sản phẩm trong mẻ này`);
    return;
  }
  if (next <= 0) state.cart.splice(idx, 1);
  else item.qty = next;

  if (state.cart.length === 0) {
    state.voucher = null;
    state.softLockExpiresAt = null;
  }
  saveStore();
  updateCartUI();
  if (typeof window.onBloomCartChange === 'function') window.onBloomCartChange();
}

function getContextualCrossSells() {
  const inCartIds = state.cart.map(c => c.id);
  const cats = state.cart.map(c => c.category);
  const recs = [];

  if (cats.some(c => c === 'banh-me' || c === 'banh-kem')) {
    PRODUCTS.filter(p => isProductPublic(p) && p.category === 'do-uong' && p.stock > 0 && !inCartIds.includes(p.id))
      .slice(0, 2)
      .forEach(d => recs.push({ id: d.id, name: d.name, price: d.price, image: d.images[0] }));
  }
  if (cats.some(c => ['banh-kem', 'hoa-mini', 'hoa-nghe-thuat', 'custom'].includes(c))) {
    CROSS_SELL_ADDONS.filter(a => !inCartIds.includes(a.id))
      .slice(0, 2)
      .forEach(a => recs.push({ id: a.id, name: a.name, price: a.price, image: a.image }));
  }
  return recs.slice(0, 3);
}

function getActiveVouchers() {
  return (state.vouchers || []).filter(v => v.active);
}

function renderVoucherChipsHtml() {
  const active = getActiveVouchers();
  if (!active.length) return '<span class="text-[11px] text-[#6F6A40]">Hiện chưa có mã khuyến mãi mở.</span>';
  return active.map(v => `
    <button type="button" onclick="applyVoucherCode('${escapeHtml(v.code)}')" class="text-[10.5px] font-medium px-2.5 py-1 rounded-full bg-[#FFE8E7] text-[#3A391E] border border-[#E9E1D2] hover:border-[#B7B15A] transition-colors">
      ${escapeHtml(v.label || v.code)}
    </button>
  `).join('');
}

function applyVoucherFromInput(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  applyVoucherCode(input.value.trim().toUpperCase());
}

function applyVoucherCode(code) {
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const found = getActiveVouchers().find(v => v.code.toUpperCase() === code.toUpperCase());
  let msg = '';
  let isOk = false;

  if (!found) {
    state.voucher = null;
    const sample = getActiveVouchers().map(v => v.code).join(', ');
    msg = sample ? `Mã không hợp lệ hoặc đã tạm tắt. Thử: ${sample}.` : 'Hiện không có mã giảm giá nào đang hoạt động.';
  } else if (subtotal < (found.minSubtotal || 0)) {
    state.voucher = null;
    msg = `Mã ${found.code} áp dụng cho đơn từ ${formatVND(found.minSubtotal)}.`;
  } else {
    state.voucher = deepClone(found);
    msg = `Đã áp mã ${found.code}: ${found.desc || found.label}.`;
    isOk = true;
  }

  saveStore();
  ['cartVoucherInput', 'ckVoucherInput'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = isOk ? code.toUpperCase() : '';
  });
  ['cartVoucherStatus', 'ckVoucherMsg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.classList.remove('hidden');
      el.className = `text-[11px] font-medium ${isOk ? 'text-[#464A1B]' : 'text-[#7D2E34]'}`;
    }
  });

  updateCartUI();
  if (typeof window.onBloomCartChange === 'function') window.onBloomCartChange();
}

function calculateDiscount(subtotal, shipFee) {
  if (!state.voucher) return 0;
  const live = getActiveVouchers().find(v => v.code === state.voucher.code);
  if (!live) return 0;
  if (subtotal < (live.minSubtotal || 0)) return 0;
  if (live.type === 'percent') {
    const rate = live.val > 1 ? live.val / 100 : live.val;
    return Math.min(live.max || Infinity, Math.round(subtotal * rate));
  }
  if (live.type === 'flat') return Math.min(subtotal, live.val);
  if (live.type === 'ship') return Math.min(shipFee, live.max || live.val);
  return 0;
}
