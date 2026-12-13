// =========================================================================
// BLOOMNOW V2 - CLIENT-SIDE AUTH & RBAC HELPERS (DEMO / LOCALSTORAGE)
// =========================================================================

function getCurrentUser() {
  if (!state.currentUserId) return null;
  const u = (state.users || []).find(x => x.id === state.currentUserId);
  if (!u || u.status === 'locked') return null;
  return u;
}

function getDefaultHomeForUser(user) {
  if (!user) return 'index.html';
  if (user.role === 'admin') return 'admin.html';
  if (user.role === 'seller') return 'seller.html';
  return 'account.html';
}

function getRoleLabel(user) {
  if (!user) return 'Khách';
  if (user.role === 'admin') return 'Chủ sàn (Admin)';
  if (user.role === 'seller') return 'Cửa hàng đối tác';
  if (user.buyerType === 'business') {
    return user.b2bStatus === 'approved' ? 'Doanh nghiệp B2B' : 'Doanh nghiệp (Chờ duyệt)';
  }
  return 'Người mua cá nhân';
}

function getSafeNextUrl(fallback) {
  const raw = getQueryParam('next');
  if (!raw) return fallback;
  // Chỉ cho phép đường dẫn tương đối nội bộ
  if (/^[a-zA-Z0-9_-]+\.html([?#].*)?$/.test(raw)) return raw;
  return fallback;
}

function getCurrentPageRelativeUrl() {
  const file = window.location.pathname.split('/').pop() || 'index.html';
  return file + window.location.search + window.location.hash;
}

function redirectToLogin(reasonMsg) {
  const next = encodeURIComponent(getCurrentPageRelativeUrl());
  const msg = reasonMsg ? `&msg=${encodeURIComponent(reasonMsg)}` : '';
  window.location.href = `login.html?next=${next}${msg}`;
}

function loginWithCredentials(email, password) {
  const normalized = String(email || '').trim().toLowerCase();
  const user = state.users.find(u => u.email.toLowerCase() === normalized);
  if (!user) {
    // Kiểm tra xem có phải tiệm đang chờ duyệt không
    const pendingApp = (state.partnerApplications || []).find(
      a => a.email.toLowerCase() === normalized && a.status === 'pending'
    );
    if (pendingApp) {
      return { ok: false, error: `Hồ sơ mở tiệm "${pendingApp.shopName}" đang chờ Admin duyệt.` };
    }
    const rejectedApp = (state.partnerApplications || []).find(
      a => a.email.toLowerCase() === normalized && a.status === 'rejected'
    );
    if (rejectedApp) {
      return { ok: false, error: `Hồ sơ mở tiệm đã bị từ chối: ${rejectedApp.rejectReason || 'Vui lòng liên hệ hỗ trợ.'}` };
    }
    return { ok: false, error: 'Không tìm thấy tài khoản với email này.' };
  }
  if (user.passwordHash !== String(password || '')) {
    return { ok: false, error: 'Mật khẩu chưa chính xác.' };
  }
  if (user.status === 'locked') {
    return { ok: false, error: 'Tài khoản này đang bị tạm khóa bởi quản trị viên.' };
  }
  if (user.role === 'seller') {
    const shop = SHOPS.find(s => s.id === user.shopId);
    if (shop && shop.status === 'suspended') {
      return { ok: false, error: 'Gian hàng của bạn đang tạm ngưng hoạt động.' };
    }
  }
  state.currentUserId = user.id;
  saveStore();
  return { ok: true, user };
}

function registerBuyerAccount(payload) {
  const email = String(payload.email || '').trim().toLowerCase();
  if (!email || !payload.password || !payload.name) {
    return { ok: false, error: 'Vui lòng điền đầy đủ các trường bắt buộc.' };
  }
  if (payload.password.length < 6) {
    return { ok: false, error: 'Mật khẩu cần có ít nhất 6 ký tự.' };
  }
  if (state.users.some(u => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'Email này đã được đăng ký trước đó.' };
  }

  const isBiz = payload.buyerType === 'business';
  if (isBiz && (!payload.companyName || !payload.taxCode || !payload.invoiceEmail)) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ Tên doanh nghiệp, Mã số thuế và Email nhận VAT.' };
  }

  const newUser = {
    id: 'u-buyer-' + Date.now(),
    email,
    passwordHash: payload.password,
    role: 'buyer',
    buyerType: isBiz ? 'business' : 'individual',
    name: payload.name.trim(),
    phone: String(payload.phone || '').trim(),
    address: String(payload.address || `${state.street}, ${DISTRICTS[state.district].name}`).trim(),
    status: 'active',
    b2bStatus: isBiz ? 'pending' : 'none',
    b2bInfo: isBiz ? {
      companyName: payload.companyName.trim(),
      taxCode: payload.taxCode.trim(),
      invoiceEmail: payload.invoiceEmail.trim(),
      certType: payload.certType || 'USB Token (VNPT-CA / Viettel-CA)',
      submittedAt: getNowDateTimeStr()
    } : null,
    createdAt: getNowDateTimeStr().split(' ')[0]
  };

  state.users.unshift(newUser);
  state.currentUserId = newUser.id;
  saveStore();
  return { ok: true, user: newUser };
}

function submitPartnerApplication(payload) {
  const email = String(payload.email || '').trim().toLowerCase();
  if (!payload.shopName || !payload.ownerName || !email || !payload.password || !payload.address) {
    return { ok: false, error: 'Vui lòng điền đầy đủ thông tin hồ sơ tiệm.' };
  }
  if (payload.password.length < 6) {
    return { ok: false, error: 'Mật khẩu dự kiến cần tối thiểu 6 ký tự.' };
  }
  if (state.users.some(u => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'Email đăng nhập này đã tồn tại trong hệ thống.' };
  }
  if ((state.partnerApplications || []).some(a => a.email.toLowerCase() === email && a.status === 'pending')) {
    return { ok: false, error: 'Email này đã có hồ sơ đang chờ Admin duyệt.' };
  }

  const app = {
    id: 'APP-' + Math.floor(10000 + Math.random() * 89999),
    shopName: payload.shopName.trim(),
    ownerName: payload.ownerName.trim(),
    email,
    passwordHash: payload.password,
    phone: String(payload.phone || '').trim(),
    district: payload.district || 'binh-thanh',
    address: payload.address.trim(),
    hours: String(payload.hours || '07:30 - 21:00').trim(),
    desc: String(payload.desc || 'Cửa hàng thủ công đối tác mới trên BloomNow.').trim(),
    avatar: String(payload.avatar || '').trim() || 'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=240&q=80',
    status: 'pending',
    submittedAt: getNowDateTimeStr(),
    rejectReason: ''
  };

  state.partnerApplications.unshift(app);
  saveStore();
  return { ok: true, application: app };
}

function logoutUser(redirectTo = 'index.html') {
  state.currentUserId = null;
  saveStore();
  window.location.href = redirectTo;
}

function getAdminPendingCount() {
  const apps = (state.partnerApplications || []).filter(a => a.status === 'pending').length;
  const b2b = (state.users || []).filter(u => u.b2bStatus === 'pending').length;
  const prods = PRODUCTS.filter(p => p.approvalStatus === 'pending').length;
  return { apps, b2b, prods, total: apps + b2b + prods };
}

function getVisibleOrdersForCurrentUser() {
  const user = getCurrentUser();
  if (!user) return [];
  if (user.role === 'admin') return state.orders;
  if (user.role === 'seller') {
    return state.orders.filter(o => o.items.some(i => i.shopId === user.shopId));
  }
  return state.orders.filter(o => o.buyerId === user.id);
}

function renderRoleGuardView(mountId, requiredRoles, featureTitle) {
  const user = getCurrentUser();
  const mount = document.getElementById(mountId);
  if (!user) {
    redirectToLogin(`Vui lòng đăng nhập để truy cập ${featureTitle}.`);
    return false;
  }
  if (!requiredRoles.includes(user.role)) {
    const roleNames = {
      admin: 'Chủ sở hữu sàn (Admin)',
      seller: 'Cửa hàng đối tác',
      buyer: 'Người mua (Cá nhân / Doanh nghiệp)'
    };
    const needText = requiredRoles.map(r => roleNames[r] || r).join(' hoặc ');
    if (mount) {
      mount.innerHTML = `
        <div class="max-w-lg mx-auto my-12 border border-[#E9E1D2] rounded-2xl p-8 text-center space-y-4 bg-white">
          <p class="text-[11px] uppercase tracking-[0.14em] text-[#6F6A40]">Giới hạn phân quyền</p>
          <h1 class="text-2xl font-serif text-[#3A391E]">Tài khoản hiện tại không có quyền vào trang này</h1>
          <p class="text-xs text-[#595634] leading-relaxed">
            Bạn đang đăng nhập với vai trò <strong>${escapeHtml(getRoleLabel(user))}</strong> (${escapeHtml(user.email)}).
            Khu vực <strong>${escapeHtml(featureTitle)}</strong> dành riêng cho <strong>${needText}</strong>.
          </p>
          <div class="flex flex-wrap justify-center gap-2.5 pt-2">
            <a href="${getDefaultHomeForUser(user)}" class="px-5 py-2.5 text-xs uppercase tracking-wider bg-[#EFA0A3] text-[#3B2022] rounded-full">Về trang của tôi</a>
            <button type="button" onclick="logoutUser('login.html?next=${encodeURIComponent(getCurrentPageRelativeUrl())}')" class="no-upper px-5 py-2.5 text-xs font-medium border border-[#E9E1D2] rounded-full hover:border-[#B7B15A]">Đổi tài khoản</button>
          </div>
        </div>
      `;
    }
    return false;
  }
  return true;
}
