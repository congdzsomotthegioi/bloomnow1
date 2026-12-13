const custState = {
  mode: 'flower',
  flowerQty: { 'f-juliet': 5, 'f-kemdau': 3, 'f-cuctana': 1, 'f-labac': 2 },
  flowerWrap: 'w-han',
  cakeSize: 's-12',
  cakeSponge: 'sp-vani',
  cakeLayers: { 'l-whip': 1, 'l-dau': 1 },
  cakeToppings: { 't-dau': 6, 't-choco': 1 },
  note: ''
};

function switchCustomizerMode(mode) {
  custState.mode = mode === 'cake' ? 'cake' : 'flower';
  window.history.replaceState(null, '', `studio.html?mode=${custState.mode}`);
  syncCustomizerShopDropdown();
  updateCustomizerTabsUI();
  renderCustomizerBody();
}

function syncCustomizerShopDropdown() {
  const sel = document.getElementById('custShopSelect');
  if (!sel) return;
  const baseIds = ['bo-lat', 'nha-nang', 'me-nuong', 'cuc-dai'];
  const eligible = SHOPS.filter(s => s.status !== 'suspended' && (
    !baseIds.includes(s.id) ||
    (custState.mode === 'flower' ? (s.id === 'nha-nang' || s.id === 'cuc-dai') : (s.id === 'bo-lat' || s.id === 'me-nuong'))
  ));
  sel.innerHTML = eligible.map(s => `<option value="${s.id}">${s.name} (${getShopKm(s.id)} km)</option>`).join('');
}

function updateCustomizerTabsUI() {
  const isF = custState.mode === 'flower';
  document.getElementById('custTabFlower').className =
    `px-2 pb-3 text-xs font-semibold border-b-2 transition-colors ${isF ? 'border-[#B7B15A] text-[#3A391E]' : 'border-transparent text-[#6F6A40] hover:text-[#3A391E]'}`;
  document.getElementById('custTabCake').className =
    `px-2 pb-3 text-xs font-semibold border-b-2 transition-colors ${!isF ? 'border-[#B7B15A] text-[#3A391E]' : 'border-transparent text-[#6F6A40] hover:text-[#3A391E]'}`;
}

function adjCustQty(group, id, delta) {
  const map = group === 'flower' ? custState.flowerQty : (group === 'layer' ? custState.cakeLayers : custState.cakeToppings);
  const maxVal = group === 'layer' ? 4 : 30;
  const next = Math.max(0, Math.min(maxVal, (map[id] || 0) + delta));
  if (next === 0) delete map[id];
  else map[id] = next;
  renderCustomizerBody();
}

function getCustomizerReceipt() {
  const lines = [];
  let rawSum = 0;
  let packFee = 0;
  let craftFee = 0;

  if (custState.mode === 'flower') {
    let totalStems = 0;
    FLOWER_PARTS.stems.forEach(st => {
      const q = custState.flowerQty[st.id] || 0;
      if (q > 0) {
        totalStems += q;
        const sub = q * st.price;
        rawSum += sub;
        lines.push({ name: st.name, qty: q, unit: st.unit, unitPrice: st.price, sub });
      }
    });
    const wrap = FLOWER_PARTS.wraps.find(w => w.id === custState.flowerWrap) || FLOWER_PARTS.wraps[0];
    packFee = wrap.price;
    craftFee = totalStems === 0 ? 0 : (totalStems >= 10 ? 70000 : 45000);
    lines.push({ name: `Kiểu gói: ${wrap.name}`, qty: 1, unit: 'bộ', unitPrice: wrap.price, sub: wrap.price });
    if (craftFee > 0) {
      lines.push({ name: 'Công nghệ nhân bó & dưỡng gốc (cố định)', qty: 1, unit: 'lần', unitPrice: craftFee, sub: craftFee });
    }
  } else {
    const sz = CAKE_PARTS.sizes.find(s => s.id === custState.cakeSize) || CAKE_PARTS.sizes[0];
    const sp = CAKE_PARTS.sponges.find(s => s.id === custState.cakeSponge) || CAKE_PARTS.sponges[0];
    rawSum += sz.price + sp.price;
    lines.push({ name: `Cốt bánh: ${sz.name}`, qty: 1, unit: 'ổ', unitPrice: sz.price, sub: sz.price });
    if (sp.price > 0) {
      lines.push({ name: `Vị cốt: ${sp.name}`, qty: 1, unit: 'phần', unitPrice: sp.price, sub: sp.price });
    }
    CAKE_PARTS.layers.forEach(ly => {
      const q = custState.cakeLayers[ly.id] || 0;
      if (q > 0) {
        const sub = q * ly.price;
        rawSum += sub;
        lines.push({ name: ly.name, qty: q, unit: ly.unit, unitPrice: ly.price, sub });
      }
    });
    CAKE_PARTS.toppings.forEach(tp => {
      const q = custState.cakeToppings[tp.id] || 0;
      if (q > 0) {
        const sub = q * tp.price;
        rawSum += sub;
        lines.push({ name: tp.name, qty: q, unit: tp.unit, unitPrice: tp.price, sub });
      }
    });
    packFee = 20000;
    craftFee = 35000;
    lines.push({ name: 'Hộp bảo quản + Túi đá gel giữ lạnh', qty: 1, unit: 'bộ', unitPrice: packFee, sub: packFee });
    lines.push({ name: 'Công nghệ nhân chà láng & trang trí', qty: 1, unit: 'lần', unitPrice: craftFee, sub: craftFee });
  }

  return { lines, rawSum, packFee, craftFee, total: rawSum + packFee + craftFee };
}

