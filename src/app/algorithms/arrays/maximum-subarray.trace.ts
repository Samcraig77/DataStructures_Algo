import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayOnly } from '../trace-helpers';

function generateMaximumSubarray(input: Record<string, unknown>, approach: AlgorithmApproach): AlgorithmTrace {
  const nums = (input['nums'] as number[]) ?? [-2, 1, -3, 4, -1, 2, 1, -5, 4];
  const builder = new TraceBuilder();
  const summary = `nums = [${nums.join(', ')}]`;

  if (approach === 'brute') {
    let best = nums[0];
    let ops = 0;
    for (let i = 0; i < nums.length; i++) {
      let sum = 0;
      for (let j = i; j < nums.length; j++) {
        ops++;
        sum += nums[j];
        if (sum > best) best = sum;
        builder.push({
          activeLine: 6,
          narration: `Subarray [${i}..${j}] sum = ${sum}. Best = ${best}.`,
          invariant: 'Brute force sums every subarray [i..j].',
          operationCount: ops,
          variables: { i, j, sum, best },
          state: {
            kind: 'array-pointers',
            items: nums.map((v, idx) => ({
              value: v,
              state: idx >= i && idx <= j ? 'in-window' : 'default',
            })),
            pointers: [
              { name: 'i', index: i, color: 'emerald' },
              { name: 'j', index: j, color: 'indigo' },
            ],
            window: { start: i, end: j, label: `sum=${sum}` },
            auxMetrics: [
              { label: 'Window Sum', value: String(sum), changed: true },
              { label: 'Best Sum', value: String(best) },
            ],
          },
        });
      }
    }
    return builder.build('maximum-subarray', 'brute', summary, String(best));
  }

  let curr = 0;
  let best = nums[0];
  let start = 0;
  let bestStart = 0;
  let bestEnd = 0;
  let ops = 0;
  let askedResetPrediction = false;
  let askedBridgePrediction = false;

  builder.push({
    activeLine: 1,
    narration: `Initialize curr = 0, start = 0, and best = nums[0] (${nums[0]}) to handle all-negative arrays.`,
    invariant: 'curr holds the best subarray sum ending at the previous index.',
    operationCount: ops,
    variables: { curr, best, start, i: null },
    prediction: {
      question: `Why initialize best = nums[0] (${nums[0]}) instead of best = 0?`,
      options: [
        'Because the subarray must be non-empty, so an all-negative array must return a negative number',
        'Because Kadane’s algorithm forbids 0 in the array',
        'Because nums[0] is always the maximum element',
      ],
      correctIndex: 0,
      explanation: 'Initializing best = 0 would falsely return 0 when every element in nums is negative.',
    },
    state: {
      kind: 'array-pointers',
      items: nums.map((v) => ({ value: v, state: 'default' })),
      pointers: [],
      auxMetrics: [
        { label: 'Current Sum', value: '0' },
        { label: 'Best Sum', value: String(best) },
      ],
    },
  });

  for (let i = 0; i < nums.length; i++) {
    ops++;
    const didReset = curr < 0;
    let prediction;
    if (didReset && !askedResetPrediction) {
      askedResetPrediction = true;
      prediction = {
        question: `Before reading nums[${i}] = ${nums[i]}, running sum curr = ${curr} (< 0). What should Kadane’s algorithm do?`,
        options: [
          `Reset curr = 0 and start fresh at index ${i}`,
          `Keep curr = ${curr} and add ${nums[i]}`,
          'Stop and return best immediately',
        ],
        correctIndex: 0,
        explanation: `A negative prefix (${curr}) only drags down future sums, so starting fresh at ${i} is strictly better.`,
      };
    } else if (!didReset && nums[i] < 0 && curr > 0 && !askedBridgePrediction) {
      askedBridgePrediction = true;
      prediction = {
        question: `nums[${i}] = ${nums[i]} is negative, yet curr = ${curr} (> 0). Should we reset the window?`,
        options: [
          `No — keep curr = ${curr} + (${nums[i]}) = ${curr + nums[i]} because a positive prefix still helps`,
          'Yes — reset whenever any negative number appears',
          'Skip nums[i] without adding it',
        ],
        correctIndex: 0,
        explanation: `As long as curr stays >= 0, bridging across a small dip can still connect to larger positive numbers ahead.`,
      };
    }

    if (didReset) {
      curr = 0;
      start = i;
    }
    curr += nums[i];
    const improved = curr > best;
    if (improved) {
      best = curr;
      bestStart = start;
      bestEnd = i;
    }

    builder.push({
      activeLine: didReset ? 4 : improved ? 6 : 5,
      narration: didReset
        ? `Previous sum was negative — reset window to start=${i}. curr = ${nums[i]}, best = ${best}.`
        : `Extend window [${start}..${i}] with ${nums[i]} -> curr = ${curr}${improved ? ' (NEW BEST!)' : '.'}`,
      invariant: 'Discard negative prefix before extending.',
      operationCount: ops,
      variables: { i, start, curr, best },
      prediction,
      state: {
        kind: 'array-pointers',
        items: nums.map((v, idx) => ({
          value: v,
          state:
            idx >= start && idx <= i
              ? improved
                ? 'best'
                : 'in-window'
              : 'discarded',
        })),
        pointers: [
          { name: 'start', index: start, color: 'emerald' },
          { name: 'i', index: i, color: 'indigo' },
        ],
        window: { start, end: i, label: `curr=${curr}` },
        auxMetrics: [
          { label: 'Current Sum', value: String(curr), changed: true },
          { label: 'Best Sum', value: String(best), changed: improved },
        ],
      },
    });
  }

  builder.push({
    activeLine: 8,
    narration: `Finished! Maximum subarray [${bestStart}..${bestEnd}] has sum ${best}.`,
    operationCount: ops,
    variables: { curr, best, start: bestStart },
    state: {
      kind: 'array-pointers',
      items: nums.map((v, idx) => ({
        value: v,
        state: idx >= bestStart && idx <= bestEnd ? 'found' : 'discarded',
      })),
      pointers: [
        { name: 'bestStart', index: bestStart, color: 'emerald' },
        { name: 'bestEnd', index: bestEnd, color: 'emerald' },
      ],
      window: { start: bestStart, end: bestEnd, label: `best=${best}` },
      auxMetrics: [{ label: 'Best Sum', value: String(best) }],
      resultBanner: `Output: ${best}`,
    },
  });

  return builder.build('maximum-subarray', 'optimal', summary, String(best));
}

export const MAXIMUM_SUBARRAY_TRACE: TraceRegistration = {
  generate: generateMaximumSubarray,
  formatInput: (input) => ((input['nums'] as number[]) ?? []).join(', '),
  parseInput: (raw) => parseArrayOnly(raw, 'nums', 1, 14, false),
  inputHint: 'Format: "-2, 1, -3, 4, -1, 2, 1, -5, 4" (1–14 integers)',
};
