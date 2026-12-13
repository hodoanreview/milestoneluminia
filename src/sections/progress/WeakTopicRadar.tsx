'use client';

import { Lesson } from '@/content/types';
import { LearningStoreData } from '@/features/storage';

interface WeakTopicRadarProps {
  store: LearningStoreData | null;
  lessonsByTrack: Record<string, Record<string, Lesson>>;
}

export function WeakTopicRadar({ store, lessonsByTrack }: WeakTopicRadarProps) {
  if (!store || store.quizAttempts.length === 0) return null;

  const stats: Record<string, { total: number; wrong: number }> = {};

  for (const attempt of store.quizAttempts) {
    const lesson = lessonsByTrack[attempt.track_slug]?.[attempt.lesson_id];
    if (!lesson) continue;
    for (const q of lesson.quiz) {
      const topic = lesson.title;
      if (!stats[topic]) stats[topic] = { total: 0, wrong: 0 };
      stats[topic].total += 1;
      if (attempt.answers[q.id] !== q.correctIndex) {
        stats[topic].wrong += 1;
      }
    }
  }

  const weakTopics = Object.entries(stats)
    .map(([topic, s]) => ({
      topic,
      accuracy: Math.round(((s.total - s.wrong) / s.total) * 100),
      total: s.total,
    }))
    .filter((t) => t.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);

  if (weakTopics.length === 0) return null;

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
      <h2 className="text-base font-semibold text-[var(--text)]">Chủ đề cần ôn kỹ</h2>
      <div className="mt-3 space-y-2.5">
        {weakTopics.map((item) => (
          <div key={item.topic} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="truncate text-[var(--text-body)]">{item.topic}</span>
              <span className="font-mono text-[var(--warning)] tabular-nums">
                {item.accuracy}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
              <div
                className="h-full bg-[var(--warning)]"
                style={{ width: `${item.accuracy}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
