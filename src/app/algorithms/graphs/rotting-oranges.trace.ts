import { AlgorithmApproach, AlgorithmTrace, GridCellState, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseOrangesGrid(raw: string): ParseInputResult {
  const rows = raw.split(';').map((r) => r.trim()).filter(Boolean);
  if (rows.length < 1 || rows.length > 5) return { ok: false, error: 'Use 1–5 rows separated by ";".' };
  const grid: number[][] = [];
  for (const row of rows) {
    const nums = row.split(',').map((v) => Number(v.trim()));
    if (nums.some((n) => n !== 0 && n !== 1 && n !== 2)) {
      return { ok: false, error: 'Values must be 0 (empty), 1 (fresh), or 2 (rotten).' };
    }
    grid.push(nums);
  }
  if (grid.some((r) => r.length !== grid[0].length) || grid[0].length > 6) {
    return { ok: false, error: 'All rows must share the same width (1–6 cols).' };
  }
  return { ok: true, input: { grid } };
}

function generateRottingOranges(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const src = (input['grid'] as number[][]) ?? [
    [2, 1, 1],
    [1, 1, 0],
    [0, 1, 1],
  ];
  const grid = src.map((r) => [...r]);
  const rows = grid.length;
  const cols = grid[0].length;
  const builder = new TraceBuilder();
  const summary = `${rows}x${cols} oranges`;

  const queue: [number, number][] = [];
  let fresh = 0;
  let mins = 0;
  let ops = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }

  const makeCells = (newlyRotten: Set<string> = new Set()) =>
    grid.map((row, r) =>
      row.map((val, c) => {
        let state: GridCellState = val === 2 ? 'rotten' : val === 1 ? 'fresh' : 'default';
        if (newlyRotten.has(`${r},${c}`)) state = 'active';
        return { value: val, state };
      })
    );

  builder.push({
    activeLine: 1,
    narration: `Seed multi-source BFS queue with ${queue.length} rotten orange(s); ${fresh} fresh remaining.`,
    invariant: 'All initially rotten oranges spread simultaneously from minute 0.',
    operationCount: ops,
    variables: { mins, fresh, queueSize: queue.length },
    prediction: {
      question: 'Why enqueue ALL initially rotten oranges BEFORE starting the BFS loop?',
      options: [
        'Because rot spreads simultaneously from every rotten orange in parallel each minute (multi-source BFS)',
        'Because only the top-left orange can spread rot',
        'To count empty cells',
      ],
      correctIndex: 0,
      explanation: 'Multi-source BFS tracks true minimum elapsed minutes when multiple sources rot neighbors at the same time.',
    },
    state: {
      kind: 'grid-graph',
      grid: { cells: makeCells() },
      frontier: { title: 'Rotten Queue', items: queue.map(([r, c]) => `(${r},${c})`) },
      auxMetrics: [
        { label: 'Minutes', value: '0' },
        { label: 'Fresh Left', value: String(fresh) },
      ],
    },
  });

  while (queue.length > 0 && fresh > 0) {
    const levelSize = queue.length;
    const newlyRotten = new Set<string>();
    for (let i = 0; i < levelSize; i++) {
      const [r, c] = queue.shift()!;
      ops++;
      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          newlyRotten.add(`${nr},${nc}`);
          queue.push([nr, nc]);
        }
      }
    }
    mins++;

    builder.push({
      activeLine: 4,
      narration: `Minute ${mins}: ${newlyRotten.size} orange(s) rotted; ${fresh} fresh left.`,
      invariant: 'Each BFS level equals 1 elapsed minute.',
      operationCount: ops,
      variables: { mins, fresh, rottedThisMin: newlyRotten.size },
      prediction:
        mins === 1
          ? {
              question: 'Why stop the BFS loop when fresh == 0 even if queue still contains rotten oranges?',
              options: [
                'Because no fresh oranges remain to rot — ticking another minute would overcount by 1',
                'Because rotten oranges turn fresh after 1 minute',
                'Because empty cells (0) turn rotten next',
              ],
              correctIndex: 0,
              explanation: 'Guarding with (queue not empty AND fresh > 0) prevents incrementing minutes after the last fresh orange already rotted.',
            }
          : undefined,
      state: {
        kind: 'grid-graph',
        grid: { cells: makeCells(newlyRotten) },
        frontier: { title: 'Next Minute Queue', items: queue.map(([r, c]) => `(${r},${c})`) },
        auxMetrics: [
          { label: 'Minutes', value: String(mins), changed: true },
          { label: 'Fresh Left', value: String(fresh), changed: true },
        ],
      },
    });
  }

  const ans = fresh === 0 ? mins : -1;
  builder.push({
    activeLine: 5,
    narration: ans === -1 ? `Isolated fresh orange(s) remain -> return -1.` : `All oranges rotted in ${ans} minute(s)!`,
    operationCount: ops,
    variables: { result: ans, fresh },
    state: {
      kind: 'grid-graph',
      grid: { cells: makeCells() },
      auxMetrics: [
        { label: 'Minutes', value: String(mins) },
        { label: 'Fresh Left', value: String(fresh) },
      ],
      resultBanner: `Output: ${ans}`,
    },
  });

  return builder.build('rotting-oranges', 'optimal', summary, String(ans));
}

export const ROTTING_ORANGES_TRACE: TraceRegistration = {
  generate: generateRottingOranges,
  formatInput: (input) => ((input['grid'] as number[][]) ?? []).map((r) => r.join(',')).join('; '),
  parseInput: parseOrangesGrid,
  inputHint: 'Format: "2,1,1; 1,1,0; 0,1,1" (0=empty, 1=fresh, 2=rotten)',
};
