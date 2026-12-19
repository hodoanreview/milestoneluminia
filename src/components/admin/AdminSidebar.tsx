'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileUp,
  FolderTree,
  Globe,
  GraduationCap,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Moon,
  PlusSquare,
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

const LEARNING_SUBMENU = [
  { href: '/admin/categories', label: 'Danh mục', icon: FolderTree, exact: false },
  { href: '/admin/courses', label: 'Danh sách khóa học', icon: BookOpen, exact: true },
  { href: '/admin/courses/create', label: 'Tạo khóa học', icon: PlusSquare, exact: true },
  { href: '/admin/lessons', label: 'Danh sách bài học', icon: ListChecks, exact: true },
  { href: '/admin/lessons/create', label: 'Tạo bài học', icon: FilePlus2, exact: true },
  { href: '/admin/lessons/import', label: 'Nhập bài học', icon: FileUp, exact: true },
];

const MENU_GROUPS = [
  {
    label: 'Quản trị nội dung',
    items: [
      { href: '/admin/pages', label: 'Trang & Bố cục', icon: Layers, exact: false },
      { href: '/admin/media', label: 'Thư viện Media', icon: ImageIcon, exact: false },
      { href: '/admin/translations', label: 'Bản dịch', icon: Globe, exact: false },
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

const ACCORDION_STORAGE_KEY = 'devstudy_admin_learning_open';

export function AdminSidebar({
  adminEmail,
  collapsed,
  onToggleCollapse,
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [learningOpen, setLearningOpen] = useState(true);
  const [pendingUsersCount, setPendingUsersCount] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('user_roles')
      .select('user_id', { count: 'exact', head: true })
      .eq('status', 'pending')
      .then(({ count }) => {
        if (typeof count === 'number') setPendingUsersCount(count);
      });
  }, [pathname]);

  const isLearningActive =
    pathname.startsWith('/admin/categories') ||
    pathname.startsWith('/admin/courses') ||
    pathname.startsWith('/admin/lessons') ||
    pathname.startsWith('/admin/tracks') ||
    pathname.startsWith('/admin/import');

  useEffect(() => {
    const saved = window.localStorage.getItem(ACCORDION_STORAGE_KEY);
    if (saved === 'false' && !isLearningActive) {
      setLearningOpen(false);
    } else if (isLearningActive) {
      setLearningOpen(true);
    }
  }, [isLearningActive]);

  const toggleLearning = () => {
    setLearningOpen((prev) => {
      const next = !prev;
      window.localStorage.setItem(ACCORDION_STORAGE_KEY, String(next));
      return next;
    });
  };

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
            className="flex items-center gap-2"
          >
            <img src="/images/logo/logo.webp" alt="Logo" className="h-10 w-10 rounded-xl object-cover" />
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
        {/* Tổng quan */}
        <Link
          href="/admin"
          onClick={onNavigate}
          title={collapsed ? 'Tổng quan' : undefined}
          className={`flex h-10 items-center gap-3 rounded-2xl px-3 text-sm transition-colors ${
            pathname === '/admin'
              ? 'cta-gradient font-medium text-white shadow-sm'
              : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
          }`}
        >
          <LayoutDashboard size={17} strokeWidth={1.75} className="shrink-0" />
          {!collapsed && <span className="truncate">Tổng quan</span>}
        </Link>

        {/* Quản lý học tập (Accordion) */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={toggleLearning}
            aria-expanded={learningOpen}
            title={collapsed ? 'Quản lý học tập' : undefined}
            className={`flex h-10 w-full items-center justify-between rounded-2xl px-3 text-sm transition-colors ${
              isLearningActive
                ? 'bg-[var(--accent)]/15 font-semibold text-[var(--accent)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
            }`}
          >
            <span className="flex items-center gap-3 truncate">
              <GraduationCap size={17} strokeWidth={1.75} className="shrink-0" />
              {!collapsed && <span className="truncate">Quản lý học tập</span>}
            </span>
            {!collapsed && (
              <ChevronDown
                size={15}
                className={`shrink-0 transition-transform duration-200 ${
                  learningOpen ? 'rotate-0' : '-rotate-90'
                }`}
              />
            )}
          </button>

          {(!collapsed ? learningOpen : isLearningActive) && (
            <div className={collapsed ? 'space-y-1' : 'space-y-1 pl-3'}>
              {LEARNING_SUBMENU.map((item) => {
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
                    className={`flex h-9 items-center gap-3 rounded-xl px-3 text-sm transition-colors ${
                      active
                        ? 'cta-gradient font-medium text-white shadow-sm'
                        : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.75} className="shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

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
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && item.href === '/admin/users' && pendingUsersCount > 0 && (
                    <span className="rounded-full bg-[var(--warning)] px-2 py-0.5 text-[10px] font-bold text-white">
                      {pendingUsersCount}
                    </span>
                  )}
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
      </div>
    </aside>
  );
}
