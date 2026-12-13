let softLockInterval = null;
let softLockExpired = false;

function initSoftLock(forceReset = false) {
  clearInterval(softLockInterval);
  const now = Date.now();
  if (forceReset || !state.softLockExpiresAt || state.softLockExpiresAt <= now) {
    state.softLockExpiresAt = now + 10 * 60 * 1000;
    saveStore();
  }
  softLockExpired = false;
  document.getElementById('softLockBanner').classList.remove('hidden');
  document.getElementById('softLockExpiredView').classList.add('hidden');
  document.getElementById('checkoutForm').classList.remove('hidden');
  updateSoftLockTick();
  softLockInterval = setInterval(updateSoftLockTick, 1000);
}

function updateSoftLockTick() {
  const remainSec = Math.ceil(((state.softLockExpiresAt || 0) - Date.now()) / 1000);
  if (remainSec <= 0) {
    simulateSoftLockExpire();
    return;
  }
  const timerEl = document.getElementById('softLockTimerText');
  if (timerEl) timerEl.textContent = formatCountdownMMSS(remainSec);
  const skuEl = document.getElementById('softLockSkuList');
  if (skuEl) skuEl.textContent = state.cart.map(c => `${c.sku} (×${c.qty})`).join(', ');
}

function simulateSoftLockExpire() {
  clearInterval(softLockInterval);
  softLockExpired = true;
  state.softLockExpiresAt = null;
  saveStore();
  document.getElementById('softLockBanner').classList.add('hidden');
  document.getElementById('checkoutForm').classList.add('hidden');
  document.getElementById('softLockExpiredView').classList.remove('hidden');
  showToast('Đã hết 10 phút giữ mẫu. Tồn kho Soft-Lock đã được nhả.');
}

function reAcquireSoftLock() {
  initSoftLock(true);
  recalculateCheckout();
  showToast('Đã khóa lại tồn kho trong 10 phút.');
}

function onScheduleTypeChange() {
  const val = document.querySelector('input[name="scheduleType"]:checked').value;
  document.getElementById('todaySlotWrap').classList.toggle('hidden', val !== 'today-slot');
  document.getElementById('futureDateWrap').classList.toggle('hidden', val !== 'future');
}

function updateCharCounters() {
  document.getElementById('cardNoteCounter').textContent = `${document.getElementById('ckCardNote').value.length}/150`;
  document.getElementById('cakeNoteCounter').textContent = `${document.getElementById('ckCakeNote').value.length}/40`;
}

function updatePaymentChannelUI() {
  const ch = document.querySelector('input[name="payChannel"]:checked').value;
  const titles = {
    vietqr: 'Quét mã VietQR | Vietcombank TP.HCM',
    momo: 'Quét mã thanh toán Ví MoMo | BloomNow VN',
    zalopay: 'Quét mã thanh toán Ví ZaloPay | BloomNow VN'
  };
  document.getElementById('payChannelTitle').textContent = titles[ch];
}

