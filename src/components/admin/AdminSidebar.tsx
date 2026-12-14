'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileJson,
  FolderTree,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useTheme } from '@/components/layout/ThemeProvider';

interface AdminSidebarProps {
  adminEmail: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
}

const MENU_GROUPS = [
  {
    label: 'Quản lý học tập',
    items: [
      { href: '/admin', label: 'Tổng quan', icon: LayoutDashboard, exact: true },
      { href: '/admin/categories', label: 'Danh mục', icon: FolderTree, exact: false },
      { href: '/admin/tracks', label: 'Lộ trình & Bài học', icon: BookOpen, exact: false },
      { href: '/admin/import', label: 'Nhập / Xuất JSON', icon: FileJson, exact: false },
    ],
  },
  {
    label: 'Quản trị nội dung',
    items: [
      { href: '/admin/pages', label: 'Trang & Bố cục', icon: Layers, exact: false },
      { href: '/admin/media', label: 'Thư viện Media', icon: ImageIcon, exact: false },
      { href: '/admin/translations', label: 'Bản dịch (i18n)', icon: Globe, exact: false },
    ],
  },
  {
    label: 'Hệ thống',
    items: [
      { href: '/admin/users', label: 'Người dùng', icon: Users, exact: false },
      { href: '/admin/audit', label: 'Nhật ký hoạt động', icon: History, exact: false },
      { href: '/admin/network', label: 'Kiểm tra mạng', icon: Activity, exact: false },
    ],
  },
];

export function AdminSidebar({
  adminEmail,
  collapsed,
  onToggleCollapse,
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <aside
      className={`card-cute flex h-full flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-[width] duration-200 ${
        collapsed ? 'w-[72px]' : 'w-[252px]'
      }`}
    >
      {/* Header */}
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-[var(--border)] px-4">
        {!collapsed && (
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex items-center gap-2 font-mono text-sm font-bold text-[var(--text)]"
          >
            <span className="cta-gradient flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold text-white">
              &lt;/&gt;
            </span>
            <span>devstudy</span>
            <span className="rounded-full bg-[var(--accent)]/14 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
              Admin
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
          className="hidden h-8 w-8 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] lg:flex"
        >
          {collapsed ? <ChevronRight size={16} strokeWidth={1.5} /> : <ChevronLeft size={16} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Menu Groups */}
      <nav className="flex-1 space-y-4 overflow-y-auto p-3">
        {MENU_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            {!collapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold text-[var(--text-muted)]">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={`flex h-10 items-center gap-3 rounded-2xl px-3 text-sm transition-colors ${
                    active
                      ? 'cta-gradient font-medium text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon size={17} strokeWidth={1.75} className="shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Sticky */}
      <div className="space-y-1 border-t border-[var(--border)] p-3">
        <Link
          href="/"
          title={collapsed ? 'Về trang học' : undefined}
          className="flex h-9 items-center gap-3 rounded-xl px-3 text-sm text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
        >
          <ArrowLeft size={16} strokeWidth={1.5} className="shrink-0" />
          {!collapsed && <span>Về trang học</span>}
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          title={collapsed ? 'Đổi giao diện' : undefined}
          className="flex h-9 w-full items-center gap-3 rounded-xl px-3 text-sm text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
        >
          {theme === 'dark' ? (
            <Sun size={16} strokeWidth={1.5} className="shrink-0" />
          ) : (
            <Moon size={16} strokeWidth={1.5} className="shrink-0" />
          )}
          {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        <button
          type="button"
          onClick={async () => {
            const supabase = createClient();
            await supabase.auth.signOut();
            window.location.href = '/login';
          }}
          title={collapsed ? 'Đăng xuất' : undefined}
          className="flex h-9 w-full items-center gap-3 rounded-xl px-3 text-sm text-[var(--error)] hover:bg-[var(--error)]/10"
        >
          <LogOut size={16} strokeWidth={1.5} className="shrink-0" />
          {!collapsed && <span>Đăng xuất</span>}
        </button>

        {!collapsed && (
          <p className="truncate px-3 pt-1 font-mono text-xs text-[var(--text-muted)]">
            {adminEmail}
          </p>
        )}
      </div>
    </aside>
  );
}
