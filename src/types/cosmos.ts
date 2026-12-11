import type { Timestamp } from 'firebase/firestore';

export type CourseCategory = 'astronomy' | 'space_physics' | 'astrochemistry';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  grade: number;
  role: 'student';
  createdAt: Timestamp | string;
  updatedAt: Timestamp | string;
}

export interface ScientificSource {
  title: string;
  organization: string;
  url: string;
}

export type LessonBlock =
  | {
      type: 'heading';
      level: 2 | 3;
      text: string;
    }
  | {
      type: 'paragraph';
      text: string;
    }
  | {
      type: 'formula';
      label: string;
      expression: string;
      explanation: string;
    }
  | {
      type: 'table';
      caption: string;
      headers: string[];
      rows: { cells: string[] }[];
    }
  | {
      type: 'image';
      src: string;
      alt: string;
      caption: string;
    }
  | {
      type: 'callout';
      title: string;
      text: string;
    };

export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  category: CourseCategory;
  categoryLabel: string;
  recommendedGrades: string;
  lessonOrder: string[];
  lessonCount: number;
  estimatedMinutes: number;
  published: boolean;
  popular: boolean;
  order: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  summary: string;
  order: number;
  durationMinutes: number;
  blocks: LessonBlock[];
  sources: ScientificSource[];
  published: boolean;
}

export interface TestItem {
  id: string;
  courseId: string;
  lessonId?: string;
  title: string;
  description: string;
  category: CourseCategory;
  recommendedGrades: string;
  questionCount: number;
  passingScorePercent: number;
  published: boolean;
}

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  testId: string;
  order: number;
  prompt: string;
  options: QuestionOption[];
  points: number;
}

export interface GradedAnswer {
  questionId: string;
  prompt: string;
  selectedOptionId: string;
  selectedOptionText: string;
  correctOptionId: string;
  correctOptionText: string;
  isCorrect: boolean;
  explanation: string;
  sourceTitle?: string;
  sourceUrl?: string;
}

export interface TestAttempt {
  id: string;
  userId: string;
  testId: string;
  courseId: string;
  testTitle: string;
  submissionKey: string;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  answers: GradedAnswer[];
  submittedAt: string;
}

export interface LessonProgress {
  userId: string;
  courseId: string;
  lessonId: string;
  completed: boolean;
  completedAt: Timestamp | string;
  updatedAt: Timestamp | string;
}
