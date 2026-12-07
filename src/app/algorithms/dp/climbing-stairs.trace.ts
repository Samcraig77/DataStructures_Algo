import { AlgorithmApproach, AlgorithmTrace, DpCellState, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function generateClimbingStairs(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const n = Math.max(1, Math.min((input['n'] as number) ?? 5, 12));
  const builder = new TraceBuilder();
  const summary = `n = ${n}`;

  if (n <= 2) {
    builder.push({
      activeLine: 1,
      narration: `Base case n = ${n} -> return ${n} way(s).`,
      operationCount: 1,
      variables: { n, ways: n },
      prediction: {
        question: `Why are base cases ways(1)=1 and ways(2)=2?`,
        options: [
          'Step 1 has [1]; step 2 has [1+1] and [2]',
          'Step 2 only has [2]',
          'Step 0 has 0 ways',
        ],
        correctIndex: 0,
        explanation: 'You can reach step 2 either as two 1-steps or one 2-step.',
      },
      state: {
        kind: 'dp-table',
        colHeaders: Array.from({ length: n }, (_, i) => `step ${i + 1}`),
        rows: [{ label: 'ways', cells: Array.from({ length: n }, (_, i) => ({ value: i + 1, state: i === n - 1 ? 'found' : 'computed' })) }],
        resultBanner: `Output: ${n}`,
      },
    });
    return builder.build('climbing-stairs', 'optimal', summary, String(n));
  }

  const dp = new Array<number | string>(n + 1).fill('?');
  dp[0] = 1;
  dp[1] = 1;
  dp[2] = 2;
  let a = 1;
  let b = 2;
  let ops = 0;

  const makeRow = (activeIdx: number | null, deps: number[] = [], done = false) => [
    {
      label: 'ways',
      cells: dp.slice(1).map((val, idx) => {
        const stepNum = idx + 1;
        let state: DpCellState = typeof val === 'number' ? 'computed' : 'default';
        if (done && stepNum === n) state = 'found';
        else if (stepNum === activeIdx) state = 'active';
        else if (deps.includes(stepNum)) state = 'dependency';
        return { value: val, state };
      }),
    },
  ];

  builder.push({
    activeLine: 2,
    narration: 'Seed base cases: ways(1) = 1, ways(2) = 2 (a = 1, b = 2).',
    invariant: 'ways(i) = ways(i - 1) + ways(i - 2).',
    operationCount: ops,
    variables: { i: null, a, b, n },
    prediction: {
      question: 'Why does ways(i) equal ways(i - 1) + ways(i - 2)?',
      options: [
        'Your final move onto step i had to be either a 1-step (from i-1) or a 2-step (from i-2)',
        'Because you can also take 3 steps at a time',
        'Because ways(i-1) and ways(i-2) are multiplied together',
      ],
      correctIndex: 0,
      explanation: 'Partitioning all valid paths by their very last step avoids double counting and gives the Fibonacci sum.',
    },
    state: {
      kind: 'dp-table',
      colHeaders: Array.from({ length: n }, (_, i) => `step ${i + 1}`),
      rows: makeRow(null, [1, 2]),
      formula: 'dp[1] = 1, dp[2] = 2',
    },
  });

  for (let i = 3; i <= n; i++) {
    ops++;
    const next = a + b;
    dp[i] = next;
    const prevA = a;
    const prevB = b;
    a = b;
    b = next;

    builder.push({
      activeLine: 3,
      narration: `Step ${i}: ways(${i}) = ways(${i - 1}) + ways(${i - 2}) = ${prevB} + ${prevA} = ${next}.`,
      invariant: 'Only the previous two states (a, b) are needed for O(1) space.',
      operationCount: ops,
      variables: { i, prev2: prevA, prev1: prevB, ways: next },
      prediction:
        i === 3
          ? {
              question: `We only keep two variables a=${prevA} and b=${prevB} instead of a full dp[] array. What space complexity is that?`,
              options: ['O(1) extra space', 'O(n) extra space', 'O(log n) extra space'],
              correctIndex: 0,
              explanation: 'Rolling a and b drops space from O(n) to O(1) while preserving the exact recurrence.',
            }
          : undefined,
      state: {
        kind: 'dp-table',
        colHeaders: Array.from({ length: n }, (_, idx) => `step ${idx + 1}`),
        rows: makeRow(i, [i - 1, i - 2]),
        formula: `dp[${i}] = dp[${i - 1}] (${prevB}) + dp[${i - 2}] (${prevA}) = ${next}`,
        auxMetrics: [
          { label: 'a (i-2)', value: String(a) },
          { label: 'b (i-1)', value: String(b), changed: true },
        ],
      },
    });
  }

  builder.push({
    activeLine: 4,
    narration: `Done! There are ${b} distinct ways to climb ${n} stairs.`,
    operationCount: ops,
    variables: { n, ways: b },
    state: {
      kind: 'dp-table',
      colHeaders: Array.from({ length: n }, (_, i) => `step ${i + 1}`),
      rows: makeRow(null, [], true),
      formula: `Answer = ${b}`,
      resultBanner: `Output: ${b}`,
    },
  });

  return builder.build('climbing-stairs', 'optimal', summary, String(b));
}

export const CLIMBING_STAIRS_TRACE: TraceRegistration = {
  generate: generateClimbingStairs,
  formatInput: (input) => String(input['n'] ?? 5),
  parseInput: (raw) => {
    const n = Number(raw.trim());
    if (!Number.isInteger(n) || n < 1 || n > 12) {
      return { ok: false, error: 'Enter an integer n between 1 and 12.' };
    }
    return { ok: true, input: { n } };
  },
  inputHint: 'Format: "5" (integer 1–12)',
};
