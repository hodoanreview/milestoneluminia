export type Locale = 'vi' | 'en' | 'ja';

export const LOCALES: { code: Locale; label: string; native: string }[] = [
  { code: 'vi', label: 'VI', native: 'Tiếng Việt' },
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'ja', label: 'JA', native: '日本語' },
];

export const UI_MESSAGES: Record<Locale, Record<string, string>> = {
  vi: {
    'nav.home': 'Tổng quan',
    'nav.explore': 'Khám phá',
    'nav.progress': 'Tiến độ',
    'nav.notes': 'Ghi chú',
  },
  en: {
    'nav.home': 'Overview',
    'nav.explore': 'Explore',
    'nav.progress': 'Progress',
    'nav.notes': 'Notes',
  },
  ja: {
    'nav.home': '概要',
    'nav.explore': 'コース',
    'nav.progress': '進捗',
    'nav.notes': 'ノート',
  },
};
