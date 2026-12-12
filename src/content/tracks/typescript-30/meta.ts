
import { TrackMeta, Lesson } from '@/content/types';
import {
  day01, day02, day03, day04, day05, day06, day07, day08,
  day09, day10, day11, day12, day13, day14,
  day15, day16, day17, day18, day19, day20, day21, day22, day23, day24,
  day25, day26, day27, day28, day29, day30,
} from './lessons';

export const typescript30Meta: TrackMeta = {
  slug: 'typescript-30',
  title: 'TypeScript 30 Ngày',
  shortDescription:
    'Lộ trình từ nền tảng JavaScript đến TypeScript ứng dụng thực tế.',
  defaultPracticeMode: 'ts-sandbox',

  modules: [
    {
      id: 'week-1',
      title: 'TUẦN 1 · NỀN TẢNG JAVASCRIPT',
      lessonIds: [
        'day-01', 'day-02', 'day-03', 'day-04',
        'day-05', 'day-06', 'day-07', 'day-08',
      ],
    },
    {
      id: 'week-2',
      title: 'TUẦN 2 · TYPESCRIPT CƠ BẢN',
      lessonIds: [
        'day-09', 'day-10', 'day-11',
        'day-12', 'day-13', 'day-14',
      ],
    },
    {
      id: 'week-3',
      title: 'TUẦN 3 · TYPESCRIPT NÂNG CAO',
      lessonIds: [
        'day-15', 'day-16', 'day-17', 'day-18',
        'day-19', 'day-20', 'day-21', 'day-22',
        'day-23', 'day-24',
      ],
    },
    {
      id: 'week-4',
      title: 'TUẦN 4 · THỰC HÀNH DỰ ÁN',
      lessonIds: [
        'day-25', 'day-26', 'day-27',
        'day-28', 'day-29', 'day-30',
      ],
    },
  ],
};

export const typescript30Lessons: Record<string, Lesson> = {
  'day-01': day01,
  'day-02': day02,
  'day-03': day03,
  'day-04': day04,
  'day-05': day05,
  'day-06': day06,
  'day-07': day07,
  'day-08': day08,

  'day-09': day09,
  'day-10': day10,
  'day-11': day11,
  'day-12': day12,
  'day-13': day13,
  'day-14': day14,

  'day-15': day15,
  'day-16': day16,
  'day-17': day17,
  'day-18': day18,
  'day-19': day19,
  'day-20': day20,
  'day-21': day21,
  'day-22': day22,
  'day-23': day23,
  'day-24': day24,

  'day-25': day25,
  'day-26': day26,
  'day-27': day27,
  'day-28': day28,
  'day-29': day29,
  'day-30': day30,
};
