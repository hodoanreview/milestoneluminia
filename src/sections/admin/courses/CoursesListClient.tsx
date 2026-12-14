'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  Copy,
  Edit2,
  Layers,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { TrackMeta } from '@/content/types';

interface CategoryOption {
  slug: string;
  name: string;
}

interface TrackExtra {
  slug: string;
  category_slug: string | null;
  difficulty: string | null;
  duration_label: string | null;
  is_published: boolean | null;
}

interface CoursesListClientProps {
  initialTracks: TrackMeta[];
  trackExtras: TrackExtra[];
  categories: CategoryOption[];
}

export function CoursesListClient({
  initialTracks,
  trackExtras,
  categories,
}: CoursesListClientProps) {
  const router = useRouter();
  const [tracks, setTracks] = useState<TrackMeta[]>(initialTracks);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [busySlug, setBusySlug] = useState<string | null>(null);

  const extraMap = useMemo(
    () => new Map(trackExtras.map((e) => [e.slug, e])),
    [trackExtras],
  );

  const countLessons = (t: TrackMeta) =>
    t.modules.reduce((acc, m) => acc + m.lessonIds.length, 0);

  const totalLessons = useMemo(
    () => tracks.reduce((acc, t) => acc + countLessons(t), 0),
    [tracks],
  );

  const publishedCount = useMemo(
    () => tracks.filter((t) => extraMap.get(t.slug)?.is_published !== false).length,
    [tracks, extraMap],
  );

  const filtered = useMemo(() => {
    return tracks.filter((t) => {
      const matchSearch =
        !search.trim() ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.slug.toLowerCase().includes(search.toLowerCase());
      const extra = extraMap.get(t.slug);
      const matchCat =
        categoryFilter === 'all' || extra?.category_slug === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [tracks, search, categoryFilter, extraMap]);

  const handleDuplicate = async (track: TrackMeta) => {
    setBusySlug(track.slug);
    try {
      const supabase = createClient();
      const newSlug = `${track.slug}-copy-${Date.now().toString().slice(-4)}`;
      const { error } = await supabase.from('tracks').insert({
        slug: newSlug,
        title: `${track.title} Bản sao`,
        description: track.shortDescription,
        practice_mode: track.defaultPracticeMode ?? 'ts-sandbox',
        is_published: false,
      });
      if (error) throw error;
      toast.success('Đã nhân bản khóa học');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi nhân bản khóa học');
    } finally {
      setBusySlug(null);
    }
  };

  const handleDelete = async (slug: string, title: string) => {
    if (!window.confirm(`Xác nhận xóa khóa học "${title}"?`)) return;
    setBusySlug(slug);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('tracks').delete().eq('slug', slug);
      if (error) throw error;
      setTracks((prev) => prev.filter((t) => t.slug !== slug));
      toast.success('Đã xóa khóa học');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi xóa khóa học');
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[var(--text)]">Khóa học</h1>
        <Link
          href="/admin/courses/create"
          className="cta-gradient inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-sm"
        >
          <Plus size={18} />
          Tạo khóa học
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-3 text-[var(--accent)]">
            <Layers size={20} />
            <span className="text-sm font-medium text-[var(--text-muted)]">Khóa học</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-[var(--text)]">{publishedCount}</p>
        </div>
        <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-3 text-[var(--accent)]">
            <BookOpen size={20} />
            <span className="text-sm font-medium text-[var(--text-muted)]">Bài học</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-[var(--text)]">{totalLessons}</p>
        </div>
        <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-3 text-[var(--success)]">
            <CheckCircle2 size={20} />
            <span className="text-sm font-medium text-[var(--text-muted)]">Đã xuất bản</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-[var(--text)]">{publishedCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card-cute flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm khóa học"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pr-4 pl-10 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="all">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card-cute overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[var(--border)] text-xs font-semibold text-[var(--text-muted)]">
            <tr>
              <th className="px-5 py-4">Khóa học</th>
              <th className="px-5 py-4">Bài học</th>
              <th className="px-5 py-4">Trạng thái</th>
              <th className="px-5 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[var(--text-muted)]">
                  Không tìm thấy khóa học nào.
                </td>
              </tr>
            ) : (
              filtered.map((track) => {
                const isPub = extraMap.get(track.slug)?.is_published !== false;
                return (
                <tr key={track.slug} className="hover:bg-[var(--surface-hover)]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 font-mono text-xs font-bold text-[var(--accent)]">
                        {track.slug.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--text)]">{track.title}</p>
                        <p className="font-mono text-xs text-[var(--text-muted)]">{track.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-medium text-[var(--text)]">
                    {countLessons(track)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        isPub
                          ? 'bg-[var(--success)]/15 text-[var(--success)]'
                          : 'bg-[var(--warning)]/15 text-[var(--warning)]'
                      }`}
                    >
                      {isPub ? 'Xuất bản' : 'Bản nháp'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/courses/${track.slug}/edit`}
                        title="Chỉnh sửa"
                        className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)]"
                      >
                        <Edit2 size={16} />
                      </Link>
                      <button
                        type="button"
                        disabled={busySlug === track.slug}
                        onClick={() => handleDuplicate(track)}
                        title="Nhân bản"
                        className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)] disabled:opacity-50"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={busySlug === track.slug}
                        onClick={() => handleDelete(track.slug, track.title)}
                        title="Xóa"
                        className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
