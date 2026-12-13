const exploreFilter = {
  category: 'all',
  slot: 'all',
  maxRadius: 99,
  search: '',
  showSoldOut: false
};

function syncExploreUrl() {
  const params = new URLSearchParams();
  if (exploreFilter.category !== 'all') params.set('cat', exploreFilter.category);
  if (exploreFilter.slot !== 'all') params.set('slot', exploreFilter.slot);
  if (exploreFilter.search) params.set('q', exploreFilter.search);
  const qs = params.toString();
  const nextUrl = qs ? `explore.html?${qs}` : 'explore.html';
  window.history.replaceState(null, '', nextUrl);
}

function handleSearch(val) {
  exploreFilter.search = val.trim().toLowerCase();
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !exploreFilter.search);
  syncExploreUrl();
  renderExploreFeed();
}

function clearSearch() {
  const inp = document.getElementById('exploreSearch');
  if (inp) inp.value = '';
  handleSearch('');
}

function setCategory(cat, skipUrl = false) {
  exploreFilter.category = cat;
  document.querySelectorAll('.cat-pill').forEach(btn => {
    const active = btn.dataset.cat === cat;
    const isSubRow = btn.dataset.cat.startsWith('occ-') || btn.dataset.cat === 'truot-gia';
    const pad = isSubRow ? 'px-3.5 py-2' : 'px-4 py-2';
    btn.className = active
      ? `cat-pill shrink-0 inline-flex items-center gap-1.5 ${pad} rounded-full text-xs font-semibold bg-[#B7B15A] text-[#2F2E14] border border-[#B7B15A] transition-colors`
      : `cat-pill shrink-0 inline-flex items-center gap-1.5 ${pad} rounded-full text-xs font-medium bg-white text-[#4D4A2B] border border-[#E9E1D2] hover:border-[#B7B15A] transition-colors`;
  });
  if (!skipUrl) syncExploreUrl();
  renderExploreFeed();
}

function setSlot(slot, skipUrl = false) {
  exploreFilter.slot = slot;
  document.querySelectorAll('.slot-pill').forEach(btn => {
    const active = btn.dataset.slot === slot;
    btn.className = active
      ? 'slot-pill shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#EBEBBF] text-[#3A391E] border border-[#B7B15A] transition-colors'
      : 'slot-pill shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-white text-[#6F6A40] border border-[#E9E1D2] hover:text-[#3A391E] transition-colors';
  });
  if (!skipUrl) syncExploreUrl();
  renderExploreFeed();
}

function setRadius(r) {
  exploreFilter.maxRadius = r;
  document.querySelectorAll('.rad-pill').forEach(btn => {
    const active = Number(btn.dataset.rad) === r;
    btn.className = active
      ? 'rad-pill px-3 py-1 rounded-full text-xs font-semibold bg-[#B7B15A] text-[#2F2E14] transition-colors'
      : 'rad-pill px-3 py-1 rounded-full text-xs font-medium text-[#6F6A40] hover:text-[#3A391E] transition-colors';
  });
  renderExploreFeed();
}

function toggleShowSoldOut(checked) {
  exploreFilter.showSoldOut = checked;
  renderExploreFeed();
}

function resetAllFilters() {
  const inp = document.getElementById('exploreSearch');
  if (inp) inp.value = '';
  exploreFilter.search = '';
  document.getElementById('clearSearchBtn')?.classList.add('hidden');
  setCategory('all', true);
  setSlot('all', true);
  setRadius(99);
  syncExploreUrl();
}