function recalculateCheckout() {
  const authView = document.getElementById('checkoutAuthView');
  const emptyView = document.getElementById('checkoutEmptyView');
  const activeWrap = document.getElementById('checkoutActiveWrap');
  const user = getCurrentUser();

  if (state.cart.length === 0) {
    clearInterval(softLockInterval);
    authView.classList.add('hidden');
    emptyView.classList.remove('hidden');
    activeWrap.classList.add('hidden');
    return;
  }

  const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
  if (!user) {
    clearInterval(softLockInterval);
    emptyView.classList.add('hidden');
    activeWrap.classList.add('hidden');
    authView.classList.remove('hidden');
    authView.innerHTML = `
      <p class="text-[11px] uppercase tracking-[0.14em] text-[#6F6A40]">Yêu cầu tài khoản người mua</p>
      <h2 class="text-2xl font-serif text-[#3A391E]">Đăng nhập để khóa mẫu 10 phút và thanh toán</h2>
      <p class="text-xs text-[#6F6A40] max-w-md mx-auto leading-relaxed">
        Giỏ hàng của bạn hiện có <strong class="text-[#3A391E]">${totalQty} sản phẩm</strong> và vẫn được giữ nguyên sau khi đăng nhập hoặc đăng ký tài khoản mới.
      </p>
      <div class="flex flex-wrap justify-center gap-3 pt-1">
        <a href="login.html?next=${encodeURIComponent(getCurrentPageRelativeUrl())}" class="px-6 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Đăng nhập</a>
        <a href="login.html?tab=register&next=${encodeURIComponent(getCurrentPageRelativeUrl())}" class="px-6 py-2.5 text-xs uppercase tracking-wider border border-[#B7B15A] rounded-full">Đăng ký tài khoản</a>
      </div>
    `;
    return;
  }

  if (user.role !== 'buyer') {
    clearInterval(softLockInterval);
    emptyView.classList.add('hidden');
    activeWrap.classList.add('hidden');
    authView.classList.remove('hidden');
    authView.innerHTML = `
      <p class="text-[11px] uppercase tracking-[0.14em] text-[#6F6A40]">Chuyển vai trò</p>
      <h2 class="text-2xl font-serif text-[#3A391E]">Vui lòng dùng tài khoản Người mua để đặt hàng</h2>
      <p class="text-xs text-[#6F6A40] max-w-md mx-auto leading-relaxed">
        Bạn đang đăng nhập bằng tài khoản <strong>${escapeHtml(getRoleLabel(user))}</strong> (${escapeHtml(user.email)}). Giỏ hàng ${totalQty} sản phẩm vẫn được giữ nguyên khi bạn đổi tài khoản.
      </p>
      <div class="flex flex-wrap justify-center gap-3 pt-1">
        <button type="button" onclick="logoutUser('login.html?next=${encodeURIComponent(getCurrentPageRelativeUrl())}')" class="px-6 py-2.5 text-xs bg-[#EFA0A3] text-[#3B2022] rounded-full">Đổi sang tài khoản Người mua</button>
        <a href="${getDefaultHomeForUser(user)}" class="px-6 py-2.5 text-xs uppercase tracking-wider border border-[#E9E1D2] rounded-full">Về trang quản lý</a>
      </div>
    `;
    return;
  }

  authView.classList.add('hidden');
  emptyView.classList.add('hidden');
  activeWrap.classList.remove('hidden');

  const b2bBox = document.getElementById('ckB2bBanner');
  if (b2bBox) {
    if (user.buyerType === 'business' && user.b2bStatus === 'approved' && user.b2bInfo) {
      b2bBox.classList.remove('hidden');
      b2bBox.innerHTML = `Tài khoản Doanh nghiệp đã xác thực: hóa đơn VAT sẽ được tổng hợp cho <strong>${escapeHtml(user.b2bInfo.companyName)}</strong> (MST: <span class="font-mono">${escapeHtml(user.b2bInfo.taxCode)}</span>) gửi về ${escapeHtml(user.b2bInfo.invoiceEmail)}.`;
    } else if (user.buyerType === 'business' && user.b2bStatus === 'pending') {
      b2bBox.classList.remove('hidden');
      b2bBox.innerHTML = 'Hồ sơ Doanh nghiệp B2B của bạn đang chờ Admin xác thực. Bạn vẫn có thể đặt đơn bình thường trong lúc chờ duyệt.';
    } else {
      b2bBox.classList.add('hidden');
    }
  }

  const chipsEl = document.getElementById('ckVoucherChips');
  if (chipsEl) chipsEl.innerHTML = renderVoucherChipsHtml();

  const serviceFee = getPlatformServiceFee();
  const serviceFeeEl = document.getElementById('ckServiceFee');
  if (serviceFeeEl) serviceFeeEl.textContent = formatVND(serviceFee);

  const { km, grab, aha } = getDeliveryFees();
  const primaryShop = getShop(state.cart[0].shopId);

  document.getElementById('ckNowEtaText').textContent = `ETA ${getEtaRange(km)}`;
  document.getElementById('grabFeeText').textContent = formatVND(grab);
  document.getElementById('ahaFeeText').textContent = formatVND(aha);
  document.getElementById('grabMetaText').textContent = `Khoảng cách ~${km} km • ETA ${getEtaRange(km)}`;
  document.getElementById('ahaMetaText').textContent = `Khoảng cách ~${km} km • Tiết kiệm hơn`;
  document.getElementById('pickupAddressHint').textContent = `Nhận tại: ${primaryShop.name} (${primaryShop.address})`;

  const delMethod = document.querySelector('input[name="deliveryMethod"]:checked').value;
  const shipFee = delMethod === 'grab' ? grab : (delMethod === 'aha' ? aha : 0);
  const shipLabels = { grab: 'GrabExpress Hỏa Tốc', aha: 'Ahamove Giao Nhanh', pickup: 'Tự đến lấy tại tiệm' };

  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = calculateDiscount(subtotal, shipFee);
  const grandTotal = Math.max(0, subtotal + serviceFee + shipFee - discount);

  const payMode = document.querySelector('input[name="paymentMode"]:checked').value;
  const payNow = payMode === 'deposit' ? Math.round(grandTotal * 0.5) : grandTotal;
  const remaining = grandTotal - payNow;

  document.getElementById('ckItemsList').innerHTML = state.cart.map(item => `
    <div class="flex items-start justify-between gap-2 pb-2.5 border-b border-[#F3ECE0] last:border-b-0">
      <div class="min-w-0">
        <div class="font-semibold text-[#3A391E]">${escapeHtml(item.name)}</div>
        <div class="text-[10px] font-mono text-[#6F6A40] tabular-nums">SKU: ${item.sku} • SL: ${item.qty}</div>
        ${item.customSummary ? `<div class="text-[10px] text-[#6F6A40] mt-0.5">${escapeHtml(item.customSummary)}</div>` : ''}
      </div>
      <span class="font-semibold text-[#3A391E] shrink-0 tabular-nums">${formatVND(item.price * item.qty)}</span>
    </div>
  `).join('');

  const recs = getContextualCrossSells().slice(0, 2);
  const ckCross = document.getElementById('ckCrossSellBox');
  if (recs.length) {
    ckCross.classList.remove('hidden');
    document.getElementById('ckCrossSellList').innerHTML = recs.map(r => `
      <div class="flex items-center justify-between gap-2 text-[11px]">
        <span class="truncate text-[#3A391E]">${escapeHtml(r.name)} (<strong>${formatVND(r.price)}</strong>)</span>
        <button type="button" onclick="addCrossSellToCart('${r.id}')" class="shrink-0 px-2.5 py-0.5 font-semibold bg-white hover:bg-[#EFA0A3] hover:text-[#3B2022] hover:border-[#EFA0A3] border border-[#E9E1D2] rounded-full transition-colors">+ Thêm</button>
      </div>
    `).join('');
  } else {
    ckCross.classList.add('hidden');
  }

  if (state.voucher) {
    const inp = document.getElementById('ckVoucherInput');
    if (inp && !inp.value) inp.value = state.voucher.code;
  }

  document.getElementById('ckSubtotal').textContent = formatVND(subtotal);
  document.getElementById('ckShipLabel').textContent = shipLabels[delMethod];
  document.getElementById('ckShipFee').textContent = shipFee === 0 ? '0đ' : formatVND(shipFee);

  const dRow = document.getElementById('ckDiscountRow');
  if (discount > 0) {
    dRow.classList.remove('hidden');
    document.getElementById('ckDiscountName').textContent = `Voucher ${state.voucher.code}`;
    document.getElementById('ckDiscountAmt').textContent = `-${formatVND(discount)}`;
  } else {
    dRow.classList.add('hidden');
  }

  document.getElementById('ckGrandTotal').textContent = formatVND(grandTotal);
  document.getElementById('ckPayNowLabel').textContent = payMode === 'deposit' ? 'Đặt cọc ngay (50%)' : 'Cần thanh toán ngay (100%)';
  document.getElementById('ckPayNowVal').textContent = formatVND(payNow);
  document.getElementById('ckQrPayNow').textContent = formatVND(payNow);

  document.getElementById('ckRemainingRow').classList.toggle('hidden', payMode !== 'deposit');
  document.getElementById('ckRemainingVal').textContent = formatVND(remaining);

  const skuEl = document.getElementById('softLockSkuList');
  if (skuEl) skuEl.textContent = state.cart.map(c => `${c.sku} (×${c.qty})`).join(', ');
}

