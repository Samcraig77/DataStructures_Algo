export type PracticeLanguage = 'javascript' | 'typescript' | 'python';

export type DsHelperKey =
  | 'none'
  | 'linked-list'
  | 'binary-tree'
  | 'graph'
  | 'min-heap'
  | 'stack-queue';

export type ArgAdapter =
  | 'json'
  | 'list'
  | 'cyclic-list'
  | 'tree'
  | 'tree-find-in-arg0'
  | 'graph';

export type ResultAdapter =
  | 'json'
  | 'unordered-array'
  | 'list'
  | 'tree'
  | 'tree-val'
  | 'graph-clone';

export interface PracticeTestCase {
  name: string;
  inputDisplay: string;
  expectedDisplay: string;
  args: unknown[];
  expected: unknown;
}

export interface PracticeChallenge {
  problemId: string;
  entryName: string;
  runnerKind: 'function' | 'class-ops';
  dsHelperKey: DsHelperKey;
  argAdapters?: ArgAdapter[];
  resultAdapter?: ResultAdapter;
  relatedDsGuideId: string;
  relatedAlgoGuideId: string;
  dataStructureCreationNote: string;
  starterBlank: Record<PracticeLanguage, string>;
  starterGuided: Record<PracticeLanguage, string>;
  referenceSolution: Record<PracticeLanguage, string>;
  testCases: PracticeTestCase[];
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
}

export interface CodeRunResult {
  ok: boolean;
  passedCount: number;
  totalCount: number;
  compileError?: string;
  timedOut?: boolean;
  durationMs: number;
  logs: string[];
  results: TestCaseResult[];
}
