import { AlgorithmApproach, AlgorithmTrace, GridCellState, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseWordSearchInput(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) return { ok: false, error: 'Format: "ABCE; SFCS; ADEE | ABCCED".' };
  const rows = parts[0].split(';').map((s) => s.trim()).filter(Boolean);
  if (rows.length < 1 || rows.length > 4 || rows[0].length < 1 || rows[0].length > 5) {
    return { ok: false, error: 'Board must be 1–4 rows by 1–5 cols.' };
  }
  const board = rows.map((r) => r.split(''));
  if (board.some((r) => r.length !== board[0].length)) {
    return { ok: false, error: 'All board rows must have equal length.' };
  }
  const word = parts[1];
  if (!word || word.length > 12) return { ok: false, error: 'Word must be 1–12 characters.' };
  return { ok: true, input: { board, word } };
}

function generateWordSearch(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const srcBoard = (input['board'] as string[][]) ?? [
    ['A', 'B', 'C', 'E'],
    ['S', 'F', 'C', 'S'],
    ['A', 'D', 'E', 'E'],
  ];
  const word = (input['word'] as string) ?? 'ABCCED';
  const board = srcBoard.map((r) => [...r]);
  const rows = board.length;
  const cols = board[0].length;
  const builder = new TraceBuilder();
  const summary = `word = "${word}"`;
  const pathCells = new Set<string>();
  let ops = 0;
  let askedBacktrack = false;

  const makeCells = (ar: number | null, ac: number | null, foundAll = false) =>
    board.map((row, r) =>
      row.map((val, c) => {
        const key = `${r},${c}`;
        let state: GridCellState = 'default';
        if (pathCells.has(key)) state = foundAll ? 'found' : 'path';
        if (r === ar && c === ac) state = foundAll ? 'found' : 'active';
        return { value: val, state };
      })
    );

  builder.push({
    activeLine: 1,
    narration: `Search board for word "${word}" using DFS backtracking.`,
    invariant: 'Currently active path cells are marked "#" so a single path never reuses a cell.',
    operationCount: ops,
    variables: { word, idx: 0, found: false },
    prediction: {
      question: 'Why must backtracking restore board[r][c] back to its original letter when a branch fails?',
      options: [
        'Because other candidate paths starting elsewhere may still legally use that cell',
        'Because strings in JavaScript are immutable',
        'So the same path can reuse that cell twice',
      ],
      correctIndex: 0,
      explanation: 'Only the *current* path cannot revisit a cell; once we backtrack out of it, future paths must see the original letter again.',
    },
    state: {
      kind: 'grid-graph',
      grid: { cells: makeCells(null, null) },
      auxMetrics: [{ label: 'Target', value: word }],
    },
  });

  const dfs = (r: number, c: number, i: number): boolean => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) {
      return false;
    }
    ops++;
    const tmp = board[r][c];
    board[r][c] = '#';
    pathCells.add(`${r},${c}`);

    const isFinalChar = i === word.length - 1;
    builder.push({
      activeLine: 4,
      narration: `Matched "${tmp}" for word[${i}] at (${r}, ${c}). Path: "${word.slice(0, i + 1)}".`,
      invariant: `Prefix "${word.slice(0, i + 1)}" matched without revisiting cells.`,
      operationCount: ops,
      variables: { r, c, char: tmp, idx: i, matched: word.slice(0, i + 1) },
      prediction:
        !askedBacktrack && i === 1
          ? {
              question: `We matched "${word.slice(0, i + 1)}" and temporarily replaced (${r}, ${c}) with "#". What happens if none of its 4 neighbors match "${word[i + 1] ?? ''}"?`,
              options: [
                `Restore "${tmp}" at (${r}, ${c}) and backtrack to try another branch`,
                'Leave "#" permanently so future searches fail too',
                'Return true anyway',
              ],
              correctIndex: 0,
              explanation: `Restoring "${tmp}" frees the cell for alternative branches while returning false up the dead-end call.`,
            }
          : undefined,
      state: {
        kind: 'grid-graph',
        grid: { cells: makeCells(r, c, isFinalChar) },
        frontier: { title: 'Current Path', items: Array.from(pathCells).map((k) => `(${k})`) },
      },
    });
    if (i === 1) askedBacktrack = true;

    const ok =
      dfs(r + 1, c, i + 1) ||
      dfs(r - 1, c, i + 1) ||
      dfs(r, c + 1, i + 1) ||
      dfs(r, c - 1, i + 1);

    if (ok) return true;

    board[r][c] = tmp;
    pathCells.delete(`${r},${c}`);
    return false;
  };

  let found = false;
  for (let r = 0; r < rows && !found; r++) {
    for (let c = 0; c < cols && !found; c++) {
      if (board[r][c] === word[0]) {
        if (dfs(r, c, 0)) found = true;
      }
    }
  }

  builder.push({
    activeLine: found ? 1 : 5,
    narration: found ? `Found word "${word}" on the board! Return true.` : `Exhausted all starting cells — "${word}" not found. Return false.`,
    operationCount: ops,
    variables: { word, found },
    state: {
      kind: 'grid-graph',
      grid: { cells: makeCells(null, null, found) },
      resultBanner: `Output: ${found}`,
    },
  });

  return builder.build('word-search', 'optimal', summary, String(found));
}

export const WORD_SEARCH_TRACE: TraceRegistration = {
  generate: generateWordSearch,
  formatInput: (input) => `${((input['board'] as string[][]) ?? []).map((r) => r.join('')).join('; ')} | ${input['word'] ?? ''}`,
  parseInput: parseWordSearchInput,
  inputHint: 'Format: "ABCE; SFCS; ADEE | ABCCED"',
};