function confirmOrderPayment(e) {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user || user.role !== 'buyer' || softLockExpired || state.cart.length === 0) return;

  const name = document.getElementById('ckName').value.trim();
  const phone = document.getElementById('ckPhone').value.trim();
  const address = document.getElementById('ckAddress').value.trim();
  const cardNote = document.getElementById('ckCardNote').value.trim();
  const cakeNote = document.getElementById('ckCakeNote').value.trim();

  const schedType = document.querySelector('input[name="scheduleType"]:checked').value;
  const { km, grab, aha } = getDeliveryFees();
  let scheduleLabel = `Giao hỏa tốc ngay (ETA ${getEtaRange(km)})`;
  if (schedType === 'today-slot') scheduleLabel = document.getElementById('todaySlotSelect').value;
  if (schedType === 'future') scheduleLabel = `Đặt trước: ${document.getElementById('futureDateInput').value} • ${document.getElementById('futureSlotSelect').value}`;

  const delMethod = document.querySelector('input[name="deliveryMethod"]:checked').value;
  const shipFee = delMethod === 'grab' ? grab : (delMethod === 'aha' ? aha : 0);
  const delLabels = { grab: 'GrabExpress Hỏa Tốc', aha: 'Ahamove Giao Nhanh', pickup: 'Tự đến lấy tại tiệm' };

  const serviceFee = getPlatformServiceFee();
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = calculateDiscount(subtotal, shipFee);
  const grandTotal = Math.max(0, subtotal + serviceFee + shipFee - discount);
  const payMode = document.querySelector('input[name="paymentMode"]:checked').value;
  const payNow = payMode === 'deposit' ? Math.round(grandTotal * 0.5) : grandTotal;
  const payChannel = document.querySelector('input[name="payChannel"]:checked').value.toUpperCase();

  let totalCommission = 0;
  const orderItems = state.cart.map(item => {
    const prod = PRODUCTS.find(p => p.id === item.id);
    const rate = getShopCommissionRate(item.shopId);
    const cost = typeof item.costPrice === 'number'
      ? item.costPrice
      : (prod ? prod.costPrice : Math.round(item.price * 0.55));
    totalCommission += Math.round(item.price * item.qty * (rate / 100));

    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.qty);
      prod.soldTotal += item.qty;
      triggerDemandRebound(prod);
    }
    return { ...item, costPrice: cost, commissionRate: rate };
  });

  const isApprovedB2b = user.buyerType === 'business' && user.b2bStatus === 'approved' && user.b2bInfo;
  const orderId = state.activeOrderDraftCode || ('BN' + Math.floor(26100 + Math.random() * 899));

  state.orders.unshift({
    id: orderId,
    buyerId: user.id,
    buyerType: user.buyerType || 'individual',
    companyName: isApprovedB2b ? user.b2bInfo.companyName : '',
    taxCode: isApprovedB2b ? user.b2bInfo.taxCode : '',
    createdAt: getNowDateTimeStr(),
    items: orderItems,
    primaryShopId: orderItems[0].shopId,
    recipient: `${name} (${phone})`,
    address,
    schedule: scheduleLabel,
    deliveryMethod: delLabels[delMethod],
    cardNote,
    cakeNote,
    subtotal,
    serviceFee,
    shipFee,
    voucherCode: discount > 0 && state.voucher ? state.voucher.code : '',
    discount,
    platformCommission: totalCommission,
    grandTotal,
    paidAmount: payNow,
    paymentStatus: (payMode === 'deposit' ? `Đã đặt cọc 50% qua ${payChannel}` : `Đã thanh toán 100% qua ${payChannel}`) + (isApprovedB2b ? ' (Xuất VAT)' : ''),
    step: 1,
    reviewed: false
  });

  state.cart = [];
  state.voucher = null;
  state.softLockExpiresAt = null;
  state.activeOrderDraftCode = '';
  saveStore();
  clearInterval(softLockInterval);

  window.location.href = `orders.html?id=${encodeURIComponent(orderId)}&new=1`;
}