function renderExploreFeed() {
  const sortBy = document.getElementById('sortSelect').value;

  const matchedBase = PRODUCTS.filter(p => {
    if (!isProductPublic(p)) return false;
    if (getShopKm(p.shopId) > exploreFilter.maxRadius) return false;
    if (exploreFilter.category === 'uu-dai') {
      if (!p.isEod) return false;
    } else if (exploreFilter.category === 'truot-gia') {
      if (!p.ticker || !p.ticker.enabled || p.stock <= 0) return false;
    } else if (exploreFilter.category.startsWith('occ-')) {
      if (!p.occasions || !p.occasions.includes(exploreFilter.category)) return false;
    } else if (exploreFilter.category !== 'all' && p.category !== exploreFilter.category) {
      return false;
    }
    if (exploreFilter.slot === 'eod') {
      if (!p.isEod) return false;
    } else if (exploreFilter.slot !== 'all' && p.slot !== exploreFilter.slot) {
      return false;
    }
    if (exploreFilter.search) {
      const shop = getShop(p.shopId);
      const hay = `${p.name} ${p.sku} ${shop.name} ${p.catLabel}`.toLowerCase();
      if (!hay.includes(exploreFilter.search)) return false;
    }
    return true;
  });

  const soldOutCount = matchedBase.filter(p => p.stock <= 0).length;
  const autoHideBar = document.getElementById('autoHideBar');
  if (soldOutCount > 0) {
    autoHideBar.classList.remove('hidden');
    document.getElementById('autoHideText').textContent = exploreFilter.showSoldOut
      ? `Đang hiển thị kèm ${soldOutCount} sản phẩm đã hết hàng`
      : `Đã tự động ẩn ${soldOutCount} sản phẩm hết hàng trong mẻ này`;
  } else {
    autoHideBar.classList.add('hidden');
  }

  const visibleList = exploreFilter.showSoldOut ? matchedBase : matchedBase.filter(p => p.stock > 0);
  visibleList.sort((a, b) => {
    if ((a.stock === 0) !== (b.stock === 0)) return a.stock === 0 ? 1 : -1;
    if (sortBy === 'nearest') return getShopKm(a.shopId) - getShopKm(b.shopId);
    if (sortBy === 'freshest') return a.freshnessRank - b.freshnessRank;
    if (sortBy === 'bestselling') return b.soldTotal - a.soldTotal;
    if (sortBy === 'price-asc') return a.price - b.price;
    return 0;
  });

  document.getElementById('feedCountText').textContent =
    `Đang hiển thị ${visibleList.length} sản phẩm sẵn giao gần ${DISTRICTS[state.district].short}`;

  const grid = document.getElementById('productGrid');
  if (visibleList.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full bg-white border border-[#E9E1D2] rounded-2xl p-12 text-center space-y-3">
        <p class="text-lg font-serif text-[#3A391E]">Chưa tìm thấy mẻ bánh hoặc mẫu hoa phù hợp</p>
        <p class="text-xs text-[#6F6A40] max-w-sm mx-auto">Thử mở rộng bán kính giao hàng hoặc xóa bớt bộ lọc hiện tại.</p>
        <button type="button" onclick="resetAllFilters()" class="px-5 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">Xem tất cả sản phẩm</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = visibleList.map(renderProductCardHtml).join('');
}

window.onBloomLocationChange = renderExploreFeed;
window.onBloomTickerUpdate = renderExploreFeed;

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('explore');
  const qCat = getQueryParam('cat');
  const qSlot = getQueryParam('slot');
  const qSearch = getQueryParam('q');

  if (qSearch) {
    exploreFilter.search = qSearch.trim().toLowerCase();
    const inp = document.getElementById('exploreSearch');
    if (inp) inp.value = qSearch;
    document.getElementById('clearSearchBtn')?.classList.remove('hidden');
  }
  if (qCat && document.querySelector(`.cat-pill[data-cat="${qCat}"]`)) {
    setCategory(qCat, true);
  }
  if (qSlot && document.querySelector(`.slot-pill[data-slot="${qSlot}"]`)) {
    setSlot(qSlot, true);
  }
  if (!qCat && !qSlot) {
    renderExploreFeed();
  }
  if (window.location.hash === '#search') {
    document.getElementById('exploreSearch')?.focus();
  }
});
