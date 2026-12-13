let currentProductId = null;
let mediaState = {
  tab: 'photo',
  imgIdx: 0,
  zoom: 1,
  panX: 0,
  panY: 0,
  dragging: false,
  startX: 0,
  startY: 0,
  videoPlaying: false,
  videoSec: 0,
  videoInterval: null,
  muted: true
};

let globalDragBound = false;

function renderProductBreakdownHtml(p) {
  if (!p.breakdown || !p.breakdown.length) return '';
  const totalParts = p.breakdown.reduce((s, b) => s + b.qty * b.unitPrice, 0);
  return `
    <div class="bg-white border border-[#E9E1D2] rounded-2xl p-4 space-y-2.5 text-xs">
      <div class="flex items-center justify-between gap-2">
        <span class="font-semibold text-[#3A391E]">Công khai giá từng chi tiết</span>
        <span class="text-[10px] font-semibold text-[#3A391E] bg-[#EBEBBF] px-2.5 py-0.5 rounded-full">Minh bạch 100%</span>
      </div>
      <div class="divide-y divide-[#F3ECE0]">
        ${p.breakdown.map(b => `
          <div class="py-1.5 flex items-center justify-between gap-2 text-[11.5px]">
            <span class="text-[#3A391E]">${b.name} <span class="text-[#6F6A40]">(${b.qty} ${b.unit} × ${formatVND(b.unitPrice)})</span></span>
            <span class="font-semibold text-[#3A391E] tabular-nums shrink-0">${formatVND(b.qty * b.unitPrice)}</span>
          </div>
        `).join('')}
      </div>
      <div class="pt-2 border-t border-[#E9E1D2] flex items-center justify-between text-[11.5px] font-bold">
        <span class="text-[#6F6A40]">Tổng giá trị cấu thành gốc</span>
        <span class="text-[#3A391E] tabular-nums">${formatVND(totalParts)}</span>
      </div>
    </div>
  `;
}

function renderDetailTickerBoxHtml(p) {
  if (!p.ticker || !p.ticker.enabled || p.stock <= 0) return '';
  const tk = p.ticker;
  return `
    <div class="bg-[#C8DBE4]/45 border border-[#97B3C2] rounded-2xl p-4 text-xs space-y-1.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-semibold text-[#3A391E]">${tk.curveLabel} • ${tk.curveNote}</span>
        <span class="px-2.5 py-0.5 rounded-full bg-white border border-[#E3D8C6] text-[10px] font-semibold text-[#3A391E] tabular-nums">
          ${tk.reboundFreezeSec > 0
            ? `Đóng băng <span data-ticker-id="${p.id}">${formatCountdownMMSS(tk.reboundFreezeSec)}</span>`
            : (tk.atFloor
              ? 'Đã chạm mức bảo toàn'
              : `Giảm ${formatVND(tk.stepAmount)} sau <span data-ticker-id="${p.id}">${formatCountdownMMSS(tk.remainingSec)}</span>`)}
        </span>
      </div>
      <div class="text-[11px] text-[#595634] flex flex-wrap items-center justify-between gap-2">
        <span>Hiện có <strong class="text-[#3A391E]">${tk.competingBids} người quanh bạn</strong> đang theo dõi / đặt lệnh chờ.</span>
        <span class="text-[10px]">Tiệm có Giá Sàn Mù bảo vệ độ tươi</span>
      </div>
    </div>
  `;
}

