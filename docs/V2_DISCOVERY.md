# DEVSTUDY PLATFORM V2 — DISCOVERY & MIGRATION PLAN

## 1. Existing Stack & Dependencies (`package.json`)
- **Framework:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `^5` (`strict: true`)
- **Styling:** Tailwind CSS `4.3.3` + `@tailwindcss/typography`
- **Auth & DB:** `@supabase/supabase-js` + `@supabase/ssr`
- **Editors & Highlighting:** `@monaco-editor/react`, `@tiptap/react` + `@tiptap/starter-kit`, `shiki`, `typescript`
- **Validation & Import:** `zod`, `xlsx`
- **UI & Layout:** `lucide-react`, `react-resizable-panels`, `@radix-ui/react-dialog`, `@radix-ui/react-tabs`

## 2. Current Routes (`src/app/`)
- `/` — `HomeDashboard` (currently shows `typescript-30` hero & roadmap directly)
- `/tracks/[trackSlug]` — `TrackDetailView`
- `/tracks/[trackSlug]/[lessonSlug]` — `LessonWorkspace` (Monaco + iframe sandbox + Quiz + Notes)
- `/progress` — `ProgressDashboard` + `WeakTopicRadar`
- `/admin`, `/admin/tracks`, `/admin/import`, `/admin/users` — Protected by `src/middleware.ts`, `src/app/admin/layout.tsx`, and `requireAdmin()`
- `/api/admin/import-json`, `/api/health`, `/auth/callback`

## 3. Current Database Schema (`supabase/schema.sql`)
- **Learner tables:** `lesson_progress`, `saved_code`, `quiz_attempts`, `lesson_notes`, `user_roles`
- **CMS tables:** `tracks`, `modules`, `lessons`, `quiz_questions`
- **RLS:** Enabled on all tables; `public.is_admin()` checks `public.user_roles`.

## 4. Hardcoded Points Identified (To Remove in V2)
1. `src/sections/home/HomeDashboard.tsx` displays `continueTrack` (`typescript-30`) as the main platform hero instead of a platform-wide `devstudy.` hero + multi-course catalog.
2. `src/components/layout/Topbar.tsx` hardcodes `/tracks/typescript-30` in the `Lộ trình` nav link.
3. `src/content/tracks/index.ts` has static fallback `typescript-30` (`day-01`, `day-09`, `day-15`).
4. No `[locale]` prefix routing (`vi`, `en`, `ja`) or `*_translations` tables yet.
5. No `categories`, `pages`, `page_blocks`, `menus`, `media_assets`, `audit_logs` tables yet.

## 5. V2 Migration & Rollout Plan
- **Milestone 1 (Current):** Discovery + baseline build verification (`docs/V2_DISCOVERY.md`).
- **Milestone 2:** Multi-course catalog (`/courses`), platform-wide homepage hero (no hardcoded TypeScript), `/courses/[slug]` redirects/aliases preserving `/tracks/[trackSlug]` bookmarks.
- **Milestone 3:** Extended CMS (`categories`, `media_assets`, `audit_logs`, draft/publish).
- **Milestone 4:** i18n (`vi`, `en`, `ja`) with `next-intl` + translation tables.
- **Milestone 5–8:** Page Builder (`dnd-kit`), multi-runtime adapters, gamification, E2E & security audit.
