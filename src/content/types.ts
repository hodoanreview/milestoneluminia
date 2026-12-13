export type PracticeMode = 'ts-sandbox' | 'reading-quiz';

export interface TrackModule {
  id: string;
  title: string;
  lessonIds: string[];
}

export interface TrackMeta {
  slug: string;
  title: string;
  shortDescription: string;
  defaultPracticeMode: PracticeMode;
  modules: TrackModule[];
}

export interface LessonSection {
  id: string;
  title: string;
  content: string;
  codeExample?: string;
  explanation?: string;
  goodBadExample?: {
    good: string;
    bad: string;
    note?: string;
  };
}

export interface TestCase {
  id: string;
  description: string;
  /** JS expression or assertion code appended after user's transpiled code */
  assertion: string;
}

export interface CodingExercise {
  title: string;
  instructions: string;
  starterCode: string;
  solutionCode?: string;
  hints: string[];
  testCases: TestCase[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  orderLabel: string;
  title: string;
  estimatedMinutes: number;
  practiceMode?: PracticeMode;
  allowQuickMark?: boolean;
  objectives: string[];
  sections: LessonSection[];
  exercise?: CodingExercise;
  quiz: QuizQuestion[];
  summary: string[];
}
