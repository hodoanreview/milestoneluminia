'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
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
        <header className="flex h-[52px] items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[var(--border)] px-3 text-sm text-[var(--text)]"
          >
            <Menu size={16} strokeWidth={1.5} />
            <span>Menu Admin</span>
          </button>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {adminEmail}
          </span>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
