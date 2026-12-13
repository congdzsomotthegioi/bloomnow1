function renderSeasonalStats(seasonKey) {
  document.querySelectorAll('.season-btn').forEach(btn => {
    const active = btn.dataset.season === seasonKey;
    btn.className = active
      ? 'season-btn px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#000000] text-white'
      : 'season-btn px-3 py-1.5 rounded-full text-[11px] font-medium bg-white text-[#6B6B6B] border border-[#E4E4E4] hover:border-[#000000]';
  });

  const data = SEASONAL_DATA[seasonKey] || SEASONAL_DATA.all;
  const el = document.getElementById('seasonalStatsBody');
  if (!el) return;
  el.innerHTML = `
    <div class="text-xs font-semibold text-[#000000]">${data.title.replace('—', '|')}</div>
    <div class="flex flex-wrap gap-4 text-[11px] text-[#555555]">
      <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-[#000000]"></span>Hoa dịp lễ &amp; Partner</span>
      <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-[#4A4A4A]"></span>Bánh kem thiết kế</span>
      <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-[#8A8A8A]"></span>Bánh ra lò theo mẻ</span>
      <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm bg-[#BDBDBD]"></span>Đơn doanh nghiệp B2B</span>
    </div>

    <div class="space-y-3.5 border border-[#E4E4E4] rounded-xl p-4 bg-[#FAFAFA]">
      ${data.bars.map(b => `
        <div class="space-y-1.5">
          <div class="flex flex-wrap justify-between gap-2 text-[11px]">
            <span class="font-semibold text-[#000000]">${b.label}</span>
            <span class="font-mono text-[#6B6B6B] tabular-nums">Hoa ${b.floral} • Bánh kem ${b.cake} • Bánh mẻ ${b.pastry} • B2B ${b.b2b}</span>
          </div>
          <div class="grid grid-cols-4 gap-2">
            <div class="h-2.5 bg-white rounded-full overflow-hidden border border-[#E4E4E4]"><div class="h-full bg-[#000000] rounded-full" style="width:${b.floral}%"></div></div>
            <div class="h-2.5 bg-white rounded-full overflow-hidden border border-[#E4E4E4]"><div class="h-full bg-[#4A4A4A] rounded-full" style="width:${b.cake}%"></div></div>
            <div class="h-2.5 bg-white rounded-full overflow-hidden border border-[#E4E4E4]"><div class="h-full bg-[#8A8A8A] rounded-full" style="width:${b.pastry}%"></div></div>
            <div class="h-2.5 bg-white rounded-full overflow-hidden border border-[#E4E4E4]"><div class="h-full bg-[#BDBDBD] rounded-full" style="width:${b.b2b}%"></div></div>
          </div>
        </div>
      `).join('')}
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      ${data.insights.map(ins => `
        <div class="p-3.5 border border-[#E4E4E4] rounded-xl bg-white space-y-1">
          <div class="text-[10px] font-semibold uppercase tracking-wider text-[#6B6B6B]">${ins.k}</div>
          <div class="text-xs font-medium text-[#000000] leading-snug">${ins.v}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function updatePartnerCalculator() {
  const months = Number(document.getElementById('calcMonths').value);
  const orders = Number(document.getElementById('calcOrders').value);
  const newCust = Number(document.getElementById('calcNewCust').value);

  document.getElementById('calcMonthsVal').textContent = `${months} tháng`;
  document.getElementById('calcOrdersVal').textContent = `${orders} đơn`;
  document.getElementById('calcNewCustVal').textContent = `${newCust} khách`;

  let tier = 'Hạng Khởi Hành';
  let fee = 12.0;
  let perks = 'Gian hàng tiêu chuẩn và bảo vệ chống bom hàng';

  if (months >= 12 || orders >= 400 || newCust >= 250) {
    tier = 'Hạng Chiến Lược';
    fee = 5.5;
    perks = 'Miễn phí banner 14/2, 8/3, 20/10 • Ưu tiên đơn B2B • Tài trợ 50% bao bì giữ nhiệt';
  } else if (months >= 3 || orders >= 150 || newCust >= 80) {
    tier = 'Hạng Đồng Hành';
    fee = 8.5;
    perks = 'Tặng gói quay video 12s / ảnh quầy hàng tháng • Đẩy Top 3km • Báo cáo nhu cầu theo giờ';
  }

  const savedPerMonth = Math.round(orders * 260000 * ((12.0 - fee) / 100));
  document.getElementById('partnerCalcResult').innerHTML = `
    <div>
      <div class="text-[10px] uppercase tracking-wider text-[#6B6B6B]">Hạng đối tác</div>
      <div class="text-sm font-semibold text-[#000000] mt-0.5">${tier} (Phí ${fee}%)</div>
    </div>
    <div>
      <div class="text-[10px] uppercase tracking-wider text-[#6B6B6B]">Ước tính tiết kiệm / tháng</div>
      <div class="text-sm font-semibold text-[#000000] tabular-nums mt-0.5">${formatVND(savedPerMonth)} <span class="text-[10px] font-normal text-[#6B6B6B]">(so với 12%)</span></div>
    </div>
    <div>
      <div class="text-[10px] uppercase tracking-wider text-[#6B6B6B]">Đặc quyền mở khóa</div>
      <div class="text-[11px] text-[#000000] mt-0.5 leading-snug">${perks}</div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  initBloomLayout('partner');
  renderSeasonalStats('all');
  updatePartnerCalculator();
});
