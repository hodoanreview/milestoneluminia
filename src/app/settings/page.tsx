'use client';

import { useEffect, useState } from 'react';
import { Camera, Lock, Save, Trash2, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Topbar } from '@/components/layout/Topbar';
import { Footer } from '@/components/layout/Footer';

export default function SettingsPage() {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const meta = data.user.user_metadata ?? {};
        setEmail(data.user.email ?? '');
        setFirstName((meta.first_name as string) ?? '');
        setLastName((meta.last_name as string) ?? '');
        setPhone((meta.phone as string) ?? '');
        setDob((meta.dob as string) ?? '');
        setDisplayName((meta.display_name as string) ?? (meta.full_name as string) ?? '');
        setBio((meta.bio as string) ?? '');
        setAvatarUrl((meta.avatar_url as string) ?? '');
      }
    });
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const supabase = createClient();
      const path = `avatars/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('media').upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from('media').getPublicUrl(path);
      setAvatarUrl(data.publicUrl);
      toast.success('Đã tải ảnh đại diện (nhớ bấm Lưu thay đổi)');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi upload ảnh');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const supabase = createClient();
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const { error } = await supabase.auth.updateUser({
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          full_name: fullName,
          display_name: displayName.trim() || fullName,
          phone: phone.trim(),
          dob: dob.trim(),
          bio: bio.trim(),
          avatar_url: avatarUrl || null,
        },
      });
      if (error) throw error;
      toast.success('Đã lưu thông tin cá nhân');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu mới và xác nhận không khớp');
      return;
    }
    setSavingPassword(true);
    try {
      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password: oldPassword,
      });
      if (signInErr) throw new Error('Mật khẩu hiện tại không đúng');

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Đã cập nhật mật khẩu thành công');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi đổi mật khẩu');
    } finally {
      setSavingPassword(false);
    }
  };

  const initial = (displayName || firstName || email || 'U').charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        {/* Thông tin cá nhân */}
        <section className="card-cute space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
            <UserIcon size={20} className="text-[var(--accent)]" />
            <h1 className="text-xl font-bold text-[var(--text)]">Thông tin cá nhân</h1>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--accent)]/40 bg-[var(--accent)]/15 text-2xl font-bold text-[var(--accent)]">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]">
                <Camera size={14} />
                <span>Thay đổi ảnh đại diện</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--error)]/30 px-3 text-xs text-[var(--error)] hover:bg-[var(--error)]/10"
                >
                  <Trash2 size={14} /> Xóa ảnh
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)]">Họ</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Nguyễn"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)]">Tên đệm và tên</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Văn An"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)]">Số điện thoại</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xxxxxxxx"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)]">Email</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-3.5 font-mono text-sm text-[var(--text-muted)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)]">Ngày sinh</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)]">Tên hiển thị</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="An Developer"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-muted)]">Giới thiệu bản thân</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Chia sẻ đôi điều về bạn..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-sm text-[var(--text)]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="cta-gradient inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Save size={16} />
                <span>{savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Đổi mật khẩu */}
        <section id="password" className="card-cute space-y-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--border)] pb-4">
            <Lock size={20} className="text-[var(--accent)]" />
            <div>
              <h2 className="text-xl font-bold text-[var(--text)]">Đổi mật khẩu</h2>
              <p className="text-xs text-[var(--text-muted)]">Bảo vệ tài khoản của bạn</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-muted)]">Mật khẩu hiện tại *</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
                placeholder="Nhập mật khẩu hiện tại"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-muted)]">Mật khẩu mới *</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
                placeholder="Nhập mật khẩu mới"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-muted)]">Xác nhận mật khẩu mới *</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
                placeholder="Nhập lại mật khẩu mới"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)]"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-muted)]">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              <span>Hiển thị mật khẩu</span>
            </label>

            <button
              type="submit"
              disabled={savingPassword}
              className="cta-gradient h-11 w-full rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            >
              {savingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </div>
  );
}
