'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BookOpen, Code2, FileText, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { AuthButton } from './AuthButton';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Topbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Tổng quan', icon: BookOpen, active: pathname === '/' },
    { href: '/courses', label: 'Khám phá', icon: Code2, active: pathname.startsWith('/courses') || pathname.startsWith('/tracks') },
    { href: '/progress', label: 'Tiến độ', icon: BarChart3, active: pathname === '/progress' },
    { href: '/progress#notes', label: 'Ghi chú', icon: FileText, active: false },
  ];

  return (
    <header className="floating-header sticky top-5 z-40 mx-auto mt-5 flex min-h-[72px] w-[calc(100%-24px)] max-w-[1600px] items-center justify-between rounded-full px-4 sm:w-[calc(100%-48px)] sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-2.5 font-mono text-base font-bold tracking-tight text-[var(--text)]"
      >
        <span className="cta-gradient flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm">
          &lt;/&gt;
        </span>
        <span>devstudy</span>
      </Link>

      <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                item.active
                  ? 'bg-[var(--accent)]/14 text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
              }`}
            >
              <Icon size={16} strokeWidth={1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Chuyển giao diện sáng tối"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
        >
          {theme === 'dark' ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
        </button>
        <AuthButton />
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Mở menu"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] md:hidden"
        >
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="absolute top-[80px] right-0 left-0 z-50 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xl md:hidden">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium ${
                    item.active
                      ? 'bg-[var(--accent)]/14 text-[var(--accent)]'
                      : 'text-[var(--text-body)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <Icon size={16} strokeWidth={1.75} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
