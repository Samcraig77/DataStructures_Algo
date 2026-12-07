import { PracticeChallenge } from './practice.model';

export const PRACTICE_CHALLENGES_PART_3: PracticeChallenge[] = [
  {
    problemId: 'flood-fill',
    entryName: 'floodFill',
    runnerKind: 'function',
    dsHelperKey: 'graph',
    relatedDsGuideId: 'graph-grid',
    relatedAlgoGuideId: 'graph-bfs-dfs-topo',
    dataStructureCreationNote:
      'Guard immediately if `image[sr][sc] === color`, then mutate the grid in-place along 4 orthogonal directions.',
    starterBlank: {
      javascript: `/**
 * Flood-fill connected cells of original color starting at (sr, sc).
 */
function floodFill(image, sr, sc, color) {
  
}`,
      typescript: `function floodFill(image: number[][], sr: number, sc: number, color: number): number[][] {
  
}`,
      python: `def flood_fill(image: list[list[int]], sr: int, sc: int, color: int) -> list[list[int]]:
    pass`,
    },
    starterGuided: {
      javascript: `function floodFill(image, sr, sc, color) {
  const original = image[sr][sc];
  if (original === color) return image;
  // Run DFS/BFS replacing original with color.
  return image;
}`,
      typescript: `function floodFill(image: number[][], sr: number, sc: number, color: number): number[][] {
  const original = image[sr][sc];
  if (original === color) return image;
  return image;
}`,
      python: `def flood_fill(image: list[list[int]], sr: int, sc: int, color: int) -> list[list[int]]:
    original = image[sr][sc]
    if original == color:
        return image
    return image`,
    },
    referenceSolution: {
      javascript: `function floodFill(image, sr, sc, color) {
  const original = image[sr][sc];
  if (original === color) return image;
  const rows = image.length;
  const cols = image[0].length;

  function dfs(r, c) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || image[r][c] !== original) return;
    image[r][c] = color;
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }
  dfs(sr, sc);
  return image;
}`,
      typescript: `function floodFill(image: number[][], sr: number, sc: number, color: number): number[][] {
  const original = image[sr][sc];
  if (original === color) return image;
  const rows = image.length;
  const cols = image[0].length;

  function dfs(r: number, c: number): void {
    if (r < 0 || r >= rows || c < 0 || c >= cols || image[r][c] !== original) return;
    image[r][c] = color;
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
  }
  dfs(sr, sc);
  return image;
}`,
      python: `def flood_fill(image: list[list[int]], sr: int, sc: int, color: int) -> list[list[int]]:
    original = image[sr][sc]
    if original == color:
        return image
    rows, cols = len(image), len(image[0])

    def dfs(r: int, c: int) -> None:
        if r < 0 or r >= rows or c < 0 or c >= cols or image[r][c] != original:
            return
        image[r][c] = color
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)

    dfs(sr, sc)
    return image`,
    },
    testCases: [
      {
        name: 'Standard region fill',
        inputDisplay: 'image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2',
        expectedDisplay: '[[2,2,2],[2,2,0],[2,0,1]]',
        args: [
          [
            [1, 1, 1],
            [1, 1, 0],
            [1, 0, 1],
          ],
          1,
          1,
          2,
        ],
        expected: [
          [2, 2, 2],
          [2, 2, 0],
          [2, 0, 1],
        ],
      },
      {
        name: 'Same color no-op avoids infinite recursion',
        inputDisplay: 'image = [[0,0,0],[0,0,0]], sr = 0, sc = 0, color = 0',
        expectedDisplay: '[[0,0,0],[0,0,0]]',
        args: [
          [
            [0, 0, 0],
            [0, 0, 0],
          ],
          0,
          0,
          0,
        ],
        expected: [
          [0, 0, 0],
          [0, 0, 0],
        ],
      },
      {
        name: 'Corner isolated pixel',
        inputDisplay: 'image = [[1,0],[0,1]], sr = 0, sc = 0, color = 9',
        expectedDisplay: '[[9,0],[0,1]]',
        args: [
          [
            [1, 0],
            [0, 1],
          ],
          0,
          0,
          9,
        ],
        expected: [
          [9, 0],
          [0, 1],
        ],
      },
    ],
  },
  {
    problemId: 'rotting-oranges',
    entryName: 'orangesRotting',
    runnerKind: 'function',
    dsHelperKey: 'graph',
    relatedDsGuideId: 'queue',
    relatedAlgoGuideId: 'graph-bfs-dfs-topo',
    dataStructureCreationNote:
      'Scan the grid once to count `fresh` oranges AND seed a multi-source BFS `queue` with ALL initially rotten `(r, c)` positions.',
    starterBlank: {
      javascript: `/**
 * Return minutes until all fresh oranges rot, or -1 if any fresh orange remains.
 */
function orangesRotting(grid) {
  
}`,
      typescript: `function orangesRotting(grid: number[][]): number {
  
}`,
      python: `def oranges_rotting(grid: list[list[int]]) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function orangesRotting(grid) {
  const queue = [];
  let fresh = 0;
  // Seed queue with every cell === 2 and count cells === 1, then run level-by-level BFS.
  return -1;
}`,
      typescript: `function orangesRotting(grid: number[][]): number {
  const queue: [number, number][] = [];
  let fresh = 0;
  return -1;
}`,
      python: `from collections import deque

def oranges_rotting(grid: list[list[int]]) -> int:
    queue: deque[tuple[int, int]] = deque()
    fresh = 0
    return -1`,
    },
    referenceSolution: {
      javascript: `function orangesRotting(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue = [];
  let fresh = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }

  let minutes = 0;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  let head = 0;

  while (head < queue.length && fresh > 0) {
    const waveEnd = queue.length;
    for (let i = head; i < waveEnd; i++) {
      const [r, c] = queue[i];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          queue.push([nr, nc]);
        }
      }
    }
    head = waveEnd;
    minutes++;
  }

  return fresh === 0 ? minutes : -1;
}`,
      typescript: `function orangesRotting(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue: [number, number][] = [];
  let fresh = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      else if (grid[r][c] === 1) fresh++;
    }
  }

  let minutes = 0;
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;

  while (head < queue.length && fresh > 0) {
    const waveEnd = queue.length;
    for (let i = head; i < waveEnd; i++) {
      const [r, c] = queue[i];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          queue.push([nr, nc]);
        }
      }
    }
    head = waveEnd;
    minutes++;
  }

  return fresh === 0 ? minutes : -1;
}`,
      python: `from collections import deque

def oranges_rotting(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    queue: deque[tuple[int, int]] = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1

    minutes = 0
    while queue and fresh > 0:
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    queue.append((nr, nc))
        minutes += 1
    return minutes if fresh == 0 else -1`,
    },
    testCases: [
      {
        name: 'Standard 3x3 spread',
        inputDisplay: 'grid = [[2,1,1],[1,1,0],[0,1,1]]',
        expectedDisplay: '4',
        args: [
          [
            [2, 1, 1],
            [1, 1, 0],
            [0, 1, 1],
          ],
        ],
        expected: 4,
      },
      {
        name: 'Unreachable isolated fresh orange',
        inputDisplay: 'grid = [[2,1,1],[0,1,1],[1,0,1]]',
        expectedDisplay: '-1',
        args: [
          [
            [2, 1, 1],
            [0, 1, 1],
            [1, 0, 1],
          ],
        ],
        expected: -1,
      },
      {
        name: 'Zero fresh oranges initially',
        inputDisplay: 'grid = [[0, 2]]',
        expectedDisplay: '0',
        args: [[[0, 2]]],
        expected: 0,
      },
    ],
  },
  {
    problemId: 'course-schedule',
    entryName: 'canFinish',
    runnerKind: 'function',
    dsHelperKey: 'graph',
    relatedDsGuideId: 'graph-grid',
    relatedAlgoGuideId: 'graph-bfs-dfs-topo',
    dataStructureCreationNote:
      'Build BOTH an adjacency list `adj = Array.from({ length: numCourses }, () => [])` AND an `indegree` count array before running Kahn’s BFS.',
    starterBlank: {
      javascript: `/**
 * Return true if all numCourses can be finished without prerequisite cycles.
 */
function canFinish(numCourses, prerequisites) {
  
}`,
      typescript: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  
}`,
      python: `def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    pass`,
    },
    starterGuided: {
      javascript: `function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  // 1. Populate adj[pre].push(course) and indegree[course]++
  // 2. Push all 0-indegree courses into a queue and peel edges in BFS.
  return false;
}`,
      typescript: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  const adj: number[][] = Array.from({ length: numCourses }, () => []);
  const indegree: number[] = new Array(numCourses).fill(0);
  return false;
}`,
      python: `from collections import deque

def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    adj = [[] for _ in range(num_courses)]
    indegree = [0] * num_courses
    return False`,
    },
    referenceSolution: {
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
  let head = 0;
  let completed = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    completed++;
    for (const next of adj[curr]) {
      indegree[next]--;
      if (indegree[next] === 0) queue.push(next);
    }
  }
  return completed === numCourses;
}`,
      typescript: `function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  const adj: number[][] = Array.from({ length: numCourses }, () => []);
  const indegree: number[] = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course);
    indegree[course]++;
  }
  const queue: number[] = [];
  for (let i = 0; i < numCourses; i++) {
    if (indegree[i] === 0) queue.push(i);
  }
  let completed = 0;
  while (queue.length > 0) {
    const curr = queue.shift()!;
    completed++;
    for (const next of adj[curr]) {
      if (--indegree[next] === 0) queue.push(next);
    }
  }
  return completed === numCourses;
}`,
      python: `from collections import deque

