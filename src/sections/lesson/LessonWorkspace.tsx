'use client';

import { useEffect, useRef, useState } from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { Lesson, PracticeMode, TrackMeta } from '@/content/types';
import {
  addQuizAttempt,
  getLessonNote,
  getLessonProgress,
  getSavedCode,
  LessonProgress,
  markLessonQuickComplete,
  saveCodeDraft,
  saveLessonNote,
  saveLessonProgress,
  toggleNeedsReview,
} from '@/features/storage';
import {
  syncCodeToDb,
  syncNoteToDb,
  syncProgressToDb,
  syncQuizAttemptToDb,
} from '@/features/storage/supabase-sync';
import { PracticePanel } from '@/features/code-runner/PracticePanel';
import { QuizPanel } from '@/features/quiz/QuizPanel';
import { LessonHeader } from './LessonHeader';
import { LessonDrawer } from './LessonDrawer';
import { TheoryPanel } from './TheoryPanel';
import { NotesPanel } from './NotesPanel';

interface LessonWorkspaceProps {
  track: TrackMeta;
  lesson: Lesson;
  practiceMode: PracticeMode;
  highlightedSnippets: Record<string, string>;
  prevLessonId: string | null;
  nextLessonId: string | null;
  totalLessons: number;
}

export function LessonWorkspace({
  track,
  lesson,
  practiceMode,
  highlightedSnippets,
  prevLessonId,
  nextLessonId,
  totalLessons,
}: LessonWorkspaceProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [leftTab, setLeftTab] = useState<'lesson' | 'notes'>('lesson');
  const [rightTab, setRightTab] = useState<'code' | 'quiz'>('code');
  const [mobileTab, setMobileTab] = useState<'lesson' | 'code' | 'quiz'>('lesson');
  const [readingTab, setReadingTab] = useState<'lesson' | 'notes' | 'quiz'>('lesson');
  const [note, setNote] = useState('');
  const [noteSavedAt, setNoteSavedAt] = useState<string | null>(null);
  const noteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [code, setCode] = useState(lesson.exercise?.starterCode ?? '');

  useEffect(() => {
    setProgress(getLessonProgress(track.slug, lesson.id));
    setNote(getLessonNote(track.slug, lesson.id));
    const saved = getSavedCode(track.slug, lesson.id);
    setCode(saved?.code || lesson.exercise?.starterCode || '');
  }, [track.slug, lesson.id, lesson.exercise?.starterCode]);

  const handleNoteChange = (val: string) => {
    setNote(val);
    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    noteTimerRef.current = setTimeout(() => {
      const savedNote = saveLessonNote(track.slug, lesson.id, val);
      syncNoteToDb(savedNote);
      setNoteSavedAt(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    }, 800);
  };

  const handleCodeChange = (val: string) => {
    setCode(val);
    const saved = saveCodeDraft(track.slug, lesson.id, val, false);
    syncCodeToDb(saved);
  };

  const handleTryInEditor = (snippet: string) => {
    handleCodeChange(snippet);
    setRightTab('code');
    setMobileTab('code');
  };

  const handlePracticePassed = () => {
    if (!progress || progress.exercise_passed) return;
    const theoryOk = progress.theory_completed;
    const quizOk = progress.best_quiz_score !== null && progress.best_quiz_score >= 80;
    const nextStatus =
      progress.status === 'completed' || (theoryOk && quizOk)
        ? 'completed'
        : 'in_progress';
    const updated = saveLessonProgress({
      ...progress,
      exercise_passed: true,
      status: nextStatus,
    });
    setProgress(updated);
    syncProgressToDb(updated);
  };

  const handleMarkTheoryRead = () => {
    if (!progress) return;
    const exerciseOk = !lesson.exercise || progress.exercise_passed;
    const quizOk = progress.best_quiz_score !== null && progress.best_quiz_score >= 80;
    const nextStatus =
      progress.status === 'completed' || (exerciseOk && quizOk)
        ? 'completed'
        : progress.status === 'not_started'
          ? 'in_progress'
          : progress.status;
    const updated = saveLessonProgress({ ...progress, theory_completed: true, status: nextStatus });
    setProgress(updated);
    syncProgressToDb(updated);
  };

  const theoryElement = (
    <TheoryPanel
      trackSlug={track.slug}
      lesson={lesson}
      practiceMode={practiceMode}
      highlightedSnippets={highlightedSnippets}
      progress={progress}
      prevLessonId={prevLessonId}
      nextLessonId={nextLessonId}
      onTryInEditor={handleTryInEditor}
      onMarkTheoryRead={handleMarkTheoryRead}
      onQuickMark={() => {
        const updated = markLessonQuickComplete(track.slug, lesson.id);
        setProgress(updated);
        syncProgressToDb(updated);
      }}
    />
  );

  const quizElement = (
    <QuizPanel
      lessonId={lesson.id}
      questions={lesson.quiz}
      onSubmitScore={(score, answers) => {
        const res = addQuizAttempt(track.slug, lesson.id, score, answers, Boolean(lesson.exercise));
        setProgress(res.progress);
        syncProgressToDb(res.progress);
        syncQuizAttemptToDb(res.attempt);
      }}
    />
  );

  return (
    <div className="flex h-screen flex-col bg-[var(--bg)]">
      <LessonHeader
        lesson={lesson}
        totalLessons={totalLessons}
        progress={progress}
        onOpenDrawer={() => setDrawerOpen(true)}
        onToggleReview={() => {
          const updated = toggleNeedsReview(track.slug, lesson.id);
          setProgress(updated);
          syncProgressToDb(updated);
        }}
      />
      <LessonDrawer
        open={drawerOpen}
        track={track}
        currentLessonId={lesson.id}
        currentProgress={progress}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="hidden flex-1 overflow-hidden lg:block">
        {practiceMode === 'ts-sandbox' ? (
          <Group orientation="horizontal" className="h-full">
            <Panel defaultSize={45} minSize={30} className="flex flex-col border-r border-[var(--border)]">
              <div className="flex h-10 shrink-0 items-center gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-4 text-xs">
                {(['lesson', 'notes'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setLeftTab(t)}
                    className={`border-b-2 py-2.5 ${
                      leftTab === t ? 'border-[var(--accent)] font-medium text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'
                    }`}
                  >
                    {t === 'lesson' ? 'Bài học' : 'Ghi chú của tôi'}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                {leftTab === 'lesson' ? theoryElement : <NotesPanel note={note} noteSavedAt={noteSavedAt} onChange={handleNoteChange} />}
              </div>
            </Panel>
            <Separator className="w-1.5 cursor-col-resize bg-[var(--border)] transition-colors hover:bg-[var(--accent)]" />
            <Panel defaultSize={55} minSize={35} className="flex flex-col">
              <div className="flex h-10 shrink-0 items-center gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-4 text-xs">
                <button
                  type="button"
                  onClick={() => setRightTab('code')}
                  className={`border-b-2 py-2.5 ${rightTab === 'code' ? 'border-[var(--accent)] font-medium text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
                >
                  Thực hành (Code)
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('quiz')}
                  className={`border-b-2 py-2.5 ${rightTab === 'quiz' ? 'border-[var(--accent)] font-medium text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
                >
                  Quiz ({lesson.quiz.length})
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {rightTab === 'code' ? (
                  <PracticePanel
                    code={code}
                    starterCode={lesson.exercise?.starterCode ?? ''}
                    testCases={lesson.exercise?.testCases ?? []}
                    hints={lesson.exercise?.hints}
                    solutionCode={lesson.exercise?.solutionCode}
                    onCodeChange={handleCodeChange}
                    onAllTestsPassed={handlePracticePassed}
                  />
                ) : (
                  <div className="p-6">{quizElement}</div>
                )}
              </div>
            </Panel>
          </Group>
        ) : (
          <div className="h-full overflow-y-auto">
            <div className="mx-auto max-w-3xl px-6 py-6">
              <div className="mb-6 flex items-center gap-6 border-b border-[var(--border)] text-sm">
                {(['lesson', 'notes', 'quiz'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setReadingTab(t)}
                    className={`border-b-2 pb-2.5 ${readingTab === t ? 'border-[var(--accent)] font-medium text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
                  >
                    {t === 'lesson' ? 'Bài học' : t === 'notes' ? 'Ghi chú' : 'Quiz'}
                  </button>
                ))}
              </div>
              {readingTab === 'lesson' && theoryElement}
              {readingTab === 'notes' && <NotesPanel note={note} noteSavedAt={noteSavedAt} onChange={handleNoteChange} />}
              {readingTab === 'quiz' && quizElement}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col overflow-hidden lg:hidden">
        <div className="flex border-b border-[var(--border)] bg-[var(--surface)] px-3 text-xs">
          {(['lesson', ...(practiceMode === 'ts-sandbox' ? (['code'] as const) : []), 'quiz'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setMobileTab(t)}
              className={`flex-1 border-b-2 py-2.5 text-center ${mobileTab === t ? 'border-[var(--accent)] font-medium text-[var(--accent)]' : 'border-transparent text-[var(--text-muted)]'}`}
            >
              {t === 'lesson' ? 'Bài học' : t === 'code' ? 'Code' : 'Quiz'}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {mobileTab === 'lesson' && theoryElement}
          {mobileTab === 'code' && (
            <PracticePanel
              code={code}
              starterCode={lesson.exercise?.starterCode ?? ''}
              testCases={lesson.exercise?.testCases ?? []}
              onCodeChange={handleCodeChange}
            />
          )}
          {mobileTab === 'quiz' && quizElement}
        </div>
      </div>
    </div>
  );
}
