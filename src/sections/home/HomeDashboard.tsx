'use client';

import Link from 'next/link';
import { Lesson, TrackMeta } from '@/content/types';
import { makeKey } from '@/features/storage';
import { useLearningStore } from '@/hooks/useLearningStore';
import { ContinueBanner } from './ContinueBanner';
import { TrackList } from './TrackList';
import { LessonRow } from './LessonRow';
import { ProgressSummaryCard } from './ProgressSummaryCard';

interface HomeDashboardProps {
  tracks: TrackMeta[];
  lessonsByTrack: Record<string, Record<string, Lesson>>;
}

export function HomeDashboard({ tracks, lessonsByTrack }: HomeDashboardProps) {
  const { store } = useLearningStore();

  let continueTrack = tracks[0];
  let continueLessonId = continueTrack?.modules[0]?.lessonIds[0] ?? 'day-01';
  let latestTime = 0;

  if (store) {
    for (const p of Object.values(store.progress)) {
      if (p.status === 'in_progress' || p.status === 'needs_review') {
        const t = new Date(p.updated_at).getTime();
        if (t > latestTime) {
          latestTime = t;
          const foundTrack = tracks.find((tr) => tr.slug === p.track_slug);
          if (foundTrack) {
            continueTrack = foundTrack;
            continueLessonId = p.lesson_id;
          }
        }
      }
    }
  }

  const getTrackStats = (track: TrackMeta) => {
    const allIds = track.modules.flatMap((m) => m.lessonIds);
    const completed = allIds.filter(
      (id) => store?.progress[makeKey(track.slug, id)]?.status === 'completed'
    ).length;
    return { total: allIds.length, completed };
  };

  const continueStats = getTrackStats(continueTrack);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <ContinueBanner
        track={continueTrack}
        lesson={lessonsByTrack[continueTrack.slug]?.[continueLessonId]}
        lessonId={continueLessonId}
        completedCount={continueStats.completed}
        totalCount={continueStats.total}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <TrackList tracks={tracks} getStats={getTrackStats} />

          {tracks.length === 1 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-medium text-[var(--text-muted)]">
                  Lộ trình · {tracks[0].title}
                </h2>
                <Link
                  href={`/tracks/${tracks[0].slug}`}
                  className="text-sm text-[var(--accent)] hover:underline"
                >
                  Xem bộ lọc chi tiết →
                </Link>
              </div>
              <div className="space-y-6">
                {tracks[0].modules.map((mod) => (
                  <div key={mod.id}>
                    <h3 className="mb-2 px-1 text-sm font-medium text-[var(--text-muted)]">
                      {mod.title}
                    </h3>
                    <div className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--surface)]">
                      {mod.lessonIds.map((lessonId) => {
                        const lesson = lessonsByTrack[tracks[0].slug]?.[lessonId];
                        if (!lesson) return null;
                        const prog = store?.progress[makeKey(tracks[0].slug, lessonId)];
                        return (
                          <LessonRow
                            key={lessonId}
                            trackSlug={tracks[0].slug}
                            lesson={lesson}
                            status={prog?.status ?? 'not_started'}
                            bestQuizScore={prog?.best_quiz_score}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="lg:col-span-4">
          <ProgressSummaryCard
            store={store}
            totalLessons={continueStats.total}
            completedLessons={continueStats.completed}
            lessonsByTrack={lessonsByTrack}
          />
        </div>
      </div>
    </main>
  );
}
