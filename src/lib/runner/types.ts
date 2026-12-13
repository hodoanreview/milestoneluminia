export type ConsoleLevel = 'log' | 'warn' | 'error';

export interface ConsoleEntry {
  level: ConsoleLevel;
  message: string;
}

export interface TsDiagnosticError {
  line: number;
  column: number;
  message: string;
}

export interface TestCaseResult {
  id: string;
  description: string;
  passed: boolean;
  error?: string;
}

export interface SandboxRunResult {
  console: ConsoleEntry[];
  runtimeError?: string;
  testResults: TestCaseResult[];
  timedOut: boolean;
}
