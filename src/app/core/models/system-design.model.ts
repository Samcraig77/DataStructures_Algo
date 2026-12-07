import { Company } from './problem.model';
import { PredictionPrompt } from './trace.model';

export type SystemDesignTier = 'Foundational' | 'Core Junior' | 'Stretch';

export type SystemDesignMastery = 'unseen' | 'explored' | 'can-sketch' | 'interview-ready';

export type ArchNodeKind =
  | 'client'
  | 'cdn'
  | 'lb'
  | 'service'
  | 'cache'
  | 'db'
  | 'queue'
  | 'worker'
  | 'storage';

export interface ArchNode {
  id: string;
  label: string;
  sublabel?: string;
  kind: ArchNodeKind;
  x: number;
  y: number;
}

export interface ArchEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface RequestFlowStep {
  activeNodeIds: string[];
  activeEdgeIds: string[];
  title: string;
  narration: string;
  latencyNote?: string;
  bottleneckNote?: string;
  prediction?: PredictionPrompt;
}

export interface ScaleStage {
  id: 'mvp' | 'growth' | 'scale';
  label: string;
  trafficBadge: string;
  bottleneckSolved: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  flowSteps: RequestFlowStep[];
}

export interface TradeOffComparison {
  topic: string;
  optionA: { name: string; pros: string; cons: string };
  optionB: { name: string; pros: string; cons: string };
  juniorRuleOfThumb: string;
}

export interface SystemDesignTopic {
  id: string;
  title: string;
  companies: Company[];
  tier: SystemDesignTier;
  summary: string;
  whyCompaniesAsk: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  capacityEstimate: string[];
  apiEndpoints: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'WS';
    path: string;
    purpose: string;
  }[];
  dataModel: {
    entity: string;
    fields: string;
    storeType: string;
  }[];
  stages: ScaleStage[];
  tradeOffs: TradeOffComparison[];
  followUpProbes: { title: string; body: string }[];
  checklist: string[];
}

export interface SystemDesignProgress {
  topicId: string;
  mastery: SystemDesignMastery;
  notes: string;
  checkedItems: string[];
  predictionsCorrect: number;
  predictionsTotal: number;
  lastStudiedAt: string | null;
}

export const SD_MASTERY_LABELS: Record<SystemDesignMastery, string> = {
  unseen: 'Unseen',
  explored: 'Explored',
  'can-sketch': 'Can Sketch',
  'interview-ready': 'Interview Ready',
};
