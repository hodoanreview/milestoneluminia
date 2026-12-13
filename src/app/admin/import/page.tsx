'use client';

import { useState } from 'react';
import { JsonImportPanel } from '@/sections/admin/JsonImportPanel';
import { ExcelImportPanel } from '@/sections/admin/ExcelImportPanel';

export default function AdminImportPage() {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-[28px] font-semibold text-[var(--text)]">Nhập / Xuất Nội dung</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Nạp nhanh khóa học, bài học, test cases và quiz từ JSON hoặc Excel.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-3 text-sm text-[var(--text)]">
          {message}
        </div>
      )}

      <JsonImportPanel onMessage={setMessage} />
      <ExcelImportPanel onMessage={setMessage} />
    </div>
  );
}
