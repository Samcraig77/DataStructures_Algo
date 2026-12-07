import { Problem } from '../models/problem.model';
import { PHASE3_ARRAY_PROBLEMS } from './problems-phase3-arrays.data';
import { PHASE3_STACK_PROBLEMS } from './problems-phase3-stacks.data';
import { PHASE4_PROBLEMS } from './problems-phase4.data';

export const CURATED_PROBLEMS: Problem[] = [
  ...PHASE3_ARRAY_PROBLEMS,
  ...PHASE3_STACK_PROBLEMS,
  ...PHASE4_PROBLEMS,
];
