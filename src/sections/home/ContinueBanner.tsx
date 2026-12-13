'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Lesson, TrackMeta } from '@/content/types';

interface ContinueBannerProps {
  track: TrackMeta;
  lesson?: Lesson;
  lessonId: string;
  completedCount: number;
  totalCount: number;
}

export function ContinueBanner({
  track,
  lesson,
  lessonId,
  completedCount,
  totalCount,
}: ContinueBannerProps) {
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const ctaLabel =
    completedCount === 0
      ? 'Bắt đầu học'
      : completedCount >= totalCount && totalCount > 0
        ? 'Ôn tập'
        : 'Tiếp tục học';

  return (
    <section className="card-cute rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#3178C6] font-mono text-base font-bold text-white shadow-sm">
            TS
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-[var(--accent)]">Đang học</p>
            <h2 className="truncate text-lg font-bold text-[var(--text)]">
              Ngày <span className="font-mono tabular-nums">{lesson?.orderLabel ?? '01'}</span> —{' '}
              {lesson?.title ?? ''}
            </h2>
            <div className="mt-2.5 flex items-center gap-3">
              <div
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--surface-hover)]"
              >
                <div
                  className="cta-gradient h-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {completedCount}/{totalCount} bài ({pct}%)
              </span>
            </div>
          </div>
        </div>

        <Link
          href={`/tracks/${track.slug}/${lessonId}`}
          className="cta-gradient inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span>{ctaLabel}</span>
          <ArrowRight size={16} strokeWidth={1.75} />
        </Link>
      </div>
    </section>
  );
}
