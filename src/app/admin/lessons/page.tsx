import { fetchAllTracks } from '@/content/db-loader';
import { createClient } from '@/lib/supabase/server';
import { LessonsListClient } from '@/sections/admin/lessons/LessonsListClient';

export const dynamic = 'force-dynamic';

export default async function AdminLessonsPage() {
  const [tracks, supabase] = await Promise.all([
    fetchAllTracks(),
    createClient(),
  ]);

  const { data: lessonsData } = await supabase
    .from('lessons')
    .select('id, order_label, title, estimated_minutes, sections, exercise, module_id')
    .order('order_label', { ascending: true });

  const { data: quizData } = await supabase
    .from('quiz_questions')
    .select('lesson_id');

  const quizCountMap: Record<string, number> = {};
  (quizData ?? []).forEach((q: { lesson_id: string }) => {
    quizCountMap[q.lesson_id] = (quizCountMap[q.lesson_id] ?? 0) + 1;
  });

  return (
    <LessonsListClient
      initialTracks={tracks}
      initialLessons={lessonsData ?? []}
      quizCountMap={quizCountMap}
    />
  );
}
