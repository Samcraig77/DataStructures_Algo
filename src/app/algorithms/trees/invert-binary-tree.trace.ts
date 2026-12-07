import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';
import {
  TreeNodeData,
  buildTreeFromLevelOrder,
  flattenTree,
  formatTreeArray,
  parseTreeArray,
  recomputeTreePositions,
  serializeTreeLevelOrder,
} from './tree-layout';

function generateInvertTree(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const arr = (input['tree'] as (number | null)[]) ?? [4, 2, 7, 1, 3, 6, 9];
  const root = buildTreeFromLevelOrder(arr);
  const builder = new TraceBuilder();
  const summary = `tree = [${formatTreeArray(arr)}]`;
  const swappedIds = new Set<string>();
  let ops = 0;

  const makeStateMap = (activeId: string | null) => {
    const map = new Map<string, 'default' | 'active' | 'visited' | 'found' | 'error' | 'swapped'>();
    for (const id of swappedIds) map.set(id, 'visited');
    if (activeId) map.set(activeId, 'active');
    return map;
  };

  builder.push({
    activeLine: 1,
    narration: 'Start DFS at root. For every non-null node, swap its left and right children.',
    invariant: 'Each subtree is mirrored recursively.',
    operationCount: ops,
    variables: { node: root?.val ?? null, action: 'start' },
    prediction: {
      question: `At root (${root?.val}), what happens when we swap root.left and root.right?`,
      options: [
        'Whole left and right subtrees move together, then recursion mirrors inside each subtree',
        'Only immediate child values swap while grandchildren stay on the wrong side',
        'Null children cause an error',
      ],
      correctIndex: 0,
      explanation: 'Swapping child pointers swaps entire subtrees in O(1), and recursing mirrors deeper levels.',
    },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, makeStateMap(root?.id ?? null)),
    },
  });

  const invert = (node: TreeNodeData | null, depth: number) => {
    if (!node) return;
    ops++;
    const hadChildren = Boolean(node.left || node.right);
    const leftVal = node.left?.val ?? null;
    const rightVal = node.right?.val ?? null;

    [node.left, node.right] = [node.right, node.left];
    recomputeTreePositions(root);
    swappedIds.add(node.id);

    builder.push({
      activeLine: 2,
      narration: hadChildren
        ? `At node ${node.val}: swap children (${leftVal ?? 'null'} ↔ ${rightVal ?? 'null'}).`
        : `At leaf ${node.val}: swapping null children is a no-op.`,
      invariant: 'Swapping before or after recursion produces the exact same mirror.',
      operationCount: ops,
      variables: { node: node.val, depth, left: node.left?.val ?? null, right: node.right?.val ?? null },
      prediction:
        depth === 1 && hadChildren
          ? {
              question: `We swapped children at node ${node.val}. When should we stop recursing?`,
              options: [
                'Whenever we hit a null child (base case: return null)',
                'After depth 1 only',
                'Only when a node has two children',
              ],
              correctIndex: 0,
              explanation: 'A null child has no children to swap, so if (!root) return null stops recursion cleanly.',
            }
          : undefined,
      state: {
        kind: 'tree-heap',
        nodes: flattenTree(root, makeStateMap(node.id)),
      },
    });

    invert(node.left, depth + 1);
    invert(node.right, depth + 1);
  };

  invert(root, 0);
  const out = serializeTreeLevelOrder(root);

  builder.push({
    activeLine: 4,
    narration: `Mirror complete! Inverted tree: [${formatTreeArray(out)}].`,
    operationCount: ops,
    variables: { result: `[${formatTreeArray(out)}]` },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, new Map(Array.from(swappedIds).map((id) => [id, 'found']))),
      resultBanner: `Output: [${formatTreeArray(out)}]`,
    },
  });

  return builder.build('invert-binary-tree', 'optimal', summary, `[${formatTreeArray(out)}]`);
}

export const INVERT_TREE_TRACE: TraceRegistration = {
  generate: generateInvertTree,
  formatInput: (input) => formatTreeArray((input['tree'] as (number | null)[]) ?? []),
  parseInput: parseTreeArray,
  inputHint: 'Format: "4, 2, 7, 1, 3, 6, 9" (level-order integers or null)',
};
