import { DsHelperKey, PracticeLanguage } from './practice.model';

export const JS_RUNTIME_PRELUDE = `
class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

class GraphNode {
  constructor(val = 0, neighbors = []) {
    this.val = val;
    this.neighbors = neighbors;
  }
}

class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.heap = [];
    this.compare = compare;
  }
  size() {
    return this.heap.length;
  }
  peek() {
    return this.heap[0];
  }
  push(val) {
    this.heap.push(val);
    this._bubbleUp(this.heap.length - 1);
  }
  pop() {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._bubbleDown(0);
    }
    return min;
  }
  _bubbleUp(i) {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(this.heap[i], this.heap[parent]) >= 0) break;
      [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
      i = parent;
    }
  }
  _bubbleDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.compare(this.heap[left], this.heap[smallest]) < 0) smallest = left;
      if (right < n && this.compare(this.heap[right], this.heap[smallest]) < 0) smallest = right;
      if (smallest === i) break;
      [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
      i = smallest;
    }
  }
}

function __buildList(values, pos = -1) {
  if (!Array.isArray(values) || values.length === 0) return null;
  const nodes = values.map((v) => new ListNode(v));
  for (let i = 0; i < nodes.length - 1; i++) {
    nodes[i].next = nodes[i + 1];
  }
  if (typeof pos === 'number' && pos >= 0 && pos < nodes.length) {
    nodes[nodes.length - 1].next = nodes[pos];
  }
  return nodes[0];
}

function __listToArray(head) {
  const out = [];
  const seen = new Set();
  let curr = head;
  while (curr !== null && curr !== undefined) {
    if (seen.has(curr) || out.length > 1000) {
      throw new Error('Returned linked list contains a cycle or exceeds 1000 nodes.');
    }
    seen.add(curr);
    out.push(curr.val);
    curr = curr.next;
  }
  return out;
}

function __buildTree(values) {
  if (!Array.isArray(values) || values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue = [root];
  let i = 1;
  while (queue.length > 0 && i < values.length) {
    const node = queue.shift();
    if (i < values.length && values[i] !== null && values[i] !== undefined) {
      node.left = new TreeNode(values[i]);
      queue.push(node.left);
    }
    i++;
    if (i < values.length && values[i] !== null && values[i] !== undefined) {
      node.right = new TreeNode(values[i]);
      queue.push(node.right);
    }
    i++;
  }
  return root;
}

function __treeToArray(root) {
  if (!root) return [];
  const out = [];
  const queue = [root];
  const seen = new Set();
  while (queue.length > 0 && out.length < 1000) {
    const node = queue.shift();
    if (node === null || node === undefined) {
      out.push(null);
      continue;
    }
    if (seen.has(node)) {
      throw new Error('Returned binary tree contains a cycle.');
    }
    seen.add(node);
    out.push(node.val);
    queue.push(node.left ?? null);
    queue.push(node.right ?? null);
  }
  while (out.length > 0 && out[out.length - 1] === null) {
    out.pop();
  }
  return out;
}

function __findTreeNode(root, targetVal) {
  if (!root) return null;
  const queue = [root];
  while (queue.length > 0) {
    const node = queue.shift();
    if (node.val === targetVal) return node;
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return null;
}

function __buildGraph(adjList) {
  if (!Array.isArray(adjList) || adjList.length === 0) return null;
  const nodes = adjList.map((_, idx) => new GraphNode(idx + 1, []));
  for (let i = 0; i < adjList.length; i++) {
    nodes[i].neighbors = (adjList[i] || []).map((neighborVal) => nodes[neighborVal - 1]);
  }
  return nodes[0];
}

function __collectGraphRefs(startNode) {
  if (!startNode) return [];
  const seen = new Set();
  const stack = [startNode];
  while (stack.length > 0 && seen.size < 500) {
    const curr = stack.pop();
    if (!curr || seen.has(curr)) continue;
    seen.add(curr);
    for (const nb of curr.neighbors || []) {
      if (!seen.has(nb)) stack.push(nb);
    }
  }
  return Array.from(seen);
}

function __graphToAdjList(startNode) {
  if (!startNode) return [];
  const nodes = __collectGraphRefs(startNode).sort((a, b) => a.val - b.val);
  return nodes.map((node) => (node.neighbors || []).map((nb) => nb.val));
}

function __deepClone(val) {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map((item) => __deepClone(item));
  const copy = {};
  for (const key of Object.keys(val)) {
    copy[key] = __deepClone(val[key]);
  }
  return copy;
}

function __deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (a === null || b === null || typeof a !== typeof b) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!__deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const key of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, key) || !__deepEqual(a[key], b[key])) {
        return false;
      }
    }
    return true;
  }
  return false;
}

function __unorderedEqual(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const sortFn = (x, y) => String(x).localeCompare(String(y), undefined, { numeric: true });
  const sa = [...a].sort(sortFn);
  const sb = [...b].sort(sortFn);
  return __deepEqual(sa, sb);
}

function __formatValue(val) {
  if (val === undefined) return 'undefined';
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}
`;

