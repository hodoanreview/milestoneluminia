'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Code2, Moon, Sun, BarChart3 } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { AuthButton } from './AuthButton';

export function Topbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    {
      href: '/',
      label: 'Tổng quan',
      icon: BookOpen,
      active: pathname === '/',
    },
    {
      href: '/tracks/typescript-30',
      label: 'Lộ trình',
      icon: Code2,
      active: pathname.startsWith('/tracks'),
    },
    {
      href: '/progress',
      label: 'Tiến độ & Ghi chú',
      icon: BarChart3,
      active: pathname === '/progress',
    },
  ];

  return (
    <header className="sticky top-0 z-30 h-[56px] border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 font-mono text-base font-semibold tracking-tight text-[var(--text)]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent)] text-xs font-bold text-white">
              d
            </span>
            <span>devstudy.</span>
          </Link>

          <nav className="flex items-center gap-1 text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    item.active
                      ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.5} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Chuyển giao diện sáng tối"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
          >
            {theme === 'dark' ? (
              <Sun size={15} strokeWidth={1.5} />
            ) : (
              <Moon size={15} strokeWidth={1.5} />
            )}
          </button>
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
