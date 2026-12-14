'use client';

import { useEffect, useState } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Eye, EyeOff, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

interface PageBlock {
  id: string;
  label: string;
  enabled: boolean;
}

function SortableBlock({
  block,
  onToggle,
}: {
  block: PageBlock;
  onToggle: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
    >
      <div className="flex items-center gap-3">
        <button type="button" {...attributes} {...listeners} className="cursor-grab text-[var(--text-muted)]">
          <GripVertical size={18} />
        </button>
        <span className="text-sm font-semibold text-[var(--text)]">{block.label}</span>
        <span className="font-mono text-xs text-[var(--text-muted)]">{block.id}</span>
      </div>
      <button
        type="button"
        onClick={() => onToggle(block.id)}
        className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        {block.enabled ? <Eye size={16} /> : <EyeOff size={16} />}
      </button>
    </div>
  );
}

export default function AdminPagesBuilder() {
  const [blocks, setBlocks] = useState<PageBlock[]>([
    { id: 'hero', label: 'Hero Banner', enabled: true },
    { id: 'continue_learning', label: 'Tiếp tục học tập', enabled: true },
    { id: 'featured_courses', label: 'Khóa học nổi bật', enabled: true },
    { id: 'statistics', label: 'Thống kê học tập', enabled: true },
    { id: 'achievements', label: 'Thành tích', enabled: true },
  ]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('page_blocks')
      .select('id, label, enabled')
      .eq('page_slug', 'home')
      .order('sort_order')
      .then(({ data }) => {
        if (data && data.length > 0) setBlocks(data as PageBlock[]);
      });
  }, []);

  const persistBlocks = async (next: PageBlock[]) => {
    const supabase = createClient();
    const rows = next.map((b, idx) => ({
      id: b.id,
      page_slug: 'home',
      label: b.label,
      enabled: b.enabled,
      sort_order: idx,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase.from('page_blocks').upsert(rows, { onConflict: 'id' });
    if (error) toast.error(error.message);
    else toast.success('Đã lưu bố cục vào Supabase');
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setBlocks((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        const next = arrayMove(items, oldIndex, newIndex);
        persistBlocks(next);
        return next;
      });
    }
  };

  const toggleBlock = (id: string) => {
    setBlocks((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b));
      persistBlocks(next);
      return next;
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-[28px] font-semibold text-[var(--text)]">Page Builder (Kéo thả bố cục)</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Kéo thả để sắp xếp thứ tự hiển thị các khối trên trang chủ.</p>
      </div>

      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {blocks.map((b) => (
              <SortableBlock key={b.id} block={b} onToggle={toggleBlock} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
