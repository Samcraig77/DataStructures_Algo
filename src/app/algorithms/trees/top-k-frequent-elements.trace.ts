import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayAndTarget } from '../trace-helpers';
import { layoutHeapNodes } from './tree-layout';

function generateTopKFrequent(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const nums = (input['nums'] as number[]) ?? [1, 1, 1, 2, 2, 3];
  const freq = new Map<number, number>();
  for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
  const k = Math.max(1, Math.min((input['k'] as number) ?? 2, freq.size));

  const builder = new TraceBuilder();
  const summary = `nums = [${nums.join(', ')}], k = ${k}`;
  let ops = nums.length;

  const freqEntries = Array.from(freq.entries()).map(([num, c]) => ({
    key: String(num),
    value: `${c}x`,
  }));

  builder.push({
    activeLine: 1,
    narration: `Count frequencies across ${nums.length} elements using a Hash Map.`,
    invariant: 'Frequency map holds exact counts for every distinct number.',
    operationCount: ops,
    variables: { uniqueCount: freq.size, k },
    prediction: {
      question: `After counting frequencies, how can we get the top ${k} elements in O(n) time WITHOUT sorting?`,
      options: [
        'Use Bucket Sort where bucket[count] holds numbers appearing count times (max count <= n)',
        'Scan nums repeatedly k times',
        'Sort the raw input array first',
      ],
      correctIndex: 0,
      explanation: 'Since no frequency can exceed nums.length (n), indexing buckets by frequency lets us read top frequencies from n down to 1 in O(n).',
    },
    state: {
      kind: 'tree-heap',
      nodes: [],
      auxMap: { title: 'Frequency Map (num -> count)', entries: freqEntries },
      auxMetrics: [{ label: 'k', value: String(k) }],
    },
  });

  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, c] of freq.entries()) {
    ops++;
    buckets[c].push(num);
  }

  const bucketItems = buckets
    .map((arr, count) => (arr.length > 0 ? { value: `freq ${count}: [${arr.join(', ')}]`, highlight: false } : null))
    .filter((x): x is NonNullable<typeof x> => x !== null);

  builder.push({
    activeLine: 3,
    narration: `Place each distinct number into bucket[count] (indices 1..${nums.length}).`,
    invariant: 'Buckets group numbers by exact frequency.',
    operationCount: ops,
    variables: { uniqueCount: freq.size, k, maxBucket: nums.length },
    prediction: {
      question: `Which direction should we scan buckets[0..${nums.length}] to collect the top ${k} most frequent?`,
      options: [
        `Scan downward from highest frequency (${nums.length}) to 1 until ${k} items are collected`,
        'Scan upward from bucket 0 to n',
        'Only inspect bucket[k]',
      ],
      correctIndex: 0,
      explanation: 'Higher bucket indices represent higher frequencies, so walking from n down to 1 collects the most frequent items first.',
    },
    state: {
      kind: 'tree-heap',
      nodes: layoutHeapNodes(Array.from(freq.keys()).slice(0, 7)),
      panel: { title: 'Frequency Buckets', items: bucketItems },
      auxMap: { title: 'Frequency Map (num -> count)', entries: freqEntries },
    },
  });

  const res: number[] = [];
  for (let c = buckets.length - 1; c > 0 && res.length < k; c--) {
    if (buckets[c].length === 0) continue;
    ops++;
    res.push(...buckets[c]);
    builder.push({
      activeLine: 5,
      narration: `Bucket ${c} has [${buckets[c].join(', ')}] -> collected [${res.slice(0, k).join(', ')}].`,
      operationCount: ops,
      variables: { freq: c, collected: `[${res.slice(0, k).join(', ')}]`, k },
      state: {
        kind: 'tree-heap',
        nodes: layoutHeapNodes(res.slice(0, k), null, null, 0),
        panel: {
          title: 'Frequency Buckets',
          items: bucketItems.map((b) => ({
            ...b,
            highlight: b.value.startsWith(`freq ${c}:`),
          })),
        },
        auxMap: {
          title: 'Frequency Map',
          entries: freqEntries.map((e) => ({
            ...e,
            highlight: res.slice(0, k).includes(Number(e.key)),
          })),
        },
      },
    });
  }

  const finalRes = res.slice(0, k);
  builder.push({
    activeLine: 6,
    narration: `Done! Top ${k} frequent elements: [${finalRes.join(', ')}].`,
    operationCount: ops,
    variables: { result: `[${finalRes.join(', ')}]` },
    state: {
      kind: 'tree-heap',
      nodes: layoutHeapNodes(finalRes, null, null, 0),
      auxMap: {
        title: 'Frequency Map',
        entries: freqEntries.map((e) => ({
          ...e,
          highlight: finalRes.includes(Number(e.key)),
        })),
      },
      resultBanner: `Output: [${finalRes.join(', ')}]`,
    },
  });

  return builder.build('top-k-frequent-elements', 'optimal', summary, `[${finalRes.join(', ')}]`);
}

export const TOP_K_FREQUENT_TRACE: TraceRegistration = {
  generate: generateTopKFrequent,
  formatInput: (input) => `${((input['nums'] as number[]) ?? []).join(', ')} | ${input['k'] ?? 1}`,
  parseInput: (raw) => parseArrayAndTarget(raw, 'nums', 'k', 1, 10),
  inputHint: 'Format: "1, 1, 1, 2, 2, 3 | 2" (1–10 integers | k)',
};
