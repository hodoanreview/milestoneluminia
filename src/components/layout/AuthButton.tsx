'use client';

import { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signInWithOAuth = async (provider: 'github' | 'google') => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    const supabase = createClient();
    if (mode === 'login') {
      const { data: loginData, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setLoading(false);
        setErrorMsg(error.message);
        return;
      }
      if (loginData.user) {
        const { data: roleRow } = await supabase
          .from('user_roles')
          .select('status')
          .eq('user_id', loginData.user.id)
          .maybeSingle();
        if (roleRow && roleRow.status !== 'approved') {
          await supabase.auth.signOut();
          setLoading(false);
          setErrorMsg(
            roleRow.status === 'rejected'
              ? 'Tài khoản đã bị khóa.'
              : 'Tài khoản đang chờ Admin duyệt.'
          );
          return;
        }
      }
      setLoading(false);
      setMenuOpen(false);
      try {
        const res = await fetch('/api/auth/is-admin');
        const json = (await res.json()) as { isAdmin?: boolean };
        if (json.isAdmin) {
          window.location.href = '/admin';
          return;
        }
      } catch {
        // fallback to reload
      }
      window.location.reload();
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      setLoading(false);
      if (error) {
        setErrorMsg(error.message);
      } else if (data.session) {
        setMenuOpen(false);
        window.location.reload();
      } else {
        setInfoMsg('Đã gửi email xác nhận. Vui lòng kiểm tra hộp thư.');
      }
    }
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
          <div className="absolute right-0 z-40 mt-1.5 w-48 rounded-md border border-[var(--border)] bg-[var(--surface)] p-1 shadow-lg">
            <p className="truncate px-2.5 py-1.5 text-[11px] text-[var(--text-muted)]">
              {user.email}
            </p>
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
        <div className="absolute right-0 z-40 mt-1.5 w-72 space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xl">
          <div className="flex border-b border-[var(--border)] text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`flex-1 border-b-2 pb-2 font-medium ${
                mode === 'login'
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--text-muted)]'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`flex-1 border-b-2 pb-2 font-medium ${
                mode === 'signup'
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--text-muted)]'
              }`}
            >
              Đăng ký
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-2.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--text)]"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu (tối thiểu 6 ký tự)"
              minLength={6}
              required
              className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--text)]"
            />
            {errorMsg && <p className="text-[11px] text-[var(--error)]">{errorMsg}</p>}
            {infoMsg && <p className="text-[11px] text-[var(--success)]">{infoMsg}</p>}
            <button
              type="submit"
              disabled={loading}
              className="h-9 w-full rounded-md bg-[var(--accent)] text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
            </button>
          </form>

          <div className="border-t border-[var(--border)] pt-2.5 space-y-1.5">
            <button
              type="button"
              onClick={() => signInWithOAuth('github')}
              className="flex h-8 w-full items-center justify-center rounded-md border border-[var(--border)] text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              Tiếp tục với GitHub
            </button>
            <button
              type="button"
              onClick={() => signInWithOAuth('google')}
              className="flex h-8 w-full items-center justify-center rounded-md border border-[var(--border)] text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              Tiếp tục với Google
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
