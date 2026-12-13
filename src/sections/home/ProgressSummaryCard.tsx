'use client';

import Link from 'next/link';
import { Lesson } from '@/content/types';
import { LearningStoreData, makeKey } from '@/features/storage';

interface ProgressSummaryCardProps {
  store: LearningStoreData | null;
  totalLessons: number;
  completedLessons: number;
  lessonsByTrack: Record<string, Record<string, Lesson>>;
}

export function ProgressSummaryCard({
  store,
  totalLessons,
  completedLessons,
  lessonsByTrack,
}: ProgressSummaryCardProps) {
  const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const progressValues = store ? Object.values(store.progress) : [];
  const quizScores = progressValues
    .map((p) => p.best_quiz_score)
    .filter((s): s is number => s !== null);
  const avgQuiz =
    quizScores.length > 0
      ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
      : null;

  const needsReview = progressValues.filter((p) => p.status === 'needs_review').slice(0, 3);
  const recentNotes = store
    ? Object.values(store.notes)
        .filter((n) => n.content.trim().length > 0)
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .slice(0, 3)
    : [];

  return (
    <aside className="space-y-5">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-base font-semibold text-[var(--text)]">Tóm tắt tiến độ</h2>
        <div className="mt-4 flex items-center gap-5">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="var(--border)"
                strokeWidth="6"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="absolute font-mono text-sm font-semibold text-[var(--text)] tabular-nums">
              {pct}%
            </span>
          </div>

          <div className="space-y-1.5 text-sm">
            <p className="text-[var(--text-body)]">
              Hoàn thành:{' '}
              <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                {completedLessons}/{totalLessons}
              </span>
            </p>
            <p className="text-[var(--text-body)]">
              Điểm Quiz TB:{' '}
              <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
                {avgQuiz !== null ? `${avgQuiz}%` : '—'}
              </span>
            </p>
            <p className="text-[var(--text-body)]">
              Chuỗi học:{' '}
              <span className="font-mono font-semibold text-[var(--accent)] tabular-nums">
                {new Set(progressValues.filter((p) => p.status !== 'not_started').map((p) => p.updated_at.slice(0, 10))).size} ngày
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text)]">Cần ôn lại</h3>
          <Link href="/progress" className="text-xs text-[var(--accent)] hover:underline">
            Xem tất cả
          </Link>
        </div>
        {needsReview.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--text-muted)]">Chưa có bài cần ôn lại.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {needsReview.map((p) => {
              const lesson = lessonsByTrack[p.track_slug]?.[p.lesson_id];
              return (
                <li key={makeKey(p.track_slug, p.lesson_id)}>
                  <Link
                    href={`/tracks/${p.track_slug}/${p.lesson_id}`}
                    className="block truncate text-sm text-[var(--text-body)] hover:text-[var(--accent)]"
                  >
                    <span className="font-mono text-xs text-[var(--warning)]">
                      {lesson?.orderLabel ?? p.lesson_id}
                    </span>{' '}
                    · {lesson?.title ?? p.lesson_id}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h3 className="text-sm font-semibold text-[var(--text)]">Ghi chú gần đây</h3>
        {recentNotes.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--text-muted)]">Chưa có ghi chú nào.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {recentNotes.map((n) => {
              const lesson = lessonsByTrack[n.track_slug]?.[n.lesson_id];
              return (
                <li key={makeKey(n.track_slug, n.lesson_id)}>
                  <Link
                    href={`/tracks/${n.track_slug}/${n.lesson_id}`}
                    className="block rounded-md border border-[var(--border)] bg-[var(--bg)] p-2.5 hover:border-[var(--accent)]"
                  >
                    <p className="text-xs font-medium text-[var(--text)]">
                      {lesson?.title ?? n.lesson_id}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-[var(--text-muted)]">
                      {n.content}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
