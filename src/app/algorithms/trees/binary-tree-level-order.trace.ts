import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';
import { TreeNodeData, buildTreeFromLevelOrder, flattenTree, formatTreeArray, parseTreeArray } from './tree-layout';

function generateLevelOrder(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const arr = (input['tree'] as (number | null)[]) ?? [3, 9, 20, null, null, 15, 7];
  const root = buildTreeFromLevelOrder(arr);
  const builder = new TraceBuilder();
  const summary = `tree = [${formatTreeArray(arr)}]`;

  if (!root) {
    builder.push({
      activeLine: 1,
      narration: 'Root is null -> return [].',
      operationCount: 0,
      variables: { root: null },
      state: { kind: 'tree-heap', nodes: [], resultBanner: 'Output: []' },
    });
    return builder.build('binary-tree-level-order', 'optimal', summary, '[]');
  }

  const queue: TreeNodeData[] = [root];
  const res: number[][] = [];
  const visited = new Set<string>();
  let ops = 0;

  builder.push({
    activeLine: 2,
    narration: `Seed FIFO queue with root (${root.val}).`,
    invariant: 'At the start of each outer loop iteration, the queue contains exactly one full depth level.',
    operationCount: ops,
    variables: { queueSize: 1, levels: 0 },
    prediction: {
      question: 'Before popping nodes for the current level, why must we save size = queue.length first?',
      options: [
        'Because children pushed during the loop would otherwise mix the next level into the current level',
        'Because JavaScript arrays shrink when calling push()',
        'To reverse the order of the queue',
      ],
      correctIndex: 0,
      explanation: 'Freezing size = queue.length snapshots the boundary between the current depth and the newly enqueued next depth.',
    },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, new Map([[root.id, 'active']])),
      panel: { title: 'BFS Queue', items: [{ value: String(root.val), highlight: true }] },
    },
  });

  let levelIdx = 0;
  while (queue.length > 0) {
    const size = queue.length;
    const level: number[] = [];

    for (let i = 0; i < size; i++) {
      ops++;
      const node = queue.shift()!;
      visited.add(node.id);
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);

      const stateMap = new Map<string, 'default' | 'active' | 'visited'>();
      for (const id of visited) stateMap.set(id, 'visited');
      stateMap.set(node.id, 'active');

      builder.push({
        activeLine: 5,
        narration: `Level ${levelIdx} (${i + 1}/${size}): dequeue ${node.val}, append to level, enqueue children.`,
        invariant: `Current level snapshot size = ${size}.`,
        operationCount: ops,
        variables: { levelIdx, popped: node.val, level: `[${level.join(', ')}]`, queueSize: queue.length },
        prediction:
          levelIdx === 1 && i === 0
            ? {
                question: `Popped ${node.val} at level 1. Which order should its children be enqueued?`,
                options: [
                  'Left child first, then right child — so the next level reads left-to-right',
                  'Right child first, then left child',
                  'Only enqueue leaf nodes',
                ],
                correctIndex: 0,
                explanation: 'A FIFO queue preserves insertion order, so pushing left then right produces left-to-right traversal.',
              }
            : undefined,
        state: {
          kind: 'tree-heap',
          nodes: flattenTree(root, stateMap),
          panel: {
            title: 'BFS Queue',
            items: queue.map((q) => ({ value: String(q.val) })),
          },
          auxMetrics: [
            { label: `Level ${levelIdx}`, value: `[${level.join(', ')}]`, changed: true },
          ],
        },
      });
    }

    res.push(level);
    levelIdx++;
  }

  const outStr = JSON.stringify(res);
  builder.push({
    activeLine: 7,
    narration: `BFS complete! Levels: ${outStr}.`,
    operationCount: ops,
    variables: { result: outStr },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, new Map(Array.from(visited).map((id) => [id, 'found']))),
      resultBanner: `Output: ${outStr}`,
    },
  });

  return builder.build('binary-tree-level-order', 'optimal', summary, outStr);
}

export const LEVEL_ORDER_TRACE: TraceRegistration = {
  generate: generateLevelOrder,
  formatInput: (input) => formatTreeArray((input['tree'] as (number | null)[]) ?? []),
  parseInput: parseTreeArray,
  inputHint: 'Format: "3, 9, 20, null, null, 15, 7"',
};
