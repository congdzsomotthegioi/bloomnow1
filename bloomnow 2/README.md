# BloomNow Multi-Page Prototype (v2 - Auth & RBAC)

Phiên bản đa trang bằng HTML, Tailwind CDN và JavaScript thuần tích hợp hệ thống đăng nhập và phân quyền 3 vai trò (lưu mô phỏng bằng `localStorage` dưới khóa `bloomnow_state_v2`).

## Các trang trong dự án (13 trang HTML)
- Công khai: `index.html`, `explore.html`, `ticker.html`, `product.html`, `store.html`, `studio.html`, `partner.html`
- Xác thực & Giao dịch: `login.html`, `checkout.html`, `orders.html`
- Cổng phân quyền riêng: `account.html` (Người mua), `seller.html` (Cửa hàng đối tác), `admin.html` (Chủ sở hữu sàn)

## Tài khoản đăng nhập mẫu
- Admin (Chủ sàn): `admin@bloomnow.vn` / `admin123`
- Tiệm Bánh Bơ Lạt (Phí 8.5%): `bolat@bloomnow.vn` / `seller123`
- Florist Nhà Nắng (Phí 5.5%): `nhanang@bloomnow.vn` / `seller123`
- Mẻ Nướng Sài Gòn (Phí 8.5%): `menuong@bloomnow.vn` / `seller123`
- Tiệm Hoa Cúc Dại (Phí 12%): `cucdai@bloomnow.vn` / `seller123`
- Người mua cá nhân: `thunguyen@gmail.com` / `buyer123`
- Doanh nghiệp B2B (đã duyệt): `ketoan@minhkhang.vn` / `b2b123`
- Doanh nghiệp B2B (chờ duyệt): `hr@saigonstudio.vn` / `b2b123`

## Cách chạy
Mở thư mục `bloomnow` bằng VS Code Live Server hoặc chạy:
```bash
python3 -m http.server 8000
```
Sau đó truy cập `http://localhost:8000`.
