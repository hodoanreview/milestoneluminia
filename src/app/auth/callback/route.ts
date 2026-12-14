import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const { data: roleRow } = await supabase
        .from('user_roles')
        .select('status')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (roleRow && roleRow.status !== 'approved') {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/?auth_error=${roleRow.status}`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/`);
}
