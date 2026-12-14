'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ImagePlus, Save, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { TrackMeta } from '@/content/types';

interface CategoryOption {
  slug: string;
  name: string;
}

interface CourseFormClientProps {
  mode: 'create' | 'edit';
  initialTrack?: TrackMeta;
  initialExtra?: {
    category_slug: string | null;
    difficulty: string | null;
    duration_label: string | null;
    is_published: boolean | null;
  };
  categories: CategoryOption[];
}

export function CourseFormClient({
  mode,
  initialTrack,
  initialExtra,
  categories,
}: CourseFormClientProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTrack?.title ?? '');
  const [slug, setSlug] = useState(initialTrack?.slug ?? '');
  const [categorySlug, setCategorySlug] = useState(
    initialExtra?.category_slug ?? '',
  );
  const [difficulty, setDifficulty] = useState(
    initialExtra?.difficulty ?? 'Cơ bản',
  );
  const [durationLabel, setDurationLabel] = useState(
    initialExtra?.duration_label ?? '30 ngày',
  );
  const [practiceMode, setPracticeMode] = useState<string>(
    initialTrack?.defaultPracticeMode ?? 'ts-sandbox',
  );
  const [description, setDescription] = useState(
    initialTrack?.shortDescription ?? '',
  );
  const [coverImage, setCoverImage] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [isPublished, setIsPublished] = useState(
    initialExtra?.is_published !== false,
  );
  const [saving, setSaving] = useState(false);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn file hình ảnh');
      return;
    }
    setUploadingCover(true);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop() || 'png';
      const filePath = `covers/${slug || 'course'}-${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('media')
        .upload(filePath, file, { upsert: true });
      if (uploadErr) throw uploadErr;

      const { data } = supabase.storage.from('media').getPublicUrl(filePath);
      setCoverImage(data.publicUrl);
      toast.success('Đã tải ảnh bìa lên Supabase Storage');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi tải ảnh lên');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (mode === 'create' && !initialTrack) {
      const autoSlug = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      setSlug(autoSlug);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug.trim() || !title.trim()) {
      toast.error('Vui lòng nhập tên khóa học và slug');
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        slug: slug.trim(),
        title: title.trim(),
        description: description.trim(),
        difficulty,
        duration_label: durationLabel.trim(),
        category_slug: categorySlug || null,
        practice_mode: practiceMode,
        is_published: isPublished,
      };

      const { error } = await supabase
        .from('tracks')
        .upsert(payload, { onConflict: 'slug' });

      if (error) throw error;
      toast.success(mode === 'create' ? 'Đã tạo khóa học mới' : 'Đã cập nhật khóa học');
      router.push('/admin/courses');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu khóa học');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/courses"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text)]">
          {mode === 'create' ? 'Tạo khóa học' : 'Chỉnh sửa khóa học'}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="card-cute rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left column */}
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Tên khóa học
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="TypeScript 30 Ngày"
                required
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                disabled={mode === 'edit'}
                placeholder="typescript-30"
                required
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 font-mono text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Danh mục
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="">Chọn danh mục</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Cấp độ
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="Cơ bản">Cơ bản</option>
                <option value="Trung bình">Trung bình</option>
                <option value="Nâng cao">Nâng cao</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Thời lượng
              </label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="30 ngày"
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Chế độ thực hành
              </label>
              <select
                value={practiceMode}
                onChange={(e) => setPracticeMode(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="ts-sandbox">TypeScript Sandbox</option>
                <option value="js-sandbox">JavaScript Sandbox</option>
                <option value="python-runtime">Python Runtime</option>
                <option value="web-preview">HTML CSS Preview</option>
                <option value="sql-sandbox">SQL Sandbox</option>
                <option value="react-sandbox">React Sandbox</option>
              </select>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Ảnh bìa
              </label>
              {coverImage ? (
                <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
                  <img
                    src={coverImage}
                    alt="Ảnh bìa khóa học"
                    className="h-44 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="absolute top-3 right-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-black/60 px-3 text-xs font-medium text-white hover:bg-black/80"
                  >
                    <Trash2 size={14} />
                    Xóa ảnh
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--bg)] p-8 text-center transition-colors hover:border-[var(--accent)]">
                  {uploadingCover ? (
                    <span className="text-sm font-medium text-[var(--accent)]">
                      Đang tải ảnh lên...
                    </span>
                  ) : (
                    <>
                      <Upload size={28} className="mb-2 text-[var(--accent)]" />
                      <span className="text-sm font-medium text-[var(--text)]">
                        Chọn ảnh từ máy tính
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingCover}
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Mô tả
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nhập mô tả khóa học"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                Trạng thái
              </label>
              <select
                value={isPublished ? 'published' : 'draft'}
                onChange={(e) => setIsPublished(e.target.value === 'published')}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="draft">Bản nháp</option>
                <option value="published">Xuất bản</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-end gap-3 border-t border-[var(--border)] pt-6">
          <Link
            href="/admin/courses"
            className="inline-flex h-11 items-center rounded-xl border border-[var(--border)] px-5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="cta-gradient inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? 'Đang lưu...' : 'Lưu khóa học'}
          </button>
        </div>
      </form>
    </div>
  );
}
