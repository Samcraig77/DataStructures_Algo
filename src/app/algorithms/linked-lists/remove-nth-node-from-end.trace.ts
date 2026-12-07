import { AlgorithmApproach, AlgorithmTrace, LinkedListNodeItem, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseIntList } from '../trace-helpers';

function parseRemoveNth(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    return { ok: false, error: 'Use format: "1, 2, 3, 4, 5 | 2" (values | n).' };
  }
  const values = parseIntList(parts[0], 1, 7);
  if (typeof values === 'string') return { ok: false, error: values };
  const n = Number(parts[1]);
  if (!Number.isInteger(n) || n < 1 || n > values.length) {
    return { ok: false, error: `n must be between 1 and ${values.length}.` };
  }
  return { ok: true, input: { values, n } };
}

function generateRemoveNth(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const values = (input['values'] as number[]) ?? [1, 2, 3, 4, 5];
  const n = (input['n'] as number) ?? 2;
  const builder = new TraceBuilder();
  const summary = `head = [${values.join(' -> ')}], n = ${n}`;

  // Node indices: -1 is dummy, 0..len-1 are real nodes.
  const nextOf = new Map<number, number | null>();
  nextOf.set(-1, values.length > 0 ? 0 : null);
  for (let i = 0; i < values.length; i++) {
    nextOf.set(i, i + 1 < values.length ? i + 1 : null);
  }

  const nodeId = (idx: number | null) => (idx === null ? null : idx === -1 ? 'dummy' : `n${idx}`);
  const buildNodes = (slow: number, fast: number | null, removedIdx: number | null = null): LinkedListNodeItem[] => [
    { id: 'dummy', value: 'D', nextId: nodeId(nextOf.get(-1) ?? null), state: 'dummy' },
    ...values.map((v, idx) => ({
      id: `n${idx}`,
      value: v,
      nextId: nodeId(nextOf.get(idx) ?? null),
      state: (idx === removedIdx
        ? 'removed'
        : idx === slow || idx === fast
          ? 'active'
          : 'default') as LinkedListNodeItem['state'],
    })),
  ];

  let slow = -1;
  let fast: number | null = -1;
  let ops = 0;

  builder.push({
    activeLine: 1,
    narration: `Attach dummy (D) before head, and place both slow and fast at D.`,
    invariant: 'Dummy node handles removing the head cleanly when n equals list length.',
    operationCount: ops,
    variables: { n, slow: 'D', fast: 'D' },
    prediction: {
      question: `Why advance fast by n + 1 (${n + 1}) steps before moving slow?`,
      options: [
        'So slow stops ONE node BEFORE the target node when fast reaches null',
        'So slow lands directly ON the target node',
        'To count the total length first in a separate pass',
      ],
      correctIndex: 0,
      explanation: 'Stopping one node before the target lets us unlink it via slow.next = slow.next.next.',
    },
    state: {
      kind: 'linked-list',
      nodes: buildNodes(slow, fast),
      pointers: [
        { name: 'slow', nodeId: 'dummy', color: 'emerald' },
        { name: 'fast', nodeId: 'dummy', color: 'indigo' },
      ],
    },
  });

  for (let step = 0; step <= n; step++) {
    ops++;
    fast = fast !== null ? (nextOf.get(fast) ?? null) : null;
  }

  builder.push({
    activeLine: 2,
    narration: `Advanced fast by ${n + 1} steps -> gap between slow and fast is now ${n + 1}.`,
    invariant: 'Maintain fixed gap of n + 1 nodes.',
    operationCount: ops,
    variables: { n, slow: 'D', fast: fast !== null ? values[fast] : null },
    state: {
      kind: 'linked-list',
      nodes: buildNodes(slow, fast),
      pointers: [
        { name: 'slow', nodeId: 'dummy', color: 'emerald' },
        { name: 'fast', nodeId: nodeId(fast), color: 'indigo' },
      ],
    },
  });

  while (fast !== null) {
    ops++;
    slow = nextOf.get(slow)!;
    fast = nextOf.get(fast) ?? null;
    builder.push({
      activeLine: 3,
      narration: `Slide both pointers: slow -> ${slow === -1 ? 'D' : values[slow]}, fast -> ${fast !== null ? values[fast] : 'null'}.`,
      invariant: 'Gap stays constant while sliding to the end.',
      operationCount: ops,
      variables: {
        n,
        slow: slow === -1 ? 'D' : values[slow],
        fast: fast !== null ? values[fast] : null,
      },
      prediction:
        fast === null
          ? {
              question: `fast reached null, and slow is at ${slow === -1 ? 'dummy (D)' : values[slow]}. What does slow.next = slow.next.next remove?`,
              options: [
                `Removes ${values[nextOf.get(slow)!]} (the ${n}th node from the end)`,
                `Removes ${slow === -1 ? 'dummy' : values[slow]} itself`,
                'Reverses the tail of the list',
              ],
              correctIndex: 0,
              explanation: `Because slow is 1 step before the ${n}th-from-end node, redirecting slow.next bypasses ${values[nextOf.get(slow)!]}.`,
            }
          : undefined,
      state: {
        kind: 'linked-list',
        nodes: buildNodes(slow, fast),
        pointers: [
          { name: 'slow', nodeId: nodeId(slow), color: 'emerald' },
          { name: 'fast', nodeId: nodeId(fast), color: 'indigo' },
        ],
      },
    });
  }

  const targetIdx = nextOf.get(slow)!;
  const afterTarget = nextOf.get(targetIdx) ?? null;
  nextOf.set(slow, afterTarget);
  ops++;

  const remaining = values.filter((_, idx) => idx !== targetIdx);
  builder.push({
    activeLine: 4,
    narration: `Bypassed node ${values[targetIdx]}! Return dummy.next -> [${remaining.join(' -> ')}].`,
    operationCount: ops,
    variables: { removed: values[targetIdx], result: `[${remaining.join(', ')}]` },
    state: {
      kind: 'linked-list',
      nodes: buildNodes(slow, null, targetIdx).map((node) =>
        node.state === 'removed' || node.state === 'dummy' ? node : { ...node, state: 'found' }
      ),
      pointers: [{ name: 'slow', nodeId: nodeId(slow), color: 'emerald' }],
      resultBanner: `Output: [${remaining.join(' -> ')}]`,
    },
  });

  return builder.build('remove-nth-node-from-end', 'optimal', summary, `[${remaining.join(', ')}]`);
}

export const REMOVE_NTH_TRACE: TraceRegistration = {
  generate: generateRemoveNth,
  formatInput: (input) => `${((input['values'] as number[]) ?? []).join(', ')} | ${input['n'] ?? 1}`,
  parseInput: parseRemoveNth,
  inputHint: 'Format: "1, 2, 3, 4, 5 | 2" (1–7 ints | n)',
};
