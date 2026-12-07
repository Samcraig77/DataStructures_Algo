import { AlgorithmApproach, AlgorithmTrace, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';
import {
  TreeNodeData,
  buildTreeFromLevelOrder,
  flattenTree,
  formatTreeArray,
  parseTreeArray,
} from './tree-layout';

function parseLcaInput(raw: string): ParseInputResult {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 3) {
    return { ok: false, error: 'Use format: "6, 2, 8, 0, 4, 7, 9 | 2 | 8" (tree | p | q).' };
  }
  const treeRes = parseTreeArray(parts[0]);
  if (!treeRes.ok) return treeRes;
  const p = Number(parts[1]);
  const q = Number(parts[2]);
  const arr = treeRes.input['tree'] as (number | null)[];
  if (!Number.isInteger(p) || !Number.isInteger(q) || !arr.includes(p) || !arr.includes(q)) {
    return { ok: false, error: 'p and q must be integer values present in the tree.' };
  }
  return { ok: true, input: { tree: arr, p, q } };
}

function generateLcaBst(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const arr = (input['tree'] as (number | null)[]) ?? [6, 2, 8, 0, 4, 7, 9];
  const p = (input['p'] as number) ?? 2;
  const q = (input['q'] as number) ?? 8;
  const root = buildTreeFromLevelOrder(arr);
  const builder = new TraceBuilder();
  const summary = `tree = [${formatTreeArray(arr)}], p = ${p}, q = ${q}`;

  let curr: TreeNodeData | null = root;
  const path = new Set<string>();
  let ops = 0;

  builder.push({
    activeLine: 1,
    narration: `Start at root (${curr?.val}) searching for the split point of p=${p} and q=${q}.`,
    invariant: 'Both p and q remain inside the subtree rooted at curr.',
    operationCount: ops,
    variables: { curr: curr?.val ?? null, p, q },
    prediction: {
      question: `In a BST, how do we know without exploring both branches whether LCA of ${p} and ${q} is left, right, or curr?`,
      options: [
        'Compare p and q against curr.val: if both < curr go left, if both > curr go right, otherwise curr is the split point',
        'Must visit all nodes in post-order regardless of BST ordering',
        'Always take the smaller of p and q as the LCA',
      ],
      correctIndex: 0,
      explanation: 'BST ordering partitions values: if p and q lie on the same side of curr, the LCA must be deeper on that side; otherwise curr separates them.',
    },
    state: {
      kind: 'tree-heap',
      nodes: flattenTree(root, new Map(curr ? [[curr.id, 'active']] : [])),
      auxMetrics: [
        { label: 'p', value: String(p) },
        { label: 'q', value: String(q) },
      ],
    },
  });

  while (curr !== null) {
    ops++;
    path.add(curr.id);
    const goLeft = p < curr.val && q < curr.val;
    const goRight = p > curr.val && q > curr.val;
    const isSplit = !goLeft && !goRight;

    const stateMap = new Map<string, 'default' | 'active' | 'visited' | 'found'>();
    for (const id of path) stateMap.set(id, 'visited');
    stateMap.set(curr.id, isSplit ? 'found' : 'active');

    const prediction =
      ops === 1
        ? {
            question: `At curr = ${curr.val} with p = ${p}, q = ${q}. What happens next?`,
            options: [
              isSplit
                ? `${curr.val} splits (or equals) p and q -> return ${curr.val} immediately!`
                : goLeft
                  ? `Both ${p}, ${q} < ${curr.val} -> descend LEFT`
                  : `Both ${p}, ${q} > ${curr.val} -> descend RIGHT`,
              isSplit ? 'Keep descending left anyway' : `Return ${curr.val} immediately`,
              'Restart from the smallest leaf',
            ],
            correctIndex: 0,
            explanation: isSplit
              ? `Since p and q do not lie strictly on the same side of ${curr.val}, ${curr.val} is their Lowest Common Ancestor.`
              : `Both targets are on the ${goLeft ? 'left' : 'right'} side of ${curr.val}, so a deeper ancestor exists there.`,
          }
        : undefined;

    builder.push({
      activeLine: goLeft ? 3 : goRight ? 4 : 5,
      narration: goLeft
        ? `Both ${p} < ${curr.val} and ${q} < ${curr.val} -> move curr = curr.left.`
        : goRight
          ? `Both ${p} > ${curr.val} and ${q} > ${curr.val} -> move curr = curr.right.`
          : `Split/match at ${curr.val}! (${p} and ${q} separate here) -> LCA is ${curr.val}.`,
      invariant: 'O(1) space iterative descent down a single path.',
      operationCount: ops,
      variables: { curr: curr.val, p, q, decision: goLeft ? 'left' : goRight ? 'right' : 'LCA' },
      prediction,
      state: {
        kind: 'tree-heap',
        nodes: flattenTree(root, stateMap),
        auxMetrics: [
          { label: 'p', value: String(p) },
          { label: 'q', value: String(q) },
          { label: 'curr', value: String(curr.val), changed: true },
        ],
        resultBanner: isSplit ? `Output: ${curr.val}` : undefined,
      },
    });

    if (isSplit) {
      return builder.build('lca-of-bst', 'optimal', summary, String(curr.val));
    }

    curr = goLeft ? curr.left : curr.right;
  }

  return builder.build('lca-of-bst', 'optimal', summary, 'null');
}

export const LCA_BST_TRACE: TraceRegistration = {
  generate: generateLcaBst,
  formatInput: (input) =>
    `${formatTreeArray((input['tree'] as (number | null)[]) ?? [])} | ${input['p'] ?? 0} | ${input['q'] ?? 0}`,
  parseInput: parseLcaInput,
  inputHint: 'Format: "6, 2, 8, 0, 4, 7, 9 | 2 | 8" (tree | p | q)',
};