def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    adj = [[] for _ in range(num_courses)]
    indegree = [0] * num_courses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indegree[course] += 1
    queue = deque([i for i in range(num_courses) if indegree[i] == 0])
    completed = 0
    while queue:
        curr = queue.popleft()
        completed += 1
        for nxt in adj[curr]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return completed == num_courses`,
    },
    testCases: [
      {
        name: 'Valid linear chain',
        inputDisplay: 'numCourses = 2, prerequisites = [[1, 0]]',
        expectedDisplay: 'true',
        args: [2, [[1, 0]]],
        expected: true,
      },
      {
        name: 'Direct 2-course cycle',
        inputDisplay: 'numCourses = 2, prerequisites = [[1, 0], [0, 1]]',
        expectedDisplay: 'false',
        args: [
          2,
          [
            [1, 0],
            [0, 1],
          ],
        ],
        expected: false,
      },
      {
        name: 'Partial cycle alongside valid course',
        inputDisplay: 'numCourses = 4, prerequisites = [[1,0],[2,3],[3,2]]',
        expectedDisplay: 'false',
        args: [
          4,
          [
            [1, 0],
            [2, 3],
            [3, 2],
          ],
        ],
        expected: false,
      },
    ],
  },
  {
    problemId: 'clone-graph',
    entryName: 'cloneGraph',
    runnerKind: 'function',
    dsHelperKey: 'graph',
    argAdapters: ['graph'],
    resultAdapter: 'graph-clone',
    relatedDsGuideId: 'graph-grid',
    relatedAlgoGuideId: 'graph-bfs-dfs-topo',
    dataStructureCreationNote:
      'Create a `clones = new Map()` mapping `Original GraphNode -> Cloned GraphNode` BEFORE looping neighbors to break cycles safely.',
    starterBlank: {
      javascript: `/**
 * Deep clone an undirected connected graph. (GraphNode class is pre-injected.)
 */
