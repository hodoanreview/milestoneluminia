# DEVSTUDY DATABASE AUDIT

## 1. Các bảng hiện có (`supabase/schema.sql`)
- **Học viên:** `lesson_progress`, `saved_code`, `quiz_attempts`, `lesson_notes`, `user_roles`
- **CMS:** `tracks`, `modules`, `lessons`, `quiz_questions`, `categories`, `audit_logs`

## 2. Đánh giá & Khoảng trống (Gaps)
1. **Thiếu bảng CMS động (P0):** `pages`, `page_blocks`, `menus`, `menu_items`, `site_settings`, `themes`.
2. **Thiếu bảng i18n (P0):** `locales`, `ui_translations`, `track_translations`, `lesson_translations`, `quiz_translations`.
3. **Soft Delete & Versioning (P1):** Chưa có cột `deleted_at` và bảng `content_revisions`.
4. **Đồng bộ `localStorage` ↔ Supabase (`src/features/storage/supabase-sync.ts`):** Đã có `mergeLearningStores` an toàn khi đăng nhập, nhưng cần đảm bảo khi đăng xuất xóa sạch cache cục bộ để tránh lộ dữ liệu tài khoản cũ (P0).
