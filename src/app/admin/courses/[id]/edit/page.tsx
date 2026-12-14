import { notFound } from 'next/navigation';
import { fetchAllTracks } from '@/content/db-loader';
import { createClient } from '@/lib/supabase/server';
import { CourseFormClient } from '@/sections/admin/courses/CourseFormClient';

export const dynamic = 'force-dynamic';

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [tracks, supabase] = await Promise.all([
    fetchAllTracks(),
    createClient(),
  ]);

  const track = tracks.find((t) => t.slug === id);
  if (!track) notFound();

  const [{ data: categories }, { data: trackRow }] = await Promise.all([
    supabase
      .from('categories')
      .select('slug, name')
      .order('sort_order', { ascending: true }),
    supabase
      .from('tracks')
      .select('category_slug, difficulty, duration_label, is_published')
      .eq('slug', id)
      .maybeSingle(),
  ]);

  return (
    <CourseFormClient
      mode="edit"
      initialTrack={track}
      initialExtra={trackRow ?? undefined}
      categories={categories ?? []}
    />
  );
}
