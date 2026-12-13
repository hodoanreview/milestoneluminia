'use client';

import { useCallback, useState } from 'react';
import { Check, CheckCheck, Copy, Maximize2, Minimize2, Play, RotateCcw } from 'lucide-react';
import type { TestCase } from '@/content/types';
import { runInSandbox } from '@/lib/runner/sandbox';
import type {
  ConsoleEntry,
  TestCaseResult,
  TsDiagnosticError,
} from '@/lib/runner/types';
import { MonacoTsEditor } from './MonacoTsEditor';
import { OutputPanel, type OutputTab } from './OutputPanel';

interface PracticePanelProps {
  code: string;
  starterCode: string;
  testCases: TestCase[];
  onCodeChange: (code: string) => void;
}

export function PracticePanel({
  code,
  starterCode,
  testCases,
  onCodeChange,
}: PracticePanelProps) {
  const [outputTab, setOutputTab] = useState<OutputTab>('console');
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [tsErrors, setTsErrors] = useState<TsDiagnosticError[]>([]);
  const [testResults, setTestResults] = useState<TestCaseResult[] | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [zenMode, setZenMode] = useState(false);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    try {
      const result = await runInSandbox(code, []);
      setConsoleEntries(result.console);
      setHasRun(true);
      setOutputTab('console');
    } finally {
      setIsRunning(false);
    }
  }, [code, isRunning]);

  const handleCheck = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    try {
      const result = await runInSandbox(code, testCases);
      setConsoleEntries(result.console);
      setTestResults(result.testResults);
      setHasRun(true);
      setOutputTab(testCases.length > 0 ? 'tests' : 'console');
    } finally {
      setIsRunning(false);
    }
  }, [code, isRunning, testCases]);

  const handleReset = () => {
    onCodeChange(starterCode);
    setConsoleEntries([]);
    setTestResults(null);
    setHasRun(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="flex h-full flex-col bg-[var(--editor-bg)]">
      <div className="flex h-11 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4">
        <span className="font-mono text-sm text-[var(--text-muted)]">
          index.ts
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
          >
            <RotateCcw size={14} strokeWidth={1.5} />
            <span>Đặt lại</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
          >
            {copied ? (
              <Check size={14} strokeWidth={1.5} className="text-emerald-400" />
            ) : (
              <Copy size={14} strokeWidth={1.5} />
            )}
            <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            title="Chạy code (Ctrl/Cmd + Enter)"
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <Play size={14} strokeWidth={1.5} />
            <span>Chạy code</span>
          </button>

          {testCases.length > 0 && (
            <button
              type="button"
              onClick={handleCheck}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-1.5 text-sm font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-60"
            >
              <CheckCheck size={14} strokeWidth={1.5} />
              <span>Kiểm tra</span>
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <MonacoTsEditor
          value={code}
          onChange={onCodeChange}
          onDiagnosticsChange={setTsErrors}
          onRun={handleRun}
        />
      </div>

      <OutputPanel
        activeTab={outputTab}
        onTabChange={setOutputTab}
        consoleEntries={consoleEntries}
        tsErrors={tsErrors}
        testCases={testCases}
        testResults={testResults}
        hasRun={hasRun}
      />
    </div>
  );
}
