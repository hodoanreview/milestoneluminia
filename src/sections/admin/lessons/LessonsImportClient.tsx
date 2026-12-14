'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { TrackMeta } from '@/content/types';
import { JsonImportPanel } from '@/sections/admin/JsonImportPanel';
import { ExcelImportPanel } from '@/sections/admin/ExcelImportPanel';

export function LessonsImportClient({ tracks }: { tracks: TrackMeta[] }) {
  const [selectedTrackSlug, setSelectedTrackSlug] = useState(
    tracks[0]?.slug ?? '',
  );
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/lessons"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text)]">Nhập bài học</h1>
      </div>

      {message && (
        <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-3 text-sm text-[var(--text)]">
          {message}
        </div>
      )}

      <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <label className="mb-2 block text-sm font-medium text-[var(--text)]">
          Khóa học đích
        </label>
        <select
          value={selectedTrackSlug}
          onChange={(e) => setSelectedTrackSlug(e.target.value)}
          className="h-11 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        >
          {tracks.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-6">
        <JsonImportPanel onMessage={setMessage} />
        <ExcelImportPanel onMessage={setMessage} />
      </div>
    </div>
  );
}
