export type FoundationLanguage = 'typescript' | 'javascript' | 'python';

export interface DataStructureGuide {
  id: string;
  name: string;
  tagline: string;
  definition: string;
  mentalModel: string;
  whenToUse: string[];
  complexity: {
    access: string;
    search: string;
    insert: string;
    delete: string;
    space: string;
  };
  howToCreateSteps: string[];
  code: Record<FoundationLanguage, string>;
  relatedProblemIds: string[];
}

export interface AlgorithmGuide {
  id: string;
  name: string;
  pattern: string;
  definition: string;
  recognitionCues: string[];
  invariant: string;
  dataStructureCreation: string;
  complexity: {
    time: string;
    space: string;
  };
  code: Record<FoundationLanguage, string>;
  relatedProblemIds: string[];
}
