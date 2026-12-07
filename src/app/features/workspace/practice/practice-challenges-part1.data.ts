import { PracticeChallenge } from './practice.model';

export const PRACTICE_CHALLENGES_PART_1: PracticeChallenge[] = [
  {
    problemId: 'two-sum',
    entryName: 'twoSum',
    runnerKind: 'function',
    dsHelperKey: 'none',
    resultAdapter: 'unordered-array',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'hash-map-complement',
    dataStructureCreationNote:
      'Create an empty Hash Map (`new Map()` in JS/TS, `{}` in Python) mapping each value seen so far to its array index.',
    starterBlank: {
      javascript: `/**
 * Return indices [i, j] of the two numbers adding up to target.
 */
function twoSum(nums, target) {
  
}`,
      typescript: `function twoSum(nums: number[], target: number): number[] {
  
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    pass`,
    },
    starterGuided: {
      javascript: `function twoSum(nums, target) {
  // 1. Create a Hash Map storing value -> index seen so far.
  const seen = new Map();

  // 2. Loop i from 0 to nums.length - 1:
  //    - Compute complement = target - nums[i]
  //    - If seen.has(complement), return [seen.get(complement), i]
  //    - Otherwise store seen.set(nums[i], i)
  return [];
}`,
      typescript: `function twoSum(nums: number[], target: number): number[] {
  // 1. Create a Map<number, number> storing value -> index.
  const seen = new Map<number, number>();

  // 2. Scan nums, check complement first, then record nums[i] -> i.
  return [];
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    # 1. Create a dict storing value -> index seen so far.
    seen: dict[int, int] = {}

    # 2. Iterate with enumerate(nums), check complement, then insert.
    return []`,
    },
    referenceSolution: {
      javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
      typescript: `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement)!, i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
    },
    testCases: [
      {
        name: 'Standard match',
        inputDisplay: 'nums = [2, 7, 11, 15], target = 9',
        expectedDisplay: '[0, 1]',
        args: [[2, 7, 11, 15], 9],
        expected: [0, 1],
      },
      {
        name: 'Duplicate values not reused',
        inputDisplay: 'nums = [3, 9, 1, 3], target = 6',
        expectedDisplay: '[0, 3]',
        args: [[3, 9, 1, 3], 6],
        expected: [0, 3],
      },
      {
        name: 'Negative values',
        inputDisplay: 'nums = [-3, 4, 3, 90], target = 0',
        expectedDisplay: '[0, 2]',
        args: [[-3, 4, 3, 90], 0],
        expected: [0, 2],
      },
    ],
  },
  {
    problemId: 'best-time-to-buy-sell-stock',
    entryName: 'maxProfit',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'two-pointers',
    dataStructureCreationNote:
      'No extra collection is needed—initialize two scalar trackers (`minPrice = Infinity` and `maxProfit = 0`).',
    starterBlank: {
      javascript: `/**
 * Return the maximum profit from one buy followed by one sell.
 */
function maxProfit(prices) {
  
}`,
      typescript: `function maxProfit(prices: number[]): number {
  
}`,
      python: `def max_profit(prices: list[int]) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function maxProfit(prices) {
  // 1. Track lowest buy price seen so far and best profit.
  let minPrice = Infinity;
  let best = 0;

  // 2. For each price, either update minPrice or update best profit.
  return best;
}`,
      typescript: `function maxProfit(prices: number[]): number {
  // 1. Track minPrice and best profit in O(1) space.
  let minPrice = Infinity;
  let best = 0;

  // 2. Scan prices updating minPrice before computing profit.
  return best;
}`,
      python: `def max_profit(prices: list[int]) -> int:
    # 1. Track min_price and best profit.
    min_price = float('inf')
    best = 0

    # 2. Scan prices once.
    return best`,
    },
    referenceSolution: {
      javascript: `function maxProfit(prices) {
  let minPrice = Infinity;
  let best = 0;
  for (const price of prices) {
    if (price < minPrice) minPrice = price;
    else best = Math.max(best, price - minPrice);
  }
  return best;
}`,
      typescript: `function maxProfit(prices: number[]): number {
  let minPrice = Infinity;
  let best = 0;
  for (const price of prices) {
    if (price < minPrice) minPrice = price;
    else best = Math.max(best, price - minPrice);
  }
  return best;
}`,
      python: `def max_profit(prices: list[int]) -> int:
    min_price = float('inf')
    best = 0
    for price in prices:
        if price < min_price:
            min_price = price
        else:
            best = max(best, price - min_price)
    return best`,
    },
    testCases: [
      {
        name: 'Standard valley then peak',
        inputDisplay: 'prices = [7, 1, 5, 3, 6, 4]',
        expectedDisplay: '5',
        args: [[7, 1, 5, 3, 6, 4]],
        expected: 5,
      },
      {
        name: 'Strictly declining prices',
        inputDisplay: 'prices = [7, 6, 4, 3, 1]',
        expectedDisplay: '0',
        args: [[7, 6, 4, 3, 1]],
        expected: 0,
      },
      {
        name: 'Better dip later in week',
        inputDisplay: 'prices = [3, 8, 1, 9]',
        expectedDisplay: '8',
        args: [[3, 8, 1, 9]],
        expected: 8,
      },
    ],
  },
  {
    problemId: 'valid-palindrome',
    entryName: 'isPalindrome',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'two-pointers',
    dataStructureCreationNote:
      'Use converging integer pointers `left = 0` and `right = s.length - 1` instead of allocating a reversed copy.',
    starterBlank: {
      javascript: `/**
 * Return true if alphanumeric characters read the same forward and backward.
 */
function isPalindrome(s) {
  
}`,
      typescript: `function isPalindrome(s: string): boolean {
  
}`,
      python: `def is_palindrome(s: str) -> bool:
    pass`,
    },
    starterGuided: {
      javascript: `function isPalindrome(s) {
  // 1. Initialize converging pointers left = 0, right = s.length - 1.
  let left = 0;
  let right = s.length - 1;
  const isAlnum = (ch) => /[a-z0-9]/i.test(ch);

  // 2. Skip non-alphanumeric chars and compare lowercase matches.
  return true;
}`,
      typescript: `function isPalindrome(s: string): boolean {
  let left = 0;
  let right = s.length - 1;
  const isAlnum = (ch: string) => /[a-z0-9]/i.test(ch);
  // Skip non-alphanumeric chars and check lowercase equality.
  return true;
}`,
      python: `def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    # Skip characters where not ch.isalnum() and compare .lower()
    return True`,
    },
    referenceSolution: {
      javascript: `function isPalindrome(s) {
  let left = 0;
  let right = s.length - 1;
  const isAlnum = (ch) => /[a-z0-9]/i.test(ch);

  while (left < right) {
    while (left < right && !isAlnum(s[left])) left++;
    while (left < right && !isAlnum(s[right])) right--;
    if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
    left++;
    right--;
  }
  return true;
}`,
      typescript: `function isPalindrome(s: string): boolean {
  let left = 0;
  let right = s.length - 1;
  const isAlnum = (ch: string) => /[a-z0-9]/i.test(ch);

  while (left < right) {
    while (left < right && !isAlnum(s[left])) left++;
    while (left < right && !isAlnum(s[right])) right--;
    if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
    left++;
    right--;
  }
  return true;
}`,
      python: `def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True`,
    },
    testCases: [
      {
        name: 'Mixed punctuation and spaces',
        inputDisplay: 's = "A man, a plan, a canal: Panama"',
        expectedDisplay: 'true',
        args: ['A man, a plan, a canal: Panama'],
        expected: true,
      },
      {
        name: 'Mismatch case',
        inputDisplay: 's = "race a car"',
        expectedDisplay: 'false',
        args: ['race a car'],
        expected: false,
      },
      {
        name: 'Punctuation only (empty after filter)',
        inputDisplay: 's = ".,!?"',
        expectedDisplay: 'true',
        args: ['.,!?'],
        expected: true,
      },
    ],
  },
  {
    problemId: 'container-with-most-water',
    entryName: 'maxArea',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'two-pointers',
    dataStructureCreationNote:
      'Maintain two converging indices `left = 0` and `right = height.length - 1` plus scalar `best = 0`.',
    starterBlank: {
      javascript: `/**
 * Return the maximum water area between two vertical lines.
 */
function maxArea(height) {
  
}`,
      typescript: `function maxArea(height: number[]): number {
  
}`,
      python: `def max_area(height: list[int]) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;

  // Compute width * Math.min(height[left], height[right]) and advance the shorter wall.
  return best;
}`,
      typescript: `function maxArea(height: number[]): number {
  let left = 0;
  let right = height.length - 1;
  let best = 0;
  // Advance whichever pointer has the smaller height.
  return best;
}`,
      python: `def max_area(height: list[int]) -> int:
    left, right = 0, len(height) - 1
    best = 0
    # Compute area and move the shorter wall inward.
    return best`,
    },
    referenceSolution: {
      javascript: `function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;
  while (left < right) {
    const area = (right - left) * Math.min(height[left], height[right]);
    if (area > best) best = area;
    if (height[left] < height[right]) left++;
    else right--;
  }
  return best;
}`,
      typescript: `function maxArea(height: number[]): number {
  let left = 0;
  let right = height.length - 1;
  let best = 0;
  while (left < right) {
    const area = (right - left) * Math.min(height[left], height[right]);
    if (area > best) best = area;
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
    testCases: [
      {
        name: 'Classic LeetCode example',
        inputDisplay: 'height = [1, 8, 6, 2, 5, 4, 8, 3, 7]',
        expectedDisplay: '49',
        args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]],
        expected: 49,
      },
      {
        name: 'Minimum two lines',
        inputDisplay: 'height = [1, 1]',
        expectedDisplay: '1',
        args: [[1, 1]],
        expected: 1,
      },
      {
        name: 'Tall inner walls',
        inputDisplay: 'height = [1, 100, 100, 1]',
        expectedDisplay: '100',
        args: [[1, 100, 100, 1]],
        expected: 100,
      },
    ],
  },
  {
    problemId: 'longest-substring-without-repeating',
    entryName: 'lengthOfLongestSubstring',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'sliding-window',
    dataStructureCreationNote:
      'Create a `lastSeen` Hash Map storing `char -> mostRecentIndex` so `left` jumps past duplicates in O(1).',
    starterBlank: {
      javascript: `/**
 * Return length of the longest substring without duplicate characters.
 */
function lengthOfLongestSubstring(s) {
  
}`,
      typescript: `function lengthOfLongestSubstring(s: string): number {
  
}`,
      python: `def length_of_longest_substring(s: str) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function lengthOfLongestSubstring(s) {
  // 1. Track lastSeen character index and left window boundary.
  const lastSeen = new Map();
  let left = 0;
  let best = 0;

  // 2. For right = 0..s.length - 1:
  //    If s[right] was seen at index >= left, advance left = lastSeen.get(s[right]) + 1
  return best;
}`,
      typescript: `function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;
  return best;
}`,
      python: `def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = 0
    best = 0
    return best`,
    },
    referenceSolution: {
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
    testCases: [
      {
        name: 'Repeating mixed characters',
        inputDisplay: 's = "abcabcbb"',
        expectedDisplay: '3',
        args: ['abcabcbb'],
        expected: 3,
      },
      {
        name: 'All identical characters',
        inputDisplay: 's = "bbbbb"',
        expectedDisplay: '1',
        args: ['bbbbb'],
        expected: 1,
      },
      {
        name: 'Stale character before left boundary ("abba")',
        inputDisplay: 's = "abba"',
        expectedDisplay: '2',
        args: ['abba'],
        expected: 2,
      },
      {
        name: 'Empty string',
        inputDisplay: 's = ""',
        expectedDisplay: '0',
        args: [''],
        expected: 0,
      },
    ],
  },
  {
    problemId: 'binary-search',
    entryName: 'search',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'binary-search',
    dataStructureCreationNote:
      'Track inclusive search boundaries `low = 0` and `high = nums.length - 1` directly on the sorted array.',
    starterBlank: {
      javascript: `/**
 * Return index of target in sorted nums, or -1 if absent.
 */
function search(nums, target) {
  
}`,
      typescript: `function search(nums: number[], target: number): number {
  
}`,
      python: `def search(nums: list[int], target: int) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function search(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  // Loop while low <= high, compute mid safely, shrink interval.
  return -1;
}`,
      typescript: `function search(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;
  return -1;
}`,
      python: `def search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    return -1`,
    },
    referenceSolution: {
      javascript: `function search(nums, target) {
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
      typescript: `function search(nums: number[], target: number): number {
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
      python: `def search(nums: list[int], target: int) -> int:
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
    testCases: [
      {
        name: 'Target found',
        inputDisplay: 'nums = [-1, 0, 3, 5, 9, 12], target = 9',
        expectedDisplay: '4',
        args: [[-1, 0, 3, 5, 9, 12], 9],
        expected: 4,
      },
      {
        name: 'Target missing',
        inputDisplay: 'nums = [-1, 0, 3, 5, 9, 12], target = 2',
        expectedDisplay: '-1',
        args: [[-1, 0, 3, 5, 9, 12], 2],
        expected: -1,
      },
      {
        name: 'Single-element match',
        inputDisplay: 'nums = [5], target = 5',
        expectedDisplay: '0',
        args: [[5], 5],
        expected: 0,
      },
    ],
  },
  {
    problemId: 'search-rotated-sorted-array',
    entryName: 'search',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'binary-search',
    dataStructureCreationNote:
      'Use `low`, `high`, and `mid` bounds; check `nums[low] <= nums[mid]` to identify which half is strictly sorted.',
    starterBlank: {
      javascript: `/**
 * Search target in rotated sorted array of distinct ints in O(log n).
 */
function search(nums, target) {
  
}`,
      typescript: `function search(nums: number[], target: number): number {
  
}`,
      python: `def search(nums: list[int], target: int) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function search(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  // Determine whether left half [low..mid] or right half [mid..high] is sorted.
  return -1;
}`,
      typescript: `function search(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;
  return -1;
}`,
      python: `def search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    return -1`,
    },
    referenceSolution: {
      javascript: `function search(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = low + ((high - low) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[low] <= nums[mid]) {
      if (target >= nums[low] && target < nums[mid]) high = mid - 1;
      else low = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[high]) low = mid + 1;
      else high = mid - 1;
    }
  }
  return -1;
}`,
      typescript: `function search(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = low + ((high - low) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[low] <= nums[mid]) {
      if (target >= nums[low] && target < nums[mid]) high = mid - 1;
      else low = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[high]) low = mid + 1;
      else high = mid - 1;
    }
  }
  return -1;
}`,
      python: `def search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[low] <= nums[mid]:
            if nums[low] <= target < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if nums[mid] < target <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1`,
    },
    testCases: [
      {
        name: 'Target in right rotated half',
        inputDisplay: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0',
        expectedDisplay: '4',
        args: [[4, 5, 6, 7, 0, 1, 2], 0],
        expected: 4,
      },
      {
        name: 'Two-element rotated match',
        inputDisplay: 'nums = [3, 1], target = 1',
        expectedDisplay: '1',
        args: [[3, 1], 1],
        expected: 1,
      },
      {
        name: 'Target absent',
        inputDisplay: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 3',
        expectedDisplay: '-1',
        args: [[4, 5, 6, 7, 0, 1, 2], 3],
        expected: -1,
      },
    ],
  },
  {
    problemId: 'maximum-subarray',
    entryName: 'maxSubArray',
    runnerKind: 'function',
    dsHelperKey: 'none',
    relatedDsGuideId: 'array-hashmap',
    relatedAlgoGuideId: 'dp-intervals',
    dataStructureCreationNote:
      "Kadane's Algorithm compresses the 1D DP array into two scalar values initialized to `nums[0]`: `currSum` and `bestSum`.",
    starterBlank: {
      javascript: `/**
 * Return the largest possible sum of a contiguous non-empty subarray.
 */
