'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

export interface AuditLogRow {
  id: string;
  action: string;
  entity: string;
  details?: string | null;
  actor_email?: string | null;
  actor_role?: string | null;
  created_at: string;
}

export function AuditLogsClient({ initialLogs }: { initialLogs: AuditLogRow[] }) {
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'student'>('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [actorQuery, setActorQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const actions = useMemo(
    () => Array.from(new Set(initialLogs.map((l) => l.action).filter(Boolean))),
    [initialLogs],
  );

  const filtered = useMemo(() => {
    return initialLogs.filter((log) => {
      if (roleFilter !== 'all') {
        const r = (log.actor_role ?? 'admin').toLowerCase();
        if (r !== roleFilter) return false;
      }
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (actorQuery.trim()) {
        const q = actorQuery.toLowerCase();
        const emailMatch = (log.actor_email ?? '').toLowerCase().includes(q);
        const entityMatch = (log.entity ?? '').toLowerCase().includes(q);
        if (!emailMatch && !entityMatch) return false;
      }
      if (fromDate) {
        if (new Date(log.created_at) < new Date(fromDate)) return false;
      }
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        if (new Date(log.created_at) > end) return false;
      }
      return true;
    });
  }, [initialLogs, roleFilter, actionFilter, actorQuery, fromDate, toDate]);

  return (
    <div className="w-full space-y-6">
      <h1 className="text-2xl font-bold text-[var(--text)]">Nhật ký hoạt động</h1>

      {/* Filters */}
      <div className="card-cute grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-5">
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | 'admin' | 'student')}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="all">Tất cả vai trò</option>
          <option value="admin">Admin</option>
          <option value="student">Học viên</option>
        </select>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="all">Tất cả hành động</option>
          {actions.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={actorQuery}
            onChange={(e) => setActorQuery(e.target.value)}
            placeholder="Email hoặc đối tượng"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pr-3 pl-9 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="Từ ngày"
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          aria-label="Đến ngày"
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      {/* List */}
      <div className="card-cute divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-[var(--text-muted)]">
            Không có nhật ký hoạt động nào phù hợp.
          </p>
        ) : (
          filtered.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-[var(--accent)]/12 px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                    {log.action}
                  </span>
                  <span className="font-medium text-[var(--text)]">{log.entity}</span>
                </div>
                {log.details && (
                  <p className="text-xs text-[var(--text-muted)]">{log.details}</p>
                )}
              </div>
              <div className="text-right text-xs text-[var(--text-muted)]">
                <p className="font-medium text-[var(--text)]">
                  {log.actor_email || 'Hệ thống'}
                </p>
                <p className="font-mono">
                  {new Date(log.created_at).toLocaleString('vi-VN')}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
