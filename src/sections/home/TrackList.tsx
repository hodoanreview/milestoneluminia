'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TrackMeta } from '@/content/types';

interface TrackListProps {
  tracks: TrackMeta[];
  getStats: (track: TrackMeta) => { total: number; completed: number };
}

export function TrackList({ tracks, getStats }: TrackListProps) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-sm font-medium text-[var(--text-muted)]">
        Lộ trình học tập
      </h2>
      <div className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        {tracks.map((track) => {
          const { total, completed } = getStats(track);
          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
          return (
            <Link
              key={track.slug}
              href={`/tracks/${track.slug}`}
              className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-[var(--surface-hover)]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[var(--text)]">
                    {track.title}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {completed}/{total}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                  {track.shortDescription}
                </p>
              </div>
              <div className="hidden w-28 items-center gap-2 sm:flex">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                  <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <ArrowRight size={16} strokeWidth={1.5} className="shrink-0 text-[var(--text-muted)]" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
