import { AlgorithmApproach, AlgorithmTrace, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseCourseInput(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    return { ok: false, error: 'Format: "4 | 1,0; 2,0; 3,1; 3,2" (numCourses | course,prereq; ...).' };
  }
  const numCourses = Number(parts[0]);
  if (!Number.isInteger(numCourses) || numCourses < 1 || numCourses > 6) {
    return { ok: false, error: 'numCourses must be between 1 and 6.' };
  }
  const prerequisites: [number, number][] = [];
  if (parts[1]) {
    for (const pair of parts[1].split(';').map((s) => s.trim()).filter(Boolean)) {
      const [a, b] = pair.split(',').map((v) => Number(v.trim()));
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a >= numCourses || b < 0 || b >= numCourses) {
        return { ok: false, error: `Invalid prerequisite "${pair}" for ${numCourses} courses.` };
      }
      prerequisites.push([a, b]);
    }
  }
  return { ok: true, input: { numCourses, prerequisites } };
}

function generateCourseSchedule(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const n = (input['numCourses'] as number) ?? 4;
  const prereqs = (input['prerequisites'] as [number, number][]) ?? [
    [1, 0],
    [2, 0],
    [3, 1],
    [3, 2],
  ];
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg = new Array<number>(n).fill(0);
  for (const [c, p] of prereqs) {
    adj[p].push(c);
    indeg[c]++;
  }

  const builder = new TraceBuilder();
  const summary = `numCourses=${n}, prereqs=${JSON.stringify(prereqs)}`;

  // Place nodes cleanly in a circle inside 600x280
  const coords = Array.from({ length: n }, (_, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return {
      x: Math.round(300 + Math.cos(angle) * 165),
      y: Math.round(135 + Math.sin(angle) * 90),
    };
  });

  const q: number[] = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);

  const takenSet = new Set<number>();
  const traversedEdges = new Set<string>();
  let taken = 0;
  let ops = 0;

  const makeGraph = (activeNode: number | null, activeEdge: string | null = null, showCycle = false) => ({
    directed: true,
    nodes: Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: `C${i}`,
      x: coords[i].x,
      y: coords[i].y,
      state: (showCycle && !takenSet.has(i)
        ? 'cycle'
        : i === activeNode
          ? 'active'
          : takenSet.has(i)
            ? 'visited'
            : q.includes(i)
              ? 'queued'
              : 'default') as 'default' | 'active' | 'visited' | 'queued' | 'cycle',
      badge: `in:${indeg[i]}`,
    })),
    edges: prereqs.map(([c, p]) => {
      const key = `${p}->${c}`;
      return {
        from: String(p),
        to: String(c),
        state: (key === activeEdge ? 'active' : traversedEdges.has(key) ? 'traversed' : 'default') as
          | 'default'
          | 'active'
          | 'traversed',
      };
    }),
  });

  builder.push({
    activeLine: 2,
    narration: `Build dependency graph & in-degrees. Courses with in-degree 0 enter queue: [${q.map((c) => `C${c}`).join(', ')}].`,
    invariant: 'Only courses with in-degree 0 have all prerequisites satisfied.',
    operationCount: ops,
    variables: { taken, queue: `[${q.join(', ')}]` },
    prediction: {
      question: 'In Kahn’s topological sort, which courses can be taken first?',
      options: [
        'Courses with in-degree == 0 (no unmet prerequisites)',
        'Courses with the highest in-degree',
        'Always Course 0 even if it has prerequisites',
      ],
      correctIndex: 0,
      explanation: 'A course with in-degree 0 has zero prerequisites blocking it.',
    },
    state: {
      kind: 'grid-graph',
      graph: makeGraph(null),
      frontier: { title: 'Ready Queue (in=0)', items: q.map((c) => `C${c}`) },
      auxMap: {
        title: 'In-degrees',
        entries: indeg.map((d, i) => ({ key: `C${i}`, value: String(d), highlight: d === 0 })),
      },
    },
  });

  while (q.length > 0) {
    const u = q.shift()!;
    ops++;
    taken++;
    takenSet.add(u);

    for (const v of adj[u]) {
      indeg[v]--;
      traversedEdges.add(`${u}->${v}`);
      if (indeg[v] === 0) q.push(v);
    }

    builder.push({
      activeLine: 4,
      narration: `Complete C${u} (taken=${taken}). Decrement dependents [${adj[u].map((v) => `C${v}`).join(', ') || 'none'}].`,
      invariant: 'Completing a course unlocks dependents whose in-degree hits 0.',
      operationCount: ops,
      variables: { completed: `C${u}`, taken, queue: `[${q.join(', ')}]` },
      prediction:
        ops === 1
          ? {
              question: 'If a directed cycle exists among remaining courses, what will happen to the queue?',
              options: [
                'Every node in the cycle stays at in-degree >= 1, so the queue runs empty with taken < numCourses',
                'The queue loops forever',
                'In-degree becomes negative',
              ],
              correctIndex: 0,
              explanation: 'Nodes inside a cycle wait on each other, so their in-degrees never drop to 0 and taken < numCourses.',
            }
          : undefined,
      state: {
        kind: 'grid-graph',
        graph: makeGraph(u),
        frontier: { title: 'Ready Queue (in=0)', items: q.map((c) => `C${c}`) },
        auxMap: {
          title: 'In-degrees',
          entries: indeg.map((d, i) => ({ key: `C${i}`, value: String(d), highlight: d === 0 && !takenSet.has(i) })),
        },
        auxMetrics: [{ label: 'Taken', value: `${taken} / ${n}`, changed: true }],
      },
    });
  }

  const canFinish = taken === n;
  builder.push({
    activeLine: 5,
    narration: canFinish
      ? `All ${n} courses completed! No cycle -> return true.`
      : `Queue empty with only ${taken}/${n} courses completed -> cycle detected! Return false.`,
    operationCount: ops,
    variables: { taken, numCourses: n, canFinish },
    state: {
      kind: 'grid-graph',
      graph: makeGraph(null, null, !canFinish),
      auxMetrics: [{ label: 'Taken', value: `${taken} / ${n}` }],
      resultBanner: `Output: ${canFinish}`,
    },
  });

  return builder.build('course-schedule', 'optimal', summary, String(canFinish));
}

export const COURSE_SCHEDULE_TRACE: TraceRegistration = {
  generate: generateCourseSchedule,
  formatInput: (input) =>
    `${input['numCourses'] ?? 4} | ${((input['prerequisites'] as [number, number][]) ?? []).map((p) => p.join(',')).join('; ')}`,
  parseInput: parseCourseInput,
  inputHint: 'Format: "4 | 1,0; 2,0; 3,1; 3,2" (courses | course,prereq; ...)',
};
