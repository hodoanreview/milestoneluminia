'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit2,
  Eye,
  FileUp,
  GripVertical,
  Plus,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { TrackMeta } from '@/content/types';

export interface DbLessonRow {
  id: string;
  order_label: string;
  title: string;
  estimated_minutes: number;
  sections: unknown[] | null;
  exercise: { testCases?: unknown[] } | null;
  module_id: string | null;
}

interface LessonRowItem {
  lesson: DbLessonRow;
  trackSlug: string;
  trackTitle: string;
  moduleTitle: string;
  quizCount: number;
}

function SortableLessonRow({
  item,
  index,
  total,
  onMove,
  onDuplicate,
  onDelete,
  busyId,
}: {
  item: LessonRowItem;
  index: number;
  total: number;
  onMove: (index: number, dir: -1 | 1) => void;
  onDuplicate: (item: LessonRowItem) => void;
  onDelete: (item: LessonRowItem) => void;
  busyId: string | null;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `${item.trackSlug}::${item.lesson.id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const { lesson } = item;
  const orderText = String(index + 1).padStart(2, '0');
  const theoryCount = Array.isArray(lesson.sections) ? lesson.sections.length : 0;
  const exerciseCount = lesson.exercise ? 1 : 0;
  const testCount = Array.isArray(lesson.exercise?.testCases)
    ? lesson.exercise.testCases.length
    : 0;

  return (
    <tr ref={setNodeRef} style={style} className="hover:bg-[var(--surface-hover)]">
      <td className="px-3 py-3.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Kéo để sắp xếp"
          className="cursor-grab rounded p-1 text-[var(--text-muted)] hover:text-[var(--text)] active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </button>
      </td>
      <td className="px-3 py-3.5 font-mono text-xs font-semibold text-[var(--accent)]">
        {orderText}
      </td>
      <td className="px-3 py-3.5 font-medium text-[var(--text)]">{lesson.title}</td>
      <td className="px-3 py-3.5 text-xs text-[var(--text-muted)]">{item.trackTitle}</td>
      <td className="px-3 py-3.5 text-xs text-[var(--text-muted)]">
        {item.moduleTitle || 'Chưa phân chương'}
      </td>
      <td className="px-3 py-3.5 text-xs text-[var(--text-muted)]">
        {lesson.estimated_minutes} phút
      </td>
      <td className="px-3 py-3.5 text-center text-xs text-[var(--text)]">{theoryCount}</td>
      <td className="px-3 py-3.5 text-center text-xs text-[var(--text)]">{exerciseCount}</td>
      <td className="px-3 py-3.5 text-center text-xs text-[var(--text)]">{testCount}</td>
      <td className="px-3 py-3.5 text-center text-xs text-[var(--text)]">{item.quizCount}</td>
      <td className="px-3 py-3.5">
        <span className="rounded-md bg-[var(--bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
          VI
        </span>
      </td>
      <td className="px-3 py-3.5">
        <span className="inline-flex rounded-full bg-[var(--success)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--success)]">
          Xuất bản
        </span>
      </td>
      <td className="px-3 py-3.5">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
            title="Lên"
            className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-30"
          >
            <ArrowUp size={14} />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(index, 1)}
            title="Xuống"
            className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-30"
          >
            <ArrowDown size={14} />
          </button>
          <Link
            href={`/tracks/${item.trackSlug}/${lesson.id}`}
            target="_blank"
            title="Xem"
            className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            <Eye size={15} />
          </Link>
          <Link
            href={`/admin/lessons/${lesson.id}/edit?track=${item.trackSlug}`}
            title="Sửa"
            className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            <Edit2 size={15} />
          </Link>
          <button
            type="button"
            disabled={busyId === lesson.id}
            onClick={() => onDuplicate(item)}
            title="Nhân bản"
            className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] disabled:opacity-50"
          >
            <Copy size={15} />
          </button>
          <button
            type="button"
            disabled={busyId === lesson.id}
            onClick={() => onDelete(item)}
            title="Xóa"
            className="rounded p-1.5 text-[var(--text-muted)] hover:text-red-500 disabled:opacity-50"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export function LessonsListClient({
  initialTracks,
  initialLessons,
  quizCountMap,
}: {
  initialTracks: TrackMeta[];
  initialLessons: DbLessonRow[];
  quizCountMap: Record<string, number>;
}) {
  const router = useRouter();
  const [selectedTrackSlug, setSelectedTrackSlug] = useState<string>(
    initialTracks[0]?.slug ?? 'all',
  );
  const [moduleFilter, setModuleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);

  const initialItems = useMemo<LessonRowItem[]>(() => {
    const lessonMap = new Map(initialLessons.map((l) => [l.id, l]));
    const list: LessonRowItem[] = [];
    const seen = new Set<string>();

    for (const track of initialTracks) {
      for (const mod of track.modules) {
        for (const lid of mod.lessonIds) {
          const l = lessonMap.get(lid);
          if (l && !seen.has(lid)) {
            seen.add(lid);
            list.push({
              lesson: l,
              trackSlug: track.slug,
              trackTitle: track.title,
              moduleTitle: mod.title,
              quizCount: quizCountMap[lid] ?? 0,
            });
          }
        }
      }
    }

    list.sort((a, b) =>
      a.lesson.order_label.localeCompare(b.lesson.order_label, undefined, {
        numeric: true,
      }),
    );
    return list;
  }, [initialTracks, initialLessons, quizCountMap]);

  const [items, setItems] = useState<LessonRowItem[]>(initialItems);

  const modulesForSelectedTrack = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => {
      if (selectedTrackSlug === 'all' || i.trackSlug === selectedTrackSlug) {
        if (i.moduleTitle) set.add(i.moduleTitle);
      }
    });
    return Array.from(set);
  }, [items, selectedTrackSlug]);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      const matchTrack =
        selectedTrackSlug === 'all' || i.trackSlug === selectedTrackSlug;
      const matchModule =
        moduleFilter === 'all' || i.moduleTitle === moduleFilter;
      const matchSearch =
        !search.trim() ||
        i.lesson.title.toLowerCase().includes(search.toLowerCase()) ||
        i.lesson.id.toLowerCase().includes(search.toLowerCase());
      return matchTrack && matchModule && matchSearch;
    });
  }, [items, selectedTrackSlug, moduleFilter, search]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setItems((prev) => {
      const oldIndex = prev.findIndex(
        (i) => `${i.trackSlug}::${i.lesson.id}` === active.id,
      );
      const newIndex = prev.findIndex(
        (i) => `${i.trackSlug}::${i.lesson.id}` === over.id,
      );
      if (oldIndex === -1 || newIndex === -1) return prev;
      setOrderDirty(true);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const handleMove = (filteredIndex: number, dir: -1 | 1) => {
    const targetItem = filtered[filteredIndex];
    const swapItem = filtered[filteredIndex + dir];
    if (!targetItem || !swapItem) return;

    setItems((prev) => {
      const idxA = prev.findIndex(
        (i) =>
          i.trackSlug === targetItem.trackSlug &&
          i.lesson.id === targetItem.lesson.id,
      );
      const idxB = prev.findIndex(
        (i) =>
          i.trackSlug === swapItem.trackSlug &&
          i.lesson.id === swapItem.lesson.id,
      );
      if (idxA === -1 || idxB === -1) return prev;
      setOrderDirty(true);
      return arrayMove(prev, idxA, idxB);
    });
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    try {
      const supabase = createClient();
      const updates = filtered.map((item, idx) =>
        supabase
          .from('lessons')
          .update({
            order_label: String(idx + 1).padStart(2, '0'),
          })
          .eq('id', item.lesson.id),
      );
      await Promise.all(updates);
      setOrderDirty(false);
      toast.success('Đã lưu thứ tự bài học');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu thứ tự');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDuplicate = async (item: LessonRowItem) => {
    setBusyId(item.lesson.id);
    try {
      const supabase = createClient();
      const newId = `${item.lesson.id}-copy-${Date.now().toString().slice(-4)}`;
      const { error } = await supabase.from('lessons').insert({
        id: newId,
        module_id: item.lesson.module_id,
        title: `${item.lesson.title} Bản sao`,
        order_label: String(filtered.length + 1).padStart(2, '0'),
        estimated_minutes: item.lesson.estimated_minutes,
        sections: item.lesson.sections ?? [],
        exercise: item.lesson.exercise ?? null,
      });
      if (error) throw error;
      toast.success('Đã nhân bản bài học');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi nhân bản bài học');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: LessonRowItem) => {
    if (!window.confirm(`Xác nhận xóa bài học "${item.lesson.title}"?`)) return;
    setBusyId(item.lesson.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('lessons')
        .delete()
        .eq('id', item.lesson.id);
      if (error) throw error;
      setItems((prev) =>
        prev.filter(
          (i) =>
            !(i.trackSlug === item.trackSlug && i.lesson.id === item.lesson.id),
        ),
      );
      toast.success('Đã xóa bài học');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi xóa bài học');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[var(--text)]">Bài học</h1>
        <div className="flex flex-wrap items-center gap-3">
          {orderDirty && (
            <button
              type="button"
              disabled={savingOrder}
              onClick={handleSaveOrder}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/10 px-4 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/20"
            >
              <Save size={16} />
              {savingOrder ? 'Đang lưu...' : 'Lưu thứ tự'}
            </button>
          )}
          <Link
            href="/admin/lessons/import"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            <FileUp size={16} />
            Nhập bài học
          </Link>
          <Link
            href="/admin/lessons/create"
            className="cta-gradient inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-sm"
          >
            <Plus size={18} />
            Tạo bài học
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card-cute grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-3">
        <select
          value={selectedTrackSlug}
          onChange={(e) => {
            setSelectedTrackSlug(e.target.value);
            setModuleFilter('all');
          }}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="all">Tất cả khóa học</option>
          {initialTracks.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.title}
            </option>
          ))}
        </select>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="all">Tất cả chương</option>
          {modulesForSelectedTrack.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm bài học"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pr-4 pl-10 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="card-cute overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="border-b border-[var(--border)] text-xs font-semibold text-[var(--text-muted)]">
              <tr>
                <th className="w-10 px-3 py-4"></th>
                <th className="px-3 py-4">Thứ tự</th>
                <th className="px-3 py-4">Tiêu đề</th>
                <th className="px-3 py-4">Khóa học</th>
                <th className="px-3 py-4">Chương</th>
                <th className="px-3 py-4">Thời lượng</th>
                <th className="px-3 py-4 text-center">Lý thuyết</th>
                <th className="px-3 py-4 text-center">Bài tập</th>
                <th className="px-3 py-4 text-center">Test Case</th>
                <th className="px-3 py-4 text-center">Quiz</th>
                <th className="px-3 py-4">Bản dịch</th>
                <th className="px-3 py-4">Trạng thái</th>
                <th className="px-3 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <SortableContext
              items={filtered.map((i) => `${i.trackSlug}::${i.lesson.id}`)}
              strategy={verticalListSortingStrategy}
            >
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={13}
                      className="px-5 py-10 text-center text-[var(--text-muted)]"
                    >
                      Không có bài học nào.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => (
                    <SortableLessonRow
                      key={`${item.trackSlug}::${item.lesson.id}`}
                      item={item}
                      index={idx}
                      total={filtered.length}
                      onMove={handleMove}
                      onDuplicate={handleDuplicate}
                      onDelete={handleDelete}
                      busyId={busyId}
                    />
                  ))
                )}
              </tbody>
            </SortableContext>
          </table>
        </DndContext>
      </div>
    </div>
  );
}
