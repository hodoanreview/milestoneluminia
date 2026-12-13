import { AdminDashboard } from '@/sections/admin/AdminDashboard';
import { fetchAllTracks } from '@/content/db-loader';

export const dynamic = 'force-dynamic';

export default async function AdminTracksPage() {
  const tracks = await fetchAllTracks();
  return <AdminDashboard initialTracks={tracks} />;
}
