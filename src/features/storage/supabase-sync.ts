import { createClient } from '@/lib/supabase/client';
import {
  emptyStoreData,
  LearningStoreData,
  LessonNote,
  LessonProgress,
  makeKey,
  mergeLearningStores,
  QuizAttempt,
  readLocalStore,
  SavedCode,
  writeLocalStore,
} from '@/lib/storage/learning-repository';

async function getCurrentUserId(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function fetchAndMergeSupabaseStore(): Promise<LearningStoreData> {
  const local = readLocalStore();
  const userId = await getCurrentUserId();
  if (!userId) return local;

  const supabase = createClient();
  const [progRes, codeRes, noteRes, quizRes] = await Promise.all([
    supabase.from('lesson_progress').select('*').eq('user_id', userId),
    supabase.from('saved_code').select('*').eq('user_id', userId),
    supabase.from('lesson_notes').select('*').eq('user_id', userId),
    supabase.from('quiz_attempts').select('*').eq('user_id', userId),
  ]);

  const remote = emptyStoreData();
  for (const row of progRes.data ?? []) {
    remote.progress[makeKey(row.track_slug, row.lesson_id)] = row as LessonProgress;
  }
  for (const row of codeRes.data ?? []) {
    remote.savedCode[makeKey(row.track_slug, row.lesson_id)] = row as SavedCode;
  }
  for (const row of noteRes.data ?? []) {
    remote.notes[makeKey(row.track_slug, row.lesson_id)] = row as LessonNote;
  }
  remote.quizAttempts = (quizRes.data ?? []) as QuizAttempt[];

  const merged = mergeLearningStores(local, remote);
  writeLocalStore(merged);

  // Push merged data back to Supabase
  const progressRows = Object.values(merged.progress).map((p) => ({ ...p, user_id: userId }));
  const codeRows = Object.values(merged.savedCode).map((c) => ({ ...c, user_id: userId }));
  const noteRows = Object.values(merged.notes).map((n) => ({ ...n, user_id: userId }));

  await Promise.all([
    progressRows.length > 0
      ? supabase.from('lesson_progress').upsert(progressRows, { onConflict: 'user_id,track_slug,lesson_id' })
      : Promise.resolve(),
    codeRows.length > 0
      ? supabase.from('saved_code').upsert(codeRows, { onConflict: 'user_id,track_slug,lesson_id' })
      : Promise.resolve(),
    noteRows.length > 0
      ? supabase.from('lesson_notes').upsert(noteRows, { onConflict: 'user_id,track_slug,lesson_id' })
      : Promise.resolve(),
  ]);

  return merged;
}

export async function syncProgressToDb(progress: LessonProgress): Promise<void> {
  const userId = await getCurrentUserId();
  if (!userId) return;
  const supabase = createClient();
  await supabase
    .from('lesson_progress')
    .upsert({ ...progress, user_id: userId }, { onConflict: 'user_id,track_slug,lesson_id' });
}

export async function syncCodeToDb(saved: SavedCode): Promise<void> {
  const userId = await getCurrentUserId();
  if (!userId) return;
  const supabase = createClient();
  await supabase
    .from('saved_code')
    .upsert({ ...saved, user_id: userId }, { onConflict: 'user_id,track_slug,lesson_id' });
}

export async function syncNoteToDb(note: LessonNote): Promise<void> {
  const userId = await getCurrentUserId();
  if (!userId) return;
  const supabase = createClient();
  await supabase
    .from('lesson_notes')
    .upsert({ ...note, user_id: userId }, { onConflict: 'user_id,track_slug,lesson_id' });
}

export async function syncQuizAttemptToDb(attempt: QuizAttempt): Promise<void> {
  const userId = await getCurrentUserId();
  if (!userId) return;
  const supabase = createClient();
  await supabase.from('quiz_attempts').upsert({ ...attempt, user_id: userId }, { onConflict: 'id' });
}
