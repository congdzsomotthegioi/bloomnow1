let activeCurveFilter = 'all';

function setCurveFilter(curve) {
  activeCurveFilter = curve;
  document.querySelectorAll('.cat-pill[data-curve]').forEach(btn => {
    const active = btn.dataset.curve === curve;
    btn.className = active
      ? 'cat-pill px-4 py-2 rounded-full text-xs font-semibold bg-[#B7B15A] text-[#2F2E14] border border-[#B7B15A]'
      : 'cat-pill px-4 py-2 rounded-full text-xs font-medium bg-white text-[#595634] border border-[#E9E1D2] hover:border-[#B7B15A]';
  });
  renderTickerPage();
}

function syncCurveFilterLabels() {
  const c = getPricingConfig().curves;
  const descEl = document.getElementById('tickerFormulaDesc');
  if (descEl) {
    descEl.textContent = `Giá tự động điều chỉnh theo độ tươi thực tế (${c.heat.label} mỗi ${c.heat.intervalMin} phút -${c.heat.stepPct}%, ${c.chilled.label} mỗi ${c.chilled.intervalMin} phút -${c.chilled.stepPct}%, ${c.floral.label} mỗi ${c.floral.intervalMin} phút -${c.floral.stepPct}%). Phanh Bật Giá đóng băng ${getPricingConfig().reboundFreezeMin} phút khi có người chốt.`;
  }
  const hBtn = document.querySelector('[data-curve="heat"]');
  const cBtn = document.querySelector('[data-curve="chilled"]');
  const fBtn = document.querySelector('[data-curve="floral"]');
  if (hBtn) hBtn.textContent = `${c.heat.label} (${c.heat.intervalMin} phút)`;
  if (cBtn) cBtn.textContent = `${c.chilled.label} (${c.chilled.intervalMin} phút)`;
  if (fBtn) fBtn.textContent = `${c.floral.label} (${c.floral.intervalMin} phút)`;
}

function getScopedLimitOrders() {
  const user = getCurrentUser();
  if (!user) return [];
  if (user.role === 'admin') return state.limitOrders;
  return state.limitOrders.filter(o => o.buyerId === user.id);
}

function renderTickerStats() {
  const live = PRODUCTS.filter(p => isProductPublic(p) && p.stock > 0 && p.ticker && p.ticker.enabled);
  const sliding = live.filter(p => !p.ticker.atFloor && p.ticker.reboundFreezeSec === 0).length;
  const discounted = live.filter(p => p.originalPrice && p.originalPrice > p.price).length;
  const scoped = getScopedLimitOrders();
  const activeLO = scoped.filter(o => o.status === 'active').length;
  const matchedLO = scoped.filter(o => o.status === 'matched').length;

  const box = document.getElementById('tickerStatsRow');
  if (!box) return;
  box.innerHTML = `
    <div class="bn-kpi">
      <div class="text-[11px] text-[#6F6A40] uppercase tracking-wider">Đang trượt giá</div>
      <div class="text-2xl font-serif text-[#3A391E] mt-1 tabular-nums">${sliding} mẻ</div>
    </div>
    <div class="bn-kpi">
      <div class="text-[11px] text-[#6F6A40] uppercase tracking-wider">Đã giảm so với gốc</div>
      <div class="text-2xl font-serif text-[#3A391E] mt-1 tabular-nums">${discounted} sản phẩm</div>
    </div>
    <div class="bn-kpi">
      <div class="text-[11px] text-[#6F6A40] uppercase tracking-wider">Lệnh chờ đang rình</div>
      <div class="text-2xl font-serif text-[#3A391E] mt-1 tabular-nums">${activeLO} lệnh</div>
    </div>
    <div class="bn-kpi">
      <div class="text-[11px] text-[#6F6A40] uppercase tracking-wider">Đã khớp vào giỏ</div>
      <div class="text-2xl font-serif text-[#3A391E] mt-1 tabular-nums">${matchedLO} lệnh</div>
    </div>
  `;
}

