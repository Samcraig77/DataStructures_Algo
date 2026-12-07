export type Company = 'Google' | 'Microsoft' | 'Amazon';

export type Difficulty = 'Easy' | 'Medium';

export type DsaPattern =
  | 'Two Pointers'
  | 'Sliding Window'
  | 'Hash Map'
  | 'Binary Search'
  | 'Stack'
  | 'Monotonic Stack'
  | 'Linked List'
  | 'Binary Tree'
  | 'Heap'
  | 'Graph / Grid'
  | 'Dynamic Programming'
  | 'Intervals';

export type VisualizerKind =
  | 'array-pointers'
  | 'stack-queue'
  | 'linked-list'
  | 'tree-heap'
  | 'grid-graph'
  | 'dp-table';

export type CodeLanguage = 'pseudocode' | 'typescript' | 'javascript' | 'python';

export interface CodeApproaches {
  brute?: string[];
  optimal: string[];
}

export interface InputPreset {
  id: string;
  label: string;
  category: 'standard' | 'edge-case' | 'interview';
  description: string;
  input: Record<string, unknown>;
}

export interface ProgressiveHint {
  title: string;
  body: string;
}

export interface ComplexitySpec {
  time: string;
  space: string;
  explanation: string;
}

export interface Problem {
  id: string;
  title: string;
  companies: Company[];
  difficulty: Difficulty;
  pattern: DsaPattern;
  visualizer: VisualizerKind;
  visualizerReady: boolean;
  summary: string;
  whyCompaniesAsk: string;
  constraints: string[];
  presets: InputPreset[];
  hints: ProgressiveHint[];
  edgeCasesChecklist: string[];
  complexity: {
    brute?: ComplexitySpec;
    optimal: ComplexitySpec;
  };
  code: Partial<Record<CodeLanguage, CodeApproaches>>;
  hasBruteTrace?: boolean;
}
