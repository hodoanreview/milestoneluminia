'use client';

import { useState } from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

export default function AdminMediaPage() {
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const supabase = createClient();
      const path = `uploads/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('media').upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from('media').getPublicUrl(path);
      setUploadedUrls((prev) => [data.publicUrl, ...prev]);
      toast.success('Đã tải ảnh lên Supabase Storage');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi upload (cần tạo bucket "media" public trên Supabase)');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold text-[var(--text)]">Thư viện Media</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Upload ảnh banner, icon lên Supabase Storage (bucket: media).</p>
        </div>
        <label className="cta-gradient inline-flex h-10 cursor-pointer items-center gap-2 rounded-2xl px-4 text-sm font-medium text-white">
          <Upload size={15} />
          <span>{uploading ? 'Đang tải...' : 'Tải ảnh lên'}</span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      {uploadedUrls.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-muted)]">
          <ImageIcon size={28} className="mb-2 opacity-60" />
          <span>Chưa có ảnh mới tải lên trong phiên này.</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {uploadedUrls.map((url) => (
            <div key={url} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2">
              <img src={url} alt="" className="h-32 w-full rounded-xl object-cover" />
              <p className="mt-2 truncate font-mono text-[11px] text-[var(--text-muted)]">{url}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
