let activeAdminTab = 'overview';
let adminProdFilter = 'all';
let adminProdSearch = '';
let adminUserRoleFilter = 'all';
let adminUserSearch = '';
let adminOrderStepFilter = 'all';
let adminEditProdId = null;

function switchAdminTab(tab, skipUrl = false) {
  const valid = ['overview', 'approvals', 'products', 'pricing', 'users', 'orders'].includes(tab) ? tab : 'overview';
  activeAdminTab = valid;
  if (!skipUrl) window.history.replaceState(null, '', `admin.html?tab=${valid}`);
  renderAdminPage();
}

function computePlatformMetrics() {
  let gmv = 0;
  let totalCommission = 0;
  let totalServiceFee = 0;
  let totalDiscount = 0;
  let totalUnits = 0;

  state.orders.forEach(o => {
    const sub = typeof o.subtotal === 'number'
      ? o.subtotal
      : o.items.reduce((s, i) => s + i.price * i.qty, 0);
    const comm = typeof o.platformCommission === 'number'
      ? o.platformCommission
      : o.items.reduce((s, i) => s + Math.round(i.price * i.qty * ((i.commissionRate || getShopCommissionRate(i.shopId)) / 100)), 0);
    gmv += sub;
    totalCommission += comm;
    totalServiceFee += typeof o.serviceFee === 'number' ? o.serviceFee : 8000;
    totalDiscount += o.discount || 0;
    totalUnits += o.items.reduce((s, i) => s + i.qty, 0);
  });

  const platformRevenue = totalCommission + totalServiceFee;
  const platformNet = platformRevenue - totalDiscount;
  const historicalUnits = PRODUCTS.reduce((s, p) => s + (p.soldTotal || 0), 0);

  return { gmv, totalCommission, totalServiceFee, totalDiscount, platformRevenue, platformNet, totalUnits, historicalUnits };
}

function renderAdminPage() {
  if (!renderRoleGuardView('adminPageRoot', ['admin'], 'Bảng điều khiển Quản trị viên')) return;
  const user = getCurrentUser();
  const pend = getAdminPendingCount();
  const m = computePlatformMetrics();

  let content = '';
  if (activeAdminTab === 'overview') {
    content = buildAdminOverviewHtml(m);
  } else if (activeAdminTab === 'approvals') {
    content = buildAdminApprovalsHtml();
  } else if (activeAdminTab === 'products') {
    content = buildAdminProductsHtml();
  } else if (activeAdminTab === 'pricing') {
    content = buildAdminPricingHtml();
  } else if (activeAdminTab === 'users') {
    content = buildAdminUsersHtml(user);
  } else {
    content = buildAdminOrdersHtml();
  }

  document.getElementById('adminPageRoot').innerHTML = `
    <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="bn-badge bn-badge-dark">Admin Portal</span>
          <span class="text-xs text-[#6F6A40]">Chủ sở hữu sàn BloomNow</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-serif text-[#3A391E]">Quản trị hệ thống</h1>
        <p class="text-xs text-[#6F6A40]">Xin chào ${escapeHtml(user.name)} (${escapeHtml(user.email)})</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" onclick="resetDemoData()" class="no-upper px-4 py-2 text-xs font-medium border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full">Reset dữ liệu mẫu</button>
        <button type="button" onclick="logoutUser('index.html')" class="no-upper px-4 py-2 text-xs font-medium text-[#7D2E34] border border-[#EFA0A3] hover:bg-[#FFE8E7] rounded-full">Đăng xuất</button>
      </div>
    </div>

    <div class="flex gap-5 border-b border-[#E9E1D2] overflow-x-auto no-scrollbar mb-6">
      <button type="button" onclick="switchAdminTab('overview')" class="bn-tab-btn ${activeAdminTab === 'overview' ? 'active' : ''}">Tổng quan &amp; Lợi nhuận</button>
      <button type="button" onclick="switchAdminTab('approvals')" class="bn-tab-btn ${activeAdminTab === 'approvals' ? 'active' : ''}">
        <span>Duyệt đối tác &amp; B2B</span>
        ${(pend.apps + pend.b2b) > 0 ? `<span class="bn-badge bn-badge-dark">${pend.apps + pend.b2b}</span>` : ''}
      </button>
      <button type="button" onclick="switchAdminTab('products')" class="bn-tab-btn ${activeAdminTab === 'products' ? 'active' : ''}">
        <span>Sản phẩm &amp; Giá</span>
        ${pend.prods > 0 ? `<span class="bn-badge bn-badge-dark">${pend.prods}</span>` : ''}
      </button>
      <button type="button" onclick="switchAdminTab('pricing')" class="bn-tab-btn ${activeAdminTab === 'pricing' ? 'active' : ''}">Công thức giảm giá &amp; Voucher</button>
      <button type="button" onclick="switchAdminTab('users')" class="bn-tab-btn ${activeAdminTab === 'users' ? 'active' : ''}">Tài khoản (${state.users.length})</button>
      <button type="button" onclick="switchAdminTab('orders')" class="bn-tab-btn ${activeAdminTab === 'orders' ? 'active' : ''}">Đơn hàng (${state.orders.length})</button>
    </div>

    ${content}
  `;
}

