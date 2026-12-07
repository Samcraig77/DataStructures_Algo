import { PRACTICE_CHALLENGES_PART_1 } from './practice-challenges-part1.data';
import { PRACTICE_CHALLENGES_PART_2 } from './practice-challenges-part2.data';
import { PRACTICE_CHALLENGES_PART_3 } from './practice-challenges-part3.data';
import { PracticeChallenge } from './practice.model';

export const PRACTICE_CHALLENGES: PracticeChallenge[] = [
  ...PRACTICE_CHALLENGES_PART_1,
  ...PRACTICE_CHALLENGES_PART_2,
  ...PRACTICE_CHALLENGES_PART_3,
];

const CHALLENGE_MAP = new Map<string, PracticeChallenge>(
  PRACTICE_CHALLENGES.map((challenge) => [challenge.problemId, challenge])
);

export function getPracticeChallenge(problemId: string): PracticeChallenge | undefined {
  return CHALLENGE_MAP.get(problemId);
}
