export type AlgorithmApproach = 'optimal' | 'brute';

export interface PredictionPrompt {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type PointerColor = 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';

export interface PointerMarker {
  name: string;
  index: number;
  color: PointerColor;
}

export type ArrayCellState =
  | 'default'
  | 'active'
  | 'comparing'
  | 'found'
  | 'discarded'
  | 'in-window'
  | 'best';

export interface ArrayCellItem {
  value: string | number;
  state: ArrayCellState;
  sublabel?: string;
}

export interface AuxMetric {
  label: string;
  value: string;
  changed?: boolean;
}

export interface ArrayPointersState {
  kind: 'array-pointers';
  items: ArrayCellItem[];
  pointers: PointerMarker[];
  window?: {
    start: number;
    end: number;
    label?: string;
  };
  auxMap?: {
    title: string;
    entries: { key: string; value: string; highlight?: boolean }[];
  };
  auxMetrics?: AuxMetric[];
  resultBanner?: string;
}

export interface StackInputItem {
  value: string | number;
  index: number;
  state: 'pending' | 'current' | 'processed' | 'matched' | 'error';
}

export interface StackElementItem {
  value: string;
  label?: string;
  state: 'default' | 'top' | 'pushing' | 'popping' | 'matched';
}

export interface StackQueueState {
  kind: 'stack-queue';
  inputItems: StackInputItem[];
  currentIndex: number;
  stackTitle?: string;
  stack: StackElementItem[];
  secondaryStack?: {
    title: string;
    items: {
      value: string;
      label?: string;
      state?: 'default' | 'top' | 'pushing' | 'popping';
    }[];
  };
  outputItems?: {
    index: number;
    value: string | number;
    highlight?: boolean;
  }[];
  auxMetrics?: AuxMetric[];
  resultBanner?: string;
}

export interface LinkedListNodeItem {
  id: string;
  value: string | number;
  nextId: string | null;
  state: 'default' | 'active' | 'visited' | 'found' | 'removed' | 'dummy';
  row?: 0 | 1;
}

export interface LinkedListPointer {
  name: string;
  nodeId: string | null;
  color: PointerColor;
}

export interface LinkedListState {
  kind: 'linked-list';
  nodes: LinkedListNodeItem[];
  pointers: LinkedListPointer[];
  rowLabels?: [string, string?];
  auxMetrics?: AuxMetric[];
  resultBanner?: string;
}

export interface TreeHeapNode {
  id: string;
  value: string | number;
  x: number;
  y: number;
  leftId?: string | null;
  rightId?: string | null;
  state: 'default' | 'active' | 'visited' | 'found' | 'error' | 'swapped';
  sublabel?: string;
}

export interface TreeHeapState {
  kind: 'tree-heap';
  nodes: TreeHeapNode[];
  panel?: {
    title: string;
    items: { value: string; highlight?: boolean }[];
  };
  auxMap?: {
    title: string;
    entries: { key: string; value: string; highlight?: boolean }[];
  };
  auxMetrics?: AuxMetric[];
  resultBanner?: string;
}

export type GridCellState =
  | 'default'
  | 'water'
  | 'land'
  | 'active'
  | 'visited'
  | 'found'
  | 'rotten'
  | 'fresh'
  | 'path'
  | 'blocked';

export interface GridGraphState {
  kind: 'grid-graph';
  grid?: {
    cells: { value: string | number; state: GridCellState }[][];
    rowLabels?: string[];
    colLabels?: string[];
  };
  graph?: {
    directed: boolean;
    nodes: {
      id: string;
      label: string;
      x: number;
      y: number;
      state: 'default' | 'active' | 'visited' | 'queued' | 'found' | 'cycle';
      badge?: string;
    }[];
    edges: {
      from: string;
      to: string;
      state?: 'default' | 'active' | 'traversed';
    }[];
  };
  frontier?: {
    title: string;
    items: string[];
  };
  auxMap?: {
    title: string;
    entries: { key: string; value: string; highlight?: boolean }[];
  };
  auxMetrics?: AuxMetric[];
  resultBanner?: string;
}

export type DpCellState = 'default' | 'active' | 'dependency' | 'computed' | 'found';

export interface DpTableState {
  kind: 'dp-table';
  colHeaders: string[];
  rows: {
    label?: string;
    cells: { value: string | number; state: DpCellState }[];
  }[];
  formula?: string;
  auxMetrics?: AuxMetric[];
  resultBanner?: string;
}

export type TraceState =
  | ArrayPointersState
  | StackQueueState
  | LinkedListState
  | TreeHeapState
  | GridGraphState
  | DpTableState;

export interface AlgorithmStep {
  index: number;
  activeLine: number;
  narration: string;
  invariant?: string;
  operationCount: number;
  variables: Record<string, string | number | boolean | null>;
  changedVariables?: string[];
  state: TraceState;
  prediction?: PredictionPrompt;
}

export interface AlgorithmTrace {
  problemId: string;
  approach: AlgorithmApproach;
  inputSummary: string;
  steps: AlgorithmStep[];
  finalOutput: string;
}

export type ParseInputResult =
  | { ok: true; input: Record<string, unknown> }
  | { ok: false; error: string };

export interface TraceRegistration {
  generate: (input: Record<string, unknown>, approach: AlgorithmApproach) => AlgorithmTrace;
  formatInput: (input: Record<string, unknown>) => string;
  parseInput: (raw: string) => ParseInputResult;
  inputHint: string;
}