function cloneGraph(node) {
  
}`,
      typescript: `function cloneGraph(node: GraphNode | null): GraphNode | null {
  
}`,
      python: `def clone_graph(node: Node | None) -> Node | None:
    pass`,
    },
    starterGuided: {
      javascript: `function cloneGraph(node) {
  if (!node) return null;
  const clones = new Map();
  // Create new GraphNode(curr.val), store in clones FIRST, then clone neighbors recursively.
  return clones.get(node);
}`,
      typescript: `function cloneGraph(node: GraphNode | null): GraphNode | null {
  if (!node) return null;
  const clones = new Map<GraphNode, GraphNode>();
  return null;
}`,
      python: `def clone_graph(node: Node | None) -> Node | None:
    if not node:
        return None
    clones = {}
    return None`,
    },
    referenceSolution: {
      javascript: `function cloneGraph(node) {
  if (!node) return null;
  const clones = new Map();

  function dfs(curr) {
    if (clones.has(curr)) return clones.get(curr);
    const copy = new GraphNode(curr.val, []);
    clones.set(curr, copy);
    for (const nb of curr.neighbors) {
      copy.neighbors.push(dfs(nb));
    }
    return copy;
  }

  return dfs(node);
}`,
      typescript: `function cloneGraph(node: GraphNode | null): GraphNode | null {
  if (!node) return null;
  const clones = new Map<GraphNode, GraphNode>();

  function dfs(curr: GraphNode): GraphNode {
    const existing = clones.get(curr);
    if (existing) return existing;
    const copy = new GraphNode(curr.val, []);
    clones.set(curr, copy);
    for (const nb of curr.neighbors) {
      copy.neighbors.push(dfs(nb));
    }
    return copy;
  }

  return dfs(node);
}`,
      python: `def clone_graph(node: Node | None) -> Node | None:
    if not node:
        return None
    clones: dict[Node, Node] = {}

    def dfs(curr: Node) -> Node:
        if curr in clones:
            return clones[curr]
        copy = Node(curr.val, [])
        clones[curr] = copy
        for nb in curr.neighbors:
            copy.neighbors.append(dfs(nb))
        return copy

    return dfs(node)`,
    },
    testCases: [
      {
        name: '4-node square cycle',
        inputDisplay: 'adjList = [[2,4],[1,3],[2,4],[1,3]]',
        expectedDisplay: 'Deep clone of [[2,4],[1,3],[2,4],[1,3]]',
        args: [
          [
            [2, 4],
            [1, 3],
            [2, 4],
            [1, 3],
          ],
        ],
        expected: [
          [2, 4],
          [1, 3],
          [2, 4],
          [1, 3],
        ],
      },
      {
        name: 'Single isolated node',
        inputDisplay: 'adjList = [[]]',
        expectedDisplay: '[[]]',
        args: [[[]]],
        expected: [[]],
      },
      {
        name: 'Empty null graph',
        inputDisplay: 'adjList = []',
        expectedDisplay: '[]',
        args: [[]],
        expected: [],
      },
    ],
  },
  {
    problemId: 'word-search',
    entryName: 'exist',
    runnerKind: 'function',
    dsHelperKey: 'graph',
    relatedDsGuideId: 'graph-grid',
    relatedAlgoGuideId: 'graph-bfs-dfs-topo',
    dataStructureCreationNote:
      'Backtrack on the board itself: temporarily replace `board[r][c] = "#"` before exploring neighbors, then restore `board[r][c] = temp` afterward.',
    starterBlank: {
      javascript: `/**
 * Return true if word exists in the grid via sequential adjacent cells.
 */
