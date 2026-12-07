import { AlgorithmApproach, AlgorithmTrace, DpCellState, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseLcsInput(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2 || !parts[0] || !parts[1] || parts[0].length > 7 || parts[1].length > 7) {
    return { ok: false, error: 'Format: "abcde | ace" (two strings, 1–7 chars each).' };
  }
  return { ok: true, input: { text1: parts[0], text2: parts[1] } };
}

function generateLcs(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const t1 = (input['text1'] as string) ?? 'abcde';
  const t2 = (input['text2'] as string) ?? 'ace';
  const m = t1.length;
  const n = t2.length;
  const builder = new TraceBuilder();
  const summary = `text1 = "${t1}", text2 = "${t2}"`;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  let ops = 0;
  let askedMatch = false;
  let askedMismatch = false;

  const makeRows = (ai: number | null, aj: number | null, deps: [number, number][] = [], done = false) =>
    dp.map((row, i) => ({
      label: i === 0 ? '""' : t1[i - 1],
      cells: row.map((val, j) => {
        let state: DpCellState = i === 0 || j === 0 || (ai !== null && (i < ai || (i === ai && j < aj!))) ? 'computed' : 'default';
        if (done && i === m && j === n) state = 'found';
        else if (i === ai && j === aj) state = 'active';
        else if (deps.some(([dr, dc]) => dr === i && dc === j)) state = 'dependency';
        return { value: val, state };
      }),
    }));

  const colHeaders = ['""', ...t2.split('')];

  builder.push({
    activeLine: 1,
    narration: `Initialize (${m + 1})x(${n + 1}) DP table with 0s for empty-prefix base cases.`,
    invariant: 'dp[i][j] = LCS length of text1[0..i-1] and text2[0..j-1].',
    operationCount: ops,
    variables: { m, n, lcs: 0 },
    prediction: {
      question: 'Why does the DP table have an extra row 0 and column 0 filled with 0s?',
      options: [
        'Empty prefix "" has LCS length 0 with any string, giving clean base cases without bounds checks',
        'To count spaces in the strings',
        'Because indices start at 10',
      ],
      correctIndex: 0,
      explanation: 'Padding row 0 and col 0 with 0s lets i-1 and j-1 lookups work uniformly from i=1, j=1.',
    },
    state: {
      kind: 'dp-table',
      colHeaders,
      rows: makeRows(null, null),
      formula: 'match: 1 + dp[i-1][j-1] | mismatch: max(dp[i-1][j], dp[i][j-1])',
    },
  });

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      ops++;
      const ch1 = t1[i - 1];
      const ch2 = t2[j - 1];
      const isMatch = ch1 === ch2;
      let deps: [number, number][] = [];

      if (isMatch) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
        deps = [[i - 1, j - 1]];
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        deps = [
          [i - 1, j],
          [i, j - 1],
        ];
      }

      let prediction;
      if (isMatch && !askedMatch) {
        askedMatch = true;
        prediction = {
          question: `Characters match: text1[${i - 1}] == text2[${j - 1}] == "${ch1}". How do we compute dp[${i}][${j}]?`,
          options: [
            `Take 1 + diagonal dp[${i - 1}][${j - 1}] = ${dp[i][j]}`,
            `Take max(dp[${i - 1}][${j}], dp[${i}][${j - 1}])`,
            'Multiply both neighbors',
          ],
          correctIndex: 0,
          explanation: 'Matching characters extend the best subsequence of both shorter prefixes (diagonal i-1, j-1) by 1.',
        };
      } else if (!isMatch && !askedMismatch) {
        askedMismatch = true;
        prediction = {
          question: `"${ch1}" !== "${ch2}" (mismatch). Which prior cells determine dp[${i}][${j}]?`,
          options: [
            `max(top dp[${i - 1}][${j}], left dp[${i}][${j - 1}]) = ${dp[i][j]}`,
            `1 + dp[${i - 1}][${j - 1}]`,
            'Always reset dp[i][j] to 0',
          ],
          correctIndex: 0,
          explanation: 'When characters differ, the best subsequence drops either text1[i-1] (top) or text2[j-1] (left).',
        };
      }

      builder.push({
        activeLine: isMatch ? 3 : 4,
        narration: isMatch
          ? `Match "${ch1}" == "${ch2}" -> dp[${i}][${j}] = 1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`
          : `"${ch1}" != "${ch2}" -> dp[${i}][${j}] = max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}.`,
        operationCount: ops,
        variables: { i, j, ch1, ch2, 'dp[i][j]': dp[i][j] },
        prediction,
        state: {
          kind: 'dp-table',
          colHeaders,
          rows: makeRows(i, j, deps),
          formula: isMatch
            ? `'${ch1}' == '${ch2}' -> 1 + dp[${i - 1}][${j - 1}] (${dp[i - 1][j - 1]}) = ${dp[i][j]}`
            : `'${ch1}' != '${ch2}' -> max(top=${dp[i - 1][j]}, left=${dp[i][j - 1]}) = ${dp[i][j]}`,
        },
      });
    }
  }

  const ans = dp[m][n];
  builder.push({
    activeLine: 5,
    narration: `Finished! Longest Common Subsequence length = ${ans}.`,
    operationCount: ops,
    variables: { result: ans },
    state: {
      kind: 'dp-table',
      colHeaders,
      rows: makeRows(null, null, [], true),
      formula: `Output = ${ans}`,
      resultBanner: `Output: ${ans}`,
    },
  });

  return builder.build('longest-common-subsequence', 'optimal', summary, String(ans));
}

export const LCS_TRACE: TraceRegistration = {
  generate: generateLcs,
  formatInput: (input) => `${input['text1'] ?? 'abcde'} | ${input['text2'] ?? 'ace'}`,
  parseInput: parseLcsInput,
  inputHint: 'Format: "abcde | ace" (two strings, 1–7 chars each)',
};
