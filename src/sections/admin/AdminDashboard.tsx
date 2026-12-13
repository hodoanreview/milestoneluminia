'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TrackMeta, TrackModule } from '@/content/types';

interface AdminDashboardProps {
  initialTracks: TrackMeta[];
}

export function AdminDashboard({ initialTracks }: AdminDashboardProps) {
  const [tracks, setTracks] = useState<TrackMeta[]>(initialTracks);
  const [selectedSlug, setSelectedSlug] = useState<string>(initialTracks[0]?.slug ?? '');
  const [message, setMessage] = useState<string | null>(null);

  // New Track form
  const [newSlug, setNewSlug] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newMode, setNewMode] = useState<'ts-sandbox' | 'reading-quiz'>('ts-sandbox');

  // New Lesson form
  const [lessonId, setLessonId] = useState('');
  const [orderLabel, setOrderLabel] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [moduleTitle, setModuleTitle] = useState('TUẦN 1 · CƠ BẢN');
  const [minutes, setMinutes] = useState(20);
  const [content, setContent] = useState('');
  const [codeExample, setCodeExample] = useState('');

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setIsLoggedIn(Boolean(data.user)));
  }, []);

  const handleCreateTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlug.trim() || !newTitle.trim()) return;
    const supabase = createClient();
    const { error } = await supabase.from('tracks').upsert({
      slug: newSlug.trim(),
      title: newTitle.trim(),
      short_description: newDesc.trim(),
      default_practice_mode: newMode,
      modules: [],
      sort_order: tracks.length,
    });
    if (error) {
      setMessage(`Lỗi: ${error.message}`);
      return;
    }
    const created: TrackMeta = {
      slug: newSlug.trim(),
      title: newTitle.trim(),
      shortDescription: newDesc.trim(),
      defaultPracticeMode: newMode,
      modules: [],
    };
    setTracks((prev) => [...prev.filter((t) => t.slug !== created.slug), created]);
    setSelectedSlug(created.slug);
    setNewSlug('');
    setNewTitle('');
    setNewDesc('');
    setMessage('Đã lưu khóa học mới vào Supabase.');
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlug || !lessonId.trim() || !lessonTitle.trim()) return;
    const supabase = createClient();

    const { error: lErr } = await supabase.from('lessons').upsert({
      track_slug: selectedSlug,
      id: lessonId.trim(),
      order_label: orderLabel.trim() || lessonId.trim(),
      title: lessonTitle.trim(),
      estimated_minutes: minutes,
      objectives: [`Nắm vững kiến thức bài ${lessonTitle.trim()}`],
      sections: [
        {
          id: 'sec-1',
          title: lessonTitle.trim(),
          content: content.trim() || 'Nội dung đang được cập nhật.',
          codeExample: codeExample.trim() || undefined,
        },
      ],
      quiz: [],
      summary: [],
    });

    if (lErr) {
      setMessage(`Lỗi lưu bài học: ${lErr.message}`);
      return;
    }

    // Cập nhật modules trong track
    const currentTrack = tracks.find((t) => t.slug === selectedSlug);
    if (currentTrack) {
      const mods: TrackModule[] = [...currentTrack.modules];
      const modId = moduleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      let targetMod = mods.find((m) => m.title === moduleTitle.trim());
      if (!targetMod) {
        targetMod = { id: modId || 'module-1', title: moduleTitle.trim(), lessonIds: [] };
        mods.push(targetMod);
      }
      if (!targetMod.lessonIds.includes(lessonId.trim())) {
        targetMod.lessonIds.push(lessonId.trim());
      }
      await supabase.from('tracks').update({ modules: mods }).eq('slug', selectedSlug);
      setTracks((prev) =>
        prev.map((t) => (t.slug === selectedSlug ? { ...t, modules: mods } : t))
      );
    }

    setLessonId('');
    setOrderLabel('');
    setLessonTitle('');
    setContent('');
    setCodeExample('');
    setMessage('Đã thêm bài học vào Supabase.');
  };

  const handleDeleteTrack = async (slug: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('tracks').delete().eq('slug', slug);
    if (error) {
      setMessage(`Lỗi xóa: ${error.message}`);
      return;
    }
    setTracks((prev) => prev.filter((t) => t.slug !== slug));
    setMessage(`Đã xóa khóa học ${slug}.`);
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-[28px] font-semibold text-[var(--text)]">Quản trị Nội dung (BE)</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Thêm khóa học và bài học trực tiếp vào Supabase DB.
        </p>
      </div>

      {!isLoggedIn && (
        <div className="rounded-lg border border-[var(--warning)] bg-[var(--warning)]/10 p-4 text-sm text-[var(--warning)]">
          Bạn cần bấm <strong>Đăng nhập</strong> ở góc trên bên phải để có quyền ghi vào Supabase.
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-3 text-sm text-[var(--text)]">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cột trái: Tạo & Quản lý Khóa học */}
        <section className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleCreateTrack}
            className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <h2 className="text-base font-semibold text-[var(--text)]">Thêm Khóa học mới</h2>
            <input
              type="text"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="Slug (VD: sql-basics)"
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
              required
            />
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Tên khóa học (VD: SQL Cơ Bản)"
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
              required
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Mô tả ngắn 1 dòng"
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
            />
            <select
              value={newMode}
              onChange={(e) => setNewMode(e.target.value as 'ts-sandbox' | 'reading-quiz')}
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
            >
              <option value="ts-sandbox">Thực hành Code (ts-sandbox)</option>
              <option value="reading-quiz">Lý thuyết &amp; Quiz (reading-quiz)</option>
            </select>
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus size={16} />
              <span>Lưu Khóa học</span>
            </button>
          </form>

          <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="text-sm font-semibold text-[var(--text)]">Danh sách Khóa học</h3>
            {tracks.map((t) => (
              <div
                key={t.slug}
                className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              >
                <button
                  type="button"
                  onClick={() => setSelectedSlug(t.slug)}
                  className={`text-left font-medium ${
                    selectedSlug === t.slug ? 'text-[var(--accent)]' : 'text-[var(--text)]'
                  }`}
                >
                  {t.title} <span className="font-mono text-xs text-[var(--text-muted)]">({t.slug})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTrack(t.slug)}
                  className="text-[var(--text-muted)] hover:text-[var(--error)]"
                  title="Xóa khóa học"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Cột phải: Thêm Bài học vào khóa đang chọn */}
        <section className="lg:col-span-7">
          <form
            onSubmit={handleCreateLesson}
            className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text)]">
                Thêm Bài học vào: <span className="text-[var(--accent)]">{selectedSlug || '—'}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={lessonId}
                onChange={(e) => setLessonId(e.target.value)}
                placeholder="ID (VD: day-02)"
                className="h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--text)]"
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
              rows={5}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)]"
            />

            <textarea
              value={codeExample}
              onChange={(e) => setCodeExample(e.target.value)}
              placeholder="Code ví dụ (tùy chọn)..."
              rows={4}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--editor-bg)] p-3 font-mono text-sm text-[#E6ECF5]"
            />

            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Save size={16} />
              <span>Lưu Bài học vào DB</span>
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