window.onBloomLocationChange = function () {
  const addr = document.getElementById('ckAddress');
  if (addr) addr.value = `${state.street}, ${DISTRICTS[state.district].name}`;
  recalculateCheckout();
};

window.onBloomCartChange = recalculateCheckout;

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('checkout');
  const user = getCurrentUser();

  if (!state.activeOrderDraftCode) {
    state.activeOrderDraftCode = 'BN' + Math.floor(26100 + Math.random() * 899);
    saveStore();
  }
  document.getElementById('ckTransferSyntax').textContent = 'BLOOMNOW' + state.activeOrderDraftCode.replace('BN', '');

  if (user && user.role === 'buyer') {
    document.getElementById('ckName').value = user.name || '';
    document.getElementById('ckPhone').value = user.phone || '';
    document.getElementById('ckAddress').value = user.address || `${state.street}, ${DISTRICTS[state.district].name}`;
  } else {
    document.getElementById('ckAddress').value = `${state.street}, ${DISTRICTS[state.district].name}`;
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  document.getElementById('futureDateInput').value = tomorrow.toISOString().split('T')[0];

  const forceDeposit = getQueryParam('deposit') === '1' || state.cart.some(c => c.isCustom);
  const modeRadio = document.querySelector(`input[name="paymentMode"][value="${forceDeposit ? 'deposit' : 'full'}"]`);
  if (modeRadio) modeRadio.checked = true;

  onScheduleTypeChange();
  updateCharCounters();
  updatePaymentChannelUI();

  if (user && user.role === 'buyer' && state.cart.length > 0) {
    initSoftLock(false);
  }
  recalculateCheckout();
});
