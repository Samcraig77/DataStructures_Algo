import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';
import { TreeNodeData, buildTreeFromLevelOrder, flattenTree, formatTreeArray, parseTreeArray } from './tree-layout';

function generateMaxDepth(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const arr = (input['tree'] as (number | null)[]) ?? [3, 9, 20, null, null, 15, 7];
  const root = buildTreeFromLevelOrder(arr);
  const builder = new TraceBuilder();
  const summary = `tree = [${formatTreeArray(arr)}]`;
  const sublabels = new Map<string, string>();
  const visited = new Set<string>();
  let ops = 0;

  const makeState = (activeId: string | null) => {
    const map = new Map<string, 'default' | 'active' | 'visited' | 'found'>();
    for (const id of visited) map.set(id, 'visited');
    if (activeId) map.set(activeId, 'active');
    return map;
  };

  builder.push({
    activeLine: 1,
    narration: 'Compute maxDepth(root) bottom-up using post-order DFS: 1 + max(leftDepth, rightDepth).',
    invariant: 'Null nodes return base depth 0.',
    operationCount: ops,
    variables: { node: root?.val ?? null, depth: 0 },
    prediction: {
      question: 'What base value MUST maxDepth(null) return?',
      options: [
        '0, so a single leaf computes 1 + max(0, 0) = 1',
        '1, so a leaf computes 2',
        '-1, so a single root has depth 0',
      ],
      correctIndex: 0,
      explanation: 'Maximum depth counts nodes along the path: an empty tree has 0 nodes and a single leaf has 1.',
    },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, makeState(root?.id ?? null), sublabels),
    },
  });

  const dfs = (node: TreeNodeData | null, callStack: string[]): number => {
    if (!node) return 0;
    ops++;
    const stack = [...callStack, String(node.val)];

    builder.push({
      activeLine: 2,
      narration: `Descend into node ${node.val} — measure left and right subtrees.`,
      invariant: 'Subtree depths combine only after both children return.',
      operationCount: ops,
      variables: { node: node.val, stackDepth: stack.length },
      state: {
        kind: 'tree-heap',
        nodes: flattenTree(root, makeState(node.id), sublabels),
        panel: {
          title: 'DFS Call Stack',
          items: stack.map((v, idx) => ({ value: v, highlight: idx === stack.length - 1 })),
        },
      },
    });

    const leftD = dfs(node.left, stack);
    const rightD = dfs(node.right, stack);
    const myDepth = 1 + Math.max(leftD, rightD);
    visited.add(node.id);
    sublabels.set(node.id, `d=${myDepth}`);

    builder.push({
      activeLine: 4,
      narration: `Node ${node.val}: left=${leftD}, right=${rightD} -> returns 1 + max(${leftD}, ${rightD}) = ${myDepth}.`,
      invariant: `Subtree rooted at ${node.val} has max depth ${myDepth}.`,
      operationCount: ops,
      variables: { node: node.val, leftD, rightD, height: myDepth },
      prediction:
        node === root && arr.length > 1
          ? {
              question: `Root ${node.val} received leftDepth=${leftD} and rightDepth=${rightD}. What is the tree’s max depth?`,
              options: [
                `1 + max(${leftD}, ${rightD}) = ${myDepth}`,
                `${leftD} + ${rightD} = ${leftD + rightD}`,
                `max(${leftD}, ${rightD}) = ${Math.max(leftD, rightD)}`,
              ],
              correctIndex: 0,
              explanation: 'Take the deeper branch max(left, right) and add 1 for the root node itself.',
            }
          : undefined,
      state: {
        kind: 'tree-heap',
        nodes: flattenTree(root, makeState(node.id), sublabels),
        panel: {
          title: 'DFS Call Stack',
          items: stack.map((v, idx) => ({ value: v, highlight: idx === stack.length - 1 })),
        },
        auxMetrics: [{ label: `Depth(${node.val})`, value: String(myDepth), changed: true }],
      },
    });

    return myDepth;
  };

  const finalDepth = dfs(root, []);
  builder.push({
    activeLine: 4,
    narration: `Finished! Maximum depth of the binary tree is ${finalDepth}.`,
    operationCount: ops,
    variables: { maxDepth: finalDepth },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, new Map(Array.from(visited).map((id) => [id, 'found'])), sublabels),
      resultBanner: `Output: ${finalDepth}`,
    },
  });

  return builder.build('max-depth-binary-tree', 'optimal', summary, String(finalDepth));
}

export const MAX_DEPTH_TRACE: TraceRegistration = {
  generate: generateMaxDepth,
  formatInput: (input) => formatTreeArray((input['tree'] as (number | null)[]) ?? []),
  parseInput: parseTreeArray,
  inputHint: 'Format: "3, 9, 20, null, null, 15, 7"',
};
