'use client';

import { Plus, Trash2 } from 'lucide-react';
import { CodingExercise, TestCase } from '@/content/types';

interface TestCasesEditorProps {
  exercise: CodingExercise;
  onChange: (next: CodingExercise) => void;
}

export function TestCasesEditor({ exercise, onChange }: TestCasesEditorProps) {
  const handleAddTestCase = () => {
    const nextIdx = exercise.testCases.length + 1;
    const newCase: TestCase = {
      id: `tc-${nextIdx}`,
      description: '',
      assertion: '',
    };
    onChange({ ...exercise, testCases: [...exercise.testCases, newCase] });
  };

  const handleUpdateTestCase = (index: number, patch: Partial<TestCase>) => {
    const updated = exercise.testCases.map((tc, i) =>
      i === index ? { ...tc, ...patch } : tc
    );
    onChange({ ...exercise, testCases: updated });
  };

  const handleRemoveTestCase = (index: number) => {
    onChange({
      ...exercise,
      testCases: exercise.testCases.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-3 rounded-md border border-[var(--border)] bg-[var(--bg)] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text)]">
          Bài tập &amp; Test Cases ({exercise.testCases.length})
        </h3>
        <button
          type="button"
          onClick={handleAddTestCase}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          <Plus size={14} />
          <span>Thêm Test Case</span>
        </button>
      </div>

      <input
        type="text"
        value={exercise.title}
        onChange={(e) => onChange({ ...exercise, title: e.target.value })}
        placeholder="Tiêu đề bài tập (VD: Viết hàm tính tổng)"
        className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
      />
      <textarea
        value={exercise.instructions}
        onChange={(e) => onChange({ ...exercise, instructions: e.target.value })}
        placeholder="Yêu cầu bài tập..."
        rows={2}
        className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] p-2.5 text-sm text-[var(--text)]"
      />
      <textarea
        value={exercise.starterCode}
        onChange={(e) => onChange({ ...exercise, starterCode: e.target.value })}
        placeholder="Starter code (TypeScript)..."
        rows={3}
        className="w-full rounded-md border border-[var(--border)] bg-[var(--editor-bg)] p-2.5 font-mono text-xs text-[#E6ECF5]"
      />

      <div className="space-y-2.5">
        {exercise.testCases.map((tc, idx) => (
          <div
            key={`${tc.id}-${idx}`}
            className="space-y-2 rounded-md border border-[var(--border)] bg-[var(--surface)] p-3"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tc.id}
                onChange={(e) => handleUpdateTestCase(idx, { id: e.target.value })}
                placeholder="ID (VD: tc-1)"
                className="h-8 w-28 rounded border border-[var(--border)] bg-[var(--bg)] px-2 font-mono text-xs text-[var(--text)]"
              />
              <input
                type="text"
                value={tc.description}
                onChange={(e) => handleUpdateTestCase(idx, { description: e.target.value })}
                placeholder="Mô tả test case"
                className="h-8 flex-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2 text-xs text-[var(--text)]"
              />
              <button
                type="button"
                onClick={() => handleRemoveTestCase(idx)}
                className="text-[var(--text-muted)] hover:text-[var(--error)]"
                title="Xóa test case"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <input
              type="text"
              value={tc.assertion}
              onChange={(e) => handleUpdateTestCase(idx, { assertion: e.target.value })}
              placeholder="Assertion JS (VD: if (sum(2, 3) !== 5) throw new Error('Expected 5');)"
              className="h-8 w-full rounded border border-[var(--border)] bg-[var(--editor-bg)] px-2 font-mono text-xs text-[#E6ECF5]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
