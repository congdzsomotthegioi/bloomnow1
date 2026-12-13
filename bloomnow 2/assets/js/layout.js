// =========================================================================
// BLOOMNOW V2 - SHARED LAYOUT SHELL (HEADER, AUTH MENU, FOOTER & OVERLAYS)
// =========================================================================
function initBloomLayout(activePage) {
  loadStore();
  injectHeader(activePage);
  injectFooter();
  injectGlobalOverlays(activePage);
  syncLocationUI();
  updateCartUI();
  updateLimitOrderBadges();
  startFreshnessDecayEngine();

  document.addEventListener('click', (e) => {
    const locPop = document.getElementById('locationPopover');
    if (locPop && !e.target.closest('#locTriggerBtn') && !e.target.closest('#locationPopover')) {
      locPop.classList.add('hidden');
    }
    const userPop = document.getElementById('userMenuPopover');
    if (userPop && !e.target.closest('#userMenuBtn') && !e.target.closest('#userMenuPopover')) {
      userPop.classList.add('hidden');
    }
  });
}

function toggleUserMenuPopover(force) {
  const pop = document.getElementById('userMenuPopover');
  if (!pop) return;
  if (force === false) pop.classList.add('hidden');
  else pop.classList.toggle('hidden');
}

function buildAuthHeaderControlHtml(activePage) {
  const user = getCurrentUser();
  if (!user) {
    const cur = getCurrentPageRelativeUrl();
    const loginHref = cur.startsWith('login.html') ? 'login.html' : `login.html?next=${encodeURIComponent(cur)}`;
    return `
      <a href="${loginHref}" class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#3A391E] bg-white hover:bg-[#FFE8E7] border ${activePage === 'login' ? 'border-[#B7B15A]' : 'border-[#E9E1D2]'} rounded-full transition-colors whitespace-nowrap">
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"/>
        </svg>
        <span>Đăng nhập</span>
      </a>
    `;
  }

  let displayLabel = user.name.split(' ').slice(-2).join(' ');
  let badgeNum = 0;
  let menuLinks = '';

  if (user.role === 'admin') {
    const pend = getAdminPendingCount();
    displayLabel = 'Admin';
    badgeNum = pend.total;
    menuLinks = `
      <a href="admin.html" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7] font-medium">Bảng điều khiển Admin</a>
      <a href="admin.html?tab=approvals" class="flex items-center justify-between px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">
        <span>Duyệt đối tác &amp; B2B</span>
        ${(pend.apps + pend.b2b) > 0 ? `<span class="bn-badge bn-badge-dark">${pend.apps + pend.b2b}</span>` : ''}
      </a>
      <a href="admin.html?tab=products" class="flex items-center justify-between px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">
        <span>Duyệt sản phẩm &amp; giá</span>
        ${pend.prods > 0 ? `<span class="bn-badge bn-badge-dark">${pend.prods}</span>` : ''}
      </a>
      <a href="admin.html?tab=pricing" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">Công thức giảm giá &amp; Voucher</a>
      <a href="admin.html?tab=users" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">Quản lý tài khoản</a>
    `;
  } else if (user.role === 'seller') {
    const shop = getShop(user.shopId);
    displayLabel = shop ? shop.name : 'Cửa hàng';
    const openOrders = state.orders.filter(o => o.step < 4 && o.items.some(i => i.shopId === user.shopId)).length;
    badgeNum = openOrders;
    menuLinks = `
      <a href="seller.html" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7] font-medium">Tổng quan &amp; Lợi nhuận</a>
      <a href="seller.html?tab=products" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">Sản phẩm của tiệm</a>
      <a href="seller.html?tab=orders" class="flex items-center justify-between px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">
        <span>Đơn hàng của tiệm</span>
        ${openOrders > 0 ? `<span class="bn-badge bn-badge-dark">${openOrders}</span>` : ''}
      </a>
      <a href="store.html?id=${encodeURIComponent(user.shopId)}" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">Xem trang tiệm công khai</a>
    `;
  } else {
    const myOrdersCnt = state.orders.filter(o => o.buyerId === user.id).length;
    badgeNum = state.orders.filter(o => o.buyerId === user.id && o.step < 4).length;
    menuLinks = `
      <a href="account.html" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7] font-medium">Hồ sơ tài khoản</a>
      <a href="orders.html" class="flex items-center justify-between px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">
        <span>Đơn hàng của tôi</span>
        <span class="text-[11px] text-[#6F6A40] tabular-nums">${myOrdersCnt}</span>
      </a>
      <a href="ticker.html#limit-orders" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">Sổ lệnh chờ tự khớp</a>
      <a href="account.html?tab=b2b" class="block px-3.5 py-2 rounded-lg hover:bg-[#FFE8E7]">Hồ sơ Doanh nghiệp &amp; VAT</a>
    `;
  }

  const portalActive = ['account', 'seller', 'admin', 'orders'].includes(activePage);
  const initial = (displayLabel || 'U').trim().charAt(0).toUpperCase();

  return `
    <div class="relative">
      <button id="userMenuBtn" type="button" onclick="toggleUserMenuPopover()" class="no-upper inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 text-xs font-semibold text-[#3A391E] bg-white hover:bg-[#FFE8E7] border ${portalActive ? 'border-[#B7B15A]' : 'border-[#E9E1D2]'} rounded-full transition-colors max-w-[175px]">
        <span class="w-6 h-6 rounded-full bg-[#B7B15A] text-[#2F2E14] text-[10px] font-bold flex items-center justify-center shrink-0">${escapeHtml(initial)}</span>
        <span class="truncate hidden sm:inline">${escapeHtml(displayLabel)}</span>
        ${badgeNum > 0 ? `<span class="inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[10px] font-bold bg-[#EBEBBF] text-[#3A391E] rounded-full tabular-nums shrink-0">${badgeNum}</span>` : ''}
        <svg class="w-3 h-3 text-[#6F6A40] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5"/></svg>
      </button>

      <div id="userMenuPopover" class="hidden absolute right-0 mt-2.5 w-64 bg-white border border-[#E9E1D2] rounded-2xl shadow-float p-2 z-50 text-xs modal-panel">
        <div class="px-3.5 py-2.5 border-b border-[#F3ECE0] mb-1">
          <div class="font-semibold text-[#3A391E] truncate">${escapeHtml(user.name)}</div>
          <div class="text-[11px] text-[#6F6A40] truncate">${escapeHtml(user.email)}</div>
          <div class="mt-1.5"><span class="bn-badge bn-badge-soft">${escapeHtml(getRoleLabel(user))}</span></div>
        </div>
        <div class="space-y-0.5 text-[#3A391E]">
          ${menuLinks}
        </div>
        <div class="border-t border-[#F3ECE0] mt-1.5 pt-1.5">
          <button type="button" onclick="logoutUser('index.html')" class="w-full text-left px-3.5 py-2 rounded-lg text-[#7D2E34] hover:bg-[#FFE8E7] font-medium">
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  `;
}