function exist(board, word) {
  
}`,
      typescript: `function exist(board: string[][], word: string): boolean {
  
}`,
      python: `def exist(board: list[list[str]], word: str) -> bool:
    pass`,
    },
    starterGuided: {
      javascript: `function exist(board, word) {
  // For each start cell matching word[0], run backtracking DFS with index k.
  // Mark cell '#' while on path, then restore on return.
  return false;
}`,
      typescript: `function exist(board: string[][], word: string): boolean {
  return false;
}`,
      python: `def exist(board: list[list[str]], word: str) -> bool:
    return False`,
    },
    referenceSolution: {
      javascript: `function exist(board, word) {
  const rows = board.length;
  const cols = board[0].length;

  function dfs(r, c, idx) {
    if (idx === word.length) return true;
    if (r < 0 || r >= rows || c < 0 || c >= cols || board[r][c] !== word[idx]) {
      return false;
    }
    const saved = board[r][c];
    board[r][c] = '#';
    const found =
      dfs(r + 1, c, idx + 1) ||
      dfs(r - 1, c, idx + 1) ||
      dfs(r, c + 1, idx + 1) ||
      dfs(r, c - 1, idx + 1);
    board[r][c] = saved;
    return found;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}`,
      typescript: `function exist(board: string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;

  function dfs(r: number, c: number, idx: number): boolean {
    if (idx === word.length) return true;
    if (r < 0 || r >= rows || c < 0 || c >= cols || board[r][c] !== word[idx]) {
      return false;
    }
    const saved = board[r][c];
    board[r][c] = '#';
    const found =
      dfs(r + 1, c, idx + 1) ||
      dfs(r - 1, c, idx + 1) ||
      dfs(r, c + 1, idx + 1) ||
      dfs(r, c - 1, idx + 1);
    board[r][c] = saved;
    return found;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}`,
      python: `def exist(board: list[list[str]], word: str) -> bool:
    rows, cols = len(board), len(board[0])

    def dfs(r: int, c: int, idx: int) -> bool:
        if idx == len(word):
            return True
        if r < 0 or r >= rows or c < 0 or c >= cols or board[r][c] != word[idx]:
            return False
        saved = board[r][c]
        board[r][c] = '#'
        found = (
            dfs(r + 1, c, idx + 1)
            or dfs(r - 1, c, idx + 1)
            or dfs(r, c + 1, idx + 1)
            or dfs(r, c - 1, idx + 1)
        )
        board[r][c] = saved
        return found

    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))`,
    },
    testCases: [
      {
        name: 'Word found along winding path',
        inputDisplay: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"',
        expectedDisplay: 'true',
        args: [
          [
            ['A', 'B', 'C', 'E'],
            ['S', 'F', 'C', 'S'],
            ['A', 'D', 'E', 'E'],
          ],
          'ABCCED',
        ],
        expected: true,
      },
      {
        name: 'Cannot reuse the same cell twice',
        inputDisplay: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"',
        expectedDisplay: 'false',
        args: [
          [
            ['A', 'B', 'C', 'E'],
            ['S', 'F', 'C', 'S'],
            ['A', 'D', 'E', 'E'],
          ],
          'ABCB',
        ],
        expected: false,
      },
      {
        name: 'Backtracking restores cell for second branch',
        inputDisplay: 'board = [["A","B"],["C","D"]], word = "ABDC"',
        expectedDisplay: 'true',
        args: [
          [
            ['A', 'B'],
            ['C', 'D'],
          ],
          'ABDC',
        ],
        expected: true,
      },
    ],
  },
  {
    problemId: 'climbing-stairs',
    entryName: 'climbStairs',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      'Start with a 1D DP array `dp = [1, 1, ...]` or compress it to just two rolling scalars `prev2 = 1, prev1 = 2`.',
    starterBlank: {
      javascript: `/**
 * Return distinct ways to climb n stairs taking 1 or 2 steps at a time.
 */
