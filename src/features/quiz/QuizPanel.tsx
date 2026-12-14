'use client';

import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle } from 'lucide-react';
import { QuizQuestion } from '@/content/types';
import { calculateQuizScore } from './quiz-engine';

interface QuizPanelProps {
  lessonId: string;
  questions: QuizQuestion[];
  onSubmitScore: (score: number, answers: Record<string, number>) => void;
}

export function QuizPanel({ lessonId, questions, onSubmitScore }: QuizPanelProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setScore(null);
  }, [lessonId]);

  const handleSubmit = () => {
    const computed = calculateQuizScore(questions, answers);
    setScore(computed);
    setSubmitted(true);
    if (computed >= 80) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    }
    onSubmitScore(computed, answers);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text)]">
          Kiểm tra nhanh ({questions.length} câu · Cần ≥ 80%)
        </h3>
        {submitted && score !== null && (
          <span
            className={`font-mono text-sm font-semibold tabular-nums ${
              score >= 80 ? 'text-[var(--success)]' : 'text-[var(--error)]'
            }`}
          >
            {score}%
          </span>
        )}
      </div>

      <div className="space-y-5">
        {questions.map((q, idx) => {
          const selected = answers[q.id];
          return (
            <div
              key={q.id}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <p className="text-sm font-medium text-[var(--text)]">
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, '0')}.{' '}
                </span>
                {q.question}
              </p>
              <div className="mt-3 space-y-2">
                {q.options.map((opt, oIdx) => {
                  const isSelected = selected === oIdx;
                  const isCorrect = q.correctIndex === oIdx;
                  let optStyle = 'border-[var(--border)] hover:bg-[var(--surface-hover)]';
                  if (submitted) {
                    if (isCorrect) optStyle = 'border-[var(--success)] bg-[var(--success)]/15';
                    else if (isSelected) optStyle = 'border-[var(--error)] bg-[var(--error)]/15';
                  } else if (isSelected) {
                    optStyle = 'border-[var(--accent)] bg-[var(--accent)]/15';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-md border px-3.5 py-2 text-left text-sm text-[var(--text)] transition-colors ${optStyle}`}
                    >
                      <span>{opt}</span>
                      {submitted && isCorrect && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--success)]">
                          <CheckCircle2 size={15} strokeWidth={1.75} />
                          <span>Đáp án đúng</span>
                        </span>
                      )}
                      {submitted && !isCorrect && isSelected && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--error)]">
                          <XCircle size={15} strokeWidth={1.75} />
                          <span>Sai</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  Giải thích: {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        {!submitted ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={Object.keys(answers).length < questions.length}
            className="min-h-[40px] rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
          >
            Nộp bài Quiz
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
              setScore(null);
            }}
            className="min-h-[40px] rounded-md border border-[var(--border)] px-4 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            Làm lại Quiz
          </button>
        )}
      </div>
    </div>
  );
}