function injectHeader(activePage) {
  const mount = document.getElementById('app-header');
  if (!mount) return;

  const user = getCurrentUser();
  const navItems = [
    { key: 'explore', label: 'Thực đơn', href: 'explore.html' },
    { key: 'ticker',  label: 'Sàn trượt giá', href: 'ticker.html', withLimitBadge: true },
    { key: 'studio',  label: 'Tự thiết kế', href: 'studio.html' }
  ];

  if (user && user.role === 'admin') {
    navItems.push({ key: 'admin', label: 'Quản trị sàn', href: 'admin.html' });
  } else if (user && user.role === 'seller') {
    navItems.push({ key: 'seller', label: 'Quản lý tiệm', href: 'seller.html' });
  } else {
    navItems.push({ key: 'partner', label: 'Đối tác & B2B', href: 'partner.html' });
  }

  const distOptions = Object.entries(DISTRICTS).map(([val, info]) =>
    `<option value="${val}" ${val === state.district ? 'selected' : ''}>${info.name}</option>`
  ).join('');

  mount.innerHTML = `
    <header class="sticky top-0 z-40 bg-[#FFFAF4]/95 backdrop-blur-xl border-b border-[#E9E1D2] transition-all">
      <div class="max-w-7xl mx-auto px-3.5 sm:px-6">
        <div class="h-[70px] flex items-center justify-between gap-3">

          <!-- Left: Brand + Location Dropdown -->
          <div class="flex items-center gap-3 sm:gap-5 min-w-0">
            <a href="index.html" class="group flex items-center gap-2.5 shrink-0">
              <div class="leading-none">
                <div class="text-lg sm:text-xl font-serif text-[#3A391E]">
                  <span class="lf-brand">BloomNow</span>
                </div>
                <div class="text-[10px] font-medium tracking-wide uppercase text-[#6F6A40] mt-0.5 hidden sm:block">Atelier Hoa &amp; Bánh</div>
              </div>
            </a>

            <div class="relative min-w-0">
              <button id="locTriggerBtn" type="button" onclick="toggleLocationPopover()" class="group flex items-center gap-2 py-1.5 px-3 rounded-full bg-white hover:bg-[#FFE8E7]/70 border border-[#E9E1D2] hover:border-[#B7B15A]/50 transition-all text-left max-w-[155px] sm:max-w-[225px]">
                <span class="w-5 h-5 rounded-full bg-[#FFE8E7] text-[#843E43] flex items-center justify-center shrink-0">
                  <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"/>
                  </svg>
                </span>
                <div class="min-w-0 leading-tight">
                  <div class="text-[10px] text-[#6F6A40] hidden md:block">Giao quanh bạn</div>
                  <div class="text-xs font-semibold text-[#3A391E] flex items-center gap-1 truncate">
                    <span id="headerLocationText" class="truncate"></span>
                    <svg class="w-3 h-3 text-[#6F6A40] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5"/></svg>
                  </div>
                </div>
              </button>

              <div id="locationPopover" class="hidden absolute left-0 mt-2.5 w-72 sm:w-80 bg-white border border-[#E9E1D2] rounded-2xl shadow-float p-4 z-50 space-y-3.5 modal-panel">
                <div class="flex items-center justify-between pb-2 border-b border-[#F3ECE0]">
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-[#B7B15A]"></span>
                    <span class="text-xs font-semibold text-[#3A391E]">Vị trí nhận hàng (TP.HCM)</span>
                  </div>
                  <button type="button" onclick="toggleLocationPopover(false)" class="p-1 rounded-lg text-[#6F6A40] hover:text-[#3A391E]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
                  </button>
                </div>
                <div>
                  <label class="block text-[11px] font-medium text-[#6F6A40] mb-1.5">Quận / Thành phố</label>
                  <select id="districtSelect" onchange="applyLocationChange(false)" class="bn-input text-xs font-semibold">
                    ${distOptions}
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-medium text-[#6F6A40] mb-1.5">Địa chỉ chi tiết (số nhà, tên đường)</label>
                  <input id="streetAddressInput" type="text" value="${escapeHtml(state.street)}" placeholder="Nhập địa chỉ nhận hàng..." class="bn-input text-xs" />
                </div>
                <button type="button" onclick="applyLocationChange(true)" class="w-full py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-xl transition-colors">
                  Cập nhật khoảng cách &amp; ETA
                </button>
              </div>
            </div>
          </div>

          <!-- Center: Primary Page Navigation -->
          <nav aria-label="Điều hướng chính" class="hidden lg:flex items-center gap-7">
            ${navItems.map(item => `
              <a href="${item.href}" class="nav-link inline-flex items-center gap-1.5 ${activePage === item.key ? 'active' : ''}">
                <span>${item.label}</span>
                ${item.withLimitBadge ? `<span data-limit-badge data-hide-zero="true" class="hidden inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[10px] font-bold bg-[#B7B15A] text-[#2F2E14] rounded-full tabular-nums">0</span>` : ''}
              </a>
            `).join('')}
          </nav>

          <!-- Right: Search + Account + Cart -->
          <div class="flex items-center gap-2 shrink-0">
            <a href="explore.html#search" title="Tìm kiếm sản phẩm" aria-label="Tìm kiếm" class="inline-flex items-center justify-center w-9 h-9 text-[#3A391E] bg-white hover:bg-[#FFE8E7] border border-[#E9E1D2] rounded-full transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7.5"/><path stroke-linecap="round" d="m20.5 20.5-4.1-4.1"/>
              </svg>
            </a>

            ${buildAuthHeaderControlHtml(activePage)}

            <button type="button" onclick="openCartDrawer()" class="inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full transition-colors">
              <svg class="w-3.5 h-3.5 text-[#5C2B2E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"/>
              </svg>
              <span class="hidden md:inline">Giỏ hàng</span>
              <span id="cartCountBadge" class="inline-flex items-center justify-center min-w-[19px] h-[19px] px-1 text-[10px] font-bold bg-[#FFFAF4] text-[#3B2022] rounded-full tabular-nums">0</span>
            </button>
          </div>
        </div>

        <!-- Mobile Horizontal Sub-Nav -->
        <nav aria-label="Điều hướng di động" class="lg:hidden pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          ${navItems.map(item => `
            <a href="${item.href}" class="shrink-0 px-3 py-1.5 rounded-full border transition-colors ${activePage === item.key ? 'bg-[#B7B15A] text-[#2F2E14] border-[#B7B15A] font-semibold' : 'bg-white text-[#595634] border-[#E9E1D2]'}">
              ${item.label}
            </a>
          `).join('')}
          ${user && user.role === 'buyer' ? `
            <a href="orders.html" class="shrink-0 px-3 py-1.5 rounded-full border transition-colors ${activePage === 'orders' ? 'bg-[#B7B15A] text-[#2F2E14] border-[#B7B15A] font-semibold' : 'bg-white text-[#595634] border-[#E9E1D2]'}">
              Đơn hàng
            </a>
          ` : ''}
        </nav>
      </div>
    </header>
  `;
}

