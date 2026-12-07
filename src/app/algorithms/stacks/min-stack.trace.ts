import { AlgorithmApproach, AlgorithmTrace, ParseInputResult, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder } from '../trace-helpers';

function parseOps(raw: string): ParseInputResult {
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0 || parts.length > 10) {
    return { ok: false, error: 'Enter 1–10 comma-separated ops (e.g. push:-2, push:0, getMin, pop, top).' };
  }
  let size = 0;
  for (const op of parts) {
    if (op.startsWith('push:')) {
      const val = Number(op.slice(5));
      if (!Number.isInteger(val) || Math.abs(val) > 999) {
        return { ok: false, error: `Invalid push integer in "${op}".` };
      }
      size++;
    } else if (op === 'pop') {
      if (size === 0) return { ok: false, error: 'Cannot pop when stack is empty.' };
      size--;
    } else if (op === 'top' || op === 'getMin') {
      if (size === 0) return { ok: false, error: `Cannot call ${op} when stack is empty.` };
    } else {
      return { ok: false, error: `Unknown op "${op}". Allowed: push:<n>, pop, top, getMin.` };
    }
  }
  return { ok: true, input: { ops: parts } };
}

function generateMinStack(input: Record<string, unknown>, _approach: AlgorithmApproach): AlgorithmTrace {
  const opsList = (input['ops'] as string[]) ?? ['push:-2', 'push:0', 'push:-3', 'getMin', 'pop', 'top', 'getMin'];
  const values: number[] = [];
  const mins: number[] = [];
  const outputs: string[] = [];
  const builder = new TraceBuilder();
  const summary = `ops = [${opsList.join(', ')}]`;
  let count = 0;
  let askedPopQuestion = false;

  builder.push({
    activeLine: 1,
    narration: 'Initialize parallel stacks: values[] and mins[] (each frame snapshots the running minimum).',
    invariant: 'mins.top() is ALWAYS the minimum of every item currently in values[].',
    operationCount: count,
    variables: { op: null, size: 0, currentMin: null },
    state: {
      kind: 'stack-queue',
      inputItems: opsList.map((op, idx) => ({ value: op, index: idx, state: 'pending' })),
      currentIndex: -1,
      stackTitle: 'values Stack',
      stack: [],
      secondaryStack: { title: 'mins Stack', items: [] },
    },
  });

  for (let i = 0; i < opsList.length; i++) {
    count++;
    const op = opsList[i];
    if (op.startsWith('push:')) {
      const x = Number(op.slice(5));
      const prevMin = mins.length > 0 ? mins[mins.length - 1] : null;
      values.push(x);
      const nextMin = mins.length === 0 ? x : Math.min(x, mins[mins.length - 1]);
      mins.push(nextMin);
      builder.push({
        activeLine: 5,
        narration: `push(${x}): push ${x} to values and min(${x}, prevMin) = ${nextMin} to mins.`,
        invariant: 'Both stacks stay the exact same height.',
        operationCount: count,
        variables: { op, pushed: x, size: values.length, currentMin: nextMin },
        prediction:
          values.length === 2
            ? {
                question: `Pushing ${x} while current min is ${prevMin}. What gets pushed onto mins[]?`,
                options: [
                  `Push min(${x}, ${prevMin}) = ${nextMin} so mins[] always matches values[] height`,
                  'Push nothing onto mins[] unless x is strictly smaller',
                  'Overwrite index 0 of mins[]',
                ],
                correctIndex: 0,
                explanation: 'Pushing a snapshot on every push keeps mins[] aligned 1-to-1 with values[], handling duplicate minimums and pops in O(1).',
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
          stackTitle: 'values Stack',
          stack: values.map((v, pos) => ({
            value: String(v),
            state: pos === values.length - 1 ? 'pushing' : 'default',
          })),
          secondaryStack: {
            title: 'mins Stack',
            items: mins.map((m, pos) => ({
              value: String(m),
              state: pos === mins.length - 1 ? 'pushing' : 'default',
            })),
          },
          auxMetrics: [{ label: 'Outputs', value: outputs.join(', ') || '—' }],
        },
      });
    } else if (op === 'pop') {
      const prediction =
        !askedPopQuestion && mins.length >= 2
          ? {
              question: `We are popping ${values[values.length - 1]} from values. What happens to mins[]?`,
              options: [
                `Pop mins[] as well so mins.top() automatically restores ${mins[mins.length - 2]}`,
                'Keep mins[] untouched to remember global minimum forever',
                'Scan values[] in O(n) to recompute the minimum',
              ],
              correctIndex: 0,
              explanation:
                'Because mins[] stores the min at each depth, popping both stacks restores the prior minimum in O(1).',
            }
          : undefined;
      if (prediction) askedPopQuestion = true;

      const popped = values.pop()!;
      mins.pop();
      const currMin = mins.length > 0 ? mins[mins.length - 1] : null;
      builder.push({
        activeLine: 7,
        narration: `pop(): remove ${popped} from values and its paired snapshot from mins. Current min is ${currMin ?? 'none'}.`,
        invariant: 'Popping both stacks keeps historical minimums accurate.',
        operationCount: count,
        variables: { op, popped, size: values.length, currentMin: currMin },
        prediction,
        state: {
          kind: 'stack-queue',
          inputItems: opsList.map((o, idx) => ({
            value: o,
            index: idx,
            state: idx === i ? 'current' : idx < i ? 'processed' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'values Stack',
          stack: values.map((v, pos) => ({
            value: String(v),
            state: pos === values.length - 1 ? 'top' : 'default',
          })),
          secondaryStack: {
            title: 'mins Stack',
            items: mins.map((m, pos) => ({
              value: String(m),
              state: pos === mins.length - 1 ? 'top' : 'default',
            })),
          },
          auxMetrics: [{ label: 'Outputs', value: outputs.join(', ') || '—' }],
        },
      });
    } else if (op === 'top') {
      const val = values[values.length - 1];
      outputs.push(`top=${val}`);
      builder.push({
        activeLine: 9,
        narration: `top() -> ${val} in O(1).`,
        operationCount: count,
        variables: { op, result: val, size: values.length, currentMin: mins[mins.length - 1] },
        state: {
          kind: 'stack-queue',
          inputItems: opsList.map((o, idx) => ({
            value: o,
            index: idx,
            state: idx === i ? 'matched' : idx < i ? 'processed' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'values Stack',
          stack: values.map((v, pos) => ({
            value: String(v),
            state: pos === values.length - 1 ? 'matched' : 'default',
          })),
          secondaryStack: {
            title: 'mins Stack',
            items: mins.map((m, pos) => ({
              value: String(m),
              state: pos === mins.length - 1 ? 'top' : 'default',
            })),
          },
          auxMetrics: [{ label: 'Outputs', value: outputs.join(', '), changed: true }],
        },
      });
    } else {
      const val = mins[mins.length - 1];
      outputs.push(`min=${val}`);
      builder.push({
        activeLine: 10,
        narration: `getMin() -> ${val} directly from mins.top() in O(1)!`,
        operationCount: count,
        variables: { op, result: val, size: values.length, currentMin: val },
        state: {
          kind: 'stack-queue',
          inputItems: opsList.map((o, idx) => ({
            value: o,
            index: idx,
            state: idx === i ? 'matched' : idx < i ? 'processed' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'values Stack',
          stack: values.map((v, pos) => ({
            value: String(v),
            state: pos === values.length - 1 ? 'top' : 'default',
          })),
          secondaryStack: {
            title: 'mins Stack',
            items: mins.map((m, pos) => ({
              value: String(m),
              state: pos === mins.length - 1 ? 'pushing' : 'default',
            })),
          },
          auxMetrics: [{ label: 'Outputs', value: outputs.join(', '), changed: true }],
        },
      });
    }
  }

  return builder.build('min-stack', 'optimal', summary, outputs.join(', ') || 'completed');
}

export const MIN_STACK_TRACE: TraceRegistration = {
  generate: generateMinStack,
  formatInput: (input) => ((input['ops'] as string[]) ?? []).join(', '),
  parseInput: parseOps,
  inputHint: 'Format: "push:-2, push:0, push:-3, getMin, pop, top, getMin"',
};
