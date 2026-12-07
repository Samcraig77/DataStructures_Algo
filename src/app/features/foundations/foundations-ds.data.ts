import { DataStructureGuide } from './foundations.model';

export const DATA_STRUCTURE_GUIDES: DataStructureGuide[] = [
  {
    id: 'array-hashmap',
    name: 'Dynamic Array & Hash Map / Set',
    tagline: 'O(1) index access + O(1) expected key lookup',
    definition:
      'A dynamic array stores items in contiguous memory for instant index lookup, while a Hash Map (or Hash Set) hashes keys into buckets so lookups, insertions, and membership checks run in O(1) expected time.',
    mentalModel:
      'Think of an array like numbered lockers (0..n-1) and a Hash Map like a coat-check ticket: hand in any key and jump straight to its slot without scanning the room.',
    whenToUse: [
      'Need fast O(1) seen-so-far checks or complement lookups',
      'Counting item frequencies or grouping keys',
      'Storing indices alongside values in a single pass',
    ],
    complexity: {
      access: 'O(1) array / N/A map',
      search: 'O(n) array / O(1)* map',
      insert: 'O(1)* end / O(1)* map',
      delete: 'O(n) mid / O(1)* map',
      space: 'O(n)',
    },
    howToCreateSteps: [
      'Initialize an empty Map/Object/dict for key -> value pairs (or Set/set for unique membership).',
      'Preallocate fixed-size arrays when the size is known (new Array(n).fill(0) or [0] * n) for DP tables or frequency buckets.',
      'Populate incrementally inside your loop using map.set(k, v) / map[k] = v and read safely with ?? 0 or .get(k, 0).',
    ],
    code: {
      typescript: `// 1. Dynamic Array with fixed initial DP/bucket size
const counts: number[] = new Array(5).fill(0);

// 2. Hash Map (key -> value) creation from an array
function buildFrequencyMap(nums: number[]): Map<number, number> {
  const freq = new Map<number, number>();
  for (const num of nums) {
    freq.set(num, (freq.get(num) ?? 0) + 1);
  }
  return freq;
}

// 3. Hash Set creation for O(1) uniqueness checks
const seen = new Set<number>([1, 2, 3]);
seen.add(4);
const hasTwo = seen.has(2); // true`,
      javascript: `// 1. Dynamic Array with fixed initial size
const counts = new Array(5).fill(0);

// 2. Hash Map (key -> value) creation from an array
function buildFrequencyMap(nums) {
  const freq = new Map();
  for (const num of nums) {
    freq.set(num, (freq.get(num) ?? 0) + 1);
  }
  return freq;
}

// 3. Hash Set creation for O(1) uniqueness checks
const seen = new Set([1, 2, 3]);
seen.add(4);
const hasTwo = seen.has(2); // true`,
      python: `from collections import Counter, defaultdict

# 1. Dynamic Array (list) with fixed initial size
counts = [0] * 5

# 2. Hash Map (dict) creation from a list
def build_frequency_map(nums: list[int]) -> dict[int, int]:
    freq: dict[int, int] = {}
    for num in nums:
        freq[num] = freq.get(num, 0) + 1
    return freq

# Or built-in helpers: Counter(nums) / defaultdict(int)
seen = {1, 2, 3}
seen.add(4)
has_two = 2 in seen  # True`,
    },
    relatedProblemIds: ['two-sum', 'best-time-to-buy-sell-stock', 'top-k-frequent-elements'],
  },
  {
    id: 'stack',
    name: 'Stack (LIFO)',
    tagline: 'Last-In, First-Out nested state & monotonic tracking',
    definition:
      'A linear collection where elements are added (pushed) and removed (popped) strictly from the top, making the most recently added item the first one processed.',
    mentalModel:
      'A stack of cafeteria plates: you can only place a new plate on top or take the top plate off—perfect for matching open/close pairs or remembering unresolved items.',
    whenToUse: [
      'Matching nested delimiters like (), [], {}',
      'Monotonic stacks for next-greater or next-warmer element',
      'Simulating recursion iteratively or tracking state history (Min Stack)',
    ],
    complexity: {
      access: 'O(n)',
      search: 'O(n)',
      insert: 'O(1) push',
      delete: 'O(1) pop',
      space: 'O(n)',
    },
    howToCreateSteps: [
      'Back the stack with a dynamic array/list where the end of the array acts as the top.',
      'Implement push(val) via array.push(val) / list.append(val) for O(1) amortized insertion.',
      'Implement pop(), peek(), and isEmpty() while guarding against popping an empty stack.',
    ],
    code: {
      typescript: `class Stack<T> {
  private items: T[] = [];

  push(value: T): void {
    this.items.push(value);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }
}`,
      javascript: `class Stack {
  constructor() {
    this.items = [];
  }

  push(value) {
    this.items.push(value);
  }

  pop() {
    return this.items.pop();
  }

  peek() {
    return this.items[this.items.length - 1];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }
}`,
      python: `class Stack:
    def __init__(self) -> None:
        self._items = []

    def push(self, value) -> None:
        self._items.append(value)

    def pop(self):
        return self._items.pop() if self._items else None

    def peek(self):
        return self._items[-1] if self._items else None

    def is_empty(self) -> bool:
        return len(self._items) == 0

    def size(self) -> int:
        return len(self._items)`,
    },
    relatedProblemIds: [
      'valid-parentheses',
      'daily-temperatures',
      'min-stack',
      'implement-queue-using-stacks',
    ],
  },
  {
    id: 'queue',
    name: 'Queue (FIFO)',
    tagline: 'First-In, First-Out wave & level-order exploration',
    definition:
      'A linear collection where new items enter at the back (enqueue) and leave from the front (dequeue), preserving arrival order so earlier elements are always processed first.',
    mentalModel:
      'A checkout line at a store: whoever joined first is served first. In BFS, this naturally visits distance-1 neighbors before distance-2 neighbors.',
    whenToUse: [
      'Breadth-First Search (BFS) on trees, grids, and shortest unweighted paths',
      'Multi-source wave propagation (e.g., rotting oranges)',
      "Kahn's topological sort using an in-degree 0 queue",
    ],
    complexity: {
      access: 'O(n)',
      search: 'O(n)',
      insert: 'O(1) enqueue',
      delete: 'O(1) dequeue*',
      space: 'O(n)',
    },
    howToCreateSteps: [
      'Avoid Array.shift() inside large BFS loops because shifting elements takes O(n) per dequeue.',
      'In TS/JS, track a moving head index over an array (or compact once head grows large) for O(1) dequeue.',
      'In Python, always use collections.deque so append() and popleft() are both O(1).',
    ],
    code: {
      typescript: `class Queue<T> {
  private items: T[] = [];
  private head = 0;

  enqueue(value: T): void {
    this.items.push(value);
  }

  dequeue(): T | undefined {
    if (this.head >= this.items.length) return undefined;
    const value = this.items[this.head++];
    if (this.head > 64 && this.head * 2 >= this.items.length) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return value;
  }

  peek(): T | undefined {
    return this.items[this.head];
  }

  isEmpty(): boolean {
    return this.head >= this.items.length;
  }

  get size(): number {
    return this.items.length - this.head;
  }
}`,
      javascript: `class Queue {
  constructor() {
    this.items = [];
    this.head = 0;
  }

  enqueue(value) {
    this.items.push(value);
  }

  dequeue() {
    if (this.head >= this.items.length) return undefined;
    const value = this.items[this.head++];
    if (this.head > 64 && this.head * 2 >= this.items.length) {
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return value;
  }

  peek() {
    return this.items[this.head];
  }

  isEmpty() {
    return this.head >= this.items.length;
  }

  get size() {
    return this.items.length - this.head;
  }
}`,
      python: `from collections import deque

class Queue:
    def __init__(self) -> None:
        self._items = deque()

    def enqueue(self, value) -> None:
        self._items.append(value)

    def dequeue(self):
        return self._items.popleft() if self._items else None

    def peek(self):
        return self._items[0] if self._items else None

    def is_empty(self) -> bool:
        return len(self._items) == 0

    def size(self) -> int:
        return len(self._items)`,
    },
    relatedProblemIds: ['binary-tree-level-order', 'rotting-oranges', 'course-schedule'],
  },
  {
    id: 'linked-list',
    name: 'Singly & Doubly Linked List',
    tagline: 'Pointer-linked nodes for O(1) splice & head/tail rewiring',
    definition:
      'A sequence of heap-allocated node objects where each node holds a value and a next reference (plus prev in a doubly linked list), instead of contiguous array indices.',
    mentalModel:
      'A scavenger hunt where each clue card only tells you where the next card is. Use a dummy sentinel node before head whenever head itself might change.',
    whenToUse: [
      'In-place pointer reversal or merging sorted chains without allocating arrays',
      'Removing or inserting nodes in O(1) once positioned (using dummy head)',
      'Detecting cycles or finding middle/kth-from-end with fast/slow pointers',
    ],
    complexity: {
      access: 'O(n)',
      search: 'O(n)',
      insert: 'O(1) with node ref',
      delete: 'O(1) with prev ref',
      space: 'O(n)',
    },
    howToCreateSteps: [
      'Define a ListNode class with val and next = null (add prev = null for doubly linked lists).',
      'Use a dummy sentinel node (const dummy = new ListNode(0); let tail = dummy;) when building or building a merged list.',
      'Walk input values, attach new ListNode(v) to tail.next, advance tail = tail.next, and return dummy.next.',
    ],
    code: {
      typescript: `class ListNode {
  constructor(
    public val: number = 0,
    public next: ListNode | null = null
  ) {}
}

function buildLinkedList(values: number[]): ListNode | null {
  const dummy = new ListNode(0);
  let tail = dummy;
  for (const val of values) {
    tail.next = new ListNode(val);
    tail = tail.next;
  }
  return dummy.next;
}

function linkedListToArray(head: ListNode | null): number[] {
  const out: number[] = [];
  let curr = head;
  while (curr !== null) {
    out.push(curr.val);
    curr = curr.next;
  }
  return out;
}`,
      javascript: `class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

function buildLinkedList(values) {
  const dummy = new ListNode(0);
  let tail = dummy;
  for (const val of values) {
    tail.next = new ListNode(val);
    tail = tail.next;
  }
  return dummy.next;
}

function linkedListToArray(head) {
  const out = [];
  let curr = head;
  while (curr !== null) {
    out.push(curr.val);
    curr = curr.next;
  }
  return out;
}`,
      python: `class ListNode:
    def __init__(self, val: int = 0, next: 'ListNode | None' = None) -> None:
        self.val = val
        self.next = next

def build_linked_list(values: list[int]) -> ListNode | None:
    dummy = ListNode(0)
    tail = dummy
    for val in values:
        tail.next = ListNode(val)
        tail = tail.next
    return dummy.next

def linked_list_to_array(head: ListNode | None) -> list[int]:
    out = []
    curr = head
    while curr is not None:
        out.append(curr.val)
        curr = curr.next
    return out`,
    },
    relatedProblemIds: [
      'reverse-linked-list',
      'merge-two-sorted-lists',
      'linked-list-cycle',
      'remove-nth-node-from-end',
    ],
  },
  {
    id: 'binary-tree-bst',
    name: 'Binary Tree & Binary Search Tree (BST)',
    tagline: 'Hierarchical left/right nodes; sorted left < root < right in BSTs',
    definition:
      'A hierarchical structure where each TreeNode holds a value and up to two children (left, right). A Binary Search Tree adds the ordering invariant that all left-subtree values < node.val < all right-subtree values.',
    mentalModel:
      'Think of every tree node as the root of its own smaller tree. Recursion naturally solves a node by combining answers from node.left and node.right.',
    whenToUse: [
      'Hierarchical data traversal (Preorder, Inorder, Postorder, Level-Order)',
      'Dividing search space in O(h) using BST ordering',
      'Recursive bottom-up or top-down subtree invariants (height, validity, LCA)',
    ],
    complexity: {
      access: 'O(h) BST',
      search: 'O(n) / O(h) BST',
      insert: 'O(h) BST',
      delete: 'O(h) BST',
      space: 'O(n)',
    },
    howToCreateSteps: [
      'Define TreeNode with val, left = null, and right = null.',
      'Build from a level-order array (like [3, 9, 20, null, null, 15, 7]) using a queue: pop parent, attach left if non-null, attach right if non-null.',
      'For a BST, insert recursively by comparing val < node.val (go left) vs val > node.val (go right).',
    ],
    code: {
      typescript: `class TreeNode {
  constructor(
    public val: number = 0,
    public left: TreeNode | null = null,
    public right: TreeNode | null = null
  ) {}
}

function buildBinaryTree(values: (number | null)[]): TreeNode | null {
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length > 0 && i < values.length) {
    const node = queue.shift()!;
    if (i < values.length && values[i] !== null) {
      node.left = new TreeNode(values[i]!);
      queue.push(node.left);
    }
    i++;
    if (i < values.length && values[i] !== null) {
      node.right = new TreeNode(values[i]!);
      queue.push(node.right);
    }
    i++;
  }
  return root;
}

function insertIntoBST(root: TreeNode | null, val: number): TreeNode {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertIntoBST(root.left, val);
  else root.right = insertIntoBST(root.right, val);
  return root;
}`,
      javascript: `class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildBinaryTree(values) {
  if (!values.length || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue = [root];
  let i = 1;
  while (queue.length > 0 && i < values.length) {
    const node = queue.shift();
    if (i < values.length && values[i] !== null) {
      node.left = new TreeNode(values[i]);
      queue.push(node.left);
    }
    i++;
    if (i < values.length && values[i] !== null) {
      node.right = new TreeNode(values[i]);
      queue.push(node.right);
    }
    i++;
  }
  return root;
}

function insertIntoBST(root, val) {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertIntoBST(root.left, val);
  else root.right = insertIntoBST(root.right, val);
  return root;
}`,
      python: `from collections import deque

class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None) -> None:
        self.val = val
        self.left = left
        self.right = right

def build_binary_tree(values: list[int | None]) -> TreeNode | None:
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue = deque([root])
    i = 1
    while queue and i < len(values):
        node = queue.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i])
            queue.append(node.right)
        i += 1
    return root`,
    },
    relatedProblemIds: [
      'invert-binary-tree',
      'max-depth-binary-tree',
      'binary-tree-level-order',
      'validate-bst',
      'lca-of-bst',
    ],
  },
  {
    id: 'min-heap',
    name: 'Binary Min-Heap / Priority Queue',
    tagline: 'Array-backed complete tree giving O(1) min peek & O(log n) push/pop',
    definition:
      'A complete binary tree stored compactly inside a flat array where every parent is <= its children. Because JavaScript/TypeScript has no built-in Heap in the standard library, interviews expect you to know how to write one from scratch.',
    mentalModel:
      'Store tree levels left-to-right in an array: parent is (i - 1) >> 1, children are 2*i + 1 and 2*i + 2. Push bubbles up; pop swaps root with the last element and sinks down.',
    whenToUse: [
      'Finding Kth largest / Kth smallest elements without sorting the entire array',
      'Maintaining a running Top-K window of size k in O(n log k)',
      'Scheduling tasks or merging K sorted streams by smallest priority',
    ],
    complexity: {
      access: 'O(1) min peek',
      search: 'O(n)',
      insert: 'O(log n)',
      delete: 'O(log n) popMin',
      space: 'O(n) or O(k)',
    },
    howToCreateSteps: [
      'Store heap elements in an array `data = []` (root sits at index 0).',
      'push(val): append to the end and swap upward with parent `Math.floor((i - 1) / 2)` while smaller.',
      'pop(): save `data[0]`, move `data.pop()` to index 0, and swap downward with the smaller child (`2*i + 1`, `2*i + 2`).',
    ],
    code: {
      typescript: `class MinHeap<T = number> {
  private heap: T[] = [];
  constructor(private readonly compare: (a: T, b: T) => number = (a, b) => Number(a) - Number(b)) {}

  size(): number {
    return this.heap.length;
  }

  peek(): T | undefined {
    return this.heap[0];
  }

  push(val: T): void {
    this.heap.push(val);
    this.bubbleUp(this.heap.length - 1);
  }

  pop(): T | undefined {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }
    return min;
  }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(this.heap[i], this.heap[parent]) >= 0) break;
      [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
      i = parent;
    }
  }

  private bubbleDown(i: number): void {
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
}`,
      javascript: `class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.heap = [];
    this.compare = compare;
  }

  size() { return this.heap.length; }
  peek() { return this.heap[0]; }

  push(val) {
    this.heap.push(val);
    this.bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }
    return min;
  }

  bubbleUp(i) {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(this.heap[i], this.heap[parent]) >= 0) break;
      [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
      i = parent;
    }
  }

  bubbleDown(i) {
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
}`,
      python: `import heapq

# Python provides a built-in min-heap via heapq on a standard list!
heap: list[int] = []
heapq.heappush(heap, 5)
heapq.heappush(heap, 2)
heapq.heappush(heap, 8)
smallest = heap[0]          # peek -> 2 in O(1)
popped = heapq.heappop(heap) # pop -> 2 in O(log n)

# Keep only top k largest items in O(n log k):
def keep_top_k(nums: list[int], k: int) -> list[int]:
    top_k: list[int] = []
    for num in nums:
        heapq.heappush(top_k, num)
        if len(top_k) > k:
            heapq.heappop(top_k)
    return top_k`,
    },
    relatedProblemIds: ['kth-largest-element', 'top-k-frequent-elements'],
  },
  {
    id: 'graph-grid',
    name: 'Graph (Adjacency List & 2D Grid)',
    tagline: 'Vertices & edges built from edge lists or implicit 4-neighbor grids',
    definition:
      'A collection of vertices connected by directed or undirected edges. In interviews, graphs usually arrive either as an explicit edge list [[u, v]] (converted into an Adjacency List) or as an implicit 2D matrix where each cell connects up/down/left/right.',
    mentalModel:
      'An Adjacency List is a phonebook: look up vertex `u` and immediately get an array of all neighbors `v` reachable in one step.',
    whenToUse: [
      'Connected components and flood-fill in 2D matrices',
      'Prerequisites & dependency ordering (directed graph + in-degree array)',
      'Deep cloning arbitrary networks or searching paths on grids',
    ],
    complexity: {
      access: 'O(1) neighbor list',
      search: 'O(V + E)',
      insert: 'O(1) add edge',
      delete: 'O(E) remove edge',
      space: 'O(V + E)',
    },
    howToCreateSteps: [
      'Allocate an adjacency list `Array.from({ length: n }, () => [])` (or `new Map()`) before looping over edges.',
      'For undirected edges `[u, v]`, push to BOTH `adj[u]` and `adj[v]`; for directed prerequisites `[course, pre]`, push `course` into `adj[pre]` and increment `indegree[course]`.',
      'Track visited nodes with a `Set` or boolean array so cycles never cause infinite recursion.',
    ],
    code: {
      typescript: `function buildDirectedGraph(
  numNodes: number,
  edges: [number, number][]
): { adj: number[][]; indegree: number[] } {
  const adj: number[][] = Array.from({ length: numNodes }, () => []);
  const indegree: number[] = new Array(numNodes).fill(0);

  for (const [target, prereq] of edges) {
    adj[prereq].push(target);
    indegree[target]++;
  }
  return { adj, indegree };
}

// 4-directional neighbor generation on a 2D matrix
const DIRS: [number, number][] = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
];`,
      javascript: `function buildDirectedGraph(numNodes, edges) {
  const adj = Array.from({ length: numNodes }, () => []);
  const indegree = new Array(numNodes).fill(0);

  for (const [target, prereq] of edges) {
    adj[prereq].push(target);
    indegree[target]++;
  }
  return { adj, indegree };
}

const DIRS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
];`,
      python: `def build_directed_graph(
    num_nodes: int, edges: list[list[int]]
) -> tuple[list[list[int]], list[int]]:
    adj = [[] for _ in range(num_nodes)]
    indegree = [0] * num_nodes

    for target, prereq in edges:
        adj[prereq].append(target)
        indegree[target] += 1

    return adj, indegree

DIRS = [(1, 0), (-1, 0), (0, 1), (0, -1)]`,
    },
    relatedProblemIds: [
      'number-of-islands',
      'flood-fill',
      'rotting-oranges',
      'course-schedule',
      'clone-graph',
      'word-search',
    ],
  },
  {
    id: 'trie',
    name: 'Trie (Prefix Tree)',
    tagline: 'Character-by-character tree for O(L) word & prefix lookup',
    definition:
      'A tree-like dictionary where each edge represents a single character and paths from the root spell out strings. Common prefixes share the same upper nodes, making prefix queries independent of dictionary size.',
    mentalModel:
      'Like an autocomplete tree: typing "c-a-t" walks from root -> "c" -> "a" -> "t", and a boolean `isEnd` flag marks complete words.',
    whenToUse: [
      'Autocomplete, prefix matching (`startsWith`), and spell-checking',
      'Pruning DFS backtracking early on 2D boards when no word shares the current prefix',
      'Replacing repeated string slicing across large dictionaries',
    ],
    complexity: {
      access: 'O(L) word length',
      search: 'O(L)',
      insert: 'O(L)',
      delete: 'O(L)',
      space: 'O(total chars)',
    },
    howToCreateSteps: [
      'Create a `TrieNode` containing `children` (a Map or dict mapping char -> TrieNode) and `isEnd = false`.',
      'To `insert(word)`, start `curr = root` and create child nodes on demand for any missing character.',
      'Mark `curr.isEnd = true` after the final character so `search` distinguishes full words from prefixes.',
    ],
    code: {
      typescript: `class TrieNode {
  children = new Map<string, TrieNode>();
  isEnd = false;
}

class Trie {
  private readonly root = new TrieNode();

  insert(word: string): void {
    let curr = this.root;
    for (const ch of word) {
      if (!curr.children.has(ch)) curr.children.set(ch, new TrieNode());
      curr = curr.children.get(ch)!;
    }
    curr.isEnd = true;
  }

  search(word: string): boolean {
    const node = this.walk(word);
    return node !== null && node.isEnd;
  }

  startsWith(prefix: string): boolean {
    return this.walk(prefix) !== null;
  }

  private walk(str: string): TrieNode | null {
    let curr = this.root;
    for (const ch of str) {
      const next = curr.children.get(ch);
      if (!next) return null;
      curr = next;
    }
    return curr;
  }
}`,
      javascript: `class TrieNode {
  constructor() {
    this.children = new Map();
    this.isEnd = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let curr = this.root;
    for (const ch of word) {
      if (!curr.children.has(ch)) curr.children.set(ch, new TrieNode());
      curr = curr.children.get(ch);
    }
    curr.isEnd = true;
  }

  search(word) {
    const node = this._walk(word);
    return node !== null && node.isEnd;
  }

  startsWith(prefix) {
    return this._walk(prefix) !== null;
  }

  _walk(str) {
    let curr = this.root;
    for (const ch of str) {
      const next = curr.children.get(ch);
      if (!next) return null;
      curr = next;
    }
    return curr;
  }
}`,
      python: `class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end = False

class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.is_end = True

    def search(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and node.is_end

    def starts_with(self, prefix: str) -> bool:
        return self._walk(prefix) is not None

    def _walk(self, s: str) -> TrieNode | None:
        curr = self.root
        for ch in s:
            if ch not in curr.children:
                return None
            curr = curr.children[ch]
        return curr`,
    },
    relatedProblemIds: ['word-search'],
  },
];
