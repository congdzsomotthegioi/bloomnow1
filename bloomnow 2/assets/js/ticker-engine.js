// =========================================================================
// BLOOMNOW V2 - TIMESTAMP-SYNCED FRESHNESS DECAY & LIMIT ORDER ENGINE
// =========================================================================
let decayEngineInterval = null;
let tickSaveCounter = 0;

function triggerDemandRebound(prod) {
  if (!prod.ticker || !prod.ticker.enabled || prod.stock <= 0) return;
  const tk = prod.ticker;
  const freezeMin = Math.max(1, Number(getPricingConfig().reboundFreezeMin || 20));
  tk.reboundFreezeSec = freezeMin * 60;
  if (prod.price < prod.basePrice) {
    prod.price = Math.min(prod.basePrice, prod.price + tk.stepAmount);
    tk.atFloor = prod.price <= tk.blindFloorPrice;
  }
}

function applyDecayDrop(p, silent = false) {
  const tk = p.ticker;
  if (!tk || !tk.enabled || !isProductPublic(p) || p.stock <= 0 || tk.atFloor || tk.reboundFreezeSec > 0) return false;

  const nextPrice = Math.max(tk.blindFloorPrice, p.price - tk.stepAmount);
  if (nextPrice < p.price) {
    if (!p.originalPrice || p.originalPrice < p.basePrice) p.originalPrice = p.basePrice;
    p.price = nextPrice;
    tk.remainingSec = tk.intervalSec;
    if (p.price <= tk.blindFloorPrice) tk.atFloor = true;
    checkAutoMatchLimitOrders(p, silent);
    return true;
  }
  tk.atFloor = true;
  return false;
}

function catchUpTickerElapsed() {
  const now = Date.now();
  const rawElapsed = Math.floor((now - (state.lastTickAt || now)) / 1000);
  const elapsed = Math.max(0, Math.min(rawElapsed, 7200));
  if (elapsed <= 0) return;

  PRODUCTS.forEach(p => {
    if (!p.ticker || !p.ticker.enabled || !isProductPublic(p) || p.stock <= 0) return;
    const tk = p.ticker;
    let rem = elapsed;

    if (tk.reboundFreezeSec > 0) {
      if (rem < tk.reboundFreezeSec) {
        tk.reboundFreezeSec -= rem;
        return;
      }
      rem -= tk.reboundFreezeSec;
      tk.reboundFreezeSec = 0;
    }

    while (rem > 0 && !tk.atFloor) {
      if (rem < tk.remainingSec) {
        tk.remainingSec -= rem;
        rem = 0;
      } else {
        rem -= tk.remainingSec;
        const dropped = applyDecayDrop(p, true);
        if (!dropped) break;
      }
    }
  });

  state.lastTickAt = now;
  saveStore();
}

function startFreshnessDecayEngine() {
  catchUpTickerElapsed();
  clearInterval(decayEngineInterval);
  decayEngineInterval = setInterval(() => {
    let needRerender = false;
    state.lastTickAt = Date.now();

    PRODUCTS.forEach(p => {
      if (!p.ticker || !p.ticker.enabled || !isProductPublic(p) || p.stock <= 0) return;
      const tk = p.ticker;
      if (tk.reboundFreezeSec > 0) {
        tk.reboundFreezeSec--;
        document.querySelectorAll(`[data-ticker-id="${p.id}"]`).forEach(el => {
          el.textContent = formatCountdownMMSS(tk.reboundFreezeSec);
        });
        if (tk.reboundFreezeSec === 0) needRerender = true;
        return;
      }
      if (tk.atFloor) return;

      tk.remainingSec--;
      if (tk.remainingSec <= 0) {
        applyDecayDrop(p);
        needRerender = true;
      } else {
        document.querySelectorAll(`[data-ticker-id="${p.id}"]`).forEach(el => {
          el.textContent = formatCountdownMMSS(tk.remainingSec);
        });
      }
    });

    tickSaveCounter++;
    if (needRerender || tickSaveCounter >= 5) {
      tickSaveCounter = 0;
      saveStore();
    }
    if (needRerender && typeof window.onBloomTickerUpdate === 'function') {
      window.onBloomTickerUpdate();
    }
  }, 1000);
}

