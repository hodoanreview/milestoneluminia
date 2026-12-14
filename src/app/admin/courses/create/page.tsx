import { createClient } from '@/lib/supabase/server';
import { CourseFormClient } from '@/sections/admin/courses/CourseFormClient';

export const dynamic = 'force-dynamic';

export default async function CreateCoursePage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from('categories')
    .select('slug, name')
    .order('sort_order', { ascending: true });

  return <CourseFormClient mode="create" categories={categories ?? []} />;
}
