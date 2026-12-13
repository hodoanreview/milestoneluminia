import { createClient } from '@/lib/supabase/server';
import {
  getAllTracks as getStaticTracks,
  getLesson as getStaticLesson,
  getOrderedLessonIds as getStaticOrderedIds,
  getTrackBySlug as getStaticTrackBySlug,
  TrackBundle,
} from '@/content/tracks';
import { Lesson, PracticeMode, TrackMeta, TrackModule } from '@/content/types';

function mapTrackRow(row: Record<string, unknown>): TrackMeta {
  return {
    slug: String(row.slug),
    title: String(row.title),
    shortDescription: String(row.short_description ?? ''),
    defaultPracticeMode: (row.default_practice_mode as PracticeMode) ?? 'ts-sandbox',
    modules: (row.modules as TrackModule[]) ?? [],
  };
}

function mapLessonRow(row: Record<string, unknown>): Lesson {
  return {
    id: String(row.id),
    orderLabel: String(row.order_label),
    title: String(row.title),
    estimatedMinutes: Number(row.estimated_minutes ?? 20),
    practiceMode: (row.practice_mode as PracticeMode | null) ?? undefined,
    allowQuickMark: Boolean(row.allow_quick_mark),
    objectives: (row.objectives as string[]) ?? [],
    sections: (row.sections as Lesson['sections']) ?? [],
    exercise: (row.exercise as Lesson['exercise']) ?? undefined,
    quiz: (row.quiz as Lesson['quiz']) ?? [],
    summary: (row.summary as string[]) ?? [],
  };
}

export async function fetchAllTracks(): Promise<TrackMeta[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('tracks')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error || !data || data.length === 0) return getStaticTracks();
    return data.map(mapTrackRow);
  } catch {
    return getStaticTracks();
  }
}

export async function fetchTrackBySlug(slug: string): Promise<TrackBundle | undefined> {
  try {
    const supabase = await createClient();
    const [{ data: trackRow, error: tErr }, { data: lessonRows, error: lErr }] =
      await Promise.all([
        supabase.from('tracks').select('*').eq('slug', slug).maybeSingle(),
        supabase.from('lessons').select('*').eq('track_slug', slug),
      ]);

    if (tErr || lErr || !trackRow) return getStaticTrackBySlug(slug);

    const lessons: Record<string, Lesson> = {};
    for (const row of lessonRows ?? []) {
      const mapped = mapLessonRow(row);
      lessons[mapped.id] = mapped;
    }

    return {
      meta: mapTrackRow(trackRow),
      lessons,
    };
  } catch {
    return getStaticTrackBySlug(slug);
  }
}

export async function fetchLesson(
  trackSlug: string,
  lessonId: string
): Promise<Lesson | undefined> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('track_slug', trackSlug)
      .eq('id', lessonId)
      .maybeSingle();

    if (error || !data) return getStaticLesson(trackSlug, lessonId);
    return mapLessonRow(data);
  } catch {
    return getStaticLesson(trackSlug, lessonId);
  }
}

export async function fetchOrderedLessonIds(trackSlug: string): Promise<string[]> {
  const bundle = await fetchTrackBySlug(trackSlug);
  if (!bundle) return getStaticOrderedIds(trackSlug);
  return bundle.meta.modules.flatMap((m) => m.lessonIds);
}
