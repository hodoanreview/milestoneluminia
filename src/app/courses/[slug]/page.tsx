import { notFound } from 'next/navigation';
import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';
import { TrackDetailView } from '@/sections/track/TrackDetailView';
import { fetchTrackBySlug } from '@/content/db-loader';

export const dynamic = 'force-dynamic';

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await fetchTrackBySlug(slug);
  if (!bundle) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <TrackDetailView track={bundle.meta} lessons={bundle.lessons} />
      <Footer />
    </div>
  );
}
