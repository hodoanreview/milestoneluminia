'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import type { BeforeMount, OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import type { TsDiagnosticError } from '@/lib/runner/types';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[var(--editor-bg)] font-mono text-sm text-[var(--text-muted)]">
      Đang tải trình soạn thảo TypeScript...
    </div>
  ),
});

interface MonacoTsEditorProps {
  value: string;
  onChange: (value: string) => void;
  onDiagnosticsChange?: (errors: TsDiagnosticError[]) => void;
  onRun?: () => void;
}

export function MonacoTsEditor({
  value,
  onChange,
  onDiagnosticsChange,
  onRun,
}: MonacoTsEditorProps) {
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;

  const onDiagnosticsRef = useRef(onDiagnosticsChange);
  onDiagnosticsRef.current = onDiagnosticsChange;

  const handleBeforeMount: BeforeMount = (monaco) => {
    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ES2020,
      module: monaco.languages.typescript.ModuleKind.ESNext,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      strict: true,
      noEmit: true,
      allowNonTsExtensions: true,
      esModuleInterop: true,
    });

    monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: false,
      noSyntaxValidation: false,
    });
  };

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current?.();
    });

    const syncMarkers = () => {
      const model = editor.getModel();
      if (!model) return;
      const markers = monaco.editor.getModelMarkers({ resource: model.uri });
      const errors: TsDiagnosticError[] = markers
        .filter((m: Monaco.editor.IMarker) => m.severity === monaco.MarkerSeverity.Error)
        .map((m: Monaco.editor.IMarker) => ({
          line: m.startLineNumber,
          column: m.startColumn,
          message: m.message,
        }));
      onDiagnosticsRef.current?.(errors);
    };

    monaco.editor.onDidChangeMarkers((uris: readonly Monaco.Uri[]) => {
      const model = editor.getModel();
      if (!model) return;
      if (uris.some((uri) => uri.toString() === model.uri.toString())) {
        syncMarkers();
      }
    });

    syncMarkers();
  };

  return (
    <MonacoEditor
      height="100%"
      language="typescript"
      theme="vs-dark"
      path="file:///index.ts"
      value={value}
      onChange={(val) => onChange(val ?? '')}
      beforeMount={handleBeforeMount}
      onMount={handleMount}
      options={{
        minimap: { enabled: false },
        fontSize: 15,
        lineHeight: 24,
        tabSize: 2,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 12, bottom: 12 },
        wordWrap: 'off',
        acceptSuggestionOnEnter: 'off',
        quickSuggestions: {
          other: true,
          comments: false,
          strings: false,
        },
      }}
    />
  );
}
