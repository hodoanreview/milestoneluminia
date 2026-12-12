'use client';

import { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signInWith = async (provider: 'github' | 'google') => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMenuOpen(false);
    window.location.reload();
  };

  if (user) {
    const label =
      (user.user_metadata?.user_name as string | undefined) ??
      user.email?.split('@')[0] ??
      'Tài khoản';
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-8 items-center gap-2 rounded-md border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
        >
          <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
          <span className="max-w-[110px] truncate">{label}</span>
        </button>

        {menuOpen && (
          <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-md border border-[var(--border)] bg-[var(--surface)] p-1 shadow-lg">
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-xs text-[var(--error)] hover:bg-[var(--surface-hover)]"
            >
              <LogOut size={14} strokeWidth={1.5} />
              <span>Đăng xuất</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-hover)]"
      >
        <LogIn size={14} strokeWidth={1.5} />
        <span className="hidden sm:inline">Đăng nhập</span>
      </button>

      {menuOpen && (
        <div className="absolute right-0 z-40 mt-1.5 w-48 space-y-1 rounded-md border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => signInWith('github')}
            className="flex w-full items-center rounded px-2.5 py-2 text-left text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            Tiếp tục với GitHub
          </button>
          <button
            type="button"
            onClick={() => signInWith('google')}
            className="flex w-full items-center rounded px-2.5 py-2 text-left text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            Tiếp tục với Google
          </button>
        </div>
      )}
    </div>
  );
}
