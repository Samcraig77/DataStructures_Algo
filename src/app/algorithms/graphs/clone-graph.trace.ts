import { AlgorithmApproach, AlgorithmTrace, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseAdjList(raw: string): ParseInputResult {
  if (!raw.trim()) {
    return { ok: false, error: 'Use ";" between 1–5 nodes (1-based neighbors, or "-" for isolated), e.g. "2,4; 1,3; 2,4; 1,3".' };
  }
  const parts = raw.split(';').map((s) => s.trim());
  if (parts.length < 1 || parts.length > 5) {
    return { ok: false, error: 'Use ";" between 1–5 nodes (1-based neighbors), e.g. "2,4; 1,3; 2,4; 1,3".' };
  }
  const n = parts.length;
  const adjList: number[][] = [];
  for (const part of parts) {
    if (!part || part === '-') {
      adjList.push([]);
      continue;
    }
    const nums = part.split(',').map((v) => Number(v.trim()));
    if (nums.some((x) => !Number.isInteger(x) || x < 1 || x > n)) {
      return { ok: false, error: `Neighbors must be 1..${n}.` };
    }
    adjList.push(nums);
  }
  return { ok: true, input: { adjList } };
}

function generateCloneGraph(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const adjList = (input['adjList'] as number[][]) ?? [
    [2, 4],
    [1, 3],
    [2, 4],
    [1, 3],
  ];
  const n = adjList.length;
  const builder = new TraceBuilder();
  const summary = `adjList = ${JSON.stringify(adjList)}`;

  const coords = Array.from({ length: n }, (_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return {
      x: Math.round(300 + Math.cos(angle) * 155),
      y: Math.round(135 + Math.sin(angle) * 88),
    };
  });

  const uniqueEdges: [number, number][] = [];
  const seenEdge = new Set<string>();
  for (let u = 1; u <= n; u++) {
    for (const v of adjList[u - 1]) {
      const key = u < v ? `${u}-${v}` : `${v}-${u}`;
      if (!seenEdge.has(key)) {
        seenEdge.add(key);
        uniqueEdges.push([u, v]);
      }
    }
  }

  const clones = new Map<number, string>();
  const traversedEdges = new Set<string>();
  let ops = 0;
  let askedCycleReuse = false;

  const makeGraph = (activeNode: number | null, activeEdge: string | null = null) => ({
    directed: false,
    nodes: Array.from({ length: n }, (_, idx) => {
      const id = idx + 1;
      return {
        id: String(id),
        label: String(id),
        x: coords[idx].x,
        y: coords[idx].y,
        state: (id === activeNode ? 'active' : clones.has(id) ? 'visited' : 'default') as
          | 'default'
          | 'active'
          | 'visited',
        badge: clones.has(id) ? `cloned` : undefined,
      };
    }),
    edges: uniqueEdges.map(([u, v]) => {
      const k1 = `${u}-${v}`;
      const k2 = `${v}-${u}`;
      return {
        from: String(u),
        to: String(v),
        state: (k1 === activeEdge || k2 === activeEdge
          ? 'active'
          : traversedEdges.has(k1)
            ? 'traversed'
            : 'default') as 'default' | 'active' | 'traversed',
      };
    }),
  });

  builder.push({
    activeLine: 2,
    narration: 'Initialize clones map (original -> cloned node) and start DFS at node 1.',
    invariant: 'clones map both prevents infinite cycles and returns shared references.',
    operationCount: ops,
    variables: { current: 1, clonedCount: 0 },
    prediction: {
      question: 'When cloning node n, MUST we insert clones[n] = copy BEFORE recursing into neighbors?',
      options: [
        'Yes — so any cycle returning to n finds clones[n] already in the map instead of recursing forever',
        'No — insert into clones only after cloning all neighbors',
        'Clones map is unnecessary in undirected graphs',
      ],
      correctIndex: 0,
      explanation: 'Registering the clone before recursing breaks cycles immediately when a neighbor points back to an ancestor.',
    },
    state: {
      kind: 'grid-graph',
      graph: makeGraph(1),
      auxMap: { title: 'clones Map', entries: [] },
    },
  });

  const dfs = (u: number) => {
    ops++;
    if (clones.has(u)) {
      const prediction = !askedCycleReuse
        ? {
            question: `Neighbor ${u} is already in clones! What do we return?`,
            options: [
              `Return existing clones[${u}] directly so the graph structure & cycles match`,
              'Create a second fresh copy of node ' + u,
              'Return null',
            ],
            correctIndex: 0,
            explanation: 'Reusing the existing clone preserves shared graph edges instead of duplicating nodes or looping forever.',
          }
        : undefined;
      if (prediction) askedCycleReuse = true;

      builder.push({
        activeLine: 3,
        narration: `Node ${u} is already in clones -> reuse existing clone (${clones.get(u)})!`,
        operationCount: ops,
        variables: { current: u, cacheHit: true, clonedCount: clones.size },
        prediction,
        state: {
          kind: 'grid-graph',
          graph: makeGraph(u),
          auxMap: {
            title: 'clones Map',
            entries: Array.from(clones.entries()).map(([k, v]) => ({
              key: `orig(${k})`,
              value: v,
              highlight: k === u,
            })),
          },
        },
      });
      return;
    }

    clones.set(u, `copy(${u})`);
    builder.push({
      activeLine: 4,
      narration: `Create copy(${u}), store in clones BEFORE exploring neighbors [${adjList[u - 1].join(', ')}].`,
      operationCount: ops,
      variables: { current: u, cacheHit: false, clonedCount: clones.size },
      state: {
        kind: 'grid-graph',
        graph: makeGraph(u),
        auxMap: {
          title: 'clones Map',
          entries: Array.from(clones.entries()).map(([k, v]) => ({
            key: `orig(${k})`,
            value: v,
            highlight: k === u,
          })),
        },
      },
    });

    for (const v of adjList[u - 1]) {
      const key = u < v ? `${u}-${v}` : `${v}-${u}`;
      traversedEdges.add(key);
      dfs(v);
    }
  };

  dfs(1);

  builder.push({
    activeLine: 5,
    narration: `Deep clone complete! All ${clones.size} node(s) cloned safely.`,
    operationCount: ops,
    variables: { clonedCount: clones.size },
    state: {
      kind: 'grid-graph',
      graph: makeGraph(null),
      auxMap: {
        title: 'clones Map',
        entries: Array.from(clones.entries()).map(([k, v]) => ({
          key: `orig(${k})`,
          value: v,
          highlight: true,
        })),
      },
      resultBanner: `Output: Cloned ${clones.size} node(s) (${JSON.stringify(adjList)})`,
    },
  });

  return builder.build('clone-graph', 'optimal', summary, JSON.stringify(adjList));
}

export const CLONE_GRAPH_TRACE: TraceRegistration = {
  generate: generateCloneGraph,
  formatInput: (input) =>
    ((input['adjList'] as number[][]) ?? []).map((n) => (n.length > 0 ? n.join(',') : '-')).join('; '),
  parseInput: parseAdjList,
  inputHint: 'Format: "2,4; 1,3; 2,4; 1,3" (use "-" for a node with no neighbors)',
};