function climbStairs(n) {
  
}`,
      typescript: `function climbStairs(n: number): number {
  
}`,
      python: `def climb_stairs(n: int) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;
  // Loop i = 3..n computing curr = prev1 + prev2.
  return prev1;
}`,
      typescript: `function climbStairs(n: number): number {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;
  return prev1;
}`,
      python: `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    return prev1`,
    },
    referenceSolution: {
      javascript: `function climbStairs(n) {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}`,
      typescript: `function climbStairs(n: number): number {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;
  for (let i = 3; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}`,
      python: `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1`,
    },
    testCases: [
      {
        name: '5 steps -> 8 ways',
        inputDisplay: 'n = 5',
        expectedDisplay: '8',
        args: [5],
        expected: 8,
      },
      {
        name: 'Base case n = 1',
        inputDisplay: 'n = 1',
        expectedDisplay: '1',
        args: [1],
        expected: 1,
      },
      {
        name: 'Larger step count n = 10',
        inputDisplay: 'n = 10',
        expectedDisplay: '89',
        args: [10],
        expected: 89,
      },
    ],
  },
  {
    problemId: 'house-robber',
    entryName: 'rob',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      'Use rolling DP scalars `robTwoAgo = 0` and `robOneAgo = 0` to compute `Math.max(robOneAgo, robTwoAgo + num)` at each house.',
    starterBlank: {
      javascript: `/**
 * Return maximum loot without robbing two adjacent houses.
 */
function rob(nums) {
  
}`,
      typescript: `function rob(nums: number[]): number {
  
}`,
      python: `def rob(nums: list[int]) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function rob(nums) {
  let prev2 = 0;
  let prev1 = 0;
  // For each house value: next = Math.max(prev1, prev2 + val)
  return prev1;
}`,
      typescript: `function rob(nums: number[]): number {
  let prev2 = 0;
  let prev1 = 0;
  return prev1;
}`,
      python: `def rob(nums: list[int]) -> int:
    prev2 = prev1 = 0
    return prev1`,
    },
    referenceSolution: {
      javascript: `function rob(nums) {
  let prev2 = 0;
  let prev1 = 0;
  for (const num of nums) {
    const bestHere = Math.max(prev1, prev2 + num);
    prev2 = prev1;
    prev1 = bestHere;
  }
  return prev1;
}`,
      typescript: `function rob(nums: number[]): number {
  let prev2 = 0;
  let prev1 = 0;
  for (const num of nums) {
    const bestHere = Math.max(prev1, prev2 + num);
    prev2 = prev1;
    prev1 = bestHere;
  }
  return prev1;
}`,
      python: `def rob(nums: list[int]) -> int:
    prev2 = prev1 = 0
    for num in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + num)
    return prev1`,
    },
    testCases: [
      {
        name: 'Standard street',
        inputDisplay: 'nums = [2, 7, 9, 3, 1]',
        expectedDisplay: '12',
        args: [[2, 7, 9, 3, 1]],
        expected: 12,
      },
      {
        name: 'Skip-two trap [2, 1, 1, 2]',
        inputDisplay: 'nums = [2, 1, 1, 2]',
        expectedDisplay: '4',
        args: [[2, 1, 1, 2]],
        expected: 4,
      },
      {
        name: 'Single house',
        inputDisplay: 'nums = [9]',
        expectedDisplay: '9',
        args: [[9]],
        expected: 9,
      },
    ],
  },
  {
    problemId: 'coin-change',
    entryName: 'coinChange',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      'Allocate `dp = new Array(amount + 1).fill(amount + 1)` with sentinel impossible cost and seed `dp[0] = 0`.',
    starterBlank: {
      javascript: `/**
 * Return fewest coins needed to sum to amount, or -1 if impossible.
 */