function simulateDecayStep() {
  let droppedCount = 0;
  PRODUCTS.forEach(p => {
    if (!p.ticker || !p.ticker.enabled || !isProductPublic(p) || p.stock <= 0) return;
    const tk = p.ticker;
    if (tk.reboundFreezeSec > 0 || tk.atFloor) return;
    if (tk.curve === 'heat') {
      if (applyDecayDrop(p)) droppedCount++;
    } else if (tk.curve === 'chilled') {
      tk.remainingSec = Math.max(0, tk.remainingSec - Math.ceil(tk.intervalSec * 0.55));
      if (tk.remainingSec <= 0 && applyDecayDrop(p)) droppedCount++;
    } else {
      tk.remainingSec = Math.max(0, tk.remainingSec - Math.ceil(tk.intervalSec * 0.45));
      if (tk.remainingSec <= 0 && applyDecayDrop(p)) droppedCount++;
    }
  });
  state.lastTickAt = Date.now();
  saveStore();
  updateLimitOrderBadges();
  if (typeof window.onBloomTickerUpdate === 'function') window.onBloomTickerUpdate();

  showToast(droppedCount > 0
    ? `Đã trượt giá ${droppedCount} mẻ hàng (Bánh nóng giảm nhanh hơn Bánh lạnh và Hoa).`
    : 'Đã tua nhanh đồng hồ độ tươi. Bấm thêm lần nữa để kích hoạt nhịp trượt tiếp theo.');
}

function checkAutoMatchLimitOrders(p, silent = false) {
  const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  const matching = state.limitOrders.filter(
    o => o.productId === p.id && o.status === 'active' && p.price <= o.targetPrice
  );
  matching.forEach(order => {
    if (p.stock <= 0) {
      order.status = 'missed';
      return;
    }
    order.status = 'matched';
    order.matchedPrice = p.price;
    order.matchedAt = getNowTimeStr();

    // Nếu khớp lệnh thuộc tài khoản đang đăng nhập thì đưa vào giỏ luôn
    if (!user || !order.buyerId || order.buyerId === user.id) {
      const existing = state.cart.find(c => c.id === p.id);
      if (existing) {
        existing.price = p.price;
        existing.fromLimitOrder = true;
      } else {
        state.cart.push({
          id: p.id, sku: p.sku, name: p.name, price: p.price,
          costPrice: p.costPrice,
          shopId: p.shopId, category: p.category, image: p.images[0],
          qty: 1, isCustom: false, maxStock: p.stock, fromLimitOrder: true
        });
      }
      updateCartUI();
      if (!silent) {
        showToast(`Khớp lệnh tự động: "${p.name}" ở giá ${formatVND(p.price)}. Đã khóa vào giỏ hàng.`);
      }
    }
    updateLimitOrderBadges();
  });
}

function cancelLimitOrder(orderId) {
  const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  state.limitOrders = state.limitOrders.filter(o => {
    if (o.id !== orderId) return true;
    if (user && user.role !== 'admin' && o.buyerId && o.buyerId !== user.id) return true;
    return false;
  });
  saveStore();
  updateLimitOrderBadges();
  if (typeof window.onBloomTickerUpdate === 'function') window.onBloomTickerUpdate();
  showToast('Đã hủy lệnh chờ.');
}

function updateLimitOrderBadges() {
  const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  const activeCnt = user
    ? state.limitOrders.filter(o => o.status === 'active' && (user.role === 'admin' || o.buyerId === user.id)).length
    : 0;
  document.querySelectorAll('[data-limit-badge]').forEach(el => {
    el.textContent = activeCnt;
    if (el.dataset.hideZero === 'true') {
      el.classList.toggle('hidden', activeCnt === 0);
    }
  });
}
