'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  is_published: boolean;
}

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = async () => {
    const supabase = createClient();
    const { data } = await supabase.from('categories').select('*').order('sort_order');
    setItems((data ?? []) as CategoryRow[]);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from('categories').upsert(
      { slug: slug.trim(), name: name.trim(), description: description.trim(), is_published: true },
      { onConflict: 'slug' }
    );
    if (error) return toast.error(error.message);
    toast.success('Đã lưu danh mục');
    setSlug('');
    setName('');
    setDescription('');
    load();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) return toast.error(error.message);
    toast.success('Đã xóa danh mục');
    load();
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <h1 className="text-[28px] font-semibold text-[var(--text)]">Quản lý Danh mục</h1>

      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:grid-cols-4">
        <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug (VD: frontend)" required className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên danh mục" required className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Mô tả" className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm" />
        <button type="submit" className="cta-gradient inline-flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-medium text-white">
          <Plus size={15} /> Thêm danh mục
        </button>
      </form>

      <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        {items.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <div>
              <span className="font-semibold text-[var(--text)]">{c.name}</span>{' '}
              <span className="font-mono text-xs text-[var(--text-muted)]">({c.slug})</span>
              {c.description && <p className="text-xs text-[var(--text-muted)]">{c.description}</p>}
            </div>
            <button type="button" onClick={() => handleDelete(c.id)} className="text-[var(--text-muted)] hover:text-[var(--error)]">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="p-6 text-center text-sm text-[var(--text-muted)]">Chưa có danh mục nào.</p>}
      </div>
    </div>
  );
}