function maxSubArray(nums) {
  
}`,
      typescript: `function maxSubArray(nums: number[]): number {
  
}`,
      python: `def max_sub_array(nums: list[int]) -> int:
    pass`,
    },
    starterGuided: {
      javascript: `function maxSubArray(nums) {
  // 1. Initialize running best ending here and global best with nums[0].
  let curr = nums[0];
  let best = nums[0];

  // 2. For i = 1..nums.length-1, choose max(nums[i], curr + nums[i]).
  return best;
}`,
      typescript: `function maxSubArray(nums: number[]): number {
  let curr = nums[0];
  let best = nums[0];
  return best;
}`,
      python: `def max_sub_array(nums: list[int]) -> int:
    curr = best = nums[0]
    return best`,
    },
    referenceSolution: {
      javascript: `function maxSubArray(nums) {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}`,
      typescript: `function maxSubArray(nums: number[]): number {
  let curr = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}`,
      python: `def max_sub_array(nums: list[int]) -> int:
    curr = best = nums[0]
    for num in nums[1:]:
        curr = max(num, curr + num)
        best = max(best, curr)
    return best`,
    },
    testCases: [
      {
        name: 'Standard mixed array',
        inputDisplay: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
        expectedDisplay: '6',
        args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]],
        expected: 6,
      },
      {
        name: 'All negative values',
        inputDisplay: 'nums = [-8, -3, -6, -2, -5]',
        expectedDisplay: '-2',
        args: [[-8, -3, -6, -2, -5]],
        expected: -2,
      },
      {
        name: 'Bridge across small negative',
        inputDisplay: 'nums = [5, -2, 6]',
        expectedDisplay: '9',
        args: [[5, -2, 6]],
        expected: 9,
      },
    ],
  },
  {
    problemId: 'valid-parentheses',
    entryName: 'isValid',
    runnerKind: 'function',
    dsHelperKey: 'stack-queue',
    relatedDsGuideId: 'stack',
    relatedAlgoGuideId: 'monotonic-stack',
    dataStructureCreationNote:
      'Create an array-backed LIFO `stack = []` plus a lookup map `{ ")": "(", "]": "[", "}": "{" }` for O(1) pair checks.',
    starterBlank: {
      javascript: `/**
 * Return true if brackets open and close in valid nested order.
 */
