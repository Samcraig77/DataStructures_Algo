import { DsaPattern } from './problem.model';

export type MasteryLevel =
  | 'unseen'
  | 'visualized'
  | 'guided'
  | 'solved-solo'
  | 'can-explain';

export interface UnderstandingReflection {
  identifiedPattern: DsaPattern | '';
  intuitionNotes: string;
  invariantNotes: string;
  complexityTime: string;
  complexitySpace: string;
  checkedEdgeCases: string[];
}

export interface ProblemProgress {
  problemId: string;
  mastery: MasteryLevel;
  confidence: 1 | 2 | 3 | 4 | 5 | null;
  reviewCount: number;
  lastStudiedAt: string | null;
  nextReviewAt: string | null;
  predictionsCorrect: number;
  predictionsTotal: number;
  reflection: UnderstandingReflection;
}

export interface StudyExportPayload {
  version: 1;
  exportedAt: string;
  progress: Record<string, ProblemProgress>;
}

export const MASTERY_LABELS: Record<MasteryLevel, string> = {
  unseen: 'Unseen',
  visualized: 'Visualized',
  guided: 'Guided',
  'solved-solo': 'Solved Solo',
  'can-explain': 'Can Explain',
};
