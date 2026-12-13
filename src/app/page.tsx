import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';
import { HomeDashboard } from '@/sections/home/HomeDashboard';
import { fetchAllTracks, fetchTrackBySlug } from '@/content/db-loader';
import { Lesson } from '@/content/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const tracks = await fetchAllTracks();
  const lessonsByTrack: Record<string, Record<string, Lesson>> = {};
  for (const t of tracks) {
    const bundle = await fetchTrackBySlug(t.slug);
    if (bundle) {
      lessonsByTrack[t.slug] = bundle.lessons;
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <Topbar />
      <HomeDashboard tracks={tracks} lessonsByTrack={lessonsByTrack} />
      <Footer />
    </div>
  );
}
