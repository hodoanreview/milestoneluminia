'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileJson,
  LayoutDashboard,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';

interface AdminSidebarProps {
  adminEmail: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
}

const MENU_ITEMS = [
  { href: '/admin', label: 'Tổng quan', icon: LayoutDashboard, exact: true },
  { href: '/admin/tracks', label: 'Lộ trình & Bài học', icon: BookOpen, exact: false },
  { href: '/admin/import', label: 'Nhập / Xuất JSON', icon: FileJson, exact: false },
  { href: '/admin/users', label: 'Học viên', icon: Users, exact: false },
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
      className={`flex h-full flex-col border-r border-[var(--border)] bg-[#131926] text-[var(--text)] transition-[width] duration-200 ${
        collapsed ? 'w-[64px]' : 'w-[232px]'
      }`}
    >
      {/* Header */}
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-[var(--border)] px-3.5">
        {!collapsed && (
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex items-center gap-2 font-mono text-sm font-semibold text-[#E6ECF5]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#3B82F6] text-xs font-bold text-white">
              d
            </span>
            <span>devstudy. admin</span>
          </Link>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
          className="hidden h-7 w-7 items-center justify-center rounded-md text-[#8B9BB4] hover:bg-[#1E273B] hover:text-[#E6ECF5] lg:flex"
        >
          {collapsed ? <ChevronRight size={16} strokeWidth={1.5} /> : <ChevronLeft size={16} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1 p-2">
        {MENU_ITEMS.map((item) => {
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
              className={`relative flex h-10 items-center gap-3 rounded-md px-3 text-[15px] transition-colors ${
                active
                  ? 'bg-[rgba(59,130,246,0.14)] font-medium text-[#60A5FA]'
                  : 'text-[#8B9BB4] hover:bg-[#1E273B] hover:text-[#E6ECF5]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r bg-[#3B82F6]"
                />
              )}
              <Icon size={17} strokeWidth={1.5} className="shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Sticky */}
      <div className="space-y-1 border-t border-[var(--border)] p-2">
        <Link
          href="/"
          title={collapsed ? 'Về trang học' : undefined}
          className="flex h-9 items-center gap-3 rounded-md px-3 text-sm text-[#8B9BB4] hover:bg-[#1E273B] hover:text-[#E6ECF5]"
        >
          <ArrowLeft size={16} strokeWidth={1.5} className="shrink-0" />
          {!collapsed && <span>Về trang học</span>}
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          title={collapsed ? 'Đổi giao diện' : undefined}
          className="flex h-9 w-full items-center gap-3 rounded-md px-3 text-sm text-[#8B9BB4] hover:bg-[#1E273B] hover:text-[#E6ECF5]"
        >
          {theme === 'dark' ? (
            <Sun size={16} strokeWidth={1.5} className="shrink-0" />
          ) : (
            <Moon size={16} strokeWidth={1.5} className="shrink-0" />
          )}
          {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {!collapsed && (
          <p className="truncate px-3 pt-1 font-mono text-xs text-[#8B9BB4]">
            {adminEmail}
          </p>
        )}
      </div>
    </aside>
  );
}
