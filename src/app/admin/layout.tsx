import { redirect } from 'next/navigation';
import { isAdminUser } from '@/lib/auth/admin';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAdmin = await isAdminUser();
  if (!isAdmin) {
    redirect('/');
  }

  return <>{children}</>;
}