function isValid(s) {
  
}`,
      typescript: `function isValid(s: string): boolean {
  
}`,
      python: `def is_valid(s: str) -> bool:
    pass`,
    },
    starterGuided: {
      javascript: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };

  // Push openers; on closer, pop and verify top matches pairs[ch].
  // At end, stack must be empty.
  return false;
}`,
      typescript: `function isValid(s: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  return false;
}`,
      python: `def is_valid(s: str) -> bool:
    stack: list[str] = []
    pairs = {')': '(', ']': '[', '}': '{'}
    return False`,
    },
    referenceSolution: {
      javascript: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
      typescript: `function isValid(s: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
      python: `def is_valid(s: str) -> bool:
    stack: list[str] = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0`,
    },
    testCases: [
      {
        name: 'Valid nested brackets',
        inputDisplay: 's = "({[]})"',
        expectedDisplay: 'true',
        args: ['({[]})'],
        expected: true,
      },
      {
        name: 'Mismatched closer',
        inputDisplay: 's = "(]"',
        expectedDisplay: 'false',
        args: ['(]'],
        expected: false,
      },
      {
        name: 'Dangling unclosed opener',
        inputDisplay: 's = "((("',
        expectedDisplay: 'false',
        args: ['((('],
        expected: false,
      },
    ],
  },
  {
    problemId: 'daily-temperatures',
    entryName: 'dailyTemperatures',
    runnerKind: 'function',
    dsHelperKey: 'stack-queue',
    relatedDsGuideId: 'stack',
    relatedAlgoGuideId: 'monotonic-stack',
    dataStructureCreationNote:
      'Preallocate `ans = new Array(n).fill(0)` and store unresolved day INDICES (not temperatures) on `stack = []`.',
    starterBlank: {
      javascript: `/**
 * Return array where answer[i] is days to wait for a warmer temperature.
 */
function dailyTemperatures(temperatures) {
  
}`,
      typescript: `function dailyTemperatures(temperatures: number[]): number[] {
  
}`,
      python: `def daily_temperatures(temperatures: list[int]) -> list[int]:
    pass`,
    },
    starterGuided: {
      javascript: `function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  const stack = []; // store unresolved indices

  // While top day is cooler than temperatures[i], pop prev and set ans[prev] = i - prev.
  return ans;
}`,
      typescript: `function dailyTemperatures(temperatures: number[]): number[] {
  const ans: number[] = new Array(temperatures.length).fill(0);
  const stack: number[] = [];
  return ans;
}`,
      python: `def daily_temperatures(temperatures: list[int]) -> list[int]:
    ans = [0] * len(temperatures)
    stack: list[int] = []
    return ans`,
    },
    referenceSolution: {
      javascript: `function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  const stack = [];
  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const prev = stack.pop();
      ans[prev] = i - prev;
    }
    stack.push(i);
  }
  return ans;
}`,
      typescript: `function dailyTemperatures(temperatures: number[]): number[] {
  const ans: number[] = new Array(temperatures.length).fill(0);
  const stack: number[] = [];
  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
      const prev = stack.pop()!;
      ans[prev] = i - prev;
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
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans`,
    },
    testCases: [
      {
        name: 'Standard multi-day curve',
        inputDisplay: 'temperatures = [73, 74, 75, 71, 69, 72, 76, 73]',
        expectedDisplay: '[1, 1, 4, 2, 1, 1, 0, 0]',
        args: [[73, 74, 75, 71, 69, 72, 76, 73]],
        expected: [1, 1, 4, 2, 1, 1, 0, 0],
      },
      {
        name: 'Equal temperatures never strictly warmer',
        inputDisplay: 'temperatures = [70, 70, 70]',
        expectedDisplay: '[0, 0, 0]',
        args: [[70, 70, 70]],
        expected: [0, 0, 0],
      },
      {
        name: 'Cascading pops on final warmer day',
        inputDisplay: 'temperatures = [80, 75, 72, 85]',
        expectedDisplay: '[3, 2, 1, 0]',
        args: [[80, 75, 72, 85]],
        expected: [3, 2, 1, 0],
      },
    ],
  },
  {
    problemId: 'min-stack',
    entryName: 'MinStack',
    runnerKind: 'class-ops',
    dsHelperKey: 'stack-queue',
    relatedDsGuideId: 'stack',
    relatedAlgoGuideId: 'monotonic-stack',
    dataStructureCreationNote:
      'Construct TWO synchronized arrays in `constructor()`: `stack = []` for values and `minStack = []` storing the running minimum at each depth.',
    starterBlank: {
      javascript: `class MinStack {
  constructor() {
    
  }
  push(val) {
    
  }
  pop() {
    
  }
  top() {
    
  }
  getMin() {
    
  }
}`,
      typescript: `class MinStack {
  constructor() {}
  push(val: number): void {}
  pop(): void {}
  top(): number { return 0; }
  getMin(): number { return 0; }
}`,
      python: `class MinStack:
    def __init__(self) -> None:
        pass
    def push(self, val: int) -> None:
        pass
    def pop(self) -> None:
        pass
    def top(self) -> int:
        pass
    def getMin(self) -> int:
        pass`,
    },
    starterGuided: {
      javascript: `class MinStack {
  constructor() {
    this.stack = [];
    this.minStack = [];
  }
  push(val) {
    // Push val to stack, and Math.min(val, currentMin) to minStack.
  }
  pop() {
    // Pop from both stacks to keep them synchronized.
  }
  top() {
    return this.stack[this.stack.length - 1];
  }
  getMin() {
    return this.minStack[this.minStack.length - 1];
  }
}`,
      typescript: `class MinStack {
  private stack: number[] = [];
  private minStack: number[] = [];
  push(val: number): void {
    // Push val and min(val, prevMin).
  }
  pop(): void {
    // Pop both stacks.
  }
  top(): number {
    return this.stack[this.stack.length - 1];
  }
  getMin(): number {
    return this.minStack[this.minStack.length - 1];
  }
}`,
      python: `class MinStack:
    def __init__(self) -> None:
        self.stack: list[int] = []
        self.min_stack: list[int] = []
    def push(self, val: int) -> None:
        pass
    def pop(self) -> None:
        pass
    def top(self) -> int:
        return self.stack[-1]
    def getMin(self) -> int:
        return self.min_stack[-1]`,
    },
    referenceSolution: {
      javascript: `class MinStack {
  constructor() {
    this.stack = [];
    this.minStack = [];
  }
  push(val) {
    this.stack.push(val);
    const minVal =
      this.minStack.length === 0 ? val : Math.min(val, this.minStack[this.minStack.length - 1]);
    this.minStack.push(minVal);
  }
  pop() {
    this.stack.pop();
    this.minStack.pop();
  }
  top() {
    return this.stack[this.stack.length - 1];
  }
  getMin() {
    return this.minStack[this.minStack.length - 1];
  }
}`,
      typescript: `class MinStack {
  private stack: number[] = [];
  private minStack: number[] = [];
  push(val: number): void {
    this.stack.push(val);
    const minVal =
      this.minStack.length === 0 ? val : Math.min(val, this.minStack[this.minStack.length - 1]);
    this.minStack.push(minVal);
  }
  pop(): void {
    this.stack.pop();
    this.minStack.pop();
  }
  top(): number {
    return this.stack[this.stack.length - 1];
  }
  getMin(): number {
    return this.minStack[this.minStack.length - 1];
  }
}`,
      python: `class MinStack:
    def __init__(self) -> None:
        self.stack: list[int] = []
        self.min_stack: list[int] = []
    def push(self, val: int) -> None:
        self.stack.append(val)
        min_val = val if not self.min_stack else min(val, self.min_stack[-1])
        self.min_stack.append(min_val)
    def pop(self) -> None:
        self.stack.pop()
        self.min_stack.pop()
    def top(self) -> int:
        return self.stack[-1]
    def getMin(self) -> int:
        return self.min_stack[-1]`,
    },
    testCases: [
      {
        name: 'Standard sequence',
        inputDisplay: 'push(-2), push(0), push(-3), getMin, pop, top, getMin',
        expectedDisplay: '[null, null, null, -3, null, 0, -2]',
        args: [
          ['push', 'push', 'push', 'getMin', 'pop', 'top', 'getMin'],
          [[-2], [0], [-3], [], [], [], []],
        ],
        expected: [null, null, null, -3, null, 0, -2],
      },
      {
        name: 'Duplicate minimum preserved after pop',
        inputDisplay: 'push(1), push(1), pop, getMin',
        expectedDisplay: '[null, null, null, 1]',
        args: [
          ['push', 'push', 'pop', 'getMin'],
          [[1], [1], [], []],
        ],
        expected: [null, null, null, 1],
      },
      {
        name: 'Strictly decreasing push and pop',
        inputDisplay: 'push(5), push(3), push(1), pop, getMin',
        expectedDisplay: '[null, null, null, null, 3]',
        args: [
          ['push', 'push', 'push', 'pop', 'getMin'],
          [[5], [3], [1], [], []],
        ],
        expected: [null, null, null, null, 3],
      },
    ],
  },
  {
    problemId: 'implement-queue-using-stacks',
    entryName: 'MyQueue',
    runnerKind: 'class-ops',
    dsHelperKey: 'stack-queue',
    relatedDsGuideId: 'queue',
    relatedAlgoGuideId: 'monotonic-stack',
    dataStructureCreationNote:
      'Create two stacks (`inStack = []` for pushes, `outStack = []` for pops/peeks) and transfer only when `outStack` is empty.',
    starterBlank: {
      javascript: `class MyQueue {
  constructor() {
    
  }
  push(x) {
    
  }
  pop() {
    
  }
  peek() {
    
  }
  empty() {
    
  }
}`,
      typescript: `class MyQueue {
  constructor() {}
  push(x: number): void {}
  pop(): number { return 0; }
  peek(): number { return 0; }
  empty(): boolean { return true; }
}`,
      python: `class MyQueue:
    def __init__(self) -> None:
        pass
    def push(self, x: int) -> None:
        pass
    def pop(self) -> int:
        pass
    def peek(self) -> int:
        pass
    def empty(self) -> bool:
        pass`,
    },
    starterGuided: {
      javascript: `class MyQueue {
  constructor() {
    this.inStack = [];
    this.outStack = [];
  }
  push(x) {
    this.inStack.push(x);
  }
  _shift() {
    // Move all items from inStack to outStack ONLY if outStack is empty.
  }
  pop() {
    this._shift();
    return this.outStack.pop();
  }
  peek() {
    this._shift();
    return this.outStack[this.outStack.length - 1];
  }
  empty() {
    return this.inStack.length === 0 && this.outStack.length === 0;
  }
}`,
      typescript: `class MyQueue {
  private inStack: number[] = [];
  private outStack: number[] = [];
  push(x: number): void { this.inStack.push(x); }
  pop(): number { return 0; }
  peek(): number { return 0; }
  empty(): boolean { return this.inStack.length === 0 && this.outStack.length === 0; }
}`,
      python: `class MyQueue:
    def __init__(self) -> None:
        self.in_stack: list[int] = []
        self.out_stack: list[int] = []
    def push(self, x: int) -> None:
        self.in_stack.append(x)
    def pop(self) -> int:
        pass
    def peek(self) -> int:
        pass
    def empty(self) -> bool:
        return not self.in_stack and not self.out_stack`,
    },
    referenceSolution: {
      javascript: `class MyQueue {
  constructor() {
    this.inStack = [];
    this.outStack = [];
  }
  push(x) {
    this.inStack.push(x);
  }
  _shift() {
    if (this.outStack.length === 0) {
      while (this.inStack.length > 0) {
        this.outStack.push(this.inStack.pop());
      }
    }
  }
  pop() {
    this._shift();
    return this.outStack.pop();
  }
  peek() {
    this._shift();
    return this.outStack[this.outStack.length - 1];
  }
  empty() {
    return this.inStack.length === 0 && this.outStack.length === 0;
  }
}`,
      typescript: `class MyQueue {
  private inStack: number[] = [];
  private outStack: number[] = [];
  push(x: number): void {
    this.inStack.push(x);
  }
  private shift(): void {
    if (this.outStack.length === 0) {
      while (this.inStack.length > 0) {
        this.outStack.push(this.inStack.pop()!);
      }
    }
  }
  pop(): number {
    this.shift();
    return this.outStack.pop()!;
  }
  peek(): number {
    this.shift();
    return this.outStack[this.outStack.length - 1];
  }
  empty(): boolean {
    return this.inStack.length === 0 && this.outStack.length === 0;
  }
}`,
      python: `class MyQueue:
    def __init__(self) -> None:
        self.in_stack: list[int] = []
        self.out_stack: list[int] = []
    def push(self, x: int) -> None:
        self.in_stack.append(x)
    def _shift(self) -> None:
        if not self.out_stack:
            while self.in_stack:
                self.out_stack.append(self.in_stack.pop())
    def pop(self) -> int:
        self._shift()
        return self.out_stack.pop()
    def peek(self) -> int:
        self._shift()
        return self.out_stack[-1]
    def empty(self) -> bool:
        return not self.in_stack and not self.out_stack`,
    },
    testCases: [
      {
        name: 'FIFO push, peek, pop, empty',
        inputDisplay: 'push(1), push(2), peek, pop, empty',
        expectedDisplay: '[null, null, 1, 1, false]',
        args: [
          ['push', 'push', 'peek', 'pop', 'empty'],
          [[1], [2], [], [], []],
        ],
        expected: [null, null, 1, 1, false],
      },
      {
        name: 'Drain completely and verify empty',
        inputDisplay: 'push(10), pop, empty',
        expectedDisplay: '[null, 10, true]',
        args: [
          ['push', 'pop', 'empty'],
          [[10], [], []],
        ],
        expected: [null, 10, true],
      },
      {
        name: 'Interleaved push and pop retains FIFO order',
        inputDisplay: 'push(1), push(2), pop, push(3), pop, pop',
        expectedDisplay: '[null, null, 1, null, 2, 3]',
        args: [
          ['push', 'push', 'pop', 'push', 'pop', 'pop'],
          [[1], [2], [], [3], [], []],
        ],
        expected: [null, null, 1, null, 2, 3],
      },
    ],
  },
];
