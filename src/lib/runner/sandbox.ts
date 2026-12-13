import ts from 'typescript';
import type { TestCase } from '@/content/types';
import type { ConsoleEntry, SandboxRunResult, TestCaseResult } from './types';

const SANDBOX_TIMEOUT_MS = 3000;

function serializeValue(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (typeof val === 'function') return `[Function: ${val.name || 'anonymous'}]`;
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}

function buildSrcDoc(transpiledCode: string, testCases: TestCase[]): string {
  const serializedTests = JSON.stringify(
    testCases.map((tc) => ({ id: tc.id, assertion: tc.assertion }))
  );

  // Escape </script> inside user code or test cases so it doesn't break the script tag
  const safeCode = transpiledCode.replace(/<\/script>/gi, '<\\/script>');
  const safeTests = serializedTests.replace(/<\/script>/gi, '<\\/script>');

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body>
<script>
(function() {
  function post(payload) {
    window.parent.postMessage(payload, '*');
  }

  function formatArgs(args) {
    return Array.prototype.slice.call(args).map(function(a) {
      if (typeof a === 'string') return a;
      if (a === undefined) return 'undefined';
      if (a === null) return 'null';
      if (a instanceof Error) return a.name + ': ' + a.message;
      try { return JSON.stringify(a); } catch (e) { return String(a); }
    }).join(' ');
  }

  console.log = function() {
    post({ type: 'console', level: 'log', message: formatArgs(arguments) });
  };
  console.warn = function() {
    post({ type: 'console', level: 'warn', message: formatArgs(arguments) });
  };
  console.error = function() {
    post({ type: 'console', level: 'error', message: formatArgs(arguments) });
  };

  window.onerror = function(message, source, lineno, colno, error) {
    var msg = error && error.message ? error.message : String(message);
    post({ type: 'runtime-error', message: msg });
    return true;
  };

  window.onunhandledrejection = function(event) {
    var reason = event && event.reason ? (event.reason.message || String(event.reason)) : 'Unhandled Promise Rejection';
    post({ type: 'runtime-error', message: reason });
  };

  try {
    ${safeCode}

    var tests = ${safeTests};
    for (var i = 0; i < tests.length; i++) {
      var tc = tests[i];
      try {
        var evalResult = eval(tc.assertion);
        var passed = evalResult !== false;
        post({
          type: 'test-result',
          id: tc.id,
          passed: passed,
          error: passed ? undefined : 'Assertion returned false'
        });
      } catch (err) {
        post({
          type: 'test-result',
          id: tc.id,
          passed: false,
          error: err && err.message ? err.message : String(err)
        });
      }
    }
  } catch (err) {
    post({ type: 'runtime-error', message: err && err.message ? err.message : String(err) });
  }

  post({ type: 'done' });
})();
</script>
</body>
</html>`;
}

export function runInSandbox(
  tsCode: string,
  testCases: TestCase[] = []
): Promise<SandboxRunResult> {
  return new Promise((resolve) => {
    const transpiled = ts.transpileModule(tsCode, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.None,
        strict: true,
      },
    });

    const consoleEntries: ConsoleEntry[] = [];
    const testResultsMap = new Map<string, TestCaseResult>();
    for (const tc of testCases) {
      testResultsMap.set(tc.id, {
        id: tc.id,
        description: tc.description,
        passed: false,
        error: 'Chưa chạy',
      });
    }

    let runtimeError: string | undefined;
    let settled = false;

    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';

    const cleanup = () => {
      window.removeEventListener('message', handleMessage);
      clearTimeout(timer);
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    const finish = (timedOut: boolean) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (timedOut) {
        const timeoutMsg = `Quá thời gian thực thi (${SANDBOX_TIMEOUT_MS}ms). Kiểm tra vòng lặp vô hạn.`;
        runtimeError = runtimeError ?? timeoutMsg;
        consoleEntries.push({ level: 'error', message: timeoutMsg });
      }
      resolve({
        console: consoleEntries,
        runtimeError,
        testResults: Array.from(testResultsMap.values()),
        timedOut,
      });
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'console') {
        consoleEntries.push({
          level: data.level === 'warn' || data.level === 'error' ? data.level : 'log',
          message: typeof data.message === 'string' ? data.message : serializeValue(data.message),
        });
      } else if (data.type === 'runtime-error') {
        const msg = typeof data.message === 'string' ? data.message : String(data.message);
        runtimeError = runtimeError ? `${runtimeError}\n${msg}` : msg;
        consoleEntries.push({ level: 'error', message: msg });
      } else if (data.type === 'test-result') {
        const existing = testResultsMap.get(data.id);
        if (existing) {
          testResultsMap.set(data.id, {
            ...existing,
            passed: Boolean(data.passed),
            error: data.error,
          });
        }
      } else if (data.type === 'done') {
        finish(false);
      }
    };

    window.addEventListener('message', handleMessage);
    const timer = window.setTimeout(() => finish(true), SANDBOX_TIMEOUT_MS);

    iframe.srcdoc = buildSrcDoc(transpiled.outputText, testCases);
    document.body.appendChild(iframe);
  });
}
