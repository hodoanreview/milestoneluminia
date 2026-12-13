import { AdminOverview } from '@/sections/admin/AdminOverview';
import { fetchAllTracks } from '@/content/db-loader';
import { listUsersAction } from '@/features/admin/user-actions';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const [tracks, users] = await Promise.all([
    fetchAllTracks(),
    listUsersAction().catch(() => []),
  ]);
  return <AdminOverview tracks={tracks} users={users} />;
}
