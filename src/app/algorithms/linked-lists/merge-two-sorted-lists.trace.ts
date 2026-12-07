import { AlgorithmApproach, AlgorithmTrace, LinkedListNodeItem, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseIntList } from '../trace-helpers';

function parseTwoLists(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    return { ok: false, error: 'Use format: "1, 2, 4 | 1, 3, 4" (l1 | l2).' };
  }
  const l1 = parseIntList(parts[0], 1, 5);
  if (typeof l1 === 'string') return { ok: false, error: l1 };
  const l2 = parseIntList(parts[1], 1, 5);
  if (typeof l2 === 'string') return { ok: false, error: l2 };
  l1.sort((a, b) => a - b);
  l2.sort((a, b) => a - b);
  return { ok: true, input: { l1, l2 } };
}

function generateMergeLists(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const l1 = (input['l1'] as number[]) ?? [1, 2, 4];
  const l2 = (input['l2'] as number[]) ?? [1, 3, 4];
  const builder = new TraceBuilder();
  const summary = `l1 = [${l1.join(', ')}], l2 = [${l2.join(', ')}]`;

  let i = 0;
  let j = 0;
  let tailId = 'dummy';
  const mergedVals: number[] = [];
  const l1Next = l1.map((_, idx) => (idx + 1 < l1.length ? `a${idx + 1}` : null));
  const l2Next = l2.map((_, idx) => (idx + 1 < l2.length ? `b${idx + 1}` : null));
  let dummyNext: string | null = null;
  let ops = 0;

  const buildNodes = (): LinkedListNodeItem[] => [
    { id: 'dummy', value: 'D', nextId: dummyNext, state: 'dummy', row: 0 },
    ...l1.map((v, idx) => ({
      id: `a${idx}`,
      value: v,
      nextId: l1Next[idx],
      state: (idx < i ? 'visited' : idx === i ? 'active' : 'default') as LinkedListNodeItem['state'],
      row: 0 as const,
    })),
    ...l2.map((v, idx) => ({
      id: `b${idx}`,
      value: v,
      nextId: l2Next[idx],
      state: (idx < j ? 'visited' : idx === j ? 'active' : 'default') as LinkedListNodeItem['state'],
      row: 1 as const,
    })),
  ];

  const linkTail = (targetId: string) => {
    if (tailId === 'dummy') dummyNext = targetId;
    else if (tailId.startsWith('a')) l1Next[Number(tailId.slice(1))] = targetId;
    else l2Next[Number(tailId.slice(1))] = targetId;
    tailId = targetId;
  };

  builder.push({
    activeLine: 1,
    narration: 'Create dummy sentinel node (D) and set tail = dummy.',
    invariant: 'Dummy node avoids special-casing an empty merged head.',
    operationCount: ops,
    variables: { i, j, merged: '[]' },
    prediction: {
      question: 'Why create a dummy sentinel node before merging l1 and l2?',
      options: [
        'It gives tail a valid starting node so we never need an if-head-is-null branch',
        'It automatically sorts both lists',
        'It doubles the memory so nodes do not get overwritten',
      ],
      correctIndex: 0,
      explanation: 'Attaching nodes to dummy.next and returning dummy.next keeps the loop uniform from step 1.',
    },
    state: {
      kind: 'linked-list',
      nodes: buildNodes(),
      pointers: [
        { name: 'tail', nodeId: 'dummy', color: 'amber' },
        { name: 'l1', nodeId: 'a0', color: 'indigo' },
        { name: 'l2', nodeId: 'b0', color: 'emerald' },
      ],
      rowLabels: ['L1', 'L2'],
      auxMetrics: [{ label: 'Merged', value: '[]' }],
    },
  });

  while (i < l1.length && j < l2.length) {
    ops++;
    const takeL1 = l1[i] <= l2[j];
    const pickedId = takeL1 ? `a${i}` : `b${j}`;
    const pickedVal = takeL1 ? l1[i] : l2[j];

    const prediction =
      ops === 1
        ? {
            question: `Comparing l1=${l1[i]} and l2=${l2[j]}. Which node should tail attach next?`,
            options: [
              takeL1 ? `Attach l1 (${l1[i]}) and advance l1` : `Attach l2 (${l2[j]}) and advance l2`,
              takeL1 ? `Attach l2 (${l2[j]}) and advance l2` : `Attach l1 (${l1[i]}) and advance l1`,
              'Create a new copy of both nodes',
            ],
            correctIndex: 0,
            explanation: `In ascending order, we always splice the smaller head (${pickedVal}) onto tail.next.`,
          }
        : undefined;

    linkTail(pickedId);
    mergedVals.push(pickedVal);
    if (takeL1) i++;
    else j++;

    builder.push({
      activeLine: takeL1 ? 3 : 4,
      narration: `Pick ${takeL1 ? 'l1' : 'l2'} node (${pickedVal}), splice onto tail.next, and advance ${takeL1 ? 'l1' : 'l2'}.`,
      invariant: 'Merged prefix up to tail is sorted.',
      operationCount: ops,
      variables: { i, j, picked: pickedVal, merged: `[${mergedVals.join(', ')}]` },
      prediction,
      state: {
        kind: 'linked-list',
        nodes: buildNodes(),
        pointers: [
          { name: 'tail', nodeId: tailId, color: 'amber' },
          { name: 'l1', nodeId: i < l1.length ? `a${i}` : null, color: 'indigo' },
          { name: 'l2', nodeId: j < l2.length ? `b${j}` : null, color: 'emerald' },
        ],
        rowLabels: ['L1', 'L2'],
        auxMetrics: [{ label: 'Merged', value: `[${mergedVals.join(', ')}]`, changed: true }],
      },
    });
  }

  ops++;
  if (i < l1.length) {
    linkTail(`a${i}`);
    mergedVals.push(...l1.slice(i));
  } else if (j < l2.length) {
    linkTail(`b${j}`);
    mergedVals.push(...l2.slice(j));
  }

  builder.push({
    activeLine: 6,
    narration: `One list exhausted -> splice remaining sorted tail directly in O(1) and return dummy.next!`,
    operationCount: ops,
    variables: { i, j, merged: `[${mergedVals.join(', ')}]` },
    state: {
      kind: 'linked-list',
      nodes: buildNodes().map((n) => (n.id === 'dummy' ? n : { ...n, state: 'found' })),
      pointers: [{ name: 'tail', nodeId: tailId, color: 'emerald' }],
      rowLabels: ['L1', 'L2'],
      auxMetrics: [{ label: 'Merged', value: `[${mergedVals.join(', ')}]`, changed: true }],
      resultBanner: `Output: [${mergedVals.join(' -> ')}]`,
    },
  });

  return builder.build('merge-two-sorted-lists', 'optimal', summary, `[${mergedVals.join(', ')}]`);
}

export const MERGE_LISTS_TRACE: TraceRegistration = {
  generate: generateMergeLists,
  formatInput: (input) => `${((input['l1'] as number[]) ?? []).join(', ')} | ${((input['l2'] as number[]) ?? []).join(', ')}`,
  parseInput: parseTwoLists,
  inputHint: 'Format: "1, 2, 4 | 1, 3, 4" (two sorted lists, 1–5 items each)',
};
