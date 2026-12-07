import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayAndTarget } from '../trace-helpers';

function generateRotatedSearch(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const nums = (input['nums'] as number[]) ?? [4, 5, 6, 7, 0, 1, 2];
  const target = (input['target'] as number) ?? 0;
  const builder = new TraceBuilder();
  const summary = `nums = [${nums.join(', ')}], target = ${target}`;

  let l = 0;
  let r = nums.length - 1;
  let ops = 0;

  builder.push({
    activeLine: 1,
    narration: `Initialize [L=0..R=${r}]. At every mid split, at least one side [L..mid] or [mid..R] is sorted.`,
    invariant: 'One of the two halves around mid is guaranteed monotonically increasing.',
    operationCount: ops,
    variables: { l, r, mid: null, target },
    prediction: {
      question: `The array [${nums.join(', ')}] is rotated. What property holds at ANY midpoint split?`,
      options: [
        'At least one half ([L..mid] or [mid..R]) is guaranteed strictly sorted',
        'Both halves are always sorted',
        'The pivot must always be at index 0',
      ],
      correctIndex: 0,
      explanation: 'Rotating a sorted array creates at most one drop-off; whichever side lacks the drop-off is completely sorted.',
    },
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
    if (val === target) {
      builder.push({
        activeLine: 4,
        narration: `mid = ${mid}: nums[${mid}] = ${val} === ${target}. Found at index ${mid}!`,
        operationCount: ops,
        variables: { l, r, mid, 'nums[mid]': val, target },
        state: {
          kind: 'array-pointers',
          items: nums.map((v, idx) => ({
            value: v,
            state: idx === mid ? 'found' : idx < l || idx > r ? 'discarded' : 'in-window',
          })),
          pointers: [
            { name: 'L', index: l, color: 'emerald' },
            { name: 'mid', index: mid, color: 'indigo' },
            { name: 'R', index: r, color: 'amber' },
          ],
          resultBanner: `Output: ${mid}`,
        },
      });
      return builder.build('search-rotated-sorted-array', 'optimal', summary, String(mid));
    }

    const leftSorted = nums[l] <= val;
    const inLeft = leftSorted && nums[l] <= target && target < val;
    const inRight = !leftSorted && val < target && target <= nums[r];
    const nextSide = leftSorted ? (inLeft ? 'left' : 'right') : inRight ? 'right' : 'left';

    const prediction =
      ops === 1
        ? {
            question: `nums[L]=${nums[l]}, nums[mid]=${val}, nums[R]=${nums[r]}. Which half is sorted and where do we go for target=${target}?`,
            options: [
              `${leftSorted ? 'Left [L..mid]' : 'Right [mid..R]'} is sorted; search ${nextSide} half`,
              `${leftSorted ? 'Right [mid..R]' : 'Left [L..mid]'} is sorted; search ${nextSide === 'left' ? 'right' : 'left'} half`,
              'Linear scan because pivot breaks binary search',
            ],
            correctIndex: 0,
            explanation: `${leftSorted ? `nums[L] <= nums[mid] (${nums[l]} <= ${val}) proves left is sorted` : `nums[L] > nums[mid] proves right [mid..R] is sorted`}, so we test if ${target} fits inside that sorted range.`,
          }
        : undefined;

    builder.push({
      activeLine: leftSorted ? (inLeft ? 6 : 7) : inRight ? 9 : 10,
      narration: leftSorted
        ? `Left [${l}..${mid}] is sorted (${nums[l]}..${val}). Target ${target} is ${inLeft ? 'inside it -> R = mid - 1' : 'outside it -> L = mid + 1'}.`
        : `Right [${mid}..${r}] is sorted (${val}..${nums[r]}). Target ${target} is ${inRight ? 'inside it -> L = mid + 1' : 'outside it -> R = mid - 1'}.`,
      invariant: 'Test target membership in whichever half is sorted.',
      operationCount: ops,
      variables: { l, r, mid, leftSorted, target },
      prediction,
      state: {
        kind: 'array-pointers',
        items: nums.map((v, idx) => ({
          value: v,
          state:
            idx === mid
              ? 'comparing'
              : idx < l || idx > r
                ? 'discarded'
                : 'in-window',
        })),
        pointers: [
          { name: 'L', index: l, color: 'emerald' },
          { name: 'mid', index: mid, color: 'indigo' },
          { name: 'R', index: r, color: 'amber' },
        ],
        window: { start: l, end: r, label: leftSorted ? 'left sorted' : 'right sorted' },
        auxMetrics: [
          { label: 'Target', value: String(target) },
          { label: 'Sorted Half', value: leftSorted ? `[${l}..${mid}]` : `[${mid}..${r}]`, changed: true },
        ],
      },
    });

    if (nextSide === 'left') r = mid - 1;
    else l = mid + 1;
  }

  builder.push({
    activeLine: 12,
    narration: `Search space empty (L=${l} > R=${r}). Return -1.`,
    operationCount: ops,
    variables: { l, r, mid: null, target },
    prediction: {
      question: `The array [${nums.join(', ')}] is rotated. What property holds at ANY midpoint split?`,
      options: [
        'At least one half ([L..mid] or [mid..R]) is guaranteed strictly sorted',
        'Both halves are always sorted',
        'The pivot must always be at index 0',
      ],
      correctIndex: 0,
      explanation: 'Rotating a sorted array creates at most one drop-off; whichever side lacks the drop-off is completely sorted.',
    },
    state: {
      kind: 'array-pointers',
      items: nums.map((v) => ({ value: v, state: 'discarded' })),
      pointers: [],
      resultBanner: 'Output: -1',
    },
  });

  return builder.build('search-rotated-sorted-array', 'optimal', summary, '-1');
}

export const ROTATED_SEARCH_TRACE: TraceRegistration = {
  generate: generateRotatedSearch,
  formatInput: (input) => `${((input['nums'] as number[]) ?? []).join(', ')} | ${input['target'] ?? 0}`,
  parseInput: (raw) => parseArrayAndTarget(raw, 'nums', 'target', 1, 14),
  inputHint: 'Format: "4, 5, 6, 7, 0, 1, 2 | 0" (rotated sorted integers | target)',
};
