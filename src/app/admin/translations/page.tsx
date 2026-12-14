'use client';

import { useEffect, useState } from 'react';
import { Globe, Save } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { LOCALES, UI_MESSAGES } from '@/lib/i18n/messages';

export default function AdminTranslationsPage() {
  const [selectedLocale, setSelectedLocale] = useState<'vi' | 'en' | 'ja'>('vi');
  const [values, setValues] = useState<Record<string, string>>(UI_MESSAGES.vi);

  useEffect(() => {
    const defaults = { ...UI_MESSAGES[selectedLocale] };
    const supabase = createClient();
    supabase
      .from('ui_translations')
      .select('key, value')
      .eq('locale', selectedLocale)
      .then(({ data }) => {
        if (data) {
          for (const row of data) {
            defaults[row.key] = row.value;
          }
        }
        setValues(defaults);
      });
  }, [selectedLocale]);

  const handleSave = async () => {
    const supabase = createClient();
    const rows = Object.entries(values).map(([key, value]) => ({
      locale: selectedLocale,
      key,
      value,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase
      .from('ui_translations')
      .upsert(rows, { onConflict: 'locale,key' });
    if (error) toast.error(error.message);
    else toast.success(`Đã lưu bản dịch (${selectedLocale}) vào Supabase`);
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold text-[var(--text)]">Quản lý Bản dịch (i18n)</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Chỉnh sửa và lưu bản dịch giao diện (vi / en / ja) trực tiếp vào Supabase.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {LOCALES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setSelectedLocale(l.code)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium ${
                selectedLocale === l.code
                  ? 'cta-gradient text-white'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
              }`}
            >
              <Globe size={13} /> {l.native}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {Object.entries(values).map(([key, val]) => (
          <div key={key} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-xs text-[var(--text-muted)]">{key}</span>
            <input
              type="text"
              value={val}
              onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
              className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] sm:w-72"
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="cta-gradient inline-flex h-10 items-center gap-2 rounded-2xl px-5 text-sm font-medium text-white"
      >
        <Save size={15} />
        <span>Lưu bản dịch</span>
      </button>
    </div>
  );
}
