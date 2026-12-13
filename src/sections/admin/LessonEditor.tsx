'use client';

import { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { CodingExercise, Lesson, QuizQuestion, TrackMeta, TrackModule } from '@/content/types';
import { TestCasesEditor } from './TestCasesEditor';
import { QuizEditor } from './QuizEditor';

interface LessonEditorProps {
  selectedTrack: TrackMeta | undefined;
  onTrackUpdated: (track: TrackMeta) => void;
  onMessage: (msg: string) => void;
}

const EMPTY_EXERCISE: CodingExercise = {
  title: '',
  instructions: '',
  starterCode: '',
  hints: [],
  testCases: [],
};

export function LessonEditor({ selectedTrack, onTrackUpdated, onMessage }: LessonEditorProps) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('__new__');
  const [lessonId, setLessonId] = useState('');
  const [orderLabel, setOrderLabel] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [moduleTitle, setModuleTitle] = useState('TUẦN 1 · CƠ BẢN');
  const [minutes, setMinutes] = useState(20);
  const [content, setContent] = useState('');
  const [codeExample, setCodeExample] = useState('');
  const [exercise, setExercise] = useState<CodingExercise>(EMPTY_EXERCISE);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);

  const resetForm = () => {
    setSelectedLessonId('__new__');
    setLessonId('');
    setOrderLabel('');
    setLessonTitle('');
    setModuleTitle('TUẦN 1 · CƠ BẢN');
    setMinutes(20);
    setContent('');
    setCodeExample('');
    setExercise(EMPTY_EXERCISE);
    setQuiz([]);
  };

  useEffect(() => {
    if (!selectedTrack?.slug) {
      setLessons([]);
      resetForm();
      return;
    }
    const supabase = createClient();
    supabase
      .from('lessons')
      .select('*')
      .eq('track_slug', selectedTrack.slug)
      .then(({ data }) => {
        const mapped: Lesson[] = (data ?? []).map((row: Record<string, unknown>) => ({
          id: String(row.id),
          orderLabel: String(row.order_label ?? row.id),
          title: String(row.title ?? ''),
          estimatedMinutes: Number(row.estimated_minutes ?? 20),
          objectives: (row.objectives as string[]) ?? [],
          sections: (row.sections as Lesson['sections']) ?? [],
          exercise: (row.exercise as CodingExercise | undefined) ?? undefined,
          quiz: (row.quiz as QuizQuestion[]) ?? [],
          summary: (row.summary as string[]) ?? [],
        }));
        setLessons(mapped);
        resetForm();
      });
  }, [selectedTrack?.slug]);

  const handleSelectLesson = (id: string) => {
    setSelectedLessonId(id);
    if (id === '__new__') {
      resetForm();
      return;
    }
    const found = lessons.find((l) => l.id === id);
    if (!found) return;
    setLessonId(found.id);
    setOrderLabel(found.orderLabel);
    setLessonTitle(found.title);
    setMinutes(found.estimatedMinutes);
    setContent(found.sections[0]?.content ?? '');
    setCodeExample(found.sections[0]?.codeExample ?? '');
    setExercise(found.exercise ?? EMPTY_EXERCISE);
    setQuiz(found.quiz ?? []);
    const mod = selectedTrack?.modules.find((m) => m.lessonIds.includes(found.id));
    if (mod) setModuleTitle(mod.title);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = lessonId.trim();
    const cleanTitle = lessonTitle.trim();
    if (!selectedTrack || !cleanId || !cleanTitle) return;

    const hasExercise =
      exercise.title.trim() || exercise.instructions.trim() || exercise.testCases.length > 0;
    const supabase = createClient();
    const payload = {
      track_slug: selectedTrack.slug,
      id: cleanId,
      order_label: orderLabel.trim() || cleanId,
      title: cleanTitle,
      estimated_minutes: minutes,
      objectives: [`Nắm vững kiến thức bài ${cleanTitle}`],
      sections: [
        {
          id: 'sec-1',
          title: cleanTitle,
          content: content.trim() || 'Nội dung đang được cập nhật.',
          codeExample: codeExample.trim() || undefined,
        },
      ],
      exercise: hasExercise ? exercise : null,
      quiz,
      summary: [],
    };

    const { error } = await supabase.from('lessons').upsert(payload);
    if (error) {
      onMessage(`Lỗi lưu bài học: ${error.message}`);
      return;
    }

    const mods: TrackModule[] = [...selectedTrack.modules];
    const modId = moduleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    let targetMod = mods.find((m) => m.title === moduleTitle.trim());
    if (!targetMod) {
      targetMod = { id: modId || 'module-1', title: moduleTitle.trim(), lessonIds: [] };
      mods.push(targetMod);
    }
    if (!targetMod.lessonIds.includes(cleanId)) {
      targetMod.lessonIds.push(cleanId);
    }
    await supabase.from('tracks').update({ modules: mods }).eq('slug', selectedTrack.slug);
    onTrackUpdated({ ...selectedTrack, modules: mods });

    setLessons((prev) => {
      const saved: Lesson = {
        id: cleanId,
        orderLabel: payload.order_label,
        title: cleanTitle,
        estimatedMinutes: minutes,
        objectives: payload.objectives,
        sections: payload.sections,
        exercise: hasExercise ? exercise : undefined,
        quiz,
        summary: [],
      };
      return prev.some((l) => l.id === cleanId)
        ? prev.map((l) => (l.id === cleanId ? saved : l))
        : [...prev, saved];
    });
    setSelectedLessonId(cleanId);
    onMessage(`Đã lưu bài học ${cleanId} vào Supabase.`);
  };

  return (
    <section className="lg:col-span-7">
      <form
        onSubmit={handleSaveLesson}
        className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--text)]">
            Bài học trong: <span className="text-[var(--accent)]">{selectedTrack?.slug || '—'}</span>
          </h2>
          <div className="flex items-center gap-2">
            <select
              value={selectedLessonId}
              onChange={(e) => handleSelectLesson(e.target.value)}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--text)]"
            >
              <option value="__new__">+ Tạo bài học mới</option>
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.orderLabel} · {l.title} ({l.id})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-9 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Plus size={14} />
              <span>Mới</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            placeholder="ID (VD: day-02)"
            disabled={selectedLessonId !== '__new__'}
            className="h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--text)] disabled:opacity-60"
            required
          />
          <input
            type="text"
            value={orderLabel}
            onChange={(e) => setOrderLabel(e.target.value)}
            placeholder="Số thứ tự (VD: 02)"
            className="h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--text)]"
          />
          <input
            type="number"
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            placeholder="Phút"
            className="h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--text)]"
          />
        </div>

        <input
          type="text"
          value={moduleTitle}
          onChange={(e) => setModuleTitle(e.target.value)}
          placeholder="Tên Tuần / Module (VD: TUẦN 1 · CƠ BẢN)"
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          required
        />

        <input
          type="text"
          value={lessonTitle}
          onChange={(e) => setLessonTitle(e.target.value)}
          placeholder="Tiêu đề bài học"
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          required
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Nội dung lý thuyết (hỗ trợ `inline code`, **in đậm**)..."
          rows={4}
          className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)]"
        />

        <textarea
          value={codeExample}
          onChange={(e) => setCodeExample(e.target.value)}
          placeholder="Code ví dụ (tùy chọn)..."
          rows={3}
          className="w-full rounded-md border border-[var(--border)] bg-[var(--editor-bg)] p-3 font-mono text-sm text-[#E6ECF5]"
        />

        <TestCasesEditor exercise={exercise} onChange={setExercise} />
        <QuizEditor quiz={quiz} onChange={setQuiz} />

        <button
          type="submit"
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          <Save size={16} />
          <span>Lưu Bài học vào DB</span>
        </button>
      </form>
    </section>
  );
}
