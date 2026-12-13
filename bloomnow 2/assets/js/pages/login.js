let activeAuthTab = 'login';

function switchAuthTab(tab, skipUrl = false) {
  const valid = ['login', 'register', 'partner'].includes(tab) ? tab : 'login';
  activeAuthTab = valid;
  ['login', 'register', 'partner'].forEach(key => {
    document.getElementById(`authPanel-${key}`)?.classList.toggle('hidden', key !== valid);
    document.getElementById(`authTab-${key}`)?.classList.toggle('active', key === valid);
  });
  hideAuthAlert();
  if (!skipUrl) {
    const params = new URLSearchParams(window.location.search);
    params.set('tab', valid);
    window.history.replaceState(null, '', `login.html?${params.toString()}`);
  }
}

function toggleRegisterBuyerType() {
  const type = document.querySelector('input[name="regBuyerType"]:checked')?.value || 'individual';
  const bizWrap = document.getElementById('regBusinessFields');
  if (!bizWrap) return;
  const isBiz = type === 'business';
  bizWrap.classList.toggle('hidden', !isBiz);
  ['regCompName', 'regTaxCode', 'regInvoiceEmail'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.required = isBiz;
  });
}

function showAuthAlert(msg, kind = 'error') {
  const box = document.getElementById('authAlertBox');
  if (!box) return;
  const styles = {
    error: 'bg-[#FFE8E7] border-[#EFA0A3] text-[#7D2E34]',
    success: 'bg-[#EDF0D0] border-[#B7B15A] text-[#464A1B]',
    info: 'bg-[#FFE8E7] border-[#E9E1D2] text-[#3A391E]'
  };
  box.className = `border rounded-xl px-4 py-3 text-xs leading-relaxed ${styles[kind] || styles.info}`;
  box.textContent = msg;
  box.classList.remove('hidden');
}

function hideAuthAlert() {
  document.getElementById('authAlertBox')?.classList.add('hidden');
}

function quickFillLogin(email, password, submitNow = false) {
  switchAuthTab('login');
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPassword').value = password;
  if (submitNow) {
    document.getElementById('loginForm').requestSubmit();
  } else {
    showToast(`Đã điền tài khoản ${email}`);
  }
}

function handleLoginSubmit(e) {
  e.preventDefault();
  hideAuthAlert();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const res = loginWithCredentials(email, password);
  if (!res.ok) {
    showAuthAlert(res.error, 'error');
    return;
  }
  const defaultDest = getDefaultHomeForUser(res.user);
  const nextUrl = getSafeNextUrl(defaultDest);
  // Nếu role không khớp với ?next riêng của role khác thì đưa thẳng về portal chính của họ
  if (nextUrl.startsWith('admin.html') && res.user.role !== 'admin') {
    window.location.href = defaultDest;
    return;
  }
  if (nextUrl.startsWith('seller.html') && res.user.role !== 'seller') {
    window.location.href = defaultDest;
    return;
  }
  window.location.href = nextUrl;
}

function handleRegisterSubmit(e) {
  e.preventDefault();
  hideAuthAlert();
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regPasswordConfirm').value;
  if (password !== confirm) {
    showAuthAlert('Mật khẩu xác nhận chưa trùng khớp.', 'error');
    return;
  }
  const buyerType = document.querySelector('input[name="regBuyerType"]:checked')?.value || 'individual';
  const res = registerBuyerAccount({
    buyerType,
    name: document.getElementById('regName').value,
    email: document.getElementById('regEmail').value,
    phone: document.getElementById('regPhone').value,
    address: document.getElementById('regAddress').value,
    password,
    companyName: document.getElementById('regCompName').value,
    taxCode: document.getElementById('regTaxCode').value,
    invoiceEmail: document.getElementById('regInvoiceEmail').value,
    certType: document.getElementById('regCertType').value
  });
  if (!res.ok) {
    showAuthAlert(res.error, 'error');
    return;
  }
  const dest = getSafeNextUrl('account.html?welcome=1');
  window.location.href = dest;
}

function handlePartnerApplySubmit(e) {
  e.preventDefault();
  hideAuthAlert();
  const res = submitPartnerApplication({
    shopName: document.getElementById('paShopName').value,
    ownerName: document.getElementById('paOwnerName').value,
    phone: document.getElementById('paPhone').value,
    district: document.getElementById('paDistrict').value,
    address: document.getElementById('paAddress').value,
    hours: document.getElementById('paHours').value,
    desc: document.getElementById('paDesc').value,
    email: document.getElementById('paEmail').value,
    password: document.getElementById('paPassword').value
  });
  if (!res.ok) {
    showAuthAlert(res.error, 'error');
    return;
  }
  document.getElementById('partnerApplyForm').reset();
  showAuthAlert(
    `Đã gửi hồ sơ mở tiệm "${res.application.shopName}" (Mã: ${res.application.id}). Sau khi Admin duyệt trong Admin Portal, bạn có thể đăng nhập bằng email ${res.application.email} và mật khẩu vừa tạo.`,
    'success'
  );
  showToast('Đã gửi hồ sơ đăng ký đối tác.');
}

function renderAlreadySignedInBanner() {
  const user = getCurrentUser();
  const box = document.getElementById('alreadySignedInBox');
  if (!box) return;
  if (!user) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  box.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        Đang đăng nhập với tài khoản <strong>${escapeHtml(user.name)}</strong>
        <span class="bn-badge bn-badge-soft ml-1">${escapeHtml(getRoleLabel(user))}</span>
      </div>
      <div class="flex items-center gap-2">
        <a href="${getDefaultHomeForUser(user)}" class="px-3.5 py-1.5 rounded-full bg-[#EFA0A3] text-[#3B2022] text-[11px] font-semibold">Vào trang của tôi</a>
        <button type="button" onclick="logoutUser('login.html')" class="no-upper px-3.5 py-1.5 rounded-full border border-[#E3D8C6] bg-white text-[11px] font-medium hover:border-[#B7B15A]">Đăng xuất</button>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('login');
  renderAlreadySignedInBanner();

  const tab = getQueryParam('tab') || 'login';
  switchAuthTab(tab, true);

  if (getQueryParam('type') === 'business') {
    const bizRadio = document.querySelector('input[name="regBuyerType"][value="business"]');
    if (bizRadio) bizRadio.checked = true;
  }
  toggleRegisterBuyerType();

  const msg = getQueryParam('msg');
  if (msg) showAuthAlert(msg, 'info');
});
