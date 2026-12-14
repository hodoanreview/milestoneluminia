'use client';

import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { PracticeMode, TrackMeta } from '@/content/types';

interface TrackPanelProps {
  tracks: TrackMeta[];
  selectedSlug: string;
  onSelectTrack: (slug: string) => void;
  onTracksChange: (tracks: TrackMeta[]) => void;
  onMessage: (msg: string) => void;
}

export function TrackPanel({
  tracks,
  selectedSlug,
  onSelectTrack,
  onTracksChange,
  onMessage,
}: TrackPanelProps) {
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [mode, setMode] = useState<PracticeMode>('ts-sandbox');
  const [categorySlug, setCategorySlug] = useState('');
  const [difficulty, setDifficulty] = useState('beginner');
  const [durationLabel, setDurationLabel] = useState('30 ngày');
  const [isPublished, setIsPublished] = useState(true);
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('categories')
      .select('slug, name')
      .order('sort_order')
      .then(({ data }) => {
        if (data) setCategories(data);
      });
  }, []);

  const resetForm = () => {
    setSlug('');
    setTitle('');
    setDesc('');
    setMode('ts-sandbox');
    setEditingSlug(null);
  };

  const handleLoadTrackForEdit = (t: TrackMeta) => {
    setSlug(t.slug);
    setTitle(t.title);
    setDesc(t.shortDescription);
    setMode(t.defaultPracticeMode);
    setEditingSlug(t.slug);
  };

  const handleSaveTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = slug.trim();
    const cleanTitle = title.trim();
    if (!cleanSlug || !cleanTitle) return;

    const existing = tracks.find((t) => t.slug === cleanSlug);
    const supabase = createClient();
    const { error } = await supabase.from('tracks').upsert(
      {
        slug: cleanSlug,
        title: cleanTitle,
        description: desc.trim(),
        default_practice_mode: mode,
        category_slug: categorySlug || null,
        difficulty,
        duration_label: durationLabel,
        is_published: isPublished,
        sort_order: existing ? tracks.indexOf(existing) : tracks.length,
      },
      { onConflict: 'slug' }
    );

    if (error) {
      onMessage(`Lỗi lưu khóa học: ${error.message}`);
      return;
    }

    const saved: TrackMeta = {
      slug: cleanSlug,
      title: cleanTitle,
      shortDescription: desc.trim(),
      defaultPracticeMode: mode,
      modules: existing?.modules ?? [],
    };

    const next = existing
      ? tracks.map((t) => (t.slug === cleanSlug ? saved : t))
      : [...tracks, saved];

    onTracksChange(next);
    onSelectTrack(saved.slug);
    resetForm();
    onMessage(existing ? `Đã cập nhật khóa học ${cleanSlug}.` : 'Đã lưu khóa học mới vào Supabase.');
  };

  const handleDeleteTrack = async (targetSlug: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('tracks').delete().eq('slug', targetSlug);
    if (error) {
      onMessage(`Lỗi xóa: ${error.message}`);
      return;
    }
    const next = tracks.filter((t) => t.slug !== targetSlug);
    onTracksChange(next);
    if (selectedSlug === targetSlug) {
      onSelectTrack(next[0]?.slug ?? '');
    }
    onMessage(`Đã xóa khóa học ${targetSlug}.`);
  };

  return (
    <section className="space-y-6 lg:col-span-5">
      <form
        onSubmit={handleSaveTrack}
        className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--text)]">
            {editingSlug ? `Sửa Khóa học: ${editingSlug}` : 'Thêm Khóa học mới'}
          </h2>
          {editingSlug && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              Hủy sửa
            </button>
          )}
        </div>

        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="Slug (VD: sql-basics)"
          disabled={Boolean(editingSlug)}
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] disabled:opacity-60"
          required
        />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tên khóa học (VD: SQL Cơ Bản)"
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          required
        />
        <input
          type="text"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Mô tả ngắn 1 dòng"
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
        />
        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
        >
          <option value="">— Chọn Danh mục —</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          >
            <option value="beginner">Người mới bắt đầu</option>
            <option value="intermediate">Trung cấp</option>
            <option value="advanced">Nâng cao</option>
          </select>
          <input
            type="text"
            value={durationLabel}
            onChange={(e) => setDurationLabel(e.target.value)}
            placeholder="Thời lượng (VD: 30 ngày)"
            className="h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          />
        </div>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as PracticeMode)}
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
        >
          <option value="ts-sandbox">Thực hành Code (ts-sandbox)</option>
          <option value="reading-quiz">Lý thuyết &amp; Quiz (reading-quiz)</option>
        </select>
        <select
          value={isPublished ? 'published' : 'draft'}
          onChange={(e) => setIsPublished(e.target.value === 'published')}
          className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
        >
          <option value="published">Đã xuất bản (Công khai)</option>
          <option value="draft">Bản nháp (Chỉ Admin thấy)</option>
        </select>
        <button
          type="submit"
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          <Plus size={16} />
          <span>{editingSlug ? 'Cập nhật Khóa học' : 'Lưu Khóa học'}</span>
        </button>
      </form>

      <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h3 className="text-sm font-semibold text-[var(--text)]">Danh sách Khóa học</h3>
        {tracks.map((t) => (
          <div
            key={t.slug}
            className="flex items-center justify-between gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
          >
            <button
              type="button"
              onClick={() => onSelectTrack(t.slug)}
              className={`flex-1 truncate text-left font-medium ${
                selectedSlug === t.slug ? 'text-[var(--accent)]' : 'text-[var(--text)]'
              }`}
            >
              {t.title}{' '}
              <span className="font-mono text-xs text-[var(--text-muted)]">({t.slug})</span>
            </button>
            <button
              type="button"
              onClick={() => handleLoadTrackForEdit(t)}
              className="text-[var(--text-muted)] hover:text-[var(--accent)]"
              title="Sửa khóa học"
            >
              <Edit2 size={15} />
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
  );
}
