import { describe, expect, it } from 'vitest';
import { calculateQuizScore } from './quiz-engine';
import type { QuizQuestion } from '@/content/types';

const makeQuestion = (id: string, correctIndex: number): QuizQuestion => ({
  id,
  question: `Question ${id}`,
  options: ['A', 'B', 'C', 'D'],
  correctIndex,
  explanation: 'Explanation',
});

describe('calculateQuizScore', () => {
  it('returns 0 when questions array is empty', () => {
    expect(calculateQuizScore([], {})).toBe(0);
  });

  it('returns 100 when all answers are correct', () => {
    const questions = [makeQuestion('q1', 0), makeQuestion('q2', 2)];
    expect(calculateQuizScore(questions, { q1: 0, q2: 2 })).toBe(100);
  });

  it('returns 0 when all answers are wrong or missing', () => {
    const questions = [makeQuestion('q1', 0), makeQuestion('q2', 2)];
    expect(calculateQuizScore(questions, { q1: 1 })).toBe(0);
  });

  it('rounds partial scores to the nearest integer percentage', () => {
    const questions = [
      makeQuestion('q1', 0),
      makeQuestion('q2', 1),
      makeQuestion('q3', 2),
    ];
    expect(calculateQuizScore(questions, { q1: 0, q2: 0, q3: 0 })).toBe(33);
    expect(calculateQuizScore(questions, { q1: 0, q2: 1, q3: 0 })).toBe(67);
  });
});
