import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseBoundedString } from '../trace-helpers';

function generateLongestSubstring(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const s = (input['s'] as string) ?? 'abcabcbb';
  const chars = s.split('');
  const builder = new TraceBuilder();
  const summary = `s = "${s}"`;
  const lastSeen = new Map<string, number>();
  let l = 0;
  let best = 0;
  let bestRange: [number, number] = [0, -1];
  let ops = 0;
  let askedStaleTrap = false;

  builder.push({
    activeLine: 1,
    narration: 'Initialize empty lastSeen map, window start L = 0, and best = 0.',
    invariant: 'Window [L..R] contains zero duplicate characters.',
    operationCount: ops,
    variables: { l: 0, r: null, best: 0 },
    state: {
      kind: 'array-pointers',
      items: chars.map((c) => ({ value: c === ' ' ? '␣' : c, state: 'default' })),
      pointers: [],
      auxMap: { title: 'lastSeen (char -> index)', entries: [] },
      auxMetrics: [{ label: 'Best Length', value: '0' }],
    },
  });

  for (let r = 0; r < chars.length; r++) {
    ops++;
    const ch = chars[r];
    const prevIdx = lastSeen.get(ch);
    const inWindowDuplicate = prevIdx !== undefined && prevIdx >= l;
    const staleDuplicate = prevIdx !== undefined && prevIdx < l;

    let prediction;
    if (r === 1 && !inWindowDuplicate) {
      prediction = {
        question: `s[1] = "${ch}" is unique inside [${l}..${r}]. What happens to window [L..R] and best?`,
        options: [
          `Keep L = ${l}, record "${ch}" -> 1, and expand best to ${r - l + 1}`,
          'Advance L++ to keep window size fixed at 1',
          'Reset lastSeen map on every new character',
        ],
        correctIndex: 0,
        explanation: 'While no character repeats inside [L..R], L stays put and the valid window grows with R.',
      };
    } else if ((inWindowDuplicate || staleDuplicate) && !askedStaleTrap) {
      askedStaleTrap = true;
      prediction = staleDuplicate
        ? {
            question: `Char "${ch}" was previously seen at index ${prevIdx}, which is LEFT of L=${l}. Where should L go?`,
            options: [
              `Keep L = ${l} — index ${prevIdx} is already outside the current window`,
              `Jump L back to ${prevIdx + 1}`,
              'Reset L = 0',
            ],
            correctIndex: 0,
            explanation: `Jumping backward would re-include older duplicates! Using lastSeen[ch] >= L prevents L from ever moving backward.`,
          }
        : {
            question: `Char "${ch}" repeats inside the window at index ${prevIdx} (>= L=${l}). Where must L jump?`,
            options: [
              `Jump L = ${prevIdx! + 1} (one past the duplicate)`,
              `Move L++ by just 1 step`,
              `Keep L = ${l} and skip R`,
            ],
            correctIndex: 0,
            explanation: `To restore uniqueness in [L..R], L must jump directly to lastSeen["${ch}"] + 1 = ${prevIdx! + 1}.`,
          };
    }

    if (inWindowDuplicate && prevIdx !== undefined) {
      l = prevIdx + 1;
      builder.push({
        activeLine: 5,
        narration: `Duplicate "${ch}" at index ${prevIdx} >= L! Jump L to ${l}.`,
        invariant: 'Window [L..R] drops the earlier duplicate to stay unique.',
        operationCount: ops,
        variables: { l, r, ch, prevIdx, best },
        prediction,
        state: {
          kind: 'array-pointers',
          items: chars.map((c, idx) => ({
            value: c === ' ' ? '␣' : c,
            state: idx === r ? 'active' : idx >= l && idx < r ? 'in-window' : 'discarded',
          })),
          pointers: [
            { name: 'L', index: l, color: 'emerald' },
            { name: 'R', index: r, color: 'indigo' },
          ],
          window: { start: l, end: r, label: `len=${r - l + 1}` },
          auxMap: {
            title: 'lastSeen (char -> index)',
            entries: Array.from(lastSeen.entries()).map(([k, v]) => ({
              key: k === ' ' ? '␣' : k,
              value: String(v),
              highlight: k === ch,
            })),
          },
          auxMetrics: [
            { label: 'Window Size', value: String(r - l + 1), changed: true },
            { label: 'Best Length', value: String(best) },
          ],
        },
      });
    } else if (staleDuplicate && prediction) {
      builder.push({
        activeLine: 4,
        narration: `"${ch}" was seen at ${prevIdx} < L (${l}) — outside window, so L stays at ${l}.`,
        invariant: 'Stale entries left of L never pull L backward.',
        operationCount: ops,
        variables: { l, r, ch, prevIdx, best },
        prediction,
        state: {
          kind: 'array-pointers',
          items: chars.map((c, idx) => ({
            value: c === ' ' ? '␣' : c,
            state: idx === r ? 'active' : idx >= l && idx < r ? 'in-window' : 'discarded',
          })),
          pointers: [
            { name: 'L', index: l, color: 'emerald' },
            { name: 'R', index: r, color: 'indigo' },
          ],
          window: { start: l, end: r, label: `len=${r - l + 1}` },
          auxMap: {
            title: 'lastSeen (char -> index)',
            entries: Array.from(lastSeen.entries()).map(([k, v]) => ({
              key: k === ' ' ? '␣' : k,
              value: String(v),
              highlight: k === ch,
            })),
          },
          auxMetrics: [
            { label: 'Window Size', value: String(r - l + 1) },
            { label: 'Best Length', value: String(best) },
          ],
        },
      });
    }

    lastSeen.set(ch, r);
    const windowLen = r - l + 1;
    const improved = windowLen > best;
    if (improved) {
      best = windowLen;
      bestRange = [l, r];
    }

    builder.push({
      activeLine: 7,
      narration: `Record "${ch}" -> ${r}. Window "${s.slice(l, r + 1)}" has length ${windowLen}${improved ? ' — NEW BEST!' : '.'}`,
      invariant: `Window [${l}..${r}] has all unique characters.`,
      operationCount: ops,
      variables: { l, r, ch, windowLen, best },
      prediction: !inWindowDuplicate && !staleDuplicate ? prediction : undefined,
      state: {
        kind: 'array-pointers',
        items: chars.map((c, idx) => ({
          value: c === ' ' ? '␣' : c,
          state:
            idx >= l && idx <= r
              ? improved
                ? 'best'
                : 'in-window'
              : 'discarded',
        })),
        pointers: [
          { name: 'L', index: l, color: 'emerald' },
          { name: 'R', index: r, color: 'indigo' },
        ],
        window: { start: l, end: r, label: `len=${windowLen}` },
        auxMap: {
          title: 'lastSeen (char -> index)',
          entries: Array.from(lastSeen.entries()).map(([k, v]) => ({
            key: k === ' ' ? '␣' : k,
            value: String(v),
            highlight: k === ch,
          })),
        },
        auxMetrics: [
          { label: 'Window Size', value: String(windowLen), changed: true },
          { label: 'Best Length', value: String(best), changed: improved },
        ],
      },
    });
  }

  builder.push({
    activeLine: 9,
    narration: `Scan complete! Longest unique substring "${s.slice(bestRange[0], bestRange[1] + 1)}" has length ${best}.`,
    operationCount: ops,
    variables: { l, r: chars.length, best },
    state: {
      kind: 'array-pointers',
      items: chars.map((c, idx) => ({
        value: c === ' ' ? '␣' : c,
        state: idx >= bestRange[0] && idx <= bestRange[1] ? 'found' : 'discarded',
      })),
      pointers: [],
      window: best > 0 ? { start: bestRange[0], end: bestRange[1], label: `best=${best}` } : undefined,
      auxMap: {
        title: 'lastSeen (char -> index)',
        entries: Array.from(lastSeen.entries()).map(([k, v]) => ({
          key: k === ' ' ? '␣' : k,
          value: String(v),
        })),
      },
      auxMetrics: [{ label: 'Best Length', value: String(best) }],
      resultBanner: `Output: ${best}`,
    },
  });

  return builder.build('longest-substring-without-repeating', 'optimal', summary, String(best));
}

export const LONGEST_SUBSTRING_TRACE: TraceRegistration = {
  generate: generateLongestSubstring,
  formatInput: (input) => String(input['s'] ?? ''),
  parseInput: (raw) => parseBoundedString(raw, 1, 16),
  inputHint: 'Format: any string (1–16 characters)',
};
