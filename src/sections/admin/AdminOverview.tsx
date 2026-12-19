'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Clock, FileJson, Plus, TrendingDown, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TrackMeta } from '@/content/types';
import { UserRoleRow } from '@/features/admin/user-actions';
import { UserGrowthChart } from './UserGrowthChart';

interface AdminOverviewProps {
  tracks: TrackMeta[];
  users: UserRoleRow[];
}

export function AdminOverview({ tracks, users }: AdminOverviewProps) {
  const [bottlenecks, setBottlenecks] = useState<
    { lessonId: string; started: number; completed: number; rate: number }[]
  >([]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('lesson_progress')
      .select('lesson_id, status')
      .then(({ data }) => {
        if (!data) return;
        const map = new Map<string, { started: number; completed: number }>();
        for (const row of data as { lesson_id: string; status: string }[]) {
          const cur = map.get(row.lesson_id) ?? { started: 0, completed: 0 };
          cur.started += 1;
          if (row.status === 'completed') cur.completed += 1;
          map.set(row.lesson_id, cur);
        }
        const list = Array.from(map.entries())
          .map(([lessonId, v]) => ({
            lessonId,
            started: v.started,
            completed: v.completed,
            rate: v.started > 0 ? Math.round((v.completed / v.started) * 100) : 0,
          }))
          .sort((a, b) => a.rate - b.rate)
          .slice(0, 5);
        setBottlenecks(list);
      });
  }, []);
  const totalLessons = tracks.reduce(
    (acc, t) => acc + t.modules.reduce((mAcc, m) => mAcc + m.lessonIds.length, 0),
    0
  );
  const approvedUsers = users.filter((u) => u.status === 'approved').length;
  const pendingUsers = users.filter((u) => u.status === 'pending').length;

  return (
    <div className="w-full space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-[28px] font-semibold text-[var(--text)]">Tổng quan Quản trị</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Theo dõi nhanh khóa học, bài học và trạng thái duyệt học viên.
        </p>
      </div>

      {/* 4 ô chỉ số */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <span>Khóa học</span>
            <BookOpen size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[var(--text)] tabular-nums">
            {tracks.length}
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <span>Tổng bài học</span>
            <CheckCircle2 size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[var(--text)] tabular-nums">
            {totalLessons}
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <span>Học viên đã duyệt</span>
            <Users size={16} strokeWidth={1.5} className="text-[var(--success)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[var(--success)] tabular-nums">
            {approvedUsers}
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <span>Chờ duyệt</span>
            <Clock size={16} strokeWidth={1.5} className="text-[var(--warning)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-[var(--warning)] tabular-nums">
            {pendingUsers}
          </p>
        </div>
      </section>

      {/* Biểu đồ phân bổ bài học theo khóa */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text)]">Phân bổ bài học theo Lộ trình</h2>
            <Link href="/admin/tracks" className="text-xs text-[var(--accent)] hover:underline">
              Quản lý →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {tracks.map((t) => {
              const count = t.modules.reduce((acc, m) => acc + m.lessonIds.length, 0);
              const pct = totalLessons > 0 ? Math.round((count / totalLessons) * 100) : 0;
              return (
                <div key={t.slug} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[var(--text)]">{t.title}</span>
                    <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      {count} bài ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--border)]">
                    <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-5">
          <h2 className="mb-3 text-base font-semibold text-[var(--text)]">Thống kê học viên</h2>
          <UserGrowthChart users={users} />
        </section>
      </div>

      {/* Thao tác nhanh & Học viên mới */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text)]">Học viên mới đăng ký</h2>
            <Link href="/admin/users" className="text-xs text-[var(--accent)] hover:underline">
              Duyệt ngay →
            </Link>
          </div>
          {users.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-muted)]">Chưa có học viên nào.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {users.slice(0, 5).map((u) => (
                <li
                  key={u.user_id}
                  className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
                >
                  <span className="truncate text-[var(--text)]">{u.email || u.user_id}</span>
                  <span
                    className={`font-mono ${
                      u.status === 'approved'
                        ? 'text-[var(--success)]'
                        : u.status === 'pending'
                          ? 'text-[var(--warning)]'
                          : 'text-[var(--error)]'
                    }`}
                  >
                    {u.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-5">
          <h2 className="mb-3 text-base font-semibold text-[var(--text)]">Thao tác nhanh</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/tracks"
              className="flex items-center gap-2 rounded-xl bg-[var(--accent)]/12 p-3 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/20"
            >
              <Plus size={15} /> Tạo khóa học
            </Link>
            <Link
              href="/admin/tracks"
              className="flex items-center gap-2 rounded-xl bg-[var(--surface-hover)] p-3 text-xs font-semibold text-[var(--text)] hover:opacity-80"
            >
              <BookOpen size={15} /> Thêm bài học
            </Link>
            <Link
              href="/admin/import"
              className="flex items-center gap-2 rounded-xl bg-[var(--surface-hover)] p-3 text-xs font-semibold text-[var(--text)] hover:opacity-80"
            >
              <FileJson size={15} /> Import JSON
            </Link>
            <Link
              href="/admin/users"
              className="flex items-center gap-2 rounded-xl bg-[var(--surface-hover)] p-3 text-xs font-semibold text-[var(--text)] hover:opacity-80"
            >
              <Users size={15} /> Duyệt học viên
            </Link>
          </div>
        </section>
      </div>

      {/* Bottleneck Analytics */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-3 flex items-center gap-2">
          <TrendingDown size={18} className="text-[var(--warning)]" />
          <h2 className="text-base font-semibold text-[var(--text)]">
            Bài học có tỷ lệ hoàn thành thấp nhất
          </h2>
        </div>
        {bottlenecks.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Chưa có dữ liệu tiến độ học viên.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
                <tr>
                  <th className="py-2 pr-4">Bài học</th>
                  <th className="py-2 pr-4">Đã mở</th>
                  <th className="py-2 pr-4">Hoàn thành</th>
                  <th className="py-2">Tỷ lệ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {bottlenecks.map((b) => (
                  <tr key={b.lessonId}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-[var(--text)]">
                      {b.lessonId}
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--text-muted)]">{b.started}</td>
                    <td className="py-2.5 pr-4 text-[var(--text-muted)]">{b.completed}</td>
                    <td className="py-2.5 font-semibold text-[var(--warning)]">
                      {b.rate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
