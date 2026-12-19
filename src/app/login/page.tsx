'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const signInWithOAuth = async (provider: 'github' | 'google') => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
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
          .select('role, status')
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
        await supabase.from('audit_logs').insert({
          action: 'LOGIN',
          entity: 'auth',
          actor_email: loginData.user.email ?? email,
          actor_role: roleRow?.role ?? 'student',
          details: 'Đăng nhập thành công',
        });
      }

      try {
        const res = await fetch('/api/auth/is-admin');
        const json = (await res.json()) as { isAdmin?: boolean };
        window.location.href = json.isAdmin ? '/admin' : '/';
      } catch {
        window.location.href = '/';
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      setLoading(false);
      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg('Đăng ký thành công. Tài khoản của bạn đang chờ Admin duyệt.');
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="card-cute w-full max-w-md space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8">
        <div className="text-center">
          <img src="/images/logo/logo.webp" alt="devstudy" className="mx-auto mb-3 h-12 w-12 rounded-2xl object-cover shadow-sm" />
          <h1 className="text-2xl font-bold text-[var(--text)]">devstudy.</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Đăng nhập để tiếp tục lộ trình học tập của bạn
          </p>
        </div>

        <div className="flex border-b border-[var(--border)] text-sm">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`flex-1 border-b-2 pb-2.5 font-medium ${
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
            className={`flex-1 border-b-2 pb-2.5 font-medium ${
              mode === 'signup'
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-transparent text-[var(--text-muted)]'
            }`}
          >
            Đăng ký
          </button>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu (tối thiểu 6 ký tự)"
            minLength={6}
            required
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
          />
          {mode === 'login' && (
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>
          )}
          {errorMsg && <p className="text-xs text-[var(--error)]">{errorMsg}</p>}
          {infoMsg && <p className="text-xs text-[var(--success)]">{infoMsg}</p>}
          <button
            type="submit"
            disabled={loading}
            className="cta-gradient h-11 w-full rounded-xl text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản'}
          </button>
        </form>

        <div className="space-y-2 border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={() => signInWithOAuth('github')}
            className="flex h-10 w-full items-center justify-center rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            Tiếp tục với GitHub
          </button>
        </div>
      </div>
    </div>
  );
}
