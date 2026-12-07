import { AlgorithmApproach, AlgorithmTrace, DpCellState, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayAndTarget } from '../trace-helpers';

function parseCoinChange(raw: string): ParseInputResult {
  const res = parseArrayAndTarget(raw, 'coins', 'amount', 1, 6);
  if (!res.ok) return res;
  const coins = res.input['coins'] as number[];
  const amount = res.input['amount'] as number;
  if (coins.some((c) => c <= 0)) return { ok: false, error: 'Coin denominations must be > 0.' };
  if (amount < 0 || amount > 15) return { ok: false, error: 'Amount must be between 0 and 15 so the DP table fits.' };
  return { ok: true, input: { coins, amount } };
}

function generateCoinChange(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const coins = (input['coins'] as number[]) ?? [1, 2, 5];
  const amount = Math.max(0, Math.min((input['amount'] as number) ?? 11, 15));
  const builder = new TraceBuilder();
  const summary = `coins = [${coins.join(', ')}], amount = ${amount}`;

  const dp = new Array<number>(amount + 1).fill(Infinity);
  dp[0] = 0;
  let ops = 0;

  const fmt = (v: number) => (v === Infinity ? '∞' : v);
  const makeRows = (activeA: number | null, deps: number[] = [], done = false) => [
    {
      label: 'min coins',
      cells: dp.map((v, a) => {
        let state: DpCellState = v !== Infinity ? 'computed' : 'default';
        if (done && a === amount) state = 'found';
        else if (a === activeA) state = 'active';
        else if (deps.includes(a)) state = 'dependency';
        return { value: fmt(v), state };
      }),
    },
  ];

  builder.push({
    activeLine: 1,
    narration: `Initialize dp[0..${amount}] with ∞ and set base case dp[0] = 0 (0 coins needed for amount 0).`,
    invariant: 'dp[a] stores the fewest coins to make exact amount a.',
    operationCount: ops,
    variables: { amount, coins: coins.join(','), 'dp[0]': 0 },
    prediction: {
      question: 'Why does a greedy "pick the largest coin first" strategy fail for Coin Change (e.g. coins [1, 3, 4], amount = 6)?',
      options: [
        'Greedy picks 4+1+1 (3 coins), whereas DP finds 3+3 (2 coins)',
        'Greedy runs in O(n^2) time',
        'Greedy cannot handle coin 1',
      ],
      correctIndex: 0,
      explanation: 'Bottom-up DP tests every valid coin c <= a (1 + dp[a - c]) to guarantee the global minimum.',
    },
    state: {
      kind: 'dp-table',
      colHeaders: Array.from({ length: amount + 1 }, (_, a) => String(a)),
      rows: makeRows(0),
      formula: 'dp[0] = 0; dp[a] = min(dp[a], 1 + dp[a - c])',
    },
  });

  for (let a = 1; a <= amount; a++) {
    const deps: number[] = [];
    let bestFormula = `dp[${a}] = ∞`;
    for (const c of coins) {
      ops++;
      if (c <= a && dp[a - c] !== Infinity) {
        deps.push(a - c);
        if (1 + dp[a - c] < dp[a]) {
          dp[a] = 1 + dp[a - c];
          bestFormula = `dp[${a}] = 1 + dp[${a - c}] (${dp[a - c]}) using coin ${c} -> ${dp[a]}`;
        }
      }
    }

    builder.push({
      activeLine: 3,
      narration: dp[a] === Infinity ? `Amount ${a}: unreachable with coins [${coins.join(', ')}] (stays ∞).` : bestFormula,
      invariant: `Subproblems 0..${a - 1} are already optimal.`,
      operationCount: ops,
      variables: { a, 'dp[a]': fmt(dp[a]) },
      prediction:
        a === Math.min(amount, Math.max(1, coins[0]))
          ? {
              question: `Computing dp[${a}]. When trying coin c <= ${a}, what recurrence formula applies?`,
              options: [
                `1 + dp[${a} - c] (1 coin now + optimal coins for remainder ${a} - c)`,
                `c + dp[${a} - 1]`,
                `dp[${a} - c] without adding 1`,
              ],
              correctIndex: 0,
              explanation: 'Using one coin of value c adds 1 to the precomputed optimal answer for remainder (a - c).',
            }
          : undefined,
      state: {
        kind: 'dp-table',
        colHeaders: Array.from({ length: amount + 1 }, (_, idx) => String(idx)),
        rows: makeRows(a, deps),
        formula: bestFormula,
      },
    });
  }

  const ans = dp[amount] === Infinity ? -1 : dp[amount];
  builder.push({
    activeLine: 4,
    narration: ans === -1 ? `dp[${amount}] stayed ∞ -> impossible, return -1.` : `Minimum coins for amount ${amount} is ${ans}.`,
    operationCount: ops,
    variables: { result: ans },
    state: {
      kind: 'dp-table',
      colHeaders: Array.from({ length: amount + 1 }, (_, idx) => String(idx)),
      rows: makeRows(null, [], true),
      formula: `Output = ${ans}`,
      resultBanner: `Output: ${ans}`,
    },
  });

  return builder.build('coin-change', 'optimal', summary, String(ans));
}

export const COIN_CHANGE_TRACE: TraceRegistration = {
  generate: generateCoinChange,
  formatInput: (input) => `${((input['coins'] as number[]) ?? []).join(', ')} | ${input['amount'] ?? 0}`,
  parseInput: parseCoinChange,
  inputHint: 'Format: "1, 2, 5 | 11" (1–6 positive coins | amount 0–15)',
};
