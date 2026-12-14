'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  GraduationCap,
} from 'lucide-react';
import { Lesson, TrackMeta } from '@/content/types';
import { makeKey } from '@/features/storage';
import { useLearningStore } from '@/hooks/useLearningStore';
import { ContinueBanner } from './ContinueBanner';
import { LessonRow } from './LessonRow';
import { ProgressSummaryCard } from './ProgressSummaryCard';

const DEFAULT_ENABLED_BLOCKS = [
  'hero',
  'continue_learning',
  'featured_courses',
  'statistics',
  'achievements',
];

interface HomeDashboardProps {
  tracks: TrackMeta[];
  lessonsByTrack: Record<string, Record<string, Lesson>>;
  enabledBlocks?: string[];
}

export function HomeDashboard({
  tracks,
  lessonsByTrack,
  enabledBlocks = DEFAULT_ENABLED_BLOCKS,
}: HomeDashboardProps) {
  const { store } = useLearningStore();
  const [openWeeks, setOpenWeeks] = useState<Record<string, boolean>>({ 'week-1': true });

  if (tracks.length === 0) {
    return (
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-12 sm:px-6 lg:px-10">
        <div className="card-cute mx-auto max-w-xl rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h1 className="text-xl font-bold text-[var(--text)]">Chưa có khóa học nào</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Hãy đăng nhập Admin và thêm khóa học mới trong mục Quản trị để bắt đầu.
          </p>
          <Link
            href="/courses"
            className="cta-gradient mt-5 inline-flex h-10 items-center rounded-2xl px-5 text-sm font-semibold text-white"
          >
            Khám phá khóa học
          </Link>
        </div>
      </main>
    );
  }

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

  const toggleWeek = (id: string) => {
    setOpenWeeks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const showHero = enabledBlocks.includes('hero');
  const showStatistics = enabledBlocks.includes('statistics');
  const centerBlockOrder = enabledBlocks.filter(
    (id) => id === 'continue_learning' || id === 'featured_courses'
  );

  return (
    <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-10">
      {/* Hero Banner */}
      {showHero && (
        <section
          className="hero-gradient relative mb-6 overflow-hidden rounded-3xl p-6 text-white shadow-sm sm:p-8 lg:min-h-[250px]"
          style={{
            backgroundImage: `linear-gradient(120deg, rgba(167, 139, 250, 0.92) 0%, rgba(129, 118, 247, 0.85) 48%, rgba(121, 168, 255, 0.45) 100%), url('/images/hero-bg.webp')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center right',
          }}
        >
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
              Mỗi ngày một kiến thức mới
            </span>
            <h1 className="text-2xl font-bold text-white sm:text-4xl">
              Hành trình trở thành Developer bắt đầu từ đây
            </h1>
            <p className="text-sm text-white/90">
              Khám phá, thực hành và nâng cấp kỹ năng lập trình của bạn qua các lộ trình bài bản.
            </p>
            <div className="pt-2">
              <Link
                href="/courses"
                className="inline-flex h-10 items-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-[#6333DB] shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <span>Khám phá khóa học →</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 3-Column EdTech Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)_340px]">
        {/* Cột Trái: Menu nhanh + Động lực */}
        <aside className="space-y-4">
          <nav className="space-y-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <Link
              href={`/tracks/${continueTrack.slug}`}
              className="flex items-center gap-3 rounded-xl bg-[var(--accent)]/12 px-3 py-2.5 text-sm font-medium text-[var(--accent)]"
            >
              <GraduationCap size={17} strokeWidth={1.5} />
              <span>Khóa học</span>
            </Link>
            <Link
              href={`/tracks/${continueTrack.slug}/${continueLessonId}`}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text-body)] hover:bg-[var(--surface-hover)]"
            >
              <BookOpen size={17} strokeWidth={1.5} />
              <span>Bài học</span>
            </Link>
            <Link
              href={`/tracks/${continueTrack.slug}/${continueLessonId}`}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text-body)] hover:bg-[var(--surface-hover)]"
            >
              <Code2 size={17} strokeWidth={1.5} />
              <span>Bài tập</span>
            </Link>
            <Link
              href="/progress"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text-body)] hover:bg-[var(--surface-hover)]"
            >
              <CheckSquare size={17} strokeWidth={1.5} />
              <span>Trắc nghiệm</span>
            </Link>
            <Link
              href="/progress"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text-body)] hover:bg-[var(--surface-hover)]"
            >
              <FileText size={17} strokeWidth={1.5} />
              <span>Ghi chú</span>
            </Link>
          </nav>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/15 font-mono text-sm font-bold text-[var(--accent)]">
              &lt;/&gt;
            </div>
            <p className="text-sm font-medium text-[var(--text)]">
              Kiên trì 30 ngày bạn sẽ làm chủ TypeScript
            </p>
          </div>
        </aside>

        {/* Cột Giữa: Tiếp tục học + Accordion Tuần */}
        <div className="min-w-0 space-y-6">
          {centerBlockOrder.map((blockId) => {
            if (blockId === 'continue_learning') {
              return (
                <ContinueBanner
                  key="continue_learning"
                  track={continueTrack}
                  lesson={lessonsByTrack[continueTrack.slug]?.[continueLessonId]}
                  lessonId={continueLessonId}
                  completedCount={continueStats.completed}
                  totalCount={continueStats.total}
                />
              );
            }

            return (
              <section key="featured_courses" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text)]">
                    Lộ trình học tập
                  </h2>
                  <Link
                    href={`/tracks/${continueTrack.slug}`}
                    className="text-xs text-[var(--accent)] hover:underline"
                  >
                    Xem tất cả →
                  </Link>
                </div>

                {continueTrack.modules.map((mod, idx) => {
                  const isOpen = openWeeks[mod.id] ?? idx === 0;
                  const completedInMod = mod.lessonIds.filter(
                    (id) => store?.progress[makeKey(continueTrack.slug, id)]?.status === 'completed'
                  ).length;

                  return (
                    <div
                      key={mod.id}
                      className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleWeek(mod.id)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--surface-hover)]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text)]">
                            {mod.title}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 text-xs text-[var(--text-muted)]">
                          <span className="font-mono tabular-nums">
                            {completedInMod}/{mod.lessonIds.length} bài
                          </span>
                          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                          {mod.lessonIds.map((lessonId) => {
                            const lesson = lessonsByTrack[continueTrack.slug]?.[lessonId];
                            if (!lesson) return null;
                            const prog = store?.progress[makeKey(continueTrack.slug, lessonId)];
                            return (
                              <LessonRow
                                key={lessonId}
                                trackSlug={continueTrack.slug}
                                lesson={lesson}
                                status={prog?.status ?? 'not_started'}
                                bestQuizScore={prog?.best_quiz_score}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            );
          })}
        </div>

        {/* Cột Phải: Tóm tắt tiến độ */}
        {showStatistics && (
          <div>
            <ProgressSummaryCard
              store={store}
              totalLessons={continueStats.total}
              completedLessons={continueStats.completed}
              lessonsByTrack={lessonsByTrack}
            />
          </div>
        )}
      </div>
    </main>
  );
}
