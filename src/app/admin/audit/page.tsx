import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminAuditPage() {
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-[28px] font-semibold text-[var(--text)]">Nhật ký hoạt động (Audit Log)</h1>
      <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {(logs ?? []).map((log) => (
          <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
            <div>
              <span className="font-mono text-xs text-[var(--accent)]">{log.action}</span>{' '}
              <span className="font-medium text-[var(--text)]">{log.entity}</span>
              {log.details && <p className="text-xs text-[var(--text-muted)]">{log.details}</p>}
            </div>
            <div className="text-right text-xs text-[var(--text-muted)]">
              <p>{log.actor_email}</p>
              <p className="font-mono">{new Date(log.created_at).toLocaleString('vi-VN')}</p>
            </div>
          </div>
        ))}
        {(!logs || logs.length === 0) && (
          <p className="p-6 text-center text-sm text-[var(--text-muted)]">Chưa có nhật ký hoạt động nào.</p>
        )}
      </div>
    </div>
  );
}
