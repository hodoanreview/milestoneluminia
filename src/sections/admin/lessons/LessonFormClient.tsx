'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Lesson, QuizQuestion, TestCase, TrackMeta } from '@/content/types';
import { TiptapEditor } from '@/components/ui/TiptapEditor';

interface LessonFormClientProps {
  mode: 'create' | 'edit';
  tracks: TrackMeta[];
  initialTrackSlug?: string;
  initialLesson?: Lesson;
}

type TabKey = 'info' | 'theory' | 'practice' | 'tests' | 'quiz' | 'translations';

export function LessonFormClient({
  mode,
  tracks,
  initialTrackSlug,
  initialLesson,
}: LessonFormClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('info');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const [trackSlug, setTrackSlug] = useState(
    initialTrackSlug ?? tracks[0]?.slug ?? '',
  );
  const [slug, setSlug] = useState(initialLesson?.id ?? '');
  const [orderLabel, setOrderLabel] = useState(initialLesson?.orderLabel ?? '01');
  const [durationMinutes, setDurationMinutes] = useState(
    initialLesson?.estimatedMinutes ?? 20,
  );
  const [moduleTitle, setModuleTitle] = useState('');
  const [title, setTitle] = useState(initialLesson?.title ?? '');

  // Theory
  const [theoryHtml, setTheoryHtml] = useState(
    initialLesson?.sections?.[0]?.content ?? '',
  );
  const [codeExample, setCodeExample] = useState(
    initialLesson?.sections?.[0]?.codeExample ?? '',
  );

  // Practice
  const [exerciseTitle, setExerciseTitle] = useState(
    initialLesson?.exercise?.title ?? '',
  );
  const [exercisePrompt, setExercisePrompt] = useState(
    initialLesson?.exercise?.instructions ?? '',
  );
  const [starterCode, setStarterCode] = useState(
    initialLesson?.exercise?.starterCode ?? '',
  );

  // Test Cases
  const [testCases, setTestCases] = useState<TestCase[]>(
    initialLesson?.exercise?.testCases ?? [],
  );

  // Quiz
  const [quiz, setQuiz] = useState<QuizQuestion[]>(initialLesson?.quiz ?? []);

  const selectedTrack = useMemo(
    () => tracks.find((t) => t.slug === trackSlug),
    [tracks, trackSlug],
  );

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  const markDirty = () => {
    if (!dirty) setDirty(true);
  };

  const handleSave = async () => {
    if (!trackSlug || !slug.trim() || !title.trim()) {
      toast.error('Vui lòng chọn khóa học, nhập slug và tiêu đề bài học');
      setActiveTab('info');
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();

      // Ensure module exists or find it
      const modTitle = moduleTitle.trim() || 'Chương 1';
      let moduleId: string | null = null;

      const { data: existingMod } = await supabase
        .from('modules')
        .select('id')
        .eq('track_slug', trackSlug)
        .eq('title', modTitle)
        .maybeSingle();

      if (existingMod?.id) {
        moduleId = existingMod.id;
      } else {
        const { data: newMod, error: modErr } = await supabase
          .from('modules')
          .insert({
            track_slug: trackSlug,
            title: modTitle,
            sort_order: 1,
          })
          .select('id')
          .single();
        if (modErr) throw modErr;
        moduleId = newMod.id;
      }

      const sections = [
        {
          id: 'theory-1',
          heading: 'Nội dung chính',
          body: theoryHtml,
          codeExample: codeExample.trim() || undefined,
        },
      ];

      const exercise = exerciseTitle.trim()
        ? {
            title: exerciseTitle.trim(),
            prompt: exercisePrompt.trim(),
            starterCode,
            hints: [],
            testCases,
          }
        : null;

      const { error: lessonErr } = await supabase.from('lessons').upsert(
        {
          id: slug.trim(),
          module_id: moduleId,
          order_label: orderLabel.trim() || '01',
          title: title.trim(),
          estimated_minutes: Number(durationMinutes) || 20,
          sections,
          exercise,
        },
        { onConflict: 'id' },
      );
      if (lessonErr) throw lessonErr;

      // Save quiz questions
      await supabase.from('quiz_questions').delete().eq('lesson_id', slug.trim());
      if (quiz.length > 0) {
        const { error: quizErr } = await supabase.from('quiz_questions').insert(
          quiz.map((q, idx) => ({
            lesson_id: slug.trim(),
            question: q.question,
            options: q.options,
            correct_index: q.correctIndex,
            explanation: q.explanation,
            sort_order: idx + 1,
          })),
        );
        if (quizErr) throw quizErr;
      }

      setDirty(false);
      toast.success(
        mode === 'create' ? 'Đã tạo bài học mới' : 'Đã cập nhật bài học',
      );
      router.push('/admin/lessons');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu bài học');
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'info', label: 'Thông tin' },
    { key: 'theory', label: 'Lý thuyết' },
    { key: 'practice', label: 'Thực hành' },
    { key: 'tests', label: 'Test Case' },
    { key: 'quiz', label: 'Quiz' },
    { key: 'translations', label: 'Bản dịch' },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/lessons"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-[var(--text)]">
            {mode === 'create' ? 'Tạo bài học' : 'Chỉnh sửa bài học'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {mode === 'edit' && trackSlug && slug && (
            <Link
              href={`/tracks/${trackSlug}/${slug}`}
              target="_blank"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              <Eye size={16} />
              Xem trước
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="cta-gradient inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? 'Đang lưu...' : 'Lưu bài học'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`h-10 rounded-xl px-4 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'cta-gradient text-white shadow-sm'
                : 'bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        {activeTab === 'info' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Khóa học
              </label>
              <select
                value={trackSlug}
                onChange={(e) => {
                  setTrackSlug(e.target.value);
                  markDirty();
                }}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              >
                {tracks.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Runtime
              </label>
              <input
                type="text"
                readOnly
                value={selectedTrack?.defaultPracticeMode ?? 'ts-sandbox'}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 font-mono text-sm text-[var(--text-muted)] opacity-80"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Tiêu đề bài học
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  markDirty();
                }}
                placeholder="Môi trường và console.log"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Slug bài học
              </label>
              <input
                type="text"
                value={slug}
                disabled={mode === 'edit'}
                onChange={(e) => {
                  setSlug(e.target.value);
                  markDirty();
                }}
                placeholder="day-01"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 font-mono text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Chương
              </label>
              <input
                type="text"
                value={moduleTitle}
                onChange={(e) => {
                  setModuleTitle(e.target.value);
                  markDirty();
                }}
                placeholder="Tuần 1 - Cơ bản"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                  Thứ tự
                </label>
                <input
                  type="text"
                  value={orderLabel}
                  onChange={(e) => {
                    setOrderLabel(e.target.value);
                    markDirty();
                  }}
                  placeholder="01"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 font-mono text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                  Thời lượng phút
                </label>
                <input
                  type="number"
                  min={1}
                  value={durationMinutes}
                  onChange={(e) => {
                    setDurationMinutes(Number(e.target.value));
                    markDirty();
                  }}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'theory' && (
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Nội dung lý thuyết
              </label>
              <TiptapEditor
                value={theoryHtml}
                onChange={(html) => {
                  setTheoryHtml(html);
                  markDirty();
                }}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Code ví dụ
              </label>
              <textarea
                rows={8}
                value={codeExample}
                onChange={(e) => {
                  setCodeExample(e.target.value);
                  markDirty();
                }}
                placeholder="console.log('Hello Devstudy');"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Tiêu đề bài tập
              </label>
              <input
                type="text"
                value={exerciseTitle}
                onChange={(e) => {
                  setExerciseTitle(e.target.value);
                  markDirty();
                }}
                placeholder="Viết hàm tính tổng"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Yêu cầu bài tập
              </label>
              <textarea
                rows={4}
                value={exercisePrompt}
                onChange={(e) => {
                  setExercisePrompt(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Starter Code
              </label>
              <textarea
                rows={10}
                value={starterCode}
                onChange={(e) => {
                  setStarterCode(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text)]">
                Danh sách Test Case
              </h2>
              <button
                type="button"
                onClick={() => {
                  setTestCases((prev) => [
                    ...prev,
                    {
                      id: `tc-${Date.now()}`,
                      description: 'Kiểm tra kết quả',
                      assertion: '',
                    },
                  ]);
                  markDirty();
                }}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                <Plus size={16} />
                Thêm Test Case
              </button>
            </div>

            {testCases.map((tc, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    value={tc.description}
                    onChange={(e) => {
                      const next = [...testCases];
                      next[idx] = { ...tc, description: e.target.value };
                      setTestCases(next);
                      markDirty();
                    }}
                    placeholder="Mô tả test case"
                    className="h-10 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setTestCases((prev) => prev.filter((_, i) => i !== idx));
                      markDirty();
                    }}
                    className="rounded-lg p-2 text-[var(--text-muted)] hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={tc.assertion}
                  onChange={(e) => {
                    const next = [...testCases];
                    next[idx] = { ...tc, assertion: e.target.value };
                    setTestCases(next);
                    markDirty();
                  }}
                  placeholder="if (sum(1, 2) !== 3) throw new Error('Sai');"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]"
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'quiz' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text)]">
                Câu hỏi trắc nghiệm
              </h2>
              <button
                type="button"
                onClick={() => {
                  setQuiz((prev) => [
                    ...prev,
                    {
                      id: `q-${Date.now()}`,
                      question: '',
                      options: ['', '', '', ''],
                      correctIndex: 0,
                      explanation: '',
                    },
                  ]);
                  markDirty();
                }}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                <Plus size={16} />
                Thêm câu hỏi
              </button>
            </div>

            {quiz.map((q, qIdx) => (
              <div
                key={q.id}
                className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) => {
                      const next = [...quiz];
                      next[qIdx] = { ...q, question: e.target.value };
                      setQuiz(next);
                      markDirty();
                    }}
                    placeholder={`Câu hỏi ${qIdx + 1}`}
                    className="h-10 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setQuiz((prev) => prev.filter((_, i) => i !== qIdx));
                      markDirty();
                    }}
                    className="rounded-lg p-2 text-[var(--text-muted)] hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={q.correctIndex === optIdx}
                        onChange={() => {
                          const next = [...quiz];
                          next[qIdx] = { ...q, correctIndex: optIdx };
                          setQuiz(next);
                          markDirty();
                        }}
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...quiz];
                          const opts = [...q.options];
                          opts[optIdx] = e.target.value;
                          next[qIdx] = { ...q, options: opts };
                          setQuiz(next);
                          markDirty();
                        }}
                        placeholder={`Đáp án ${optIdx + 1}`}
                        className="h-9 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'translations' && (
          <div className="py-8 text-center text-sm text-[var(--text-muted)]">
            Quản lý bản dịch EN và JA cho bài học được đồng bộ tại mục Bản dịch.
          </div>
        )}
      </div>
    </div>
  );
}
