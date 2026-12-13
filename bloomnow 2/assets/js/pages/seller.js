let activeSellerTab = 'overview';
let sellerProdFilter = 'all';
let editingProductId = null;

function switchSellerTab(tab, skipUrl = false) {
  const valid = ['overview', 'products', 'orders', 'insights'].includes(tab) ? tab : 'overview';
  activeSellerTab = valid;
  if (!skipUrl) window.history.replaceState(null, '', `seller.html?tab=${valid}`);
  renderSellerPage();
}

function setSellerProdFilter(f) {
  sellerProdFilter = f;
  renderSellerPage();
}

function computeSellerFinancials(shopId) {
  const shop = getShop(shopId);
  const defaultRate = getShopCommissionRate(shopId);
  const rows = [];
  let grossRevenue = 0;
  let totalCommission = 0;
  let totalCogs = 0;
  let totalUnits = 0;

  state.orders.forEach(ord => {
    const shopItems = ord.items.filter(i => i.shopId === shopId);
    if (!shopItems.length) return;
    let sub = 0;
    let comm = 0;
    let cogs = 0;
    let qtySum = 0;
    shopItems.forEach(item => {
      const lineTotal = item.price * item.qty;
      const rate = typeof item.commissionRate === 'number' ? item.commissionRate : defaultRate;
      const unitCost = typeof item.costPrice === 'number' ? item.costPrice : Math.round(item.price * 0.54);
      sub += lineTotal;
      comm += Math.round(lineTotal * (rate / 100));
      cogs += unitCost * item.qty;
      qtySum += item.qty;
    });
    grossRevenue += sub;
    totalCommission += comm;
    totalCogs += cogs;
    totalUnits += qtySum;
    rows.push({
      order: ord,
      items: shopItems,
      qtySum,
      gross: sub,
      commission: comm,
      netPayout: sub - comm,
      cogs,
      estProfit: sub - comm - cogs
    });
  });

  return {
    shop,
    orderCount: rows.length,
    totalUnits,
    grossRevenue,
    totalCommission,
    netPayout: grossRevenue - totalCommission,
    totalCogs,
    estProfit: grossRevenue - totalCommission - totalCogs,
    rows
  };
}

