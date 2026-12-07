import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayAndTarget } from '../trace-helpers';
import { layoutHeapNodes } from './tree-layout';

function heapPush(heap: number[], val: number): void {
  heap.push(val);
  let i = heap.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (heap[p] <= heap[i]) break;
    [heap[p], heap[i]] = [heap[i], heap[p]];
    i = p;
  }
}

function heapPop(heap: number[]): number | undefined {
  if (heap.length === 0) return undefined;
  const top = heap[0];
  const last = heap.pop()!;
  if (heap.length > 0) {
    heap[0] = last;
    let i = 0;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let smallest = i;
      if (l < heap.length && heap[l] < heap[smallest]) smallest = l;
      if (r < heap.length && heap[r] < heap[smallest]) smallest = r;
      if (smallest === i) break;
      [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
      i = smallest;
    }
  }
  return top;
}

function generateKthLargest(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const nums = (input['nums'] as number[]) ?? [3, 2, 1, 5, 6, 4];
  const rawK = (input['k'] as number) ?? 2;
  const k = Math.max(1, Math.min(rawK, nums.length));
  const builder = new TraceBuilder();
  const summary = `nums = [${nums.join(', ')}], k = ${k}`;

  const heap: number[] = [];
  let ops = 0;
  let askedEvict = false;

  builder.push({
    activeLine: 1,
    narration: `Initialize empty Min-Heap of capacity k = ${k}.`,
    invariant: 'Min-Heap keeps the k largest elements seen so far, with the kth largest at index 0.',
    operationCount: ops,
    variables: { k, heapSize: 0, heapTop: null },
    prediction: {
      question: `To find the ${k}th LARGEST element in O(n log k), which kind of heap of size k should we maintain?`,
      options: [
        'A Min-Heap — so the smallest of the top-k sits at the root and gets evicted when size > k',
        'A Max-Heap of size k — evicting the largest element',
        'Sort the whole array on every push',
      ],
      correctIndex: 0,
      explanation: 'A Min-Heap of size k lets us kick out anything smaller than the top-k in O(log k), leaving the kth largest at the root.',
    },
    state: {
      kind: 'tree-heap',
      nodes: [],
      panel: { title: 'Min-Heap Array', items: [] },
      auxMetrics: [{ label: 'Target Rank k', value: String(k) }],
    },
  });

  for (let i = 0; i < nums.length; i++) {
    ops++;
    const num = nums[i];
    heapPush(heap, num);
    const willEvict = heap.length > k;

    builder.push({
      activeLine: 3,
      narration: `Push ${num} into Min-Heap (size=${heap.length}).`,
      invariant: 'Heap property: every parent <= its children.',
      operationCount: ops,
      variables: { i, num, heapSize: heap.length, heapTop: heap[0] },
      prediction:
        willEvict && !askedEvict
          ? {
              question: `Heap size is now ${heap.length} (> k=${k}), with root = ${heap[0]}. What happens next?`,
              options: [
                `Pop root (${heap[0]}) because it is smaller than at least ${k} elements already seen`,
                `Pop the largest leaf instead`,
                'Keep all elements and sort at the end',
              ],
              correctIndex: 0,
              explanation: `With ${heap.length} elements in the heap, the minimum root (${heap[0]}) cannot be among the top ${k} largest.`,
            }
          : undefined,
      state: {
        kind: 'tree-heap',
        nodes: layoutHeapNodes(heap, heap.indexOf(num)),
        panel: {
          title: 'Min-Heap Array',
          items: heap.map((v) => ({ value: String(v), highlight: v === num })),
        },
        auxMetrics: [
          { label: 'Processing', value: String(num), changed: true },
          { label: 'Heap Top', value: String(heap[0]) },
        ],
      },
    });
    if (willEvict) askedEvict = true;

    if (willEvict) {
      ops++;
      const popped = heapPop(heap)!;
      builder.push({
        activeLine: 4,
        narration: `Size > ${k} -> pop smallest (${popped}). Heap now holds [${heap.join(', ')}].`,
        invariant: `Heap size capped at k = ${k}.`,
        operationCount: ops,
        variables: { i, popped, heapSize: heap.length, heapTop: heap[0] },
        state: {
          kind: 'tree-heap',
          nodes: layoutHeapNodes(heap, 0),
          panel: {
            title: 'Min-Heap Array',
            items: heap.map((v, idx) => ({ value: String(v), highlight: idx === 0 })),
          },
          auxMetrics: [
            { label: 'Evicted', value: String(popped), changed: true },
            { label: 'Heap Top', value: String(heap[0]), changed: true },
          ],
        },
      });
    }
  }

  const ans = heap[0];
  builder.push({
    activeLine: 5,
    narration: `All numbers processed! The ${k}th largest element is minHeap.peek() = ${ans}.`,
    operationCount: ops,
    variables: { result: ans, heapSize: heap.length },
    state: {
      kind: 'tree-heap',
      nodes: layoutHeapNodes(heap, null, null, 0),
      panel: {
        title: `Top ${k} Largest Elements`,
        items: heap.map((v, idx) => ({ value: String(v), highlight: idx === 0 })),
      },
      resultBanner: `Output: ${ans}`,
    },
  });

  return builder.build('kth-largest-element', 'optimal', summary, String(ans));
}

export const KTH_LARGEST_TRACE: TraceRegistration = {
  generate: generateKthLargest,
  formatInput: (input) => `${((input['nums'] as number[]) ?? []).join(', ')} | ${input['k'] ?? 1}`,
  parseInput: (raw) => parseArrayAndTarget(raw, 'nums', 'k', 1, 10),
  inputHint: 'Format: "3, 2, 1, 5, 6, 4 | 2" (1–10 integers | k)',
};
