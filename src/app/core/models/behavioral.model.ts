import { Company } from './problem.model';

export type BehavioralTheme =
  | 'Ownership'
  | 'Customer Obsession'
  | 'Dive Deep'
  | 'Ambiguity'
  | 'Growth Mindset'
  | 'Disagreement & Feedback'
  | 'Failure & Learning'
  | 'Delivery & Prioritization';

export const STAR_THEMES: BehavioralTheme[] = [
  'Ownership',
  'Customer Obsession',
  'Dive Deep',
  'Ambiguity',
  'Growth Mindset',
  'Disagreement & Feedback',
  'Failure & Learning',
  'Delivery & Prioritization',
];

export interface BehavioralRubricItem {
  company: Company;
  pillarName: string;
  focus: string;
  juniorTips: string[];
  redFlags: string[];
}

export interface BehavioralQuestion {
  id: string;
  company: Company;
  principle: string;
  theme: BehavioralTheme;
  prompt: string;
  whatTheyTest: string;
  followUps: string[];
  strongSignals: string[];
}

export interface StarStory {
  id: string;
  title: string;
  projectContext: string;
  themes: BehavioralTheme[];
  situation: string;
  task: string;
  action: string;
  result: string;
  learning: string;
  isSample?: boolean;
  updatedAt: string;
}

export type BehavioralPracticeStatus = 'not-started' | 'story-linked' | 'practiced';

export interface BehavioralQuestionProgress {
  questionId: string;
  linkedStoryId: string | null;
  status: BehavioralPracticeStatus;
  checkedRubric: string[];
  lastPracticedAt: string | null;
}
