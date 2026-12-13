'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Trash2, Upload } from 'lucide-react';
import { Lesson, TrackMeta } from '@/content/types';
import {
  exportLearningData,
  importLearningData,
  LearningStoreData,
  makeKey,
  readLocalStore,
  resetAllLearningData,
} from '@/features/storage';
import { WeakTopicRadar } from './WeakTopicRadar';

interface ProgressDashboardProps {
  tracks: TrackMeta[];
  lessonsByTrack: Record<string, Record<string, Lesson>>;
}

export function ProgressDashboard({ tracks, lessonsByTrack }: ProgressDashboardProps) {
  const [store, setStore] = useState<LearningStoreData | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [resetText, setResetText] = useState('');
  const [showReset, setShowReset] = useState(false);

  useEffect(() => {
    setStore(readLocalStore());
  }, []);

  const visibleTracks =
    selectedTrack === 'all' ? tracks : tracks.filter((t) => t.slug === selectedTrack);

  const allProgress = store ? Object.values(store.progress) : [];
  const completedCount = allProgress.filter((p) => p.status === 'completed').length;
  const reviewList = allProgress.filter((p) => p.status === 'needs_review');
  const quizScores = allProgress
    .map((p) => p.best_quiz_score)
    .filter((s): s is number => s !== null);
  const avgQuiz =
    quizScores.length > 0
      ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
      : null;
  const notesList = store
    ? Object.values(store.notes).filter((n) => n.content.trim().length > 0)
    : [];

  const handleExport = () => {
    const data = exportLearningData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devstudy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && importLearningData(reader.result)) {
        setStore(readLocalStore());
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (resetText !== 'RESET') return;
    resetAllLearningData();
    setStore(readLocalStore());
    setResetText('');
    setShowReset(false);
  };

  const statusColor = (status?: string) => {
    switch (status) {
      case 'completed':
        return 'bg-[var(--success)]/20 border-[var(--success)] text-[var(--success)]';
      case 'needs_review':
        return 'bg-[var(--warning)]/20 border-[var(--warning)] text-[var(--warning)]';
      case 'in_progress':
        return 'bg-[var(--accent)]/20 border-[var(--accent)] text-[var(--accent)]';
      default:
        return 'bg-[var(--bg)] border-[var(--border)] text-[var(--text-muted)]';
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[28px] font-semibold text-[var(--text)]">Tiến độ &amp; Dữ liệu</h1>
        <select
          value={selectedTrack}
          onChange={(e) => setSelectedTrack(e.target.value)}
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
        >
          <option value="all">Tất cả khóa học</option>
          {tracks.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Tầng 1: 4 ô chỉ số học tập */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--text-muted)]">Bài đã hoàn thành</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text)] tabular-nums">
            {completedCount}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--text-muted)]">Điểm Quiz trung bình</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text)] tabular-nums">
            {avgQuiz !== null ? `${avgQuiz}%` : '—'}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--text-muted)]">Bài cần ôn lại</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--warning)] tabular-nums">
            {reviewList.length}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--text-muted)]">Ghi chú đã viết</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text)] tabular-nums">
            {notesList.length}
          </p>
        </div>
      </section>

      {/* Tầng 2: 2 cột */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cột trái: Bản đồ tiến độ phân theo tuần */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--text)]">Bản đồ tiến độ</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--success)]" /> Đã xong
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)]" /> Đang học
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--warning)]" /> Cần ôn
              </span>
            </div>
          </div>

          {visibleTracks.map((track) => (
            <div
              key={track.slug}
              className="space-y-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <p className="text-base font-semibold text-[var(--text)]">{track.title}</p>
              {track.modules.map((mod) => (
                <div key={mod.id} className="space-y-2.5">
                  <p className="text-sm font-medium text-[var(--text-muted)]">
                    {mod.title}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {mod.lessonIds.map((id) => {
                      const lesson = lessonsByTrack[track.slug]?.[id];
                      const status = store?.progress[makeKey(track.slug, id)]?.status;
                      return (
                        <Link
                          key={id}
                          href={`/tracks/${track.slug}/${id}`}
                          title={lesson?.title ?? id}
                          className={`flex h-[44px] w-[44px] items-center justify-center rounded-md border font-mono text-sm font-medium tabular-nums transition-opacity hover:opacity-80 ${statusColor(
                            status
                          )}`}
                        >
                          {lesson?.orderLabel ?? id}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </section>

        {/* Cột phải: Cần ôn / Chủ đề yếu / Quản lý dữ liệu */}
        <aside className="space-y-6 lg:col-span-5">
          <WeakTopicRadar store={store} lessonsByTrack={lessonsByTrack} />
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-base font-semibold text-[var(--text)]">Danh sách cần ôn lại</h2>
            {reviewList.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--text-muted)]">Không có bài nào cần ôn.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {reviewList.map((p) => {
                  const lesson = lessonsByTrack[p.track_slug]?.[p.lesson_id];
                  return (
                    <li key={makeKey(p.track_slug, p.lesson_id)}>
                      <Link
                        href={`/tracks/${p.track_slug}/${p.lesson_id}`}
                        className="block text-sm text-[var(--text-body)] hover:text-[var(--accent)]"
                      >
                        <span className="font-mono text-[var(--warning)]">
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

          <div id="notes" className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="mb-3 text-base font-semibold text-[var(--text)]">
              Ghi chú của tôi ({notesList.length})
            </h2>
            {notesList.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">Chưa có ghi chú nào.</p>
            ) : (
              <ul className="space-y-2.5">
                {notesList.map((n) => {
                  const lesson = lessonsByTrack[n.track_slug]?.[n.lesson_id];
                  return (
                    <li key={makeKey(n.track_slug, n.lesson_id)}>
                      <Link
                        href={`/tracks/${n.track_slug}/${n.lesson_id}`}
                        className="block rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 hover:border-[var(--accent)]"
                      >
                        <p className="text-xs font-semibold text-[var(--text)]">
                          {lesson?.title ?? n.lesson_id}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">
                          {n.content}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="mb-3 text-base font-semibold text-[var(--text)]">
              Quản lý dữ liệu (LocalStorage)
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[var(--border)] px-3.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                <Download size={15} strokeWidth={1.5} />
                <span>Xuất JSON</span>
              </button>

              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border)] px-3.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]">
                <Upload size={15} strokeWidth={1.5} />
                <span>Nhập JSON</span>
                <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
              </label>

              <button
                type="button"
                onClick={() => setShowReset((v) => !v)}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[var(--error)]/40 px-3.5 text-sm font-medium text-[var(--error)] hover:bg-[var(--error)]/10"
              >
                <Trash2 size={15} strokeWidth={1.5} />
                <span>Đặt lại tiến độ</span>
              </button>
            </div>

            {showReset && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                <input
                  type="text"
                  value={resetText}
                  onChange={(e) => setResetText(e.target.value)}
                  placeholder="Gõ RESET để xác nhận"
                  className="h-10 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm text-[var(--text)]"
                />
                <button
                  type="button"
                  disabled={resetText !== 'RESET'}
                  onClick={handleReset}
                  className="h-10 rounded-md bg-[var(--error)] px-4 text-sm font-medium text-white disabled:opacity-40"
                >
                  Xác nhận xóa
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
