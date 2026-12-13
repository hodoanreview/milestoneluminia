import { UsersManagement } from '@/sections/admin/UsersManagement';
import { listUsersAction } from '@/features/admin/user-actions';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const users = await listUsersAction().catch(() => []);
  return <UsersManagement initialUsers={users} />;
}