function renderProductPage() {
  stopDetailVideo();
  const p = PRODUCTS.find(x => x.id === currentProductId);
  const root = document.getElementById('productPageRoot');

  const curUser = getCurrentUser();
  const canPreview = p && (isProductPublic(p) || (curUser && (curUser.role === 'admin' || (curUser.role === 'seller' && curUser.shopId === p.shopId))));
  if (!canPreview) {
    root.innerHTML = `
      <div class="border border-[#E9E1D2] rounded-2xl p-12 text-center space-y-3">
        <h1 class="text-2xl font-serif">Sản phẩm chưa công khai hoặc không tồn tại</h1>
        <p class="text-xs text-[#6F6A40]">Mẫu này có thể đang chờ quản trị viên duyệt, tạm ẩn hoặc đường dẫn không hợp lệ.</p>
        <a href="explore.html" class="inline-block px-5 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Quay lại thực đơn</a>
      </div>
    `;
    return;
  }
  const isPreviewOnly = !isProductPublic(p);

  document.title = `${p.name} | BloomNow`;
  const shop = getShop(p.shopId);
  const km = getShopKm(p.shopId);
  const eta = getEtaRange(km);
  const soldOut = p.stock <= 0 || isPreviewOnly;
  const allReviews = [...(p.reviews || []), ...(shop.reviews || []).slice(0, 1)];
  const avgStar = allReviews.length
    ? (allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length).toFixed(1)
    : '5.0';
  const studioMode = (p.category === 'banh-kem' || p.category === 'banh-me') ? 'cake' : 'flower';
  const safePrefill = `Mình muốn đặt thiết kế riêng dựa trên mẫu ${p.name} (${p.sku}), tiệm tư vấn giúp mình nhé!`.replace(/'/g, "\\'");

  mediaState.imgIdx = 0;
  mediaState.zoom = 1;
  mediaState.panX = 0;
  mediaState.panY = 0;
  mediaState.tab = 'photo';

  root.innerHTML = `
    ${isPreviewOnly ? `
      <div class="mb-5 px-4 py-3 rounded-2xl bg-[#EBEBBF] border border-[#B7B15A] text-[#444116] text-xs flex flex-wrap items-center justify-between gap-2">
        <span>Chế độ xem trước nội bộ. Trạng thái hiện tại: <strong>${p.approvalStatus === 'pending' ? 'Chờ Admin duyệt' : (p.approvalStatus === 'rejected' ? 'Bị từ chối' : 'Đang tạm ẩn')}</strong>. Khách vãng lai chưa thấy sản phẩm này.</span>
        <a href="${curUser.role === 'admin' ? 'admin.html?tab=products' : 'seller.html?tab=products'}" class="font-semibold underline underline-offset-4">Về trang quản lý →</a>
      </div>
    ` : ''}
    <nav class="text-xs text-[#6F6A40] flex flex-wrap items-center gap-2 mb-6">
      <a href="index.html" class="hover:text-[#3A391E]">Trang chủ</a>
      <span>/</span>
      <a href="explore.html" class="hover:text-[#3A391E]">Thực đơn</a>
      <span>/</span>
      <a href="explore.html?cat=${encodeURIComponent(p.category)}" class="hover:text-[#3A391E]">${p.catLabel}</a>
      <span>/</span>
      <span class="text-[#3A391E] truncate max-w-xs">${p.sku}</span>
    </nav>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
      <!-- Left: Media Viewer -->
      <div class="lg:col-span-6 space-y-3">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="inline-flex p-1 bg-white border border-[#E9E1D2] rounded-full text-xs">
            <button id="mediaTabPhoto" type="button" onclick="switchMediaTab('photo')" class="no-upper px-3.5 py-1.5 rounded-full font-semibold bg-[#B7B15A] text-[#2F2E14]">Ảnh thực tế</button>
            <button id="mediaTabVideo" type="button" onclick="switchMediaTab('video')" class="no-upper px-3.5 py-1.5 rounded-full font-medium text-[#6F6A40] hover:text-[#3A391E]">Video cận cảnh (12s)</button>
          </div>
          <div id="zoomControls" class="flex items-center gap-1 bg-white border border-[#E9E1D2] rounded-full px-2 py-1">
            <button type="button" onclick="adjustZoom(-0.35)" class="w-6 h-6 rounded-full hover:bg-[#FFE8E7] text-xs font-bold">-</button>
            <span id="zoomLabel" class="text-[11px] font-mono font-semibold min-w-[40px] text-center tabular-nums">100%</span>
            <button type="button" onclick="adjustZoom(0.35)" class="w-6 h-6 rounded-full hover:bg-[#FFE8E7] text-xs font-bold">+</button>
            <button type="button" onclick="resetZoom()" class="px-2 h-6 rounded-full hover:bg-[#FFE8E7] text-[10px] font-medium">Reset</button>
          </div>
        </div>

        <div id="photoViewerPanel" class="space-y-3">
          <div id="zoomStage" class="relative aspect-[4/3] bg-[#FFE8E7] rounded-2xl overflow-hidden border border-[#E9E1D2] select-none cursor-grab">
            <img id="zoomImg" src="${p.images[0]}" alt="${escapeHtml(p.name)}" draggable="false" onerror="fallbackImg(this, '${p.sku}')" class="w-full h-full object-cover transition-transform duration-150 origin-center" />
            <span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#3A391E]/75 text-[#FFFAF4] text-[10px] pointer-events-none">
              Bấm + / - để phóng to và kéo xem cận cảnh
            </span>
          </div>
          <div class="flex items-center gap-2.5">
            ${p.images.map((src, i) => `
              <button type="button" onclick="selectDetailThumb(${i})" class="detail-thumb w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${i === 0 ? 'border-[#B7B15A]' : 'border-[#E9E1D2] opacity-70 hover:opacity-100'}">
                <img src="${src}" alt="Ảnh ${i + 1}" onerror="fallbackImg(this, '${i + 1}')" class="w-full h-full object-cover" />
              </button>
            `).join('')}
          </div>
        </div>

        <div id="videoViewerPanel" class="hidden">
          <div class="relative aspect-[4/3] bg-[#3A3424] rounded-2xl overflow-hidden border border-[#E9E1D2]">
            <img id="videoMotionImg" src="${p.images[0]}" alt="Video cận cảnh" onerror="fallbackImg(this, 'Video')" class="w-full h-full object-cover video-paused" />
            <div class="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#3A391E]/75 text-[#FFFAF4] text-[11px] flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-white live-dot"></span>
              <span>Quay trực tiếp tại quầy • ${p.timestamp}</span>
            </div>
            <button id="videoCenterPlayBtn" type="button" onclick="toggleDetailVideo()" class="no-upper absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#FFFAF4]/92 hover:bg-white text-[#3A391E] flex items-center justify-center">
              <svg class="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#3A391E]/85 to-transparent px-3.5 py-3 flex items-center gap-2.5 text-[#FFFAF4] text-[11px]">
              <button type="button" onclick="toggleDetailVideo()" id="videoMiniPlayBtn" class="font-semibold px-1.5">Phát</button>
              <input id="videoScrubber" type="range" min="0" max="12" step="0.2" value="0" oninput="scrubDetailVideo(this.value)" class="flex-1 accent-[#EBEBBF] h-1" />
              <span id="videoTimeLabel" class="font-mono tabular-nums">0:00 / 0:12</span>
              <button type="button" onclick="toggleVideoMute()" id="videoMuteBtn" class="px-2 py-0.5 rounded bg-white/15">Tắt tiếng</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Transparent Product Info -->
      <div class="lg:col-span-6 space-y-5">
        <div class="space-y-2.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-[#EBEBBF] text-[#3A391E]">${p.timestamp}</span>
            <span class="px-2.5 py-1 text-[11px] font-mono rounded-full border border-[#E9E1D2] text-[#3A391E]">${p.sku}</span>
            ${p.isEod ? `<span class="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-[#FFE8E7] text-[#595634] border border-[#E3D8C6]">${p.eodDiscountLabel}</span>` : ''}
            <span class="px-2.5 py-1 text-[11px] font-semibold rounded-full ${soldOut ? 'bg-[#EAE2D3] text-[#6F6A40]' : 'bg-[#EFA0A3] text-[#3B2022]'}">
              ${soldOut ? 'Hết hàng mẻ này' : `Còn ${p.stock} ${p.unit}`}
            </span>
          </div>

          <h1 class="text-3xl sm:text-4xl font-serif text-[#3A391E] leading-tight">${p.name}</h1>

          <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6F6A40] tabular-nums">
            <a href="store.html?id=${encodeURIComponent(shop.id)}" class="font-semibold text-[#3A391E] hover:underline">${shop.name}</a>
            <span>•</span>
            <span>${km} km (ETA ${eta})</span>
            <span>•</span>
            <span><strong class="text-[#3A391E]">${avgStar} ★</strong> (${allReviews.length} đánh giá)</span>
            <span>•</span>
            <span>Đã bán <strong class="text-[#3A391E]">${p.soldTotal}</strong></span>
          </div>
        </div>

        <div class="border-y border-[#E9E1D2] py-4 flex items-baseline justify-between">
          <div class="flex items-baseline gap-3">
            <span class="text-3xl font-serif text-[#3A391E] tabular-nums">${formatVND(p.price)}</span>
            ${(p.originalPrice && p.originalPrice > p.price) ? `<span class="text-sm text-[#9E9973] line-through tabular-nums">${formatVND(p.originalPrice)}</span>` : ''}
          </div>
          <span class="text-[11px] text-[#6F6A40]">${p.lastEditedByAdminAt ? `Admin đã cập nhật lúc ${p.lastEditedByAdminAt}` : 'Giá niêm yết công khai'}</span>
        </div>

        <!-- Specs Table -->
        <div class="border border-[#E9E1D2] rounded-2xl overflow-hidden text-xs">
          <div class="grid grid-cols-12 px-4 py-2.5 bg-[#FFF6F2]">
            <div class="col-span-4 font-medium text-[#6F6A40]">Quy cách</div>
            <div class="col-span-8 text-[#3A391E]">${p.specs.size}</div>
          </div>
          <div class="grid grid-cols-12 px-4 py-2.5 bg-white border-t border-[#F3ECE0]">
            <div class="col-span-4 font-medium text-[#6F6A40]">Hương vị / Tông màu</div>
            <div class="col-span-8 text-[#3A391E]">${p.specs.flavor}</div>
          </div>
          <div class="grid grid-cols-12 px-4 py-2.5 bg-[#FFF6F2] border-t border-[#F3ECE0]">
            <div class="col-span-4 font-medium text-[#6F6A40]">Hoàn thiện</div>
            <div class="col-span-8 text-[#3A391E]">${p.specs.completedAt}</div>
          </div>
          <div class="grid grid-cols-12 px-4 py-2.5 bg-white border-t border-[#F3ECE0]">
            <div class="col-span-4 font-medium text-[#6F6A40]">Bảo quản</div>
            <div class="col-span-8 text-[#3A391E]">${p.specs.storage}</div>
          </div>
        </div>

        ${renderDetailTickerBoxHtml(p)}

        <!-- Actions -->
        <div class="space-y-2.5">
          <div class="grid grid-cols-2 gap-3">
            <button type="button" ${soldOut ? 'disabled' : ''} onclick="addProductToCart('${p.id}')" class="py-3 px-4 text-xs uppercase tracking-wider font-medium rounded-full border transition-colors ${soldOut ? 'bg-[#EAE2D3] text-[#9E9973] border-[#E9E1D2] cursor-not-allowed' : 'text-[#3A391E] bg-white hover:bg-[#FFE8E7] border-[#B7B15A]'}">
              + Thêm vào giỏ
            </button>
            <button type="button" ${soldOut ? 'disabled' : ''} onclick="addProductToCart('${p.id}', true)" class="py-3 px-4 text-xs uppercase tracking-wider font-semibold rounded-full transition-colors ${soldOut ? 'bg-[#EAE2D3] text-[#6F6A40] cursor-not-allowed' : 'text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F]'}">
              Mua ngay
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a href="studio.html?mode=${studioMode}" class="block text-center py-2.5 px-4 text-xs font-medium text-[#3A391E] bg-[#FFE8E7] hover:bg-[#FFCDCC] border border-[#E9E1D2] rounded-full transition-colors">
              Tùy chỉnh từng chi tiết tại Xưởng
            </a>
            ${(!soldOut && p.ticker && p.ticker.enabled && !p.ticker.atFloor) ? `
              <button type="button" onclick="openLimitOrderModal('${p.id}')" class="no-upper py-2.5 px-4 text-xs font-medium text-[#3A391E] bg-white hover:bg-[#FFE8E7] border border-[#E9E1D2] rounded-full transition-colors">
                Đặt lệnh chờ tự khớp
              </button>
            ` : `
              <button type="button" onclick="openChatModal('${shop.id}', '${safePrefill}')" class="no-upper py-2.5 px-4 text-xs font-medium text-[#3A391E] bg-white hover:bg-[#FFE8E7] border border-[#E9E1D2] rounded-full transition-colors">
                Chat trực tiếp với tiệm
              </button>
            `}
          </div>

          <button type="button" onclick="openChatModal('${shop.id}', '${safePrefill}')" class="w-full py-2 text-xs text-[#6F6A40] hover:text-[#3A391E] underline underline-offset-4">
            Nhắn trực tiếp ${shop.name} để hỏi thêm hoặc đặt mẫu riêng
          </button>
        </div>

        ${renderProductBreakdownHtml(p)}
      </div>
    </div>

    <!-- Reviews Section -->
    <section class="mt-14 pt-10 border-t border-[#E9E1D2] grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div class="lg:col-span-7 space-y-4">
        <h2 class="text-2xl font-serif text-[#3A391E]">Đánh giá &amp; ảnh thật (${allReviews.length})</h2>
        <div class="space-y-3">${renderReviewCardsHtml(allReviews)}</div>
      </div>
      <div class="lg:col-span-5">
        ${curUser && curUser.role === 'buyer' ? `
          <form onsubmit="submitProductReview(event)" class="border border-[#E9E1D2] rounded-2xl p-5 space-y-3.5 text-xs bg-white sticky top-24">
            <h3 class="text-lg font-serif text-[#3A391E]">Viết đánh giá sản phẩm</h3>
            <p class="text-[11px] text-[#6F6A40]">Đang gửi dưới tên <strong class="text-[#3A391E]">${escapeHtml(curUser.name)}</strong></p>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Mức độ hài lòng</label>
              <select id="pmRevStar" class="bn-input text-xs font-medium">
                <option value="5">★★★★★ (5 sao - Rất hài lòng)</option>
                <option value="4">★★★★☆ (4 sao - Hài lòng)</option>
                <option value="3">★★★☆☆ (3 sao - Bình thường)</option>
                <option value="2">★★☆☆☆ (2 sao - Chưa tốt)</option>
                <option value="1">★☆☆☆☆ (1 sao - Kém)</option>
              </select>
            </div>
            <input id="pmRevName" type="hidden" value="${escapeHtml(curUser.name)}" />
            <textarea id="pmRevText" required rows="3" placeholder="Chia sẻ cảm nhận về độ tươi, hương vị, giao hàng..." class="bn-input text-xs"></textarea>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Ảnh chụp thực tế (tùy chọn)</label>
              <input id="pmRevPhoto" type="file" accept="image/*" class="w-full text-[11px] text-[#6F6A40]" />
            </div>
            <button type="submit" class="w-full py-2.5 font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">Gửi đánh giá</button>
          </form>
        ` : `
          <div class="border border-[#E9E1D2] rounded-2xl p-6 space-y-3 text-xs bg-[#FFF6F2] sticky top-24">
            <h3 class="text-lg font-serif text-[#3A391E]">Viết đánh giá sản phẩm</h3>
            <p class="text-[#6F6A40] leading-relaxed">${curUser ? 'Chỉ tài khoản Người mua mới có thể gửi đánh giá sản phẩm.' : 'Vui lòng đăng nhập tài khoản Người mua để chia sẻ đánh giá và ảnh thực tế.'}</p>
            ${curUser ? '' : `<a href="login.html?next=${encodeURIComponent('product.html?id=' + p.id)}" class="inline-block px-5 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Đăng nhập</a>`}
          </div>
        `}
      </div>
    </section>

    <!-- Related Products -->
    <section class="mt-14 pt-10 border-t border-[#E9E1D2] space-y-5">
      <div class="flex items-end justify-between">
        <h2 class="text-2xl font-serif text-[#3A391E]">Có thể bạn cũng thích</h2>
        <a href="explore.html?cat=${encodeURIComponent(p.category)}" class="text-xs font-medium text-[#3A391E] hover:underline underline-offset-4">Xem thêm →</a>
      </div>
      <div id="relatedProductsGrid" class="bn-grid-4"></div>
    </section>
  `;

  const related = PRODUCTS
    .filter(x => x.id !== p.id && isProductPublic(x) && x.stock > 0)
    .sort((a, b) => (a.category === p.category ? -1 : 1) - (b.category === p.category ? -1 : 1))
    .slice(0, 4);
  document.getElementById('relatedProductsGrid').innerHTML = related.map(renderProductCardHtml).join('');

  bindZoomStageEvents();
}

function submitProductReview(e) {
  e.preventDefault();
  const p = PRODUCTS.find(x => x.id === currentProductId);
  if (!p) return;
  const shop = getShop(p.shopId);
  const rating = Number(document.getElementById('pmRevStar').value);
  const user = document.getElementById('pmRevName').value.trim();
  const text = document.getElementById('pmRevText').value.trim();
  const fileInput = document.getElementById('pmRevPhoto');

  const finish = (photoUrl) => {
    const rev = { user, rating, date: `Hôm nay, ${getNowTimeStr()}`, text, photo: photoUrl || '' };
    p.reviews.unshift(rev);
    shop.reviews.unshift(rev);
    saveStore();
    showToast('Cảm ơn bạn đã gửi đánh giá thực tế.');
    renderProductPage();
  };

  if (fileInput?.files?.[0]) {
    const reader = new FileReader();
    reader.onload = ev => finish(ev.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finish('');
  }
}

function switchMediaTab(tab) {
  mediaState.tab = tab;
  const isPhoto = tab === 'photo';
  document.getElementById('photoViewerPanel').classList.toggle('hidden', !isPhoto);
  document.getElementById('zoomControls').classList.toggle('hidden', !isPhoto);
  document.getElementById('videoViewerPanel').classList.toggle('hidden', isPhoto);
  document.getElementById('mediaTabPhoto').className = isPhoto
    ? 'no-upper px-3.5 py-1.5 rounded-full font-semibold bg-[#B7B15A] text-[#2F2E14]'
    : 'no-upper px-3.5 py-1.5 rounded-full font-medium text-[#6F6A40] hover:text-[#3A391E]';
  document.getElementById('mediaTabVideo').className = !isPhoto
    ? 'no-upper px-3.5 py-1.5 rounded-full font-semibold bg-[#B7B15A] text-[#2F2E14]'
    : 'no-upper px-3.5 py-1.5 rounded-full font-medium text-[#6F6A40] hover:text-[#3A391E]';
  if (isPhoto) stopDetailVideo();
}

function selectDetailThumb(idx) {
  const p = PRODUCTS.find(x => x.id === currentProductId);
  if (!p) return;
  mediaState.imgIdx = idx;
  document.getElementById('zoomImg').src = p.images[idx];
  document.getElementById('videoMotionImg').src = p.images[idx];
  resetZoom();
  document.querySelectorAll('.detail-thumb').forEach((el, i) => {
    el.className = `detail-thumb w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${i === idx ? 'border-[#B7B15A]' : 'border-[#E9E1D2] opacity-70 hover:opacity-100'}`;
  });
}

function adjustZoom(delta) {
  mediaState.zoom = Math.min(2.75, Math.max(1, Number((mediaState.zoom + delta).toFixed(2))));
  if (mediaState.zoom === 1) { mediaState.panX = 0; mediaState.panY = 0; }
  applyZoomTransform();
}

function resetZoom() {
  mediaState.zoom = 1;
  mediaState.panX = 0;
  mediaState.panY = 0;
  applyZoomTransform();
}

function applyZoomTransform() {
  const img = document.getElementById('zoomImg');
  if (!img) return;
  img.style.transform = `translate(${mediaState.panX}px, ${mediaState.panY}px) scale(${mediaState.zoom})`;
  const lbl = document.getElementById('zoomLabel');
  if (lbl) lbl.textContent = `${Math.round(mediaState.zoom * 100)}%`;
}

function bindZoomStageEvents() {
  const stage = document.getElementById('zoomStage');
  if (!stage) return;
  const startDrag = (x, y) => {
    if (mediaState.zoom <= 1) return;
    mediaState.dragging = true;
    mediaState.startX = x - mediaState.panX;
    mediaState.startY = y - mediaState.panY;
    stage.style.cursor = 'grabbing';
  };
  stage.addEventListener('mousedown', e => startDrag(e.clientX, e.clientY));
  stage.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

  if (!globalDragBound) {
    globalDragBound = true;
    const moveDrag = (x, y) => {
      if (!mediaState.dragging) return;
      const limit = (mediaState.zoom - 1) * 140;
      mediaState.panX = Math.max(-limit, Math.min(limit, x - mediaState.startX));
      mediaState.panY = Math.max(-limit, Math.min(limit, y - mediaState.startY));
      applyZoomTransform();
    };
    const endDrag = () => {
      mediaState.dragging = false;
      const st = document.getElementById('zoomStage');
      if (st) st.style.cursor = 'grab';
    };
    window.addEventListener('mousemove', e => moveDrag(e.clientX, e.clientY));
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchmove', e => moveDrag(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    window.addEventListener('touchend', endDrag);
  }
}

function toggleDetailVideo() {
  if (mediaState.videoPlaying) stopDetailVideo();
  else startDetailVideo();
}

function startDetailVideo() {
  mediaState.videoPlaying = true;
  const img = document.getElementById('videoMotionImg');
  if (img) { img.classList.remove('video-paused'); img.classList.add('video-playing'); }
  document.getElementById('videoCenterPlayBtn')?.classList.add('hidden');
  const mini = document.getElementById('videoMiniPlayBtn');
  if (mini) mini.textContent = 'Tạm dừng';

  clearInterval(mediaState.videoInterval);
  mediaState.videoInterval = setInterval(() => {
    mediaState.videoSec = Number(((mediaState.videoSec + 0.2) % 12.2).toFixed(1));
    if (mediaState.videoSec >= 12) mediaState.videoSec = 0;
    updateVideoProgressUI();
  }, 200);
}

function stopDetailVideo() {
  mediaState.videoPlaying = false;
  clearInterval(mediaState.videoInterval);
  const img = document.getElementById('videoMotionImg');
  if (img) { img.classList.remove('video-playing'); img.classList.add('video-paused'); }
  document.getElementById('videoCenterPlayBtn')?.classList.remove('hidden');
  const mini = document.getElementById('videoMiniPlayBtn');
  if (mini) mini.textContent = 'Phát';
}

function scrubDetailVideo(val) {
  mediaState.videoSec = Number(val);
  updateVideoProgressUI();
}

function updateVideoProgressUI() {
  const scrub = document.getElementById('videoScrubber');
  const lbl = document.getElementById('videoTimeLabel');
  if (scrub) scrub.value = mediaState.videoSec;
  const s = Math.floor(mediaState.videoSec);
  if (lbl) lbl.textContent = `0:${s < 10 ? '0' + s : s} / 0:12`;
}

function toggleVideoMute() {
  mediaState.muted = !mediaState.muted;
  const btn = document.getElementById('videoMuteBtn');
  if (btn) btn.textContent = mediaState.muted ? 'Tắt tiếng' : 'Bật tiếng';
}

window.onBloomLocationChange = renderProductPage;
window.onBloomTickerUpdate = renderProductPage;

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('explore');
  const id = getQueryParam('id');
  const firstPub = PRODUCTS.find(isProductPublic) || PRODUCTS[0];
  currentProductId = id || (firstPub ? firstPub.id : null);
  renderProductPage();
});
