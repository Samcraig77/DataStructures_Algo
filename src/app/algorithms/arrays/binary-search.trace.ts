import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayAndTarget } from '../trace-helpers';

function generateBinarySearch(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const rawNums = (input['nums'] as number[]) ?? [-1, 0, 3, 5, 9, 12];
  const nums = [...rawNums].sort((a, b) => a - b);
  const target = (input['target'] as number) ?? 9;
  const builder = new TraceBuilder();
  const summary = `nums = [${nums.join(', ')}], target = ${target}`;

  let l = 0;
  let r = nums.length - 1;
  let ops = 0;

  builder.push({
    activeLine: 1,
    narration: `Initialize inclusive search interval [L=${l}..R=${r}] looking for ${target}.`,
    invariant: 'If target exists, it MUST lie inside [L..R].',
    operationCount: ops,
    variables: { l, r, mid: null, target },
    state: {
      kind: 'array-pointers',
      items: nums.map((v) => ({ value: v, state: 'default' })),
      pointers: [
        { name: 'L', index: l, color: 'emerald' },
        { name: 'R', index: r, color: 'amber' },
      ],
      window: { start: l, end: r, label: 'search space' },
      auxMetrics: [{ label: 'Target', value: String(target) }],
    },
  });

  while (l <= r) {
    ops++;
    const mid = l + Math.floor((r - l) / 2);
    const val = nums[mid];
    const isHit = val === target;
    const goRight = val < target;

    const prediction =
      ops === 1 && !isHit
        ? {
            question: `nums[mid] = ${val} vs target = ${target}. Which half can we safely discard?`,
            options: [
              goRight
                ? `Discard left half [${l}..${mid}] and set L = ${mid + 1}`
                : `Discard right half [${mid}..${r}] and set R = ${mid - 1}`,
              goRight
                ? `Discard right half and set R = ${mid - 1}`
                : `Discard left half and set L = ${mid + 1}`,
              'Return -1 immediately',
            ],
            correctIndex: 0,
            explanation: goRight
              ? `Since nums is sorted and ${val} < ${target}, no element at <= mid can equal ${target}.`
              : `Since nums is sorted and ${val} > ${target}, no element at >= mid can equal ${target}.`,
          }
        : ops === 2
          ? {
              question: `We are narrowing [${l}..${r}] at mid=${mid}. Why update bounds to mid ± 1 instead of mid?`,
              options: [
                'Because mid was already checked; keeping mid can cause an infinite loop when L and R are adjacent',
                'Because binary search skips every odd index',
                'To guarantee mid always lands on index 0',
              ],
              correctIndex: 0,
              explanation: 'Excluding mid guarantees the interval shrinks by at least 1 every iteration so the loop always terminates.',
            }
          : undefined;

    builder.push({
      activeLine: isHit ? 5 : goRight ? 7 : 9,
      narration: isHit
        ? `mid = ${mid}: nums[${mid}] = ${val} === ${target}. Found at index ${mid}!`
        : goRight
          ? `mid = ${mid}: nums[${mid}] = ${val} < ${target}. Search right half -> L = ${mid + 1}.`
          : `mid = ${mid}: nums[${mid}] = ${val} > ${target}. Search left half -> R = ${mid - 1}.`,
      invariant: 'Midpoint divides [L..R] in half each iteration.',
      operationCount: ops,
      variables: { l, r, mid, 'nums[mid]': val, target },
      prediction,
      state: {
        kind: 'array-pointers',
        items: nums.map((v, idx) => ({
          value: v,
          state:
            idx === mid
              ? isHit
                ? 'found'
                : 'comparing'
              : idx < l || idx > r
                ? 'discarded'
                : 'in-window',
        })),
        pointers: [
          { name: 'L', index: l, color: 'emerald' },
          { name: 'mid', index: mid, color: 'indigo' },
          { name: 'R', index: r, color: 'amber' },
        ],
        window: { start: l, end: r, label: `[${l}..${r}]` },
        auxMetrics: [
          { label: 'Target', value: String(target) },
          { label: 'nums[mid]', value: String(val), changed: true },
        ],
        resultBanner: isHit ? `Output: ${mid}` : undefined,
      },
    });

    if (isHit) {
      return builder.build('binary-search', 'optimal', summary, String(mid));
    }

    if (goRight) l = mid + 1;
    else r = mid - 1;
  }

  builder.push({
    activeLine: 9,
    narration: `Search space exhausted (L=${l} > R=${r}). Target ${target} is not in nums -> return -1.`,
    operationCount: ops,
    variables: { l, r, mid: null, target },
    state: {
      kind: 'array-pointers',
      items: nums.map((v) => ({ value: v, state: 'discarded' })),
      pointers: [],
      auxMetrics: [{ label: 'Target', value: String(target) }],
      resultBanner: 'Output: -1',
    },
  });

  return builder.build('binary-search', 'optimal', summary, '-1');
}

export const BINARY_SEARCH_TRACE: TraceRegistration = {
  generate: generateBinarySearch,
  formatInput: (input) => `${((input['nums'] as number[]) ?? []).join(', ')} | ${input['target'] ?? 0}`,
  parseInput: (raw) => parseArrayAndTarget(raw, 'nums', 'target', 1, 14),
  inputHint: 'Format: "-1, 0, 3, 5, 9, 12 | 9" (auto-sorted integers | target)',
};
