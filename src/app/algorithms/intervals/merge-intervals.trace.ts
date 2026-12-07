import { AlgorithmApproach, AlgorithmTrace, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseIntervalsList(text: string): [number, number][] | string {
  const parts = text
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length < 1 || parts.length > 8) {
    return 'Provide 1–8 intervals separated by ";" (e.g., "1,3; 8,10; 2,6; 15,18").';
  }
  const out: [number, number][] = [];
  for (const p of parts) {
    const [a, b] = p.split(',').map((v) => Number(v.trim()));
    if (!Number.isInteger(a) || !Number.isInteger(b) || a > b || Math.abs(a) > 999 || Math.abs(b) > 999) {
      return `Invalid interval "${p}". Use start <= end integers.`;
    }
    out.push([a, b]);
  }
  return out;
}

function generateMergeIntervals(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const raw = (input['intervals'] as [number, number][]) ?? [
    [1, 3],
    [8, 10],
    [2, 6],
    [15, 18],
  ];
  const sorted = raw.map(([s, e]) => [s, e] as [number, number]).sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [[sorted[0][0], sorted[0][1]]];
  const builder = new TraceBuilder();
  const summary = `intervals = ${JSON.stringify(raw)}`;
  let ops = 1;
  let askedOverlap = false;

  builder.push({
    activeLine: 1,
    narration: `Sort intervals by start time: ${sorted.map(([s, e]) => `[${s},${e}]`).join(', ')}. Seed merged with [${merged[0][0]},${merged[0][1]}].`,
    invariant: 'Sorted start times guarantee any overlap must occur with the LAST interval in merged.',
    operationCount: ops,
    variables: { i: 0, merged: JSON.stringify(merged) },
    prediction: {
      question: 'Why do we sort intervals by start time BEFORE merging?',
      options: [
        'So overlapping intervals sit next to each other and we only ever compare against merged[-1]',
        'So intervals are sorted by length',
        'Because merging requires O(n^2) comparisons otherwise',
      ],
      correctIndex: 0,
      explanation: 'Sorting by start time ensures any interval starting <= merged[-1][1] overlaps with the last merged block.',
    },
    state: {
      kind: 'array-pointers',
      items: sorted.map(([s, e], idx) => ({
        value: `[${s},${e}]`,
        state: idx === 0 ? 'found' : 'default',
      })),
      pointers: [{ name: 'seed', index: 0, color: 'emerald' }],
      auxMetrics: [{ label: 'Merged', value: merged.map(([s, e]) => `[${s},${e}]`).join(', ') }],
    },
  });

  for (let i = 1; i < sorted.length; i++) {
    ops++;
    const [s, e] = sorted[i];
    const last = merged[merged.length - 1];
    const overlaps = s <= last[1];

    const prediction =
      !askedOverlap
        ? {
            question: `Current interval [${s},${e}] vs last merged [${last[0]},${last[1]}]. What should happen?`,
            options: [
              overlaps
                ? `Merge them: set end = max(${last[1]}, ${e}) = ${Math.max(last[1], e)}`
                : `No overlap (${s} > ${last[1]}) -> push [${s},${e}] as a new interval`,
              overlaps
                ? `Always overwrite end = ${e} without max()`
                : `Merge them anyway into [${last[0]},${e}]`,
              'Discard the shorter interval',
            ],
            correctIndex: 0,
            explanation: overlaps
              ? `Using max(${last[1]}, ${e}) prevents shrinking the merged interval when one interval is nested inside another.`
              : `Since ${s} > ${last[1]}, there is a gap so [${s},${e}] starts a new merged group.`,
          }
        : undefined;
    if (prediction) askedOverlap = true;

    if (overlaps) {
      last[1] = Math.max(last[1], e);
    } else {
      merged.push([s, e]);
    }

    builder.push({
      activeLine: overlaps ? 4 : 5,
      narration: overlaps
        ? `[${s},${e}] overlaps last merged (start ${s} <= end ${last[1]} before/after max) -> merged end = ${last[1]}.`
        : `[${s},${e}] does not overlap (start ${s} > prev end) -> append [${s},${e}].`,
      invariant: 'merged contains disjoint intervals in sorted order.',
      operationCount: ops,
      variables: { i, curr: `[${s},${e}]`, overlaps, mergedCount: merged.length },
      prediction,
      state: {
        kind: 'array-pointers',
        items: sorted.map(([cs, ce], idx) => ({
          value: `[${cs},${ce}]`,
          state: idx === i ? (overlaps ? 'comparing' : 'active') : idx < i ? 'visited' in {} ? 'default' : 'found' : 'default',
        })),
        pointers: [{ name: 'i', index: i, color: 'indigo' }],
        auxMetrics: [
          { label: 'Merged', value: merged.map(([ms, me]) => `[${ms},${me}]`).join(', '), changed: true },
        ],
      },
    });
  }

  const outStr = JSON.stringify(merged);
  builder.push({
    activeLine: 6,
    narration: `Done! Merged intervals: ${outStr}.`,
    operationCount: ops,
    variables: { result: outStr },
    state: {
      kind: 'array-pointers',
      items: merged.map(([s, e]) => ({ value: `[${s},${e}]`, state: 'found' })),
      pointers: [],
      resultBanner: `Output: ${outStr}`,
    },
  });

  return builder.build('merge-intervals', 'optimal', summary, outStr);
}

export const MERGE_INTERVALS_TRACE: TraceRegistration = {
  generate: generateMergeIntervals,
  formatInput: (input) => ((input['intervals'] as [number, number][]) ?? []).map(([s, e]) => `${s},${e}`).join('; '),
  parseInput: (raw): ParseInputResult => {
    const parsed = parseIntervalsList(raw);
    if (typeof parsed === 'string') return { ok: false, error: parsed };
    return { ok: true, input: { intervals: parsed } };
  },
  inputHint: 'Format: "1,3; 8,10; 2,6; 15,18" (1–8 intervals)',
};
