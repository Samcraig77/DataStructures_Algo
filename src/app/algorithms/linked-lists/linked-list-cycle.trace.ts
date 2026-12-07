import { AlgorithmApproach, AlgorithmTrace, LinkedListNodeItem, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseIntList } from '../trace-helpers';

function parseCycleInput(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    return { ok: false, error: 'Use format: "3, 2, 0, -4 | 1" (values | cyclePos, -1 for no cycle).' };
  }
  const values = parseIntList(parts[0], 1, 7);
  if (typeof values === 'string') return { ok: false, error: values };
  const cyclePos = Number(parts[1]);
  if (!Number.isInteger(cyclePos) || cyclePos < -1 || cyclePos >= values.length) {
    return { ok: false, error: `cyclePos must be -1 or between 0 and ${values.length - 1}.` };
  }
  return { ok: true, input: { values, cyclePos } };
}

function generateCycle(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const values = (input['values'] as number[]) ?? [3, 2, 0, -4];
  const cyclePos = (input['cyclePos'] as number) ?? 1;
  const builder = new TraceBuilder();
  const summary = `values = [${values.join(', ')}], cyclePos = ${cyclePos}`;

  const nextIdx = (idx: number): number | null => {
    if (idx + 1 < values.length) return idx + 1;
    return cyclePos >= 0 ? cyclePos : null;
  };

  const makeNodes = (slow: number | null, fast: number | null, collided = false): LinkedListNodeItem[] =>
    values.map((v, idx) => {
      const n = nextIdx(idx);
      return {
        id: `n${idx}`,
        value: v,
        nextId: n === null ? null : `n${n}`,
        state: collided && idx === slow ? 'found' : idx === slow || idx === fast ? 'active' : 'default',
      };
    });

  let slow: number | null = 0;
  let fast: number | null = 0;
  let ops = 0;

  builder.push({
    activeLine: 1,
    narration: 'Start both slow (1 step) and fast (2 steps) at head.',
    invariant: 'Inside a cycle, fast closes distance to slow by 1 node each round.',
    operationCount: ops,
    variables: { slow: values[0], fast: values[0], cyclePos },
    prediction: {
      question: 'Why does Floyd’s algorithm move fast by 2 steps and slow by 1 step?',
      options: [
        'In a cycle, fast catches slow from behind (relative speed = 1 step/iter) without O(n) memory',
        'So fast reaches null before slow even if there is a cycle',
        'Because moving by 3 steps never works',
      ],
      correctIndex: 0,
      explanation: 'A relative speed of 1 step per iteration guarantees fast cannot jump past slow without colliding inside the cycle.',
    },
    state: {
      kind: 'linked-list',
      nodes: makeNodes(slow, fast),
      pointers: [
        { name: 'slow', nodeId: 'n0', color: 'emerald' },
        { name: 'fast', nodeId: 'n0', color: 'indigo' },
      ],
    },
  });

  while (fast !== null && nextIdx(fast) !== null) {
    ops++;
    slow = nextIdx(slow!);
    fast = nextIdx(nextIdx(fast)!);
    const met = slow === fast;

    builder.push({
      activeLine: met ? 4 : 3,
      narration: met
        ? `slow and fast collided at node ${values[slow!]} (index ${slow})! Cycle detected -> return true.`
        : `Step slow -> ${values[slow!]} (idx ${slow}), fast -> ${fast !== null ? `${values[fast]} (idx ${fast})` : 'null'}.`,
      invariant: 'Check fast && fast.next before advancing two hops.',
      operationCount: ops,
      variables: {
        slow: slow !== null ? values[slow] : null,
        fast: fast !== null ? values[fast] : null,
        collided: met,
      },
      prediction:
        ops === 1
          ? {
              question: met
                ? `slow and fast just met at index ${slow}. What does that prove?`
                : 'Why must the loop check BOTH fast != null AND fast.next != null?',
              options: met
                ? ['A cycle exists because a linear list lets fast reach null without meeting slow', 'The list has odd length', 'The list is sorted']
                : ['Because fast advances two hops (fast.next.next), which crashes if fast.next is null', 'Because slow moves two hops', 'To ignore the tail node'],
              correctIndex: 0,
              explanation: met
                ? 'In an acyclic list, fast strictly stays ahead and hits null first; meeting is only possible via a back-edge.'
                : 'Checking fast.next !== null ensures fast.next.next never dereferences null.',
            }
          : undefined,
      state: {
        kind: 'linked-list',
        nodes: makeNodes(slow, fast, met),
        pointers: [
          { name: 'slow', nodeId: slow !== null ? `n${slow}` : null, color: 'emerald' },
          { name: 'fast', nodeId: fast !== null ? `n${fast}` : null, color: 'indigo' },
        ],
        resultBanner: met ? 'Output: true (Cycle Detected)' : undefined,
      },
    });

    if (met) {
      return builder.build('linked-list-cycle', 'optimal', summary, 'true');
    }
  }

  builder.push({
    activeLine: 5,
    narration: 'fast reached the end (null) -> no cycle exists. Return false.',
    operationCount: ops,
    variables: { slow: slow !== null ? values[slow] : null, fast: null, collided: false },
    state: {
      kind: 'linked-list',
      nodes: makeNodes(null, null),
      pointers: [
        { name: 'slow', nodeId: slow !== null ? `n${slow}` : null, color: 'emerald' },
        { name: 'fast', nodeId: null, color: 'indigo' },
      ],
      resultBanner: 'Output: false (No Cycle)',
    },
  });

  return builder.build('linked-list-cycle', 'optimal', summary, 'false');
}

export const CYCLE_TRACE: TraceRegistration = {
  generate: generateCycle,
  formatInput: (input) => `${((input['values'] as number[]) ?? []).join(', ')} | ${input['cyclePos'] ?? -1}`,
  parseInput: parseCycleInput,
  inputHint: 'Format: "3, 2, 0, -4 | 1" (1–7 ints | cyclePos, -1 for none)',
};
