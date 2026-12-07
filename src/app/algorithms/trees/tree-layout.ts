import { ParseInputResult, TreeHeapNode } from '../../core/models/trace.model';

export interface TreeNodeData {
  id: string;
  val: number;
  left: TreeNodeData | null;
  right: TreeNodeData | null;
  x: number;
  y: number;
}

export function buildTreeFromLevelOrder(arr: (number | null)[]): TreeNodeData | null {
  if (!arr.length || arr[0] === null || arr[0] === undefined) return null;

  let nextId = 0;
  const root: TreeNodeData = {
    id: `t${nextId++}`,
    val: arr[0],
    left: null,
    right: null,
    x: 340,
    y: 44,
  };
  const queue: { node: TreeNodeData; depth: number }[] = [{ node: root, depth: 0 }];
  let idx = 1;

  while (queue.length > 0 && idx < arr.length) {
    const { node, depth } = queue.shift()!;
    const dx = Math.max(38, 155 / Math.pow(2, depth));
    const childY = 44 + (depth + 1) * 74;

    if (idx < arr.length) {
      const leftVal = arr[idx++];
      if (leftVal !== null && leftVal !== undefined) {
        const left: TreeNodeData = {
          id: `t${nextId++}`,
          val: leftVal,
          left: null,
          right: null,
          x: node.x - dx,
          y: childY,
        };
        node.left = left;
        queue.push({ node: left, depth: depth + 1 });
      }
    }

    if (idx < arr.length) {
      const rightVal = arr[idx++];
      if (rightVal !== null && rightVal !== undefined) {
        const right: TreeNodeData = {
          id: `t${nextId++}`,
          val: rightVal,
          left: null,
          right: null,
          x: node.x + dx,
          y: childY,
        };
        node.right = right;
        queue.push({ node: right, depth: depth + 1 });
      }
    }
  }

  return root;
}

export function recomputeTreePositions(root: TreeNodeData | null): void {
  if (!root) return;
  const assign = (node: TreeNodeData, x: number, y: number, depth: number) => {
    node.x = x;
    node.y = y;
    const dx = Math.max(38, 155 / Math.pow(2, depth));
    if (node.left) assign(node.left, x - dx, y + 74, depth + 1);
    if (node.right) assign(node.right, x + dx, y + 74, depth + 1);
  };
  assign(root, 340, 44, 0);
}

export function flattenTree(
  root: TreeNodeData | null,
  stateMap: Map<string, TreeHeapNode['state']> = new Map(),
  sublabelMap: Map<string, string> = new Map()
): TreeHeapNode[] {
  const out: TreeHeapNode[] = [];
  const walk = (n: TreeNodeData | null) => {
    if (!n) return;
    out.push({
      id: n.id,
      value: n.val,
      x: n.x,
      y: n.y,
      leftId: n.left?.id ?? null,
      rightId: n.right?.id ?? null,
      state: stateMap.get(n.id) ?? 'default',
      sublabel: sublabelMap.get(n.id),
    });
    walk(n.left);
    walk(n.right);
  };
  walk(root);
  return out;
}

export function serializeTreeLevelOrder(root: TreeNodeData | null): (number | null)[] {
  if (!root) return [];
  const res: (number | null)[] = [];
  const q: (TreeNodeData | null)[] = [root];
  while (q.length > 0) {
    const n = q.shift()!;
    if (!n) {
      res.push(null);
    } else {
      res.push(n.val);
      q.push(n.left);
      q.push(n.right);
    }
  }
  while (res.length > 0 && res[res.length - 1] === null) res.pop();
  return res;
}

export function layoutHeapNodes(
  heap: number[],
  activeIdx: number | null = null,
  swappedIdx: number | null = null,
  foundIdx: number | null = null
): TreeHeapNode[] {
  const nodes: TreeHeapNode[] = [];
  if (heap.length === 0) return nodes;

  const coords: { x: number; y: number }[] = [];
  for (let i = 0; i < heap.length; i++) {
    if (i === 0) {
      coords.push({ x: 340, y: 44 });
    } else {
      const parent = Math.floor((i - 1) / 2);
      const depth = Math.floor(Math.log2(i + 1));
      const dx = Math.max(36, 155 / Math.pow(2, depth - 1));
      const isLeft = i % 2 === 1;
      coords.push({
        x: coords[parent].x + (isLeft ? -dx : dx),
        y: 44 + depth * 74,
      });
    }
  }

  for (let i = 0; i < heap.length; i++) {
    const leftIdx = 2 * i + 1;
    const rightIdx = 2 * i + 2;
    let state: TreeHeapNode['state'] = 'default';
    if (i === foundIdx) state = 'found';
    else if (i === swappedIdx) state = 'swapped';
    else if (i === activeIdx) state = 'active';

    nodes.push({
      id: `h${i}`,
      value: heap[i],
      x: coords[i].x,
      y: coords[i].y,
      leftId: leftIdx < heap.length ? `h${leftIdx}` : null,
      rightId: rightIdx < heap.length ? `h${rightIdx}` : null,
      state,
      sublabel: `[${i}]`,
    });
  }
  return nodes;
}

export function formatTreeArray(tree: (number | null)[]): string {
  return tree.map((v) => (v === null ? 'null' : String(v))).join(', ');
}

export function parseTreeArray(raw: string): ParseInputResult {
  const cleaned = raw.trim().replace(/^\[|\]$/g, '');
  if (!cleaned) return { ok: false, error: 'Provide level-order nodes like "3, 9, 20, null, null, 15, 7".' };
  const parts = cleaned.split(',').map((s) => s.trim());
  if (parts.length > 15) return { ok: false, error: 'Use at most 15 entries so the tree fits cleanly.' };
  const arr: (number | null)[] = [];
  for (const p of parts) {
    if (p.toLowerCase() === 'null') {
      arr.push(null);
    } else {
      const n = Number(p);
      if (!Number.isInteger(n) || Math.abs(n) > 999) {
        return { ok: false, error: `Invalid node "${p}". Use integers or "null".` };
      }
      arr.push(n);
    }
  }
  if (arr[0] === null) return { ok: false, error: 'Root node cannot be null.' };
  return { ok: true, input: { tree: arr } };
}
