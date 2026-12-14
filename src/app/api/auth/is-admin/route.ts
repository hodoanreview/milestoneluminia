import { NextResponse } from 'next/server';
import { isAdminUser } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const isAdmin = await isAdminUser();
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const forwarded = request.headers.get('x-forwarded-for');
      const ip = forwarded ? forwarded.split(',')[0].trim() : request.headers.get('x-real-ip') ?? 'unknown';
      await supabase.from('audit_logs').insert({
        actor_email: user.email ?? user.id,
        action: 'LOGIN',
        entity: 'auth',
        details: `IP: ${ip}`,
      });
    }
  } catch {
    // non-blocking
  }
  return NextResponse.json({ isAdmin });
}
