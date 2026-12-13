let heroSlideIdx = 0;
const HERO_SLIDE_COUNT = 4;
let heroSlideTimer = null;
let heroResetTimeout = null;

function updateHeroDots(realIdx) {
  document.querySelectorAll('#lfHeroDots .lf-hero-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === realIdx);
  });
}

function applyHeroTransform(animate = true) {
  const track = document.getElementById('lfHeroTrack');
  if (!track) return;
  track.style.transition = animate ? 'transform 0.9s cubic-bezier(0.25, 0.8, 0.25, 1)' : 'none';
  track.style.transform = `translateX(-${heroSlideIdx * 100}%)`;
}

function nextHeroSlide() {
  const track = document.getElementById('lfHeroTrack');
  if (!track) return;
  if (heroSlideIdx >= HERO_SLIDE_COUNT) {
    heroSlideIdx = 0;
    applyHeroTransform(false);
    void track.offsetWidth;
  }
  heroSlideIdx++;
  applyHeroTransform(true);
  updateHeroDots(heroSlideIdx % HERO_SLIDE_COUNT);

  if (heroSlideIdx === HERO_SLIDE_COUNT) {
    clearTimeout(heroResetTimeout);
    heroResetTimeout = setTimeout(() => {
      heroSlideIdx = 0;
      applyHeroTransform(false);
    }, 920);
  }
}

function goToHeroSlide(idx) {
  clearTimeout(heroResetTimeout);
  heroSlideIdx = idx;
  applyHeroTransform(true);
  updateHeroDots(idx);
  startHeroSlider();
}

function startHeroSlider() {
  clearInterval(heroSlideTimer);
  heroSlideTimer = setInterval(nextHeroSlide, 4500);
}

function renderHomeQuickShops() {
  const sorted = SHOPS.filter(s => s.status !== 'suspended').sort((a, b) => getShopKm(a.id) - getShopKm(b.id));
  const row = document.getElementById('quickShopsRow');
  if (row) {
    row.innerHTML = sorted.map(s => `
      <a href="store.html?id=${encodeURIComponent(s.id)}" class="shrink-0 flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white hover:bg-[#FFE8E7] border border-[#E9E1D2] transition-colors text-left">
        <img src="${s.avatar}" alt="${escapeHtml(s.name)}" onerror="fallbackImg(this, 'S')" class="w-8 h-8 rounded-full object-cover border border-[#E9E1D2] shrink-0" />
        <div class="leading-tight">
          <div class="text-xs font-semibold text-[#3A391E] whitespace-nowrap">${s.name}</div>
          <div class="text-[10px] text-[#6F6A40] tabular-nums">${getShopAvgRating(s)} ★ • <strong class="text-[#3A391E]">${getShopKm(s.id)} km</strong></div>
        </div>
      </a>
    `).join('');
  }

  const grid = document.getElementById('homeShopsGrid');
  if (grid) {
    grid.innerHTML = sorted.map(s => {
      const km = getShopKm(s.id);
      const count = PRODUCTS.filter(p => isProductPublic(p) && p.shopId === s.id && p.stock > 0).length;
      return `
        <a href="store.html?id=${encodeURIComponent(s.id)}" class="group bg-white border border-[#EDE4D6] hover:border-[#B7B15A] rounded-2xl p-5 flex flex-col gap-3.5 transition-colors">
          <div class="flex items-center gap-3.5">
            <img src="${s.avatar}" alt="${escapeHtml(s.name)}" onerror="fallbackImg(this, 'S')" class="w-14 h-14 rounded-2xl object-cover border border-[#E9E1D2] shrink-0" />
            <div class="min-w-0">
              <h3 class="text-lg text-[#3A391E] truncate group-hover:underline underline-offset-2">${s.name}</h3>
              <div class="text-xs text-[#6F6A40] tabular-nums mt-0.5">${getShopAvgRating(s)} ★ (${s.reviews.length}) • <strong class="text-[#3A391E]">${km} km</strong></div>
            </div>
          </div>
          <p class="text-xs text-[#595634] leading-relaxed line-clamp-2">${s.desc}</p>
          <div class="mt-auto pt-3 border-t border-[#F3ECE0] flex items-center justify-between text-[11px] text-[#6F6A40]">
            <span>${count} mẻ đang mở bán</span>
            <span class="text-[#3A391E] font-medium">ETA ${getEtaRange(km)} →</span>
          </div>
        </a>
      `;
    }).join('');
  }
}

function renderHomeOccasions() {
  const el = document.getElementById('homeOccasionsGrid');
  if (!el) return;
  el.innerHTML = OCCASION_CARDS.map(card => `
    <a href="explore.html?cat=${encodeURIComponent(card.id)}" class="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#4B4332] block">
      <img src="${card.image}" alt="${escapeHtml(card.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#3A3224]/78 via-[#3A3224]/14 to-transparent"></div>
      <div class="absolute inset-x-0 bottom-0 p-5 text-[#FFFAF4] space-y-1">
        <div class="text-[10px] uppercase tracking-[0.16em] text-[#EBEBBF]">${card.eyebrow}</div>
        <h3 class="text-2xl text-[#FFFAF4] leading-tight">${card.title}</h3>
        <p class="text-xs text-[#FFFAF4]/85 pt-0.5">${card.subtitle}</p>
      </div>
    </a>
  `).join('');
}

function renderHomeFeeds() {
  const shopCntEl = document.getElementById('heroShopCount');
  if (shopCntEl) shopCntEl.textContent = SHOPS.filter(s => s.status !== 'suspended').length;
  const distName = document.getElementById('stripDistrictName');
  if (distName) distName.textContent = DISTRICTS[state.district].name;

  const available = PRODUCTS.filter(p => isProductPublic(p) && p.stock > 0);
  const totalLabel = document.getElementById('homeAllCount');
  if (totalLabel) totalLabel.textContent = available.length;

  const freshest = [...available]
    .sort((a, b) => (a.freshnessRank - b.freshnessRank) || (getShopKm(a.shopId) - getShopKm(b.shopId)))
    .slice(0, 8);
  const freshGrid = document.getElementById('homeFreshGrid');
  if (freshGrid) freshGrid.innerHTML = freshest.map(renderProductCardHtml).join('');

  const tickerSoon = [...available]
    .filter(p => p.ticker && p.ticker.enabled && !p.ticker.atFloor)
    .sort((a, b) => a.ticker.remainingSec - b.ticker.remainingSec)
    .slice(0, 4);
  const tickerGrid = document.getElementById('homeTickerGrid');
  if (tickerGrid) tickerGrid.innerHTML = tickerSoon.map(renderProductCardHtml).join('');
}

window.onBloomLocationChange = function () {
  renderHomeQuickShops();
  renderHomeFeeds();
};

window.onBloomTickerUpdate = function () {
  renderHomeFeeds();
};

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('home');
  renderHomeOccasions();
  renderHomeQuickShops();
  renderHomeFeeds();
  startHeroSlider();
});