function renderCustomizerBody() {
  const receipt = getCustomizerReceipt();
  const leftHtml = custState.mode === 'flower' ? `
    <div class="space-y-5">
      <div class="bg-white border border-[#E9E1D2] rounded-2xl p-5 space-y-4">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-lg font-serif text-[#3A391E]">1. Chọn từng bông hoa và lá phụ</h2>
          <button type="button" onclick="custState.flowerQty={}; renderCustomizerBody();" class="text-xs text-[#6F6A40] hover:text-[#3A391E] underline underline-offset-4">Chọn lại</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${FLOWER_PARTS.stems.map(st => {
            const q = custState.flowerQty[st.id] || 0;
            return `
              <div class="flex items-center justify-between gap-2 p-3 rounded-xl border transition-colors ${q > 0 ? 'border-[#B7B15A] bg-[#FFF6F2]' : 'border-[#E9E1D2] bg-white'}">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-[#3A391E] truncate">${st.name}</div>
                  <div class="text-[11px] text-[#6F6A40] tabular-nums mt-0.5"><strong class="text-[#3A391E]">${formatVND(st.price)}</strong> / ${st.unit} • ${st.tag}</div>
                </div>
                <div class="inline-flex items-center bg-white border border-[#E9E1D2] rounded-full p-0.5 shrink-0">
                  <button type="button" onclick="adjCustQty('flower','${st.id}',-1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#6F6A40] hover:text-[#3A391E]">-</button>
                  <span class="px-2 text-xs font-semibold tabular-nums">${q}</span>
                  <button type="button" onclick="adjCustQty('flower','${st.id}',1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F]">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="bg-white border border-[#E9E1D2] rounded-2xl p-5 space-y-3.5">
        <h2 class="text-lg font-serif text-[#3A391E]">2. Chọn kiểu giấy gói hoặc bình cắm</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${FLOWER_PARTS.wraps.map(w => `
            <label class="cursor-pointer flex items-center justify-between gap-2 p-3.5 rounded-xl border text-xs transition-colors ${custState.flowerWrap === w.id ? 'border-[#B7B15A] bg-[#FFE8E7] font-semibold' : 'border-[#E9E1D2] bg-white'}">
              <div class="flex items-center gap-2 min-w-0">
                <input type="radio" name="custWrap" ${custState.flowerWrap === w.id ? 'checked' : ''} onchange="custState.flowerWrap='${w.id}'; renderCustomizerBody();" class="accent-[#B7B15A]" />
                <span>${w.name}</span>
              </div>
              <span class="font-semibold tabular-nums shrink-0">${formatVND(w.price)}</span>
            </label>
          `).join('')}
        </div>
      </div>
    </div>
  ` : `
    <div class="space-y-5">
      <div class="bg-white border border-[#E9E1D2] rounded-2xl p-5 space-y-4">
        <h2 class="text-lg font-serif text-[#3A391E]">1. Chọn kích thước và vị cốt bánh</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          ${CAKE_PARTS.sizes.map(sz => `
            <button type="button" onclick="custState.cakeSize='${sz.id}'; renderCustomizerBody();" class="p-3.5 rounded-xl border text-left text-xs transition-colors ${custState.cakeSize === sz.id ? 'border-[#B7B15A] bg-[#FFE8E7]' : 'border-[#E9E1D2] bg-white'}">
              <div class="font-semibold text-[#3A391E]">${sz.name}</div>
              <div class="text-sm font-serif tabular-nums mt-1">${formatVND(sz.price)}</div>
            </button>
          `).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          ${CAKE_PARTS.sponges.map(sp => `
            <button type="button" onclick="custState.cakeSponge='${sp.id}'; renderCustomizerBody();" class="p-3 rounded-xl border text-left text-xs flex items-center justify-between transition-colors ${custState.cakeSponge === sp.id ? 'border-[#B7B15A] bg-[#FFE8E7] font-semibold' : 'border-[#E9E1D2] bg-white'}">
              <span>${sp.name}</span>
              <span class="tabular-nums">${sp.price === 0 ? 'Bao gồm' : '+' + formatVND(sp.price)}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="bg-white border border-[#E9E1D2] rounded-2xl p-5 space-y-3.5">
        <h2 class="text-lg font-serif text-[#3A391E]">2. Chọn từng lớp kem và nhân mứt</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${CAKE_PARTS.layers.map(ly => {
            const q = custState.cakeLayers[ly.id] || 0;
            return `
              <div class="flex items-center justify-between gap-2 p-3 rounded-xl border ${q > 0 ? 'border-[#B7B15A] bg-[#FFF6F2]' : 'border-[#E9E1D2] bg-white'}">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-[#3A391E]">${ly.name}</div>
                  <div class="text-[11px] text-[#6F6A40] tabular-nums mt-0.5"><strong class="text-[#3A391E]">${formatVND(ly.price)}</strong> / ${ly.unit}</div>
                </div>
                <div class="inline-flex items-center bg-white border border-[#E9E1D2] rounded-full p-0.5 shrink-0">
                  <button type="button" onclick="adjCustQty('layer','${ly.id}',-1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#6F6A40]">-</button>
                  <span class="px-2 text-xs font-semibold tabular-nums">${q}</span>
                  <button type="button" onclick="adjCustQty('layer','${ly.id}',1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#3B2022] bg-[#EFA0A3]">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="bg-white border border-[#E9E1D2] rounded-2xl p-5 space-y-3.5">
        <h2 class="text-lg font-serif text-[#3A391E]">3. Chọn topping trang trí</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${CAKE_PARTS.toppings.map(tp => {
            const q = custState.cakeToppings[tp.id] || 0;
            return `
              <div class="flex items-center justify-between gap-2 p-3 rounded-xl border ${q > 0 ? 'border-[#B7B15A] bg-[#FFF6F2]' : 'border-[#E9E1D2] bg-white'}">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-[#3A391E]">${tp.name}</div>
                  <div class="text-[11px] text-[#6F6A40] tabular-nums mt-0.5"><strong class="text-[#3A391E]">${formatVND(tp.price)}</strong> / ${tp.unit}</div>
                </div>
                <div class="inline-flex items-center bg-white border border-[#E9E1D2] rounded-full p-0.5 shrink-0">
                  <button type="button" onclick="adjCustQty('topping','${tp.id}',-1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#6F6A40]">-</button>
                  <span class="px-2 text-xs font-semibold tabular-nums">${q}</span>
                  <button type="button" onclick="adjCustQty('topping','${tp.id}',1)" class="qty-btn w-6 h-6 rounded-full text-xs font-bold text-[#3B2022] bg-[#EFA0A3]">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('customizerBody').innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-7">
      <div class="lg:col-span-7">${leftHtml}</div>
      <div class="lg:col-span-5">
        <div class="bg-white border border-[#E9E1D2] rounded-2xl p-5 sm:p-6 space-y-4 sticky top-24 text-xs">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-serif text-[#3A391E]">Hóa đơn cấu thành</h3>
            <span class="px-2.5 py-0.5 rounded-full bg-[#EBEBBF] text-[#3A391E] font-semibold text-[10px]">Không phí ẩn</span>
          </div>

          <div class="divide-y divide-[#F3ECE0] max-h-72 overflow-y-auto pr-1">
            ${receipt.lines.length ? receipt.lines.map(l => `
              <div class="py-2 flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-medium text-[#3A391E]">${l.name}</div>
                  <div class="text-[10px] text-[#6F6A40] tabular-nums">${l.qty} ${l.unit} × ${formatVND(l.unitPrice)}</div>
                </div>
                <span class="font-semibold text-[#3A391E] tabular-nums shrink-0">${formatVND(l.sub)}</span>
              </div>
            `).join('') : '<p class="py-6 text-center text-[#6F6A40]">Hãy chọn ít nhất 1 thành phần bên trái.</p>'}
          </div>

          <div>
            <label class="block text-[11px] font-medium text-[#6F6A40] mb-1">Ghi chú phối màu / cách trang trí</label>
            <input id="custNoteInput" type="text" value="${escapeHtml(custState.note)}" oninput="custState.note=this.value" placeholder="VD: Bó tròn gọn, tông pastel nhẹ nhàng..." class="w-full px-3.5 py-2.5 border border-[#E9E1D2] rounded-xl text-xs focus:outline-none focus:border-[#B7B15A]" />
          </div>

          <div class="pt-3 border-t border-[#E9E1D2] space-y-1.5">
            <div class="flex justify-between text-[#6F6A40]">
              <span>Nguyên liệu tươi đã chọn</span>
              <span class="font-semibold text-[#3A391E] tabular-nums">${formatVND(receipt.rawSum)}</span>
            </div>
            <div class="flex justify-between text-[#6F6A40]">
              <span>Bao bì / Bình &amp; Công nghệ nhân</span>
              <span class="font-semibold text-[#3A391E] tabular-nums">${formatVND(receipt.packFee + receipt.craftFee)}</span>
            </div>
            <div class="flex justify-between items-baseline text-sm font-semibold text-[#3A391E] pt-2.5 border-t border-[#F3ECE0]">
              <span>Tổng giá tự thiết kế</span>
              <span class="text-2xl font-serif tabular-nums">${formatVND(receipt.total)}</span>
            </div>
            <div class="text-[11px] text-[#6F6A40]">Hỗ trợ đặt cọc 50% khi chuyển sang trang thanh toán.</div>
          </div>

          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <button type="button" onclick="addCustomizedToCart(false)" class="py-3 px-3 text-xs uppercase tracking-wider font-medium text-[#3A391E] bg-white hover:bg-[#FFE8E7] border border-[#B7B15A] rounded-full transition-colors">
              + Thêm vào giỏ
            </button>
            <button type="button" onclick="addCustomizedToCart(true)" class="py-3 px-3 text-xs uppercase tracking-wider font-semibold text-[#3B2022] bg-[#EFA0A3] hover:bg-[#E38B8F] rounded-full transition-colors">
              Thanh toán
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function addCustomizedToCart(goCheckoutNow) {
  const receipt = getCustomizerReceipt();
  if (receipt.rawSum <= 0) {
    showToast('Vui lòng chọn ít nhất 1 bông hoa hoặc lớp bánh trước khi đặt.');
    return;
  }
  const shopId = document.getElementById('custShopSelect').value;
  const shop = getShop(shopId);
  const isFlower = custState.mode === 'flower';
  const sku = (isFlower ? 'BN-DIY-FL-' : 'BN-DIY-CK-') + Math.floor(100 + Math.random() * 899);
  const summaryParts = receipt.lines.slice(0, 4).map(l => `${l.qty}× ${l.name}`).join(', ');

  state.cart.push({
    id: 'diy-' + Date.now(),
    sku,
    name: isFlower ? `Bó Hoa Tự Thiết Kế (${shop.name})` : `Bánh Kem Tự Dựng Từng Lớp (${shop.name})`,
    price: receipt.total,
    costPrice: Math.round((receipt.rawSum * 0.65) / 1000) * 1000,
    shopId,
    category: 'custom',
    image: isFlower
      ? 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=400&q=80'
      : 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80',
    qty: 1,
    isCustom: true,
    maxStock: 1,
    customSummary: summaryParts + (custState.note ? ` • Ghi chú: ${custState.note}` : '')
  });

  saveStore();
  updateCartUI();
  if (goCheckoutNow) {
    window.location.href = 'checkout.html?deposit=1';
  } else {
    showToast(`Đã thêm sản phẩm tự thiết kế (${formatVND(receipt.total)}) vào giỏ.`);
  }
}

window.onBloomLocationChange = syncCustomizerShopDropdown;

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('studio');
  custState.mode = getQueryParam('mode') === 'cake' ? 'cake' : 'flower';
  syncCustomizerShopDropdown();
  updateCustomizerTabsUI();
  renderCustomizerBody();
});
