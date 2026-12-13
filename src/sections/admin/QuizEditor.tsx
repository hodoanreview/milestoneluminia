'use client';

import { Plus, Trash2 } from 'lucide-react';
import { QuizQuestion } from '@/content/types';

interface QuizEditorProps {
  quiz: QuizQuestion[];
  onChange: (next: QuizQuestion[]) => void;
}

export function QuizEditor({ quiz, onChange }: QuizEditorProps) {
  const handleAddQuestion = () => {
    const nextIdx = quiz.length + 1;
    const newQ: QuizQuestion = {
      id: `q-${nextIdx}`,
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    };
    onChange([...quiz, newQ]);
  };

  const handleUpdateQuestion = (index: number, patch: Partial<QuizQuestion>) => {
    onChange(quiz.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  };

  const handleUpdateOption = (qIndex: number, optIndex: number, value: string) => {
    const target = quiz[qIndex];
    const nextOptions = [...target.options];
    while (nextOptions.length < 4) nextOptions.push('');
    nextOptions[optIndex] = value;
    handleUpdateQuestion(qIndex, { options: nextOptions.slice(0, 4) });
  };

  const handleRemoveQuestion = (index: number) => {
    onChange(quiz.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3 rounded-md border border-[var(--border)] bg-[var(--bg)] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text)]">
          Câu hỏi Quiz ({quiz.length})
        </h3>
        <button
          type="button"
          onClick={handleAddQuestion}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          <Plus size={14} />
          <span>Thêm Câu hỏi</span>
        </button>
      </div>

      <div className="space-y-3">
        {quiz.map((q, qIdx) => {
          const opts = [0, 1, 2, 3].map((i) => q.options[i] ?? '');
          return (
            <div
              key={`${q.id}-${qIdx}`}
              className="space-y-2 rounded-md border border-[var(--border)] bg-[var(--surface)] p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={q.id}
                  onChange={(e) => handleUpdateQuestion(qIdx, { id: e.target.value })}
                  placeholder="ID (VD: q-1)"
                  className="h-8 w-24 rounded border border-[var(--border)] bg-[var(--bg)] px-2 font-mono text-xs text-[var(--text)]"
                />
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => handleUpdateQuestion(qIdx, { question: e.target.value })}
                  placeholder="Nội dung câu hỏi..."
                  className="h-8 flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2 text-xs text-[var(--text)]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(qIdx)}
                  className="text-[var(--text-muted)] hover:text-[var(--error)]"
                  title="Xóa câu hỏi"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {opts.map((opt, optIdx) => (
                  <div key={optIdx} className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name={`correct-${qIdx}`}
                      checked={q.correctIndex === optIdx}
                      onChange={() => handleUpdateQuestion(qIdx, { correctIndex: optIdx })}
                      title="Đáp án đúng"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleUpdateOption(qIdx, optIdx, e.target.value)}
                      placeholder={`Đáp án ${optIdx + 1}`}
                      className="h-8 flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2 text-xs text-[var(--text)]"
                    />
                  </div>
                ))}
              </div>

              <input
                type="text"
                value={q.explanation}
                onChange={(e) => handleUpdateQuestion(qIdx, { explanation: e.target.value })}
                placeholder="Giải thích đáp án đúng..."
                className="h-8 w-full rounded border border-[var(--border)] bg-[var(--bg)] px-2 text-xs text-[var(--text)]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
