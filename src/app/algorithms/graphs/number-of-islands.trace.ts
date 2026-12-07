import { AlgorithmApproach, AlgorithmTrace, GridCellState, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseBinaryGrid(raw: string): ParseInputResult {
  const rows = raw
    .split(';')
    .map((r) => r.trim())
    .filter(Boolean);
  if (rows.length < 1 || rows.length > 5) {
    return { ok: false, error: 'Use ";" between 1–5 rows (e.g., "1100; 1100; 0010; 0001").' };
  }
  const grid: string[][] = [];
  const width = rows[0].replace(/[^01]/g, '').length;
  if (width < 1 || width > 6) {
    return { ok: false, error: 'Each row must have 1–6 binary digits (0 or 1).' };
  }
  for (const row of rows) {
    const clean = row.replace(/\s+/g, '');
    if (!/^[01]+$/.test(clean) || clean.length !== width) {
      return { ok: false, error: `All rows must be ${width} chars of 0/1.` };
    }
    grid.push(clean.split(''));
  }
  return { ok: true, input: { grid } };
}

function generateNumberOfIslands(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const srcGrid = (input['grid'] as string[][]) ?? [
    ['1', '1', '0', '0', '0'],
    ['1', '1', '0', '0', '0'],
    ['0', '0', '1', '0', '0'],
    ['0', '0', '0', '1', '1'],
  ];
  const grid = srcGrid.map((row) => [...row]);
  const rows = grid.length;
  const cols = grid[0].length;
  const builder = new TraceBuilder();
  const summary = `${rows}x${cols} grid`;
  let count = 0;
  let ops = 0;
  let askedDiagonal = false;

  const snapshotCells = (activeR: number | null, activeC: number | null) =>
    grid.map((row, r) =>
      row.map((val, c) => {
        let state: GridCellState = val === '1' ? 'land' : val === '#' ? 'visited' : 'water';
        if (r === activeR && c === activeC) state = 'active';
        return { value: val === '#' ? '✓' : val, state };
      })
    );

  builder.push({
    activeLine: 1,
    narration: 'Scan the grid. Each unvisited "1" starts a flood-fill that sinks its whole island.',
    invariant: 'Any cell marked ✓ has already been counted as part of an island.',
    operationCount: ops,
    variables: { r: null, c: null, count: 0 },
    prediction: {
      question: 'When scanning finds an unvisited "1", why sink the entire connected component before continuing?',
      options: [
        'So the outer loop never double-counts other land cells belonging to the same island',
        'To turn the whole grid into 1s',
        'Because diagonal neighbors also belong to the same island',
      ],
      correctIndex: 0,
      explanation: 'Marking every connected cell of the island as visited ensures each island increments count exactly once.',
    },
    state: {
      kind: 'grid-graph',
      grid: { cells: snapshotCells(null, null) },
      auxMetrics: [{ label: 'Islands', value: '0' }],
    },
  });

  const sink = (sr: number, sc: number) => {
    const queue: [number, number][] = [[sr, sc]];
    grid[sr][sc] = '#';
    while (queue.length > 0) {
      const [r, c] = queue.shift()!;
      ops++;
      builder.push({
        activeLine: 4,
        narration: `Island #${count}: visit (${r}, ${c}) and mark visited.`,
        invariant: 'Only 4-directional neighbors (up, down, left, right) connect.',
        operationCount: ops,
        variables: { r, c, count, frontierSize: queue.length },
        prediction:
          count === 1 && !askedDiagonal
            ? {
                question: `Flood-filling from (${r}, ${c}). Which neighbors count as connected land?`,
                options: [
                  'Only the 4 orthogonal neighbors (up, down, left, right) — never diagonals',
                  'All 8 surrounding cells including diagonals',
                  'Only right and down neighbors',
                ],
                correctIndex: 0,
                explanation: 'By definition, islands connect horizontally and vertically only; diagonal "1"s are separate islands.',
              }
            : undefined,
        state: {
          kind: 'grid-graph',
          grid: { cells: snapshotCells(r, c) },
          frontier: {
            title: 'BFS Queue',
            items: queue.map(([qr, qc]) => `(${qr},${qc})`),
          },
          auxMetrics: [{ label: 'Islands', value: String(count) }],
        },
      });
      if (count === 1) askedDiagonal = true;

      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === '1') {
          grid[nr][nc] = '#';
          queue.push([nr, nc]);
        }
      }
    }
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ops++;
      if (grid[r][c] === '1') {
        count++;
        builder.push({
          activeLine: 3,
          narration: `Found new land cell at (${r}, ${c})! Increment count = ${count} and flood-fill.`,
          operationCount: ops,
          variables: { r, c, count },
          state: {
            kind: 'grid-graph',
            grid: { cells: snapshotCells(r, c) },
            auxMetrics: [{ label: 'Islands', value: String(count), changed: true }],
          },
        });
        sink(r, c);
      }
    }
  }

  builder.push({
    activeLine: 5,
    narration: `Grid scan finished! Total islands found: ${count}.`,
    operationCount: ops,
    variables: { count },
    state: {
      kind: 'grid-graph',
      grid: { cells: snapshotCells(null, null) },
      auxMetrics: [{ label: 'Islands', value: String(count) }],
      resultBanner: `Output: ${count}`,
    },
  });

  return builder.build('number-of-islands', 'optimal', summary, String(count));
}

export const ISLANDS_TRACE: TraceRegistration = {
  generate: generateNumberOfIslands,
  formatInput: (input) => ((input['grid'] as string[][]) ?? []).map((r) => r.join('')).join('; '),
  parseInput: parseBinaryGrid,
  inputHint: 'Format: "11000; 11000; 00100; 00011" (rows separated by ";")',
};
