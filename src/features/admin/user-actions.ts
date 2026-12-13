'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth/admin';

export interface UserRoleRow {
  user_id: string;
  email: string;
  role: 'admin' | 'student';
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export async function listUsersAction(): Promise<UserRoleRow[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('user_roles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as UserRoleRow[];
}

export async function updateUserRoleAction(
  userId: string,
  updates: { status?: 'pending' | 'approved' | 'rejected'; role?: 'admin' | 'student' }
) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from('user_roles')
    .update(updates)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/users');
  revalidatePath('/admin');
}

export async function deleteUserRoleAction(userId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from('user_roles')
    .delete()
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/users');
  revalidatePath('/admin');
}
