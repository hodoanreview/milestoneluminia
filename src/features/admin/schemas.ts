import { z } from 'zod';

export const trackSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  description: z.string().default(''),
  default_practice_mode: z.enum(['ts-sandbox', 'reading-quiz']).default('ts-sandbox'),
  category_slug: z.string().nullable().optional(),
  difficulty: z.string().default('beginner'),
  duration_label: z.string().default('30 ngày'),
  cover_url: z.string().default(''),
  is_published: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export const moduleSchema = z.object({
  id: z.string().uuid().optional(),
  track_id: z.string().uuid(),
  title: z.string().min(2),
  goal: z.string().default(''),
  sort_order: z.number().int().default(0),
});

export const lessonSchema = z.object({
  id: z.string().uuid().optional(),
  track_id: z.string().uuid(),
  module_id: z.string().uuid(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  order_label: z.string().min(1),
  title: z.string().min(2),
  estimated_minutes: z.number().int().min(1).max(300).default(20),
  practice_mode: z.enum(['ts-sandbox', 'reading-quiz']).nullable().optional(),
  objectives: z.array(z.string()).default([]),
  sections: z.array(z.any()).default([]),
  exercise: z.any().nullable().optional(),
  summary: z.array(z.string()).default([]),
  is_published: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export const quizQuestionSchema = z.object({
  id: z.string().uuid().optional(),
  lesson_id: z.string().uuid(),
  question: z.string().min(2),
  options: z.array(z.object({ id: z.string(), text: z.string() })).min(2),
  correct_option_id: z.string().min(1),
  explanation: z.string().default(''),
  topic: z.string().default(''),
  sort_order: z.number().int().default(0),
});
