import { createClient } from '@/lib/supabase/server';

export function checkIsAdminEmail(email?: string | null, emailConfirmedAt?: string | null): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || !email || !emailConfirmedAt) return false;
  return email.trim().toLowerCase() === adminEmail;
}

export async function isAdminUser(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    if (process.env.ADMIN_USER_ID && user.id === process.env.ADMIN_USER_ID) {
      return true;
    }

    return checkIsAdminEmail(user.email, user.email_confirmed_at);
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  const ok = await isAdminUser();
  if (!ok) {
    throw new Error('Forbidden: Admin access required');
  }
}
