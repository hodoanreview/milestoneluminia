'use client';

import { useCallback, useState } from 'react';
import { Check, CheckCheck, Code2, Copy, Eye, Globe, Lightbulb, Play, RotateCcw } from 'lucide-react';
import type { TestCase } from '@/content/types';
import { runInSandbox } from '@/lib/runner/sandbox';
import type {
  ConsoleEntry,
  TestCaseResult,
  TsDiagnosticError,
} from '@/lib/runner/types';
import { MonacoTsEditor } from './MonacoTsEditor';
import { OutputPanel, type OutputTab } from './OutputPanel';

type RuntimeMode = 'ts-sandbox' | 'web-preview';

function buildPreviewSrcDoc(source: string): string {
  const trimmed = source.trim();
  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) {
    return source;
  }
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 16px; background: #ffffff; color: #111827; }
  </style>
</head>
<body>
${source}
</body>
</html>`;
}

interface PracticePanelProps {
  code: string;
  starterCode: string;
  testCases: TestCase[];
  hints?: string[];
  solutionCode?: string;
  onCodeChange: (code: string) => void;
  onAllTestsPassed?: () => void;
}

export function PracticePanel({
  code,
  starterCode,
  testCases,
  hints = [],
  solutionCode,
  onCodeChange,
  onAllTestsPassed,
}: PracticePanelProps) {
  const [runtimeMode, setRuntimeMode] = useState<RuntimeMode>('ts-sandbox');
  const [outputTab, setOutputTab] = useState<OutputTab>('console');
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [tsErrors, setTsErrors] = useState<TsDiagnosticError[]>([]);
  const [testResults, setTestResults] = useState<TestCaseResult[] | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<string>(() => buildPreviewSrcDoc(code));
  const [hintCount, setHintCount] = useState(0);
  const [failCount, setFailCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const handleRun = useCallback(async () => {
    if (runtimeMode === 'web-preview') {
      setPreviewDoc(buildPreviewSrcDoc(code));
      return;
    }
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
  }, [code, isRunning, runtimeMode]);

  const handleCheck = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    try {
      const result = await runInSandbox(code, testCases);
      setConsoleEntries(result.console);
      setTestResults(result.testResults);
      setHasRun(true);
      setOutputTab(testCases.length > 0 ? 'tests' : 'console');
      const allPassed =
        result.testResults.length > 0 &&
        result.testResults.every((t) => t.passed);
      if (allPassed) {
        onAllTestsPassed?.();
      } else if (result.testResults.length > 0) {
        setFailCount((c) => c + 1);
      }
    } finally {
      setIsRunning(false);
    }
  }, [code, isRunning, onAllTestsPassed, testCases]);

  const handleReset = () => {
    onCodeChange(starterCode);
    setConsoleEntries([]);
    setTestResults(null);
    setHasRun(false);
    setPreviewDoc(buildPreviewSrcDoc(starterCode));
  };

  const handleModeChange = (mode: RuntimeMode) => {
    setRuntimeMode(mode);
    if (mode === 'web-preview') {
      setPreviewDoc(buildPreviewSrcDoc(code));
    }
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
        <div className="flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--editor-bg)] p-0.5">
          <button
            type="button"
            onClick={() => handleModeChange('ts-sandbox')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-xs transition-colors ${
              runtimeMode === 'ts-sandbox'
                ? 'bg-[var(--surface-hover)] text-[var(--text)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <Code2 size={13} strokeWidth={1.5} />
            <span>index.ts</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('web-preview')}
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-xs transition-colors ${
              runtimeMode === 'web-preview'
                ? 'bg-[var(--surface-hover)] text-[var(--text)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <Globe size={13} strokeWidth={1.5} />
            <span>web-preview</span>
          </button>
        </div>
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

          {hints.length > 0 && hintCount < hints.length && (
            <button
              type="button"
              onClick={() => setHintCount((c) => Math.min(c + 1, hints.length))}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-3 py-1.5 text-sm font-medium text-[var(--warning)] hover:bg-[var(--warning)]/20"
            >
              <Lightbulb size={14} strokeWidth={1.5} />
              <span>Gợi ý {hintCount + 1}/{hints.length}</span>
            </button>
          )}

          {solutionCode && failCount >= 2 && (
            <button
              type="button"
              onClick={() => setShowSolution((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-1.5 text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent)]/20"
            >
              <Eye size={14} strokeWidth={1.5} />
              <span>{showSolution ? 'Ẩn đáp án' : 'Đáp án mẫu'}</span>
            </button>
          )}

          {runtimeMode === 'ts-sandbox' && testCases.length > 0 && (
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

      {(hintCount > 0 || showSolution) && (
        <div className="space-y-2 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-xs">
          {hintCount > 0 && (
            <div className="space-y-1">
              {hints.slice(0, hintCount).map((h, i) => (
                <p key={i} className="text-[var(--warning)]">
                  <strong>Gợi ý {i + 1}:</strong> {h}
                </p>
              ))}
            </div>
          )}
          {showSolution && solutionCode && (
            <div className="space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--accent)]">Đáp án mẫu</span>
                <button
                  type="button"
                  onClick={() => onCodeChange(solutionCode)}
                  className="rounded bg-[var(--accent)] px-2 py-0.5 text-[11px] font-medium text-white"
                >
                  Áp dụng vào Editor
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] text-[var(--text)]">
                {solutionCode}
              </pre>
            </div>
          )}
        </div>
      )}

      <div className="min-h-0 flex-1">
        <MonacoTsEditor
          value={code}
          onChange={onCodeChange}
          onDiagnosticsChange={setTsErrors}
          onRun={handleRun}
        />
      </div>

      {runtimeMode === 'web-preview' ? (
        <div className="flex h-64 flex-col border-t border-[var(--border)] bg-[var(--surface)]">
          <div className="flex h-9 items-center justify-between border-b border-[var(--border)] px-4">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Web Preview (sandbox=&quot;allow-scripts&quot;)
            </span>
          </div>
          <iframe
            title="Web Preview"
            sandbox="allow-scripts"
            srcDoc={previewDoc}
            className="min-h-0 w-full flex-1 bg-white"
          />
        </div>
      ) : (
        <OutputPanel
          activeTab={outputTab}
          onTabChange={setOutputTab}
          consoleEntries={consoleEntries}
          tsErrors={tsErrors}
          testCases={testCases}
          testResults={testResults}
          hasRun={hasRun}
        />
      )}
    </div>
  );
}
