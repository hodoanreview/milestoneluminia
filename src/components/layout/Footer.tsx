import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold text-[var(--text)]">devstudy.</span>
          <span>·</span>
          <span>Không gian tự học lập trình cá nhân</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link href="/tracks/typescript-30" className="hover:text-[var(--text)]">
            TypeScript 30 Ngày
          </Link>
          <Link href="/progress" className="hover:text-[var(--text)]">
            Tiến độ &amp; Dữ liệu
          </Link>
          <Link href="/admin" className="hover:text-[var(--text)]">
            Quản trị (BE)
          </Link>
          <span className="font-mono text-[11px]">Next.js + TypeScript</span>
        </div>
      </div>
    </footer>
  );
}
