'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { UserRoleRow } from '@/features/admin/user-actions';

export function UserGrowthChart({ users }: { users: UserRoleRow[] }) {
  // Aggregate real user signups by date (YYYY-MM-DD)
  const countsByDate: Record<string, number> = {};
  for (const u of users) {
    const day = (u.created_at ?? '').slice(0, 10);
    if (!day) continue;
    countsByDate[day] = (countsByDate[day] ?? 0) + 1;
  }

  const data = Object.entries(countsByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, count]) => ({
      date: date.slice(5),
      count,
    }));

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-[var(--text-muted)]">
        Chưa có dữ liệu đăng ký học viên.
      </div>
    );
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="userGrowthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7545F5" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#7545F5" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              borderRadius: '12px',
              fontSize: '12px',
            }}
          />
          <Area
            type="monotone"
            dataKey="count"
            name="Học viên mới"
            stroke="#7545F5"
            strokeWidth={2.5}
            fill="url(#userGrowthGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