function renderSellerPage() {
  if (!renderRoleGuardView('sellerPageRoot', ['seller'], 'Cổng Cửa hàng đối tác')) return;
  const user = getCurrentUser();
  const shop = getShop(user.shopId);
  const fin = computeSellerFinancials(shop.id);
  const myProducts = PRODUCTS.filter(p => p.shopId === shop.id);
  const openOrders = fin.rows.filter(r => r.order.step < 4).length;

  let bodyHtml = '';
  if (activeSellerTab === 'overview') {
    bodyHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div class="bn-kpi">
          <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Doanh thu gộp (${fin.orderCount} đơn)</div>
          <div class="text-2xl font-serif mt-1 tabular-nums">${formatVND(fin.grossRevenue)}</div>
          <div class="text-[11px] text-[#6F6A40] mt-1 tabular-nums">${fin.totalUnits} sản phẩm đã bán trên hệ thống</div>
        </div>
        <div class="bn-kpi">
          <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Phí sàn BloomNow (${shop.commissionRate}%)</div>
          <div class="text-2xl font-serif mt-1 tabular-nums">-${formatVND(fin.totalCommission)}</div>
          <div class="text-[11px] text-[#6F6A40] mt-1">${escapeHtml(shop.tier)}</div>
        </div>
        <div class="bn-kpi">
          <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Thực nhận sau phí sàn</div>
          <div class="text-2xl font-serif mt-1 tabular-nums">${formatVND(fin.netPayout)}</div>
          <div class="text-[11px] text-[#6F6A40] mt-1">Tiền đối soát về tiệm</div>
        </div>
        <div class="bn-kpi bg-[#FFF6F2]">
          <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Lợi nhuận ròng ước tính</div>
          <div class="text-2xl font-serif mt-1 tabular-nums ${fin.estProfit >= 0 ? 'text-[#464A1B]' : 'text-[#7D2E34]'}">${formatVND(fin.estProfit)}</div>
          <div class="text-[11px] text-[#6F6A40] mt-1 tabular-nums">Đã trừ giá vốn ${formatVND(fin.totalCogs)}</div>
        </div>
      </div>

      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-xl font-serif text-[#3A391E]">Đối soát doanh thu &amp; lợi nhuận theo đơn</h2>
          <span class="text-[11px] text-[#6F6A40]">Đơn nhiều tiệm đã được tách riêng đúng phần doanh thu của ${escapeHtml(shop.name)}</span>
        </div>
        ${fin.rows.length ? `
          <div class="bn-table-wrap">
            <table class="bn-table min-w-[780px]">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Thời gian</th>
                  <th>Món của tiệm</th>
                  <th>Doanh thu</th>
                  <th>Phí sàn</th>
                  <th>Thực nhận</th>
                  <th>Giá vốn</th>
                  <th>Lợi nhuận</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                ${fin.rows.map(r => `
                  <tr>
                    <td class="font-mono font-semibold">#${r.order.id}</td>
                    <td class="text-[#6F6A40] whitespace-nowrap">${escapeHtml(r.order.createdAt)}</td>
                    <td>${r.items.map(i => `<div>${escapeHtml(i.name)} <span class="text-[#6F6A40]">×${i.qty}</span></div>`).join('')}</td>
                    <td class="tabular-nums whitespace-nowrap">${formatVND(r.gross)}</td>
                    <td class="tabular-nums text-[#6F6A40] whitespace-nowrap">-${formatVND(r.commission)}</td>
                    <td class="tabular-nums font-semibold whitespace-nowrap">${formatVND(r.netPayout)}</td>
                    <td class="tabular-nums text-[#6F6A40] whitespace-nowrap">-${formatVND(r.cogs)}</td>
                    <td class="tabular-nums font-semibold whitespace-nowrap ${r.estProfit >= 0 ? 'text-[#464A1B]' : 'text-[#7D2E34]'}">${formatVND(r.estProfit)}</td>
                    <td><span class="bn-badge ${r.order.step === 4 ? 'bn-badge-ok' : 'bn-badge-soft'}">${getOrderStepLabel(r.order.step)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="border border-[#E9E1D2] rounded-2xl p-10 text-center text-xs text-[#6F6A40] bg-white">Chưa có đơn hàng nào phát sinh cho tiệm của bạn.</div>`}
      </div>
    `;
  } else if (activeSellerTab === 'products') {
    const filtered = myProducts.filter(p => {
      if (sellerProdFilter === 'approved') return p.approvalStatus === 'approved' && !p.isHidden;
      if (sellerProdFilter === 'pending') return p.approvalStatus === 'pending';
      if (sellerProdFilter === 'rejected') return p.approvalStatus === 'rejected';
      if (sellerProdFilter === 'hidden') return p.isHidden;
      return true;
    });

    bodyHtml = `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          ${[
            ['all', `Tất cả (${myProducts.length})`],
            ['approved', `Đang bán (${myProducts.filter(p => p.approvalStatus === 'approved' && !p.isHidden).length})`],
            ['pending', `Chờ duyệt (${myProducts.filter(p => p.approvalStatus === 'pending').length})`],
            ['rejected', `Từ chối (${myProducts.filter(p => p.approvalStatus === 'rejected').length})`],
            ['hidden', `Tạm ẩn (${myProducts.filter(p => p.isHidden).length})`]
          ].map(([k, lbl]) => `
            <button type="button" onclick="setSellerProdFilter('${k}')" class="cat-pill shrink-0 px-3.5 py-1.5 rounded-full border ${sellerProdFilter === k ? 'bg-[#B7B15A] text-[#2F2E14] border-[#B7B15A] font-semibold' : 'bg-white text-[#595634] border-[#E9E1D2]'}">${lbl}</button>
          `).join('')}
        </div>
        <button type="button" onclick="openSellerProductModal(null)" class="px-5 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">
          + Đăng sản phẩm mới
        </button>
      </div>

      <p class="text-[11px] text-[#6F6A40] mb-4">
        Quy trình duyệt: mẫu mới tạo lần đầu sẽ ở trạng thái <strong>Chờ duyệt</strong> để Admin kiểm tra thông tin. Với các mẫu đã duyệt, bạn có thể bấm <strong>+ Mở mẻ</strong> hoặc sửa tồn kho để lên kệ ngay mà không cần chờ duyệt lại.
      </p>

      <div class="bn-table-wrap">
        <table class="bn-table min-w-[880px]">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Giá bán / Giá vốn</th>
              <th>Biên lời / phần</th>
              <th>Giá Sàn Mù</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th class="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length ? filtered.map(p => {
              const feeAmt = Math.round(p.price * (shop.commissionRate / 100));
              const unitProfit = p.price - feeAmt - (p.costPrice || 0);
              return `
                <tr>
                  <td>
                    <div class="flex items-center gap-3">
                      <img src="${p.images[0]}" alt="${escapeHtml(p.name)}" onerror="fallbackImg(this, '${p.sku}')" class="w-12 h-12 rounded-lg object-cover border border-[#E9E1D2] shrink-0" />
                      <div class="min-w-0 max-w-xs">
                        <a href="product.html?id=${encodeURIComponent(p.id)}" class="font-semibold text-[#3A391E] hover:underline line-clamp-2">${escapeHtml(p.name)}</a>
                        <div class="text-[10.5px] text-[#6F6A40] font-mono mt-0.5">${escapeHtml(p.sku)} • ${escapeHtml(p.timestamp)}</div>
                        ${p.approvalStatus === 'rejected' && p.rejectReason ? `<div class="text-[11px] text-[#7D2E34] mt-0.5">Lý do: ${escapeHtml(p.rejectReason)}</div>` : ''}
                        ${p.lastEditedByAdminAt ? `<div class="text-[10.5px] text-[#6F6A40] italic">Admin sửa lúc ${p.lastEditedByAdminAt}</div>` : ''}
                      </div>
                    </div>
                  </td>
                  <td class="tabular-nums whitespace-nowrap">
                    <div class="font-semibold text-[#3A391E]">${formatVND(p.price)}</div>
                    <div class="text-[11px] text-[#6F6A40]">Vốn: ${formatVND(p.costPrice || 0)}</div>
                  </td>
                  <td class="tabular-nums whitespace-nowrap">
                    <div class="font-semibold ${unitProfit >= 0 ? 'text-[#464A1B]' : 'text-[#7D2E34]'}">${formatVND(unitProfit)}</div>
                    <div class="text-[10.5px] text-[#6F6A40]">Sau phí ${shop.commissionRate}%</div>
                  </td>
                  <td class="tabular-nums whitespace-nowrap">
                    <div>${p.ticker ? formatVND(p.ticker.blindFloorPrice) : '-'}</div>
                    <div class="text-[10.5px] text-[#6F6A40]">${p.ticker ? `${p.ticker.curveLabel} (${p.ticker.floorPct}%)` : ''}</div>
                  </td>
                  <td class="tabular-nums whitespace-nowrap">
                    <div class="font-semibold">${p.stock} ${escapeHtml(p.unit)}</div>
                    ${p.approvalStatus === 'approved' ? `<button type="button" onclick="quickRestockProduct('${p.id}')" class="text-[10.5px] text-[#3A391E] underline underline-offset-2 mt-0.5">+ Mở mẻ (+5)</button>` : ''}
                  </td>
                  <td>${getApprovalBadgeHtml(p)}</td>
                  <td class="text-right whitespace-nowrap space-x-1.5">
                    <button type="button" onclick="openSellerProductModal('${p.id}')" class="px-2.5 py-1 text-[11px] border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full">Sửa</button>
                    ${p.approvalStatus === 'approved' ? `<button type="button" onclick="toggleSellerProductHidden('${p.id}')" class="px-2.5 py-1 text-[11px] border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full">${p.isHidden ? 'Hiện' : 'Ẩn'}</button>` : ''}
                    <button type="button" onclick="deleteSellerProduct('${p.id}')" class="px-2.5 py-1 text-[11px] text-[#7D2E34] border border-[#EFA0A3] hover:bg-[#FFE8E7] rounded-full">Xóa</button>
                  </td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="7" class="text-center py-10 text-[#6F6A40]">Chưa có sản phẩm nào trong mục này.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  } else if (activeSellerTab === 'orders') {
    bodyHtml = fin.rows.length ? `
      <div class="space-y-4">
        ${fin.rows.map(r => {
          const o = r.order;
          return `
            <div class="border border-[#E9E1D2] rounded-2xl p-5 bg-white text-xs space-y-3">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono text-sm font-bold text-[#3A391E]">#${o.id}</span>
                    <span class="bn-badge ${o.step === 4 ? 'bn-badge-ok' : 'bn-badge-warn'}">${getOrderStepLabel(o.step)}</span>
                    <span class="text-[#6F6A40]">${escapeHtml(o.createdAt)}</span>
                  </div>
                  <div class="text-[#595634] mt-1">Người nhận: <strong class="text-[#3A391E]">${escapeHtml(o.recipient)}</strong> | ${escapeHtml(o.address)}</div>
                  <div class="text-[#6F6A40] mt-0.5">${escapeHtml(o.deliveryMethod)} • ${escapeHtml(o.schedule)}</div>
                </div>
                <div class="text-left sm:text-right tabular-nums">
                  <div class="text-[11px] text-[#6F6A40]">Thực nhận của tiệm</div>
                  <div class="text-xl font-serif text-[#3A391E]">${formatVND(r.netPayout)}</div>
                  <div class="text-[10.5px] text-[#6F6A40]">Gộp ${formatVND(r.gross)} - Phí ${formatVND(r.commission)}</div>
                </div>
              </div>
              <div class="border-t border-[#F3ECE0] pt-3 space-y-1">
                ${r.items.map(i => `
                  <div class="flex justify-between gap-2">
                    <span><strong>${escapeHtml(i.name)}</strong> <span class="font-mono text-[10.5px] text-[#6F6A40]">[${escapeHtml(i.sku)}]</span> × ${i.qty}</span>
                    <span class="tabular-nums font-medium">${formatVND(i.price * i.qty)}</span>
                  </div>
                `).join('')}
                ${o.cardNote ? `<div class="text-[11px] text-[#595634] pt-1">Lời chúc thiệp: <em>“${escapeHtml(o.cardNote)}”</em></div>` : ''}
                ${o.cakeNote ? `<div class="text-[11px] text-[#595634]">Chữ viết trên bánh: <em>“${escapeHtml(o.cakeNote)}”</em></div>` : ''}
              </div>
              <div class="flex justify-end gap-2 pt-1">
                <a href="orders.html?id=${encodeURIComponent(o.id)}" class="px-3.5 py-2 border border-[#E9E1D2] rounded-full text-[11px] font-medium hover:border-[#B7B15A]">Xem chi tiết</a>
                ${o.step < 4 ? `<button type="button" onclick="sellerAdvanceOrder('${o.id}')" class="px-4 py-2 bg-[#EFA0A3] text-[#3B2022] rounded-full text-[11px] font-semibold hover:bg-[#E38B8F]">Chuyển sang: ${getOrderStepLabel(o.step + 1)} →</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `<div class="border border-[#E9E1D2] rounded-2xl p-10 text-center text-xs text-[#6F6A40] bg-white">Chưa có đơn hàng nào cho tiệm của bạn.</div>`;
  } else {
    bodyHtml = `
      <div class="border border-[#E9E1D2] rounded-2xl p-5 sm:p-6 bg-white space-y-4 text-xs">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <p class="text-[10px] uppercase tracking-wider text-[#6F6A40]">Dữ liệu minh họa TP.HCM</p>
            <h2 class="text-xl font-serif mt-0.5">Dự báo nhu cầu theo mùa vụ</h2>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button type="button" onclick="renderSellerSeason('all')" data-season="all" class="season-btn px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#B7B15A] text-[#2F2E14]">Cả năm</button>
            <button type="button" onclick="renderSellerSeason('q1')" data-season="q1" class="season-btn px-3 py-1.5 rounded-full text-[11px] font-medium bg-white text-[#6F6A40] border border-[#E9E1D2]">Q1</button>
            <button type="button" onclick="renderSellerSeason('q2')" data-season="q2" class="season-btn px-3 py-1.5 rounded-full text-[11px] font-medium bg-white text-[#6F6A40] border border-[#E9E1D2]">Q2</button>
            <button type="button" onclick="renderSellerSeason('q3')" data-season="q3" class="season-btn px-3 py-1.5 rounded-full text-[11px] font-medium bg-white text-[#6F6A40] border border-[#E9E1D2]">Q3</button>
            <button type="button" onclick="renderSellerSeason('q4')" data-season="q4" class="season-btn px-3 py-1.5 rounded-full text-[11px] font-medium bg-white text-[#6F6A40] border border-[#E9E1D2]">Q4</button>
          </div>
        </div>
        <div id="sellerSeasonBody" class="space-y-4"></div>
      </div>
    `;
  }

  document.getElementById('sellerPageRoot').innerHTML = `
    <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div class="flex items-center gap-4">
        <img src="${shop.avatar}" alt="${escapeHtml(shop.name)}" onerror="fallbackImg(this, 'S')" class="w-16 h-16 rounded-2xl object-cover border border-[#E9E1D2] shrink-0" />
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="bn-badge bn-badge-dark">Seller Portal</span>
            <span class="bn-badge bn-badge-soft">${escapeHtml(shop.tier)} • Phí ${shop.commissionRate}%</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-serif text-[#3A391E]">${escapeHtml(shop.name)}</h1>
          <p class="text-xs text-[#6F6A40]">${escapeHtml(shop.address)} • ${escapeHtml(user.email)}</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <a href="store.html?id=${encodeURIComponent(shop.id)}" class="px-4 py-2 text-xs font-medium border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full">Xem trang công khai</a>
        <button type="button" onclick="logoutUser('index.html')" class="no-upper px-4 py-2 text-xs font-medium text-[#7D2E34] border border-[#EFA0A3] hover:bg-[#FFE8E7] rounded-full">Đăng xuất</button>
      </div>
    </div>

    <div class="flex gap-6 border-b border-[#E9E1D2] overflow-x-auto no-scrollbar mb-6">
      <button type="button" onclick="switchSellerTab('overview')" class="bn-tab-btn ${activeSellerTab === 'overview' ? 'active' : ''}">Tổng quan &amp; Lợi nhuận</button>
      <button type="button" onclick="switchSellerTab('products')" class="bn-tab-btn ${activeSellerTab === 'products' ? 'active' : ''}">Sản phẩm của tiệm (${myProducts.length})</button>
      <button type="button" onclick="switchSellerTab('orders')" class="bn-tab-btn ${activeSellerTab === 'orders' ? 'active' : ''}">
        <span>Đơn hàng (${fin.orderCount})</span>
        ${openOrders > 0 ? `<span class="bn-badge bn-badge-dark">${openOrders}</span>` : ''}
      </button>
      <button type="button" onclick="switchSellerTab('insights')" class="bn-tab-btn ${activeSellerTab === 'insights' ? 'active' : ''}">Dự báo mùa vụ</button>
    </div>

    ${bodyHtml}
  `;

  if (activeSellerTab === 'insights') renderSellerSeason('all');
}

function renderSellerSeason(key) {
  document.querySelectorAll('.season-btn').forEach(btn => {
    const active = btn.dataset.season === key;
    btn.className = active
      ? 'season-btn px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#B7B15A] text-[#2F2E14]'
      : 'season-btn px-3 py-1.5 rounded-full text-[11px] font-medium bg-white text-[#6F6A40] border border-[#E9E1D2]';
  });
  const data = SEASONAL_DATA[key] || SEASONAL_DATA.all;
  const el = document.getElementById('sellerSeasonBody');
  if (!el) return;
  el.innerHTML = `
    <div class="font-semibold text-[#3A391E]">${data.title.replace('—', '|')}</div>
    <div class="space-y-3 border border-[#E9E1D2] rounded-xl p-4 bg-[#FFF6F2]">
      ${data.bars.map(b => `
        <div class="space-y-1">
          <div class="flex justify-between text-[11px]">
            <span class="font-semibold">${b.label}</span>
            <span class="font-mono text-[#6F6A40]">Hoa ${b.floral} • Bánh kem ${b.cake} • Bánh mẻ ${b.pastry} • B2B ${b.b2b}</span>
          </div>
          <div class="grid grid-cols-4 gap-2">
            <div class="h-2 bg-white rounded-full overflow-hidden border border-[#E9E1D2]"><div class="h-full bg-[#EFA0A3]" style="width:${b.floral}%"></div></div>
            <div class="h-2 bg-white rounded-full overflow-hidden border border-[#E9E1D2]"><div class="h-full bg-[#FFCDCC]" style="width:${b.cake}%"></div></div>
            <div class="h-2 bg-white rounded-full overflow-hidden border border-[#E9E1D2]"><div class="h-full bg-[#B7B15A]" style="width:${b.pastry}%"></div></div>
            <div class="h-2 bg-white rounded-full overflow-hidden border border-[#E9E1D2]"><div class="h-full bg-[#97B3C2]" style="width:${b.b2b}%"></div></div>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      ${data.insights.map(ins => `
        <div class="p-3.5 border border-[#E9E1D2] rounded-xl bg-white space-y-1">
          <div class="text-[10px] uppercase tracking-wider text-[#6F6A40] font-semibold">${ins.k}</div>
          <div class="font-medium leading-snug">${ins.v}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function quickRestockProduct(productId) {
  const user = getCurrentUser();
  const p = PRODUCTS.find(x => x.id === productId && x.shopId === user.shopId);
  if (!p) return;
  p.stock += 5;
  p.timestamp = `Mở mẻ ${getNowTimeStr()}`;
  p.freshnessRank = 0;
  if (p.basePrice) p.price = p.basePrice;
  if (p.ticker) {
    p.ticker.remainingSec = p.ticker.intervalSec;
    p.ticker.atFloor = false;
    p.ticker.reboundFreezeSec = 0;
  }
  saveStore();
  renderSellerPage();
  showToast(`Đã mở mẻ mới (+5 ${p.unit}) cho "${p.name}". Hiển thị ngay trên sàn.`);
}

function toggleSellerProductHidden(productId) {
  const user = getCurrentUser();
  const p = PRODUCTS.find(x => x.id === productId && x.shopId === user.shopId);
  if (!p) return;
  p.isHidden = !p.isHidden;
  saveStore();
  renderSellerPage();
  showToast(p.isHidden ? 'Đã tạm ẩn sản phẩm khỏi sàn.' : 'Đã mở hiển thị lại sản phẩm.');
}

function deleteSellerProduct(productId) {
  const user = getCurrentUser();
  const idx = PRODUCTS.findIndex(x => x.id === productId && x.shopId === user.shopId);
  if (idx < 0) return;
  const name = PRODUCTS[idx].name;
  PRODUCTS.splice(idx, 1);
  saveStore();
  renderSellerPage();
  showToast(`Đã xóa sản phẩm "${name}".`);
}

function sellerAdvanceOrder(orderId) {
  const user = getCurrentUser();
  const ord = state.orders.find(o => o.id === orderId && o.items.some(i => i.shopId === user.shopId));
  if (!ord || ord.step >= 4) return;
  ord.step++;
  saveStore();
  injectHeader('seller');
  updateCartUI();
  renderSellerPage();
  showToast(`Đơn #${ord.id} chuyển sang: ${getOrderStepLabel(ord.step)}`);
}

function openSellerProductModal(productId) {
  const user = getCurrentUser();
  editingProductId = productId;
  const p = productId ? PRODUCTS.find(x => x.id === productId && x.shopId === user.shopId) : null;
  document.getElementById('spModalTitle').textContent = p ? 'Chỉnh sửa sản phẩm' : 'Đăng mẫu sản phẩm mới (Gửi Admin duyệt)';
  document.getElementById('spName').value = p ? p.name : '';
  document.getElementById('spSku').value = p ? p.sku : ('BN-' + Math.floor(1000 + Math.random() * 8999));
  document.getElementById('spCategory').value = p ? p.category : 'banh-me';
  document.getElementById('spPrice').value = p ? p.price : 95000;
  document.getElementById('spCost').value = p ? (p.costPrice || 50000) : 52000;
  document.getElementById('spStock').value = p ? p.stock : 6;
  document.getElementById('spUnit').value = p ? p.unit : 'phần';
  document.getElementById('spSlot').value = p ? p.slot : '15:30';
  document.getElementById('spCurve').value = p && p.ticker ? p.ticker.curve : 'heat';
  document.getElementById('spFloorPct').value = p && p.ticker ? (p.ticker.floorPct || 72) : 72;
  document.getElementById('spImage').value = p ? (p.images[0] || '') : '';
  document.getElementById('spIsEod').checked = p ? Boolean(p.isEod) : false;
  document.getElementById('spSize').value = p && p.specs ? p.specs.size : 'Đóng gói tiêu chuẩn tại tiệm';
  document.getElementById('spFlavor').value = p && p.specs ? p.specs.flavor : 'Làm mới thủ công mỗi ngày';
  document.getElementById('spStorage').value = p && p.specs ? p.specs.storage : 'Dùng ngon trong ngày';
  document.getElementById('spSubmitBtn').textContent = p
    ? (p.approvalStatus === 'rejected' ? 'Lưu & gửi duyệt lại' : 'Lưu thay đổi')
    : 'Gửi Admin duyệt sản phẩm';
  document.getElementById('sellerProductModal').classList.remove('hidden');
}

function closeSellerProductModal() {
  document.getElementById('sellerProductModal').classList.add('hidden');
  editingProductId = null;
}

function saveSellerProduct(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user || user.role !== 'seller') return;

  const name = document.getElementById('spName').value.trim();
  const sku = document.getElementById('spSku').value.trim().toUpperCase();
  const category = document.getElementById('spCategory').value;
  const price = Math.max(10000, Number(document.getElementById('spPrice').value));
  const costPrice = Math.max(0, Number(document.getElementById('spCost').value));
  const stock = Math.max(0, Number(document.getElementById('spStock').value));
  const unit = document.getElementById('spUnit').value.trim() || 'phần';
  const slot = document.getElementById('spSlot').value;
  const curve = document.getElementById('spCurve').value;
  const floorPct = Math.max(50, Math.min(95, Number(document.getElementById('spFloorPct').value) || 72)) / 100;
  const customImg = document.getElementById('spImage').value.trim();
  const isEod = document.getElementById('spIsEod').checked;

  const catLabels = {
    'banh-me': 'Bánh ra lò theo mẻ',
    'banh-kem': 'Bánh kem thiết kế',
    'hoa-mini': 'Hoa mini để bàn',
    'hoa-nghe-thuat': 'Hoa nghệ thuật',
    'do-uong': 'Đồ uống thủ công'
  };
  const defaultImgs = {
    'banh-me': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    'banh-kem': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
    'hoa-mini': 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80',
    'hoa-nghe-thuat': 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80',
    'do-uong': 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80'
  };

  if (editingProductId) {
    const p = PRODUCTS.find(x => x.id === editingProductId && x.shopId === user.shopId);
    if (!p) return;
    p.name = name;
    p.sku = sku;
    p.category = category;
    p.catLabel = catLabels[category];
    p.price = price;
    p.basePrice = price;
    p.costPrice = costPrice;
    p.stock = stock;
    p.unit = unit;
    p.slot = slot;
    p.isEod = isEod;
    p.eodDiscountLabel = isEod ? 'Ưu đãi cuối ngày -20%' : '';
    p.originalPrice = isEod ? Math.round((price * 1.25) / 1000) * 1000 : null;
    if (customImg) p.images[0] = customImg;
    p.specs = {
      size: document.getElementById('spSize').value.trim(),
      flavor: document.getElementById('spFlavor').value.trim(),
      completedAt: `${getNowTimeStr()} hôm nay`,
      storage: document.getElementById('spStorage').value.trim()
    };
    if (p.approvalStatus === 'rejected') {
      p.approvalStatus = 'pending';
      p.rejectReason = '';
      p.submittedAt = getNowDateTimeStr();
    }
    initProductEnhancements(p, curve, floorPct);
    saveStore();
    closeSellerProductModal();
    renderSellerPage();
    showToast(`Đã cập nhật "${name}".`);
    return;
  }

  const newProd = {
    id: 'p-seller-' + Date.now(),
    sku,
    name,
    shopId: user.shopId,
    category,
    catLabel: catLabels[category],
    occasions: ['occ-ban-be'],
    slot,
    timestamp: `Chờ mở mẻ ${slot}`,
    freshnessRank: 0,
    price,
    costPrice,
    originalPrice: isEod ? Math.round((price * 1.25) / 1000) * 1000 : null,
    isEod,
    eodDiscountLabel: isEod ? 'Ưu đãi cuối ngày -20%' : '',
    stock,
    unit,
    soldTotal: 0,
    avgPerDay: 0,
    approvalStatus: 'pending',
    isHidden: false,
    submittedAt: getNowDateTimeStr(),
    specs: {
      size: document.getElementById('spSize').value.trim(),
      flavor: document.getElementById('spFlavor').value.trim(),
      completedAt: `Khung giờ ${slot}`,
      storage: document.getElementById('spStorage').value.trim()
    },
    images: [customImg || defaultImgs[category]],
    reviews: []
  };
  initProductEnhancements(newProd, curve, floorPct);
  PRODUCTS.unshift(newProd);
  saveStore();
  closeSellerProductModal();
  sellerProdFilter = 'pending';
  renderSellerPage();
  showToast(`Đã gửi "${name}" sang hàng chờ Admin duyệt.`);
}

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('seller');
  activeSellerTab = getQueryParam('tab') || 'overview';
  renderSellerPage();
});
