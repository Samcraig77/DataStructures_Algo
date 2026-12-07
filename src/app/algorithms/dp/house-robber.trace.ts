import { AlgorithmApproach, AlgorithmTrace, DpCellState, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayOnly } from '../trace-helpers';

function generateHouseRobber(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const nums = (input['nums'] as number[]) ?? [2, 7, 9, 3, 1];
  const builder = new TraceBuilder();
  const summary = `nums = [${nums.join(', ')}]`;
  const dp: (number | string)[] = new Array(nums.length).fill('?');
  let prev2 = 0;
  let prev1 = 0;
  let ops = 0;

  const makeRows = (activeIdx: number | null, deps: number[] = [], done = false) => [
    {
      label: 'House $',
      cells: nums.map((v, idx) => ({
        value: v,
        state: (idx === activeIdx ? 'active' : 'default') as DpCellState,
      })),
    },
    {
      label: 'Best dp[i]',
      cells: dp.map((v, idx) => {
        let state: DpCellState = typeof v === 'number' ? 'computed' : 'default';
        if (done && idx === nums.length - 1) state = 'found';
        else if (idx === activeIdx) state = 'active';
        else if (deps.includes(idx)) state = 'dependency';
        return { value: v, state };
      }),
    },
  ];

  builder.push({
    activeLine: 1,
    narration: 'Initialize prev2 = 0, prev1 = 0 representing best loot before house 0.',
    invariant: 'dp[i] = max(skip house i -> prev1, rob house i -> prev2 + nums[i]).',
    operationCount: ops,
    variables: { prev2: 0, prev1: 0, i: null },
    prediction: {
      question: 'At house i, what are the ONLY two valid choices?',
      options: [
        'Skip house i (keep prev1) OR rob house i + best up to i-2 (prev2 + nums[i])',
        'Always rob every odd-indexed house or every even-indexed house',
        'Always pick the larger of house i and house i+1 greedily',
      ],
      correctIndex: 0,
      explanation: 'You may skip two houses in a row (e.g., [5, 1, 1, 5] -> 10), so comparing skip vs rob-plus-i-2 covers every possibility.',
    },
    state: {
      kind: 'dp-table',
      colHeaders: nums.map((_, i) => `h${i}`),
      rows: makeRows(null),
      formula: 'dp[i] = max(prev1, prev2 + nums[i])',
    },
  });

  for (let i = 0; i < nums.length; i++) {
    ops++;
    const robVal = prev2 + nums[i];
    const skipVal = prev1;
    const next = Math.max(skipVal, robVal);
    const oldPrev2 = prev2;
    const oldPrev1 = prev1;
    dp[i] = next;
    prev2 = prev1;
    prev1 = next;

    const deps: number[] = [];
    if (i - 1 >= 0) deps.push(i - 1);
    if (i - 2 >= 0) deps.push(i - 2);

    builder.push({
      activeLine: 4,
      narration: `House ${i} ($${nums[i]}): skip=${skipVal} vs rob=${oldPrev2}+${nums[i]}=${robVal} -> best=${next}.`,
      invariant: 'prev1 holds best loot through house i.',
      operationCount: ops,
      variables: { i, money: nums[i], skip: skipVal, rob: robVal, best: next },
      prediction:
        i === 1 || (nums.length === 1 && i === 0)
          ? {
              question: `At house ${i} ($${nums[i]}), skip gives ${skipVal} and rob gives ${oldPrev2} + ${nums[i]} = ${robVal}. Which wins?`,
              options: [
                `${robVal >= skipVal ? `Rob ($${robVal})` : `Skip ($${skipVal})`} -> dp[${i}] = ${next}`,
                `${robVal >= skipVal ? `Skip ($${skipVal})` : `Rob ($${robVal})`} -> dp[${i}] = ${Math.min(skipVal, robVal)}`,
                `Sum both = ${skipVal + robVal}`,
              ],
              correctIndex: 0,
              explanation: `dp[${i}] takes max(${skipVal}, ${robVal}) = ${next}.`,
            }
          : undefined,
      state: {
        kind: 'dp-table',
        colHeaders: nums.map((_, idx) => `h${idx}`),
        rows: makeRows(i, deps),
        formula: `dp[${i}] = max(skip=${skipVal}, rob=${oldPrev2}+${nums[i]}=${robVal}) = ${next}`,
        auxMetrics: [
          { label: 'prev2', value: String(prev2) },
          { label: 'prev1', value: String(prev1), changed: true },
        ],
      },
    });
  }

  builder.push({
    activeLine: 5,
    narration: `Finished! Maximum loot without alerting adjacent alarms is ${prev1}.`,
    operationCount: ops,
    variables: { result: prev1 },
    state: {
      kind: 'dp-table',
      colHeaders: nums.map((_, i) => `h${i}`),
      rows: makeRows(null, [], true),
      formula: `Output = ${prev1}`,
      resultBanner: `Output: ${prev1}`,
    },
  });

  return builder.build('house-robber', 'optimal', summary, String(prev1));
}

export const HOUSE_ROBBER_TRACE: TraceRegistration = {
  generate: generateHouseRobber,
  formatInput: (input) => ((input['nums'] as number[]) ?? []).join(', '),
  parseInput: (raw) => parseArrayOnly(raw, 'nums', 1, 10, true),
  inputHint: 'Format: "2, 7, 9, 3, 1" (1–10 non-negative integers)',
};
