import { PracticeChallenge } from './practice.model';

export const PRACTICE_CHALLENGES_PART_2: PracticeChallenge[] = [
  {
    problemId: 'reverse-linked-list',
    entryName: 'reverseList',
    runnerKind: 'function',
    dsHelperKey: 'linked-list',
    argAdapters: ['list'],
    resultAdapter: 'list',
    relatedDsGuideId: 'linked-list',
    relatedAlgoGuideId: 'linked-list-pointers',
    dataStructureCreationNote:
      'No new ListNodes are needed—create `prev = null` and `curr = head`, saving `curr.next` before reversing each arrow.',
    starterBlank: {
      javascript: `/**
 * Reverse a singly linked list in-place and return the new head.
 */
function reverseList(head) {
  
}`,
      typescript: `function reverseList(head: ListNode | null): ListNode | null {
  
}`,
      python: `def reverse_list(head: ListNode | None) -> ListNode | None:
    pass`,
    },
    starterGuided: {
      javascript: `function reverseList(head) {
  let prev = null;
  let curr = head;
  // Save nextTemp = curr.next, point curr.next = prev, advance prev and curr.
  return prev;
}`,
      typescript: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  return prev;
}`,
      python: `def reverse_list(head: ListNode | None) -> ListNode | None:
    prev = None
    curr = head
    return prev`,
    },
    referenceSolution: {
      javascript: `function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr !== null) {
    const nextTemp = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nextTemp;
  }
  return prev;
}`,
      typescript: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let curr = head;
  while (curr !== null) {
    const nextTemp = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nextTemp;
  }
  return prev;
}`,
      python: `def reverse_list(head: ListNode | None) -> ListNode | None:
    prev = None
    curr = head
    while curr is not None:
        next_temp = curr.next
        curr.next = prev
        prev = curr
        curr = next_temp
    return prev`,
    },
    testCases: [
      {
        name: 'Standard 5-node list',
        inputDisplay: 'head = [1, 2, 3, 4, 5]',
        expectedDisplay: '[5, 4, 3, 2, 1]',
        args: [[1, 2, 3, 4, 5]],
        expected: [5, 4, 3, 2, 1],
      },
      {
        name: 'Two nodes',
        inputDisplay: 'head = [1, 2]',
        expectedDisplay: '[2, 1]',
        args: [[1, 2]],
        expected: [2, 1],
      },
      {
        name: 'Empty list',
        inputDisplay: 'head = []',
        expectedDisplay: '[]',
        args: [[]],
        expected: [],
      },
    ],
  },
  {
    problemId: 'merge-two-sorted-lists',
    entryName: 'mergeTwoLists',
    runnerKind: 'function',
    dsHelperKey: 'linked-list',
    argAdapters: ['list', 'list'],
    resultAdapter: 'list',
    relatedDsGuideId: 'linked-list',
    relatedAlgoGuideId: 'linked-list-pointers',
    dataStructureCreationNote:
      'Allocate ONE sentinel `dummy = new ListNode(0)` with `tail = dummy` so you never need special-case logic for the first node.',
    starterBlank: {
      javascript: `/**
 * Merge two sorted linked lists and return the sorted merged head.
 */
function mergeTwoLists(list1, list2) {
  
}`,
      typescript: `function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
  
}`,
      python: `def merge_two_lists(list1: ListNode | None, list2: ListNode | None) -> ListNode | None:
    pass`,
    },
    starterGuided: {
      javascript: `function mergeTwoLists(list1, list2) {
  const dummy = new ListNode(0);
  let tail = dummy;
  // Attach smaller node between list1 and list2, then attach remaining chain.
  return dummy.next;
}`,
      typescript: `function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
  const dummy = new ListNode(0);
  let tail = dummy;
  return dummy.next;
}`,
      python: `def merge_two_lists(list1: ListNode | None, list2: ListNode | None) -> ListNode | None:
    dummy = ListNode(0)
    tail = dummy
    return dummy.next`,
    },
    referenceSolution: {
      javascript: `function mergeTwoLists(list1, list2) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (list1 !== null && list2 !== null) {
    if (list1.val <= list2.val) {
      tail.next = list1;
      list1 = list1.next;
    } else {
      tail.next = list2;
      list2 = list2.next;
    }
    tail = tail.next;
  }
  tail.next = list1 !== null ? list1 : list2;
  return dummy.next;
}`,
      typescript: `function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (list1 !== null && list2 !== null) {
    if (list1.val <= list2.val) {
      tail.next = list1;
      list1 = list1.next;
    } else {
      tail.next = list2;
      list2 = list2.next;
    }
    tail = tail.next;
  }
  tail.next = list1 !== null ? list1 : list2;
  return dummy.next;
}`,
      python: `def merge_two_lists(list1: ListNode | None, list2: ListNode | None) -> ListNode | None:
    dummy = ListNode(0)
    tail = dummy
    while list1 is not None and list2 is not None:
        if list1.val <= list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 if list1 is not None else list2
    return dummy.next`,
    },
    testCases: [
      {
        name: 'Interleaved lists',
        inputDisplay: 'list1 = [1, 2, 4], list2 = [1, 3, 4]',
        expectedDisplay: '[1, 1, 2, 3, 4, 4]',
        args: [
          [1, 2, 4],
          [1, 3, 4],
        ],
        expected: [1, 1, 2, 3, 4, 4],
      },
      {
        name: 'One empty list',
        inputDisplay: 'list1 = [], list2 = [0]',
        expectedDisplay: '[0]',
        args: [[], [0]],
        expected: [0],
      },
      {
        name: 'Disjoint ranges',
        inputDisplay: 'list1 = [1, 2], list2 = [10, 20, 30]',
        expectedDisplay: '[1, 2, 10, 20, 30]',
        args: [
          [1, 2],
          [10, 20, 30],
        ],
        expected: [1, 2, 10, 20, 30],
      },
    ],
  },
  {
    problemId: 'linked-list-cycle',
    entryName: 'hasCycle',
    runnerKind: 'function',
    dsHelperKey: 'linked-list',
    argAdapters: ['cyclic-list'],
    relatedDsGuideId: 'linked-list',
    relatedAlgoGuideId: 'two-pointers',
    dataStructureCreationNote:
      "Floyd's Tortoise & Hare uses zero extra Sets—initialize `slow = head` and `fast = head`.",
    starterBlank: {
      javascript: `/**
 * Return true if the linked list contains a cycle.
 */
function hasCycle(head) {
  
}`,
      typescript: `function hasCycle(head: ListNode | null): boolean {
  
}`,
      python: `def has_cycle(head: ListNode | None) -> bool:
    pass`,
    },
    starterGuided: {
      javascript: `function hasCycle(head) {
  let slow = head;
  let fast = head;
  // Advance slow by 1 and fast by 2 while fast && fast.next; if slow === fast return true.
  return false;
}`,
      typescript: `function hasCycle(head: ListNode | null): boolean {
  let slow = head;
  let fast = head;
  return false;
}`,
      python: `def has_cycle(head: ListNode | None) -> bool:
    slow = fast = head
    return False`,
    },
    referenceSolution: {
      javascript: `function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
      typescript: `function hasCycle(head: ListNode | null): boolean {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
      python: `def has_cycle(head: ListNode | None) -> bool:
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    },
    testCases: [
      {
        name: 'Cycle back to index 1',
        inputDisplay: 'head = [3, 2, 0, -4], pos = 1',
        expectedDisplay: 'true',
        args: [{ values: [3, 2, 0, -4], pos: 1 }],
        expected: true,
      },
      {
        name: 'Acyclic list',
        inputDisplay: 'head = [1, 2, 3], pos = -1',
        expectedDisplay: 'false',
        args: [{ values: [1, 2, 3], pos: -1 }],
        expected: false,
      },
      {
        name: 'Single node self-cycle',
        inputDisplay: 'head = [1], pos = 0',
        expectedDisplay: 'true',
        args: [{ values: [1], pos: 0 }],
        expected: true,
      },
    ],
  },
  {
    problemId: 'remove-nth-node-from-end',
    entryName: 'removeNthFromEnd',
    runnerKind: 'function',
    dsHelperKey: 'linked-list',
    argAdapters: ['list', 'json'],
    resultAdapter: 'list',
    relatedDsGuideId: 'linked-list',
    relatedAlgoGuideId: 'two-pointers',
    dataStructureCreationNote:
      'Create a sentinel `dummy = new ListNode(0, head)` so removing the original head node works identically to any middle node.',
    starterBlank: {
      javascript: `/**
 * Remove the nth node from the end of the list and return head.
 */
function removeNthFromEnd(head, n) {
  
}`,
      typescript: `function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  
}`,
      python: `def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    pass`,
    },
    starterGuided: {
      javascript: `function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let slow = dummy;
  let fast = dummy;
  // Advance fast by n steps, then advance both until fast.next is null.
  // Rewire slow.next = slow.next.next and return dummy.next.
  return dummy.next;
}`,
      typescript: `function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  const dummy = new ListNode(0, head);
  let slow: ListNode | null = dummy;
  let fast: ListNode | null = dummy;
  return dummy.next;
}`,
      python: `def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)
    slow = fast = dummy
    return dummy.next`,
    },
    referenceSolution: {
      javascript: `function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let slow = dummy;
  let fast = dummy;
  for (let i = 0; i < n; i++) {
    fast = fast.next;
  }
  while (fast.next !== null) {
    slow = slow.next;
    fast = fast.next;
  }
  slow.next = slow.next.next;
  return dummy.next;
}`,
      typescript: `function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  const dummy = new ListNode(0, head);
  let slow = dummy;
  let fast = dummy;
  for (let i = 0; i < n; i++) {
    fast = fast.next!;
  }
  while (fast.next !== null) {
    slow = slow.next!;
    fast = fast.next;
  }
  slow.next = slow.next!.next;
  return dummy.next;
}`,
      python: `def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next is not None:
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next
    return dummy.next`,
    },
    testCases: [
      {
        name: 'Remove 2nd from end',
        inputDisplay: 'head = [1, 2, 3, 4, 5], n = 2',
        expectedDisplay: '[1, 2, 3, 5]',
        args: [[1, 2, 3, 4, 5], 2],
        expected: [1, 2, 3, 5],
      },
      {
        name: 'Remove head of single-node list',
        inputDisplay: 'head = [1], n = 1',
        expectedDisplay: '[]',
        args: [[1], 1],
        expected: [],
      },
      {
        name: 'Remove head of two-node list',
        inputDisplay: 'head = [10, 20], n = 2',
        expectedDisplay: '[20]',
        args: [[10, 20], 2],
        expected: [20],
      },
    ],
  },
  {
    problemId: 'invert-binary-tree',
    entryName: 'invertTree',
    runnerKind: 'function',
    dsHelperKey: 'binary-tree',
    argAdapters: ['tree'],
    resultAdapter: 'tree',
    relatedDsGuideId: 'binary-tree-bst',
    relatedAlgoGuideId: 'tree-dfs-bfs',
    dataStructureCreationNote:
      'Recursive DFS reuses the call stack—swap `root.left` and `root.right` in place and recurse on both subtrees.',
    starterBlank: {
      javascript: `/**
 * Invert (mirror) a binary tree and return its root.
 */
