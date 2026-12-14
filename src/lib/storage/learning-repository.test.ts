import { describe, expect, it } from 'vitest';
import {
  emptyStoreData,
  mergeLearningStores,
  type LearningStoreData,
  type LessonProgress,
} from './learning-repository';

function makeProgress(overrides: Partial<LessonProgress> = {}): LessonProgress {
  return {
    track_slug: 'ts',
    lesson_id: 'l1',
    status: 'not_started',
    theory_completed: false,
    exercise_passed: false,
    best_quiz_score: null,
    latest_quiz_score: null,
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('mergeLearningStores', () => {
  it('merges disjoint progress, savedCode, notes, and deduplicates quizAttempts', () => {
    const local: LearningStoreData = {
      progress: {
        'ts:l1': makeProgress({ status: 'in_progress' }),
      },
      savedCode: {
        'ts:l1': {
          track_slug: 'ts',
          lesson_id: 'l1',
          code: 'const a = 1;',
          passed: true,
          updated_at: '2026-01-02T00:00:00.000Z',
        },
      },
      notes: {},
      quizAttempts: [
        {
          id: 'a1',
          track_slug: 'ts',
          lesson_id: 'l1',
          score: 80,
          answers: { q1: 0 },
          completed_at: '2026-01-02T00:00:00.000Z',
        },
      ],
    };

    const remote: LearningStoreData = {
      progress: {
        'ts:l2': makeProgress({ lesson_id: 'l2', status: 'completed' }),
      },
      savedCode: {},
      notes: {
        'ts:l2': {
          track_slug: 'ts',
          lesson_id: 'l2',
          content: 'Remote note',
          updated_at: '2026-01-02T00:00:00.000Z',
        },
      },
      quizAttempts: [
        {
          id: 'a1',
          track_slug: 'ts',
          lesson_id: 'l1',
          score: 80,
          answers: { q1: 0 },
          completed_at: '2026-01-02T00:00:00.000Z',
        },
        {
          id: 'a2',
          track_slug: 'ts',
          lesson_id: 'l2',
          score: 100,
          answers: { q1: 1 },
          completed_at: '2026-01-03T00:00:00.000Z',
        },
      ],
    };

    const merged = mergeLearningStores(local, remote);
    expect(Object.keys(merged.progress).sort()).toEqual(['ts:l1', 'ts:l2']);
    expect(merged.savedCode['ts:l1']?.code).toBe('const a = 1;');
    expect(merged.notes['ts:l2']?.content).toBe('Remote note');
    expect(merged.quizAttempts.map((a) => a.id).sort()).toEqual(['a1', 'a2']);
  });

  it('keeps highest status rank, ORs completion flags, and takes max best_quiz_score', () => {
    const local = emptyStoreData();
    local.progress['ts:l1'] = makeProgress({
      status: 'completed',
      theory_completed: false,
      exercise_passed: true,
      best_quiz_score: 70,
      latest_quiz_score: 70,
      updated_at: '2026-01-01T00:00:00.000Z',
    });

    const remote = emptyStoreData();
    remote.progress['ts:l1'] = makeProgress({
      status: 'needs_review',
      theory_completed: true,
      exercise_passed: false,
      best_quiz_score: 90,
      latest_quiz_score: 60,
      updated_at: '2026-01-05T00:00:00.000Z',
    });

    const merged = mergeLearningStores(local, remote);
    const p = merged.progress['ts:l1'];
    expect(p.status).toBe('completed');
    expect(p.theory_completed).toBe(true);
    expect(p.exercise_passed).toBe(true);
    expect(p.best_quiz_score).toBe(90);
    expect(p.latest_quiz_score).toBe(60);
    expect(p.updated_at).toBe('2026-01-05T00:00:00.000Z');
  });

  it('prefers non-empty savedCode and notes over empty ones, otherwise newer timestamp', () => {
    const local = emptyStoreData();
    local.savedCode['ts:l1'] = {
      track_slug: 'ts',
      lesson_id: 'l1',
      code: '   ',
      passed: false,
      updated_at: '2026-01-10T00:00:00.000Z',
    };
    local.notes['ts:l1'] = {
      track_slug: 'ts',
      lesson_id: 'l1',
      content: 'Older non-empty',
      updated_at: '2026-01-01T00:00:00.000Z',
    };

    const remote = emptyStoreData();
    remote.savedCode['ts:l1'] = {
      track_slug: 'ts',
      lesson_id: 'l1',
      code: 'console.log(1);',
      passed: false,
      updated_at: '2026-01-02T00:00:00.000Z',
    };
    remote.notes['ts:l1'] = {
      track_slug: 'ts',
      lesson_id: 'l1',
      content: 'Newer non-empty',
      updated_at: '2026-01-05T00:00:00.000Z',
    };

    const merged = mergeLearningStores(local, remote);
    expect(merged.savedCode['ts:l1']?.code).toBe('console.log(1);');
    expect(merged.notes['ts:l1']?.content).toBe('Newer non-empty');
  });
});