function injectFooter() {
  const mount = document.getElementById('app-footer');
  if (!mount) return;

  mount.innerHTML = `
    <footer class="bg-[#FFFAF4] text-[#3A391E] pt-14 pb-28 lg:pb-12 border-t border-[#E9E1D2] mt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10">
          <div class="lg:col-span-4 space-y-5 pr-0 lg:pr-6">
            <div class="space-y-1.5">
              <a href="index.html" class="inline-block text-2xl font-serif text-[#3A391E]"><span class="lf-brand">BloomNow</span></a>
              <div class="text-sm font-semibold text-[#3A391E]">Freshness Together</div>
            </div>

            <div class="text-[12.5px] leading-relaxed text-[#595634] space-y-1">
              <p class="font-medium text-[#3A391E]">Công ty TNHH BloomNow Việt Nam</p>
              <p>Địa chỉ: Số 15 D5, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, Việt Nam.</p>
              <p>Mã số doanh nghiệp: 0XXXXXXXXXXX do Sở Kế Hoạch và Đầu Tư TP. Hồ Chí Minh cấp lần đầu ngày 01 tháng 01 năm 2026</p>
              <p>Đại diện pháp luật: Võ Đức Chí Công</p>
              <p>Chức vụ: Giám đốc Điều hành</p>
            </div>

            <div class="pt-1">
              <button type="button" onclick="resetDemoData()" class="text-[11px] font-medium text-[#6F6A40] hover:text-[#3A391E] underline underline-offset-4">
                Khôi phục dữ liệu mẫu ban đầu
              </button>
            </div>
          </div>

          <div class="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-8 text-[12.5px]">
            <div class="space-y-3">
              <h4>Khám phá</h4>
              <ul class="space-y-2.5 text-[#595634]">
                <li><a href="index.html" class="hover:text-[#3A391E]">Trang chủ</a></li>
                <li><a href="explore.html" class="hover:text-[#3A391E]">Tất cả mẻ mới</a></li>
                <li><a href="explore.html?cat=banh-me" class="hover:text-[#3A391E]">Bánh ra lò theo mẻ</a></li>
                <li><a href="explore.html?cat=hoa-nghe-thuat" class="hover:text-[#3A391E]">Hoa nghệ thuật</a></li>
                <li><a href="explore.html?cat=uu-dai" class="hover:text-[#3A391E]">Ưu đãi cuối ngày</a></li>
              </ul>
            </div>

            <div class="space-y-3">
              <h4>Tính năng</h4>
              <ul class="space-y-2.5 text-[#595634]">
                <li><a href="studio.html?mode=flower" class="hover:text-[#3A391E]">Tự thiết kế hoa</a></li>
                <li><a href="studio.html?mode=cake" class="hover:text-[#3A391E]">Tự dựng bánh kem</a></li>
                <li><a href="ticker.html" class="hover:text-[#3A391E]">Sàn trượt giá Live</a></li>
                <li><a href="ticker.html#limit-orders" class="hover:text-[#3A391E]">Sổ lệnh chờ</a></li>
                <li><a href="orders.html" class="hover:text-[#3A391E]">Theo dõi đơn hàng</a></li>
              </ul>
            </div>

            <div class="space-y-3">
              <h4>Tài khoản</h4>
              <ul class="space-y-2.5 text-[#595634]">
                <li><a href="login.html" class="hover:text-[#3A391E]">Đăng nhập</a></li>
                <li><a href="login.html?tab=register" class="hover:text-[#3A391E]">Đăng ký người mua</a></li>
                <li><a href="login.html?tab=register&type=business" class="hover:text-[#3A391E]">Đăng ký Doanh nghiệp</a></li>
                <li><a href="account.html" class="hover:text-[#3A391E]">Trang cá nhân</a></li>
              </ul>
            </div>

            <div class="space-y-3">
              <h4>Cổng quản trị</h4>
              <ul class="space-y-2.5 text-[#595634]">
                <li><a href="partner.html" class="hover:text-[#3A391E]">Chính sách đối tác</a></li>
                <li><a href="login.html?tab=partner" class="hover:text-[#3A391E]">Mở gian hàng mới</a></li>
                <li><a href="seller.html" class="hover:text-[#3A391E]">Seller Portal</a></li>
                <li><a href="admin.html" class="hover:text-[#3A391E]">Admin Portal</a></li>
              </ul>
            </div>

            <div class="space-y-3">
              <h4>Hỗ trợ</h4>
              <ul class="space-y-2.5 text-[#595634]">
                <li><button type="button" onclick="openChatModal()" class="hover:text-[#3A391E]">Chat trực tiếp tiệm</button></li>
                <li><button type="button" onclick="openCartDrawer()" class="hover:text-[#3A391E]">Giỏ hàng</button></li>
                <li><a href="checkout.html" class="hover:text-[#3A391E]">Thanh toán Soft-Lock</a></li>
                <li><span class="text-[#3A391E] font-semibold">Hotline: 1900 638 824</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div class="pt-5 border-t border-[#E9E1D2] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11.5px] text-[#6F6A40]">
          <span>© 2026 BloomNow Vietnam. Hyperlocal Artisan Bakery &amp; Floral Marketplace.</span>
          <div class="flex items-center gap-4">
            <a href="#" onclick="showToast('Điều khoản sử dụng và chính sách hoàn hủy BloomNow'); return false;" class="hover:text-[#3A391E]">Điều khoản dịch vụ</a>
            <span>•</span>
            <a href="#" onclick="showToast('Chính sách bảo mật dữ liệu khách hàng'); return false;" class="hover:text-[#3A391E]">Chính sách bảo mật</a>
          </div>
        </div>
      </div>
      <div class="lf-wm" aria-hidden="true"><p>Freshness Together</p><div>BLOOMNOW</div></div>
    </footer>
  `;
}

