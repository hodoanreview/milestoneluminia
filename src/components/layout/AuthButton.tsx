'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, LogIn, LogOut, Shield, User as UserIcon } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { AccountModal } from './AccountModal';

export function AuthButton() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'profile' | 'password' | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      if (data.user) {
        fetch('/api/auth/is-admin')
          .then((r) => r.json())
          .then((j: { isAdmin?: boolean }) => setIsAdmin(Boolean(j.isAdmin)))
          .catch(() => {});
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMenuOpen(false);
    window.location.href = '/login';
  };

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
      >
        <LogIn size={14} strokeWidth={1.5} />
        <span>Đăng nhập</span>
      </Link>
    );
  }

  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const displayName =
    (user.user_metadata?.display_name as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split('@')[0] ||
    'U';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex items-center gap-2">
      {isAdmin && (
        <Link
          href={pathname.startsWith('/admin') ? '/' : '/admin'}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--surface-hover)]"
        >
          <Shield size={14} />
          <span className="hidden sm:inline">
            {pathname.startsWith('/admin') ? 'Trang học' : 'Quản trị'}
          </span>
        </Link>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--accent)]/15 text-sm font-bold text-[var(--accent)]"
          title={displayName}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
          ) : (
            <span>{initial}</span>
          )}
        </button>

        {menuOpen && (
          <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-xl">
            <div className="border-b border-[var(--border)] px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-[var(--text)]">{displayName}</p>
              <p className="truncate font-mono text-xs text-[var(--text-muted)]">{user.email}</p>
            </div>

            <div className="space-y-1 py-1.5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setModalTab('profile');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                <UserIcon size={14} />
                <span>Thông tin cá nhân</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setModalTab('password');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
              >
                <Lock size={14} />
                <span>Đổi mật khẩu</span>
              </button>
            </div>

            <div className="border-t border-[var(--border)] pt-1.5">
              <button
                type="button"
                onClick={signOut}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--error)] hover:bg-[var(--error)]/10"
              >
                <LogOut size={14} />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <AccountModal
        open={modalTab !== null}
        initialTab={modalTab ?? 'profile'}
        onClose={() => setModalTab(null)}
      />
    </div>
  );
}
