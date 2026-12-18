'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Lock, Save, Trash2, User as UserIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface AccountModalProps {
  open: boolean;
  initialTab: 'profile' | 'password';
  onClose: () => void;
}

export function AccountModal({ open, initialTab, onClose }: AccountModalProps) {
  const [tab, setTab] = useState<'profile' | 'password'>(initialTab);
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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!open) return;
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
  }, [open]);

  if (!open) return null;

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
      toast.success('Đã tải ảnh đại diện');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi upload ảnh');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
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
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu mới và xác nhận không khớp');
      return;
    }
    setSaving(true);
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
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi đổi mật khẩu');
    } finally {
      setSaving(false);
    }
  };

  const initial = (displayName || firstName || email || 'U').charAt(0).toUpperCase();

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium ${
                tab === 'profile' ? 'cta-gradient text-white' : 'text-[var(--text-muted)]'
              }`}
            >
              <UserIcon size={15} /> Thông tin cá nhân
            </button>
            <button
              type="button"
              onClick={() => setTab('password')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium ${
                tab === 'password' ? 'cta-gradient text-white' : 'text-[var(--text-muted)]'
              }`}
            >
              <Lock size={15} /> Đổi mật khẩu
            </button>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]">
            <X size={18} />
          </button>
        </div>

        {tab === 'profile' ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--accent)]/40 bg-[var(--accent)]/15 text-xl font-bold text-[var(--accent)]">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span>{initial}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]">
                  <Camera size={13} /> Thay đổi ảnh
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--error)]/30 px-2.5 text-xs text-[var(--error)]"
                  >
                    <Trash2 size={13} /> Xóa
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Họ" className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
              <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Tên đệm và tên" className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại" className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
              <input type="email" value={email} disabled className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-3 font-mono text-sm text-[var(--text-muted)]" />
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
              <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Tên hiển thị" className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
            </div>

            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={2} placeholder="Giới thiệu bản thân..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm" />

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="h-10 rounded-xl border border-[var(--border)] px-4 text-sm">Hủy</button>
              <button type="submit" disabled={saving} className="cta-gradient inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-sm font-semibold text-white">
                <Save size={15} /> {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <input type={showPassword ? 'text' : 'password'} value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required placeholder="Mật khẩu hiện tại *" className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
            <input type={showPassword ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required placeholder="Mật khẩu mới *" className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
            <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} required placeholder="Xác nhận mật khẩu mới *" className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-muted)]">
              <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
              <span>Hiển thị mật khẩu</span>
            </label>
            <button type="submit" disabled={saving} className="cta-gradient h-10 w-full rounded-xl text-sm font-semibold text-white">
              {saving ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
