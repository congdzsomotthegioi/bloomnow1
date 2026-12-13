// =========================================================================
// BLOOMNOW - SHARED STATIC DATA (EXTRACTED FROM ORIGINAL SINGLE-PAGE FILE)
// =========================================================================

const DISTRICTS = {
  'binh-thanh': { name: 'Quận Bình Thạnh', short: 'Bình Thạnh', defaultStreet: '218 Điện Biên Phủ, P.17' },
  'quan-1':     { name: 'Quận 1', short: 'Quận 1', defaultStreet: '68 Nguyễn Huệ, P. Bến Nghé' },
  'quan-3':     { name: 'Quận 3', short: 'Quận 3', defaultStreet: '124 Võ Văn Tần, P. Võ Thị Sáu' },
  'phu-nhuan':  { name: 'Quận Phú Nhuận', short: 'Phú Nhuận', defaultStreet: '95 Phan Xích Long, P.2' },
  'thu-duc':    { name: 'TP. Thủ Đức', short: 'TP. Thủ Đức', defaultStreet: '45 Thảo Điền, P. Thảo Điền' }
};

const DEFAULT_SHOPS = [
  {
    id: 'bo-lat',
    name: 'Tiệm Bánh Bơ Lạt',
    address: '142 Phan Xích Long, P.2, Q. Phú Nhuận',
    hours: '07:00 – 21:00',
    avatar: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=240&q=80',
    desc: 'Lò bánh nướng thủ công dùng 100% bơ Pháp, ra lò 3 mẻ cố định mỗi ngày.',
    distances: { 'binh-thanh': 1.1, 'quan-1': 2.9, 'quan-3': 2.2, 'phu-nhuan': 0.8, 'thu-duc': 4.4 },
    reviews: [
      { user: 'Ngọc Anh', rating: 5, date: 'Hôm nay, 14:20', text: 'Croissant giao tới còn ấm, tách lớp giòn rụm đúng như ảnh thật tiệm chụp.', photo: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80' },
      { user: 'Quốc Khánh', rating: 5, date: 'Hôm qua', text: 'Đặt mẻ 15:30 cho văn phòng, bánh tart trứng mịn thơm không bị tanh.', photo: '' }
    ]
  },
  {
    id: 'nha-nang',
    name: 'Florist Nhà Nắng',
    address: '86 Nguyễn Công Trứ, P.19, Q. Bình Thạnh',
    hours: '07:30 – 21:30',
    avatar: 'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=240&q=80',
    desc: 'Tiệm hoa nghệ thuật cắm mới theo khung giờ, hoa nhập Đà Lạt & Hà Lan mỗi sáng.',
    distances: { 'binh-thanh': 0.8, 'quan-1': 1.3, 'quan-3': 2.5, 'phu-nhuan': 2.8, 'thu-duc': 3.6 },
    reviews: [
      { user: 'Đức Huy', rating: 5, date: 'Hôm nay, 11:10', text: 'Mua bó hồng Juliet tặng gấp sinh nhật, giá rõ ràng không cần inbox chờ đợi.', photo: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=400&q=80' },
      { user: 'Bảo Trân', rating: 4, date: '2 ngày trước', text: 'Hoa tươi giữ được gần 5 ngày, giấy gói tinh tế y hình.', photo: '' }
    ]
  },
  {
    id: 'me-nuong',
    name: 'Mẻ Nướng Sài Gòn',
    address: '54 Võ Văn Tần, P. Võ Thị Sáu, Q.3',
    hours: '07:00 – 21:30',
    avatar: 'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=240&q=80',
    desc: 'Chuyên bánh Bento tối giản, Tiramisu Ý và đồ uống thủ công pha mới hằng ngày.',
    distances: { 'binh-thanh': 3.1, 'quan-1': 1.0, 'quan-3': 0.8, 'phu-nhuan': 2.3, 'thu-duc': 4.9 },
    reviews: [
      { user: 'Minh Khôi', rating: 5, date: 'Hôm qua', text: 'Bánh Bento dâu tây ít ngọt, giao GrabExpress 25 phút vẫn nguyên vẹn form.', photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80' },
      { user: 'Phương Thảo', rating: 5, date: '3 ngày trước', text: 'Tiramisu đậm vị cà phê và Cold Brew cam vàng uống rất hợp buổi chiều.', photo: '' }
    ]
  },
  {
    id: 'cuc-dai',
    name: 'Tiệm Hoa Cúc Dại',
    address: '29 Nguyễn Gia Trí (D2), P.25, Q. Bình Thạnh',
    hours: '08:00 – 21:00',
    avatar: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=240&q=80',
    desc: 'Hoa mini để bàn văn phòng, hoa cắt cành cuối ngày và giỏ hoa chúc mừng sẵn ngay.',
    distances: { 'binh-thanh': 1.2, 'quan-1': 3.5, 'quan-3': 4.1, 'phu-nhuan': 3.2, 'thu-duc': 2.1 },
    reviews: [
      { user: 'Thảo Vy', rating: 5, date: 'Hôm nay, 10:05', text: 'Bó hướng dương mini dễ thương lắm, đặt cuối ngày còn được giảm 20%.', photo: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=400&q=80' },
      { user: 'Hoàng Nam', rating: 5, date: '2 ngày trước', text: 'Giỏ hoa chúc mừng giao đúng hẹn, ảnh thực tế 100%.', photo: '' }
    ]
  }
];

const DEFAULT_PRODUCTS = [
  // TIER 1: TRAFFIC DRIVERS
  {
    id: 'p1', sku: 'BN-BK01',
    name: 'Croissant Bơ Pháp Ngàn Lớp (Hộp 2 cái)',
    shopId: 'bo-lat', category: 'banh-me', catLabel: 'Bánh ra lò theo mẻ',
    slot: '15:30', timestamp: 'Vừa ra lò 15:30', freshnessRank: 1,
    price: 88000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 5, unit: 'phần', soldTotal: 342, avgPerDay: 24,
    specs: {
      size: '2 bánh lớn (85g/cái) • Hộp giấy kraft thoáng khí',
      flavor: 'Bơ lạt Pháp Elle & Vire 82%, vỏ giòn rụm',
      completedAt: '15:30 hôm nay tại lò',
      storage: 'Ngon nhất trong 6 giờ hoặc làm nóng nồi chiên 160°C trong 2 phút'
    },
    images: [
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Lan Phương', rating: 5, date: 'Hôm nay, 15:48', text: 'Vừa ra lò đặt nhận trong 20 phút còn nóng giòn.', photo: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80' }
    ]
  },
  {
    id: 'p2', sku: 'BN-BK02',
    name: 'Tart Trứng Ngàn Lớp Nướng Caramel (Hộp 4 cái)',
    shopId: 'bo-lat', category: 'banh-me', catLabel: 'Bánh ra lò theo mẻ',
    slot: '15:30', timestamp: 'Vừa ra lò 15:30', freshnessRank: 2,
    price: 76000, originalPrice: 95000, isEod: true, eodDiscountLabel: 'Ưu đãi cuối ngày -20%',
    stock: 4, unit: 'hộp', soldTotal: 289, avgPerDay: 19,
    specs: {
      size: 'Hộp 4 bánh đường kính 6.5cm',
      flavor: 'Kem trứng béo mịn, mặt nướng cháy nhẹ caramel',
      completedAt: '15:30 hôm nay',
      storage: 'Dùng ngon trong ngày hoặc giữ mát tủ lạnh 24h'
    },
    images: [
      'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Tấn Phát', rating: 5, date: 'Hôm qua', text: 'Giá ưu đãi cuối ngày siêu hời, nhân kem rất thơm.', photo: '' }
    ]
  },
  {
    id: 'p3', sku: 'BN-BK03',
    name: 'Tiramisu Cacao Ý Mascarpone (Hộp thiếc 350g)',
    shopId: 'me-nuong', category: 'banh-me', catLabel: 'Bánh ra lò theo mẻ',
    slot: '11:30', timestamp: 'Hoàn thiện 11:30', freshnessRank: 5,
    price: 125000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 6, unit: 'hộp', soldTotal: 215, avgPerDay: 14,
    specs: {
      size: 'Hộp thiếc 10x10cm (350g) kèm đá gel giữ lạnh',
      flavor: 'Mascarpone Ý, espresso rang mộc, cacao nguyên chất',
      completedAt: '11:30 hôm nay',
      storage: 'Bảo quản ngăn mát 2–5°C, dùng ngon trong 48 giờ'
    },
    images: [
      'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Khánh Vy', rating: 5, date: '2 ngày trước', text: 'Không quá ngọt, thơm mùi cà phê thật.', photo: '' }
    ]
  },
  {
    id: 'p4', sku: 'BN-BK04',
    name: 'Cookies Socola Đen Muối Biển (Túi 4 bánh lớn)',
    shopId: 'bo-lat', category: 'banh-me', catLabel: 'Bánh ra lò theo mẻ',
    slot: '07:30', timestamp: 'Vừa ra lò 07:30', freshnessRank: 9,
    price: 62000, originalPrice: 82000, isEod: true, eodDiscountLabel: 'Ưu đãi cuối ngày -24%',
    stock: 3, unit: 'túi', soldTotal: 198, avgPerDay: 15,
    specs: {
      size: '4 bánh lớn (60g/cái) • Túi zip giữ giòn',
      flavor: 'Bơ nâu nấu chậm, socola Marou 70%, muối biển hạt mịn',
      completedAt: '07:30 hôm nay',
      storage: 'Nhiệt độ phòng 3 ngày trong túi kín'
    },
    images: [
      'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p5', sku: 'BN-FL01',
    name: 'Bó Hoa Hướng Dương Mini Để Bàn Văn Phòng',
    shopId: 'cuc-dai', category: 'hoa-mini', catLabel: 'Hoa mini để bàn',
    slot: '16:00', timestamp: 'Vừa cắm 16:00', freshnessRank: 3,
    price: 99000, originalPrice: 125000, isEod: true, eodDiscountLabel: 'Ưu đãi cuối ngày -21%',
    stock: 3, unit: 'bó', soldTotal: 264, avgPerDay: 17,
    specs: {
      size: '3 bông hướng dương mini + cúc tana • Cao 28cm',
      flavor: 'Tông vàng nắng ấm, gói giấy kraft tối giản',
      completedAt: '16:00 hôm nay',
      storage: 'Cắm nước sạch, thay nước mỗi ngày, tươi 4–5 ngày'
    },
    images: [
      'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Hà My', rating: 5, date: 'Hôm qua', text: 'Để bàn làm việc sáng bừng góc phòng, giao cực nhanh.', photo: '' }
    ]
  },
  {
    id: 'p6', sku: 'BN-FL02',
    name: 'Bình Hoa Tulip Trắng Mini Kèm Bình Thủy Tinh',
    shopId: 'nha-nang', category: 'hoa-mini', catLabel: 'Hoa mini để bàn',
    slot: '16:00', timestamp: 'Vừa cắm 16:05', freshnessRank: 2,
    price: 175000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 2, unit: 'bình', soldTotal: 148, avgPerDay: 10,
    specs: {
      size: '5 cành Tulip Hà Lan + Bình thủy tinh cao 16cm',
      flavor: 'Tông trắng kem thanh lịch, hoa búp chớm nở',
      completedAt: '16:05 hôm nay',
      storage: 'Đặt nơi mát tránh nắng trực tiếp, tặng kèm gói dưỡng hoa'
    },
    images: [
      'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p7', sku: 'BN-DR01',
    name: 'Cold Brew Cam Vàng Thủ Công (Chai 330ml)',
    shopId: 'me-nuong', category: 'do-uong', catLabel: 'Đồ uống thủ công',
    slot: '07:30', timestamp: 'Đóng chai 07:30', freshnessRank: 10,
    price: 58000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 9, unit: 'chai', soldTotal: 412, avgPerDay: 28,
    specs: {
      size: 'Chai thủy tinh 330ml (không đá giữ nguyên vị)',
      flavor: 'Arabica Cầu Đất ủ lạnh 18 giờ, hậu vị cam vàng thanh mát',
      completedAt: '07:30 hôm nay',
      storage: 'Giữ lạnh ngăn mát, ngon nhất trong 48 giờ'
    },
    images: [
      'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p8', sku: 'BN-DR02',
    name: 'Trà Vải Hoa Nhài Ủ Lạnh (Chai 350ml)',
    shopId: 'me-nuong', category: 'do-uong', catLabel: 'Đồ uống thủ công',
    slot: '11:30', timestamp: 'Pha mới 11:30', freshnessRank: 6,
    price: 52000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 8, unit: 'chai', soldTotal: 305, avgPerDay: 21,
    specs: {
      size: 'Chai 350ml kèm 3 trái vải tươi giòn',
      flavor: 'Trà lài Bảo Lộc ủ lạnh ít đường, thơm dịu tự nhiên',
      completedAt: '11:30 hôm nay',
      storage: 'Uống lạnh trực tiếp hoặc thêm đá viên'
    },
    images: [
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },

  // TIER 2: PROFIT DRIVERS (UNIQUE / LIMITED)
  {
    id: 'p9', sku: 'BN-CK01',
    name: 'Bánh Kem Bento Dâu Tây Tươi (Mẫu Sẵn #14)',
    shopId: 'me-nuong', category: 'banh-kem', catLabel: 'Bánh kem thiết kế',
    slot: '15:30', timestamp: 'Trang trí 15:25', freshnessRank: 2,
    price: 360000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 1, unit: 'ổ', soldTotal: 176, avgPerDay: 11,
    specs: {
      size: 'Size 12cm (2–4 người ăn) • Kèm hộp bã mía & nến',
      flavor: 'Cốt vani mềm ẩm, mứt dâu Đà Lạt tự nấu, kem whipping ít ngọt',
      completedAt: '15:25 hôm nay',
      storage: 'Giữ ngăn mát tủ lạnh, tặng kèm túi đá gel khi giao'
    },
    images: [
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Anh Tuấn', rating: 5, date: 'Hôm qua', text: 'Mẫu sẵn rất đẹp, nhờ tiệm viết thêm chữ lên bánh cực khéo.', photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80' }
    ]
  },
  {
    id: 'p10', sku: 'BN-CK02',
    name: 'Bánh Sinh Nhật Matcha Uji Kem Tươi (Size 16cm)',
    shopId: 'bo-lat', category: 'banh-kem', catLabel: 'Bánh kem thiết kế',
    slot: '11:30', timestamp: 'Trang trí 11:45', freshnessRank: 4,
    price: 495000, originalPrice: 580000, isEod: true, eodDiscountLabel: 'Ưu đãi cuối ngày -15%',
    stock: 2, unit: 'ổ', soldTotal: 112, avgPerDay: 7,
    specs: {
      size: 'Size 16cm (6–8 người ăn) • Cao 9cm',
      flavor: 'Bột trà xanh Uji Nhật Bản, kem tươi béo nhẹ thanh mát',
      completedAt: '11:45 hôm nay',
      storage: 'Giữ lạnh 2–5°C, dùng ngon nhất trong 24 giờ'
    },
    images: [
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1519340333755-56e9c1d04579?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p11', sku: 'BN-FL03',
    name: 'Bó Hoa Hồng Kem Pastel Độc Bản (Mẫu #08)',
    shopId: 'nha-nang', category: 'hoa-nghe-thuat', catLabel: 'Hoa nghệ thuật',
    slot: '16:00', timestamp: 'Vừa cắm 16:08', freshnessRank: 1,
    price: 680000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 1, unit: 'bó', soldTotal: 186, avgPerDay: 9,
    specs: {
      size: '15 cành hồng Juliet & hồng kem dâu • Cao 50cm × Rộng 38cm',
      flavor: 'Tông cam kem pastel nhẹ nhàng, giấy lụa Hàn Quốc + lá bạc',
      completedAt: '16:08 hôm nay (Duy nhất 1 mẫu)',
      storage: 'Có bông giữ ẩm gốc hoa, tặng kèm túi giấy trong suốt'
    },
    images: [
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Minh Quân', rating: 5, date: '2 ngày trước', text: 'Ảnh chụp tại tiệm sao nhận y hệt vậy, bạn gái rất thích.', photo: '' }
    ]
  },
  {
    id: 'p12', sku: 'BN-FL04',
    name: 'Giỏ Hoa Cúc Mẫu Đơn & Tulip Chúc Mừng',
    shopId: 'cuc-dai', category: 'hoa-nghe-thuat', catLabel: 'Hoa nghệ thuật',
    slot: '16:00', timestamp: 'Vừa cắm 16:02', freshnessRank: 3,
    price: 890000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 1, unit: 'giỏ', soldTotal: 94, avgPerDay: 5,
    specs: {
      size: '6 cúc mẫu đơn nhập + 5 tulip + hồng kem • Giỏ mây đan 45cm',
      flavor: 'Tông hồng phấn – kem sáng sang trọng, phù hợp tặng khai trương/sinh nhật',
      completedAt: '16:02 hôm nay (Duy nhất 1 giỏ)',
      storage: 'Cắm xốp giữ ẩm chuyên dụng, tươi 4–6 ngày'
    },
    images: [
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  // ====== MẶT HÀNG MỞ RỘNG THEO DỊP LỄ, SINH NHẬT, PARTNER & BẠN BÈ ======
  {
    id: 'p13', sku: 'BN-PT01',
    name: 'Bó Hoa Hồng Đỏ Ecuador & Baby Trắng Tặng Người Yêu (12 bông)',
    shopId: 'nha-nang', category: 'hoa-nghe-thuat', catLabel: 'Hoa tặng Người Yêu / Partner',
    occasions: ['occ-partner', 'occ-dip-le', 'occ-sinh-nhat'],
    slot: '16:00', timestamp: 'Vừa cắm 16:06', freshnessRank: 1,
    price: 590000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 2, unit: 'bó', soldTotal: 238, avgPerDay: 13,
    specs: {
      size: '12 bông hồng đỏ Ecuador + 2 cụm Baby Hà Lan • Cao 52cm',
      flavor: 'Tông đỏ nhung lãng mạn, giấy lụa đen viền kem & nơ satin',
      completedAt: '16:06 hôm nay tại tiệm',
      storage: 'Có ống giữ nước từng cành, tươi 5–6 ngày'
    },
    breakdown: [
      { name: 'Hồng Đỏ Ecuador nhập khẩu', qty: 12, unit: 'bông', unitPrice: 35000 },
      { name: 'Cụm Baby trắng Hà Lan', qty: 2, unit: 'cụm', unitPrice: 35000 },
      { name: 'Giấy lụa Hàn Quốc + Ruy băng satin', qty: 1, unit: 'bộ', unitPrice: 45000 },
      { name: 'Công nghệ nhân bó & dưỡng gốc', qty: 1, unit: 'lần', unitPrice: 55000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Tuấn Kiệt', rating: 5, date: 'Hôm nay, 14:15', text: 'Công khai rõ giá từng bông hồng Ecuador nên đặt rất yên tâm, hoa to đẹp.', photo: '' }
    ]
  },
  {
    id: 'p14', sku: 'BN-PT02',
    name: 'Hộp Hoa Tulip Hồng & 4 Bánh Macaron Pháp Kỷ Niệm Partner',
    shopId: 'nha-nang', category: 'hoa-nghe-thuat', catLabel: 'Quà kỷ niệm Partner',
    occasions: ['occ-partner', 'occ-sinh-nhat'],
    slot: '16:00', timestamp: 'Hoàn thiện 16:00', freshnessRank: 2,
    price: 540000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 2, unit: 'hộp', soldTotal: 164, avgPerDay: 9,
    specs: {
      size: '7 cành Tulip hồng Hà Lan + 4 Macaron vị dâu/vani • Hộp mica 25cm',
      flavor: 'Tông hồng phấn ngọt ngào, kết hợp bánh thủ công ít ngọt',
      completedAt: '16:00 hôm nay',
      storage: 'Giữ mát dưới 24°C, bánh dùng ngon trong 24 giờ'
    },
    breakdown: [
      { name: 'Tulip hồng Hà Lan', qty: 7, unit: 'cành', unitPrice: 35000 },
      { name: 'Bánh Macaron Pháp thủ công', qty: 4, unit: 'cái', unitPrice: 28000 },
      { name: 'Lá bạc & hoa phụ phối hộp', qty: 1, unit: 'bộ', unitPrice: 43000 },
      { name: 'Hộp mica cao cấp + Công cắm', qty: 1, unit: 'bộ', unitPrice: 140000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558326567-98ae2405596b?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p15', sku: 'BN-BD01',
    name: 'Combo Sinh Nhật Bento Kem Vani Dâu + Bó Cúc Tana Mini',
    shopId: 'me-nuong', category: 'banh-kem', catLabel: 'Combo Quà Sinh Nhật',
    occasions: ['occ-sinh-nhat', 'occ-partner', 'occ-ban-be'],
    slot: '15:30', timestamp: 'Hoàn thiện 15:35', freshnessRank: 1,
    price: 445000, originalPrice: 485000, isEod: true, eodDiscountLabel: 'Combo tiết kiệm -8%',
    stock: 2, unit: 'set', soldTotal: 218, avgPerDay: 14,
    specs: {
      size: '1 bánh Bento 12cm + 1 bó Cúc Tana mini + thiệp & bộ nến xoắn',
      flavor: 'Cốt vani Pháp, mứt dâu tây tươi, hoa cúc tana Đà Lạt',
      completedAt: '15:35 hôm nay',
      storage: 'Kèm túi giữ nhiệt đá gel khi giao hỏa tốc'
    },
    breakdown: [
      { name: 'Cốt bánh Bento Vani 12cm', qty: 1, unit: 'ổ', unitPrice: 140000 },
      { name: 'Lớp kem Whipping & mứt Dâu Đà Lạt', qty: 1, unit: 'phần', unitPrice: 75000 },
      { name: 'Dâu tươi trang trí + Công vẽ chữ', qty: 1, unit: 'phần', unitPrice: 65000 },
      { name: 'Bó Cúc Tana mini kèm giấy kraft', qty: 1, unit: 'bó', unitPrice: 120000 },
      { name: 'Hộp đôi quà tặng + Nến & Thiệp', qty: 1, unit: 'bộ', unitPrice: 45000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: [
      { user: 'Khánh Linh', rating: 5, date: 'Hôm qua', text: 'Mua 1 combo có đủ cả bánh lẫn hoa mừng sinh nhật bạn thân, siêu tiện!', photo: '' }
    ]
  },
  {
    id: 'p16', sku: 'BN-BD02',
    name: 'Bánh Sinh Nhật Dâu Tằm Việt Quất Kem Mascarpone (Size 16cm)',
    shopId: 'bo-lat', category: 'banh-kem', catLabel: 'Bánh kem thiết kế',
    occasions: ['occ-sinh-nhat'],
    slot: '11:30', timestamp: 'Trang trí 11:40', freshnessRank: 4,
    price: 520000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 2, unit: 'ổ', soldTotal: 134, avgPerDay: 8,
    specs: {
      size: 'Size 16cm (6–8 người) • 3 lớp cốt chiffon mềm ẩm',
      flavor: 'Kem phô mai Mascarpone, mứt việt quất chua nhẹ, dâu tằm tươi',
      completedAt: '11:40 hôm nay',
      storage: 'Bảo quản tủ mát 2–5°C, dùng ngon trong 24 giờ'
    },
    breakdown: [
      { name: '3 lớp cốt Chiffon Vani Size 16cm', qty: 1, unit: 'bộ', unitPrice: 210000 },
      { name: '2 lớp kem Mascarpone Ý ít ngọt', qty: 2, unit: 'lớp', unitPrice: 55000 },
      { name: 'Mứt việt quất & dâu tằm tươi phủ mặt', qty: 1, unit: 'phần', unitPrice: 105000 },
      { name: 'Hộp mica ruy băng + Công nghệ nhân', qty: 1, unit: 'bộ', unitPrice: 95000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p17', sku: 'BN-HL01',
    name: 'Lẵng Hoa Hồng Cam Spirit & Lan Hồ Điệp Chúc Mừng Khai Trương',
    shopId: 'cuc-dai', category: 'hoa-nghe-thuat', catLabel: 'Hoa Dịp Lễ & Khai Trương',
    occasions: ['occ-dip-le'],
    slot: '16:00', timestamp: 'Vừa cắm 15:55', freshnessRank: 2,
    price: 960000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 1, unit: 'lẵng', soldTotal: 88, avgPerDay: 5,
    specs: {
      size: '12 Hồng Cam Spirit + 3 cành Lan Hồ Điệp + 4 Hướng Dương • Cao 60cm',
      flavor: 'Tông cam vàng tài lộc, tặng kèm bảng chúc mừng in tên công ty',
      completedAt: '15:55 hôm nay',
      storage: 'Xốp cắm giữ ẩm sâu, trưng đẹp 5–7 ngày'
    },
    breakdown: [
      { name: 'Hồng Cam Spirit Đà Lạt loại 1', qty: 12, unit: 'cành', unitPrice: 28000 },
      { name: 'Lan Hồ Điệp trắng/vàng cắt cành', qty: 3, unit: 'cành', unitPrice: 95000 },
      { name: 'Hướng dương & lá bạc nhập khẩu', qty: 4, unit: 'cành', unitPrice: 30000 },
      { name: 'Giỏ mây lớn + Bảng chúc mừng + Công cắm', qty: 1, unit: 'bộ', unitPrice: 219000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p18', sku: 'BN-HL02',
    name: 'Bó Hoa Cẩm Tú Cầu Pastel & Hồng Ohara Quà 8/3 – 20/10',
    shopId: 'nha-nang', category: 'hoa-nghe-thuat', catLabel: 'Hoa Dịp Lễ',
    occasions: ['occ-dip-le', 'occ-partner', 'occ-sinh-nhat'],
    slot: '16:00', timestamp: 'Vừa cắm 16:04', freshnessRank: 2,
    price: 620000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 2, unit: 'bó', soldTotal: 192, avgPerDay: 11,
    specs: {
      size: '2 bông Cẩm Tú Cầu xanh pastel + 8 Hồng Ohara thơm • Cao 48cm',
      flavor: 'Hương thơm dịu ngọt, giấy gói voan mờ phong cách Hàn Quốc',
      completedAt: '16:04 hôm nay',
      storage: 'Xịt ẩm nhẹ cánh cẩm tú cầu mỗi ngày, tươi 4–5 ngày'
    },
    breakdown: [
      { name: 'Cẩm Tú Cầu pastel bông lớn', qty: 2, unit: 'bông', unitPrice: 85000 },
      { name: 'Hồng Ohara hồng thơm loại 1', qty: 8, unit: 'bông', unitPrice: 35000 },
      { name: 'Cành lá bạc & hoa sao tím phụ', qty: 1, unit: 'bó', unitPrice: 50000 },
      { name: 'Giấy gói voan Hàn + Công nghệ nhân', qty: 1, unit: 'bộ', unitPrice: 120000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p19', sku: 'BN-FR01',
    name: 'Bó Hoa Cúc Tana & Hướng Dương Tặng Bạn Thân / Tốt Nghiệp',
    shopId: 'cuc-dai', category: 'hoa-mini', catLabel: 'Hoa tặng Bạn Bè',
    occasions: ['occ-ban-be', 'occ-dip-le', 'occ-sinh-nhat'],
    slot: '16:00', timestamp: 'Vừa cắm 16:00', freshnessRank: 3,
    price: 185000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 4, unit: 'bó', soldTotal: 312, avgPerDay: 20,
    specs: {
      size: '5 bông hướng dương rực rỡ + 2 cụm Cúc Tana • Cao 38cm',
      flavor: 'Tông vàng trắng năng lượng tích cực, rất hợp chụp ảnh kỷ yếu & tặng bạn',
      completedAt: '16:00 hôm nay',
      storage: 'Cắm nước mát, giữ tươi 5 ngày'
    },
    breakdown: [
      { name: 'Hoa Hướng Dương bông vừa', qty: 5, unit: 'bông', unitPrice: 18000 },
      { name: 'Cụm Cúc Tana Đà Lạt', qty: 2, unit: 'cụm', unitPrice: 22000 },
      { name: 'Giấy kraft chống thấm + Nơ bố', qty: 1, unit: 'bộ', unitPrice: 21000 },
      { name: 'Công bó thủ công', qty: 1, unit: 'lần', unitPrice: 30000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p20', sku: 'BN-FR02',
    name: 'Hộp 6 Bánh Su Kem Vỏ Giòn Matcha & Hojicha Tặng Đồng Nghiệp',
    shopId: 'bo-lat', category: 'banh-me', catLabel: 'Bánh ra lò theo mẻ',
    occasions: ['occ-ban-be'],
    slot: '15:30', timestamp: 'Vừa ra lò 15:30', freshnessRank: 1,
    price: 118000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 4, unit: 'hộp', soldTotal: 276, avgPerDay: 18,
    specs: {
      size: '6 bánh Choux Craquelin (3 Matcha Uji + 3 Hojicha rang)',
      flavor: 'Vỏ bánh quy giòn tan, nhân kem lạnh béo nhẹ thơm trà Nhật',
      completedAt: '15:30 hôm nay',
      storage: 'Bơm nhân ngay trước khi giao, giữ lạnh ngon trong 12 giờ'
    },
    breakdown: [
      { name: 'Bánh Choux vỏ giòn nhân Matcha Uji', qty: 3, unit: 'cái', unitPrice: 18000 },
      { name: 'Bánh Choux vỏ giòn nhân Hojicha rang', qty: 3, unit: 'cái', unitPrice: 18000 },
      { name: 'Hộp giấy chia ngăn + Túi đá gel', qty: 1, unit: 'bộ', unitPrice: 10000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p21', sku: 'BN-FR03',
    name: 'Set Trà Chiều Bạn Bè: 4 Croissant Mini + 2 Cold Brew Cam Vàng',
    shopId: 'me-nuong', category: 'banh-me', catLabel: 'Quà Tặng Bạn Bè',
    occasions: ['occ-ban-be', 'occ-sinh-nhat'],
    slot: '15:30', timestamp: 'Vừa ra lò 15:32', freshnessRank: 2,
    price: 195000, originalPrice: 220000, isEod: true, eodDiscountLabel: 'Ưu đãi cuối ngày -11%',
    stock: 3, unit: 'set', soldTotal: 184, avgPerDay: 12,
    specs: {
      size: '4 Croissant bơ Pháp mini + 2 chai Cold Brew Cam Vàng 330ml',
      flavor: 'Hộp quà có quai xách thanh lịch cho nhóm 2–3 người',
      completedAt: '15:32 hôm nay',
      storage: 'Bánh dùng nóng, Cold Brew uống lạnh trực tiếp'
    },
    breakdown: [
      { name: 'Croissant Bơ Pháp mini nóng giòn', qty: 4, unit: 'cái', unitPrice: 22000 },
      { name: 'Cold Brew Cam Vàng (chai 330ml)', qty: 2, unit: 'chai', unitPrice: 48000 },
      { name: 'Hộp quà trà chiều có quai xách', qty: 1, unit: 'hộp', unitPrice: 11000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p22', sku: 'BN-PT03',
    name: 'Bình Hoa Mẫu Đơn Hồng Phấn Cao Cấp Dành Cho Partner',
    shopId: 'nha-nang', category: 'hoa-nghe-thuat', catLabel: 'Hoa tặng Người Yêu / Partner',
    occasions: ['occ-partner', 'occ-sinh-nhat', 'occ-dip-le'],
    slot: '16:00', timestamp: 'Vừa cắm 16:05', freshnessRank: 1,
    price: 780000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 1, unit: 'bình', soldTotal: 115, avgPerDay: 6,
    specs: {
      size: '5 cành Mẫu Đơn (Peony) hồng phấn + 4 Hồng kem + Bình gốm sứ mờ',
      flavor: 'Hương mẫu đơn sang trọng, tinh tế cho kỷ niệm đặc biệt',
      completedAt: '16:05 hôm nay (Duy nhất 1 bình)',
      storage: 'Đặt phòng mát điều hòa, thay nước cách ngày'
    },
    breakdown: [
      { name: 'Hoa Mẫu Đơn Peony nhập khẩu', qty: 5, unit: 'cành', unitPrice: 95000 },
      { name: 'Hồng kem dâu phối tầng', qty: 4, unit: 'cành', unitPrice: 22000 },
      { name: 'Bình gốm sứ mờ cao cấp', qty: 1, unit: 'bình', unitPrice: 120000 },
      { name: 'Lá phụ + Công thiết kế nghệ nhân', qty: 1, unit: 'bộ', unitPrice: 97000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p23', sku: 'BN-DR03',
    name: 'Trà Đào Cam Sả Thủ Công & Mứt Tươi (Chai 350ml)',
    shopId: 'me-nuong', category: 'do-uong', catLabel: 'Đồ uống thủ công',
    occasions: ['occ-ban-be'],
    slot: '11:30', timestamp: 'Pha mới 11:30', freshnessRank: 6,
    price: 55000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 7, unit: 'chai', soldTotal: 289, avgPerDay: 19,
    specs: {
      size: 'Chai 350ml kèm 3 lát đào ngâm giòn & cam vàng tươi',
      flavor: 'Hồng trà ủ lạnh thơm sả tươi, thanh mát ít đường',
      completedAt: '11:30 hôm nay',
      storage: 'Giữ lạnh, dùng ngon trong 36 giờ'
    },
    breakdown: [
      { name: 'Cốt Hồng trà ủ lạnh & tinh dầu sả tươi', qty: 1, unit: 'phần', unitPrice: 24000 },
      { name: 'Đào ngâm giòn & cam vàng lát', qty: 1, unit: 'phần', unitPrice: 21000 },
      { name: 'Chai thủy tinh niêm phong nắp', qty: 1, unit: 'chai', unitPrice: 10000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  },
  {
    id: 'p24', sku: 'BN-HL03',
    name: 'Hộp 6 Bánh Tart Trái Cây Tươi Mùa Lễ Hội (Mix 6 vị)',
    shopId: 'bo-lat', category: 'banh-me', catLabel: 'Quà Tặng Dịp Lễ',
    occasions: ['occ-dip-le', 'occ-ban-be', 'occ-sinh-nhat'],
    slot: '15:30', timestamp: 'Vừa ra lò 15:35', freshnessRank: 1,
    price: 235000, originalPrice: null, isEod: false, eodDiscountLabel: '',
    stock: 3, unit: 'hộp', soldTotal: 156, avgPerDay: 10,
    specs: {
      size: '6 bánh Tart 7cm (Dâu tây, Việt quất, Xoài, Kiwi, Chanh dây, Socola)',
      flavor: 'Đế bánh quy bơ hạnh nhân giòn, kem custard vani Madagascar',
      completedAt: '15:35 hôm nay',
      storage: 'Giữ ngăn mát, dùng ngon trong 24 giờ'
    },
    breakdown: [
      { name: 'Đế Tart bơ hạnh nhân & kem Custard Vani', qty: 6, unit: 'cái', unitPrice: 22000 },
      { name: 'Trái cây tươi nhập khẩu phủ mặt (6 vị)', qty: 6, unit: 'phần', unitPrice: 14000 },
      { name: 'Hộp quà lễ hội có ruy băng', qty: 1, unit: 'hộp', unitPrice: 19000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  }
];

const CROSS_SELL_ADDONS = [
  { id: 'addon-card', sku: 'BN-AD01', name: 'Thiệp thủ công ép hoa khô', price: 25000, forTypes: ['banh-kem', 'hoa-mini', 'hoa-nghe-thuat', 'custom'], image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=200&q=80' },
  { id: 'addon-candle', sku: 'BN-AD02', name: 'Bộ nến xoắn sinh nhật & dao gỗ', price: 20000, forTypes: ['banh-kem', 'custom'], image: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=200&q=80' },
  { id: 'addon-box', sku: 'BN-AD03', name: 'Hộp mica trong suốt thắt ruy băng', price: 35000, forTypes: ['banh-kem', 'hoa-mini', 'hoa-nghe-thuat', 'custom'], image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=200&q=80' }
];

const PLATFORM_SERVICE_FEE = 8000;

const DEFAULT_CHAT_HISTORY = {
  'bo-lat': [
    { from: 'shop', time: '15:30', text: 'Chào bạn! Tiệm Bánh Bơ Lạt đang ra lò mẻ chiều. Bạn cần hỏi thêm về thành phần hay đặt bánh vẽ theo mẫu cứ gửi ảnh vào đây nhé.' }
  ],
  'nha-nang': [
    { from: 'shop', time: '16:00', text: 'Xin chào! Florist Nhà Nắng nhận bó hoa theo tông màu riêng và chụp ảnh duyệt trước khi giao. Bạn gửi ảnh mẫu tham khảo nhé!' }
  ],
  'me-nuong': [
    { from: 'shop', time: '15:25', text: 'Chào bạn, Mẻ Nướng Sài Gòn có thể viết chữ theo yêu cầu lên bánh Bento sẵn ngay trong 10 phút ạ.' }
  ],
  'cuc-dai': [
    { from: 'shop', time: '16:00', text: 'Tiệm Hoa Cúc Dại xin chào! Cần bó hoa mini hay giỏ hoa chúc mừng gấp nhắn tiệm hỗ trợ ngay nhé.' }
  ]
};

const OCCASION_CARDS = [
  {
    id: 'occ-partner',
    eyebrow: 'Lãng mạn',
    title: 'Tặng Người Yêu',
    subtitle: 'Hồng Ecuador, Tulip & hộp quà Macaron',
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'occ-sinh-nhat',
    eyebrow: 'Kỷ niệm',
    title: 'Dịp Sinh Nhật',
    subtitle: 'Bánh Bento, size 16cm & combo hoa tươi',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'occ-dip-le',
    eyebrow: 'Trang trọng',
    title: 'Dịp Lễ & Khai Trương',
    subtitle: 'Lẵng hoa chúc mừng, cẩm tú cầu & set tart',
    image: 'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'occ-ban-be',
    eyebrow: 'Hằng ngày',
    title: 'Bạn Bè & Đồng Nghiệp',
    subtitle: 'Set trà chiều, croissant & hoa để bàn mini',
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80'
  }
];

const BASE_PRODUCT_EXTRAS = {
  p1: {
    occasions: ['occ-ban-be'],
    breakdown: [
      { name: 'Bột mì Pháp T55 & Men tự nhiên (2 bánh 85g)', qty: 2, unit: 'cái', unitPrice: 16000 },
      { name: 'Bơ lạt Pháp Elle & Vire 82% tách lớp', qty: 2, unit: 'phần', unitPrice: 20000 },
      { name: 'Công cán bột 24h & Hộp kraft thoáng khí', qty: 1, unit: 'hộp', unitPrice: 16000 }
    ]
  },
  p2: {
    occasions: ['occ-ban-be'],
    breakdown: [
      { name: 'Đế Tart ngàn lớp nướng bơ', qty: 4, unit: 'cái', unitPrice: 9000 },
      { name: 'Nhân kem trứng sữa tươi caramel', qty: 4, unit: 'phần', unitPrice: 8000 },
      { name: 'Hộp 4 ngăn giữ nhiệt', qty: 1, unit: 'hộp', unitPrice: 8000 }
    ]
  },
  p3: {
    occasions: ['occ-ban-be', 'occ-sinh-nhat'],
    breakdown: [
      { name: 'Phô mai Mascarpone Ý (180g)', qty: 1, unit: 'phần', unitPrice: 68000 },
      { name: 'Bánh Savoiardi nhúng Espresso & Cacao', qty: 1, unit: 'phần', unitPrice: 37000 },
      { name: 'Hộp thiếc tái sử dụng + Đá gel lạnh', qty: 1, unit: 'bộ', unitPrice: 20000 }
    ]
  },
  p4: {
    occasions: ['occ-ban-be'],
    breakdown: [
      { name: 'Bánh Cookies bơ nâu (60g/cái)', qty: 4, unit: 'cái', unitPrice: 10000 },
      { name: 'Socola đen Marou 70% & Muối biển', qty: 1, unit: 'phần', unitPrice: 16000 },
      { name: 'Túi zip giữ giòn', qty: 1, unit: 'túi', unitPrice: 6000 }
    ]
  },
  p5: {
    occasions: ['occ-ban-be', 'occ-dip-le'],
    breakdown: [
      { name: 'Hoa Hướng Dương mini Đà Lạt', qty: 3, unit: 'bông', unitPrice: 18000 },
      { name: 'Cúc Tana phối phụ', qty: 1, unit: 'cụm', unitPrice: 20000 },
      { name: 'Giấy kraft tối giản + Công bó', qty: 1, unit: 'bộ', unitPrice: 25000 }
    ]
  },
  p6: {
    occasions: ['occ-partner', 'occ-ban-be'],
    breakdown: [
      { name: 'Tulip trắng Hà Lan loại 1', qty: 5, unit: 'cành', unitPrice: 24000 },
      { name: 'Bình thủy tinh tối giản 16cm', qty: 1, unit: 'bình', unitPrice: 35000 },
      { name: 'Gói dưỡng hoa & Công cắm', qty: 1, unit: 'bộ', unitPrice: 20000 }
    ]
  },
  p7: {
    occasions: ['occ-ban-be'],
    breakdown: [
      { name: 'Cà phê Arabica Cầu Đất ủ lạnh 18h', qty: 1, unit: 'phần', unitPrice: 32000 },
      { name: 'Nước ép & lát Cam Vàng tươi', qty: 1, unit: 'phần', unitPrice: 16000 },
      { name: 'Chai thủy tinh 330ml', qty: 1, unit: 'chai', unitPrice: 10000 }
    ]
  },
  p8: {
    occasions: ['occ-ban-be'],
    breakdown: [
      { name: 'Trà lài Bảo Lộc ủ lạnh nguyên lá', qty: 1, unit: 'phần', unitPrice: 24000 },
      { name: 'Vải tươi giòn (3 trái) & đường phèn', qty: 1, unit: 'phần', unitPrice: 18000 },
      { name: 'Chai 350ml niêm phong', qty: 1, unit: 'chai', unitPrice: 10000 }
    ]
  },
  p9: {
    occasions: ['occ-sinh-nhat', 'occ-partner'],
    breakdown: [
      { name: 'Cốt bánh Vani mềm ẩm Size 12cm', qty: 1, unit: 'ổ', unitPrice: 140000 },
      { name: 'Mứt dâu Đà Lạt tự nấu & Kem Whipping', qty: 1, unit: 'phần', unitPrice: 85000 },
      { name: 'Dâu tây tươi trang trí (10 trái)', qty: 10, unit: 'trái', unitPrice: 6000 },
      { name: 'Hộp bã mía, nến & Công trang trí', qty: 1, unit: 'bộ', unitPrice: 75000 }
    ]
  },
  p10: {
    occasions: ['occ-sinh-nhat'],
    breakdown: [
      { name: '3 lớp cốt Matcha Uji Nhật Size 16cm', qty: 1, unit: 'ổ', unitPrice: 240000 },
      { name: '2 lớp kem tươi Uji ít ngọt', qty: 2, unit: 'lớp', unitPrice: 65000 },
      { name: 'Trang trí socola & Công nghệ nhân', qty: 1, unit: 'bộ', unitPrice: 125000 }
    ]
  },
  p11: {
    occasions: ['occ-partner', 'occ-sinh-nhat', 'occ-dip-le'],
    breakdown: [
      { name: 'Hồng Juliet nhập khẩu', qty: 8, unit: 'bông', unitPrice: 35000 },
      { name: 'Hồng kem dâu Đà Lạt', qty: 7, unit: 'bông', unitPrice: 20000 },
      { name: 'Lá bạc nhập & Giấy lụa Hàn Quốc', qty: 1, unit: 'bộ', unitPrice: 120000 },
      { name: 'Công thiết kế bó độc bản', qty: 1, unit: 'lần', unitPrice: 140000 }
    ]
  },
  p12: {
    occasions: ['occ-dip-le', 'occ-sinh-nhat'],
    breakdown: [
      { name: 'Cúc Mẫu Đơn nhập khẩu', qty: 6, unit: 'cành', unitPrice: 55000 },
      { name: 'Tulip Hà Lan phối màu', qty: 5, unit: 'cành', unitPrice: 35000 },
      { name: 'Hồng kem dâu & lá phụ', qty: 8, unit: 'cành', unitPrice: 18000 },
      { name: 'Giỏ mây đan 45cm + Xốp & Công cắm', qty: 1, unit: 'bộ', unitPrice: 241000 }
    ]
  }
};

const FLOWER_PARTS = {
  stems: [
    { id: 'f-juliet', name: 'Hồng Juliet nhập khẩu', unit: 'bông', price: 32000, tag: 'Cao cấp' },
    { id: 'f-ecuador', name: 'Hồng Đỏ Ecuador', unit: 'bông', price: 35000, tag: 'Tặng Partner' },
    { id: 'f-kemdau', name: 'Hồng Kem Dâu Đà Lạt', unit: 'bông', price: 18000, tag: 'Pastel' },
    { id: 'f-tulip', name: 'Tulip Hà Lan', unit: 'cành', price: 35000, tag: 'Bán chạy' },
    { id: 'f-maudon', name: 'Cúc Mẫu Đơn nhập', unit: 'cành', price: 48000, tag: 'Khai trương' },
    { id: 'f-huongduong', name: 'Hướng Dương tươi', unit: 'bông', price: 16000, tag: 'Tặng Bạn bè' },
    { id: 'f-camtucau', name: 'Cẩm Tú Cầu pastel', unit: 'bông', price: 45000, tag: 'Dịp lễ' },
    { id: 'f-cuctana', name: 'Cụm Cúc Tana / Baby trắng', unit: 'cụm', price: 25000, tag: 'Hoa phụ' },
    { id: 'f-labac', name: 'Lá Bạc / Khuynh Diệp nhập', unit: 'nhánh', price: 15000, tag: 'Lá đệm' }
  ],
  wraps: [
    { id: 'w-kraft', name: 'Giấy Kraft tối giản + Nơ bố', price: 25000 },
    { id: 'w-han', name: 'Giấy lụa Hàn Quốc nhiều lớp + Ruy băng satin', price: 45000 },
    { id: 'w-binh', name: 'Bình thủy tinh / gốm mờ kèm nước dưỡng', price: 75000 },
    { id: 'w-gio', name: 'Giỏ mây đan thủ công + Xốp giữ ẩm', price: 105000 }
  ]
};

const CAKE_PARTS = {
  sizes: [
    { id: 's-12', name: 'Size 12cm Bento (2–4 người)', price: 140000 },
    { id: 's-16', name: 'Size 16cm Tiêu chuẩn (6–8 người)', price: 240000 },
    { id: 's-20', name: 'Size 20cm Tiệc lớn (10–14 người)', price: 360000 }
  ],
  sponges: [
    { id: 'sp-vani', name: 'Cốt Vani Bơ Pháp mềm ẩm', price: 0 },
    { id: 'sp-matcha', name: 'Cốt Trà xanh Matcha Uji Nhật', price: 35000 },
    { id: 'sp-choco', name: 'Cốt Socola Bỉ 70% đậm vị', price: 30000 },
    { id: 'sp-redvelvet', name: 'Cốt Red Velvet cacao nhẹ', price: 25000 }
  ],
  layers: [
    { id: 'l-whip', name: 'Lớp kem Whipping tươi ít ngọt', unit: 'lớp', price: 30000 },
    { id: 'l-dau', name: 'Lớp mứt Dâu Tây Đà Lạt tự nấu', unit: 'lớp', price: 45000 },
    { id: 'l-mascarpone', name: 'Lớp kem Phô Mai Mascarpone Ý', unit: 'lớp', price: 50000 },
    { id: 'l-chanhday', name: 'Lớp sốt Chanh Dây chua dịu', unit: 'lớp', price: 35000 }
  ],
  toppings: [
    { id: 't-dau', name: 'Dâu tây tươi Đà Lạt', unit: 'trái', price: 6000 },
    { id: 't-macaron', name: 'Bánh Macaron Pháp mini', unit: 'cái', price: 18000 },
    { id: 't-choco', name: 'Bảng Socola viết chữ chúc mừng', unit: 'bảng', price: 20000 },
    { id: 't-no', name: 'Nơ ruy băng & Nến xoắn thủ công', unit: 'bộ', price: 15000 },
    { id: 't-vang', name: 'Vàng lá thực phẩm trang trí', unit: 'lát', price: 25000 }
  ]
};

const SEASONAL_DATA = {
  all: {
    title: 'Biểu đồ chỉ số nhu cầu 4 mùa tại TP.HCM (Chỉ số nền = 100)',
    bars: [
      { label: 'Q1 • Valentine & 8/3', floral: 98, cake: 72, pastry: 65, b2b: 60 },
      { label: 'Q2 • Hè & Tốt nghiệp', floral: 78, cake: 80, pastry: 82, b2b: 70 },
      { label: 'Q3 • Trung Thu & 20/10', floral: 94, cake: 76, pastry: 88, b2b: 85 },
      { label: 'Q4 • Noel & Cuối năm', floral: 84, cake: 95, pastry: 92, b2b: 98 }
    ],
    insights: [
      { k: 'Khung giờ vàng đặt đơn', v: '15:00 – 17:30 (chiếm 44% tổng đơn ngày)' },
      { k: 'Tỷ lệ quay lại (Retention)', v: '62% khách mua bánh theo mẻ quay lại đặt hoa dịp lễ' },
      { k: 'Đề xuất nhập nguyên liệu', v: 'Tăng 2.2× tồn kho Hồng Juliet/Tulip trước 14/2, 8/3 & 20/10' }
    ]
  },
  q1: {
    title: 'Mùa Cao Điểm Quý 1 — Valentine 14/2 & Quốc tế Phụ nữ 8/3',
    bars: [
      { label: 'Hoa Tặng Partner', floral: 100, cake: 68, pastry: 54, b2b: 58 },
      { label: 'Combo Hoa + Bánh Bento', floral: 92, cake: 88, pastry: 62, b2b: 64 },
      { label: 'Bánh Ngọt Quà Tặng', floral: 65, cake: 78, pastry: 74, b2b: 72 }
    ],
    insights: [
      { k: 'Tăng trưởng đột biến', v: 'Hoa Hồng Ecuador & Tulip tăng +240% so với tuần thường' },
      { k: 'Hành vi nổi bật', v: '71% khách nam chuộng tự chọn số bông & đặt trước 24h (cọc 50%)' },
      { k: 'Gợi ý vận hành', v: 'Mở khung giờ cắm 07:30 & 14:00, gắn Giá Sàn Mù 80% để tối đa lợi nhuận' }
    ]
  },
  q2: {
    title: 'Mùa Hè & Lễ Tốt Nghiệp (Tháng 4 – Tháng 6)',
    bars: [
      { label: 'Hoa Hướng Dương / Cúc Tana', floral: 94, cake: 60, pastry: 72, b2b: 55 },
      { label: 'Đồ Uống Thủ Công & Bánh Mát', floral: 58, cake: 76, pastry: 90, b2b: 68 },
      { label: 'Bánh Kem Sinh Nhật', floral: 66, cake: 85, pastry: 70, b2b: 60 }
    ],
    insights: [
      { k: 'Mặt hàng dẫn đầu', v: 'Bó Hướng Dương mini & Cold Brew Cam Vàng tăng +135%' },
      { k: 'Nhóm khách chính', v: 'Sinh viên & nhóm bạn trẻ đặt giao nhanh tới trường/quán cà phê' },
      { k: 'Gợi ý vận hành', v: 'Đẩy mạnh combo dưới 200.000đ và bật Sàn Trượt Giá cho mẻ bánh chiều' }
    ]
  },
  q3: {
    title: 'Mùa Trung Thu & Ngày Phụ Nữ Việt Nam 20/10',
    bars: [
      { label: 'Hoa Nghệ Thuật 20/10', floral: 96, cake: 70, pastry: 75, b2b: 90 },
      { label: 'Hộp Quà Bánh Thủ Công', floral: 70, cake: 82, pastry: 95, b2b: 92 },
      { label: 'Tiệc Trà Văn Phòng B2B', floral: 74, cake: 68, pastry: 86, b2b: 96 }
    ],
    insights: [
      { k: 'Đơn hàng doanh nghiệp (B2B)', v: 'Tăng +185% nhu cầu xuất hóa đơn VAT tập trung cho quà 20/10' },
      { k: 'Xu hướng bao bì', v: 'Khách ưu tiên hộp quà có sẵn thiệp viết tay & giá cấu thành minh bạch' },
      { k: 'Gợi ý vận hành', v: 'Kích hoạt Hợp đồng điện tử B2B trước 3 tuần để nhận phân bổ đơn lớn' }
    ]
  },
  q4: {
    title: 'Mùa Lễ Hội Giáng Sinh & Tổng Kết Cuối Năm (Tháng 11 – 12)',
    bars: [
      { label: 'Bánh Kem Thiết Kế & Tart Lễ', floral: 75, cake: 98, pastry: 95, b2b: 94 },
      { label: 'Set Trà Chiều & Quà Đối Tác', floral: 82, cake: 86, pastry: 92, b2b: 100 },
      { label: 'Hoa Bình / Giỏ Chúc Mừng', floral: 88, cake: 72, pastry: 68, b2b: 92 }
    ],
    insights: [
      { k: 'Giá trị đơn trung bình (AOV)', v: 'Đạt đỉnh năm (~615.000đ/đơn) nhờ combo bánh lễ + hoa bình' },
      { k: 'Điểm nghẽn cần lưu ý', v: 'Tỷ lệ đặt trước tăng 3×; nên giới hạn số lượng từng khung giờ ra lò' },
      { k: 'Gợi ý vận hành', v: 'Mở rộng mẻ nướng 15:30 và chuẩn bị set 6 bánh Tart/Choux chia sẻ văn phòng' }
    ]
  }
};

// =========================================================================
// RBAC, ACCOUNTS, PRICING CONFIG, VOUCHERS & SEED DEMO TRANSACTIONS (V2)
// =========================================================================
const DEFAULT_SHOP_TIERS = {
  'bo-lat':   { tier: 'Hạng Đồng Hành',   commissionRate: 8.5,  monthsActive: 7 },
  'nha-nang': { tier: 'Hạng Chiến Lược',  commissionRate: 5.5,  monthsActive: 14 },
  'me-nuong': { tier: 'Hạng Đồng Hành',   commissionRate: 8.5,  monthsActive: 5 },
  'cuc-dai':  { tier: 'Hạng Khởi Hành',   commissionRate: 12.0, monthsActive: 2 }
};

const DEFAULT_PRICING_CONFIG = {
  platformServiceFee: 8000,
  reboundFreezeMin: 20,
  curves: {
    heat:    { label: 'Bánh nóng', intervalMin: 12, stepPct: 3, defaultFloorPct: 68 },
    chilled: { label: 'Bánh lạnh', intervalMin: 35, stepPct: 2, defaultFloorPct: 74 },
    floral:  { label: 'Hoa tươi',  intervalMin: 60, stepPct: 3, defaultFloorPct: 72 }
  }
};

const DEFAULT_VOUCHERS = [
  { code: 'CUOINGAY20', label: 'CUOINGAY20 (-20%)', type: 'percent', val: 20, max: 50000, minSubtotal: 0, active: true, desc: 'Giảm 20% cuối ngày, tối đa 50.000đ' },
  { code: 'BLOOM15K',   label: 'BLOOM15K (-15k)',   type: 'flat',    val: 15000, max: 15000, minSubtotal: 150000, active: true, desc: 'Giảm 15.000đ cho đơn từ 150.000đ' },
  { code: 'FREESHIP',   label: 'FREESHIP (-25k)',   type: 'ship',    val: 25000, max: 25000, minSubtotal: 0, active: true, desc: 'Hỗ trợ phí giao tối đa 25.000đ' }
];

const DEFAULT_USERS = [
  {
    id: 'u-admin',
    email: 'admin@bloomnow.vn',
    passwordHash: 'admin123',
    role: 'admin',
    name: 'Võ Đức Chí Công',
    phone: '0901 638 824',
    status: 'active',
    createdAt: '01/01/2026'
  },
  {
    id: 'u-seller-bolat',
    email: 'bolat@bloomnow.vn',
    passwordHash: 'seller123',
    role: 'seller',
    shopId: 'bo-lat',
    name: 'Quản lý Tiệm Bánh Bơ Lạt',
    phone: '0908 112 233',
    status: 'active',
    createdAt: '15/05/2026'
  },
  {
    id: 'u-seller-nhanang',
    email: 'nhanang@bloomnow.vn',
    passwordHash: 'seller123',
    role: 'seller',
    shopId: 'nha-nang',
    name: 'Quản lý Florist Nhà Nắng',
    phone: '0908 445 566',
    status: 'active',
    createdAt: '10/10/2025'
  },
  {
    id: 'u-seller-menuong',
    email: 'menuong@bloomnow.vn',
    passwordHash: 'seller123',
    role: 'seller',
    shopId: 'me-nuong',
    name: 'Quản lý Mẻ Nướng Sài Gòn',
    phone: '0909 778 899',
    status: 'active',
    createdAt: '08/07/2026'
  },
  {
    id: 'u-seller-cucdai',
    email: 'cucdai@bloomnow.vn',
    passwordHash: 'seller123',
    role: 'seller',
    shopId: 'cuc-dai',
    name: 'Quản lý Tiệm Hoa Cúc Dại',
    phone: '0912 334 455',
    status: 'active',
    createdAt: '20/10/2026'
  },
  {
    id: 'u-buyer-thu',
    email: 'thunguyen@gmail.com',
    passwordHash: 'buyer123',
    role: 'buyer',
    buyerType: 'individual',
    name: 'Nguyễn Minh Thư',
    phone: '0909 456 789',
    address: '218 Điện Biên Phủ, P.17, Quận Bình Thạnh',
    status: 'active',
    b2bStatus: 'none',
    b2bInfo: null,
    createdAt: '12/09/2026'
  },
  {
    id: 'u-buyer-b2b',
    email: 'ketoan@minhkhang.vn',
    passwordHash: 'b2b123',
    role: 'buyer',
    buyerType: 'business',
    name: 'Phòng Hành Chính Minh Khang',
    phone: '028 3899 4411',
    address: '68 Nguyễn Huệ, P. Bến Nghé, Quận 1',
    status: 'active',
    b2bStatus: 'approved',
    b2bInfo: {
      companyName: 'Công ty TNHH Giải Pháp Số Minh Khang',
      taxCode: '0318492710',
      invoiceEmail: 'ketoan@minhkhang.vn',
      certType: 'USB Token (VNPT-CA / Viettel-CA)',
      submittedAt: '02/11/2026',
      approvedAt: '03/11/2026'
    },
    createdAt: '02/11/2026'
  },
  {
    id: 'u-buyer-pending-b2b',
    email: 'hr@saigonstudio.vn',
    passwordHash: 'b2b123',
    role: 'buyer',
    buyerType: 'business',
    name: 'Trần Hoàng Gia Bảo',
    phone: '0938 221 904',
    address: '124 Võ Văn Tần, P. Võ Thị Sáu, Quận 3',
    status: 'active',
    b2bStatus: 'pending',
    b2bInfo: {
      companyName: 'Công ty CP Thiết Kế Saigon Studio',
      taxCode: '0319024518',
      invoiceEmail: 'finance@saigonstudio.vn',
      certType: 'Chữ ký số từ xa (Remote Signing)',
      submittedAt: '12/12/2026'
    },
    createdAt: '12/12/2026'
  }
];

const DEFAULT_PENDING_PRODUCTS = [
  {
    id: 'p-pend-1',
    sku: 'BN-BK09',
    name: 'Tart Dâu Tây Phô Mai Kem Lạnh (Hộp 2 cái)',
    shopId: 'bo-lat',
    category: 'banh-me',
    catLabel: 'Bánh ra lò theo mẻ',
    occasions: ['occ-ban-be', 'occ-sinh-nhat'],
    slot: '15:30',
    timestamp: 'Chờ mở mẻ 15:30',
    freshnessRank: 1,
    price: 115000,
    costPrice: 62000,
    originalPrice: null,
    isEod: false,
    eodDiscountLabel: '',
    stock: 6,
    unit: 'hộp',
    soldTotal: 0,
    avgPerDay: 0,
    approvalStatus: 'pending',
    isHidden: false,
    submittedAt: '13/12/2026 14:15',
    specs: {
      size: '2 bánh tart đường kính 7.5cm kèm hộp giấy cứng',
      flavor: 'Đế bơ hạnh nhân, cream cheese ít ngọt, dâu Đà Lạt tươi',
      completedAt: 'Nướng mới mỗi mẻ 15:30',
      storage: 'Giữ mát 2-5°C, dùng ngon trong 24 giờ'
    },
    breakdown: [
      { name: 'Đế tart bơ hạnh nhân', qty: 2, unit: 'cái', unitPrice: 18000 },
      { name: 'Nhân phô mai tươi & dâu Đà Lạt', qty: 2, unit: 'phần', unitPrice: 32000 },
      { name: 'Hộp giấy cứng & đá gel', qty: 1, unit: 'bộ', unitPrice: 15000 }
    ],
    images: [
      'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=900&q=80'
    ],
    reviews: []
  }
];

const DEFAULT_PARTNER_APPLICATIONS = [
  {
    id: 'APP-2026-01',
    shopName: 'Lò Bánh Mây Chiều',
    ownerName: 'Lê Thảo Nguyên',
    email: 'maychieu@bakery.vn',
    passwordHash: 'seller123',
    phone: '0907 654 321',
    district: 'quan-3',
    address: '204 Pasteur, P. Võ Thị Sáu, Q.3',
    hours: '07:30 - 21:00',
    desc: 'Chuyên bánh mì sourdough men tự nhiên, canelé vỏ giòn và bánh ngọt kiểu Pháp ra lò 2 mẻ mỗi ngày.',
    avatar: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=240&q=80',
    status: 'pending',
    submittedAt: '12/12/2026 19:20',
    rejectReason: ''
  }
];

const DEFAULT_ORDERS = [
  {
    id: 'BN26091',
    buyerId: 'u-buyer-thu',
    buyerType: 'individual',
    createdAt: '11/12/2026 15:40',
    items: [
      { id: 'p1', sku: 'BN-BK01', name: 'Croissant Bơ Pháp Ngàn Lớp (Hộp 2 cái)', price: 88000, costPrice: 46000, commissionRate: 8.5, shopId: 'bo-lat', category: 'banh-me', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80', qty: 2 },
      { id: 'p7', sku: 'BN-DR01', name: 'Cold Brew Cam Vàng Thủ Công (Chai 330ml)', price: 58000, costPrice: 28000, commissionRate: 8.5, shopId: 'me-nuong', category: 'do-uong', image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=400&q=80', qty: 2 }
    ],
    primaryShopId: 'bo-lat',
    recipient: 'Nguyễn Minh Thư (0909 456 789)',
    address: '218 Điện Biên Phủ, P.17, Quận Bình Thạnh',
    schedule: 'Giao hỏa tốc ngay (ETA 18-28 phút)',
    deliveryMethod: 'GrabExpress Hỏa Tốc',
    cardNote: '',
    cakeNote: '',
    subtotal: 292000,
    serviceFee: 8000,
    shipFee: 23000,
    voucherCode: 'BLOOM15K',
    discount: 15000,
    platformCommission: 24820,
    grandTotal: 308000,
    paidAmount: 308000,
    paymentStatus: 'Đã thanh toán 100% qua VIETQR',
    step: 4,
    reviewed: true
  },
  {
    id: 'BN26098',
    buyerId: 'u-buyer-b2b',
    buyerType: 'business',
    companyName: 'Công ty TNHH Giải Pháp Số Minh Khang',
    taxCode: '0318492710',
    createdAt: '12/12/2026 14:10',
    items: [
      { id: 'p21', sku: 'BN-FR03', name: 'Set Trà Chiều Bạn Bè: 4 Croissant Mini + 2 Cold Brew Cam Vàng', price: 195000, costPrice: 105000, commissionRate: 8.5, shopId: 'me-nuong', category: 'banh-me', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80', qty: 4 },
      { id: 'p5', sku: 'BN-FL01', name: 'Bó Hoa Hướng Dương Mini Để Bàn Văn Phòng', price: 99000, costPrice: 52000, commissionRate: 12.0, shopId: 'cuc-dai', category: 'hoa-mini', image: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=400&q=80', qty: 3 }
    ],
    primaryShopId: 'me-nuong',
    recipient: 'Phòng Hành Chính Minh Khang (028 3899 4411)',
    address: '68 Nguyễn Huệ, P. Bến Nghé, Quận 1',
    schedule: 'Hôm nay • 15:30 - 16:30',
    deliveryMethod: 'Ahamove Giao Nhanh',
    cardNote: 'Chúc mừng hoàn thành sprint Q4.',
    cakeNote: '',
    subtotal: 1077000,
    serviceFee: 8000,
    shipFee: 20000,
    voucherCode: '',
    discount: 0,
    platformCommission: 101940,
    grandTotal: 1105000,
    paidAmount: 1105000,
    paymentStatus: 'Đã thanh toán 100% qua VIETQR (Xuất VAT)',
    step: 4,
    reviewed: false
  },
  {
    id: 'BN26105',
    buyerId: 'u-buyer-thu',
    buyerType: 'individual',
    createdAt: '13/12/2026 16:12',
    items: [
      { id: 'p13', sku: 'BN-PT01', name: 'Bó Hoa Hồng Đỏ Ecuador & Baby Trắng Tặng Người Yêu (12 bông)', price: 590000, costPrice: 345000, commissionRate: 5.5, shopId: 'nha-nang', category: 'hoa-nghe-thuat', image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=400&q=80', qty: 1 }
    ],
    primaryShopId: 'nha-nang',
    recipient: 'Nguyễn Minh Thư (0909 456 789)',
    address: '218 Điện Biên Phủ, P.17, Quận Bình Thạnh',
    schedule: 'Giao hỏa tốc ngay (ETA 17-27 phút)',
    deliveryMethod: 'GrabExpress Hỏa Tốc',
    cardNote: 'Kỷ niệm 1 năm thật vui nhé!',
    cakeNote: '',
    subtotal: 590000,
    serviceFee: 8000,
    shipFee: 22000,
    voucherCode: 'FREESHIP',
    discount: 22000,
    platformCommission: 32450,
    grandTotal: 598000,
    paidAmount: 598000,
    paymentStatus: 'Đã thanh toán 100% qua MOMO',
    step: 2,
    reviewed: false
  }
];
