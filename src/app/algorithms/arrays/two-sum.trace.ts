import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayAndTarget } from '../trace-helpers';

function generateTwoSum(input: Record<string, unknown>, approach: AlgorithmApproach): AlgorithmTrace {
  const nums = (input['nums'] as number[]) ?? [2, 7, 11, 15];
  const target = (input['target'] as number) ?? 9;
  const builder = new TraceBuilder();
  const summary = `nums = [${nums.join(', ')}], target = ${target}`;

  if (approach === 'brute') {
    let ops = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) {
        ops++;
        const sum = nums[i] + nums[j];
        const isMatch = sum === target;
        builder.push({
          activeLine: isMatch ? 5 : 4,
          narration: isMatch
            ? `Pair (${i}, ${j}): ${nums[i]} + ${nums[j]} = ${sum} === ${target}. Found answer [${i}, ${j}]!`
            : `Check pair (${i}, ${j}): ${nums[i]} + ${nums[j]} = ${sum} !== ${target}.`,
          invariant: 'Brute force tests every pair (i, j) with j > i.',
          operationCount: ops,
          variables: { i, j, 'nums[i]': nums[i], 'nums[j]': nums[j], sum, target },
          state: {
            kind: 'array-pointers',
            items: nums.map((v, idx) => ({
              value: v,
              state: isMatch && (idx === i || idx === j) ? 'found' : idx === i || idx === j ? 'comparing' : 'default',
            })),
            pointers: [
              { name: 'i', index: i, color: 'indigo' },
              { name: 'j', index: j, color: 'amber' },
            ],
            auxMetrics: [
              { label: 'Target', value: String(target) },
              { label: 'Pair Sum', value: String(sum), changed: true },
              { label: 'Pairs Checked', value: String(ops), changed: true },
            ],
            resultBanner: isMatch ? `Output: [${i}, ${j}]` : undefined,
          },
        });
        if (isMatch) {
          return builder.build('two-sum', 'brute', summary, `[${i}, ${j}]`);
        }
      }
    }
    return builder.build('two-sum', 'brute', summary, '[]');
  }

  const seen = new Map<number, number>();
  let ops = 0;

  builder.push({
    activeLine: 1,
    narration: `Initialize empty Hash Map "seen" to store value -> index for O(1) complement checks.`,
    invariant: 'seen contains all visited indices strictly before i.',
    operationCount: ops,
    variables: { i: null, need: null, target, mapSize: 0 },
    state: {
      kind: 'array-pointers',
      items: nums.map((v) => ({ value: v, state: 'default' })),
      pointers: [],
      auxMap: { title: 'seen (value -> index)', entries: [] },
      auxMetrics: [{ label: 'Target', value: String(target) }],
    },
  });

  for (let i = 0; i < nums.length; i++) {
    ops++;
    const need = target - nums[i];
    const hasNeed = seen.has(need);
    const matchIdx = seen.get(need);

    const prediction =
      i === 0 && !hasNeed
        ? {
            question: `Starting at index 0 (nums[0] = ${nums[0]}), seen is empty so need = ${need} isn't found. What goes into seen?`,
            options: [
              `Store value -> index (${nums[0]} -> 0) in seen`,
              `Store index -> value (0 -> ${nums[0]}) in seen`,
              'Skip storing nums[0] because seen is empty',
            ],
            correctIndex: 0,
            explanation: `We store value -> index so later elements can look up target - nums[i] in O(1) and return the index.`,
          }
        : i === 1 && !hasNeed
        ? {
            question: `At index ${i} (nums[${i}] = ${nums[i]}), need = ${need} is NOT in seen. What happens next?`,
            options: [
              `Store ${nums[i]} -> ${i} in seen and advance i`,
              'Return [] immediately because no match was found yet',
              'Restart i back at 0',
            ],
            correctIndex: 0,
            explanation: `We record ${nums[i]} -> ${i} in the map so future elements can find it in O(1), then continue.`,
          }
        : i > 0 && hasNeed
          ? {
              question: `We need ${need}, and seen already has ${need} -> ${matchIdx}. Why check before inserting nums[${i}]?`,
              options: [
                'So an element can never pair with itself (e.g. target = 6, nums[i] = 3)',
                'Because Maps reject duplicate values automatically',
                'To keep the array sorted',
              ],
              correctIndex: 0,
              explanation:
                'Checking before inserting prevents self-pairing while still allowing distinct indices with the same value.',
            }
          : undefined;

    builder.push({
      activeLine: hasNeed ? 5 : 4,
      narration: hasNeed
        ? `At i=${i} (${nums[i]}): complement need = ${target} - ${nums[i]} = ${need} IS in seen at index ${matchIdx}! Return [${matchIdx}, ${i}].`
        : `At i=${i} (${nums[i]}): complement need = ${target} - ${nums[i]} = ${need} is not in seen yet.`,
      invariant: 'Check complement before inserting so index i never pairs with itself.',
      operationCount: ops,
      variables: { i, 'nums[i]': nums[i], need, inMap: hasNeed, mapSize: seen.size },
      prediction,
      state: {
        kind: 'array-pointers',
        items: nums.map((v, idx) => ({
          value: v,
          state:
            hasNeed && (idx === matchIdx || idx === i)
              ? 'found'
              : idx === i
                ? 'active'
                : idx < i
                  ? 'discarded'
                  : 'default',
        })),
        pointers: hasNeed && matchIdx !== undefined
          ? [
              { name: 'match', index: matchIdx, color: 'emerald' },
              { name: 'i', index: i, color: 'indigo' },
            ]
          : [{ name: 'i', index: i, color: 'indigo' }],
        auxMap: {
          title: 'seen (value -> index)',
          entries: Array.from(seen.entries()).map(([k, v]) => ({
            key: String(k),
            value: String(v),
            highlight: hasNeed && k === need,
          })),
        },
        auxMetrics: [
          { label: 'Target', value: String(target) },
          { label: 'Need (target - nums[i])', value: String(need), changed: true },
        ],
        resultBanner: hasNeed ? `Output: [${matchIdx}, ${i}]` : undefined,
      },
    });

    if (hasNeed && matchIdx !== undefined) {
      return builder.build('two-sum', 'optimal', summary, `[${matchIdx}, ${i}]`);
    }

    seen.set(nums[i], i);
    builder.push({
      activeLine: 6,
      narration: `Insert ${nums[i]} -> index ${i} into seen map.`,
      invariant: 'All indices <= i are now indexed for O(1) lookup.',
      operationCount: ops,
      variables: { i, 'nums[i]': nums[i], need, inMap: false, mapSize: seen.size },
      state: {
        kind: 'array-pointers',
        items: nums.map((v, idx) => ({
          value: v,
          state: idx <= i ? 'discarded' : 'default',
        })),
        pointers: [{ name: 'i', index: i, color: 'indigo' }],
        auxMap: {
          title: 'seen (value -> index)',
          entries: Array.from(seen.entries()).map(([k, v]) => ({
            key: String(k),
            value: String(v),
            highlight: k === nums[i] && v === i,
          })),
        },
        auxMetrics: [
          { label: 'Target', value: String(target) },
          { label: 'Map Size', value: String(seen.size), changed: true },
        ],
      },
    });
  }

  builder.push({
    activeLine: 8,
    narration: 'Loop finished without finding a valid pair. Return [].',
    operationCount: ops,
    variables: { i: nums.length, need: null, mapSize: seen.size },
    state: {
      kind: 'array-pointers',
      items: nums.map((v) => ({ value: v, state: 'discarded' })),
      pointers: [],
      auxMap: {
        title: 'seen (value -> index)',
        entries: Array.from(seen.entries()).map(([k, v]) => ({ key: String(k), value: String(v) })),
      },
      resultBanner: 'Output: []',
    },
  });

  return builder.build('two-sum', 'optimal', summary, '[]');
}

export const TWO_SUM_TRACE: TraceRegistration = {
  generate: generateTwoSum,
  formatInput: (input) => `${((input['nums'] as number[]) ?? []).join(', ')} | ${input['target'] ?? 0}`,
  parseInput: (raw) => parseArrayAndTarget(raw, 'nums', 'target', 2, 14),
  inputHint: 'Format: "2, 7, 11, 15 | 9" (2–14 integers | target)',
};
