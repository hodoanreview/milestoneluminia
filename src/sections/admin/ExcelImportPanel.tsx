'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import {
  upsertLessonAction,
  upsertModuleAction,
  upsertQuizQuestionsAction,
  upsertTrackAction,
} from '@/features/admin/actions';

interface ExcelImportPanelProps {
  onMessage: (msg: string) => void;
}

interface ExcelLessonRow {
  track_slug?: string;
  track_title?: string;
  module_title?: string;
  lesson_slug?: string;
  order_label?: string;
  title?: string;
  estimated_minutes?: number;
  content?: string;
  code_example?: string;
  exercise_title?: string;
  exercise_instructions?: string;
  starter_code?: string;
  quiz_question?: string;
  quiz_options?: string;
  quiz_correct_index?: number;
  quiz_explanation?: string;
}

export function ExcelImportPanel({ onMessage }: ExcelImportPanelProps) {
  const [importing, setImporting] = useState(false);

  const handleDownloadTemplate = () => {
    const sampleRows: ExcelLessonRow[] = [
      {
        track_slug: 'typescript-30',
        track_title: 'TypeScript 30 Ngày',
        module_title: 'Tuần 1 · Nền tảng JavaScript',
        lesson_slug: 'day-02',
        order_label: '02',
        title: 'Biến & Kiểu dữ liệu cơ bản',
        estimated_minutes: 20,
        content: 'Trong JavaScript/TypeScript, dùng `const` cho hằng số và `let` cho biến có thể thay đổi.',
        code_example: 'const name: string = "An";\nlet age: number = 20;\nconsole.log(name, age);',
        exercise_title: 'Khai báo biến',
        exercise_instructions: 'Tạo biến `score` kiểu number có giá trị 100.',
        starter_code: 'const score: number = 0;\nconsole.log(score);',
        quiz_question: 'Từ khóa nào dùng để khai báo biến không gán lại được?',
        quiz_options: 'var|let|const|static',
        quiz_correct_index: 2,
        quiz_explanation: '`const` không cho phép gán lại giá trị sau khi khởi tạo.',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sampleRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Lessons');
    XLSX.writeFile(wb, 'devstudy-lessons-template.xlsx');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer);
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<ExcelLessonRow>(sheet);

      let count = 0;
      for (const row of rows) {
        const trackSlug = String(row.track_slug ?? '').trim();
        const lessonSlug = String(row.lesson_slug ?? '').trim();
        const title = String(row.title ?? '').trim();
        if (!trackSlug || !lessonSlug || !title) continue;

        const track = await upsertTrackAction({
          slug: trackSlug,
          title: String(row.track_title ?? trackSlug).trim(),
          description: '',
          default_practice_mode: 'ts-sandbox',
          is_published: true,
          sort_order: 0,
        });

        const modTitle = String(row.module_title ?? 'Tuần 1 · Cơ bản').trim();
        const mod = await upsertModuleAction(
          { track_id: track.id, title: modTitle, goal: '', sort_order: 0 },
          trackSlug
        );

        const exercise =
          row.exercise_title || row.starter_code
            ? {
                title: String(row.exercise_title ?? 'Bài tập'),
                instructions: String(row.exercise_instructions ?? ''),
                starterCode: String(row.starter_code ?? ''),
                hints: [],
                testCases: [],
              }
            : null;

        const savedLesson = await upsertLessonAction(
          {
            track_id: track.id,
            module_id: mod.id,
            slug: lessonSlug,
            order_label: String(row.order_label ?? lessonSlug),
            title,
            estimated_minutes: Number(row.estimated_minutes ?? 20),
            objectives: [`Nắm vững kiến thức bài ${title}`],
            sections: [
              {
                id: 'sec-1',
                title,
                content: String(row.content ?? ''),
                codeExample: row.code_example ? String(row.code_example) : undefined,
              },
            ],
            exercise,
            summary: [],
            is_published: true,
            sort_order: count,
          },
          trackSlug
        );

        if (row.quiz_question && row.quiz_options) {
          const opts = String(row.quiz_options)
            .split('|')
            .map((t, i) => ({ id: String(i), text: t.trim() }));
          const correctIdx = Number(row.quiz_correct_index ?? 0);
          await upsertQuizQuestionsAction(
            savedLesson.id,
            [
              {
                question: String(row.quiz_question),
                options: opts,
                correct_option_id: String(correctIdx),
                explanation: String(row.quiz_explanation ?? ''),
                topic: '',
              },
            ],
            trackSlug,
            lessonSlug
          );
        }
        count++;
      }

      onMessage(`Đã nhập thành công ${count} bài học từ Excel vào Supabase.`);
    } catch (err) {
      onMessage(`Lỗi nhập Excel: ${err instanceof Error ? err.message : 'Không xác định'}`);
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-3">
        <FileSpreadsheet size={20} strokeWidth={1.5} className="text-[var(--success)]" />
        <div>
          <p className="text-sm font-medium text-[var(--text)]">Nhập hàng loạt từ Excel</p>
          <p className="text-xs text-[var(--text-muted)]">
            Hỗ trợ .xlsx, .xls, .csv — tự động tạo khóa học, chương, bài học và quiz.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
        >
          <Download size={14} strokeWidth={1.5} />
          <span>Tải file mẫu (.xlsx)</span>
        </button>

        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]">
          <Upload size={14} strokeWidth={1.5} />
          <span>{importing ? 'Đang nhập...' : 'Chọn file Excel'}</span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            disabled={importing}
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
