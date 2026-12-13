import Link from 'next/link';
import { BookOpen, Compass, Layers, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer
      className="mt-12 text-white"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(42, 32, 86, 0.90) 0%, rgba(59, 45, 122, 0.86) 55%, rgba(74, 62, 153, 0.82) 100%), url('/images/hero-bg.webp')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
      }}
    >
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand */}
          <div className="space-y-3 md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 font-mono text-lg font-bold">
              <span className="cta-gradient flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm">
                &lt;/&gt;
              </span>
              <span>devstudy</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              Nền tảng học lập trình trực quan và dễ tiếp cận. Cùng bạn xây dựng hành trình trở thành Developer.
            </p>
          </div>

          {/* Học tập */}
          <div className="space-y-2.5 md:col-span-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <BookOpen size={15} />
              <span>Học tập</span>
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link href="/courses" className="hover:text-white">
                  Khám phá khóa học
                </Link>
              </li>
              <li>
                <Link href="/tracks/typescript-30" className="hover:text-white">
                  Lộ trình TypeScript 30 Ngày
                </Link>
              </li>
              <li>
                <Link href="/progress" className="hover:text-white">
                  Tiến độ &amp; Thành tích
                </Link>
              </li>
            </ul>
          </div>

          {/* Tài nguyên */}
          <div className="space-y-2.5 md:col-span-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Layers size={15} />
              <span>Tài nguyên</span>
            </h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link href="/progress#notes" className="hover:text-white">
                  Ghi chú cá nhân
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white">
                  Quản trị nội dung (BE)
                </Link>
              </li>
            </ul>
          </div>

          {/* Trạng thái */}
          <div className="space-y-2.5 md:col-span-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Compass size={15} />
              <span>Hệ thống</span>
            </h3>
            <p className="text-xs leading-relaxed text-white/70">
              Next.js App Router + Supabase + Monaco Sandbox
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} devstudy. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={14} /> Bảo mật Supabase RLS
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
