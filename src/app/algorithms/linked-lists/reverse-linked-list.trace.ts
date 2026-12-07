import { AlgorithmApproach, AlgorithmTrace, LinkedListNodeItem, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayOnly } from '../trace-helpers';

function generateReverseLinkedList(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const values = (input['values'] as number[]) ?? [1, 2, 3, 4, 5];
  const builder = new TraceBuilder();
  const summary = `head = [${values.join(' -> ')}]`;

  // Track nextIndex for each node index (-1 means null)
  const nextOf = values.map((_, idx) => (idx + 1 < values.length ? idx + 1 : -1));
  let prev: number | null = null;
  let curr: number | null = values.length > 0 ? 0 : null;
  let ops = 0;

  const snapshotNodes = (activeIdx: number | null, reversedUpTo: number | null): LinkedListNodeItem[] =>
    values.map((v, idx) => ({
      id: `n${idx}`,
      value: v,
      nextId: nextOf[idx] === -1 ? null : `n${nextOf[idx]}`,
      state:
        idx === activeIdx
          ? 'active'
          : reversedUpTo !== null && idx <= reversedUpTo
            ? 'visited'
            : 'default',
    }));

  builder.push({
    activeLine: 1,
    narration: 'Initialize prev = null and curr = head.',
    invariant: 'Nodes before prev already point backward.',
    operationCount: ops,
    variables: { prev: null, curr: curr !== null ? values[curr] : null, nextTemp: null },
    prediction: {
      question: 'Before redirecting curr.next = prev, what MUST we save first?',
      options: [
        'Save nextTemp = curr.next so we do not lose the rest of the list',
        'Set prev = curr.next immediately',
        'Set head.next = head',
      ],
      correctIndex: 0,
      explanation: 'Overwriting curr.next breaks the forward link; saving nextTemp preserves the remaining nodes.',
    },
    state: {
      kind: 'linked-list',
      nodes: snapshotNodes(curr, null),
      pointers: [
        { name: 'prev', nodeId: null, color: 'emerald' },
        { name: 'curr', nodeId: curr !== null ? `n${curr}` : null, color: 'indigo' },
      ],
    },
  });

  while (curr !== null) {
    ops++;
    const nextTemp = nextOf[curr] === -1 ? null : nextOf[curr];
    const oldCurr: number = curr;

    nextOf[curr] = prev === null ? -1 : prev;
    const isLastStep = nextTemp === null;

    builder.push({
      activeLine: 4,
      narration: `Save nextTemp=${nextTemp !== null ? values[nextTemp] : 'null'}, then point ${values[oldCurr]}.next = ${prev !== null ? values[prev] : 'null'}.`,
      invariant: 'Sublist ending at curr is now reversed.',
      operationCount: ops,
      variables: {
        prev: prev !== null ? values[prev] : null,
        curr: values[oldCurr],
        nextTemp: nextTemp !== null ? values[nextTemp] : null,
      },
      prediction:
        oldCurr === 1 || (values.length <= 2 && oldCurr === values.length - 1)
          ? {
              question: `We just pointed ${values[oldCurr]}.next to ${prev !== null ? values[prev] : 'null'}. How do prev and curr advance?`,
              options: [
                'prev = curr, then curr = nextTemp',
                'curr = prev, then prev = nextTemp',
                'Reset prev = null',
              ],
              correctIndex: 0,
              explanation: 'Advancing prev to curr and curr to nextTemp moves both pointers one node forward along the original chain.',
            }
          : undefined,
      state: {
        kind: 'linked-list',
        nodes: snapshotNodes(oldCurr, oldCurr),
        pointers: [
          { name: 'prev', nodeId: prev !== null ? `n${prev}` : null, color: 'emerald' },
          { name: 'curr', nodeId: `n${oldCurr}`, color: 'indigo' },
          { name: 'next', nodeId: nextTemp !== null ? `n${nextTemp}` : null, color: 'amber' },
        ],
      },
    });

    prev = oldCurr;
    curr = nextTemp;

    if (!isLastStep) {
      builder.push({
        activeLine: 5,
        narration: `Advance prev to ${values[prev]} and curr to ${curr !== null ? values[curr] : 'null'}.`,
        invariant: 'prev is the head of the reversed prefix.',
        operationCount: ops,
        variables: {
          prev: values[prev],
          curr: curr !== null ? values[curr] : null,
          nextTemp: curr !== null ? values[curr] : null,
        },
        state: {
          kind: 'linked-list',
          nodes: snapshotNodes(curr, prev),
          pointers: [
            { name: 'prev', nodeId: `n${prev}`, color: 'emerald' },
            { name: 'curr', nodeId: curr !== null ? `n${curr}` : null, color: 'indigo' },
          ],
        },
      });
    }
  }

  const outValues = [...values].reverse();
  builder.push({
    activeLine: 6,
    narration: `curr is null -> return prev (${prev !== null ? values[prev] : 'null'}) as the new reversed head!`,
    operationCount: ops,
    variables: { prev: prev !== null ? values[prev] : null, curr: null },
    state: {
      kind: 'linked-list',
      nodes: values.map((v, idx) => ({
        id: `n${idx}`,
        value: v,
        nextId: nextOf[idx] === -1 ? null : `n${nextOf[idx]}`,
        state: 'found',
      })),
      pointers: [{ name: 'newHead', nodeId: prev !== null ? `n${prev}` : null, color: 'emerald' }],
      resultBanner: `Output: [${outValues.join(' -> ')}]`,
    },
  });

  return builder.build('reverse-linked-list', 'optimal', summary, `[${outValues.join(', ')}]`);
}

export const REVERSE_LIST_TRACE: TraceRegistration = {
  generate: generateReverseLinkedList,
  formatInput: (input) => ((input['values'] as number[]) ?? []).join(', '),
  parseInput: (raw) => parseArrayOnly(raw, 'values', 1, 7, false),
  inputHint: 'Format: "1, 2, 3, 4, 5" (1–7 node values)',
};