function invertTree(root) {
  
}`,
      typescript: `function invertTree(root: TreeNode | null): TreeNode | null {
  
}`,
      python: `def invert_tree(root: TreeNode | None) -> TreeNode | None:
    pass`,
    },
    starterGuided: {
      javascript: `function invertTree(root) {
  if (root === null) return null;
  // Swap left and right, then invert left and right recursively.
  return root;
}`,
      typescript: `function invertTree(root: TreeNode | null): TreeNode | null {
  if (root === null) return null;
  return root;
}`,
      python: `def invert_tree(root: TreeNode | None) -> TreeNode | None:
    if root is None:
        return None
    return root`,
    },
    referenceSolution: {
      javascript: `function invertTree(root) {
  if (root === null) return null;
  const temp = root.left;
  root.left = invertTree(root.right);
  root.right = invertTree(temp);
  return root;
}`,
      typescript: `function invertTree(root: TreeNode | null): TreeNode | null {
  if (root === null) return null;
  const temp = root.left;
  root.left = invertTree(root.right);
  root.right = invertTree(temp);
  return root;
}`,
      python: `def invert_tree(root: TreeNode | None) -> TreeNode | None:
    if root is None:
        return None
    root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root`,
    },
    testCases: [
      {
        name: 'Full 3-level tree',
        inputDisplay: 'root = [4, 2, 7, 1, 3, 6, 9]',
        expectedDisplay: '[4, 7, 2, 9, 6, 3, 1]',
        args: [[4, 2, 7, 1, 3, 6, 9]],
        expected: [4, 7, 2, 9, 6, 3, 1],
      },
      {
        name: 'Asymmetric single-child node',
        inputDisplay: 'root = [1, 2]',
        expectedDisplay: '[1, null, 2]',
        args: [[1, 2]],
        expected: [1, null, 2],
      },
      {
        name: 'Empty tree',
        inputDisplay: 'root = []',
        expectedDisplay: '[]',
        args: [[]],
        expected: [],
      },
    ],
  },
  {
    problemId: 'max-depth-binary-tree',
    entryName: 'maxDepth',
    runnerKind: 'function',
    dsHelperKey: 'binary-tree',
    argAdapters: ['tree'],
    relatedDsGuideId: 'binary-tree-bst',
    relatedAlgoGuideId: 'tree-dfs-bfs',
    dataStructureCreationNote:
      'Recursive DFS computes `1 + Math.max(maxDepth(root.left), maxDepth(root.right))` using O(h) call stack frames.',
    starterBlank: {
      javascript: `/**
 * Return the maximum depth (number of nodes along longest root-to-leaf path).
 */
