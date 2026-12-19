import { createClient } from '@/lib/supabase/server';
import { AuditLogsClient } from '@/sections/admin/AuditLogsClient';

export const dynamic = 'force-dynamic';

export default async function AdminAuditPage() {
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  return <AuditLogsClient initialLogs={logs ?? []} />;
}
