import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';
import { fetchAllTracks } from '@/content/db-loader';

export const dynamic = 'force-dynamic';

export default async function CoursesPage() {
  const tracks = await fetchAllTracks();

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--text)]">Khám phá khóa học</h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Chọn lộ trình phù hợp với mục tiêu của bạn và bắt đầu thực hành ngay.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track) => {
            const totalLessons = track.modules.reduce((acc, m) => acc + m.lessonIds.length, 0);
            return (
              <Link
                key={track.slug}
                href={`/courses/${track.slug}`}
                className="card-cute group flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)]/12 text-[var(--accent)]">
                      <BookOpen size={20} strokeWidth={1.75} />
                    </span>
                    <span className="rounded-full bg-[var(--surface-hover)] px-3 py-1 font-mono text-xs text-[var(--text-muted)]">
                      {track.defaultPracticeMode}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[var(--text)] group-hover:text-[var(--accent)]">
                    {track.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-muted)]">
                    {track.shortDescription || 'Lộ trình học tập thực hành từng bước.'}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs font-medium text-[var(--accent)]">
                  <span className="font-mono text-[var(--text-muted)] tabular-nums">
                    {totalLessons} bài học
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Khám phá <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