function buildAdminOverviewHtml(m) {
  const shopRows = SHOPS.map(s => {
    const prodCnt = PRODUCTS.filter(p => p.shopId === s.id && p.approvalStatus === 'approved').length;
    let gmv = 0;
    let comm = 0;
    let units = 0;
    state.orders.forEach(o => {
      o.items.filter(i => i.shopId === s.id).forEach(i => {
        const sub = i.price * i.qty;
        const rate = typeof i.commissionRate === 'number' ? i.commissionRate : s.commissionRate;
        gmv += sub;
        comm += Math.round(sub * (rate / 100));
        units += i.qty;
      });
    });
    return { shop: s, prodCnt, gmv, comm, units };
  });

  return `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
      <div class="bn-kpi">
        <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Tổng GMV toàn sàn</div>
        <div class="text-2xl font-serif mt-1 tabular-nums">${formatVND(m.gmv)}</div>
        <div class="text-[11px] text-[#6F6A40] mt-1">${state.orders.length} đơn hàng đã ghi nhận</div>
      </div>
      <div class="bn-kpi">
        <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Sản lượng đã bán</div>
        <div class="text-2xl font-serif mt-1 tabular-nums">${m.totalUnits} món</div>
        <div class="text-[11px] text-[#6F6A40] mt-1 tabular-nums">Lũy kế danh mục: ${m.historicalUnits} lượt</div>
      </div>
      <div class="bn-kpi">
        <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Doanh thu sàn</div>
        <div class="text-2xl font-serif mt-1 tabular-nums">${formatVND(m.platformRevenue)}</div>
        <div class="text-[11px] text-[#6F6A40] mt-1 tabular-nums">Hoa hồng ${formatVND(m.totalCommission)} + Phí DV ${formatVND(m.totalServiceFee)}</div>
      </div>
      <div class="bn-kpi bg-[#FFF6F2]">
        <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Lợi nhuận gộp sau trợ giá</div>
        <div class="text-2xl font-serif mt-1 tabular-nums ${m.platformNet >= 0 ? 'text-[#464A1B]' : 'text-[#7D2E34]'}">${formatVND(m.platformNet)}</div>
        <div class="text-[11px] text-[#6F6A40] mt-1 tabular-nums">Đã trừ voucher: -${formatVND(m.totalDiscount)}</div>
      </div>
    </div>

    <div class="space-y-3">
      <h2 class="text-xl font-serif text-[#3A391E]">Hiệu suất &amp; Mức phí sàn theo cửa hàng</h2>
      <div class="bn-table-wrap">
        <table class="bn-table min-w-[780px]">
          <thead>
            <tr>
              <th>Cửa hàng đối tác</th>
              <th>Sản phẩm duyệt</th>
              <th>SL bán (đơn)</th>
              <th>GMV mang lại</th>
              <th>Hoa hồng sàn</th>
              <th>Mức phí áp dụng</th>
              <th class="text-right">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            ${shopRows.map(r => `
              <tr>
                <td>
                  <div class="flex items-center gap-2.5">
                    <img src="${r.shop.avatar}" alt="${escapeHtml(r.shop.name)}" class="w-9 h-9 rounded-lg object-cover border border-[#E9E1D2]" />
                    <div>
                      <a href="store.html?id=${encodeURIComponent(r.shop.id)}" class="font-semibold hover:underline">${escapeHtml(r.shop.name)}</a>
                      <div class="text-[11px] text-[#6F6A40]">${escapeHtml(r.shop.tier)}</div>
                    </div>
                  </div>
                </td>
                <td class="tabular-nums">${r.prodCnt}</td>
                <td class="tabular-nums">${r.units}</td>
                <td class="tabular-nums font-medium">${formatVND(r.gmv)}</td>
                <td class="tabular-nums font-semibold text-[#464A1B]">${formatVND(r.comm)}</td>
                <td>
                  <select onchange="adminUpdateShopFee('${r.shop.id}', Number(this.value))" class="px-2.5 py-1 text-xs border border-[#E9E1D2] rounded-lg bg-white">
                    <option value="12" ${r.shop.commissionRate === 12 ? 'selected' : ''}>12% (Khởi hành)</option>
                    <option value="8.5" ${r.shop.commissionRate === 8.5 ? 'selected' : ''}>8.5% (Đồng hành)</option>
                    <option value="5.5" ${r.shop.commissionRate === 5.5 ? 'selected' : ''}>5.5% (Chiến lược)</option>
                  </select>
                </td>
                <td class="text-right">
                  <button type="button" onclick="adminToggleShopStatus('${r.shop.id}')" class="bn-badge cursor-pointer ${r.shop.status === 'suspended' ? 'bn-badge-danger' : 'bn-badge-ok'}">
                    ${r.shop.status === 'suspended' ? 'Đang tạm ngưng' : 'Đang hoạt động'}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function buildAdminApprovalsHtml() {
  const apps = state.partnerApplications || [];
  const pendingApps = apps.filter(a => a.status === 'pending');
  const resolvedApps = apps.filter(a => a.status !== 'pending');
  const pendingB2b = state.users.filter(u => u.b2bStatus === 'pending');

  return `
    <div class="space-y-8 text-xs">
      <section class="space-y-3">
        <h2 class="text-xl font-serif">Hồ sơ đăng ký cửa hàng mới (${pendingApps.length} chờ duyệt)</h2>
        ${pendingApps.length ? pendingApps.map(a => `
          <div class="border border-[#E9E1D2] rounded-2xl p-5 bg-white space-y-3">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="bn-badge bn-badge-warn">Chờ duyệt</span>
                  <span class="font-mono text-[11px] text-[#6F6A40]">${escapeHtml(a.id)} • ${escapeHtml(a.submittedAt)}</span>
                </div>
                <h3 class="text-xl font-serif text-[#3A391E]">${escapeHtml(a.shopName)}</h3>
                <div class="text-[#595634]">Chủ tiệm: <strong>${escapeHtml(a.ownerName)}</strong> • SĐT: ${escapeHtml(a.phone)} • Email đăng nhập: <span class="font-mono">${escapeHtml(a.email)}</span></div>
                <div class="text-[#6F6A40]">Địa chỉ: ${escapeHtml(a.address)} (${DISTRICTS[a.district]?.name || a.district}) • Giờ mở cửa: ${escapeHtml(a.hours)}</div>
                <p class="text-[#4D4A2B] pt-1">${escapeHtml(a.desc)}</p>
              </div>
              <div class="flex flex-col sm:items-end gap-2 shrink-0">
                <div class="flex items-center gap-2">
                  <label class="text-[11px] text-[#6F6A40]">Phí sàn khởi điểm:</label>
                  <select id="fee-${a.id}" class="px-2.5 py-1.5 border border-[#E9E1D2] rounded-lg bg-white text-xs font-medium">
                    <option value="12">12% (Khởi hành)</option>
                    <option value="8.5">8.5% (Đồng hành)</option>
                    <option value="5.5">5.5% (Chiến lược)</option>
                  </select>
                </div>
                <div class="flex gap-2">
                  <button type="button" onclick="adminRejectPartnerApp('${a.id}')" class="no-upper px-4 py-2 border border-[#EFA0A3] text-[#7D2E34] hover:bg-[#FFE8E7] rounded-full font-medium">Từ chối</button>
                  <button type="button" onclick="adminApprovePartnerApp('${a.id}')" class="px-4 py-2 bg-[#EFA0A3] text-[#3B2022] hover:bg-[#E38B8F] rounded-full font-semibold">Duyệt &amp; cấp tài khoản</button>
                </div>
              </div>
            </div>
          </div>
        `).join('') : '<div class="border border-[#E9E1D2] rounded-2xl p-6 text-[#6F6A40] bg-[#FFF6F2]">Không có hồ sơ cửa hàng mới nào đang chờ duyệt.</div>'}

        ${resolvedApps.length ? `
          <div class="pt-2 space-y-2">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-[#6F6A40]">Lịch sử xét duyệt tiệm</div>
            ${resolvedApps.map(a => `
              <div class="border border-[#E9E1D2] rounded-xl px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-2">
                <div><strong>${escapeHtml(a.shopName)}</strong> (${escapeHtml(a.email)}) ${a.rejectReason ? `• Lý do: ${escapeHtml(a.rejectReason)}` : ''}</div>
                <span class="bn-badge ${a.status === 'approved' ? 'bn-badge-ok' : 'bn-badge-danger'}">${a.status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </section>

      <section class="space-y-3 pt-4 border-t border-[#E9E1D2]">
        <h2 class="text-xl font-serif">Yêu cầu xác thực Doanh nghiệp B2B (${pendingB2b.length} chờ duyệt)</h2>
        ${pendingB2b.length ? pendingB2b.map(u => {
          const info = u.b2bInfo || {};
          return `
            <div class="border border-[#E9E1D2] rounded-2xl p-5 bg-white flex flex-wrap items-center justify-between gap-4">
              <div class="space-y-1">
                <span class="bn-badge bn-badge-warn">Chờ xác thực MST</span>
                <div class="text-lg font-serif text-[#3A391E] mt-1">${escapeHtml(info.companyName)}</div>
                <div class="text-[#595634]">MST: <strong class="font-mono">${escapeHtml(info.taxCode)}</strong> • Email VAT: ${escapeHtml(info.invoiceEmail)} • ${escapeHtml(info.certType)}</div>
                <div class="text-[#6F6A40]">Người đại diện đặt hàng: ${escapeHtml(u.name)} (${escapeHtml(u.email)})</div>
              </div>
              <div class="flex gap-2 shrink-0">
                <button type="button" onclick="adminRejectB2b('${u.id}')" class="no-upper px-4 py-2 border border-[#EFA0A3] text-[#7D2E34] hover:bg-[#FFE8E7] rounded-full font-medium">Từ chối</button>
                <button type="button" onclick="adminApproveB2b('${u.id}')" class="px-4 py-2 bg-[#EFA0A3] text-[#3B2022] hover:bg-[#E38B8F] rounded-full font-semibold">Duyệt B2B</button>
              </div>
            </div>
          `;
        }).join('') : '<div class="border border-[#E9E1D2] rounded-2xl p-6 text-[#6F6A40] bg-[#FFF6F2]">Không có yêu cầu B2B nào đang chờ duyệt.</div>'}
      </section>
    </div>
  `;
}

function buildAdminProductsHtml() {
  const pending = PRODUCTS.filter(p => p.approvalStatus === 'pending');
  const q = adminProdSearch.trim().toLowerCase();
  const list = PRODUCTS.filter(p => {
    if (adminProdFilter === 'pending' && p.approvalStatus !== 'pending') return false;
    if (adminProdFilter === 'approved' && (p.approvalStatus !== 'approved' || p.isHidden)) return false;
    if (adminProdFilter === 'hidden' && !p.isHidden) return false;
    if (adminProdFilter === 'rejected' && p.approvalStatus !== 'rejected') return false;
    if (q) {
      const hay = `${p.name} ${p.sku} ${getShop(p.shopId).name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return `
    <div class="space-y-6 text-xs">
      ${pending.length ? `
        <div class="bg-[#EBEBBF]/55 border border-[#B7B15A] rounded-2xl p-4 space-y-3">
          <div class="font-semibold text-[#444116]">Hàng chờ duyệt sản phẩm mới (${pending.length})</div>
          <div class="space-y-2.5">
            ${pending.map(p => `
              <div class="bg-white border border-[#E9E1D2] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <img src="${p.images[0]}" alt="${escapeHtml(p.name)}" class="w-14 h-14 rounded-lg object-cover border border-[#E9E1D2] shrink-0" />
                  <div class="min-w-0">
                    <a href="product.html?id=${encodeURIComponent(p.id)}" class="font-semibold text-sm hover:underline">${escapeHtml(p.name)}</a>
                    <div class="text-[11px] text-[#6F6A40]">${escapeHtml(getShop(p.shopId).name)} • SKU: <span class="font-mono">${escapeHtml(p.sku)}</span> • Giá bán: <strong class="text-[#3A391E]">${formatVND(p.price)}</strong> • Sàn mù: ${p.ticker ? formatVND(p.ticker.blindFloorPrice) : '-'}</div>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <a href="product.html?id=${encodeURIComponent(p.id)}" class="px-3 py-1.5 border border-[#E9E1D2] rounded-full hover:border-[#B7B15A]">Xem trước</a>
                  <button type="button" onclick="adminRejectProduct('${p.id}')" class="no-upper px-3.5 py-1.5 border border-[#EFA0A3] text-[#7D2E34] hover:bg-[#FFE8E7] rounded-full font-medium">Từ chối</button>
                  <button type="button" onclick="adminApproveProduct('${p.id}')" class="px-4 py-1.5 bg-[#EFA0A3] text-[#3B2022] hover:bg-[#E38B8F] rounded-full font-semibold">Duyệt đăng bán</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
          ${[
            ['all', `Tất cả (${PRODUCTS.length})`],
            ['pending', `Chờ duyệt (${pending.length})`],
            ['approved', 'Đang bán'],
            ['hidden', 'Tạm ẩn'],
            ['rejected', 'Từ chối']
          ].map(([k, lbl]) => `
            <button type="button" onclick="adminProdFilter='${k}'; renderAdminPage();" class="cat-pill shrink-0 px-3.5 py-1.5 rounded-full border ${adminProdFilter === k ? 'bg-[#B7B15A] text-[#2F2E14] border-[#B7B15A] font-semibold' : 'bg-white text-[#595634] border-[#E9E1D2]'}">${lbl}</button>
          `).join('')}
        </div>
        <input type="text" value="${escapeHtml(adminProdSearch)}" id="adminProdSearchInput" oninput="handleAdminProdSearch(this.value)" placeholder="Tìm tên, SKU hoặc cửa hàng..." class="bn-input sm:w-72 py-2 rounded-full" />
      </div>

      <div class="bn-table-wrap">
        <table class="bn-table min-w-[820px]">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Cửa hàng</th>
              <th>Giá bán</th>
              <th>Giá Sàn Mù</th>
              <th>Tồn / Đã bán</th>
              <th>Trạng thái</th>
              <th class="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(p => `
              <tr>
                <td>
                  <a href="product.html?id=${encodeURIComponent(p.id)}" class="font-semibold hover:underline line-clamp-2 max-w-xs">${escapeHtml(p.name)}</a>
                  <div class="text-[10.5px] font-mono text-[#6F6A40]">${escapeHtml(p.sku)} ${p.lastEditedByAdminAt ? `• Đã sửa ${p.lastEditedByAdminAt}` : ''}</div>
                </td>
                <td class="whitespace-nowrap">${escapeHtml(getShop(p.shopId).name)}</td>
                <td class="tabular-nums whitespace-nowrap font-semibold">${formatVND(p.price)}</td>
                <td class="tabular-nums whitespace-nowrap text-[#6F6A40]">${p.ticker ? formatVND(p.ticker.blindFloorPrice) : '-'}</td>
                <td class="tabular-nums whitespace-nowrap">${p.stock} / ${p.soldTotal}</td>
                <td>${getApprovalBadgeHtml(p)}</td>
                <td class="text-right whitespace-nowrap space-x-1.5">
                  <button type="button" onclick="openAdminPriceModal('${p.id}')" class="px-2.5 py-1 border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full text-[11px]">Sửa giá</button>
                  ${p.approvalStatus === 'pending'
                    ? `<button type="button" onclick="adminApproveProduct('${p.id}')" class="no-upper px-2.5 py-1 bg-[#EFA0A3] text-[#3B2022] rounded-full text-[11px]">Duyệt</button>`
                    : `<button type="button" onclick="adminToggleProductHidden('${p.id}')" class="px-2.5 py-1 border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full text-[11px]">${p.isHidden ? 'Hiện' : 'Ẩn'}</button>`}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function buildAdminPricingHtml() {
  const cfg = getPricingConfig();
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 text-xs">
      <!-- Dynamic Pricing Formula -->
      <form onsubmit="saveAdminPricingConfig(event)" class="lg:col-span-6 border border-[#E9E1D2] rounded-2xl p-6 bg-white space-y-5">
        <div>
          <h2 class="text-xl font-serif text-[#3A391E]">Công thức Sàn Trượt Giá Nhiệt Độ</h2>
          <p class="text-[#6F6A40] mt-1">Thay đổi tại đây áp dụng trực tiếp cho bộ đếm giá trên toàn bộ trang chủ, thực đơn và Sàn Trượt Giá Live.</p>
        </div>

        ${['heat', 'chilled', 'floral'].map(key => {
          const c = cfg.curves[key];
          return `
            <div class="p-4 rounded-xl bg-[#FFF6F2] border border-[#E9E1D2] space-y-2.5">
              <div class="font-semibold text-[#3A391E]">${escapeHtml(c.label)} (${key})</div>
              <div class="grid grid-cols-3 gap-2.5">
                <div>
                  <label class="block text-[10.5px] text-[#6F6A40] mb-1">Chu kỳ (phút)</label>
                  <input id="cfg-${key}-min" type="number" min="1" max="180" required value="${c.intervalMin}" class="bn-input py-1.5 font-mono" />
                </div>
                <div>
                  <label class="block text-[10.5px] text-[#6F6A40] mb-1">Giảm mỗi nhịp (%)</label>
                  <input id="cfg-${key}-pct" type="number" min="1" max="20" step="0.5" required value="${c.stepPct}" class="bn-input py-1.5 font-mono" />
                </div>
                <div>
                  <label class="block text-[10.5px] text-[#6F6A40] mb-1">Sàn mù mặc định (%)</label>
                  <input id="cfg-${key}-floor" type="number" min="40" max="95" required value="${c.defaultFloorPct}" class="bn-input py-1.5 font-mono" />
                </div>
              </div>
            </div>
          `;
        }).join('')}

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label class="block text-[11px] text-[#6F6A40] mb-1">Đóng băng Phanh Bật Giá (phút)</label>
            <input id="cfg-freeze" type="number" min="1" max="120" required value="${cfg.reboundFreezeMin}" class="bn-input font-mono" />
          </div>
          <div>
            <label class="block text-[11px] text-[#6F6A40] mb-1">Phí dịch vụ nền tảng / đơn (VNĐ)</label>
            <input id="cfg-service-fee" type="number" min="0" step="1000" required value="${cfg.platformServiceFee}" class="bn-input font-mono" />
          </div>
        </div>

        <button type="submit" class="px-6 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">
          Lưu &amp; áp dụng toàn sàn
        </button>
      </form>

      <!-- Vouchers Management -->
      <div class="lg:col-span-6 space-y-5">
        <form onsubmit="adminAddVoucher(event)" class="border border-[#E9E1D2] rounded-2xl p-6 bg-white space-y-3.5">
          <h2 class="text-xl font-serif text-[#3A391E]">Tạo mã giảm giá (Voucher) mới</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Mã code *</label>
              <input id="vcCode" type="text" required placeholder="VD: NOEL25" class="bn-input font-mono uppercase" />
            </div>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Loại ưu đãi</label>
              <select id="vcType" class="bn-input">
                <option value="percent">Giảm theo % giá trị</option>
                <option value="flat">Giảm tiền mặt (VNĐ)</option>
                <option value="ship">Hỗ trợ phí vận chuyển</option>
              </select>
            </div>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Giá trị (% hoặc VNĐ) *</label>
              <input id="vcVal" type="number" min="1" required value="15" class="bn-input font-mono" />
            </div>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Giảm tối đa (VNĐ) *</label>
              <input id="vcMax" type="number" min="1000" step="1000" required value="40000" class="bn-input font-mono" />
            </div>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Đơn tối thiểu (VNĐ)</label>
              <input id="vcMin" type="number" min="0" step="10000" value="100000" class="bn-input font-mono" />
            </div>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Mô tả ngắn</label>
              <input id="vcDesc" type="text" placeholder="Giảm 15% mừng Giáng Sinh" class="bn-input" />
            </div>
          </div>
          <button type="submit" class="px-5 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">+ Thêm mã giảm giá</button>
        </form>

        <div class="border border-[#E9E1D2] rounded-2xl p-5 bg-white space-y-3">
          <h3 class="text-lg font-serif">Danh sách mã đang quản lý (${state.vouchers.length})</h3>
          <div class="space-y-2">
            ${state.vouchers.map(v => `
              <div class="border border-[#E9E1D2] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${v.active ? '' : 'opacity-60'}">
                <div>
                  <span class="font-mono font-bold text-[#3A391E]">${escapeHtml(v.code)}</span>
                  <span class="bn-badge ${v.active ? 'bn-badge-ok' : 'bn-badge-outline'} ml-1.5">${v.active ? 'Đang bật' : 'Đã tắt'}</span>
                  <div class="text-[11px] text-[#6F6A40] mt-0.5">${escapeHtml(v.desc || v.label)}${v.minSubtotal ? ` • Đơn từ ${formatVND(v.minSubtotal)}` : ''}</div>
                </div>
                <div class="flex gap-1.5">
                  <button type="button" onclick="adminToggleVoucher('${escapeHtml(v.code)}')" class="px-3 py-1 border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full text-[11px]">${v.active ? 'Tắt' : 'Bật'}</button>
                  <button type="button" onclick="adminDeleteVoucher('${escapeHtml(v.code)}')" class="px-3 py-1 border border-[#EFA0A3] text-[#7D2E34] rounded-full text-[11px]">Xóa</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildAdminUsersHtml(currentAdmin) {
  const q = adminUserSearch.trim().toLowerCase();
  const list = state.users.filter(u => {
    if (adminUserRoleFilter === 'individual' && !(u.role === 'buyer' && u.buyerType !== 'business')) return false;
    if (adminUserRoleFilter === 'business' && !(u.role === 'buyer' && u.buyerType === 'business')) return false;
    if (adminUserRoleFilter === 'seller' && u.role !== 'seller') return false;
    if (adminUserRoleFilter === 'admin' && u.role !== 'admin') return false;
    if (q) {
      const hay = `${u.name} ${u.email} ${u.phone || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return `
    <div class="space-y-4 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
          ${[
            ['all', 'Tất cả'],
            ['individual', 'Cá nhân'],
            ['business', 'Doanh nghiệp B2B'],
            ['seller', 'Cửa hàng'],
            ['admin', 'Admin']
          ].map(([k, lbl]) => `
            <button type="button" onclick="adminUserRoleFilter='${k}'; renderAdminPage();" class="cat-pill shrink-0 px-3.5 py-1.5 rounded-full border ${adminUserRoleFilter === k ? 'bg-[#B7B15A] text-[#2F2E14] border-[#B7B15A] font-semibold' : 'bg-white text-[#595634] border-[#E9E1D2]'}">${lbl}</button>
          `).join('')}
        </div>
        <input type="text" value="${escapeHtml(adminUserSearch)}" id="adminUserSearchInput" oninput="handleAdminUserSearch(this.value)" placeholder="Tìm tên, email hoặc SĐT..." class="bn-input sm:w-72 py-2 rounded-full" />
      </div>

      <div class="bn-table-wrap">
        <table class="bn-table min-w-[780px]">
          <thead>
            <tr>
              <th>Tài khoản</th>
              <th>Vai trò</th>
              <th>Số điện thoại</th>
              <th>Đơn hàng</th>
              <th>Trạng thái</th>
              <th class="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(u => {
              const ordCnt = u.role === 'buyer'
                ? state.orders.filter(o => o.buyerId === u.id).length
                : (u.role === 'seller' ? state.orders.filter(o => o.items.some(i => i.shopId === u.shopId)).length : state.orders.length);
              const isSelf = u.id === currentAdmin.id;
              return `
                <tr>
                  <td>
                    <div class="font-semibold text-[#3A391E]">${escapeHtml(u.name)}</div>
                    <div class="text-[11px] font-mono text-[#6F6A40]">${escapeHtml(u.email)}</div>
                  </td>
                  <td><span class="bn-badge bn-badge-soft">${escapeHtml(getRoleLabel(u))}</span></td>
                  <td class="text-[#6F6A40] tabular-nums">${escapeHtml(u.phone || '-')}</td>
                  <td class="tabular-nums">${ordCnt}</td>
                  <td><span class="bn-badge ${u.status === 'locked' ? 'bn-badge-danger' : 'bn-badge-ok'}">${u.status === 'locked' ? 'Đã khóa' : 'Hoạt động'}</span></td>
                  <td class="text-right whitespace-nowrap space-x-1.5">
                    ${isSelf ? '<span class="text-[11px] text-[#6F6A40]">Đang đăng nhập</span>' : `
                      <button type="button" onclick="adminResetPassword('${u.id}')" class="px-2.5 py-1 border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full text-[11px]">Reset MK</button>
                      <button type="button" onclick="adminToggleUserLock('${u.id}')" class="px-2.5 py-1 rounded-full text-[11px] border ${u.status === 'locked' ? 'border-[#B7B15A] text-[#464A1B]' : 'border-[#EFA0A3] text-[#7D2E34]'}">
                        ${u.status === 'locked' ? 'Mở khóa' : 'Khóa'}
                      </button>
                    `}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function buildAdminOrdersHtml() {
  const list = state.orders.filter(o => adminOrderStepFilter === 'all' || String(o.step) === adminOrderStepFilter);
  return `
    <div class="space-y-4 text-xs">
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
        ${[
          ['all', `Tất cả (${state.orders.length})`],
          ['1', 'Đã xác nhận'],
          ['2', 'Đang chuẩn bị'],
          ['3', 'Đang giao'],
          ['4', 'Hoàn tất']
        ].map(([k, lbl]) => `
          <button type="button" onclick="adminOrderStepFilter='${k}'; renderAdminPage();" class="cat-pill shrink-0 px-3.5 py-1.5 rounded-full border ${adminOrderStepFilter === k ? 'bg-[#B7B15A] text-[#2F2E14] border-[#B7B15A] font-semibold' : 'bg-white text-[#595634] border-[#E9E1D2]'}">${lbl}</button>
        `).join('')}
      </div>

      <div class="bn-table-wrap">
        <table class="bn-table min-w-[820px]">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Người nhận / Loại</th>
              <th>GMV</th>
              <th>Hoa hồng + Phí DV</th>
              <th>Voucher</th>
              <th>Trạng thái</th>
              <th class="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(o => {
              const rev = (o.platformCommission || 0) + (o.serviceFee ?? 8000);
              return `
                <tr>
                  <td>
                    <a href="orders.html?id=${encodeURIComponent(o.id)}" class="font-mono font-semibold hover:underline">#${o.id}</a>
                    <div class="text-[10.5px] text-[#6F6A40]">${escapeHtml(o.createdAt)}</div>
                  </td>
                  <td>
                    <div class="font-medium">${escapeHtml(o.recipient)}</div>
                    <div class="text-[10.5px] text-[#6F6A40]">${o.buyerType === 'business' ? 'Doanh nghiệp B2B' : 'Cá nhân'}</div>
                  </td>
                  <td class="tabular-nums font-medium">${formatVND(o.subtotal || o.grandTotal)}</td>
                  <td class="tabular-nums text-[#464A1B] font-semibold">${formatVND(rev)}</td>
                  <td class="tabular-nums text-[#6F6A40]">${o.discount ? `-${formatVND(o.discount)} (${escapeHtml(o.voucherCode)})` : '0đ'}</td>
                  <td><span class="bn-badge ${o.step === 4 ? 'bn-badge-ok' : 'bn-badge-soft'}">${getOrderStepLabel(o.step)}</span></td>
                  <td class="text-right whitespace-nowrap space-x-1.5">
                    ${o.step < 4 ? `<button type="button" onclick="adminAdvanceOrder('${o.id}')" class="no-upper px-3 py-1 bg-[#EFA0A3] text-[#3B2022] rounded-full text-[11px]">Bước kế →</button>` : '<span class="text-[#6F6A40]">Xong</span>'}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ===== Admin Actions =====
function adminUpdateShopFee(shopId, newFee) {
  const s = SHOPS.find(x => x.id === shopId);
  if (!s) return;
  s.commissionRate = newFee;
  s.tier = getTierLabelByFee(newFee);
  saveStore();
  renderAdminPage();
  showToast(`Đã cập nhật phí sàn của ${s.name} thành ${newFee}%.`);
}

function adminToggleShopStatus(shopId) {
  const s = SHOPS.find(x => x.id === shopId);
  if (!s) return;
  s.status = s.status === 'suspended' ? 'active' : 'suspended';
  saveStore();
  renderAdminPage();
  showToast(s.status === 'suspended' ? `Đã tạm ngưng gian hàng ${s.name}.` : `Đã kích hoạt lại gian hàng ${s.name}.`);
}

function adminApprovePartnerApp(appId) {
  const app = state.partnerApplications.find(a => a.id === appId);
  if (!app || app.status !== 'pending') return;
  const feeEl = document.getElementById(`fee-${appId}`);
  const commissionRate = feeEl ? Number(feeEl.value) : 12.0;
  const slug = 'shop-' + Date.now();

  const distances = {};
  Object.keys(DISTRICTS).forEach(d => {
    distances[d] = d === app.district ? 0.9 : Number((1.8 + Math.random() * 2.6).toFixed(1));
  });

  SHOPS.push({
    id: slug,
    name: app.shopName,
    address: app.address,
    hours: app.hours,
    avatar: app.avatar,
    desc: app.desc,
    distances,
    commissionRate,
    tier: getTierLabelByFee(commissionRate),
    monthsActive: 1,
    status: 'active',
    reviews: []
  });

  state.users.unshift({
    id: 'u-seller-' + Date.now(),
    email: app.email,
    passwordHash: app.passwordHash,
    role: 'seller',
    shopId: slug,
    name: `${app.ownerName} (${app.shopName})`,
    phone: app.phone,
    status: 'active',
    createdAt: getNowDateTimeStr().split(' ')[0]
  });

  state.chatHistory[slug] = [
    { from: 'shop', time: getNowTimeStr(), text: `Chào bạn! ${app.shopName} vừa gia nhập BloomNow. Bạn cần tư vấn đặt bánh/hoa cứ nhắn tiệm nhé.` }
  ];

  app.status = 'approved';
  saveStore();
  injectHeader('admin');
  updateCartUI();
  renderAdminPage();
  showToast(`Đã duyệt "${app.shopName}" và cấp tài khoản ${app.email}.`);
}

function adminRejectPartnerApp(appId) {
  const app = state.partnerApplications.find(a => a.id === appId);
  if (!app) return;
  const reason = window.prompt('Nhập lý do từ chối hồ sơ đối tác:', 'Cần bổ sung ảnh thực tế quầy hàng và giấy phép VSATTP.');
  if (reason === null) return;
  app.status = 'rejected';
  app.rejectReason = reason.trim();
  saveStore();
  injectHeader('admin');
  renderAdminPage();
  showToast(`Đã từ chối hồ sơ "${app.shopName}".`);
}

function adminApproveB2b(userId) {
  const u = state.users.find(x => x.id === userId);
  if (!u || !u.b2bInfo) return;
  u.b2bStatus = 'approved';
  u.b2bInfo.approvedAt = getNowDateTimeStr().split(' ')[0];
  saveStore();
  injectHeader('admin');
  renderAdminPage();
  showToast(`Đã duyệt tài khoản B2B cho ${u.b2bInfo.companyName}.`);
}

function adminRejectB2b(userId) {
  const u = state.users.find(x => x.id === userId);
  if (!u || !u.b2bInfo) return;
  const reason = window.prompt('Nhập lý do từ chối hồ sơ B2B:', 'Mã số thuế chưa khớp với tên pháp nhân.');
  if (reason === null) return;
  u.b2bStatus = 'rejected';
  u.b2bInfo.rejectReason = reason.trim();
  saveStore();
  injectHeader('admin');
  renderAdminPage();
  showToast('Đã từ chối yêu cầu xác thực B2B.');
}

function adminApproveProduct(prodId) {
  const p = PRODUCTS.find(x => x.id === prodId);
  if (!p) return;
  p.approvalStatus = 'approved';
  p.isHidden = false;
  p.rejectReason = '';
  p.timestamp = `Vừa duyệt ${getNowTimeStr()}`;
  saveStore();
  injectHeader('admin');
  renderAdminPage();
  showToast(`Đã duyệt đăng bán "${p.name}".`);
}

function adminRejectProduct(prodId) {
  const p = PRODUCTS.find(x => x.id === prodId);
  if (!p) return;
  const reason = window.prompt('Nhập lý do từ chối sản phẩm:', 'Giá niêm yết hoặc mô tả quy cách chưa đầy đủ.');
  if (reason === null) return;
  p.approvalStatus = 'rejected';
  p.rejectReason = reason.trim();
  saveStore();
  injectHeader('admin');
  renderAdminPage();
  showToast(`Đã từ chối "${p.name}".`);
}

function adminToggleProductHidden(prodId) {
  const p = PRODUCTS.find(x => x.id === prodId);
  if (!p) return;
  p.isHidden = !p.isHidden;
  saveStore();
  renderAdminPage();
  showToast(p.isHidden ? `Đã ẩn "${p.name}" khỏi sàn.` : `Đã mở hiển thị "${p.name}".`);
}

function openAdminPriceModal(prodId) {
  const p = PRODUCTS.find(x => x.id === prodId);
  if (!p) return;
  adminEditProdId = prodId;
  document.getElementById('apProdName').textContent = `${p.name} (${p.sku})`;
  document.getElementById('apPrice').value = p.price;
  document.getElementById('apFloorPct').value = p.ticker ? (p.ticker.floorPct || 72) : 72;
  document.getElementById('apStock').value = p.stock;
  document.getElementById('adminPriceModal').classList.remove('hidden');
}

function closeAdminPriceModal() {
  document.getElementById('adminPriceModal').classList.add('hidden');
  adminEditProdId = null;
}

function saveAdminPriceEdit(e) {
  e.preventDefault();
  const p = PRODUCTS.find(x => x.id === adminEditProdId);
  if (!p) return;
  const newPrice = Math.max(10000, Number(document.getElementById('apPrice').value));
  const floorPct = Math.max(40, Math.min(95, Number(document.getElementById('apFloorPct').value) || 72)) / 100;
  p.price = newPrice;
  p.basePrice = newPrice;
  p.stock = Math.max(0, Number(document.getElementById('apStock').value));
  p.lastEditedByAdminAt = getNowTimeStr();
  initProductEnhancements(p, p.ticker ? p.ticker.curve : 'heat', floorPct);
  saveStore();
  closeAdminPriceModal();
  renderAdminPage();
  showToast(`Đã cập nhật giá bán "${p.name}" thành ${formatVND(newPrice)}.`);
}

function saveAdminPricingConfig(e) {
  e.preventDefault();
  const cfg = getPricingConfig();
  ['heat', 'chilled', 'floral'].forEach(key => {
    cfg.curves[key].intervalMin = Math.max(1, Number(document.getElementById(`cfg-${key}-min`).value));
    cfg.curves[key].stepPct = Math.max(0.5, Number(document.getElementById(`cfg-${key}-pct`).value));
    cfg.curves[key].defaultFloorPct = Math.max(40, Math.min(95, Number(document.getElementById(`cfg-${key}-floor`).value)));
  });
  cfg.reboundFreezeMin = Math.max(1, Number(document.getElementById('cfg-freeze').value));
  cfg.platformServiceFee = Math.max(0, Number(document.getElementById('cfg-service-fee').value));
  reapplyPricingConfigToProducts();
  saveStore();
  showToast('Đã lưu công thức trượt giá và áp dụng cho toàn sàn.');
}

function adminAddVoucher(e) {
  e.preventDefault();
  const code = document.getElementById('vcCode').value.trim().toUpperCase().replace(/\s+/g, '');
  if (!code) return;
  if (state.vouchers.some(v => v.code === code)) {
    showToast('Mã giảm giá này đã tồn tại.');
    return;
  }
  const type = document.getElementById('vcType').value;
  const val = Number(document.getElementById('vcVal').value);
  const max = Number(document.getElementById('vcMax').value);
  const minSubtotal = Number(document.getElementById('vcMin').value) || 0;
  const label = type === 'percent' ? `${code} (-${val}%)` : `${code} (-${Math.round(val / 1000)}k)`;
  const desc = document.getElementById('vcDesc').value.trim() || label;

  state.vouchers.unshift({ code, label, type, val, max, minSubtotal, active: true, desc });
  saveStore();
  updateCartUI();
  renderAdminPage();
  showToast(`Đã tạo mã giảm giá ${code}.`);
}

function adminToggleVoucher(code) {
  const v = state.vouchers.find(x => x.code === code);
  if (!v) return;
  v.active = !v.active;
  saveStore();
  updateCartUI();
  renderAdminPage();
}

function adminDeleteVoucher(code) {
  state.vouchers = state.vouchers.filter(x => x.code !== code);
  if (state.voucher && state.voucher.code === code) state.voucher = null;
  saveStore();
  updateCartUI();
  renderAdminPage();
  showToast(`Đã xóa mã ${code}.`);
}

function adminToggleUserLock(userId) {
  const u = state.users.find(x => x.id === userId);
  if (!u || u.id === state.currentUserId) return;
  u.status = u.status === 'locked' ? 'active' : 'locked';
  saveStore();
  renderAdminPage();
  showToast(u.status === 'locked' ? `Đã khóa tài khoản ${u.email}.` : `Đã mở khóa tài khoản ${u.email}.`);
}

function adminResetPassword(userId) {
  const u = state.users.find(x => x.id === userId);
  if (!u) return;
  u.passwordHash = '123456';
  saveStore();
  showToast(`Đã đặt lại mật khẩu của ${u.email} thành "123456".`);
}

function adminAdvanceOrder(orderId) {
  const o = state.orders.find(x => x.id === orderId);
  if (!o || o.step >= 4) return;
  o.step++;
  saveStore();
  renderAdminPage();
  showToast(`Đơn #${o.id} chuyển sang: ${getOrderStepLabel(o.step)}.`);
}

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('admin');
  activeAdminTab = getQueryParam('tab') || 'overview';
  renderAdminPage();
});

function handleAdminProdSearch(val) {
  adminProdSearch = val;
  renderAdminPage();
  const el = document.getElementById('adminProdSearchInput');
  if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
}

function handleAdminUserSearch(val) {
  adminUserSearch = val;
  renderAdminPage();
  const el = document.getElementById('adminUserSearchInput');
  if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
}
