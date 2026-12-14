import { fetchAllTracks } from '@/content/db-loader';
import { LessonsImportClient } from '@/sections/admin/lessons/LessonsImportClient';

export const dynamic = 'force-dynamic';

export default async function ImportLessonsPage() {
  const tracks = await fetchAllTracks();
  return <LessonsImportClient tracks={tracks} />;
}
