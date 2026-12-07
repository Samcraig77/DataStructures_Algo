import { AlgorithmApproach, AlgorithmTrace, StackElementItem, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

const PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

function toStackItems(stack: string[], highlightTop = false): StackElementItem[] {
  return stack.map((val, idx) => ({
    value: val,
    state: highlightTop && idx === stack.length - 1 ? 'top' : 'default',
  }));
}

function generateValidParentheses(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const s = (input['s'] as string) ?? '{[()]}';
  const chars = s.split('');
  const stack: string[] = [];
  const builder = new TraceBuilder();
  const summary = `s = "${s}"`;
  let ops = 0;
  let askedCloserPrediction = false;

  builder.push({
    activeLine: 1,
    narration: `Initialize empty stack to track unmatched opening brackets in "${s}".`,
    invariant: 'Stack top is always the most recent unclosed opening bracket.',
    operationCount: ops,
    variables: { i: null, ch: null, stackSize: 0 },
    state: {
      kind: 'stack-queue',
      inputItems: chars.map((c, idx) => ({ value: c, index: idx, state: 'pending' })),
      currentIndex: -1,
      stackTitle: 'Opener Stack',
      stack: [],
    },
  });

  for (let i = 0; i < chars.length; i++) {
    ops++;
    const ch = chars[i];
    const isOpener = ch === '(' || ch === '[' || ch === '{';

    if (isOpener) {
      const openerPrediction =
        i === 0
          ? {
              question: `We read opening bracket "${ch}" at index 0. Why push it onto a Stack (LIFO)?`,
              options: [
                'Because the most recently opened bracket must close BEFORE earlier outer brackets',
                'Because a Queue (FIFO) matches innermost brackets first',
                'So we only count total openers without tracking order',
              ],
              correctIndex: 0,
              explanation: 'Brackets nest inside-out: the last opener pushed onto the stack is the first closer expected.',
            }
          : undefined;
      stack.push(ch);
      builder.push({
        activeLine: 4,
        narration: `Read "${ch}" (opener) at index ${i} -> push onto stack.`,
        invariant: 'Opening brackets always wait on the stack for a matching closer.',
        operationCount: ops,
        variables: { i, ch, action: 'push', stackSize: stack.length },
        prediction: openerPrediction,
        state: {
          kind: 'stack-queue',
          inputItems: chars.map((c, idx) => ({
            value: c,
            index: idx,
            state: idx < i ? 'processed' : idx === i ? 'current' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'Opener Stack',
          stack: stack.map((v, idx) => ({
            value: v,
            state: idx === stack.length - 1 ? 'pushing' : 'default',
          })),
        },
      });
    } else {
      const top = stack.length > 0 ? stack[stack.length - 1] : null;
      const expected = PAIRS[ch];
      const matches = top === expected;

      let prediction;
      if (!askedCloserPrediction && stack.length > 0) {
        askedCloserPrediction = true;
        prediction = {
          question: `Saw closing bracket "${ch}" while stack top is "${top}". What happens next?`,
          options: [
            matches
              ? `Pop "${top}" because it matches "${ch}"`
              : `Return false because "${top}" does not match "${ch}"`,
            matches
              ? `Return false because "${ch}" is a closer`
              : `Push "${ch}" onto the stack anyway`,
            'Clear the entire stack',
          ],
          correctIndex: 0,
          explanation: matches
            ? `"${top}" and "${ch}" form a valid pair, so we pop "${top}" to expose the next outer opener.`
            : `Expected opener "${expected}" for "${ch}", but top was "${top}" — LIFO order is broken.`,
        };
      }

      if (!matches) {
        builder.push({
          activeLine: 7,
          narration:
            top === null
              ? `Saw "${ch}" at index ${i}, but stack is empty! Return false.`
              : `Saw "${ch}" at index ${i}, but stack top is "${top}" (expected "${expected}")! Return false.`,
          invariant: 'Mismatch or empty stack on closer immediately invalidates the string.',
          operationCount: ops,
          variables: { i, ch, top, expected, valid: false },
          prediction,
          state: {
            kind: 'stack-queue',
            inputItems: chars.map((c, idx) => ({
              value: c,
              index: idx,
              state: idx < i ? 'processed' : idx === i ? 'error' : 'pending',
            })),
            currentIndex: i,
            stackTitle: 'Opener Stack',
            stack: toStackItems(stack, true),
            resultBanner: 'Output: false',
          },
        });
        return builder.build('valid-parentheses', 'optimal', summary, 'false');
      }

      stack.pop();
      builder.push({
        activeLine: 6,
        narration: `Saw "${ch}" at index ${i} — matches stack top "${top}"! Pop "${top}".`,
        invariant: 'Matched pair cancels out cleanly.',
        operationCount: ops,
        variables: { i, ch, popped: top, stackSize: stack.length },
        prediction,
        state: {
          kind: 'stack-queue',
          inputItems: chars.map((c, idx) => ({
            value: c,
            index: idx,
            state: idx < i ? 'processed' : idx === i ? 'matched' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'Opener Stack',
          stack: toStackItems(stack, true),
        },
      });
    }
  }

  const isValid = stack.length === 0;
  builder.push({
    activeLine: 9,
    narration: isValid
      ? 'Finished scan and stack is empty -> all brackets matched! Return true.'
      : `Finished scan, but ${stack.length} unclosed opener(s) remain on stack -> return false.`,
    operationCount: ops,
    variables: { i: chars.length, stackSize: stack.length, valid: isValid },
    state: {
      kind: 'stack-queue',
      inputItems: chars.map((c, idx) => ({
        value: c,
        index: idx,
        state: isValid ? 'matched' : 'processed',
      })),
      currentIndex: chars.length,
      stackTitle: 'Opener Stack',
      stack: toStackItems(stack, true),
      resultBanner: `Output: ${isValid}`,
    },
  });

  return builder.build('valid-parentheses', 'optimal', summary, String(isValid));
}

export const VALID_PARENTHESES_TRACE: TraceRegistration = {
  generate: generateValidParentheses,
  formatInput: (input) => String(input['s'] ?? ''),
  parseInput: (raw) => {
    const val = raw.trim();
    if (!val || val.length > 16 || !/^[()[\]{}]+$/.test(val)) {
      return {
        ok: false,
        error: 'Enter 1–16 characters containing only (), [], and {}.',
      };
    }
    return { ok: true, input: { s: val } };
  },
  inputHint: 'Format: "{[()]}" (1–16 bracket characters)',
};
