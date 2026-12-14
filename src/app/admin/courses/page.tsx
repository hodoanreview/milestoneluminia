import { fetchAllTracks } from '@/content/db-loader';
import { createClient } from '@/lib/supabase/server';
import { CoursesListClient } from '@/sections/admin/courses/CoursesListClient';

export const dynamic = 'force-dynamic';

export default async function AdminCoursesPage() {
  const [tracks, supabase] = await Promise.all([
    fetchAllTracks(),
    createClient(),
  ]);

  const [{ data: categories }, { data: trackRows }] = await Promise.all([
    supabase
      .from('categories')
      .select('slug, name')
      .order('sort_order', { ascending: true }),
    supabase
      .from('tracks')
      .select('slug, category_slug, difficulty, duration_label, is_published'),
  ]);

  return (
    <CoursesListClient
      initialTracks={tracks}
      trackExtras={trackRows ?? []}
      categories={categories ?? []}
    />
  );
}
