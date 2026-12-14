'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { TrackMeta } from '@/content/types';
import { TrackPanel } from './TrackPanel';
import { LessonEditor } from './LessonEditor';
import { LessonListPanel } from './LessonListPanel';
import { ExcelImportPanel } from './ExcelImportPanel';
import { JsonImportPanel } from './JsonImportPanel';

interface AdminDashboardProps {
  initialTracks: TrackMeta[];
}

export function AdminDashboard({ initialTracks }: AdminDashboardProps) {
  const [tracks, setTracks] = useState<TrackMeta[]>(initialTracks);
  const [selectedSlug, setSelectedSlug] = useState<string>(initialTracks[0]?.slug ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setIsLoggedIn(Boolean(data.user)));
  }, []);

  const selectedTrack = tracks.find((t) => t.slug === selectedSlug);

  const handleTrackUpdated = (updated: TrackMeta) => {
    setTracks((prev) => prev.map((t) => (t.slug === updated.slug ? updated : t)));
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-[28px] font-semibold text-[var(--text)]">Quản trị Nội dung (BE)</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Thêm và chỉnh sửa khóa học, bài học, test cases và quiz trực tiếp trên Supabase DB.
        </p>
      </div>

      {!isLoggedIn && (
        <div className="rounded-lg border border-[var(--warning)] bg-[var(--warning)]/10 p-4 text-sm text-[var(--warning)]">
          Bạn cần bấm <strong>Đăng nhập</strong> ở góc trên bên phải để có quyền ghi vào Supabase.
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-3 text-sm text-[var(--text)]">
          {message}
        </div>
      )}

      <JsonImportPanel onMessage={setMessage} />
      <ExcelImportPanel onMessage={setMessage} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <TrackPanel
          tracks={tracks}
          selectedSlug={selectedSlug}
          onSelectTrack={setSelectedSlug}
          onTracksChange={setTracks}
          onMessage={setMessage}
        />
        <LessonEditor
          selectedTrack={selectedTrack}
          onTrackUpdated={handleTrackUpdated}
          onMessage={setMessage}
        />
      </div>

      <LessonListPanel
        track={selectedTrack}
        onEditLesson={() => {
          document.getElementById('lesson-editor')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onNewLesson={() => {
          document.getElementById('lesson-editor')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </main>
  );
}
