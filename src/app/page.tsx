import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';
import { HomeDashboard } from '@/sections/home/HomeDashboard';
import { fetchAllTracks, fetchTrackBySlug } from '@/content/db-loader';
import { Lesson } from '@/content/types';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const DEFAULT_ENABLED_BLOCKS = [
  'hero',
  'continue_learning',
  'featured_courses',
  'statistics',
  'achievements',
];

export default async function HomePage() {
  const tracks = await fetchAllTracks();
  const lessonsByTrack: Record<string, Record<string, Lesson>> = {};
  for (const t of tracks) {
    const bundle = await fetchTrackBySlug(t.slug);
    if (bundle) {
      lessonsByTrack[t.slug] = bundle.lessons;
    }
  }

  let enabledBlocks = DEFAULT_ENABLED_BLOCKS;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('page_blocks')
      .select('id, enabled')
      .eq('page_slug', 'home')
      .order('sort_order');

    if (data && data.length > 0) {
      enabledBlocks = data.filter((b) => b.enabled).map((b) => String(b.id));
    }
  } catch {
    enabledBlocks = DEFAULT_ENABLED_BLOCKS;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <HomeDashboard
        tracks={tracks}
        lessonsByTrack={lessonsByTrack}
        enabledBlocks={enabledBlocks}
      />
      <Footer />
    </div>
  );
}
