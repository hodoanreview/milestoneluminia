# DEVSTUDY SECURITY AUDIT

## 1. Điểm đã đạt (COMPLETE)
- **Bảo vệ 3 lớp `/admin/*`:** `src/middleware.ts` → `src/app/admin/layout.tsx` → `requireAdmin()` trong `src/features/admin/actions.ts` và `/api/admin/import-json`.
- **RLS:** Đã bật trên toàn bộ bảng; `public.is_admin()` kiểm tra `public.user_roles` theo `auth.uid()`.
- **Sandbox (`src/lib/runner/sandbox.ts`):** Dùng `<iframe sandbox="allow-scripts">` (không `allow-same-origin`) + timeout `3000ms`.

## 2. Rủi ro cần xử lý (SECURITY_RISK / P0)
1. **OAuth Login vs `approved` status:** `AuthButton.tsx` đã kiểm tra `user_roles.status !== 'approved'` cho Email/Password, nhưng luồng GitHub/Google OAuth (`/auth/callback/route.ts`) chưa chặn user có `status = 'pending'`.
2. **XSS từ Tiptap HTML (`src/components/ui/RichText.tsx`):** Dùng `dangerouslySetInnerHTML` chưa qua `isomorphic-dompurify` sanitize.
3. **Self-update `user_roles`:** Cần đảm bảo RLS chỉ cho `is_admin()` update `user_roles` (đã có policy `Admins manage all user_roles`, cần verify không có policy cho `student` tự update).
4. **TypeScript Diagnostics khi chấm bài:** `sandbox.ts` chạy `ts.transpileModule` — cần chặn chấm Pass nếu `MonacoTsEditor` đang có lỗi type (`tsErrors.length > 0`).
