'use client';

import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import type { TestCase } from '@/content/types';
import type {
  ConsoleEntry,
  TestCaseResult,
  TsDiagnosticError,
} from '@/lib/runner/types';

export type OutputTab = 'console' | 'errors' | 'tests';

interface OutputPanelProps {
  activeTab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  consoleEntries: ConsoleEntry[];
  tsErrors: TsDiagnosticError[];
  testCases: TestCase[];
  testResults: TestCaseResult[] | null;
  hasRun: boolean;
}

export function OutputPanel({
  activeTab,
  onTabChange,
  consoleEntries,
  tsErrors,
  testCases,
  testResults,
  hasRun,
}: OutputPanelProps) {
  const passedCount = testResults
    ? testResults.filter((t) => t.passed).length
    : 0;

  return (
    <div className="flex h-52 flex-col border-t border-[var(--border)] bg-[var(--console-bg)]">
      <div className="flex items-center gap-5 border-b border-[var(--border)] bg-[var(--surface)] px-4 text-sm">
        <button
          type="button"
          onClick={() => onTabChange('console')}
          className={`border-b-2 py-2.5 transition-colors ${
            activeTab === 'console'
              ? 'border-[var(--accent)] font-medium text-[var(--accent)]'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          Console
        </button>

        <button
          type="button"
          onClick={() => onTabChange('errors')}
          className={`border-b-2 py-2.5 transition-colors ${
            activeTab === 'errors'
              ? 'border-[var(--accent)] font-medium text-[var(--accent)]'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <span>Lỗi TypeScript ({tsErrors.length})</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('tests')}
          className={`border-b-2 py-2.5 transition-colors ${
            activeTab === 'tests'
              ? 'border-[var(--accent)] font-medium text-[var(--accent)]'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {testResults
            ? `Test Cases (${passedCount}/${testCases.length})`
            : `Test Cases (${testCases.length})`}
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4 font-mono text-sm">
        {activeTab === 'console' && (
          <>
            {!hasRun ? (
              <span className="text-[var(--text-muted)]">
                Nhấn &quot;Chạy code&quot; hoặc Ctrl/Cmd + Enter để thực thi.
              </span>
            ) : consoleEntries.length === 0 ? (
              <span className="text-[var(--text-muted)]">
                (Không có output trong console)
              </span>
            ) : (
              <ul className="space-y-1.5">
                {consoleEntries.map((entry, idx) => (
                  <li
                    key={idx}
                    className={
                      entry.level === 'error'
                        ? 'text-red-400'
                        : entry.level === 'warn'
                          ? 'text-amber-400'
                          : 'text-[#E6ECF5]'
                    }
                  >
                    {entry.level === 'warn' && (
                      <AlertTriangle
                        size={13}
                        className="mr-1.5 inline-block align-text-bottom"
                      />
                    )}
                    <span className="whitespace-pre-wrap">{entry.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {activeTab === 'errors' && (
          <>
            {tsErrors.length === 0 ? (
              <span className="text-emerald-400">Không có lỗi TypeScript.</span>
            ) : (
              <ul className="space-y-2">
                {tsErrors.map((err, idx) => (
                  <li key={idx} className="text-red-400">
                    <span className="text-[var(--text-muted)]">
                      Dòng {err.line}:{err.column} —{' '}
                    </span>
                    <span>{err.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {activeTab === 'tests' && (
          <>
            {testCases.length === 0 ? (
              <span className="text-[var(--text-muted)]">
                Bài học này không có test case.
              </span>
            ) : testResults ? (
              <ul className="space-y-2">
                {testResults.map((tc) => (
                  <li key={tc.id} className="flex items-start gap-2">
                    {tc.passed ? (
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 shrink-0 text-emerald-400"
                      />
                    ) : (
                      <XCircle
                        size={16}
                        className="mt-0.5 shrink-0 text-red-400"
                      />
                    )}
                    <div>
                      <div
                        className={
                          tc.passed ? 'text-emerald-300' : 'text-red-300'
                        }
                      >
                        {tc.description}
                      </div>
                      {!tc.passed && tc.error && (
                        <div className="mt-0.5 text-xs text-red-400/90">
                          {tc.error}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-1.5 text-[var(--text-muted)]">
                {testCases.map((tc) => (
                  <li key={tc.id}>• {tc.description}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
