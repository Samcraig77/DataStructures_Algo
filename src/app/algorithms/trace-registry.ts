import { TraceRegistration } from '../core/models/trace.model';
import { BEST_TIME_STOCK_TRACE } from './arrays/best-time-to-buy-sell-stock.trace';
import { BINARY_SEARCH_TRACE } from './arrays/binary-search.trace';
import { CONTAINER_WATER_TRACE } from './arrays/container-with-most-water.trace';
import { LONGEST_SUBSTRING_TRACE } from './arrays/longest-substring-without-repeating.trace';
import { MAXIMUM_SUBARRAY_TRACE } from './arrays/maximum-subarray.trace';
import { ROTATED_SEARCH_TRACE } from './arrays/search-rotated-sorted-array.trace';
import { TWO_SUM_TRACE } from './arrays/two-sum.trace';
import { VALID_PALINDROME_TRACE } from './arrays/valid-palindrome.trace';
import { CLIMBING_STAIRS_TRACE } from './dp/climbing-stairs.trace';
import { COIN_CHANGE_TRACE } from './dp/coin-change.trace';
import { HOUSE_ROBBER_TRACE } from './dp/house-robber.trace';
import { LCS_TRACE } from './dp/longest-common-subsequence.trace';
import { UNIQUE_PATHS_TRACE } from './dp/unique-paths.trace';
import { CLONE_GRAPH_TRACE } from './graphs/clone-graph.trace';
import { COURSE_SCHEDULE_TRACE } from './graphs/course-schedule.trace';
import { FLOOD_FILL_TRACE } from './graphs/flood-fill.trace';
import { ISLANDS_TRACE } from './graphs/number-of-islands.trace';
import { ROTTING_ORANGES_TRACE } from './graphs/rotting-oranges.trace';
import { WORD_SEARCH_TRACE } from './graphs/word-search.trace';
import { INSERT_INTERVAL_TRACE } from './intervals/insert-interval.trace';
import { MERGE_INTERVALS_TRACE } from './intervals/merge-intervals.trace';
import { CYCLE_TRACE } from './linked-lists/linked-list-cycle.trace';
import { MERGE_LISTS_TRACE } from './linked-lists/merge-two-sorted-lists.trace';
import { REMOVE_NTH_TRACE } from './linked-lists/remove-nth-node-from-end.trace';
import { REVERSE_LIST_TRACE } from './linked-lists/reverse-linked-list.trace';
import { DAILY_TEMPS_TRACE } from './stacks/daily-temperatures.trace';
import { QUEUE_STACKS_TRACE } from './stacks/implement-queue-using-stacks.trace';
import { MIN_STACK_TRACE } from './stacks/min-stack.trace';
import { VALID_PARENTHESES_TRACE } from './stacks/valid-parentheses.trace';
import { LEVEL_ORDER_TRACE } from './trees/binary-tree-level-order.trace';
import { INVERT_TREE_TRACE } from './trees/invert-binary-tree.trace';
import { KTH_LARGEST_TRACE } from './trees/kth-largest-element.trace';
import { LCA_BST_TRACE } from './trees/lca-of-bst.trace';
import { MAX_DEPTH_TRACE } from './trees/max-depth-binary-tree.trace';
import { TOP_K_FREQUENT_TRACE } from './trees/top-k-frequent-elements.trace';
import { VALIDATE_BST_TRACE } from './trees/validate-bst.trace';

export const TRACE_REGISTRY: Record<string, TraceRegistration> = {
  // Phase 3: Arrays & Pointers (8)
  'two-sum': TWO_SUM_TRACE,
  'best-time-to-buy-sell-stock': BEST_TIME_STOCK_TRACE,
  'valid-palindrome': VALID_PALINDROME_TRACE,
  'container-with-most-water': CONTAINER_WATER_TRACE,
  'longest-substring-without-repeating': LONGEST_SUBSTRING_TRACE,
  'binary-search': BINARY_SEARCH_TRACE,
  'search-rotated-sorted-array': ROTATED_SEARCH_TRACE,
  'maximum-subarray': MAXIMUM_SUBARRAY_TRACE,
  // Phase 3: Stack & Queue (4)
  'valid-parentheses': VALID_PARENTHESES_TRACE,
  'daily-temperatures': DAILY_TEMPS_TRACE,
  'min-stack': MIN_STACK_TRACE,
  'implement-queue-using-stacks': QUEUE_STACKS_TRACE,
  // Phase 4: Linked Lists (4)
  'reverse-linked-list': REVERSE_LIST_TRACE,
  'merge-two-sorted-lists': MERGE_LISTS_TRACE,
  'linked-list-cycle': CYCLE_TRACE,
  'remove-nth-node-from-end': REMOVE_NTH_TRACE,
  // Phase 4: Binary Trees & Heaps (7)
  'invert-binary-tree': INVERT_TREE_TRACE,
  'max-depth-binary-tree': MAX_DEPTH_TRACE,
  'binary-tree-level-order': LEVEL_ORDER_TRACE,
  'validate-bst': VALIDATE_BST_TRACE,
  'lca-of-bst': LCA_BST_TRACE,
  'kth-largest-element': KTH_LARGEST_TRACE,
  'top-k-frequent-elements': TOP_K_FREQUENT_TRACE,
  // Phase 4: Graphs & Grids (6)
  'number-of-islands': ISLANDS_TRACE,
  'flood-fill': FLOOD_FILL_TRACE,
  'rotting-oranges': ROTTING_ORANGES_TRACE,
  'course-schedule': COURSE_SCHEDULE_TRACE,
  'clone-graph': CLONE_GRAPH_TRACE,
  'word-search': WORD_SEARCH_TRACE,
  // Phase 4: Dynamic Programming (5)
  'climbing-stairs': CLIMBING_STAIRS_TRACE,
  'house-robber': HOUSE_ROBBER_TRACE,
  'coin-change': COIN_CHANGE_TRACE,
  'unique-paths': UNIQUE_PATHS_TRACE,
  'longest-common-subsequence': LCS_TRACE,
  // Phase 4: Intervals (2)
  'merge-intervals': MERGE_INTERVALS_TRACE,
  'insert-interval': INSERT_INTERVAL_TRACE,
};

export function getTraceRegistration(problemId: string): TraceRegistration | undefined {
  return TRACE_REGISTRY[problemId];
}
