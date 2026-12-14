'use client';

import { useEffect, useState } from 'react';
import { Save, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';

export default function SettingsPage() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setEmail(data.user.email ?? '');
        setFullName((data.user.user_metadata?.full_name as string | undefined) ?? '');
      }
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const payload: { data?: { full_name: string }; password?: string } = {
        data: { full_name: fullName.trim() },
      };
      if (newPassword.trim()) {
        payload.password = newPassword.trim();
      }
      const { error } = await supabase.auth.updateUser(payload);
      if (error) throw error;
      setNewPassword('');
      toast.success('Đã cập nhật thông tin tài khoản');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-10 sm:px-6">
        <div className="card-cute space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="cta-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white">
              <UserIcon size={20} />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[var(--text)]">Thông tin tài khoản</h1>
              <p className="font-mono text-xs text-[var(--text-muted)]">{email || '—'}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-muted)]">Tên hiển thị</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nhập tên của bạn"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-muted)]">
                Mật khẩu mới (để trống nếu không đổi)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                placeholder="Tối thiểu 6 ký tự"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="cta-gradient inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            >
              <Save size={16} />
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
