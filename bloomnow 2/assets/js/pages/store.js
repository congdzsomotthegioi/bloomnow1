let currentShopId = 'bo-lat';
let currentStoreTab = 'items';

function switchStoreTab(tab) {
  currentStoreTab = tab;
  renderStorePage();
}

function renderStorePage() {
  const shop = SHOPS.find(s => s.id === currentShopId) || SHOPS[0];
  currentShopId = shop.id;
  document.title = `${shop.name} | BloomNow`;

  const km = getShopKm(shop.id);
  const eta = getEtaRange(km);
  const avgRating = getShopAvgRating(shop);
  const shopItems = PRODUCTS.filter(p => isProductPublic(p) && p.shopId === shop.id && p.stock > 0);
  const curUser = getCurrentUser();
  const breakdown = [5, 4, 3, 2, 1].map(star => {
    const cnt = shop.reviews.filter(r => r.rating === star).length;
    const pct = shop.reviews.length ? Math.round((cnt / shop.reviews.length) * 100) : 0;
    return { star, cnt, pct };
  });

  const switcher = SHOPS.filter(s => s.status !== 'suspended').map(s => `
    <a href="store.html?id=${encodeURIComponent(s.id)}" class="shrink-0 px-3.5 py-1.5 rounded-full text-xs border transition-colors ${s.id === shop.id ? 'bg-[#B7B15A] text-[#2F2E14] border-[#B7B15A] font-semibold' : 'bg-white text-[#595634] border-[#E9E1D2] hover:border-[#B7B15A]'}">
      ${s.name} (${getShopKm(s.id)} km)
    </a>
  `).join('');

  document.getElementById('storePageRoot').innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <nav class="text-xs text-[#6F6A40] flex items-center gap-2">
        <a href="index.html" class="hover:text-[#3A391E]">Trang chủ</a>
        <span>/</span>
        <span class="text-[#3A391E]">${shop.name}</span>
      </nav>
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">${switcher}</div>
    </div>

    <section class="border border-[#E9E1D2] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white">
      <div class="flex flex-col sm:flex-row items-start gap-5">
        <img src="${shop.avatar}" alt="${escapeHtml(shop.name)}" onerror="fallbackImg(this, 'Shop')" class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-[#E9E1D2] shrink-0" />
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-2xl sm:text-3xl font-serif text-[#3A391E]">${shop.name}</h1>
            <span class="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#EBEBBF] text-[#3A391E] rounded-full">Đối tác xác thực</span>
          </div>
          <p class="text-xs sm:text-sm text-[#595634] max-w-xl leading-relaxed">${shop.desc}</p>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#3A391E] tabular-nums pt-0.5">
            <span><strong>${avgRating} ★</strong> <span class="text-[#6F6A40]">(${shop.reviews.length} đánh giá)</span></span>
            <span class="text-[#DFD5C3]">•</span>
            <span>Giờ mở cửa: <strong>${shop.hours}</strong></span>
            <span class="text-[#DFD5C3]">•</span>
            <span><strong>${km} km</strong> • ETA ${eta}</span>
          </div>
          <div class="text-xs text-[#6F6A40]">Địa chỉ: ${shop.address}</div>
        </div>
      </div>
      <div class="flex flex-wrap gap-2 shrink-0">
        <button type="button" onclick="openChatModal('${shop.id}')" class="px-5 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">
          Chat với tiệm
        </button>
      </div>
    </section>

    <div class="flex gap-4 mt-8 border-b border-[#E9E1D2]">
      <button type="button" onclick="switchStoreTab('items')" class="px-2 pb-3 text-xs font-semibold border-b-2 transition-colors ${currentStoreTab === 'items' ? 'border-[#B7B15A] text-[#3A391E]' : 'border-transparent text-[#6F6A40] hover:text-[#3A391E]'}">
        Mẻ hàng đang mở bán (${shopItems.length})
      </button>
      <button type="button" onclick="switchStoreTab('reviews')" class="px-2 pb-3 text-xs font-semibold border-b-2 transition-colors ${currentStoreTab === 'reviews' ? 'border-[#B7B15A] text-[#3A391E]' : 'border-transparent text-[#6F6A40] hover:text-[#3A391E]'}">
        Đánh giá khách hàng (${shop.reviews.length})
      </button>
    </div>

    ${currentStoreTab === 'items' ? `
      <div class="pt-6 bn-grid-4">
        ${shopItems.length
          ? shopItems.map(renderProductCardHtml).join('')
          : `<div class="col-span-full border border-[#E9E1D2] rounded-2xl p-10 text-center text-xs text-[#6F6A40]">Tiệm hiện đã bán hết các mẻ trong khung giờ này.</div>`}
      </div>
    ` : `
      <div class="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div class="lg:col-span-7 space-y-4">
          <div class="border border-[#E9E1D2] rounded-2xl p-5 flex items-center gap-6 bg-white">
            <div class="text-center shrink-0 px-2">
              <div class="text-4xl font-serif text-[#3A391E]">${avgRating}</div>
              <div class="text-xs text-[#595634] mt-1">★★★★★</div>
              <div class="text-[11px] text-[#6F6A40] mt-0.5">${shop.reviews.length} đánh giá</div>
            </div>
            <div class="flex-1 space-y-1.5 text-[11px]">
              ${breakdown.map(b => `
                <div class="flex items-center gap-2">
                  <span class="w-7 text-[#6F6A40]">${b.star} ★</span>
                  <div class="flex-1 h-2 bg-[#FFE8E7] rounded-full overflow-hidden">
                    <div class="h-full bg-[#B7B15A] rounded-full" style="width:${b.pct}%"></div>
                  </div>
                  <span class="w-6 text-right text-[#6F6A40] tabular-nums">${b.cnt}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="space-y-3">${renderReviewCardsHtml(shop.reviews)}</div>
        </div>

        <div class="lg:col-span-5">
          ${curUser && curUser.role === 'buyer' ? `
            <form onsubmit="submitStoreReview(event)" class="border border-[#E9E1D2] rounded-2xl p-5 space-y-3.5 text-xs bg-white sticky top-24">
              <h3 class="text-lg font-serif text-[#3A391E]">Đánh giá ${escapeHtml(shop.name)}</h3>
              <p class="text-[11px] text-[#6F6A40]">Đang gửi dưới tên <strong class="text-[#3A391E]">${escapeHtml(curUser.name)}</strong></p>
              <select id="stRevStar" class="bn-input text-xs font-medium">
                <option value="5">★★★★★ (5 sao)</option>
                <option value="4">★★★★☆ (4 sao)</option>
                <option value="3">★★★☆☆ (3 sao)</option>
                <option value="2">★★☆☆☆ (2 sao)</option>
                <option value="1">★☆☆☆☆ (1 sao)</option>
              </select>
              <input id="stRevName" type="hidden" value="${escapeHtml(curUser.name)}" />
              <textarea id="stRevText" required rows="3" placeholder="Nhận xét về thái độ tiệm, chất lượng hoa/bánh..." class="bn-input text-xs"></textarea>
              <input id="stRevPhoto" type="file" accept="image/*" class="w-full text-[11px] text-[#6F6A40]" />
              <button type="submit" class="w-full py-2.5 font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">Đăng đánh giá</button>
            </form>
          ` : `
            <div class="border border-[#E9E1D2] rounded-2xl p-6 space-y-3 text-xs bg-[#FFF6F2] sticky top-24">
              <h3 class="text-lg font-serif text-[#3A391E]">Đánh giá cửa hàng</h3>
              <p class="text-[#6F6A40] leading-relaxed">${curUser ? 'Chỉ tài khoản Người mua mới có thể gửi đánh giá cửa hàng.' : 'Đăng nhập tài khoản Người mua để viết nhận xét về tiệm.'}</p>
              ${curUser ? '' : `<a href="login.html?next=${encodeURIComponent('store.html?id=' + shop.id + '&tab=reviews')}" class="inline-block px-5 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Đăng nhập</a>`}
            </div>
          `}
        </div>
      </div>
    `}
  `;
}

function submitStoreReview(e) {
  e.preventDefault();
  const shop = getShop(currentShopId);
  const rating = Number(document.getElementById('stRevStar').value);
  const user = document.getElementById('stRevName').value.trim();
  const text = document.getElementById('stRevText').value.trim();
  const fileInput = document.getElementById('stRevPhoto');

  const finish = (photoUrl) => {
    shop.reviews.unshift({ user, rating, date: `Hôm nay, ${getNowTimeStr()}`, text, photo: photoUrl || '' });
    saveStore();
    showToast('Cảm ơn bạn đã gửi đánh giá cho tiệm.');
    currentStoreTab = 'reviews';
    renderStorePage();
  };

  if (fileInput?.files?.[0]) {
    const reader = new FileReader();
    reader.onload = ev => finish(ev.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finish('');
  }
}

window.onBloomLocationChange = renderStorePage;
window.onBloomTickerUpdate = renderStorePage;

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('explore');
  currentShopId = getQueryParam('id') || 'bo-lat';
  if (getQueryParam('tab') === 'reviews') currentStoreTab = 'reviews';
  renderStorePage();
});