function injectGlobalOverlays(activePage) {
  const mount = document.getElementById('app-overlays');
  if (!mount) return;

  const hideMobileCart = ['checkout', 'login', 'admin', 'seller'].includes(activePage);
  const hideChatBtn = ['login', 'admin', 'seller'].includes(activePage);

  mount.innerHTML = `
    ${hideChatBtn ? '' : `
      <button type="button" onclick="openChatModal()" class="no-upper fixed ${hideMobileCart ? 'bottom-5' : 'bottom-20'} lg:bottom-6 right-4 lg:right-6 z-30 inline-flex items-center gap-2.5 pl-3.5 pr-4 py-3 bg-[#97B3C2] hover:bg-[#84A3B4] text-[#1F313B] text-xs font-semibold rounded-full shadow-float border border-[#7E9DAF] transition-all">
        <span class="relative flex h-5 w-5 items-center justify-center rounded-full bg-[#FFFAF4]/45">
          <svg class="w-3.5 h-3.5 text-[#1F313B]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"/>
          </svg>
          <span class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#EBEBBF] ring-2 ring-[#97B3C2]"></span>
        </span>
        <span>Chat với cửa hàng</span>
      </button>
    `}

    ${hideMobileCart ? '' : `
      <div class="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFAF4]/95 backdrop-blur-lg border-t border-[#E9E1D2] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <div class="text-[11px] text-[#6F6A40]" id="mobileCartSub">0 sản phẩm</div>
          <div class="text-base font-bold text-[#3A391E] tabular-nums" id="mobileCartTotal">0đ</div>
        </div>
        <button type="button" onclick="openCartDrawer()" class="px-5 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">
          Mở giỏ hàng →
        </button>
      </div>
    `}

    <!-- Slide-Over Cart Drawer -->
    <div id="cartOverlay" class="hidden fixed inset-0 z-50 bg-[#3A391E]/38 backdrop-blur-sm" onclick="closeCartDrawer()"></div>
    <aside id="cartDrawer" class="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FFFAF4] shadow-2xl border-l border-[#E9E1D2] transform translate-x-full transition-transform duration-300 flex flex-col">
      <div class="px-5 py-4 bg-white border-b border-[#E9E1D2] flex items-center justify-between">
        <div>
          <h3 class="text-lg font-serif text-[#3A391E]">Giỏ hàng của bạn</h3>
          <p id="cartHeaderSub" class="text-xs text-[#6F6A40]">0 sản phẩm</p>
        </div>
        <button type="button" onclick="closeCartDrawer()" class="w-8 h-8 flex items-center justify-center text-[#6F6A40] hover:text-[#3A391E] border border-[#E9E1D2] rounded-full">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-5 space-y-5">
        <div id="cartItemsList" class="space-y-3"></div>

        <div id="cartCrossSellBox" class="hidden bg-white border border-[#E9E1D2] rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-[#3A391E]">Gợi ý hoàn thiện món quà</span>
            <span class="text-[10px] font-semibold text-[#3A391E] bg-[#EBEBBF] px-2.5 py-0.5 rounded-full">Thêm 1 chạm</span>
          </div>
          <div id="cartCrossSellList" class="space-y-2"></div>
        </div>

        <div id="cartVoucherSection" class="hidden bg-white border border-dashed border-[#EFA0A3] rounded-2xl p-4 space-y-2.5">
          <label class="block text-xs font-semibold text-[#3A391E]">Mã giảm giá đang áp dụng</label>
          <div class="flex gap-2">
            <input id="cartVoucherInput" type="text" placeholder="Nhập mã giảm giá..." class="flex-1 px-3 py-2 text-xs font-mono uppercase bg-[#FFFAF4] border border-[#E9E1D2] rounded-xl focus:outline-none focus:border-[#B7B15A]" />
            <button type="button" onclick="applyVoucherFromInput('cartVoucherInput')" class="px-4 py-2 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-xl">Áp dụng</button>
          </div>
          <div id="cartVoucherChips" class="flex flex-wrap gap-1.5 pt-0.5"></div>
          <p id="cartVoucherStatus" class="hidden text-[11px] font-medium"></p>
        </div>
      </div>

      <div id="cartFooter" class="hidden border-t border-[#E9E1D2] p-5 bg-white space-y-3.5">
        <div class="space-y-1.5 text-xs">
          <div class="flex justify-between text-[#6F6A40]">
            <span>Tạm tính</span>
            <span id="cartSubtotalVal" class="font-semibold text-[#3A391E] tabular-nums">0đ</span>
          </div>
          <div id="cartDiscountRow" class="hidden flex justify-between text-[#3A391E] font-semibold">
            <span id="cartDiscountLabel">Giảm giá</span>
            <span id="cartDiscountVal" class="tabular-nums">-0đ</span>
          </div>
          <div class="flex justify-between items-baseline text-sm font-bold text-[#3A391E] pt-2.5 border-t border-[#F3ECE0]">
            <span>Tạm tính sau ưu đãi</span>
            <span id="cartEstTotalVal" class="text-lg font-serif tabular-nums">0đ</span>
          </div>
        </div>
        <a href="checkout.html" class="block text-center w-full py-3.5 text-xs uppercase tracking-wider font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full transition-colors">
          Thanh toán • Khóa mẫu 10 phút
        </a>
      </div>
    </aside>

    <!-- Direct Store Chat Modal -->
    <div id="chatModal" class="hidden fixed inset-0 z-50 bg-[#3A391E]/42 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="bg-[#FFFAF4] w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl shadow-float border border-[#E9E1D2] flex flex-col h-[84vh] sm:h-[620px] overflow-hidden modal-panel">
        <div class="px-5 py-4 bg-[#97B3C2] text-[#1F313B] flex items-center justify-between gap-3">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 text-[11px] text-[#283E4A] font-medium">
              <span class="w-2 h-2 rounded-full bg-[#EBEBBF] live-dot"></span>
              <span>Chat trực tiếp với tiệm (Đặt thiết kế riêng / Duyệt mẫu)</span>
            </div>
            <select id="chatShopSelect" onchange="switchChatShop(this.value)" class="mt-1.5 w-full bg-[#FFFAF4]/50 text-[#1F313B] text-xs font-semibold px-3 py-2 rounded-xl border border-[#1F313B]/20 focus:outline-none cursor-pointer"></select>
          </div>
          <button type="button" onclick="closeChatModal()" class="w-8 h-8 flex items-center justify-center text-[#1F313B] hover:bg-[#FFFAF4]/75 bg-[#FFFAF4]/45 rounded-full">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="px-4 py-3 bg-[#FFE8E7] border-b border-[#E9E1D2] flex items-center justify-between gap-2.5 text-xs">
          <div class="min-w-0">
            <div class="font-semibold text-[#3A391E]">Đặt bánh vẽ hoặc bó hoa theo ảnh riêng?</div>
            <div class="text-[11px] text-[#6F6A40]">Tiệm chụp ảnh duyệt mẫu trước khi giao</div>
          </div>
          <button type="button" onclick="createCustomDepositOrder()" class="shrink-0 px-3.5 py-2 font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">
            Tạo đơn (Cọc 50%)
          </button>
        </div>

        <div id="chatMessagesContainer" class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[#FFFAF4] text-xs"></div>

        <form onsubmit="sendChatMessage(event)" class="p-3.5 bg-white border-t border-[#E9E1D2] space-y-2.5">
          <div id="chatImagePreviewWrap" class="hidden flex items-center gap-2.5 bg-[#FFE8E7] p-2.5 rounded-xl border border-[#E9E1D2]">
            <img id="chatImagePreview" src="" alt="Ảnh mẫu" class="w-12 h-12 rounded-lg object-cover border border-[#E9E1D2]" />
            <div class="text-[11px] text-[#6F6A40] flex-1">Ảnh mẫu tham khảo đã sẵn sàng gửi</div>
            <button type="button" onclick="clearChatImage()" class="text-xs font-semibold text-[#3A391E] px-2">Bỏ</button>
          </div>
          <div class="flex items-center gap-2">
            <label title="Tải ảnh mẫu thiết kế" class="cursor-pointer w-10 h-10 flex items-center justify-center bg-[#FFFAF4] hover:bg-[#FFE8E7] border border-[#E9E1D2] rounded-full text-[#3A391E] shrink-0">
              <input id="chatImageInput" type="file" accept="image/*" onchange="handleChatImageUpload(event)" class="hidden" />
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Z"/>
              </svg>
            </label>
            <input id="chatTextInput" type="text" placeholder="Nhắn tông màu hoa, vị bánh hoặc gửi ảnh mẫu..." class="flex-1 px-4 py-2.5 text-xs bg-[#FFFAF4] border border-[#E9E1D2] rounded-full focus:outline-none focus:border-[#B7B15A]" />
            <button type="submit" class="px-4 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full shrink-0">Gửi</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Quick Limit Order Modal -->
    <div id="limitOrderModal" class="hidden fixed inset-0 z-50 bg-[#3A391E]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div class="bg-[#FFFAF4] rounded-3xl max-w-lg w-full shadow-float border border-[#E9E1D2] my-auto overflow-hidden modal-panel">
        <div class="px-5 py-4 bg-[#97B3C2] text-[#1F313B] flex items-center justify-between">
          <div>
            <span class="text-[10px] uppercase tracking-widest text-[#283E4A] font-semibold">Sàn Trượt Giá Nhiệt Độ</span>
            <h3 class="text-base font-serif mt-0.5 text-[#1F313B]">Đặt Lệnh Chờ Tự Khớp (Limit Order)</h3>
          </div>
          <button type="button" onclick="closeLimitOrderModal()" class="w-8 h-8 flex items-center justify-center text-[#1F313B] hover:bg-[#FFFAF4]/75 bg-[#FFFAF4]/45 rounded-full">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div id="limitOrderModalBody" class="p-5 text-xs space-y-4"></div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div id="toastEl" class="hidden fixed top-20 right-4 z-[70] bg-[#3A391E] text-[#FFFAF4] text-xs font-medium px-4 py-3 rounded-2xl shadow-float border border-[#B7B15A]/45 flex items-center gap-2.5 max-w-xs modal-panel">
      <span class="w-2 h-2 rounded-full bg-[#EFA0A3] shrink-0"></span>
      <span id="toastMsg"></span>
    </div>
  `;
}

// Location handlers
function toggleLocationPopover(force) {
  const pop = document.getElementById('locationPopover');
  if (!pop) return;
  if (force === false) pop.classList.add('hidden');
  else pop.classList.toggle('hidden');
}

function syncLocationUI() {
  const el = document.getElementById('headerLocationText');
  if (el) el.textContent = `${DISTRICTS[state.district].short} • ${state.street}`;
  const distSel = document.getElementById('districtSelect');
  if (distSel) distSel.value = state.district;
  const streetEl = document.getElementById('streetAddressInput');
  if (streetEl) streetEl.value = state.street;
}

function applyLocationChange(closeAfter) {
  const newDist = document.getElementById('districtSelect').value;
  const streetEl = document.getElementById('streetAddressInput');
  if (newDist !== state.district) {
    state.district = newDist;
    streetEl.value = DISTRICTS[newDist].defaultStreet;
  }
  state.street = streetEl.value.trim() || DISTRICTS[state.district].defaultStreet;
  saveStore();
  syncLocationUI();

  if (typeof window.onBloomLocationChange === 'function') window.onBloomLocationChange();
  if (closeAfter) {
    toggleLocationPopover(false);
    showToast(`Đã cập nhật khoảng cách & ETA quanh ${DISTRICTS[state.district].short}`);
  }
}

// Cart Drawer UI
function openCartDrawer() {
  document.getElementById('cartOverlay')?.classList.remove('hidden');
  document.getElementById('cartDrawer')?.classList.remove('translate-x-full');
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  document.getElementById('cartOverlay')?.classList.add('hidden');
  document.getElementById('cartDrawer')?.classList.add('translate-x-full');
  document.body.style.overflow = '';
}

function updateCartUI() {
  const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const disc = state.voucher && state.voucher.type !== 'ship' ? calculateDiscount(subtotal, 0) : 0;

  const badge = document.getElementById('cartCountBadge');
  if (badge) badge.textContent = totalQty;
  const subEl = document.getElementById('cartHeaderSub');
  if (subEl) subEl.textContent = `${totalQty} sản phẩm`;
  const mSub = document.getElementById('mobileCartSub');
  if (mSub) mSub.textContent = `${totalQty} sản phẩm`;
  const mTot = document.getElementById('mobileCartTotal');
  if (mTot) mTot.textContent = formatVND(Math.max(0, subtotal - disc));

  const listEl = document.getElementById('cartItemsList');
  const footer = document.getElementById('cartFooter');
  const voucherSec = document.getElementById('cartVoucherSection');
  const crossBox = document.getElementById('cartCrossSellBox');
  if (!listEl) return;

  const chipsEl = document.getElementById('cartVoucherChips');
  if (chipsEl) chipsEl.innerHTML = renderVoucherChipsHtml();

  if (state.cart.length === 0) {
    listEl.innerHTML = `
      <div class="py-12 text-center space-y-3 bg-white border border-[#E9E1D2] rounded-2xl p-6">
        <p class="text-base font-serif text-[#3A391E]">Giỏ hàng đang trống</p>
        <p class="text-xs text-[#6F6A40]">Chọn một mẻ bánh nóng hoặc bó hoa tươi gần bạn nhé.</p>
        <a href="explore.html" onclick="closeCartDrawer()" class="inline-block px-5 py-2 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Xem thực đơn</a>
      </div>
    `;
    footer.classList.add('hidden');
    voucherSec.classList.add('hidden');
    crossBox.classList.add('hidden');
    return;
  }

  footer.classList.remove('hidden');
  voucherSec.classList.remove('hidden');

  if (state.voucher) {
    const inp = document.getElementById('cartVoucherInput');
    if (inp && !inp.value) inp.value = state.voucher.code;
  }

  listEl.innerHTML = state.cart.map((item, idx) => `
    <div class="flex gap-3.5 p-3.5 bg-white border border-[#E9E1D2] rounded-2xl">
      <img src="${item.image}" alt="${escapeHtml(item.name)}" onerror="fallbackImg(this, '${item.sku}')" class="w-16 h-16 rounded-xl object-cover border border-[#E9E1D2] shrink-0" />
      <div class="flex-1 min-w-0">
        <div class="text-[10px] font-mono text-[#6F6A40] tabular-nums">SKU: ${item.sku}${item.fromLimitOrder ? ' • <strong class="text-[#3A391E]">Khớp lệnh chờ</strong>' : ''}</div>
        <div class="text-xs font-semibold text-[#3A391E] line-clamp-2 mt-0.5">${escapeHtml(item.name)}</div>
        ${item.customSummary ? `<div class="text-[10px] text-[#6F6A40] mt-1 leading-snug line-clamp-2">${escapeHtml(item.customSummary)}</div>` : ''}
        <div class="flex items-center justify-between mt-2.5">
          <span class="text-xs font-bold text-[#3A391E] tabular-nums">${formatVND(item.price * item.qty)}</span>
          <div class="inline-flex items-center border border-[#E9E1D2] rounded-full p-0.5">
            <button type="button" onclick="updateCartQty(${idx}, -1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#6F6A40] hover:text-[#3A391E]">-</button>
            <span class="px-2.5 text-xs font-bold tabular-nums">${item.qty}</span>
            <button type="button" onclick="updateCartQty(${idx}, 1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#6F6A40] hover:text-[#3A391E]">+</button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  const recs = getContextualCrossSells();
  if (recs.length) {
    crossBox.classList.remove('hidden');
    document.getElementById('cartCrossSellList').innerHTML = recs.map(r => `
      <div class="flex items-center justify-between gap-2 border border-[#E9E1D2] rounded-xl p-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <img src="${r.image}" alt="${escapeHtml(r.name)}" onerror="fallbackImg(this, 'Add')" class="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#E9E1D2]" />
          <div class="min-w-0">
            <div class="text-xs font-medium text-[#3A391E] truncate">${escapeHtml(r.name)}</div>
            <div class="text-[11px] font-semibold text-[#3A391E] tabular-nums">${formatVND(r.price)}</div>
          </div>
        </div>
        <button type="button" onclick="addCrossSellToCart('${r.id}')" class="shrink-0 px-3 py-1 text-[11px] font-semibold bg-white hover:bg-[#EFA0A3] hover:text-[#3B2022] hover:border-[#EFA0A3] border border-[#E9E1D2] rounded-full transition-colors">+ Thêm</button>
      </div>
    `).join('');
  } else {
    crossBox.classList.add('hidden');
  }

  document.getElementById('cartSubtotalVal').textContent = formatVND(subtotal);
  const discRow = document.getElementById('cartDiscountRow');
  if (disc > 0) {
    discRow.classList.remove('hidden');
    document.getElementById('cartDiscountLabel').textContent = `Mã ${state.voucher.code}`;
    document.getElementById('cartDiscountVal').textContent = `-${formatVND(disc)}`;
  } else {
    discRow.classList.add('hidden');
  }
  document.getElementById('cartEstTotalVal').textContent = formatVND(Math.max(0, subtotal - disc));
}

// Direct Store Chat Modal
function openChatModal(shopId, prefillText) {
  const activeShops = SHOPS.filter(s => s.status !== 'suspended');
  if (shopId) state.activeChatShopId = shopId;
  if (!activeShops.some(s => s.id === state.activeChatShopId) && activeShops[0]) {
    state.activeChatShopId = activeShops[0].id;
  }
  const sel = document.getElementById('chatShopSelect');
  if (sel) {
    sel.innerHTML = activeShops.map(s =>
      `<option value="${s.id}" class="text-[#3A391E] bg-white" ${s.id === state.activeChatShopId ? 'selected' : ''}>${escapeHtml(s.name)} (${getShopKm(s.id)} km)</option>`
    ).join('');
  }
  if (prefillText) {
    const inp = document.getElementById('chatTextInput');
    if (inp) inp.value = prefillText;
  }
  renderChatMessages();
  document.getElementById('chatModal')?.classList.remove('hidden');
}

function closeChatModal() {
  document.getElementById('chatModal')?.classList.add('hidden');
}

function switchChatShop(shopId) {
  state.activeChatShopId = shopId;
  saveStore();
  renderChatMessages();
}

function handleChatImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    state.pendingChatImg = ev.target.result;
    document.getElementById('chatImagePreview').src = state.pendingChatImg;
    document.getElementById('chatImagePreviewWrap').classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

function clearChatImage() {
  state.pendingChatImg = null;
  const inp = document.getElementById('chatImageInput');
  if (inp) inp.value = '';
  document.getElementById('chatImagePreviewWrap')?.classList.add('hidden');
}

function renderChatMessages() {
  const msgs = state.chatHistory[state.activeChatShopId] || [];
  const box = document.getElementById('chatMessagesContainer');
  if (!box) return;
  box.innerHTML = msgs.length ? msgs.map(m => `
    <div class="flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}">
      <div class="max-w-[82%] rounded-2xl px-4 py-2.5 space-y-1.5 ${m.from === 'user' ? 'bg-[#C8DBE4] text-[#1F313B] rounded-br-sm' : 'bg-[#FFFAF4] border border-[#E9E1D2] text-[#3A391E] rounded-bl-sm'}">
        ${m.img ? `<img src="${m.img}" alt="Ảnh mẫu khách gửi" class="max-w-[200px] rounded-xl border border-[#97B3C2]/40" />` : ''}
        ${m.text ? `<p class="leading-relaxed">${escapeHtml(m.text)}</p>` : ''}
        <div class="text-[10px] opacity-60 text-right">${m.time}</div>
      </div>
    </div>
  `).join('') : `<div class="text-center text-[#6F6A40] py-10">Gửi tin nhắn hoặc ảnh mẫu để bắt đầu trao đổi với cửa hàng.</div>`;
  box.scrollTop = box.scrollHeight;
}

function sendChatMessage(e) {
  e.preventDefault();
  const input = document.getElementById('chatTextInput');
  const text = input.value.trim();
  const img = state.pendingChatImg;
  if (!text && !img) return;

  const shopId = state.activeChatShopId;
  if (!state.chatHistory[shopId]) state.chatHistory[shopId] = [];
  state.chatHistory[shopId].push({ from: 'user', time: getNowTimeStr(), text, img });
  saveStore();

  input.value = '';
  clearChatImage();
  renderChatMessages();

  const shop = getShop(shopId);
  setTimeout(() => {
    const reply = img
      ? `${shop.name} đã nhận được ảnh mẫu của bạn. Mẫu này tiệm làm chuẩn tông trong 90 phút, giá dự kiến 480.000đ. Bạn có thể bấm nút "Tạo đơn (Cọc 50%)" ngay phía trên để khóa lịch.`
      : `${shop.name} đã nhận yêu cầu của bạn. Tiệm có thể tùy chỉnh theo đúng ý bạn và gửi ảnh thành phẩm trước khi giao. Bạn bấm nút đặt cọc 50% ở trên để lên đơn nhanh nhé.`;
    state.chatHistory[shopId].push({ from: 'shop', time: getNowTimeStr(), text: reply });
    saveStore();
    if (state.activeChatShopId === shopId) renderChatMessages();
  }, 600);
}

function createCustomDepositOrder() {
  const shop = getShop(state.activeChatShopId);
  const customSku = 'BN-CUSTOM-' + Math.floor(10 + Math.random() * 89);
  state.cart.push({
    id: 'custom-' + Date.now(),
    sku: customSku,
    name: `Đơn đặt thiết kế riêng theo mẫu (${shop.name})`,
    price: 480000,
    costPrice: 260000,
    shopId: shop.id,
    category: 'custom',
    image: shop.avatar,
    qty: 1,
    isCustom: true,
    maxStock: 1
  });
  saveStore();
  window.location.href = 'checkout.html?deposit=1';
}

// Quick Limit Order Modal (requires buyer login)
function openLimitOrderModal(productId) {
  const body = document.getElementById('limitOrderModalBody');
  const modal = document.getElementById('limitOrderModal');
  if (!body || !modal) return;

  const user = getCurrentUser();
  if (!user) {
    const nextUrl = encodeURIComponent(getCurrentPageRelativeUrl());
    body.innerHTML = `
      <div class="py-4 text-center space-y-3">
        <p class="text-lg font-serif text-[#3A391E]">Đăng nhập để đặt lệnh chờ</p>
        <p class="text-xs text-[#6F6A40] leading-relaxed">Lệnh chờ tự khớp được gắn trực tiếp với tài khoản người mua để hệ thống khóa hàng đúng chủ khi giá chạm mục tiêu.</p>
        <div class="flex justify-center gap-2.5 pt-2">
          <button type="button" onclick="closeLimitOrderModal()" class="px-4 py-2 text-xs border border-[#E9E1D2] rounded-full">Để sau</button>
          <a href="login.html?next=${nextUrl}" class="px-5 py-2 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Đăng nhập ngay</a>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    return;
  }

  if (user.role !== 'buyer') {
    body.innerHTML = `
      <div class="py-4 text-center space-y-3">
        <p class="text-lg font-serif text-[#3A391E]">Dành cho tài khoản Người mua</p>
        <p class="text-xs text-[#6F6A40] leading-relaxed">Bạn đang đăng nhập với vai trò <strong>${escapeHtml(getRoleLabel(user))}</strong>. Hãy chuyển sang tài khoản cá nhân hoặc doanh nghiệp để đặt lệnh chờ.</p>
        <div class="flex justify-center gap-2.5 pt-2">
          <button type="button" onclick="closeLimitOrderModal()" class="px-4 py-2 text-xs border border-[#E9E1D2] rounded-full">Đóng</button>
          <button type="button" onclick="logoutUser('login.html?next=${encodeURIComponent(getCurrentPageRelativeUrl())}')" class="px-5 py-2 text-xs bg-[#EFA0A3] text-[#3B2022] rounded-full">Đổi tài khoản</button>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    return;
  }

  const p = PRODUCTS.find(x => x.id === productId);
  if (!p || !p.ticker || p.stock <= 0 || !isProductPublic(p)) return;
  const tk = p.ticker;
  const minBid = Math.max(20000, Math.floor((p.basePrice * 0.55) / tk.roundTo) * tk.roundTo);
  const maxBid = Math.max(minBid, p.price - tk.roundTo);
  const suggestedBid = Math.max(minBid, p.price - tk.stepAmount);

  body.innerHTML = `
    <div class="flex gap-3 border border-[#E9E1D2] rounded-2xl p-3">
      <img src="${p.images[0]}" alt="${escapeHtml(p.name)}" onerror="fallbackImg(this, '${p.sku}')" class="w-16 h-16 rounded-xl object-cover border border-[#E9E1D2] shrink-0" />
      <div class="min-w-0 flex-1">
        <div class="text-[10px] font-semibold uppercase tracking-wider text-[#6F6A40]">${tk.curveLabel} • ${tk.curveNote}</div>
        <div class="font-semibold text-[#3A391E] line-clamp-2 mt-0.5">${escapeHtml(p.name)}</div>
        <div class="text-[11px] mt-1">Giá hiện tại: <strong class="tabular-nums">${formatVND(p.price)}</strong> • Tồn kho: <strong>${p.stock} ${p.unit}</strong></div>
      </div>
    </div>

    <form onsubmit="submitLimitOrder(event, '${p.id}')" class="space-y-4">
      <div class="border border-[#E9E1D2] rounded-2xl p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <label class="font-semibold text-[#3A391E]">Mức giá bạn muốn tự động chốt:</label>
          <span id="loTargetDisplay" class="text-base font-bold font-mono tabular-nums">${formatVND(suggestedBid)}</span>
        </div>
        <input id="loTargetRange" type="range" min="${minBid}" max="${maxBid}" step="${tk.roundTo}" value="${suggestedBid}" oninput="document.getElementById('loTargetDisplay').textContent = formatVND(Number(this.value))" class="w-full accent-[#B7B15A]" />
        <div class="flex justify-between text-[10px] text-[#6F6A40] font-mono tabular-nums">
          <span>${formatVND(minBid)}</span>
          <span>Nhịp kế tiếp: ${formatVND(Math.max(minBid, p.price - tk.stepAmount))}</span>
          <span>${formatVND(maxBid)}</span>
        </div>
      </div>

      <div class="bg-[#FFE8E7] border border-[#E9E1D2] rounded-xl p-3 text-[11px] text-[#4D4A2B] space-y-1">
        <div class="font-semibold text-[#3A391E]">Lưu ý về Giá Sàn Mù và tranh mua</div>
        <p>• Đang có <strong>${tk.competingBids} khách hàng khác</strong> theo dõi sản phẩm này. Nếu có người chốt trước, giá sẽ đóng băng ${getPricingConfig().reboundFreezeMin} phút và bật ngược.</p>
        <p>• Tiệm cài đặt Giá Sàn Mù (ẩn). Nếu đặt dưới mức bảo toàn, lệnh sẽ không khớp.</p>
      </div>

      <div class="flex gap-2">
        <button type="button" onclick="closeLimitOrderModal()" class="flex-1 py-2.5 font-semibold text-[#3A391E] bg-white border border-[#E9E1D2] rounded-full">Hủy</button>
        <button type="submit" class="flex-1 py-2.5 font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">Đặt lệnh chờ</button>
      </div>
    </form>
  `;
  modal.classList.remove('hidden');
}

function closeLimitOrderModal() {
  document.getElementById('limitOrderModal')?.classList.add('hidden');
}

function submitLimitOrder(e, productId) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user || user.role !== 'buyer') return;
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  const targetPrice = Number(document.getElementById('loTargetRange').value);

  state.limitOrders.unshift({
    id: 'LO-' + Math.floor(1000 + Math.random() * 8999),
    buyerId: user.id,
    buyerName: user.name,
    productId: p.id,
    sku: p.sku,
    name: p.name,
    image: p.images[0],
    targetPrice,
    createdAt: getNowTimeStr(),
    status: 'active',
    matchedPrice: null
  });
  p.ticker.competingBids++;

  saveStore();
  updateLimitOrderBadges();
  closeLimitOrderModal();
  if (typeof window.onBloomTickerUpdate === 'function') window.onBloomTickerUpdate();
  showToast(`Đã đặt lệnh chờ "${p.name}" ở giá ${formatVND(targetPrice)}.`);
}