export const DS_CREATION_SNIPPETS: Record<
  DsHelperKey,
  {
    title: string;
    summary: string;
    code: Record<PracticeLanguage, string>;
  }
> = {
  none: {
    title: 'Hash Map, Array & DP Table Construction',
    summary:
      'Initialize empty hash maps/sets or pre-sized arrays cleanly before scanning inputs.',
    code: {
      javascript: `const seen = new Map();
const visited = new Set();
const dp = new Array(n + 1).fill(0);`,
      typescript: `const seen = new Map<number, number>();
const visited = new Set<number>();
const dp: number[] = new Array(n + 1).fill(0);`,
      python: `seen: dict[int, int] = {}
visited: set[int] = set()
dp = [0] * (n + 1)`,
    },
  },
  'stack-queue': {
    title: 'Stack / Queue Construction',
    summary:
      'Use an array with push()/pop() for an O(1) LIFO Stack, or paired input/output stacks to amortize FIFO queues.',
    code: {
      javascript: `class Stack {
  constructor() { this.items = []; }
  push(x) { this.items.push(x); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
  isEmpty() { return this.items.length === 0; }
}`,
      typescript: `class Stack<T> {
  private items: T[] = [];
  push(x: T): void { this.items.push(x); }
  pop(): T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items[this.items.length - 1]; }
  isEmpty(): boolean { return this.items.length === 0; }
}`,
      python: `class Stack:
    def __init__(self) -> None:
        self._items = []
    def push(self, x) -> None:
        self._items.append(x)
    def pop(self):
        return self._items.pop()
    def peek(self):
        return self._items[-1]
    def is_empty(self) -> bool:
        return len(self._items) == 0`,
    },
  },
  'linked-list': {
    title: 'ListNode (Pre-injected in JS Runner)',
    summary:
      'Test inputs automatically convert arrays into ListNode chains; return your head ListNode directly.',
    code: {
      javascript: `class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}
const dummy = new ListNode(0, head);`,
      typescript: `class ListNode {
  constructor(public val = 0, public next: ListNode | null = null) {}
}
const dummy = new ListNode(0, head);`,
      python: `class ListNode:
    def __init__(self, val: int = 0, next=None) -> None:
        self.val = val
        self.next = next
dummy = ListNode(0, head)`,
    },
  },
  'binary-tree': {
    title: 'TreeNode (Pre-injected in JS Runner)',
    summary:
      'Level-order arrays automatically become TreeNode trees before calling your function.',
    code: {
      javascript: `class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}`,
      typescript: `class TreeNode {
  constructor(
    public val = 0,
    public left: TreeNode | null = null,
    public right: TreeNode | null = null
  ) {}
}`,
      python: `class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None) -> None:
        self.val = val
        self.left = left
        self.right = right`,
    },
  },
  'min-heap': {
    title: 'MinHeap (Pre-injected in JS Runner)',
    summary:
      'JS/TS lack a built-in heap, so MinHeap is pre-injected here with push(), pop(), peek(), size(), and optional custom comparator.',
    code: {
      javascript: `// Pre-injected in runner:
// const heap = new MinHeap((a, b) => a - b);
// heap.push(val); heap.pop(); heap.peek(); heap.size();
// For pairs [freq, val]: new MinHeap((a, b) => a[0] - b[0])`,
      typescript: `// Custom MinHeap with comparator:
const heap = new MinHeap<[number, number]>((a, b) => a[0] - b[0]);
heap.push([freq, val]);
if (heap.size() > k) heap.pop();`,
      python: `import heapq
heap = []
heapq.heappush(heap, item)
if len(heap) > k:
    heapq.heappop(heap)`,
    },
  },
  graph: {
    title: 'GraphNode & Adjacency List (Pre-injected in JS Runner)',
    summary:
      'For Clone Graph, GraphNode is pre-injected; for Topological Sort, build adj[][] + indegree[] from edge pairs.',
    code: {
      javascript: `class GraphNode {
  constructor(val = 0, neighbors = []) {
    this.val = val;
    this.neighbors = neighbors;
  }
}
const adj = Array.from({ length: n }, () => []);`,
      typescript: `class GraphNode {
  constructor(public val = 0, public neighbors: GraphNode[] = []) {}
}
const adj: number[][] = Array.from({ length: n }, () => []);`,
      python: `class Node:
    def __init__(self, val: int = 0, neighbors=None) -> None:
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
adj = [[] for _ in range(n)]`,
    },
  },
};
