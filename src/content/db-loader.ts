import { createClient } from '@/lib/supabase/server';
import {
  getAllTracks as getStaticTracks,
  getLesson as getStaticLesson,
  getOrderedLessonIds as getStaticOrderedIds,
  getTrackBySlug as getStaticTrackBySlug,
  TrackBundle,
} from '@/content/tracks';
import { Lesson, PracticeMode, QuizQuestion, TrackMeta, TrackModule } from '@/content/types';

function mapQuizRows(rows: Record<string, unknown>[]): QuizQuestion[] {
  return rows.map((q) => {
    const rawOpts = (q.options as { id: string; text: string }[] | string[]) ?? [];
    const options = rawOpts.map((o) => (typeof o === 'string' ? o : o.text));
    const correctId = String(q.correct_option_id ?? '');
    const correctIndex = Math.max(
      0,
      rawOpts.findIndex((o, idx) => (typeof o === 'string' ? String(idx) === correctId : o.id === correctId))
    );
    return {
      id: String(q.id),
      question: String(q.question),
      options,
      correctIndex,
      explanation: String(q.explanation ?? ''),
    };
  });
}

function mapLessonRow(row: Record<string, unknown>, quizRows: Record<string, unknown>[] = []): Lesson {
  return {
    id: String(row.slug ?? row.id),
    orderLabel: String(row.order_label ?? '01'),
    title: String(row.title),
    estimatedMinutes: Number(row.estimated_minutes ?? 20),
    practiceMode: (row.practice_mode as PracticeMode | null) ?? undefined,
    allowQuickMark: false,
    objectives: (row.objectives as string[]) ?? [],
    sections: (row.sections as Lesson['sections']) ?? [],
    exercise: (row.exercise as Lesson['exercise']) ?? undefined,
    quiz: mapQuizRows(quizRows),
    summary: (row.summary as string[]) ?? [],
  };
}

export async function fetchAllTracks(): Promise<TrackMeta[]> {
  try {
    const supabase = await createClient();
    const { data: trackRows, error } = await supabase
      .from('tracks')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error || !trackRows || trackRows.length === 0) return getStaticTracks();

    const [{ data: modRows }, { data: lessonRows }] = await Promise.all([
      supabase.from('modules').select('*').order('sort_order', { ascending: true }),
      supabase.from('lessons').select('id, track_id, module_id, slug, sort_order').order('sort_order', { ascending: true }),
    ]);

    return trackRows.map((t) => {
      const tMods = (modRows ?? []).filter((m) => m.track_id === t.id);
      const modules: TrackModule[] = tMods.map((m) => ({
        id: String(m.id),
        title: String(m.title),
        lessonIds: (lessonRows ?? [])
          .filter((l) => l.module_id === m.id)
          .map((l) => String(l.slug)),
      }));
      return {
        slug: String(t.slug),
        title: String(t.title),
        shortDescription: String(t.description ?? ''),
        defaultPracticeMode: (t.default_practice_mode as PracticeMode) ?? 'ts-sandbox',
        modules,
      };
    });
  } catch {
    return getStaticTracks();
  }
}

export async function fetchTrackBySlug(slug: string): Promise<TrackBundle | undefined> {
  try {
    const supabase = await createClient();
    const { data: trackRow, error: tErr } = await supabase
      .from('tracks')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (tErr || !trackRow) return getStaticTrackBySlug(slug);

    const [{ data: modRows }, { data: lessonRows }] = await Promise.all([
      supabase.from('modules').select('*').eq('track_id', trackRow.id).order('sort_order', { ascending: true }),
      supabase.from('lessons').select('*').eq('track_id', trackRow.id).order('sort_order', { ascending: true }),
    ]);

    const modules: TrackModule[] = (modRows ?? []).map((m) => ({
      id: String(m.id),
      title: String(m.title),
      lessonIds: (lessonRows ?? [])
        .filter((l) => l.module_id === m.id)
        .map((l) => String(l.slug)),
    }));

    const lessons: Record<string, Lesson> = {};
    for (const row of lessonRows ?? []) {
      const mapped = mapLessonRow(row);
      lessons[mapped.id] = mapped;
    }

    return {
      meta: {
        slug: String(trackRow.slug),
        title: String(trackRow.title),
        shortDescription: String(trackRow.description ?? ''),
        defaultPracticeMode: (trackRow.default_practice_mode as PracticeMode) ?? 'ts-sandbox',
        modules,
      },
      lessons,
    };
  } catch {
    return getStaticTrackBySlug(slug);
  }
}

export async function fetchLesson(
  trackSlug: string,
  lessonSlug: string
): Promise<Lesson | undefined> {
  try {
    const supabase = await createClient();
    const { data: trackRow } = await supabase
      .from('tracks')
      .select('id')
      .eq('slug', trackSlug)
      .maybeSingle();

    if (!trackRow) return getStaticLesson(trackSlug, lessonSlug);

    const { data: lessonRow, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('track_id', trackRow.id)
      .eq('slug', lessonSlug)
      .maybeSingle();

    if (error || !lessonRow) return getStaticLesson(trackSlug, lessonSlug);

    const { data: quizRows } = await supabase
      .from('quiz_questions')
      .select('*')
      .eq('lesson_id', lessonRow.id)
      .order('sort_order', { ascending: true });

    return mapLessonRow(lessonRow, quizRows ?? []);
  } catch {
    return getStaticLesson(trackSlug, lessonSlug);
  }
}

export async function fetchOrderedLessonIds(trackSlug: string): Promise<string[]> {
  const bundle = await fetchTrackBySlug(trackSlug);
  if (!bundle) return getStaticOrderedIds(trackSlug);
  return bundle.meta.modules.flatMap((m) => m.lessonIds);
}
