'use client';

import { useState } from 'react';
import { z } from 'zod';
import { FileJson, Upload } from 'lucide-react';
import {
  upsertLessonAction,
  upsertModuleAction,
  upsertQuizQuestionsAction,
  upsertTrackAction,
} from '@/features/admin/actions';

const jsonImportSchema = z.object({
  track: z.object({
    slug: z.string().min(2),
    title: z.string().min(2),
    description: z.string().optional().default(''),
    default_practice_mode: z.enum(['ts-sandbox', 'reading-quiz']).optional().default('ts-sandbox'),
    is_published: z.boolean().optional().default(true),
  }),
  modules: z.array(
    z.object({
      title: z.string().min(2),
      goal: z.string().optional().default(''),
      lessons: z.array(
        z.object({
          slug: z.string().min(2),
          order_label: z.string().optional(),
          title: z.string().min(2),
          estimated_minutes: z.number().int().optional().default(20),
          objectives: z.array(z.string()).optional().default([]),
          sections: z.array(z.any()).optional().default([]),
          exercise: z.any().nullable().optional(),
          quiz: z.array(z.any()).optional().default([]),
        })
      ),
    })
  ),
});

export function JsonImportPanel({ onMessage }: { onMessage: (msg: string) => void }) {
  const [jsonText, setJsonText] = useState('');
  const [open, setOpen] = useState(false);
  const [importing, setImporting] = useState(false);

  const runImport = async (raw: string) => {
    setImporting(true);
    try {
      const parsed = jsonImportSchema.parse(JSON.parse(raw));
      const track = await upsertTrackAction({ ...parsed.track, sort_order: 0 });
      let count = 0;

      for (let mIdx = 0; mIdx < parsed.modules.length; mIdx++) {
        const m = parsed.modules[mIdx];
        const mod = await upsertModuleAction(
          { track_id: track.id, title: m.title, goal: m.goal, sort_order: mIdx },
          parsed.track.slug
        );

        for (let lIdx = 0; lIdx < m.lessons.length; lIdx++) {
          const l = m.lessons[lIdx];
          const saved = await upsertLessonAction(
            {
              track_id: track.id,
              module_id: mod.id,
              slug: l.slug,
              order_label: l.order_label ?? l.slug,
              title: l.title,
              estimated_minutes: l.estimated_minutes,
              objectives: l.objectives,
              sections: l.sections,
              exercise: l.exercise ?? null,
              summary: [],
              is_published: true,
              sort_order: lIdx,
            },
            parsed.track.slug
          );

          if (l.quiz.length > 0) {
            await upsertQuizQuestionsAction(saved.id, l.quiz, parsed.track.slug, l.slug);
          }
          count++;
        }
      }
      onMessage(`Đã import thành công ${count} bài học từ JSON.`);
      setJsonText('');
      setOpen(false);
    } catch (err) {
      onMessage(`Lỗi JSON Import: ${err instanceof Error ? err.message : 'Không hợp lệ'}`);
    } finally {
      setImporting(false);
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await runImport(await file.text());
    e.target.value = '';
  };

  return (
    <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <FileJson size={20} strokeWidth={1.5} className="text-[var(--accent)]" />
          <div>
            <p className="text-sm font-medium text-[var(--text)]">Nhập hàng loạt bằng JSON (Khuyên dùng)</p>
            <p className="text-xs text-[var(--text-muted)]">
              Validate bằng Zod — giữ nguyên code block, Markdown nhiều dòng &amp; test cases.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="h-9 rounded-md border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            {open ? 'Đóng' : 'Dán JSON'}
          </button>
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]">
            <Upload size={14} strokeWidth={1.5} />
            <span>{importing ? 'Đang nhập...' : 'Chọn file .json'}</span>
            <input type="file" accept=".json" disabled={importing} onChange={handleFile} className="hidden" />
          </label>
        </div>
      </div>

      {open && (
        <div className="space-y-2 border-t border-[var(--border)] pt-3">
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={6}
            placeholder='{"track": {"slug": "typescript-30", "title": "TypeScript 30 Ngày"}, "modules": [...]}'
            className="w-full rounded-md border border-[var(--border)] bg-[var(--editor-bg)] p-3 font-mono text-xs text-[#E6ECF5]"
          />
          <button
            type="button"
            disabled={importing || !jsonText.trim()}
            onClick={() => runImport(jsonText)}
            className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {importing ? 'Đang import...' : 'Import JSON ngay'}
          </button>
        </div>
      )}
    </div>
  );
}
