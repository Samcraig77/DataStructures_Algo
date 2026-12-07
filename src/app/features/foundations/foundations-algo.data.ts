import { AlgorithmGuide } from './foundations.model';

export const ALGORITHM_GUIDES: AlgorithmGuide[] = [
  {
    id: 'hash-map-complement',
    name: 'Hash Map Complement & Frequency Counting',
    pattern: 'Hash Map',
    definition:
      'Trade O(n) memory to eliminate an inner O(n) search loop by storing previously visited values (or their counts) inside a Hash Map.',
    recognitionCues: [
      'Find two items summing to a target value',
      'Count occurrences or group items by key',
      'Check if a previously seen value satisfies a condition in O(1)',
    ],
    invariant: 'Before checking index i, the map holds every item/index seen in range [0..i-1].',
    dataStructureCreation:
      'Construct an empty Hash Map (`new Map()` / `{}`) before the loop. Check `map.has(target - x)` first so an element never pairs with itself, then insert `map.set(x, i)` incrementally.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    code: {
      typescript: `function twoSum(nums: number[], target: number): number[] {
  const seenIndex = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seenIndex.has(complement)) {
      return [seenIndex.get(complement)!, i];
    }
    seenIndex.set(nums[i], i);
  }
  return [];
}`,
      javascript: `function twoSum(nums, target) {
  const seenIndex = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seenIndex.has(complement)) {
      return [seenIndex.get(complement), i];
    }
    seenIndex.set(nums[i], i);
  }
  return [];
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen_index: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen_index:
            return [seen_index[complement], i]
        seen_index[num] = i
    return []`,
    },
    relatedProblemIds: ['two-sum', 'top-k-frequent-elements'],
  },
  {
    id: 'two-pointers',
    name: 'Two Pointers (Converging & Fast/Slow)',
    pattern: 'Two Pointers',
    definition:
      'Maintain two integer indices (either closing inward from both ends, or moving at different speeds) to scan sorted arrays, strings, or linked lists in O(n) time and O(1) space.',
    recognitionCues: [
      'Compare opposite ends (palindrome, sorted pairs, trapped area)',
      'Track running min/max alongside a scan pointer (buy/sell stock)',
      'Find cycle or nth node from end in a linked list with O(1) extra space',
    ],
    invariant:
      'At every step, pairs outside [left, right] have already been proven impossible or accounted for.',
    dataStructureCreation:
      'Allocates NO extra container — creates only two integer index pointers (`left = 0`, `right = n - 1`) or two node references (`slow = head`, `fast = head`).',
    complexity: { time: 'O(n)', space: 'O(1)' },
    code: {
      typescript: `function maxArea(height: number[]): number {
  let left = 0;
  let right = height.length - 1;
  let best = 0;

  while (left < right) {
    const width = right - left;
    const h = Math.min(height[left], height[right]);
    best = Math.max(best, width * h);
    if (height[left] < height[right]) left++;
    else right--;
  }
  return best;
}`,
      javascript: `function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;

  while (left < right) {
    const width = right - left;
    const h = Math.min(height[left], height[right]);
    best = Math.max(best, width * h);
    if (height[left] < height[right]) left++;
    else right--;
  }
  return best;
}`,
      python: `def max_area(height: list[int]) -> int:
    left, right = 0, len(height) - 1
    best = 0
    while left < right:
        best = max(best, (right - left) * min(height[left], height[right]))
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return best`,
    },
    relatedProblemIds: [
      'valid-palindrome',
      'container-with-most-water',
      'best-time-to-buy-sell-stock',
      'linked-list-cycle',
      'remove-nth-node-from-end',
    ],
  },
  {
    id: 'sliding-window',
    name: 'Sliding Window (Dynamic Range + Map/Set)',
    pattern: 'Sliding Window',
    definition:
      'Maintain a contiguous subarray/substring [left..right] that expands right to explore new elements and shrinks left whenever a constraint (like uniqueness) is violated.',
    recognitionCues: [
      'Longest or shortest contiguous substring/subarray satisfying a property',
      'Tracking character uniqueness or frequencies inside a moving range',
    ],
    invariant: 'After any left-pointer adjustment, window [left..right] always satisfies the target rule.',
    dataStructureCreation:
      'Pairs two pointers (`left`, `right`) with a small Hash Map (`lastSeen`) or Hash Set representing ONLY the elements currently inside `[left..right]`.',
    complexity: { time: 'O(n)', space: 'O(min(n, alphabet))' },
    code: {
      typescript: `function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    const prev = lastSeen.get(ch);
    if (prev !== undefined && prev >= left) {
      left = prev + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      javascript: `function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    const prev = lastSeen.get(ch);
    if (prev !== undefined && prev >= left) {
      left = prev + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      python: `def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
    },
    relatedProblemIds: ['longest-substring-without-repeating'],
  },
  {
    id: 'binary-search',
    name: 'Binary Search & Rotated Search Space',
    pattern: 'Binary Search',
    definition:
      'Cut a monotonic or half-sorted search interval [low..high] in half each iteration by proving which side can still contain the target.',
    recognitionCues: [
      'Sorted or rotated sorted array',
      'Prompt requires O(log n) runtime',
      'Feasibility predicate splits search range into False...True',
    ],
    invariant: 'If target exists in the array, its index strictly remains inside [low, high].',
    dataStructureCreation:
      'Uses only three integer boundary variables (`low`, `high`, `mid`) directly over the input array — zero auxiliary data structures.',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    code: {
      typescript: `function binarySearch(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = low + ((high - low) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
      javascript: `function binarySearch(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = low + ((high - low) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
      python: `def binary_search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    },
    relatedProblemIds: ['binary-search', 'search-rotated-sorted-array'],
  },
  {
    id: 'monotonic-stack',
    name: 'Stack Matching & Monotonic Stack',
    pattern: 'Monotonic Stack',
    definition:
      'Maintain a stack of unresolved indices or values in strictly increasing/decreasing order so that when a larger (or closing) item arrives, all smaller unresolved items pop at once.',
    recognitionCues: [
      'Next warmer/greater/smaller element to the right',
      'Matching brackets or nested structure validation',
      'Simulating a queue or tracking minimum in O(1) with paired stacks',
    ],
    invariant: 'Indices remaining on a decreasing monotonic stack have not yet seen a warmer day.',
    dataStructureCreation:
      'Creates a stack (`const stack = []`) storing indices rather than raw values so distance (`i - prevIdx`) and direct assignment (`ans[prevIdx] = ...`) work in O(1).',
    complexity: { time: 'O(n) amortized', space: 'O(n)' },
    code: {
      typescript: `function dailyTemperatures(temperatures: number[]): number[] {
  const ans = new Array(temperatures.length).fill(0);
  const stack: number[] = []; // stores unresolved day indices

  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const prevIdx = stack.pop()!;
      ans[prevIdx] = i - prevIdx;
    }
    stack.push(i);
  }
  return ans;
}`,
      javascript: `function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  const stack = [];

  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const prevIdx = stack.pop();
      ans[prevIdx] = i - prevIdx;
    }
    stack.push(i);
  }
  return ans;
}`,
      python: `def daily_temperatures(temperatures: list[int]) -> list[int]:
    ans = [0] * len(temperatures)
    stack: list[int] = []
    for i, temp in enumerate(temperatures):
        while stack and temp > temperatures[stack[-1]]:
            prev_idx = stack.pop()
            ans[prev_idx] = i - prev_idx
        stack.append(i)
    return ans`,
    },
    relatedProblemIds: [
      'valid-parentheses',
      'daily-temperatures',
      'min-stack',
      'implement-queue-using-stacks',
    ],
  },
  {
    id: 'linked-list-pointers',
    name: 'Linked List In-Place Rewiring & Dummy Head',
    pattern: 'Linked List',
    definition:
      'Rewire `.next` references safely using a saved `nextTemp` pointer, or prepend a sentinel dummy node so head deletions and merges follow one uniform path.',
    recognitionCues: [
      'Reverse a list or k-group in O(1) space',
      'Merge sorted lists or remove node when head itself might be removed',
      'Two pointers separated by fixed gap n (remove nth from end)',
    ],
    invariant: '`prev` is the head of the already-reversed prefix; `curr` is the next unvisited node.',
    dataStructureCreation:
      'When modifying structure, creates ONE sentinel node (`const dummy = new ListNode(0, head)`) on the stack frame so `dummy.next` always points to the valid head.',
    complexity: { time: 'O(n)', space: 'O(1)' },
    code: {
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
    relatedProblemIds: [
      'reverse-linked-list',
      'merge-two-sorted-lists',
      'linked-list-cycle',
      'remove-nth-node-from-end',
    ],
  },
  {
    id: 'tree-dfs-bfs',
    name: 'Tree Recursion (DFS), BST Bounds & Level-Order BFS',
    pattern: 'Trees',
    definition:
      'Traverse tree nodes either recursively depth-first (relying on the call stack to combine left/right subtrees) or level-by-level breadth-first using a queue.',
    recognitionCues: [
      'Transform or aggregate subtree properties (height, invert, validate)',
      'Collect nodes grouped by depth level',
      'Exploit BST sorted ordering (left < val < right) for bounds or LCA',
    ],
    invariant:
      'Every DFS call receives a node and returns the solved value/bounds for its entire subtree.',
    dataStructureCreation:
      'DFS uses the runtime call stack (zero explicit queue), whereas Level-Order BFS creates a queue (`[root]`) and snapshots `const size = queue.length` before each level loop.',
    complexity: { time: 'O(n)', space: 'O(h) DFS / O(w) BFS' },
    code: {
      typescript: `function levelOrder(root: TreeNode | null): number[][] {
  if (!root) return [];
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
      javascript: `function levelOrder(root) {
  if (!root) return [];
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
    relatedProblemIds: [
      'invert-binary-tree',
      'max-depth-binary-tree',
      'binary-tree-level-order',
      'validate-bst',
      'lca-of-bst',
    ],
  },
  {
    id: 'graph-bfs-dfs-topo',
    name: "Grid Flood-Fill, Multi-Source BFS & Kahn's Topological Sort",
    pattern: 'Graphs',
    definition:
      'Explore connected vertices or grid regions without infinite loops using visited tracking, multi-source BFS queues for simultaneous shortest spread, or in-degree queues for DAG ordering.',
    recognitionCues: [
      'Count islands, flood-fill color regions, or track time-to-rot on grids',
      'Detect dependency cycles in course prerequisites',
      'Deep-clone a graph keeping a Map<OriginalNode, ClonedNode>',
    ],
    invariant: 'Nodes are marked visited BEFORE or IMMEDIATELY WHEN pushed to the queue/stack.',
    dataStructureCreation:
      "Constructs `adj` (Map or array of neighbor lists) + `indegree` array for Topological Sort, or a `clones = new Map()` before DFS for Clone Graph.",
    complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    code: {
      typescript: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  const adj: number[][] = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    indegree[course]++;
  }

  const queue: number[] = [];
  for (let i = 0; i < numCourses; i++) {
    if (indegree[i] === 0) queue.push(i);
  }

  let visited = 0;
  while (queue.length > 0) {
    const curr = queue.shift()!;
    visited++;
    for (const next of adj[curr]) {
      if (--indegree[next] === 0) queue.push(next);
    }
  }
  return visited === numCourses;
}`,
      javascript: `function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    indegree[course]++;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (indegree[i] === 0) queue.push(i);
  }

  let visited = 0;
  while (queue.length > 0) {
    const curr = queue.shift();
    visited++;
    for (const next of adj[curr]) {
      if (--indegree[next] === 0) queue.push(next);
    }
  }
  return visited === numCourses;
}`,
      python: `from collections import deque

def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    adj = [[] for _ in range(num_courses)]
    indegree = [0] * num_courses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indegree[course] += 1

    queue = deque([i for i in range(num_courses) if indegree[i] == 0])
    visited = 0
    while queue:
        curr = queue.popleft()
        visited += 1
        for nxt in adj[curr]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return visited == num_courses`,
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
    id: 'heap-top-k',
    name: 'Top-K Min-Heap & Bucket Frequency Selection',
    pattern: 'Heap / Priority Queue',
    definition:
      'Keep only the best k candidates in a Min-Heap of fixed size k (popping the smallest whenever size exceeds k) or group items into frequency buckets [0..n] to achieve O(n log k) or O(n) selection.',
    recognitionCues: [
      'Find Kth largest element without full O(n log n) sort',
      'Return top K most frequent elements',
      'Bounded priority queue maintenance',
    ],
    invariant: 'When the heap holds k elements, heap.peek() is the Kth largest seen so far.',
    dataStructureCreation:
      'Instantiates a `MinHeap` capped at length `k` (or builds a `freq = new Map()` first and pushes `[count, num]` pairs sorted by `a[0] - b[0]`).',
    complexity: { time: 'O(n log k)', space: 'O(k)' },
    code: {
      typescript: `function findKthLargest(nums: number[], k: number): number {
  const minHeap = new MinHeap<number>();
  for (const num of nums) {
    minHeap.push(num);
    if (minHeap.size() > k) {
      minHeap.pop();
    }
  }
  return minHeap.peek()!;
}`,
      javascript: `function findKthLargest(nums, k) {
  const minHeap = new MinHeap();
  for (const num of nums) {
    minHeap.push(num);
    if (minHeap.size() > k) {
      minHeap.pop();
    }
  }
  return minHeap.peek();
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
    relatedProblemIds: ['kth-largest-element', 'top-k-frequent-elements'],
  },
  {
    id: 'dp-intervals',
    name: "Dynamic Programming, Kadane's & Interval Merging",
    pattern: 'Dynamic Programming',
    definition:
      'Break overlapping subproblems into base cases and a recurrence table (1D/2D DP or O(1) rolling variables), or sort intervals by start time to merge overlaps in one scan.',
    recognitionCues: [
      'Count distinct ways or find min/max optimal cost (stairs, house robber, coins, paths)',
      'Two-string alignment (Longest Common Subsequence)',
      'Overlapping `[start, end]` intervals needing consolidation',
    ],
    invariant: '`dp[i]` stores the exact optimal answer for subproblem size `i` using previously solved states.',
    dataStructureCreation:
      'Preallocates a 1D DP array `new Array(amount + 1).fill(Infinity)` with `dp[0] = 0`, or a `(m + 1) x (n + 1)` 2D table initialized with 0s for string/grid base borders.',
    complexity: { time: 'O(n) to O(m * n)', space: 'O(n) or O(m * n)' },
    code: {
      typescript: `function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) {
        dp[a] = Math.min(dp[a], 1 + dp[a - coin]);
      }
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
      javascript: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) {
        dp[a] = Math.min(dp[a], 1 + dp[a - coin]);
      }
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
      python: `def coin_change(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a:
                dp[a] = min(dp[a], 1 + dp[a - coin])
    return -1 if dp[amount] > amount else dp[amount]`,
    },
    relatedProblemIds: [
      'maximum-subarray',
      'climbing-stairs',
      'house-robber',
      'coin-change',
      'unique-paths',
      'longest-common-subsequence',
      'merge-intervals',
      'insert-interval',
    ],
  },
];
