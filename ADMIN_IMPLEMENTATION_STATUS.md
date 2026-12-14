# ADMIN IMPLEMENTATION STATUS (`DEVSTUDY_ADMIN_CMS_MASTER_SPEC.md`)

## Tiến độ tổng thể
- [x] **Milestone 1 (Nền tảng & Cute Admin Shell):**
  - Đã nâng cấp `AdminSidebar` & `AdminShell` sang phong cách **Cute Admin Dashboard** (floating sidebar bo góc `24px`, topbar nổi, phân nhóm menu *Quản lý học tập*, *Quản trị nội dung*, *Hệ thống*).
  - Đã nâng cấp `AdminOverview` (`/admin`) với 4 KPI thực từ DB, phân bổ bài học theo lộ trình, danh sách học viên mới đăng ký và khối *Thao tác nhanh*.
  - Đã có sẵn bảo mật 3 lớp (`src/middleware.ts`, `src/app/admin/layout.tsx`, `requireAdmin()` + `user_roles`).
- [x] **Milestone 2 (Biểu đồ Recharts, Danh mục, Audit Logs):**
  - Đã cài `recharts` và tích hợp `UserGrowthChart` (`AreaChart` thống kê học viên mới theo ngày từ dữ liệu thật) + khối `Thao tác nhanh` vào `/admin`.
  - Đã bổ sung bảng `categories` và `audit_logs` + RLS vào `supabase/schema.sql`.
- [x] **Milestone 3 (Page Builder `dnd-kit`, Danh mục, Media, Bản dịch, Audit Log, Network):**
  - `/admin/categories`: CRUD bảng `public.categories`.
  - `/admin/pages`: Page Builder kéo thả bằng `@dnd-kit/sortable` + bật/tắt khối.
  - `/admin/media`: Upload ảnh lên Supabase Storage (bucket `media`).
  - `/admin/translations`: Kiểm tra khóa bản dịch `vi` / `en` / `ja`.
  - `/admin/audit`: Xem lịch sử từ `public.audit_logs`.
  - `/admin/network`: Kiểm tra IP, Ping (ms) và Download Speed (Mbps) qua `/api/network`.

## Kết quả kiểm thử
- `npm run build`: **PASS** (cập nhật sau mỗi milestone).
