'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { Lesson, TrackMeta } from '@/content/types';
import { LessonStatus, makeKey } from '@/features/storage';
import { useLearningStore } from '@/hooks/useLearningStore';
import { LessonRow } from '@/sections/home/LessonRow';

type FilterTab = 'all' | 'not_started' | 'needs_review' | 'completed';

interface TrackDetailViewProps {
  track: TrackMeta;
  lessons: Record<string, Lesson>;
}

export function TrackDetailView({ track, lessons }: TrackDetailViewProps) {
  const { store } = useLearningStore();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');

  const allIds = track.modules.flatMap((m) => m.lessonIds);
  const completedCount = allIds.filter(
    (id) => store?.progress[makeKey(track.slug, id)]?.status === 'completed'
  ).length;
  const pct = allIds.length > 0 ? Math.round((completedCount / allIds.length) * 100) : 0;
  const firstLessonId = allIds[0] ?? 'day-01';

  const tabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'Tất cả' },
    { id: 'not_started', label: 'Chưa học' },
    { id: 'needs_review', label: 'Cần ôn lại' },
    { id: 'completed', label: 'Đã xong' },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
      <nav className="mb-4 flex items-center gap-2 text-sm text-[var(--text-muted)]">
        <Link href="/" className="hover:text-[var(--text)]">
          Lộ trình
        </Link>
        <span>/</span>
        <span className="text-[var(--text)]">{track.title}</span>
      </nav>

      <section className="mb-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-[28px] font-semibold leading-tight text-[var(--text)]">
              {track.title}
            </h1>
            <p className="mt-1.5 text-base text-[var(--text-muted)]">{track.shortDescription}</p>
          </div>
          <Link
            href={`/tracks/${track.slug}/${firstLessonId}`}
            className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <span>Vào học ngay</span>
            <ArrowRight size={16} strokeWidth={1.75} />
          </Link>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
            <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="font-mono text-sm text-[var(--text-muted)] tabular-nums">
            {completedCount}/{allIds.length} bài ({pct}%)
          </span>
        </div>
      </section>

      <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`whitespace-nowrap border-b-2 pb-2 text-sm transition-colors ${
                filter === tab.id
                  ? 'border-[var(--accent)] font-medium text-[var(--accent)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            size={15}
            strokeWidth={1.5}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài học..."
            className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] pr-3 pl-9 text-base text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:w-64 sm:text-sm"
          />
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {track.modules.map((mod) => {
          const filteredIds = mod.lessonIds.filter((id) => {
            const lesson = lessons[id];
            if (!lesson) return false;
            const status: LessonStatus =
              store?.progress[makeKey(track.slug, id)]?.status ?? 'not_started';
            if (filter !== 'all' && status !== filter) return false;
            if (
              query.trim() &&
              !lesson.title.toLowerCase().includes(query.toLowerCase()) &&
              !lesson.orderLabel.includes(query.trim())
            ) {
              return false;
            }
            return true;
          });

          if (filteredIds.length === 0) return null;

          const completedInMod = mod.lessonIds.filter(
            (id) => store?.progress[makeKey(track.slug, id)]?.status === 'completed'
          ).length;

          return (
            <section key={mod.id}>
              <div className="mb-3 flex items-center justify-between px-1">
                <div>
                  <h2 className="text-[18px] font-medium text-[var(--text)]">{mod.title}</h2>
                </div>
                <span className="font-mono text-sm text-[var(--text-muted)] tabular-nums">
                  {completedInMod}/{mod.lessonIds.length} hoàn thành
                </span>
              </div>

              <div className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--surface)]">
                {filteredIds.map((lessonId, idx) => {
                  const lesson = lessons[lessonId];
                  const prog = store?.progress[makeKey(track.slug, lessonId)];
                  return (
                    <LessonRow
                      key={lessonId}
                      trackSlug={track.slug}
                      lesson={lesson}
                      status={prog?.status ?? 'not_started'}
                      bestQuizScore={prog?.best_quiz_score}
                      timeline
                      isLast={idx === filteredIds.length - 1}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