function renderLimitOrdersSection() {
  const list = document.getElementById('limitOrdersList');
  if (!list) return;
  const user = getCurrentUser();

  if (!user) {
    list.innerHTML = `
      <div class="border border-[#E9E1D2] rounded-2xl p-8 text-center space-y-3 bg-[#FFF6F2]">
        <p class="text-lg font-serif text-[#3A391E]">Đăng nhập để quản lý Sổ Lệnh Chờ</p>
        <p class="text-xs text-[#6F6A40] max-w-md mx-auto">Hệ thống lưu các mức giá mục tiêu theo tài khoản cá nhân hoặc doanh nghiệp và tự động khóa mẫu vào giỏ ngay khi chạm giá.</p>
        <a href="login.html?next=ticker.html%23limit-orders" class="inline-block px-5 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Đăng nhập</a>
      </div>
    `;
    return;
  }

  const scoped = getScopedLimitOrders();
  if (scoped.length === 0) {
    list.innerHTML = `
      <div class="border border-[#E9E1D2] rounded-2xl p-8 text-center space-y-2 bg-[#FFF6F2]">
        <p class="text-base font-serif text-[#3A391E]">Chưa có lệnh chờ nào</p>
        <p class="text-xs text-[#6F6A40]">Bấm nút "Lệnh chờ" trên bất kỳ sản phẩm nào bên trên để cài mức giá mục tiêu tự động khớp.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = scoped.map(o => {
    const p = PRODUCTS.find(x => x.id === o.productId);
    const currPrice = p ? p.price : o.targetPrice;
    const atFloor = p && p.ticker && p.ticker.atFloor;
    const statusLabel = o.status === 'matched'
      ? 'Đã khớp tự động • Đã vào giỏ'
      : (o.status === 'missed'
        ? 'Đã hết hàng trước khi chạm giá'
        : (atFloor ? 'Tiệm đã chạm Giá Sàn Mù' : 'Đang rình khớp'));
    const statusCls = o.status === 'matched' ? 'bn-badge-ok' : 'bn-badge-soft';

    return `
      <div class="bg-white border border-[#E9E1D2] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3.5">
        <a href="product.html?id=${encodeURIComponent(o.productId)}" class="shrink-0">
          <img src="${o.image}" alt="${escapeHtml(o.name)}" onerror="fallbackImg(this, '${o.sku}')" class="w-16 h-16 rounded-xl object-cover border border-[#E9E1D2]" />
        </a>
        <div class="flex-1 min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="bn-badge ${statusCls}">${statusLabel}</span>
            <span class="text-[11px] font-mono text-[#6F6A40]">#${o.id} • Đặt lúc ${o.createdAt}${user.role === 'admin' && o.buyerName ? ` • ${escapeHtml(o.buyerName)}` : ''}</span>
          </div>
          <a href="product.html?id=${encodeURIComponent(o.productId)}" class="block text-sm font-semibold text-[#3A391E] hover:underline truncate">${escapeHtml(o.name)}</a>
          <div class="text-xs text-[#6F6A40] tabular-nums">
            Giá mục tiêu: <strong class="text-[#3A391E]">${formatVND(o.targetPrice)}</strong> • Giá sàn hiện tại: <strong class="text-[#3A391E]">${formatVND(currPrice)}</strong>
          </div>
        </div>
        <div class="shrink-0 flex items-center gap-2">
          ${o.status === 'matched'
            ? `<button type="button" onclick="openCartDrawer()" class="px-4 py-2 rounded-full bg-[#EFA0A3] text-[#3B2022] text-xs font-semibold">Mở giỏ →</button>`
            : `<button type="button" onclick="cancelLimitOrder('${o.id}')" class="no-upper px-4 py-2 rounded-full bg-white hover:bg-[#FFE8E7] text-[#3A391E] border border-[#E9E1D2] text-xs font-medium">Hủy lệnh</button>`}
        </div>
      </div>
    `;
  }).join('');
}

function renderTickerPage() {
  syncCurveFilterLabels();
  renderTickerStats();

  const list = PRODUCTS
    .filter(p => isProductPublic(p) && p.stock > 0 && p.ticker && p.ticker.enabled)
    .filter(p => activeCurveFilter === 'all' || p.ticker.curve === activeCurveFilter)
    .sort((a, b) => {
      if (a.ticker.atFloor !== b.ticker.atFloor) return a.ticker.atFloor ? 1 : -1;
      if ((a.ticker.reboundFreezeSec > 0) !== (b.ticker.reboundFreezeSec > 0)) {
        return a.ticker.reboundFreezeSec > 0 ? 1 : -1;
      }
      return a.ticker.remainingSec - b.ticker.remainingSec;
    });

  const grid = document.getElementById('tickerProductGrid');
  if (grid) {
    grid.innerHTML = list.length
      ? list.map(renderProductCardHtml).join('')
      : `<div class="col-span-full border border-[#E9E1D2] rounded-2xl p-10 text-center text-xs text-[#6F6A40]">Hiện không có mẻ hàng nào thuộc nhóm đường cong này.</div>`;
  }

  renderLimitOrdersSection();
}

window.onBloomLocationChange = renderTickerPage;
window.onBloomTickerUpdate = renderTickerPage;

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('ticker');
  renderTickerPage();
});
