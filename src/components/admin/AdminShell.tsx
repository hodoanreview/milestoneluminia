'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, Settings, User, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { AdminSidebar } from './AdminSidebar';

interface AdminShellProps {
  adminEmail: string;
  children: React.ReactNode;
}

const STORAGE_KEY = 'devstudy_admin_sidebar_collapsed';

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (pathname.startsWith('/admin/lessons/')) {
      setCollapsed(true);
      return;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'true') setCollapsed(true);
    else if (saved === 'false') setCollapsed(false);
  }, [pathname]);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  return (
    <div className="flex min-h-screen gap-5 p-4 sm:p-5 text-[var(--text)]">
      {/* Desktop Floating Sidebar */}
      <div className="hidden lg:block lg:shrink-0">
        <div className="sticky top-5 h-[calc(100vh-40px)]">
          <AdminSidebar
            adminEmail={adminEmail}
            collapsed={collapsed}
            onToggleCollapse={handleToggleCollapse}
          />
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 h-full">
            <AdminSidebar
              adminEmail={adminEmail}
              collapsed={false}
              onToggleCollapse={() => {}}
              onNavigate={() => setDrawerOpen(false)}
            />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Đóng menu"
              className="absolute top-3 right-3 rounded-md p-1 text-[#8B9BB4] hover:text-[#E6ECF5]"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="card-cute mb-4 flex h-[56px] items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm text-[var(--text)] lg:hidden"
            >
              <Menu size={16} strokeWidth={1.5} />
              <span>Menu</span>
            </button>
            <span className="hidden text-sm font-semibold text-[var(--text)] lg:inline">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full bg-[var(--surface-hover)] px-3 py-1.5 font-mono text-xs text-[var(--text)] sm:inline-flex">
              <User size={13} className="text-[var(--accent)]" />
              {adminEmail}
            </span>
            <Link
              href="/settings"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              <Settings size={14} />
              <span>Tài khoản &amp; Mật khẩu</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                window.location.href = '/login';
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--error)]/30 px-3 text-xs font-medium text-[var(--error)] hover:bg-[var(--error)]/10"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
