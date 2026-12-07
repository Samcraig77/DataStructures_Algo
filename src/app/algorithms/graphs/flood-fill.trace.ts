import { AlgorithmApproach, AlgorithmTrace, GridCellState, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseFloodInput(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 4) {
    return { ok: false, error: 'Format: "1,1,1; 1,1,0; 1,0,1 | 1 | 1 | 2" (grid | sr | sc | color).' };
  }
  const rows = parts[0].split(';').map((r) => r.trim()).filter(Boolean);
  if (rows.length < 1 || rows.length > 5) return { ok: false, error: 'Use 1–5 rows separated by ";".' };
  const image: number[][] = [];
  for (const row of rows) {
    const nums = row.split(',').map((v) => Number(v.trim()));
    if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 99)) {
      return { ok: false, error: 'Grid values must be integers 0–99.' };
    }
    image.push(nums);
  }
  if (image.some((r) => r.length !== image[0].length) || image[0].length > 6) {
    return { ok: false, error: 'All rows must share the same width (1–6 cols).' };
  }
  const sr = Number(parts[1]);
  const sc = Number(parts[2]);
  const color = Number(parts[3]);
  if (
    !Number.isInteger(sr) ||
    !Number.isInteger(sc) ||
    sr < 0 ||
    sr >= image.length ||
    sc < 0 ||
    sc >= image[0].length ||
    !Number.isInteger(color)
  ) {
    return { ok: false, error: 'Ensure sr, sc are valid cell indices and color is an integer.' };
  }
  return { ok: true, input: { image, sr, sc, color } };
}

function generateFloodFill(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const src = (input['image'] as number[][]) ?? [
    [1, 1, 1],
    [1, 1, 0],
    [1, 0, 1],
  ];
  const sr = (input['sr'] as number) ?? 1;
  const sc = (input['sc'] as number) ?? 1;
  const color = (input['color'] as number) ?? 2;
  const image = src.map((r) => [...r]);
  const rows = image.length;
  const cols = image[0].length;
  const orig = image[sr][sc];
  const builder = new TraceBuilder();
  const summary = `start=(${sr},${sc}), color=${color}`;
  const colored = new Set<string>();
  let ops = 0;

  const makeCells = (ar: number | null, ac: number | null) =>
    image.map((row, r) =>
      row.map((val, c) => {
        let state: GridCellState = colored.has(`${r},${c}`) ? 'found' : val === orig ? 'land' : 'default';
        if (r === ar && c === ac) state = 'active';
        return { value: val, state };
      })
    );

  builder.push({
    activeLine: 1,
    narration: `Record orig = image[${sr}][${sc}] = ${orig}; target color = ${color}.`,
    invariant: 'Only pixels matching orig connected 4-directionally should change.',
    operationCount: ops,
    variables: { sr, sc, orig, color },
    prediction: {
      question: `If orig (${orig}) already equals target color (${color}), what MUST happen first?`,
      options: [
        'Return image immediately — otherwise DFS revisits neighbors endlessly',
        'Recolor the entire grid to 0 first',
        'Proceed with DFS anyway; it stops automatically',
      ],
      correctIndex: 0,
      explanation: 'Without a visited set, recoloring a pixel to its own existing color would ping-pong infinitely between neighbors.',
    },
    state: {
      kind: 'grid-graph',
      grid: { cells: makeCells(sr, sc) },
      auxMetrics: [
        { label: 'orig', value: String(orig) },
        { label: 'color', value: String(color) },
      ],
    },
  });

  if (orig === color) {
    builder.push({
      activeLine: 2,
      narration: `orig === color (${color}) -> early return to avoid infinite loop!`,
      operationCount: 1,
      variables: { orig, color },
      state: {
        kind: 'grid-graph',
        grid: { cells: makeCells(sr, sc) },
        resultBanner: `Output: unchanged (${JSON.stringify(image)})`,
      },
    });
    return builder.build('flood-fill', 'optimal', summary, JSON.stringify(image));
  }

  const queue: [number, number][] = [[sr, sc]];
  image[sr][sc] = color;
  colored.add(`${sr},${sc}`);
  let askedNeighbor = false;

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    ops++;
    builder.push({
      activeLine: 3,
      narration: `Recolor (${r}, ${c}) from ${orig} -> ${color} and check 4 neighbors.`,
      invariant: 'Recolor upon enqueue/visit so neighbors never re-enter.',
      operationCount: ops,
      variables: { r, c, orig, color, queueSize: queue.length },
      prediction:
        !askedNeighbor
          ? {
              question: `From (${r}, ${c}), which neighbors get recolored to ${color}?`,
              options: [
                `4-adjacent cells currently equal to orig (${orig})`,
                'All 4-adjacent cells even if their value is 0',
                'Diagonal cells equal to orig',
              ],
              correctIndex: 0,
              explanation: `Different-colored pixels (like 0) act as boundaries; only 4-connected cells equal to orig (${orig}) change.`,
            }
          : undefined,
      state: {
        kind: 'grid-graph',
        grid: { cells: makeCells(r, c) },
        frontier: { title: 'BFS Queue', items: queue.map(([qr, qc]) => `(${qr},${qc})`) },
      },
    });
    askedNeighbor = true;

    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && image[nr][nc] === orig) {
        image[nr][nc] = color;
        colored.add(`${nr},${nc}`);
        queue.push([nr, nc]);
      }
    }
  }

  builder.push({
    activeLine: 4,
    narration: `Flood fill complete!`,
    operationCount: ops,
    variables: { coloredCount: colored.size },
    state: {
      kind: 'grid-graph',
      grid: { cells: makeCells(null, null) },
      resultBanner: `Output: ${JSON.stringify(image)}`,
    },
  });

  return builder.build('flood-fill', 'optimal', summary, JSON.stringify(image));
}

export const FLOOD_FILL_TRACE: TraceRegistration = {
  generate: generateFloodFill,
  formatInput: (input) =>
    `${((input['image'] as number[][]) ?? []).map((r) => r.join(',')).join('; ')} | ${input['sr'] ?? 0} | ${input['sc'] ?? 0} | ${input['color'] ?? 2}`,
  parseInput: parseFloodInput,
  inputHint: 'Format: "1,1,1; 1,1,0; 1,0,1 | 1 | 1 | 2"',
};
