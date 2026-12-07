import { AlgorithmApproach, AlgorithmTrace, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseQueueOps(raw: string): ParseInputResult {
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0 || parts.length > 10) {
    return { ok: false, error: 'Enter 1–10 comma-separated ops (e.g. push:1, push:2, peek, pop, empty).' };
  }
  let count = 0;
  for (const op of parts) {
    if (op.startsWith('push:')) {
      const val = Number(op.slice(5));
      if (!Number.isInteger(val) || Math.abs(val) > 999) {
        return { ok: false, error: `Invalid push integer in "${op}".` };
      }
      count++;
    } else if (op === 'pop') {
      if (count === 0) return { ok: false, error: 'Cannot pop from an empty queue.' };
      count--;
    } else if (op === 'peek') {
      if (count === 0) return { ok: false, error: 'Cannot peek an empty queue.' };
    } else if (op !== 'empty') {
      return { ok: false, error: `Unknown op "${op}". Allowed: push:<n>, pop, peek, empty.` };
    }
  }
  return { ok: true, input: { ops: parts } };
}

function generateQueueUsingStacks(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const opsList = (input['ops'] as string[]) ?? ['push:1', 'push:2', 'peek', 'pop', 'push:3', 'pop', 'empty'];
  const inStack: number[] = [];
  const outStack: number[] = [];
  const outputs: string[] = [];
  const builder = new TraceBuilder();
  const summary = `ops = [${opsList.join(', ')}]`;
  let count = 0;
  let askedPourQuestion = false;

  builder.push({
    activeLine: 1,
    narration: 'Initialize inStack (newest arrivals) and outStack (oldest ready at top for FIFO).',
    invariant: 'Elements in outStack (top->bottom) followed by inStack (bottom->top) form the FIFO order.',
    operationCount: count,
    variables: { op: null, inSize: 0, outSize: 0 },
    state: {
      kind: 'stack-queue',
      inputItems: opsList.map((o, idx) => ({ value: o, index: idx, state: 'pending' })),
      currentIndex: -1,
      stackTitle: 'inStack',
      stack: [],
      secondaryStack: { title: 'outStack (front=top)', items: [] },
    },
  });

  for (let i = 0; i < opsList.length; i++) {
    const op = opsList[i];
    count++;

    if (op.startsWith('push:')) {
      const x = Number(op.slice(5));
      inStack.push(x);
      builder.push({
        activeLine: 4,
        narration: `push(${x}): always push incoming items onto inStack in O(1).`,
        invariant: 'Pushes never touch outStack.',
        operationCount: count,
        variables: { op, pushed: x, inSize: inStack.length, outSize: outStack.length },
        prediction:
          i === 0
            ? {
                question: `Enqueuing ${x}. Where should push(${x}) place it for amortized O(1) queue behavior?`,
                options: [
                  'Push directly onto inStack in O(1) without moving outStack',
                  'Pour outStack into inStack, push, then pour back',
                  'Insert at index 0 of outStack',
                ],
                correctIndex: 0,
                explanation: 'Always pushing onto inStack keeps every enqueue strictly O(1); reversal waits until outStack runs empty.',
              }
            : undefined,
        state: {
          kind: 'stack-queue',
          inputItems: opsList.map((o, idx) => ({
            value: o,
            index: idx,
            state: idx === i ? 'current' : idx < i ? 'processed' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'inStack',
          stack: inStack.map((v, pos) => ({
            value: String(v),
            state: pos === inStack.length - 1 ? 'pushing' : 'default',
          })),
          secondaryStack: {
            title: 'outStack (front=top)',
            items: outStack.map((v, pos) => ({
              value: String(v),
              state: pos === outStack.length - 1 ? 'top' : 'default',
            })),
          },
          auxMetrics: [{ label: 'Outputs', value: outputs.join(', ') || '—' }],
        },
      });
    } else if (op === 'pop' || op === 'peek') {
      if (outStack.length === 0) {
        const prediction = !askedPourQuestion
          ? {
              question: `outStack is empty and we need ${op}(). What happens to inStack [${inStack.join(', ')}]?`,
              options: [
                'Pour ALL items from inStack into outStack so the oldest lands on top',
                'Move only the bottom item of inStack directly',
                'Pour back into inStack right after peeking',
              ],
              correctIndex: 0,
              explanation:
                'Pouring only when outStack is empty reverses LIFO into FIFO once per item, giving amortized O(1).',
            }
          : undefined;
        if (prediction) askedPourQuestion = true;

        while (inStack.length > 0) {
          count++;
          outStack.push(inStack.pop()!);
        }

        builder.push({
          activeLine: 7,
          narration: `outStack was empty -> lazy-transferred inStack into outStack so oldest item (${outStack[outStack.length - 1]}) is now on top!`,
          invariant: 'Transfer only happens when outStack is empty.',
          operationCount: count,
          variables: { op, inSize: inStack.length, outSize: outStack.length },
          prediction,
          state: {
            kind: 'stack-queue',
            inputItems: opsList.map((o, idx) => ({
              value: o,
              index: idx,
              state: idx === i ? 'current' : idx < i ? 'processed' : 'pending',
            })),
            currentIndex: i,
            stackTitle: 'inStack',
            stack: [],
            secondaryStack: {
              title: 'outStack (front=top)',
              items: outStack.map((v, pos) => ({
                value: String(v),
                state: pos === outStack.length - 1 ? 'top' : 'default',
              })),
            },
            auxMetrics: [{ label: 'Outputs', value: outputs.join(', ') || '—' }],
          },
        });
      }

      const val = op === 'pop' ? outStack.pop()! : outStack[outStack.length - 1];
      outputs.push(`${op}=${val}`);
      builder.push({
        activeLine: 8,
        narration: `${op}() -> ${val} from outStack top.`,
        operationCount: count,
        variables: { op, result: val, inSize: inStack.length, outSize: outStack.length },
        state: {
          kind: 'stack-queue',
          inputItems: opsList.map((o, idx) => ({
            value: o,
            index: idx,
            state: idx === i ? 'matched' : idx < i ? 'processed' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'inStack',
          stack: inStack.map((v, pos) => ({
            value: String(v),
            state: pos === inStack.length - 1 ? 'top' : 'default',
          })),
          secondaryStack: {
            title: 'outStack (front=top)',
            items: outStack.map((v, pos) => ({
              value: String(v),
              state: pos === outStack.length - 1 ? 'top' : 'default',
            })),
          },
          auxMetrics: [{ label: 'Outputs', value: outputs.join(', '), changed: true }],
        },
      });
    } else {
      const isEmpty = inStack.length === 0 && outStack.length === 0;
      outputs.push(`empty=${isEmpty}`);
      builder.push({
        activeLine: 10,
        narration: `empty() checks inStack (${inStack.length}) and outStack (${outStack.length}) -> ${isEmpty}.`,
        operationCount: count,
        variables: { op, result: isEmpty, inSize: inStack.length, outSize: outStack.length },
        state: {
          kind: 'stack-queue',
          inputItems: opsList.map((o, idx) => ({
            value: o,
            index: idx,
            state: idx === i ? 'matched' : idx < i ? 'processed' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'inStack',
          stack: inStack.map((v) => ({ value: String(v), state: 'default' })),
          secondaryStack: {
            title: 'outStack (front=top)',
            items: outStack.map((v, pos) => ({
              value: String(v),
              state: pos === outStack.length - 1 ? 'top' : 'default',
            })),
          },
          auxMetrics: [{ label: 'Outputs', value: outputs.join(', '), changed: true }],
        },
      });
    }
  }

  return builder.build('implement-queue-using-stacks', 'optimal', summary, outputs.join(', ') || 'completed');
}

export const QUEUE_STACKS_TRACE: TraceRegistration = {
  generate: generateQueueUsingStacks,
  formatInput: (input) => ((input['ops'] as string[]) ?? []).join(', '),
  parseInput: parseQueueOps,
  inputHint: 'Format: "push:1, push:2, peek, pop, push:3, pop, empty"',
};
