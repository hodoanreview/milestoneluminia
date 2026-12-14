'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Edit2, Eye, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { TrackMeta } from '@/content/types';

export interface AdminLessonSummary {
  id: string;
  slug: string;
  order_label: string;
  title: string;
  estimated_minutes: number;
  is_published: boolean;
}

interface LessonListPanelProps {
  track: TrackMeta | undefined;
  onEditLesson: (slug: string) => void;
  onNewLesson: () => void;
}

const PAGE_SIZE = 10;

export function LessonListPanel({ track, onEditLesson, onNewLesson }: LessonListPanelProps) {
  const [lessons, setLessons] = useState<AdminLessonSummary[]>([]);
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadLessons = async (slug: string) => {
    const supabase = createClient();
    const { data: trackRow } = await supabase
      .from('tracks')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();
    if (!trackRow) {
      setLessons([]);
      return;
    }
    const { data } = await supabase
      .from('lessons')
      .select('id, slug, order_label, title, estimated_minutes, is_published')
      .eq('track_id', trackRow.id)
      .order('sort_order', { ascending: true });
    setLessons((data ?? []) as AdminLessonSummary[]);
    setPage(1);
  };

  useEffect(() => {
    if (track?.slug) loadLessons(track.slug);
  }, [track?.slug]);

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Đã xóa bài học');
    setConfirmDeleteId(null);
    setLessons((prev) => prev.filter((l) => l.id !== id));
  };

  const totalPages = Math.max(1, Math.ceil(lessons.length / PAGE_SIZE));
  const paged = lessons.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--text)]">
            Danh sách bài học · <span className="text-[var(--accent)]">{track?.title ?? '—'}</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)]">{lessons.length} bài học trong DB</p>
        </div>
        <button
          type="button"
          onClick={onNewLesson}
          className="cta-gradient inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium text-white"
        >
          <Plus size={14} /> Thêm bài học
        </button>
      </div>

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)]">
        {paged.map((l) => (
          <div key={l.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
            <div className="flex min-w-0 items-center gap-3">
              <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {l.order_label}
              </span>
              <span className="truncate font-medium text-[var(--text)]">{l.title}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {track && (
                <Link
                  href={`/tracks/${track.slug}/${l.slug}`}
                  target="_blank"
                  title="Xem chi tiết"
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                >
                  <Eye size={15} />
                </Link>
              )}
              <button
                type="button"
                onClick={() => onEditLesson(l.slug)}
                title="Sửa bài học"
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--accent)]"
              >
                <Edit2 size={15} />
              </button>
              {confirmDeleteId === l.id ? (
                <button
                  type="button"
                  onClick={() => handleDelete(l.id)}
                  className="rounded-lg bg-[var(--error)] px-2 py-1 text-xs font-medium text-white"
                >
                  Xác nhận xóa
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(l.id)}
                  title="Xóa bài học"
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--error)]"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>
        ))}
        {paged.length === 0 && (
          <p className="p-6 text-center text-sm text-[var(--text-muted)]">
            Chưa có bài học nào trong khóa này.
          </p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 disabled:opacity-40"
          >
            <ChevronLeft size={14} /> Trước
          </button>
          <span className="font-mono tabular-nums">
            Trang {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 disabled:opacity-40"
          >
            Sau <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
