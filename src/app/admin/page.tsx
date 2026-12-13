import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';
import { AdminDashboard } from '@/sections/admin/AdminDashboard';
import { fetchAllTracks } from '@/content/db-loader';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const tracks = await fetchAllTracks();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <Topbar />
      <AdminDashboard initialTracks={tracks} />
      <Footer />
    </div>
  );
}
