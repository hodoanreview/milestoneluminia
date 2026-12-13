'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth/admin';
import { lessonSchema, moduleSchema, quizQuestionSchema, trackSchema } from './schemas';

export async function upsertTrackAction(input: unknown) {
  await requireAdmin();
  const parsed = trackSchema.parse(input);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tracks')
    .upsert(parsed, { onConflict: 'slug' })
    .select()
    .single();
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath(`/tracks/${parsed.slug}`);
  revalidatePath('/admin');
  return data;
}

export async function deleteTrackAction(trackId: string, slug: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from('tracks').delete().eq('id', trackId);
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath(`/tracks/${slug}`);
  revalidatePath('/admin');
}

export async function upsertModuleAction(input: unknown, trackSlug: string) {
  await requireAdmin();
  const parsed = moduleSchema.parse(input);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('modules')
    .upsert(parsed)
    .select()
    .single();
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath(`/tracks/${trackSlug}`);
  revalidatePath('/admin');
  return data;
}

export async function upsertLessonAction(input: unknown, trackSlug: string) {
  await requireAdmin();
  const parsed = lessonSchema.parse(input);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('lessons')
    .upsert(parsed, { onConflict: 'track_id,slug' })
    .select()
    .single();
  if (error) throw new Error(error.message);
  revalidatePath('/');
  revalidatePath(`/tracks/${trackSlug}`);
  revalidatePath(`/tracks/${trackSlug}/${parsed.slug}`);
  revalidatePath('/admin');
  return data;
}

export async function upsertQuizQuestionsAction(
  lessonId: string,
  questions: unknown[],
  trackSlug: string,
  lessonSlug: string
) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from('quiz_questions').delete().eq('lesson_id', lessonId);
  if (questions.length > 0) {
    const parsed = questions.map((q, idx) =>
      quizQuestionSchema.parse({ ...(q as object), lesson_id: lessonId, sort_order: idx })
    );
    const { error } = await supabase.from('quiz_questions').insert(parsed);
    if (error) throw new Error(error.message);
  }
  revalidatePath(`/tracks/${trackSlug}/${lessonSlug}`);
  revalidatePath('/admin');
}
