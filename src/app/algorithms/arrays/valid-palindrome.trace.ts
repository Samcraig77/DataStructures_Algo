import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseBoundedString } from '../trace-helpers';

const isAlnum = (ch: string): boolean => /^[a-z0-9]$/i.test(ch);

function generateValidPalindrome(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const s = (input['s'] as string) ?? "Madam, I'm Adam";
  const chars = s.split('');
  const builder = new TraceBuilder();
  const summary = `s = "${s}"`;
  let l = 0;
  let r = chars.length - 1;
  let ops = 0;
  let askedSkipQuestion = false;

  builder.push({
    activeLine: 1,
    narration: `Initialize converging pointers L = 0 and R = ${r}.`,
    invariant: 'Characters strictly outside [L..R] already form a valid palindrome mirror.',
    operationCount: ops,
    variables: { l, r, match: null },
    state: {
      kind: 'array-pointers',
      items: chars.map((c) => ({ value: c === ' ' ? '␣' : c, state: 'default' })),
      pointers: [
        { name: 'L', index: l, color: 'indigo' },
        { name: 'R', index: r, color: 'amber' },
      ],
    },
  });

  while (l < r) {
    while (l < r && !isAlnum(chars[l])) {
      ops++;
      const prediction = !askedSkipQuestion
        ? {
            question: `s[${l}] = "${chars[l]}" is non-alphanumeric. What should we do?`,
            options: [
              'Skip it by moving L++ while keeping L < R',
              'Return false immediately',
              'Replace it with a space in a new string',
            ],
            correctIndex: 0,
            explanation: 'Non-alphanumeric characters are ignored in-place, keeping space O(1).',
          }
        : undefined;
      if (prediction) askedSkipQuestion = true;

      builder.push({
        activeLine: 3,
        narration: `s[${l}] = "${chars[l]}" is not alphanumeric — skip left pointer (L++).`,
        invariant: 'Inner guard L < R prevents crossing out of bounds.',
        operationCount: ops,
        variables: { l, r, 's[l]': chars[l], 's[r]': chars[r] },
        prediction,
        state: {
          kind: 'array-pointers',
          items: chars.map((c, idx) => ({
            value: c === ' ' ? '␣' : c,
            state: idx === l ? 'discarded' : idx < l || idx > r ? 'found' : 'default',
          })),
          pointers: [
            { name: 'L', index: l, color: 'indigo' },
            { name: 'R', index: r, color: 'amber' },
          ],
        },
      });
      l++;
    }

    while (l < r && !isAlnum(chars[r])) {
      ops++;
      builder.push({
        activeLine: 4,
        narration: `s[${r}] = "${chars[r]}" is not alphanumeric — skip right pointer (R--).`,
        invariant: 'Inner guard L < R prevents crossing out of bounds.',
        operationCount: ops,
        variables: { l, r, 's[l]': chars[l], 's[r]': chars[r] },
        state: {
          kind: 'array-pointers',
          items: chars.map((c, idx) => ({
            value: c === ' ' ? '␣' : c,
            state: idx === r ? 'discarded' : idx < l || idx > r ? 'found' : 'default',
          })),
          pointers: [
            { name: 'L', index: l, color: 'indigo' },
            { name: 'R', index: r, color: 'amber' },
          ],
        },
      });
      r--;
    }

    if (l >= r) break;

    ops++;
    const leftLower = chars[l].toLowerCase();
    const rightLower = chars[r].toLowerCase();
    const equal = leftLower === rightLower;
    const comparePrediction =
      ops <= 3
        ? {
            question: `Both s[${l}]="${chars[l]}" and s[${r}]="${chars[r]}" are alphanumeric. How should we compare them?`,
            options: [
              equal
                ? `Lowercase both ("${leftLower}" === "${rightLower}") -> match, move L++ and R--`
                : `Lowercase both ("${leftLower}" !== "${rightLower}") -> mismatch, return false immediately`,
              'Compare case-sensitively so uppercase never matches lowercase',
              'Only move L++ and keep R fixed',
            ],
            correctIndex: 0,
            explanation: equal
              ? 'Case-insensitive match lets both pointers advance inward toward the center.'
              : 'One mirrored mismatch proves the string cannot be a palindrome, so we can exit early.',
          }
        : undefined;

    builder.push({
      activeLine: equal ? 7 : 6,
      narration: equal
        ? `Compare "${leftLower}" (L=${l}) === "${rightLower}" (R=${r}) -> match! Move inward.`
        : `Compare "${leftLower}" (L=${l}) !== "${rightLower}" (R=${r}) -> mismatch! Return false.`,
      invariant: 'Compare lowercase alphanumeric characters at L and R.',
      operationCount: ops,
      variables: { l, r, leftLower, rightLower, equal },
      prediction: comparePrediction,
      state: {
        kind: 'array-pointers',
        items: chars.map((c, idx) => ({
          value: c === ' ' ? '␣' : c,
          state:
            idx === l || idx === r
              ? equal
                ? 'found'
                : 'comparing'
              : idx < l || idx > r
                ? 'found'
                : 'default',
        })),
        pointers: [
          { name: 'L', index: l, color: 'indigo' },
          { name: 'R', index: r, color: 'amber' },
        ],
        resultBanner: equal ? undefined : 'Output: false',
      },
    });

    if (!equal) {
      return builder.build('valid-palindrome', 'optimal', summary, 'false');
    }

    l++;
    r--;
  }

  builder.push({
    activeLine: 9,
    narration: 'Pointers met/crossed with zero mismatches. String is a valid palindrome -> return true!',
    operationCount: ops,
    variables: { l, r, equal: true },
    state: {
      kind: 'array-pointers',
      items: chars.map((c) => ({ value: c === ' ' ? '␣' : c, state: 'found' })),
      pointers: [],
      resultBanner: 'Output: true',
    },
  });

  return builder.build('valid-palindrome', 'optimal', summary, 'true');
}

export const VALID_PALINDROME_TRACE: TraceRegistration = {
  generate: generateValidPalindrome,
  formatInput: (input) => String(input['s'] ?? ''),
  parseInput: (raw) => parseBoundedString(raw, 1, 16),
  inputHint: 'Format: any string (1–16 characters)',
};
