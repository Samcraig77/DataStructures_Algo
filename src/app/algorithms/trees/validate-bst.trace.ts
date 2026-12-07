import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';
import { TreeNodeData, buildTreeFromLevelOrder, flattenTree, formatTreeArray, parseTreeArray } from './tree-layout';

function generateValidateBst(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const arr = (input['tree'] as (number | null)[]) ?? [5, 3, 7, 1, 4, 6, 8];
  const root = buildTreeFromLevelOrder(arr);
  const builder = new TraceBuilder();
  const summary = `tree = [${formatTreeArray(arr)}]`;
  const sublabels = new Map<string, string>();
  const validIds = new Set<string>();
  let ops = 0;
  let askedChildBound = false;

  const fmtBound = (n: number) => (n === -Infinity ? '-∞' : n === Infinity ? '+∞' : String(n));

  builder.push({
    activeLine: 1,
    narration: 'Start at root with open interval (-∞, +∞). Every ancestor tightens the allowed range.',
    invariant: 'Every node in a valid BST must lie strictly inside (low, high).',
    operationCount: ops,
    variables: { node: root?.val ?? null, low: '-∞', high: '+∞' },
    prediction: {
      question: 'Why is checking ONLY (left.val < node.val < right.val) insufficient to validate a BST?',
      options: [
        'A node deep in the right subtree could still be smaller than an earlier ancestor (e.g., 3 under 6 under root 5)',
        'Because BSTs allow duplicate values on the left',
        'Because leaf nodes do not have children',
      ],
      correctIndex: 0,
      explanation: 'Every node in the entire right subtree of 5 must exceed 5 — propagating (low, high) bounds enforces all ancestor rules.',
    },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, new Map(root ? [[root.id, 'active']] : []), sublabels),
    },
  });

  const validate = (node: TreeNodeData | null, low: number, high: number): boolean => {
    if (!node) return true;
    ops++;
    sublabels.set(node.id, `(${fmtBound(low)}, ${fmtBound(high)})`);
    const ok = node.val > low && node.val < high;

    const stateMap = new Map<string, 'default' | 'active' | 'visited' | 'error'>();
    for (const id of validIds) stateMap.set(id, 'visited');
    stateMap.set(node.id, ok ? 'active' : 'error');

    const prediction =
      !askedChildBound && ok && (node.left || node.right)
        ? {
            question: `Node ${node.val} passed (${fmtBound(low)}, ${fmtBound(high)}). What bounds pass to its ${node.left ? 'LEFT' : 'RIGHT'} child?`,
            options: [
              node.left
                ? `(${fmtBound(low)}, ${node.val}) — upper bound tightens to ${node.val}`
                : `(${node.val}, ${fmtBound(high)}) — lower bound tightens to ${node.val}`,
              '(-∞, +∞) — children reset their bounds',
              `(${node.val}, ${node.val})`,
            ],
            correctIndex: 0,
            explanation: node.left
              ? `Everything in ${node.val}'s left subtree must stay strictly < ${node.val} while keeping ancestor lower bound ${fmtBound(low)}.`
              : `Everything in ${node.val}'s right subtree must stay strictly > ${node.val} while keeping ancestor upper bound ${fmtBound(high)}.`,
          }
        : undefined;
    if (prediction) askedChildBound = true;

    builder.push({
      activeLine: ok ? 4 : 3,
      narration: ok
        ? `Node ${node.val} is inside (${fmtBound(low)}, ${fmtBound(high)}) -> valid so far.`
        : `VIOLATION at node ${node.val}: not strictly inside (${fmtBound(low)}, ${fmtBound(high)})! Return false.`,
      invariant: `Allowed range for ${node.val} is (${fmtBound(low)}, ${fmtBound(high)}).`,
      operationCount: ops,
      variables: { node: node.val, low: fmtBound(low), high: fmtBound(high), inRange: ok },
      prediction,
      state: {
        kind: 'tree-heap',
        nodes: flattenTree(root, stateMap, sublabels),
        resultBanner: ok ? undefined : `Output: false (${node.val} violates (${fmtBound(low)}, ${fmtBound(high)}))`,
      },
    });

    if (!ok) return false;
    validIds.add(node.id);
    return validate(node.left, low, node.val) && validate(node.right, node.val, high);
  };

  const isValid = validate(root, -Infinity, Infinity);
  if (isValid) {
    builder.push({
      activeLine: 4,
      narration: 'All nodes satisfied their ancestor bounds -> Valid BST (true)!',
      operationCount: ops,
      variables: { valid: true },
      state: {
        kind: 'tree-heap',
        nodes: flattenTree(root, new Map(Array.from(validIds).map((id) => [id, 'found'])), sublabels),
        resultBanner: 'Output: true (Valid BST)',
      },
    });
  }

  return builder.build('validate-bst', 'optimal', summary, String(isValid));
}

export const VALIDATE_BST_TRACE: TraceRegistration = {
  generate: generateValidateBst,
  formatInput: (input) => formatTreeArray((input['tree'] as (number | null)[]) ?? []),
  parseInput: parseTreeArray,
  inputHint: 'Format: "5, 3, 7, 1, 4, 6, 8"',
};
