import { AlgorithmApproach, AlgorithmTrace, DpCellState, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseUniquePaths(raw: string): ParseInputResult {
  const parts = raw.split(',').map((s) => Number(s.trim()));
  if (parts.length !== 2 || parts.some((n) => !Number.isInteger(n) || n < 1 || n > 6)) {
    return { ok: false, error: 'Format: "3, 4" (m, n each between 1 and 6).' };
  }
  return { ok: true, input: { m: parts[0], n: parts[1] } };
}

function generateUniquePaths(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const m = Math.max(1, Math.min((input['m'] as number) ?? 3, 6));
  const n = Math.max(1, Math.min((input['n'] as number) ?? 4, 6));
  const builder = new TraceBuilder();
  const summary = `m = ${m}, n = ${n}`;

  const dp: number[][] = Array.from({ length: m }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === 0 || c === 0 ? 1 : 0))
  );
  let ops = 0;

  const makeRows = (ar: number | null, ac: number | null, done = false) =>
    dp.map((row, r) => ({
      label: `r${r}`,
      cells: row.map((val, c) => {
        let state: DpCellState = val > 0 ? 'computed' : 'default';
        if (done && r === m - 1 && c === n - 1) state = 'found';
        else if (r === ar && c === ac) state = 'active';
        else if (ar !== null && ac !== null && ((r === ar - 1 && c === ac) || (r === ar && c === ac - 1))) {
          state = 'dependency';
        }
        return { value: val === 0 ? '?' : val, state };
      }),
    }));

  builder.push({
    activeLine: 1,
    narration: `Initialize first row and first column to 1 (only 1 straight path along edges).`,
    invariant: 'dp[r][c] = dp[r - 1][c] (from above) + dp[r][c - 1] (from left).',
    operationCount: ops,
    variables: { m, n, r: 0, c: 0 },
    prediction: {
      question: 'Why are every cell in row 0 and every cell in col 0 equal to 1?',
      options: [
        'Because you can only move Right or Down, so there is only 1 straight way along the top or left edge',
        'Because diagonal shortcuts are allowed',
        'Because starting cell has 0 paths',
      ],
      correctIndex: 0,
      explanation: 'Without moving Up or Left, any cell on the top border or left border can only be reached along a single straight line.',
    },
    state: {
      kind: 'dp-table',
      colHeaders: Array.from({ length: n }, (_, c) => `c${c}`),
      rows: makeRows(null, null),
      formula: 'dp[0][*] = 1, dp[*][0] = 1',
    },
  });

  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      ops++;
      const top = dp[r - 1][c];
      const left = dp[r][c - 1];
      dp[r][c] = top + left;

      builder.push({
        activeLine: 3,
        narration: `Cell (${r}, ${c}): from above (${top}) + from left (${left}) = ${dp[r][c]}.`,
        invariant: 'In 1D rolling row optimization, row[c] before update holds top and row[c-1] holds left.',
        operationCount: ops,
        variables: { r, c, top, left, paths: dp[r][c] },
        prediction:
          r === 1 && c === 1
            ? {
                question: `Computing cell (1, 1): above = ${top}, left = ${left}. How can a 1D array of size ${n} compute this without a 2D matrix?`,
                options: [
                  'Update row[c] += row[c - 1] left-to-right: old row[c] IS above, and updated row[c - 1] IS left',
                  'It requires at least O(m * n) space',
                  'Update right-to-left instead',
                ],
                correctIndex: 0,
                explanation: 'Scanning left-to-right means row[c] still holds the previous row (above) while row[c-1] already holds the current row (left).',
              }
            : undefined,
        state: {
          kind: 'dp-table',
          colHeaders: Array.from({ length: n }, (_, col) => `c${col}`),
          rows: makeRows(r, c),
          formula: `dp[${r}][${c}] = top (${top}) + left (${left}) = ${dp[r][c]}`,
        },
      });
    }
  }

  const ans = dp[m - 1][n - 1];
  builder.push({
    activeLine: 4,
    narration: `Finished! Total unique paths in ${m}x${n} grid = ${ans}.`,
    operationCount: ops,
    variables: { result: ans },
    state: {
      kind: 'dp-table',
      colHeaders: Array.from({ length: n }, (_, col) => `c${col}`),
      rows: makeRows(null, null, true),
      formula: `Output = ${ans}`,
      resultBanner: `Output: ${ans}`,
    },
  });

  return builder.build('unique-paths', 'optimal', summary, String(ans));
}

export const UNIQUE_PATHS_TRACE: TraceRegistration = {
  generate: generateUniquePaths,
  formatInput: (input) => `${input['m'] ?? 3}, ${input['n'] ?? 4}`,
  parseInput: parseUniquePaths,
  inputHint: 'Format: "3, 4" (rows, cols each 1–6)',
};
