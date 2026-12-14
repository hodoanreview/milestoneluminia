# DEVSTUDY V2 IMPLEMENTATION PLAN

## Milestone A — Security & Data Integrity (P0)
1. Kiểm tra `user_roles.status === 'approved'` ngay trong `/auth/callback/route.ts` cho cả GitHub/Google OAuth.
2. Cài `isomorphic-dompurify` để sanitize HTML trong `RichText.tsx`.
3. Loại bỏ static fallback ở `db-loader.ts` (hiển thị Empty State trên FE khi DB rỗng).
4. Tự động ghi `audit_logs` trong mọi Server Action của Admin.

## Milestone B — Dynamic CMS (P0)
1. Thêm bảng `pages`, `page_blocks`, `menus`, `site_settings` vào `supabase/schema.sql`.
2. Nối `/admin/pages` (`dnd-kit`) lưu xuống `page_blocks` và render động trên `/`.

## Milestone C — Full i18n (`vi` / `en` / `ja`) (P0)
1. Cài `next-intl` + thêm bảng `locales`, `ui_translations`, `track_translations`, `lesson_translations`.
2. Nối `/admin/translations` và `LanguageSwitcher` đọc/ghi từ DB.

## Milestone D — Multi-Runtime & Testing (P1)
1. Thêm Runtime Adapter cho `web-preview` (HTML/CSS/React) và `sql-sandbox`.
2. Thiết lập `vitest` + `@playwright/test` cho luồng học bài, sandbox và admin RBAC.
