import { notFound } from 'next/navigation';
import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';
import { TrackDetailView } from '@/sections/track/TrackDetailView';
import { fetchTrackBySlug } from '@/content/db-loader';

export const dynamic = 'force-dynamic';

export default async function TrackPage({
  params,
}: {
  params: Promise<{ trackSlug: string }>;
}) {
  const { trackSlug } = await params;
  const bundle = await fetchTrackBySlug(trackSlug);
  if (!bundle) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <Topbar />
      <TrackDetailView track={bundle.meta} lessons={bundle.lessons} />
      <Footer />
    </div>
  );
}
