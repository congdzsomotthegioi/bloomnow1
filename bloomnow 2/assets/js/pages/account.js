let activeAccountTab = 'profile';

function switchAccountTab(tab, skipUrl = false) {
  const valid = ['profile', 'orders', 'limits', 'b2b'].includes(tab) ? tab : 'profile';
  activeAccountTab = valid;
  if (!skipUrl) window.history.replaceState(null, '', `account.html?tab=${valid}`);
  renderAccountPage();
}

function renderAccountPage() {
  if (!renderRoleGuardView('accountPageRoot', ['buyer'], 'Tài khoản Người mua')) return;
  const user = getCurrentUser();
  const myOrders = state.orders.filter(o => o.buyerId === user.id);
  const totalSpent = myOrders.reduce((s, o) => s + (o.grandTotal || 0), 0);
  const myLimits = state.limitOrders.filter(o => o.buyerId === user.id);
  const activeLimits = myLimits.filter(o => o.status === 'active').length;

  let b2bBadge = '<span class="bn-badge bn-badge-outline">Tài khoản cá nhân</span>';
  if (user.buyerType === 'business') {
    if (user.b2bStatus === 'approved') b2bBadge = '<span class="bn-badge bn-badge-ok">Doanh nghiệp B2B đã xác thực</span>';
    else if (user.b2bStatus === 'pending') b2bBadge = '<span class="bn-badge bn-badge-warn">B2B đang chờ Admin duyệt</span>';
    else if (user.b2bStatus === 'rejected') b2bBadge = '<span class="bn-badge bn-badge-danger">Hồ sơ B2B bị từ chối</span>';
  }

  let tabContent = '';
  if (activeAccountTab === 'profile') {
    tabContent = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onsubmit="saveBuyerProfile(event)" class="lg:col-span-7 border border-[#E9E1D2] rounded-2xl p-6 bg-white space-y-4 text-xs">
          <h2 class="text-xl font-serif text-[#3A391E]">Thông tin giao hàng mặc định</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Họ và tên *</label>
              <input id="accName" type="text" required value="${escapeHtml(user.name)}" class="bn-input" />
            </div>
            <div>
              <label class="block text-[11px] text-[#6F6A40] mb-1">Số điện thoại</label>
              <input id="accPhone" type="tel" value="${escapeHtml(user.phone || '')}" class="bn-input" />
            </div>
          </div>
          <div>
            <label class="block text-[11px] text-[#6F6A40] mb-1">Email đăng nhập</label>
            <input type="email" disabled value="${escapeHtml(user.email)}" class="bn-input bg-[#FFF6F2] text-[#6F6A40] cursor-not-allowed" />
          </div>
          <div>
            <label class="block text-[11px] text-[#6F6A40] mb-1">Địa chỉ nhận hàng mặc định</label>
            <input id="accAddress" type="text" value="${escapeHtml(user.address || '')}" class="bn-input" />
          </div>
          <div class="pt-1">
            <button type="submit" class="px-6 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">Lưu thay đổi</button>
          </div>
        </form>

        <form onsubmit="changeBuyerPassword(event)" class="lg:col-span-5 border border-[#E9E1D2] rounded-2xl p-6 bg-white space-y-4 text-xs">
          <h2 class="text-xl font-serif text-[#3A391E]">Đổi mật khẩu</h2>
          <div>
            <label class="block text-[11px] text-[#6F6A40] mb-1">Mật khẩu hiện tại *</label>
            <input id="accOldPass" type="password" required class="bn-input" />
          </div>
          <div>
            <label class="block text-[11px] text-[#6F6A40] mb-1">Mật khẩu mới (tối thiểu 6 ký tự) *</label>
            <input id="accNewPass" type="password" required minlength="6" class="bn-input" />
          </div>
          <div>
            <label class="block text-[11px] text-[#6F6A40] mb-1">Xác nhận mật khẩu mới *</label>
            <input id="accConfirmPass" type="password" required minlength="6" class="bn-input" />
          </div>
          <div class="pt-1">
            <button type="submit" class="no-upper px-5 py-2.5 text-xs font-medium border border-[#B7B15A] text-[#3A391E] hover:bg-[#EFA0A3] hover:text-[#3B2022] hover:border-[#EFA0A3] rounded-full transition-colors">Cập nhật mật khẩu</button>
          </div>
        </form>
      </div>
    `;
  } else if (activeAccountTab === 'orders') {
    tabContent = myOrders.length ? `
      <div class="bn-table-wrap">
        <table class="bn-table min-w-[700px]">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Ngày đặt</th>
              <th>Sản phẩm</th>
              <th>Tổng cộng</th>
              <th>Trạng thái</th>
              <th class="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            ${myOrders.map(o => `
              <tr>
                <td class="font-mono font-semibold text-[#3A391E]">#${o.id}</td>
                <td class="text-[#6F6A40] whitespace-nowrap">${escapeHtml(o.createdAt)}</td>
                <td>
                  <div class="text-[#3A391E] font-medium">${escapeHtml(o.items[0]?.name || '')}</div>
                  ${o.items.length > 1 ? `<div class="text-[11px] text-[#6F6A40]">và ${o.items.length - 1} sản phẩm khác</div>` : ''}
                </td>
                <td class="font-semibold tabular-nums whitespace-nowrap">${formatVND(o.grandTotal)}</td>
                <td><span class="bn-badge ${o.step === 4 ? 'bn-badge-ok' : 'bn-badge-soft'}">${getOrderStepLabel(o.step)}</span></td>
                <td class="text-right whitespace-nowrap">
                  <a href="orders.html?id=${encodeURIComponent(o.id)}" class="text-xs font-semibold text-[#3A391E] underline underline-offset-4">
                    ${o.step === 4 && !o.reviewed ? 'Xem & đánh giá' : 'Theo dõi →'}
                  </a>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : `
      <div class="border border-[#E9E1D2] rounded-2xl p-12 text-center space-y-3 bg-white">
        <p class="text-lg font-serif">Bạn chưa có đơn hàng nào</p>
        <a href="explore.html" class="inline-block px-5 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Khám phá thực đơn</a>
      </div>
    `;
  } else if (activeAccountTab === 'limits') {
    tabContent = myLimits.length ? `
      <div class="space-y-3">
        ${myLimits.map(o => {
          const p = PRODUCTS.find(x => x.id === o.productId);
          return `
            <div class="border border-[#E9E1D2] rounded-2xl p-4 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
              <div class="flex items-center gap-3 min-w-0">
                <img src="${o.image}" alt="${escapeHtml(o.name)}" class="w-12 h-12 rounded-xl object-cover border border-[#E9E1D2]" />
                <div class="min-w-0">
                  <div class="font-semibold text-[#3A391E] truncate">${escapeHtml(o.name)}</div>
                  <div class="text-[11px] text-[#6F6A40] tabular-nums">Đặt mục tiêu: <strong class="text-[#3A391E]">${formatVND(o.targetPrice)}</strong> • Giá hiện tại: ${formatVND(p ? p.price : o.targetPrice)}</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="bn-badge ${o.status === 'matched' ? 'bn-badge-ok' : 'bn-badge-soft'}">${o.status === 'matched' ? 'Đã khớp' : (o.status === 'missed' ? 'Hết hàng' : 'Đang rình')}</span>
                ${o.status === 'active' ? `<button type="button" onclick="cancelLimitOrder('${o.id}')" class="no-upper px-3 py-1 border border-[#E9E1D2] rounded-full text-[11px] hover:border-[#B7B15A]">Hủy</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
        <div class="pt-1">
          <a href="ticker.html" class="text-xs font-semibold underline underline-offset-4">Mở Sàn Trượt Giá Live →</a>
        </div>
      </div>
    ` : `
      <div class="border border-[#E9E1D2] rounded-2xl p-12 text-center space-y-3 bg-white">
        <p class="text-lg font-serif">Chưa có lệnh chờ tự khớp</p>
        <p class="text-xs text-[#6F6A40]">Cài mức giá mục tiêu trên Sàn Trượt Giá để tự động thêm vào giỏ khi chạm giá.</p>
        <a href="ticker.html" class="inline-block px-5 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Mở Sàn Trượt Giá</a>
      </div>
    `;
  } else {
    const info = user.b2bInfo || {};
    const bizOrders = myOrders.filter(o => o.companyName);
    tabContent = `
      <div class="space-y-6">
        ${user.b2bStatus === 'approved' ? `
          <div class="border border-[#E9E1D2] rounded-2xl p-6 bg-white space-y-4 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="bn-badge bn-badge-ok">Đã xác thực doanh nghiệp</span>
                <h2 class="text-2xl font-serif text-[#3A391E] mt-2">${escapeHtml(info.companyName)}</h2>
              </div>
              <span class="text-[11px] text-[#6F6A40]">Duyệt ngày: ${escapeHtml(info.approvedAt || info.submittedAt || '')}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#F3ECE0]">
              <div><div class="text-[11px] text-[#6F6A40]">Mã số thuế</div><div class="font-mono font-semibold mt-0.5">${escapeHtml(info.taxCode)}</div></div>
              <div><div class="text-[11px] text-[#6F6A40]">Email nhận hóa đơn VAT</div><div class="font-medium mt-0.5">${escapeHtml(info.invoiceEmail)}</div></div>
              <div><div class="text-[11px] text-[#6F6A40]">Chữ ký số CA</div><div class="font-medium mt-0.5">${escapeHtml(info.certType)}</div></div>
            </div>
          </div>

          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xl font-serif">Bảng kê hóa đơn VAT tập trung</h3>
              <button type="button" onclick="showToast('Đã gửi bản tổng hợp hóa đơn PDF/XML tới ${escapeHtml(info.invoiceEmail)} (Mô phỏng).')" class="no-upper px-4 py-2 text-xs font-medium border border-[#B7B15A] rounded-full hover:bg-[#EFA0A3] hover:text-[#3B2022] hover:border-[#EFA0A3] transition-colors">
                Gửi bảng kê VAT qua email
              </button>
            </div>
            ${bizOrders.length ? `
              <div class="bn-table-wrap">
                <table class="bn-table min-w-[600px]">
                  <thead><tr><th>Mã đơn</th><th>Ngày</th><th>Giá trị trước thuế</th><th>VAT 8% (ước tính)</th><th>Tổng thanh toán</th></tr></thead>
                  <tbody>
                    ${bizOrders.map(o => {
                      const preTax = Math.round(o.grandTotal / 1.08);
                      const vat = o.grandTotal - preTax;
                      return `<tr>
                        <td class="font-mono font-semibold">#${o.id}</td>
                        <td class="text-[#6F6A40]">${escapeHtml(o.createdAt)}</td>
                        <td class="tabular-nums">${formatVND(preTax)}</td>
                        <td class="tabular-nums">${formatVND(vat)}</td>
                        <td class="font-semibold tabular-nums">${formatVND(o.grandTotal)}</td>
                      </tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<p class="text-xs text-[#6F6A40] border border-[#E9E1D2] rounded-2xl p-6">Chưa có đơn hàng doanh nghiệp nào được ghi nhận.</p>'}
          </div>
        ` : `
          <form onsubmit="submitBuyerB2bUpgrade(event)" class="border border-[#E9E1D2] rounded-2xl p-6 bg-white space-y-4 text-xs max-w-2xl">
            <div>
              ${b2bBadge}
              <h2 class="text-2xl font-serif text-[#3A391E] mt-2">${user.b2bStatus === 'pending' ? 'Hồ sơ B2B đang chờ Admin xác thực' : 'Đăng ký xuất hóa đơn Doanh nghiệp (B2B)'}</h2>
              <p class="text-[#6F6A40] mt-1">Sau khi được quản trị viên duyệt, các đơn hàng mới sẽ tự động gắn thông tin công ty để tổng hợp hóa đơn VAT cuối tháng.</p>
              ${user.b2bStatus === 'rejected' && info.rejectReason ? `<p class="mt-2 text-[#7D2E34] bg-[#FFE8E7] border border-[#EFA0A3] px-3 py-2 rounded-lg">Lý do từ chối: ${escapeHtml(info.rejectReason)}</p>` : ''}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-[11px] text-[#6F6A40] mb-1">Tên doanh nghiệp *</label>
                <input id="upCompName" type="text" required value="${escapeHtml(info.companyName || '')}" class="bn-input" placeholder="Công ty TNHH..." />
              </div>
              <div>
                <label class="block text-[11px] text-[#6F6A40] mb-1">Mã số thuế (MST) *</label>
                <input id="upTaxCode" type="text" required value="${escapeHtml(info.taxCode || '')}" class="bn-input font-mono" placeholder="0318492710" />
              </div>
              <div>
                <label class="block text-[11px] text-[#6F6A40] mb-1">Email nhận hóa đơn VAT *</label>
                <input id="upInvEmail" type="email" required value="${escapeHtml(info.invoiceEmail || user.email)}" class="bn-input" />
              </div>
              <div>
                <label class="block text-[11px] text-[#6F6A40] mb-1">Phương thức chữ ký số</label>
                <select id="upCertType" class="bn-input">
                  <option ${info.certType === 'USB Token (VNPT-CA / Viettel-CA)' ? 'selected' : ''}>USB Token (VNPT-CA / Viettel-CA)</option>
                  <option ${info.certType === 'Chữ ký số từ xa (Remote Signing)' ? 'selected' : ''}>Chữ ký số từ xa (Remote Signing)</option>
                  <option ${info.certType === 'Đăng ký cấp mới khi ký hợp đồng' ? 'selected' : ''}>Đăng ký cấp mới khi ký hợp đồng</option>
                </select>
              </div>
            </div>
            <button type="submit" class="px-6 py-2.5 text-xs font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full">
              ${user.b2bStatus === 'pending' ? 'Cập nhật lại hồ sơ B2B' : 'Gửi yêu cầu xác thực B2B'}
            </button>
          </form>
        `}
      </div>
    `;
  }

  document.getElementById('accountPageRoot').innerHTML = `
    <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div class="space-y-1.5">
        <div class="flex flex-wrap items-center gap-2">${b2bBadge}<span class="text-[11px] text-[#6F6A40]">Thành viên từ ${escapeHtml(user.createdAt || '2026')}</span></div>
        <h1 class="text-3xl sm:text-4xl font-serif text-[#3A391E]">${escapeHtml(user.name)}</h1>
        <p class="text-xs text-[#6F6A40]">${escapeHtml(user.email)}</p>
      </div>
      <div class="flex items-center gap-2">
        <a href="explore.html" class="px-4 py-2 text-xs font-medium border border-[#E9E1D2] hover:border-[#B7B15A] rounded-full">Tiếp tục mua sắm</a>
        <button type="button" onclick="logoutUser('index.html')" class="no-upper px-4 py-2 text-xs font-medium text-[#7D2E34] border border-[#EFA0A3] hover:bg-[#FFE8E7] rounded-full">Đăng xuất</button>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div class="bn-kpi">
        <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Tổng đơn đã đặt</div>
        <div class="text-2xl font-serif mt-1 tabular-nums">${myOrders.length} đơn</div>
      </div>
      <div class="bn-kpi">
        <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Tổng chi tiêu</div>
        <div class="text-2xl font-serif mt-1 tabular-nums">${formatVND(totalSpent)}</div>
      </div>
      <div class="bn-kpi">
        <div class="text-[11px] uppercase tracking-wider text-[#6F6A40]">Lệnh chờ đang hoạt động</div>
        <div class="text-2xl font-serif mt-1 tabular-nums">${activeLimits} lệnh</div>
      </div>
    </div>

    <div class="flex gap-6 border-b border-[#E9E1D2] overflow-x-auto no-scrollbar mb-6">
      <button type="button" onclick="switchAccountTab('profile')" class="bn-tab-btn ${activeAccountTab === 'profile' ? 'active' : ''}">Hồ sơ cá nhân</button>
      <button type="button" onclick="switchAccountTab('orders')" class="bn-tab-btn ${activeAccountTab === 'orders' ? 'active' : ''}">Đơn hàng (${myOrders.length})</button>
      <button type="button" onclick="switchAccountTab('limits')" class="bn-tab-btn ${activeAccountTab === 'limits' ? 'active' : ''}">Lệnh chờ (${myLimits.length})</button>
      <button type="button" onclick="switchAccountTab('b2b')" class="bn-tab-btn ${activeAccountTab === 'b2b' ? 'active' : ''}">Doanh nghiệp &amp; VAT</button>
    </div>

    ${tabContent}
  `;
}

function saveBuyerProfile(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;
  user.name = document.getElementById('accName').value.trim();
  user.phone = document.getElementById('accPhone').value.trim();
  user.address = document.getElementById('accAddress').value.trim();
  saveStore();
  injectHeader('account');
  updateCartUI();
  renderAccountPage();
  showToast('Đã cập nhật thông tin hồ sơ.');
}

function changeBuyerPassword(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;
  const oldP = document.getElementById('accOldPass').value;
  const newP = document.getElementById('accNewPass').value;
  const cfP = document.getElementById('accConfirmPass').value;
  if (user.passwordHash !== oldP) {
    showToast('Mật khẩu hiện tại chưa chính xác.');
    return;
  }
  if (newP !== cfP) {
    showToast('Mật khẩu xác nhận không khớp.');
    return;
  }
  user.passwordHash = newP;
  saveStore();
  e.target.reset();
  showToast('Đã đổi mật khẩu thành công.');
}

function submitBuyerB2bUpgrade(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;
  user.buyerType = 'business';
  user.b2bStatus = 'pending';
  user.b2bInfo = {
    companyName: document.getElementById('upCompName').value.trim(),
    taxCode: document.getElementById('upTaxCode').value.trim(),
    invoiceEmail: document.getElementById('upInvEmail').value.trim(),
    certType: document.getElementById('upCertType').value,
    submittedAt: getNowDateTimeStr()
  };
  saveStore();
  renderAccountPage();
  showToast('Đã gửi hồ sơ Doanh nghiệp B2B chờ Admin duyệt.');
}

window.onBloomTickerUpdate = renderAccountPage;

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('account');
  activeAccountTab = getQueryParam('tab') || 'profile';
  if (getQueryParam('welcome') === '1') {
    showToast('Đăng ký tài khoản thành công. Chào mừng bạn đến với BloomNow.');
  }
  renderAccountPage();
});