function coinChange(coins, amount) {
  
}`,
      typescript: `function coinChange(coins: number[], amount: number): number {
  
}`,
      python: `def coin_change(coins: list[int], amount: int) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  // For a = 1..amount, try every coin <= a: dp[a] = Math.min(dp[a], 1 + dp[a - coin]).
  return dp[amount] > amount ? -1 : dp[amount];
}`,
      typescript: `function coinChange(coins: number[], amount: number): number {
  const dp: number[] = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  return dp[amount] > amount ? -1 : dp[amount];
}`,
      python: `def coin_change(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    return -1 if dp[amount] > amount else dp[amount]`,
    },
    referenceSolution: {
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
      typescript: `function coinChange(coins: number[], amount: number): number {
  const dp: number[] = new Array(amount + 1).fill(amount + 1);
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
    testCases: [
      {
        name: 'Standard optimal combination',
        inputDisplay: 'coins = [1, 2, 5], amount = 11',
        expectedDisplay: '3',
        args: [[1, 2, 5], 11],
        expected: 3,
      },
      {
        name: 'Greedy fails ([1, 3, 4] for 6 -> 3+3)',
        inputDisplay: 'coins = [1, 3, 4], amount = 6',
        expectedDisplay: '2',
        args: [[1, 3, 4], 6],
        expected: 2,
      },
      {
        name: 'Unreachable amount',
        inputDisplay: 'coins = [2], amount = 3',
        expectedDisplay: '-1',
        args: [[2], 3],
        expected: -1,
      },
      {
        name: 'Zero amount',
        inputDisplay: 'coins = [1, 2], amount = 0',
        expectedDisplay: '0',
        args: [[1, 2], 0],
        expected: 0,
      },
    ],
  },
  {
    problemId: 'unique-paths',
    entryName: 'uniquePaths',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      'Initialize a 1D row `dp = new Array(n).fill(1)` (representing top row all 1s), then update `dp[c] += dp[c - 1]` for each subsequent row.',
    starterBlank: {
      javascript: `/**
 * Return number of unique down/right grid paths in an m x n grid.
 */
function uniquePaths(m, n) {
  
}`,
      typescript: `function uniquePaths(m: number, n: number): number {
  
}`,
      python: `def unique_paths(m: int, n: int) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function uniquePaths(m, n) {
  const dp = new Array(n).fill(1);
  // For each remaining row r = 1..m-1, update dp[c] = dp[c] + dp[c - 1].
  return dp[n - 1];
}`,
      typescript: `function uniquePaths(m: number, n: number): number {
  const dp: number[] = new Array(n).fill(1);
  return dp[n - 1];
}`,
      python: `def unique_paths(m: int, n: int) -> int:
    dp = [1] * n
    return dp[-1]`,
    },
    referenceSolution: {
      javascript: `function uniquePaths(m, n) {
  const dp = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[c] += dp[c - 1];
    }
  }
  return dp[n - 1];
}`,
      typescript: `function uniquePaths(m: number, n: number): number {
  const dp: number[] = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[c] += dp[c - 1];
    }
  }
  return dp[n - 1];
}`,
      python: `def unique_paths(m: int, n: int) -> int:
    dp = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            dp[c] += dp[c - 1]
    return dp[-1]`,
    },
    testCases: [
      {
        name: '3x7 grid',
        inputDisplay: 'm = 3, n = 7',
        expectedDisplay: '28',
        args: [3, 7],
        expected: 28,
      },
      {
        name: 'Single row grid (1x5)',
        inputDisplay: 'm = 1, n = 5',
        expectedDisplay: '1',
        args: [1, 5],
        expected: 1,
      },
      {
        name: '3x3 square grid',
        inputDisplay: 'm = 3, n = 3',
        expectedDisplay: '6',
        args: [3, 3],
        expected: 6,
      },
    ],
  },
  {
    problemId: 'longest-common-subsequence',
    entryName: 'longestCommonSubsequence',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      'Construct a `(m + 1) x (n + 1)` 2D table filled with `0`s so row 0 and col 0 act as empty-string base borders.',
    starterBlank: {
      javascript: `/**
 * Return length of the longest common subsequence of text1 and text2.
 */
function longestCommonSubsequence(text1, text2) {
  
}`,
      typescript: `function longestCommonSubsequence(text1: string, text2: string): number {
  
}`,
      python: `def longest_common_subsequence(text1: str, text2: str) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length;
  const n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  // If chars match: 1 + dp[i-1][j-1], else Math.max(dp[i-1][j], dp[i][j-1]).
  return dp[m][n];
}`,
      typescript: `function longestCommonSubsequence(text1: string, text2: string): number {
  const m = text1.length;
  const n = text2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  return dp[m][n];
}`,
      python: `def longest_common_subsequence(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    return dp[m][n]`,
    },
    referenceSolution: {
      javascript: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length;
  const n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}`,
      typescript: `function longestCommonSubsequence(text1: string, text2: string): number {
  const m = text1.length;
  const n = text2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}`,
      python: `def longest_common_subsequence(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
    },
    testCases: [
      {
        name: 'Standard "abcde" & "ace"',
        inputDisplay: 'text1 = "abcde", text2 = "ace"',
        expectedDisplay: '3',
        args: ['abcde', 'ace'],
        expected: 3,
      },
      {
        name: 'Disjoint characters',
        inputDisplay: 'text1 = "abc", text2 = "def"',
        expectedDisplay: '0',
        args: ['abc', 'def'],
        expected: 0,
      },
      {
        name: 'Identical strings',
        inputDisplay: 'text1 = "algo", text2 = "algo"',
        expectedDisplay: '4',
        args: ['algo', 'algo'],
        expected: 4,
      },
    ],
  },
  {
    problemId: 'merge-intervals',
    entryName: 'merge',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      'Sort intervals by `start` (`intervals.sort((a, b) => a[0] - b[0])`), seed `merged = [intervals[0]]`, and update the last interval end when overlapping.',
    starterBlank: {
      javascript: `/**
 * Merge all overlapping [start, end] intervals.
 */
function merge(intervals) {
  
}`,
      typescript: `function merge(intervals: number[][]): number[][] {
  
}`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    pass`,
    },
    starterGuided: {
      javascript: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0]];
  // Compare each interval[0] against merged[merged.length - 1][1].
  return merged;
}`,
      typescript: `function merge(intervals: number[][]): number[][] {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged: number[][] = [intervals[0]];
  return merged;
}`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda iv: iv[0])
    merged = [intervals[0]]
    return merged`,
    },
    referenceSolution: {
      javascript: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [[intervals[0][0], intervals[0][1]]];
  for (let i = 1; i < intervals.length; i++) {
    const [start, end] = intervals[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}`,
      typescript: `function merge(intervals: number[][]): number[][] {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged: number[][] = [[intervals[0][0], intervals[0][1]]];
  for (let i = 1; i < intervals.length; i++) {
    const [start, end] = intervals[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda iv: iv[0])
    merged = [intervals[0][:]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
    },
    testCases: [
      {
        name: 'Unsorted overlapping intervals',
        inputDisplay: 'intervals = [[8,10],[1,3],[2,6],[15,18]]',
        expectedDisplay: '[[1,6],[8,10],[15,18]]',
        args: [
          [
            [8, 10],
            [1, 3],
            [2, 6],
            [15, 18],
          ],
        ],
        expected: [
          [1, 6],
          [8, 10],
          [15, 18],
        ],
      },
      {
        name: 'Fully nested interval keeps outer end',
        inputDisplay: 'intervals = [[1, 10], [2, 5]]',
        expectedDisplay: '[[1, 10]]',
        args: [
          [
            [1, 10],
            [2, 5],
          ],
        ],
        expected: [[1, 10]],
      },
      {
        name: 'Touching endpoints [1,4] and [4,5]',
        inputDisplay: 'intervals = [[1, 4], [4, 5]]',
        expectedDisplay: '[[1, 5]]',
        args: [
          [
            [1, 4],
            [4, 5],
          ],
        ],
        expected: [[1, 5]],
      },
    ],
  },
  {
    problemId: 'insert-interval',
    entryName: 'insert',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      'Construct `res = []` in a single O(n) pass through 3 phases: before-overlap, merge-overlap (mutating `newInterval`), and after-overlap.',
    starterBlank: {
      javascript: `/**
 * Insert newInterval into sorted non-overlapping intervals and merge overlaps.
 */
function insert(intervals, newInterval) {
  
}`,
      typescript: `function insert(intervals: number[][], newInterval: number[]): number[][] {
  
}`,
      python: `def insert(intervals: list[list[int]], new_interval: list[int]) -> list[list[int]]:
    pass`,
    },
    starterGuided: {
      javascript: `function insert(intervals, newInterval) {
  const res = [];
  let i = 0;
  // 1. Push intervals ending strictly before newInterval[0]
  // 2. Merge intervals overlapping newInterval
  // 3. Push remaining intervals
  return res;
}`,
      typescript: `function insert(intervals: number[][], newInterval: number[]): number[][] {
  const res: number[][] = [];
  return res;
}`,
      python: `def insert(intervals: list[list[int]], new_interval: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    return res`,
    },
    referenceSolution: {
      javascript: `function insert(intervals, newInterval) {
  const res = [];
  let i = 0;
  const n = intervals.length;

  while (i < n && intervals[i][1] < newInterval[0]) {
    res.push(intervals[i++]);
  }
  let merged = [newInterval[0], newInterval[1]];
  while (i < n && intervals[i][0] <= merged[1]) {
    merged[0] = Math.min(merged[0], intervals[i][0]);
    merged[1] = Math.max(merged[1], intervals[i][1]);
    i++;
  }
  res.push(merged);
  while (i < n) {
    res.push(intervals[i++]);
  }
  return res;
}`,
      typescript: `function insert(intervals: number[][], newInterval: number[]): number[][] {
  const res: number[][] = [];
  let i = 0;
  const n = intervals.length;

  while (i < n && intervals[i][1] < newInterval[0]) {
    res.push(intervals[i++]);
  }
  const merged = [newInterval[0], newInterval[1]];
  while (i < n && intervals[i][0] <= merged[1]) {
    merged[0] = Math.min(merged[0], intervals[i][0]);
    merged[1] = Math.max(merged[1], intervals[i][1]);
    i++;
  }
  res.push(merged);
  while (i < n) {
    res.push(intervals[i++]);
  }
  return res;
}`,
      python: `def insert(intervals: list[list[int]], new_interval: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    i = 0
    n = len(intervals)
    while i < n and intervals[i][1] < new_interval[0]:
        res.append(intervals[i])
        i += 1
    merged = new_interval[:]
    while i < n and intervals[i][0] <= merged[1]:
        merged[0] = min(merged[0], intervals[i][0])
        merged[1] = max(merged[1], intervals[i][1])
        i += 1
    res.append(merged)
    while i < n:
        res.append(intervals[i])
        i += 1
    return res`,
    },
    testCases: [
      {
        name: 'Bridge across middle intervals',
        inputDisplay: 'intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]',
        expectedDisplay: '[[1,2],[3,10],[12,16]]',
        args: [
          [
            [1, 2],
            [3, 5],
            [6, 7],
            [8, 10],
            [12, 16],
          ],
          [4, 8],
        ],
        expected: [
          [1, 2],
          [3, 10],
          [12, 16],
        ],
      },
      {
        name: 'Prepend before all intervals',
        inputDisplay: 'intervals = [[5,7],[8,10]], newInterval = [1,3]',
        expectedDisplay: '[[1,3],[5,7],[8,10]]',
        args: [
          [
            [5, 7],
            [8, 10],
          ],
          [1, 3],
        ],
        expected: [
          [1, 3],
          [5, 7],
          [8, 10],
        ],
      },
      {
        name: 'Empty initial interval list',
        inputDisplay: 'intervals = [], newInterval = [5,7]',
        expectedDisplay: '[[5,7]]',
        args: [[], [5, 7]],
        expected: [[5, 7]],
      },
    ],
  },
];
