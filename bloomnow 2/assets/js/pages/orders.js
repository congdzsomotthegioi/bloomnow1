let activeTrackOrderId = null;

function selectOrder(orderId) {
  activeTrackOrderId = orderId;
  window.history.replaceState(null, '', `orders.html?id=${encodeURIComponent(orderId)}`);
  renderOrdersPage();
}

function advanceOrderStep(orderId) {
  const ord = state.orders.find(o => o.id === orderId);
  if (!ord || ord.step >= 4) return;
  ord.step++;
  saveStore();
  renderOrdersPage();
  showToast(`Đơn #${ord.id} chuyển sang trạng thái: ${getOrderStepLabel(ord.step)}`);
}

function submitOrderReview(e, orderId) {
  e.preventDefault();
  const user = getCurrentUser();
  const ord = state.orders.find(o => o.id === orderId);
  if (!ord || !user || ord.buyerId !== user.id) return;
  const rating = Number(document.getElementById('ordRevStar').value);
  const text = document.getElementById('ordRevText').value.trim();
  const fileInput = document.getElementById('ordRevPhoto');

  const finish = (photoUrl) => {
    const revObj = {
      user: user.name || ord.recipient.split('(')[0].trim(),
      rating,
      date: `Hôm nay, ${getNowTimeStr()}`,
      text,
      photo: photoUrl || ''
    };
    const shop = getShop(ord.primaryShopId);
    shop.reviews.unshift(revObj);
    ord.items.forEach(item => {
      const p = PRODUCTS.find(x => x.id === item.id);
      if (p) p.reviews.unshift(revObj);
    });
    ord.reviewed = true;
    saveStore();
    renderOrdersPage();
    showToast('Đã đăng đánh giá lên hồ sơ cửa hàng và trang sản phẩm.');
  };

  if (fileInput?.files?.[0]) {
    const reader = new FileReader();
    reader.onload = ev => finish(ev.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finish('');
  }
}

function renderOrdersPage() {
  const body = document.getElementById('ordersPageRoot');
  const user = getCurrentUser();

  if (!user) {
    body.innerHTML = `
      <div class="py-16 text-center space-y-4 border border-[#E4E4E4] rounded-2xl p-6 bg-white">
        <p class="text-[11px] uppercase tracking-[0.14em] text-[#6B6B6B]">Bảo mật thông tin đơn hàng</p>
        <h2 class="text-2xl font-serif text-[#000000]">Đăng nhập để theo dõi đơn hàng của bạn</h2>
        <p class="text-xs text-[#6B6B6B] max-w-sm mx-auto leading-relaxed">Lịch sử mua hàng, tiến trình giao hỏa tốc 4 bước và đánh giá sau khi nhận được quản lý riêng theo từng tài khoản.</p>
        <div class="flex flex-wrap justify-center gap-3 pt-1">
          <a href="login.html?next=orders.html" class="px-6 py-2.5 text-xs uppercase tracking-wider bg-[#000000] text-white rounded-full">Đăng nhập</a>
          <a href="login.html?tab=register&next=orders.html" class="px-6 py-2.5 text-xs uppercase tracking-wider border border-[#E4E4E4] rounded-full">Đăng ký</a>
        </div>
      </div>
    `;
    return;
  }

  const visibleOrders = getVisibleOrdersForCurrentUser();
  if (visibleOrders.length === 0) {
    body.innerHTML = `
      <div class="py-16 text-center space-y-4 border border-[#E4E4E4] rounded-2xl p-6 bg-white">
        <h2 class="text-2xl font-serif text-[#000000]">Chưa có đơn hàng nào</h2>
        <p class="text-xs text-[#6B6B6B] max-w-sm mx-auto">Chọn một món bánh nóng hoặc bó hoa tươi và hoàn tất thanh toán để theo dõi hành trình 4 bước tại đây.</p>
        <a href="explore.html" class="inline-block px-6 py-2.5 text-xs uppercase tracking-wider bg-[#000000] text-white rounded-full">Khám phá thực đơn</a>
      </div>
    `;
    return;
  }

  const ord = visibleOrders.find(o => o.id === activeTrackOrderId) || visibleOrders[0];
  activeTrackOrderId = ord.id;

  const portalHint = user.role !== 'buyer'
    ? `<div class="bg-[#F5F5F5] border border-[#E4E4E4] rounded-2xl px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2">
        <span>Đang xem đơn hàng dưới quyền <strong>${escapeHtml(getRoleLabel(user))}</strong>.</span>
        <a href="${user.role === 'admin' ? 'admin.html?tab=orders' : 'seller.html?tab=orders'}" class="font-semibold underline underline-offset-4">Mở bảng quản trị đơn →</a>
      </div>`
    : '';

  const steps = [
    { num: 1, title: 'Đã xác nhận', sub: 'Đã khóa tồn kho và nhận thanh toán' },
    { num: 2, title: 'Đang chuẩn bị', sub: 'Tiệm đóng gói chống sốc và viết thiệp' },
    { num: 3, title: 'Đang giao', sub: `${ord.deliveryMethod} đang di chuyển` },
    { num: 4, title: 'Hoàn tất', sub: 'Giao thành công tới người nhận' }
  ];

  body.innerHTML = `
    <div class="space-y-6">
      ${portalHint}
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        ${visibleOrders.map(o => `
          <button type="button" onclick="selectOrder('${o.id}')" class="no-upper shrink-0 px-4 py-2 rounded-full text-xs font-mono font-semibold border transition-colors ${o.id === ord.id ? 'bg-[#000000] text-white border-[#000000]' : 'bg-white text-[#6B6B6B] border-[#E4E4E4] hover:border-[#000000]'}">
            #${o.id} • ${getOrderStepLabel(o.step)}
          </button>
        `).join('')}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-4 border border-[#E4E4E4] rounded-2xl p-5 sm:p-6 bg-white">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-2xl font-serif text-[#000000] tabular-nums">Đơn #${ord.id}</h2>
            <span class="bn-badge bn-badge-soft">${escapeHtml(ord.paymentStatus)}</span>
          </div>
          <div class="text-xs text-[#6B6B6B] mt-1">${ord.createdAt} • ${escapeHtml(ord.deliveryMethod)} • ${escapeHtml(ord.schedule)}</div>
          ${ord.companyName ? `<div class="text-[11px] text-[#000000] mt-1">Hóa đơn VAT: <strong>${escapeHtml(ord.companyName)}</strong> (MST: ${escapeHtml(ord.taxCode)})</div>` : ''}
        </div>
        <div class="text-left sm:text-right">
          <div class="text-[11px] text-[#6B6B6B]">Tổng giá trị đơn</div>
          <div class="text-2xl font-serif text-[#000000] tabular-nums">${formatVND(ord.grandTotal)}</div>
          <div class="text-[11px] text-[#6B6B6B] tabular-nums">Đã thanh toán: ${formatVND(ord.paidAmount)}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
        ${steps.map(st => {
          const done = ord.step > st.num;
          const current = ord.step === st.num;
          const style = done
            ? 'border-[#000000]/40 bg-[#EFEFEF]'
            : (current ? 'border-[#000000] bg-white ring-1 ring-[#000000]' : 'border-[#E4E4E4] bg-white opacity-60');
          return `
            <div class="p-4 rounded-2xl border ${style}">
              <div class="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#6B6B6B]">
                <span>Bước ${st.num} • ${done ? 'Xong' : (current ? 'Hiện tại' : 'Chờ')}</span>
                ${done ? '<span class="w-4 h-4 rounded-full bg-[#000000] text-white inline-flex items-center justify-center">✓</span>' : (current ? '<span class="w-2 h-2 rounded-full bg-[#000000] live-dot"></span>' : '')}
              </div>
              <div class="text-sm font-semibold text-[#000000] mt-2">${st.title}</div>
              <div class="text-xs text-[#6B6B6B] mt-1 leading-snug">${st.sub}</div>
            </div>
          `;
        }).join('')}
      </div>

      ${ord.step < 4 ? `
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6B6B]">
          <span>${user.role === 'buyer' ? 'Cửa hàng sẽ cập nhật trạng thái trong Seller Portal.' : 'Cập nhật tiến độ xử lý đơn này:'}</span>
          <button type="button" onclick="advanceOrderStep('${ord.id}')" class="px-5 py-2.5 text-xs font-medium text-white bg-[#000000] hover:bg-[#333333] rounded-full">
            ${user.role === 'buyer' ? 'Mô phỏng bước tiếp theo (Demo) →' : 'Chuyển sang bước tiếp theo →'}
          </button>
        </div>
      ` : ''}

      <div class="border border-[#E4E4E4] rounded-2xl p-5 sm:p-6 bg-white text-xs space-y-2.5">
        <div><strong class="text-[#000000]">Người nhận:</strong> <span class="text-[#555555]">${escapeHtml(ord.recipient)} | ${escapeHtml(ord.address)}</span></div>
        <div><strong class="text-[#000000]">Sản phẩm (SKU đã khóa):</strong></div>
        <ul class="space-y-1.5 pl-4 list-disc text-[#555555]">
          ${ord.items.map(i => `
            <li>
              <span class="text-[#000000] font-medium">${escapeHtml(i.name)}</span>
              <span class="font-mono text-[11px]">[${escapeHtml(i.sku)}]</span> • ${escapeHtml(getShop(i.shopId).name)} • ×${i.qty} (${formatVND(i.price * i.qty)})
              ${i.customSummary ? `<div class="text-[11px] text-[#6B6B6B]">${escapeHtml(i.customSummary)}</div>` : ''}
            </li>
          `).join('')}
        </ul>
        ${ord.voucherCode ? `<div><strong class="text-[#000000]">Mã giảm giá:</strong> <span class="font-mono">${escapeHtml(ord.voucherCode)}</span> (-${formatVND(ord.discount)})</div>` : ''}
        ${ord.cardNote ? `<div><strong class="text-[#000000]">Lời chúc thiệp:</strong> <span class="italic text-[#555555]">“${escapeHtml(ord.cardNote)}”</span></div>` : ''}
        ${ord.cakeNote ? `<div><strong class="text-[#000000]">Chữ viết trên bánh:</strong> <span class="italic text-[#555555]">“${escapeHtml(ord.cakeNote)}”</span></div>` : ''}
      </div>

      ${ord.step === 4 && user.role === 'buyer' && ord.buyerId === user.id ? (ord.reviewed ? `
        <div class="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 text-xs text-[#065F46] font-medium">
          Cảm ơn bạn đã đánh giá đơn hàng này. Nhận xét đã được cập nhật lên trang sản phẩm và hồ sơ tiệm.
        </div>
      ` : `
        <form onsubmit="submitOrderReview(event, '${ord.id}')" class="bg-[#FAFAFA] border border-[#E4E4E4] rounded-2xl p-5 sm:p-6 space-y-3.5 text-xs">
          <h3 class="font-serif text-xl text-[#000000]">Đơn đã hoàn tất. Đánh giá trải nghiệm của bạn</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select id="ordRevStar" class="bn-input text-xs font-medium">
              <option value="5">★★★★★ (5 sao - Tuyệt vời)</option>
              <option value="4">★★★★☆ (4 sao - Tốt)</option>
              <option value="3">★★★☆☆ (3 sao - Bình thường)</option>
              <option value="2">★★☆☆☆ (2 sao - Chưa hài lòng)</option>
              <option value="1">★☆☆☆☆ (1 sao - Kém)</option>
            </select>
            <input id="ordRevPhoto" type="file" accept="image/*" class="bg-white border border-[#E4E4E4] rounded-xl px-3 py-2 text-[11px]" />
          </div>
          <textarea id="ordRevText" required rows="3" placeholder="Nhập cảm nhận của bạn sau khi nhận hàng..." class="bn-input text-xs"></textarea>
          <button type="submit" class="px-5 py-2.5 font-medium text-white bg-[#000000] hover:bg-[#333333] rounded-full">Gửi đánh giá</button>
        </form>
      `) : ''}
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('orders');
  activeTrackOrderId = getQueryParam('id');
  if (getQueryParam('new') === '1' && activeTrackOrderId) {
    showToast(`Đơn #${activeTrackOrderId} đã xác nhận. Tồn kho đã được cập nhật.`);
  }
  renderOrdersPage();
});
