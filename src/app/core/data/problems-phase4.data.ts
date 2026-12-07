import { Problem } from '../models/problem.model';
import { PHASE4_PART1_SEEDS, makePhase4Problem } from './problems-phase4-part1.data';
import { PHASE4_PART2_SEEDS } from './problems-phase4-part2.data';

export const PHASE4_PROBLEMS: Problem[] = [
  ...PHASE4_PART1_SEEDS,
  ...PHASE4_PART2_SEEDS,
].map(makePhase4Problem);
