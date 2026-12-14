# DEVSTUDY DYNAMIC CONTENT AUDIT

## 1. Các điểm đang Hardcode / Static Fallback (P0)
1. **Static Fallback (`src/content/db-loader.ts`):** Khi bảng `tracks` trên Supabase rỗng, hệ thống tự fallback về `src/content/tracks/index.ts` (`typescript-30`). Cần thay bằng Empty State trên FE khi DB rỗng.
2. **Header & Footer (`src/components/layout/Topbar.tsx`, `Footer.tsx`):** Menu điều hướng và các cột Footer đang hardcode trong JSX, chưa đọc từ bảng `menus`.
3. **Page Builder (`src/app/admin/pages/page.tsx`):** Danh sách block (`hero`, `continue_learning`, ...) đang lưu ở React `useState`, chưa lưu vào bảng `pages` / `page_blocks`.
4. **i18n (`src/lib/i18n/messages.ts`):** `UI_MESSAGES` chỉ có 4 key `nav.*` tĩnh; chưa có `*_translations` trong DB.
5. **Hero & Background (`globals.css`, `HomeDashboard.tsx`):** Ảnh `/images/hero-bg.webp` và câu slogan đang hardcode trong component.
