# DEVSTUDY DEPENDENCY AUDIT

## 1. Đã cài đặt & đang dùng tốt
- `next@16.5.1`, `react@19.3.1`, `typescript@^5`
- `@supabase/supabase-js`, `@supabase/ssr`
- `@monaco-editor/react`, `@tiptap/react`, `@tiptap/starter-kit`, `shiki`
- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- `recharts`, `zod`, `xlsx`, `sonner`, `canvas-confetti`, `lucide-react`, `react-resizable-panels`

## 2. Đề xuất bổ sung theo độ ưu tiên
- **P0:** `isomorphic-dompurify` (sanitize HTML từ Tiptap), `next-intl` (i18n routing & catalog), `react-hook-form` + `@hookform/resolvers` (chuẩn hóa form Admin), `@tanstack/react-table` (bảng Admin).
- **P1:** `@codesandbox/sandpack-react` (HTML/CSS/React preview), `pyodide` (Python WASM lazy-load), `vitest` + `@playwright/test` (kiểm thử tự động).
