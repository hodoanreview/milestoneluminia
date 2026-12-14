import { createClient } from '@/lib/supabase/server';

export async function logAuditEvent(action: string, entity: string, details = '') {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    await supabase.from('audit_logs').insert({
      actor_email: user?.email ?? 'system',
      action,
      entity,
      details,
    });
  } catch {
    // Non-blocking audit log
  }
}
