'use client';

import { useEffect, useState } from 'react';
import { Activity, Gauge, Globe, RefreshCw } from 'lucide-react';

export function NetworkDiagnostics() {
  const [ip, setIp] = useState<string>('—');
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [speedMbps, setSpeedMbps] = useState<number | null>(null);
  const [pageTiming, setPageTiming] = useState<{ ttfb: number; domLoad: number; fullLoad: number } | null>(null);
  const [testing, setTesting] = useState(false);

  const runTest = async () => {
    setTesting(true);
    try {
      const t0 = performance.now();
      const infoRes = await fetch('/api/network', { cache: 'no-store' });
      const t1 = performance.now();
      const info = (await infoRes.json()) as { ip: string };
      setIp(info.ip);
      setLatencyMs(Math.round(t1 - t0));

      // Measure 2MB download speed
      const bytes = 2 * 1024 * 1024;
      const d0 = performance.now();
      const dlRes = await fetch(`/api/network?bytes=${bytes}`, { cache: 'no-store' });
      await dlRes.arrayBuffer();
      const d1 = performance.now();
      const seconds = Math.max((d1 - d0) / 1000, 0.001);
      const mbps = (bytes * 8) / seconds / 1_000_000;
      setSpeedMbps(Number(mbps.toFixed(2)));
    } finally {
      setTesting(false);
    }
  };

  useEffect(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav) {
      setPageTiming({
        ttfb: Math.max(0, Math.round(nav.responseStart - nav.requestStart)),
        domLoad: Math.max(0, Math.round(nav.domContentLoadedEventEnd - nav.startTime)),
        fullLoad: Math.max(0, Math.round((nav.loadEventEnd || performance.now()) - nav.startTime)),
      });
    }
    runTest();
  }, []);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold text-[var(--text)]">Kiểm tra Mạng &amp; IP</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Kiểm tra địa chỉ IP, độ trễ (Ping) và tốc độ tải xuống từ server.
          </p>
        </div>

        <button
          type="button"
          onClick={runTest}
          disabled={testing}
          className="cta-gradient inline-flex h-10 items-center gap-2 rounded-2xl px-4 text-sm font-medium text-white disabled:opacity-50"
        >
          <RefreshCw size={15} className={testing ? 'animate-spin' : ''} />
          <span>{testing ? 'Đang đo...' : 'Đo lại tốc độ'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <span>Địa chỉ IP</span>
            <Globe size={16} />
          </div>
          <p className="mt-2 font-mono text-xl font-bold text-[var(--text)]">{ip}</p>
        </div>

        <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <span>Độ trễ (Ping)</span>
            <Activity size={16} className="text-[var(--accent)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[var(--accent)] tabular-nums">
            {latencyMs !== null ? `${latencyMs} ms` : '—'}
          </p>
        </div>

        <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
            <span>Tốc độ tải (Download)</span>
            <Gauge size={16} className="text-[var(--success)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[var(--success)] tabular-nums">
            {speedMbps !== null ? `${speedMbps} Mbps` : '—'}
          </p>
        </div>
      </div>

      {pageTiming && (
        <div className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-3 text-sm font-semibold text-[var(--text)]">Tốc độ tải trang hiện tại (Browser Timing)</h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="rounded-xl bg-[var(--surface-hover)] p-3">
              <p className="text-xs text-[var(--text-muted)]">TTFB (Server)</p>
              <p className="mt-1 font-mono text-lg font-bold text-[var(--text)] tabular-nums">{pageTiming.ttfb} ms</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-hover)] p-3">
              <p className="text-xs text-[var(--text-muted)]">DOM Ready</p>
              <p className="mt-1 font-mono text-lg font-bold text-[var(--text)] tabular-nums">{pageTiming.domLoad} ms</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-hover)] p-3">
              <p className="text-xs text-[var(--text-muted)]">Toàn trang</p>
              <p className="mt-1 font-mono text-lg font-bold text-[var(--accent)] tabular-nums">{pageTiming.fullLoad} ms</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
