'use client';

import { useState } from 'react';
import { z } from 'zod';
import { Download, FileJson, Upload } from 'lucide-react';
import { importJsonTrackAction } from '@/features/admin/actions';

const jsonImportSchema = z.object({
  track: z.object({
    slug: z.string().min(2),
    title: z.string().min(2),
    description: z.string().optional().default(''),
    default_practice_mode: z.enum(['ts-sandbox', 'reading-quiz']).optional().default('ts-sandbox'),
    category_slug: z.string().nullable().optional(),
    difficulty: z.string().optional().default('beginner'),
    duration_label: z.string().optional().default('30 ngày'),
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
      const res = await fetch('/api/admin/import-json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = (await res.json()) as { ok: boolean; count?: number; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? 'Import thất bại');
      }
      onMessage(`Đã import thành công ${data.count ?? 0} bài học từ JSON.`);
      setJsonText('');
      setOpen(false);
    } catch (err) {
      onMessage(`Lỗi JSON Import: ${err instanceof Error ? err.message : 'Không hợp lệ'}`);
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const template = {
      track: {
        slug: 'typescript-30',
        title: 'TypeScript 30 Ngày',
        description: 'Lộ trình từ nền tảng JavaScript đến TypeScript ứng dụng thực tế.',
        default_practice_mode: 'ts-sandbox',
        is_published: true,
      },
      modules: [
        {
          title: 'Tuần 1 · Nền tảng JavaScript',
          goal: 'Nắm vững biến, kiểu dữ liệu, hàm và mảng.',
          lessons: [
            {
              slug: 'day-02',
              order_label: '02',
              title: 'Biến & Kiểu dữ liệu cơ bản',
              estimated_minutes: 20,
              objectives: [
                'Phân biệt const, let và var.',
                'Hiểu các kiểu dữ liệu primitive: string, number, boolean.',
              ],
              sections: [
                {
                  id: 'sec-1',
                  title: 'Khai báo biến với const và let',
                  content: 'Ưu tiên dùng `const` cho giá trị không đổi và `let` khi cần gán lại.',
                  codeExample: 'const language = "TypeScript";\nlet day = 2;\nconsole.log(language, day);',
                },
              ],
              exercise: {
                title: 'Khai báo biến điểm số',
                instructions: 'Khai báo hằng số `maxScore` bằng `100` và biến `currentScore` bằng `85`.',
                starterCode: 'const maxScore = 100;\nlet currentScore = 85;\nconsole.log(currentScore, maxScore);',
                hints: ['Dùng const cho maxScore và let cho currentScore.'],
                testCases: [
                  {
                    id: 'tc-1',
                    description: 'maxScore bằng 100',
                    assertion: 'if (maxScore !== 100) throw new Error("maxScore phải bằng 100");',
                  },
                ],
              },
              quiz: [
                {
                  question: 'Từ khóa nào không cho phép gán lại giá trị sau khi khởi tạo?',
                  options: [
                    { id: '0', text: 'var' },
                    { id: '1', text: 'let' },
                    { id: '2', text: 'const' },
                    { id: '3', text: 'static' },
                  ],
                  correct_option_id: '2',
                  explanation: '`const` tạo hằng số không thể gán lại.',
                  topic: 'Biến & Kiểu dữ liệu',
                },
              ],
            },
          ],
        },
      ],
    };
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devstudy-lessons-template.json';
    a.click();
    URL.revokeObjectURL(url);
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            <Download size={14} strokeWidth={1.5} />
            <span>Tải file mẫu (.json)</span>
          </button>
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
