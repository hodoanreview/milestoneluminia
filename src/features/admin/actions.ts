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

export async function importJsonTrackAction(payload: {
  track: {
    slug: string;
    title: string;
    description?: string;
    default_practice_mode?: 'ts-sandbox' | 'reading-quiz';
    category_slug?: string | null;
    difficulty?: string;
    duration_label?: string;
    is_published?: boolean;
  };
  modules: {
    title: string;
    goal?: string;
    lessons: {
      slug: string;
      order_label?: string;
      title: string;
      estimated_minutes?: number;
      objectives?: string[];
      sections?: unknown[];
      exercise?: unknown;
      quiz?: unknown[];
    }[];
  }[];
}) {
  await requireAdmin();
  const supabase = await createClient();

  const parsedTrack = trackSchema.parse({ ...payload.track, sort_order: 0 });
  const { data: track, error: tErr } = await supabase
    .from('tracks')
    .upsert(parsedTrack, { onConflict: 'slug' })
    .select()
    .single();
  if (tErr) throw new Error(tErr.message);

  let count = 0;
  for (let mIdx = 0; mIdx < payload.modules.length; mIdx++) {
    const m = payload.modules[mIdx];
    const parsedMod = moduleSchema.parse({
      track_id: track.id,
      title: m.title,
      goal: m.goal ?? '',
      sort_order: mIdx,
    });
    const { data: mod, error: mErr } = await supabase
      .from('modules')
      .upsert(parsedMod)
      .select()
      .single();
    if (mErr) throw new Error(mErr.message);

    for (let lIdx = 0; lIdx < m.lessons.length; lIdx++) {
      const l = m.lessons[lIdx];
      const parsedLesson = lessonSchema.parse({
        track_id: track.id,
        module_id: mod.id,
        slug: l.slug,
        order_label: l.order_label ?? l.slug,
        title: l.title,
        estimated_minutes: l.estimated_minutes ?? 20,
        objectives: l.objectives ?? [],
        sections: l.sections ?? [],
        exercise: l.exercise ?? null,
        summary: [],
        is_published: true,
        sort_order: lIdx,
      });
      const { data: savedLesson, error: lErr } = await supabase
        .from('lessons')
        .upsert(parsedLesson, { onConflict: 'track_id,slug' })
        .select()
        .single();
      if (lErr) throw new Error(lErr.message);

      if (l.quiz && l.quiz.length > 0) {
        await supabase.from('quiz_questions').delete().eq('lesson_id', savedLesson.id);
        const parsedQuiz = l.quiz.map((q, qIdx) =>
          quizQuestionSchema.parse({ ...(q as object), lesson_id: savedLesson.id, sort_order: qIdx })
        );
        const { error: qErr } = await supabase.from('quiz_questions').insert(parsedQuiz);
        if (qErr) throw new Error(qErr.message);
      }
      count++;
    }
  }

  revalidatePath('/');
  revalidatePath(`/tracks/${parsedTrack.slug}`);
  revalidatePath('/admin');
  revalidatePath('/admin/tracks');
  return count;
}
