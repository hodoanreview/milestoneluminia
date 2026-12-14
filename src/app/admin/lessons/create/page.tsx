import { fetchAllTracks } from '@/content/db-loader';
import { LessonFormClient } from '@/sections/admin/lessons/LessonFormClient';

export const dynamic = 'force-dynamic';

export default async function CreateLessonPage() {
  const tracks = await fetchAllTracks();
  return <LessonFormClient mode="create" tracks={tracks} />;
}
