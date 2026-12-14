export default function AdminLoading() {
  return (
    <div className="w-full space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 rounded-xl bg-[var(--surface)]" />
        <div className="h-11 w-36 rounded-xl bg-[var(--surface)]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        <div className="h-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        <div className="h-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
      </div>

      <div className="h-96 rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
    </div>
  );
}
