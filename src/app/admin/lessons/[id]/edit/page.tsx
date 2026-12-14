import { notFound } from 'next/navigation';
import { fetchAllTracks, fetchLesson } from '@/content/db-loader';
import { LessonFormClient } from '@/sections/admin/lessons/LessonFormClient';

export const dynamic = 'force-dynamic';

export default async function EditLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ track?: string }>;
}) {
  const [{ id }, { track }] = await Promise.all([params, searchParams]);
  const tracks = await fetchAllTracks();
  const trackSlug = track ?? tracks[0]?.slug ?? 'typescript-30';
  const foundLesson = await fetchLesson(trackSlug, id);

  if (!foundLesson) notFound();

  return (
    <LessonFormClient
      mode="edit"
      tracks={tracks}
      initialTrackSlug={trackSlug}
      initialLesson={foundLesson}
    />
  );
}
