import { AlgorithmApproach, AlgorithmTrace, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseInsertInterval(raw: string): ParseInputResult {
  const sections = raw.split('|').map((s) => s.trim());
  if (sections.length !== 2) {
    return { ok: false, error: 'Format: "1,2; 3,5; 6,7; 8,10; 12,16 | 4,8" (sorted intervals | newInterval).' };
  }
  const parts = sections[0].split(';').map((s) => s.trim()).filter(Boolean);
  if (parts.length > 7) return { ok: false, error: 'Use at most 7 existing intervals.' };
  const intervals: [number, number][] = [];
  for (const p of parts) {
    const [a, b] = p.split(',').map((v) => Number(v.trim()));
    if (!Number.isInteger(a) || !Number.isInteger(b) || a > b) {
      return { ok: false, error: `Invalid interval "${p}".` };
    }
    intervals.push([a, b]);
  }
  intervals.sort((a, b) => a[0] - b[0]);

  const [ns, ne] = sections[1].split(',').map((v) => Number(v.trim()));
  if (!Number.isInteger(ns) || !Number.isInteger(ne) || ns > ne) {
    return { ok: false, error: 'Invalid newInterval. Use "start,end" with start <= end.' };
  }
  return { ok: true, input: { intervals, newInterval: [ns, ne] } };
}

function generateInsertInterval(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const intervals = ((input['intervals'] as [number, number][]) ?? [
    [1, 2],
    [3, 5],
    [6, 7],
    [8, 10],
    [12, 16],
  ]).map(([s, e]) => [s, e] as [number, number]);
  let newIv: [number, number] = [...((input['newInterval'] as [number, number]) ?? [4, 8])] as [number, number];

  const builder = new TraceBuilder();
  const summary = `intervals = ${JSON.stringify(intervals)}, new = ${JSON.stringify(newIv)}`;
  const res: [number, number][] = [];
  let i = 0;
  let ops = 0;
  let askedMergePhase = false;

  builder.push({
    activeLine: 1,
    narration: `3-phase scan inserting [${newIv[0]},${newIv[1]}]: (1) strictly before, (2) overlapping merge, (3) strictly after.`,
    invariant: 'Because intervals is already sorted and disjoint, no re-sorting is needed (O(n) time).',
    operationCount: ops,
    variables: { i: 0, newIv: `[${newIv[0]},${newIv[1]}]`, resCount: 0 },
    prediction: {
      question: `When is an existing interval [s, e] guaranteed strictly BEFORE newInterval [${newIv[0]},${newIv[1]}] with zero overlap?`,
      options: [
        `When e < ${newIv[0]} (it ends strictly before newInterval starts)`,
        `When s < ${newIv[0]}`,
        `When e <= ${newIv[1]}`,
      ],
      correctIndex: 0,
      explanation: 'If an interval ends strictly before newInterval starts (iv[1] < new[0]), they cannot touch or overlap.',
    },
    state: {
      kind: 'array-pointers',
      items: intervals.map(([s, e]) => ({ value: `[${s},${e}]`, state: 'default' })),
      pointers: [{ name: 'i', index: 0, color: 'indigo' }],
      auxMetrics: [{ label: 'newInterval', value: `[${newIv[0]},${newIv[1]}]` }],
    },
  });

  // Phase 1: strictly before
  while (i < intervals.length && intervals[i][1] < newIv[0]) {
    ops++;
    res.push(intervals[i]);
    builder.push({
      activeLine: 2,
      narration: `Phase 1: [${intervals[i][0]},${intervals[i][1]}] ends before ${newIv[0]} -> copy directly to result.`,
      operationCount: ops,
      variables: { i, curr: `[${intervals[i][0]},${intervals[i][1]}]`, newIv: `[${newIv[0]},${newIv[1]}]` },
      state: {
        kind: 'array-pointers',
        items: intervals.map(([s, e], idx) => ({
          value: `[${s},${e}]`,
          state: idx <= i ? 'found' : 'default',
        })),
        pointers: [{ name: 'i', index: i, color: 'emerald' }],
        auxMetrics: [
          { label: 'newInterval', value: `[${newIv[0]},${newIv[1]}]` },
          { label: 'Result', value: res.map(([s, e]) => `[${s},${e}]`).join(', '), changed: true },
        ],
      },
    });
    i++;
  }

  // Phase 2: overlapping merge
  while (i < intervals.length && intervals[i][0] <= newIv[1]) {
    ops++;
    const curr = intervals[i];
    const prediction = !askedMergePhase
      ? {
          question: `[${curr[0]},${curr[1]}] overlaps [${newIv[0]},${newIv[1]}] (${curr[0]} <= ${newIv[1]}). How does newInterval update?`,
          options: [
            `Expand to [min(${newIv[0]}, ${curr[0]}), max(${newIv[1]}, ${curr[1]})]`,
            `Replace newInterval with [${curr[0]}, ${curr[1]}]`,
            'Stop scanning immediately',
          ],
          correctIndex: 0,
          explanation: 'Taking min of starts and max of ends folds every overlapping interval into one combined span.',
        }
      : undefined;
    if (prediction) askedMergePhase = true;

    newIv = [Math.min(newIv[0], curr[0]), Math.max(newIv[1], curr[1])];
    builder.push({
      activeLine: 3,
      narration: `Phase 2: merge [${curr[0]},${curr[1]}] into newInterval -> [${newIv[0]},${newIv[1]}].`,
      operationCount: ops,
      variables: { i, mergedWith: `[${curr[0]},${curr[1]}]`, newIv: `[${newIv[0]},${newIv[1]}]` },
      prediction,
      state: {
        kind: 'array-pointers',
        items: intervals.map(([s, e], idx) => ({
          value: `[${s},${e}]`,
          state: idx === i ? 'comparing' : idx < i ? 'discarded' : 'default',
        })),
        pointers: [{ name: 'i', index: i, color: 'amber' }],
        auxMetrics: [
          { label: 'newInterval', value: `[${newIv[0]},${newIv[1]}]`, changed: true },
          { label: 'Result', value: res.map(([s, e]) => `[${s},${e}]`).join(', ') || '[]' },
        ],
      },
    });
    i++;
  }

  // Push merged newIv + remaining
  ops++;
  res.push(newIv);
  while (i < intervals.length) {
    ops++;
    res.push(intervals[i++]);
  }

  const outStr = JSON.stringify(res);
  builder.push({
    activeLine: 5,
    narration: `Phase 3: append [${newIv[0]},${newIv[1]}] and any remaining intervals -> ${outStr}.`,
    operationCount: ops,
    variables: { result: outStr },
    state: {
      kind: 'array-pointers',
      items: res.map(([s, e]) => ({ value: `[${s},${e}]`, state: 'found' })),
      pointers: [],
      resultBanner: `Output: ${outStr}`,
    },
  });

  return builder.build('insert-interval', 'optimal', summary, outStr);
}

export const INSERT_INTERVAL_TRACE: TraceRegistration = {
  generate: generateInsertInterval,
  formatInput: (input) =>
    `${((input['intervals'] as [number, number][]) ?? []).map(([s, e]) => `${s},${e}`).join('; ')} | ${((input['newInterval'] as [number, number]) ?? [4, 8]).join(',')}`,
  parseInput: parseInsertInterval,
  inputHint: 'Format: "1,2; 3,5; 6,7; 8,10; 12,16 | 4,8"',
};
