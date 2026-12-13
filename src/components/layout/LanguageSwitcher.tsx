'use client';

import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { Locale, LOCALES } from '@/lib/i18n/messages';

export function LanguageSwitcher() {
  const [locale, setLocale] = useState<Locale>('vi');

  useEffect(() => {
    const saved = window.localStorage.getItem('devstudy_locale') as Locale | null;
    if (saved === 'vi' || saved === 'en' || saved === 'ja') {
      setLocale(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const handleChange = (next: Locale) => {
    setLocale(next);
    window.localStorage.setItem('devstudy_locale', next);
    document.cookie = `devstudy_locale=${next}; path=/; max-age=31536000`;
    document.documentElement.lang = next;
  };

  return (
    <div className="inline-flex h-10 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs">
      <Globe size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
      <select
        aria-label="Ngôn ngữ hiển thị"
        value={locale}
        onChange={(e) => handleChange(e.target.value as Locale)}
        className="bg-transparent font-mono text-xs font-medium text-[var(--text)] focus:outline-none"
      >
        {LOCALES.map((l) => (
          <option key={l.code} value={l.code} className="bg-[var(--surface)] text-[var(--text)]">
            {l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
