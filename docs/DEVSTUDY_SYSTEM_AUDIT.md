# DEVSTUDY SYSTEM AUDIT

| Phân hệ | Route | Source File | DB Table / API | Trạng thái | Ghi chú & Ưu tiên |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Authentication** | `/auth/callback`, Topbar | `src/components/layout/AuthButton.tsx` | `auth.users`, `user_roles` | **COMPLETE** | Email/Password + GitHub/Google OAuth + `status === 'approved'` check (P0) |
| **Homepage** | `/` | `src/app/page.tsx`, `src/sections/home/HomeDashboard.tsx` | `tracks`, `modules`, `lessons` | **PARTIAL** | Có fallback về `src/content/tracks/` khi DB rỗng — cần bỏ fallback ở P0 |
| **Courses Catalog** | `/courses`, `/courses/[slug]` | `src/app/courses/page.tsx` | `tracks`, `modules`, `lessons` | **PARTIAL** | Đọc DB thật; chưa có bộ lọc danh mục/độ khó (P0) |
| **Lesson & Sandbox** | `/tracks/[trackSlug]/[lessonSlug]` | `src/sections/lesson/LessonWorkspace.tsx`, `src/lib/runner/sandbox.ts` | `lesson_progress`, `saved_code`, `quiz_attempts`, `lesson_notes` | **COMPLETE** | Monaco `strict: true` + `<iframe sandbox="allow-scripts">` + 3s timeout (P0) |
| **Progress & Notes** | `/progress` | `src/sections/progress/ProgressDashboard.tsx` | `lesson_progress`, `lesson_notes`, `quiz_attempts` | **COMPLETE** | Có Weak Topic Radar, `#notes`, Export/Import JSON (P0) |
| **Admin Overview** | `/admin` | `src/sections/admin/AdminOverview.tsx`, `UserGrowthChart.tsx` | `tracks`, `lessons`, `user_roles` | **PARTIAL** | 4 KPI + Recharts `AreaChart` thật; chưa nối `audit_logs` (P1) |
| **Admin Tracks & Lessons** | `/admin/tracks` | `src/sections/admin/AdminDashboard.tsx`, `LessonEditor.tsx` | `tracks`, `modules`, `lessons`, `quiz_questions` | **COMPLETE** | CRUD thật + Tiptap + TestCases + Quiz (P0) |
| **Admin Import** | `/admin/import` | `src/sections/admin/JsonImportPanel.tsx`, `ExcelImportPanel.tsx` | `/api/admin/import-json` | **COMPLETE** | Zod validation + batch upsert (P0) |
| **Admin Users** | `/admin/users` | `src/sections/admin/UsersManagement.tsx` | `user_roles` | **COMPLETE** | Duyệt/Khóa/Đổi quyền/Xóa (P0) |
| **Admin Categories** | `/admin/categories` | `src/app/admin/categories/page.tsx` | `categories` | **COMPLETE** | CRUD thật (P0) |
| **Admin Media** | `/admin/media` | `src/app/admin/media/page.tsx` | Supabase Storage (`media`) | **PARTIAL** | Upload cơ bản; thiếu nén ảnh/crop/alt đa ngôn ngữ (P1) |
| **Admin Audit** | `/admin/audit` | `src/app/admin/audit/page.tsx` | `audit_logs` | **PARTIAL** | Đọc `audit_logs`; các mutation chưa tự ghi log (P0) |
| **Admin Page Builder** | `/admin/pages` | `src/app/admin/pages/page.tsx` | — | **UI_ONLY** | Có kéo thả `dnd-kit`, chưa lưu DB `pages`/`page_blocks` (P0) |
| **Admin Translations** | `/admin/translations` | `src/app/admin/translations/page.tsx` | `src/lib/i18n/messages.ts` | **STATIC** | Chưa nối bảng `*_translations` (P0) |
| **Admin Network** | `/admin/network` | `src/sections/admin/NetworkDiagnostics.tsx` | `/api/network` | **COMPLETE** | Đo IP, Ping, Download Speed (P2) |
| **Menu/Footer/Theme Builder** | — | `Topbar.tsx`, `Footer.tsx`, `globals.css` | — | **MISSING** | Hiện cấu hình cố định trong code (P0) |