function maxDepth(root) {
  
}`,
      typescript: `function maxDepth(root: TreeNode | null): number {
  
}`,
      python: `def max_depth(root: TreeNode | None) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function maxDepth(root) {
  if (root === null) return 0;
  // Combine left and right subtree depths.
  return 0;
}`,
      typescript: `function maxDepth(root: TreeNode | null): number {
  if (root === null) return 0;
  return 0;
}`,
      python: `def max_depth(root: TreeNode | None) -> int:
    if root is None:
        return 0
    return 0`,
    },
    referenceSolution: {
      javascript: `function maxDepth(root) {
  if (root === null) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
      typescript: `function maxDepth(root: TreeNode | null): number {
  if (root === null) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
      python: `def max_depth(root: TreeNode | None) -> int:
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
    },
    testCases: [
      {
        name: 'Standard depth 3 tree',
        inputDisplay: 'root = [3, 9, 20, null, null, 15, 7]',
        expectedDisplay: '3',
        args: [[3, 9, 20, null, null, 15, 7]],
        expected: 3,
      },
      {
        name: 'Skewed depth 2',
        inputDisplay: 'root = [1, null, 2]',
        expectedDisplay: '2',
        args: [[1, null, 2]],
        expected: 2,
      },
      {
        name: 'Empty tree',
        inputDisplay: 'root = []',
        expectedDisplay: '0',
        args: [[]],
        expected: 0,
      },
    ],
  },
  {
    problemId: 'binary-tree-level-order',
    entryName: 'levelOrder',
    runnerKind: 'function',
    dsHelperKey: 'binary-tree',
    argAdapters: ['tree'],
    relatedDsGuideId: 'queue',
    relatedAlgoGuideId: 'tree-dfs-bfs',
    dataStructureCreationNote:
      'Initialize a BFS queue `[root]` and snapshot `const levelSize = queue.length` at the start of each level.',
    starterBlank: {
      javascript: `/**
 * Return level-order traversal of node values grouped by level.
 */
function levelOrder(root) {
  
}`,
      typescript: `function levelOrder(root: TreeNode | null): number[][] {
  
}`,
      python: `def level_order(root: TreeNode | None) -> list[list[int]]:
    pass`,
    },
    starterGuided: {
      javascript: `function levelOrder(root) {
  if (root === null) return [];
  const res = [];
  const queue = [root];
  // Snapshot queue.length each outer iteration to group one level cleanly.
  return res;
}`,
      typescript: `function levelOrder(root: TreeNode | null): number[][] {
  if (root === null) return [];
  const res: number[][] = [];
  const queue: TreeNode[] = [root];
  return res;
}`,
      python: `from collections import deque

def level_order(root: TreeNode | None) -> list[list[int]]:
    if not root:
        return []
    res: list[list[int]] = []
    queue = deque([root])
    return res`,
    },
    referenceSolution: {
      javascript: `function levelOrder(root) {
  if (root === null) return [];
  const res = [];
  const queue = [root];
  while (queue.length > 0) {
    const levelSize = queue.length;
    const level = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}`,
      typescript: `function levelOrder(root: TreeNode | null): number[][] {
  if (root === null) return [];
  const res: number[][] = [];
  const queue: TreeNode[] = [root];
  while (queue.length > 0) {
    const levelSize = queue.length;
    const level: number[] = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift()!;
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}`,
      python: `from collections import deque

def level_order(root: TreeNode | None) -> list[list[int]]:
    if not root:
        return []
    res: list[list[int]] = []
    queue = deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        res.append(level)
    return res`,
    },
    testCases: [
      {
        name: '3-level balanced tree',
        inputDisplay: 'root = [3, 9, 20, null, null, 15, 7]',
        expectedDisplay: '[[3], [9, 20], [15, 7]]',
        args: [[3, 9, 20, null, null, 15, 7]],
        expected: [[3], [9, 20], [15, 7]],
      },
      {
        name: 'Single root node',
        inputDisplay: 'root = [1]',
        expectedDisplay: '[[1]]',
        args: [[1]],
        expected: [[1]],
      },
      {
        name: 'Empty tree',
        inputDisplay: 'root = []',
        expectedDisplay: '[]',
        args: [[]],
        expected: [],
      },
    ],
  },
  {
    problemId: 'validate-bst',
    entryName: 'isValidBST',
    runnerKind: 'function',
    dsHelperKey: 'binary-tree',
    argAdapters: ['tree'],
    relatedDsGuideId: 'binary-tree-bst',
    relatedAlgoGuideId: 'tree-dfs-bfs',
    dataStructureCreationNote:
      'Pass narrowed `(min, max)` ancestor bounds recursively down the call stack instead of checking only immediate children.',
    starterBlank: {
      javascript: `/**
 * Return true if the binary tree is a valid strict Binary Search Tree.
 */
function isValidBST(root) {
  
}`,
      typescript: `function isValidBST(root: TreeNode | null): boolean {
  
}`,
      python: `def is_valid_bst(root: TreeNode | None) -> bool:
    pass`,
    },
    starterGuided: {
      javascript: `function isValidBST(root) {
  function helper(node, low, high) {
    if (node === null) return true;
    // Check strict range low < node.val < high, then narrow high for left and low for right.
    return false;
  }
  return helper(root, -Infinity, Infinity);
}`,
      typescript: `function isValidBST(root: TreeNode | null): boolean {
  function helper(node: TreeNode | null, low: number, high: number): boolean {
    if (node === null) return true;
    return false;
  }
  return helper(root, -Infinity, Infinity);
}`,
      python: `def is_valid_bst(root: TreeNode | None) -> bool:
    def helper(node, low: float, high: float) -> bool:
        if node is None:
            return True
        return False
    return helper(root, float('-inf'), float('inf'))`,
    },
    referenceSolution: {
      javascript: `function isValidBST(root) {
  function helper(node, low, high) {
    if (node === null) return true;
    if (node.val <= low || node.val >= high) return false;
    return helper(node.left, low, node.val) && helper(node.right, node.val, high);
  }
  return helper(root, -Infinity, Infinity);
}`,
      typescript: `function isValidBST(root: TreeNode | null): boolean {
  function helper(node: TreeNode | null, low: number, high: number): boolean {
    if (node === null) return true;
    if (node.val <= low || node.val >= high) return false;
    return helper(node.left, low, node.val) && helper(node.right, node.val, high);
  }
  return helper(root, -Infinity, Infinity);
}`,
      python: `def is_valid_bst(root: TreeNode | None) -> bool:
    def helper(node, low: float, high: float) -> bool:
        if node is None:
            return True
        if not (low < node.val < high):
            return False
        return helper(node.left, low, node.val) and helper(node.right, node.val, high)
    return helper(root, float('-inf'), float('inf'))`,
    },
    testCases: [
      {
        name: 'Valid 3-node BST',
        inputDisplay: 'root = [2, 1, 3]',
        expectedDisplay: 'true',
        args: [[2, 1, 3]],
        expected: true,
      },
      {
        name: 'Ancestor trap (3 < root 5 inside right subtree)',
        inputDisplay: 'root = [5, 1, 4, null, null, 3, 6]',
        expectedDisplay: 'false',
        args: [[5, 1, 4, null, null, 3, 6]],
        expected: false,
      },
      {
        name: 'Duplicate values are invalid in strict BST',
        inputDisplay: 'root = [2, 2, 2]',
        expectedDisplay: 'false',
        args: [[2, 2, 2]],
        expected: false,
      },
    ],
  },
  {
    problemId: 'lca-of-bst',
    entryName: 'lowestCommonAncestor',
    runnerKind: 'function',
    dsHelperKey: 'binary-tree',
    argAdapters: ['tree', 'tree-find-in-arg0', 'tree-find-in-arg0'],
    resultAdapter: 'tree-val',
    relatedDsGuideId: 'binary-tree-bst',
    relatedAlgoGuideId: 'tree-dfs-bfs',
    dataStructureCreationNote:
      'Walk iteratively with one `curr = root` pointer using BST ordering—zero stack or queue needed (`O(1)` space).',
    starterBlank: {
      javascript: `/**
 * Return the lowest common ancestor TreeNode of nodes p and q in a BST.
 */
function lowestCommonAncestor(root, p, q) {
  
}`,
      typescript: `function lowestCommonAncestor(root: TreeNode | null, p: TreeNode, q: TreeNode): TreeNode | null {
  
}`,
      python: `def lowest_common_ancestor(root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
    pass`,
    },
    starterGuided: {
      javascript: `function lowestCommonAncestor(root, p, q) {
  let curr = root;
  // Move left if both p.val and q.val < curr.val; move right if both > curr.val; else return curr.
  return curr;
}`,
      typescript: `function lowestCommonAncestor(root: TreeNode | null, p: TreeNode, q: TreeNode): TreeNode | null {
  let curr = root;
  return curr;
}`,
      python: `def lowest_common_ancestor(root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
    curr = root
    return curr`,
    },
    referenceSolution: {
      javascript: `function lowestCommonAncestor(root, p, q) {
  let curr = root;
  while (curr !== null) {
    if (p.val < curr.val && q.val < curr.val) curr = curr.left;
    else if (p.val > curr.val && q.val > curr.val) curr = curr.right;
    else return curr;
  }
  return null;
}`,
      typescript: `function lowestCommonAncestor(root: TreeNode | null, p: TreeNode, q: TreeNode): TreeNode | null {
  let curr = root;
  while (curr !== null) {
    if (p.val < curr.val && q.val < curr.val) curr = curr.left;
    else if (p.val > curr.val && q.val > curr.val) curr = curr.right;
    else return curr;
  }
  return null;
}`,
      python: `def lowest_common_ancestor(root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
    curr = root
    while curr:
        if p.val < curr.val and q.val < curr.val:
            curr = curr.left
        elif p.val > curr.val and q.val > curr.val:
            curr = curr.right
        else:
            return curr`,
    },
    testCases: [
      {
        name: 'Split at root 6',
        inputDisplay: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8',
        expectedDisplay: '6',
        args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8],
        expected: 6,
      },
      {
        name: 'One node is ancestor of the other',
        inputDisplay: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4',
        expectedDisplay: '2',
        args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4],
        expected: 2,
      },
      {
        name: 'Deep subtree split at 4',
        inputDisplay: 'root = [6,2,8,0,4,7,9,null,null,3,5], p = 3, q = 5',
        expectedDisplay: '4',
        args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 3, 5],
        expected: 4,
      },
    ],
  },
  {
    problemId: 'kth-largest-element',
    entryName: 'findKthLargest',
    runnerKind: 'function',
    dsHelperKey: 'min-heap',
    relatedDsGuideId: 'min-heap',
    relatedAlgoGuideId: 'heap-top-k',
    dataStructureCreationNote:
      'Instantiate `const heap = new MinHeap()` (pre-injected here!) and keep its size bounded to `k` by popping whenever `heap.size() > k`.',
    starterBlank: {
      javascript: `/**
 * Return the kth largest element in nums. (MinHeap is available globally.)
 */
function findKthLargest(nums, k) {
  
}`,
      typescript: `function findKthLargest(nums: number[], k: number): number {
  
}`,
      python: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function findKthLargest(nums, k) {
  // 1. Create a MinHeap of size k.
  const heap = new MinHeap();

  // 2. Push each num; if heap.size() > k, call heap.pop().
  // 3. Return heap.peek().
  return heap.peek();
}`,
      typescript: `function findKthLargest(nums: number[], k: number): number {
  const heap = new MinHeap<number>();
  return heap.peek()!;
}`,
      python: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    heap: list[int] = []
    # heappush each num; if len(heap) > k: heappop(heap)
    return heap[0]`,
    },
    referenceSolution: {
      javascript: `function findKthLargest(nums, k) {
  const heap = new MinHeap();
  for (const num of nums) {
    heap.push(num);
    if (heap.size() > k) heap.pop();
  }
  return heap.peek();
}`,
      typescript: `function findKthLargest(nums: number[], k: number): number {
  const heap = new MinHeap<number>();
  for (const num of nums) {
    heap.push(num);
    if (heap.size() > k) heap.pop();
  }
  return heap.peek()!;
}`,
      python: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    heap: list[int] = []
    for num in nums:
        heapq.heappush(heap, num)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    },
    testCases: [
      {
        name: 'Standard kth largest',
        inputDisplay: 'nums = [3, 2, 1, 5, 6, 4], k = 2',
        expectedDisplay: '5',
        args: [[3, 2, 1, 5, 6, 4], 2],
        expected: 5,
      },
      {
        name: 'Duplicates included in sorted rank',
        inputDisplay: 'nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4',
        expectedDisplay: '4',
        args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4],
        expected: 4,
      },
      {
        name: 'Maximum element (k = 1)',
        inputDisplay: 'nums = [-1, -5, 10, 3], k = 1',
        expectedDisplay: '10',
        args: [[-1, -5, 10, 3], 1],
        expected: 10,
      },
    ],
  },
  {
    problemId: 'top-k-frequent-elements',
    entryName: 'topKFrequent',
    runnerKind: 'function',
    dsHelperKey: 'min-heap',
    resultAdapter: 'unordered-array',
    relatedDsGuideId: 'min-heap',
    relatedAlgoGuideId: 'heap-top-k',
    dataStructureCreationNote:
      'Build TWO structures: first a `freq = new Map()` counting each number, then frequency buckets `Array.from({ length: nums.length + 1 }, () => [])` OR a `MinHeap((a, b) => a[0] - b[0])`.',
    starterBlank: {
      javascript: `/**
 * Return the k most frequent elements in nums (any order).
 */
function topKFrequent(nums, k) {
  
}`,
      typescript: `function topKFrequent(nums: number[], k: number): number[] {
  
}`,
      python: `def top_k_frequent(nums: list[int], k: int) -> list[int]:
    pass`,
    },
    starterGuided: {
      javascript: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);

  // Option A: MinHeap of [count, num] pairs bounded to size k.
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  return [];
}`,
      typescript: `function topKFrequent(nums: number[], k: number): number[] {
  const freq = new Map<number, number>();
  for (const n of nums) freq.set(n, (freq.get(n) ?? 0) + 1);
  return [];
}`,
      python: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    # Use buckets indexed by frequency [0..len(nums)] or heapq.
    return []`,
    },
    referenceSolution: {
      javascript: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const n of nums) {
    freq.set(n, (freq.get(n) ?? 0) + 1);
  }
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  for (const [num, count] of freq.entries()) {
    heap.push([count, num]);
    if (heap.size() > k) heap.pop();
  }
  const out = [];
  while (heap.size() > 0) {
    out.push(heap.pop()[1]);
  }
  return out;
}`,
      typescript: `function topKFrequent(nums: number[], k: number): number[] {
  const freq = new Map<number, number>();
  for (const n of nums) {
    freq.set(n, (freq.get(n) ?? 0) + 1);
  }
  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, count] of freq.entries()) {
    buckets[count].push(num);
  }
  const res: number[] = [];
  for (let count = buckets.length - 1; count >= 0 && res.length < k; count--) {
    for (const num of buckets[count]) {
      res.push(num);
      if (res.length === k) break;
    }
  }
  return res;
}`,
      python: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
    for num, freq in counts.items():
        buckets[freq].append(num)
    res: list[int] = []
    for freq in range(len(buckets) - 1, -1, -1):
        for num in buckets[freq]:
            res.append(num)
            if len(res) == k:
                return res
    return res`,
    },
    testCases: [
      {
        name: 'Top 2 frequent elements',
        inputDisplay: 'nums = [1, 1, 1, 2, 2, 3], k = 2',
        expectedDisplay: '[1, 2]',
        args: [[1, 1, 1, 2, 2, 3], 2],
        expected: [1, 2],
      },
      {
        name: 'Single element array',
        inputDisplay: 'nums = [1], k = 1',
        expectedDisplay: '[1]',
        args: [[1], 1],
        expected: [1],
      },
      {
        name: 'Negative integers',
        inputDisplay: 'nums = [-1, -1, 4, 4, 4, 9], k = 2',
        expectedDisplay: '[4, -1]',
        args: [[-1, -1, 4, 4, 4, 9], 2],
        expected: [4, -1],
      },
    ],
  },
  {
    problemId: 'number-of-islands',
    entryName: 'numIslands',
    runnerKind: 'function',
    dsHelperKey: 'graph',
    relatedDsGuideId: 'graph-grid',
    relatedAlgoGuideId: 'graph-bfs-dfs-topo',
    dataStructureCreationNote:
      'Use the 2D `grid` itself as visited state by sinking visited `"1"` cells to `"0"` during DFS/BFS.',
    starterBlank: {
      javascript: `/**
 * Count number of 4-directionally connected islands of '1's in grid.
 */
function numIslands(grid) {
  
}`,
      typescript: `function numIslands(grid: string[][]): number {
  
}`,
      python: `def num_islands(grid: list[list[str]]) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function numIslands(grid) {
  let count = 0;
  function sink(r, c) {
    // Check bounds and grid[r][c] === '1'; mark '0' and recurse in 4 directions.
  }
  return count;
}`,
      typescript: `function numIslands(grid: string[][]): number {
  let count = 0;
  return count;
}`,
      python: `def num_islands(grid: list[list[str]]) -> int:
    count = 0
    return count`,
    },
    referenceSolution: {
      javascript: `function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;

  function sink(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        count++;
        sink(r, c);
      }
    }
  }
  return count;
}`,
      typescript: `function numIslands(grid: string[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;

  function sink(r: number, c: number): void {
    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        count++;
        sink(r, c);
      }
    }
  }
  return count;
}`,
      python: `def num_islands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    count = 0

    def sink(r: int, c: int) -> None:
        if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] != '1':
            return
        grid[r][c] = '0'
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                sink(r, c)
    return count`,
    },
    testCases: [
      {
        name: '3 distinct islands',
        inputDisplay: '4x5 grid with 3 islands',
        expectedDisplay: '3',
        args: [
          [
            ['1', '1', '0', '0', '0'],
            ['1', '1', '0', '0', '0'],
            ['0', '0', '1', '0', '0'],
            ['0', '0', '0', '1', '1'],
          ],
        ],
        expected: 3,
      },
      {
        name: 'All water grid',
        inputDisplay: '2x2 all "0"',
        expectedDisplay: '0',
        args: [
          [
            ['0', '0'],
            ['0', '0'],
          ],
        ],
        expected: 0,
      },
      {
        name: 'Diagonal land cells stay separate',
        inputDisplay: '2x2 checkerboard',
        expectedDisplay: '2',
        args: [
          [
            ['1', '0'],
            ['0', '1'],
          ],
        ],
        expected: 2,
      },
    ],
  },
];
