import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayOnly } from '../trace-helpers';

function generateDailyTemperatures(input: Record<string, unknown>, approach: AlgorithmApproach): AlgorithmTrace {
  const temps = (input['temperatures'] as number[]) ?? [73, 74, 75, 71, 69, 72, 76, 73];
  const builder = new TraceBuilder();
  const summary = `temperatures = [${temps.join(', ')}]`;

  if (approach === 'brute') {
    const ans = new Array<number>(temps.length).fill(0);
    let ops = 0;
    for (let i = 0; i < temps.length; i++) {
      for (let j = i + 1; j < temps.length; j++) {
        ops++;
        const warmer = temps[j] > temps[i];
        if (warmer) ans[i] = j - i;
        builder.push({
          activeLine: warmer ? 5 : 4,
          narration: warmer
            ? `Day ${j} (${temps[j]}) > day ${i} (${temps[i]}) -> wait = ${j - i} days.`
            : `Day ${j} (${temps[j]}) <= day ${i} (${temps[i]}), keep scanning.`,
          invariant: 'Brute force scans forward from each day i.',
          operationCount: ops,
          variables: { i, j, 'temps[i]': temps[i], 'temps[j]': temps[j], wait: ans[i] },
          state: {
            kind: 'stack-queue',
            inputItems: temps.map((t, idx) => ({
              value: t,
              index: idx,
              state: idx === i || idx === j ? 'current' : idx < i ? 'processed' : 'pending',
            })),
            currentIndex: i,
            stackTitle: 'Brute Scan (No Stack)',
            stack: [],
            outputItems: ans.map((v, idx) => ({ index: idx, value: v, highlight: warmer && idx === i })),
          },
        });
        if (warmer) break;
      }
    }
    return builder.build('daily-temperatures', 'brute', summary, `[${ans.join(', ')}]`);
  }

  const ans = new Array<number>(temps.length).fill(0);
  const stack: number[] = [];
  let ops = 0;
  let askedCascadePrediction = false;

  builder.push({
    activeLine: 1,
    narration: 'Initialize ans with 0s and an empty monotonic decreasing stack of unresolved day indices.',
    invariant: 'Temperatures of indices in stack strictly/monotonically decrease from bottom to top.',
    operationCount: ops,
    variables: { i: null, stackSize: 0 },
    state: {
      kind: 'stack-queue',
      inputItems: temps.map((t, idx) => ({ value: t, index: idx, state: 'pending' })),
      currentIndex: -1,
      stackTitle: 'Waiting Days (idx:temp)',
      stack: [],
      outputItems: ans.map((v, idx) => ({ index: idx, value: v })),
    },
  });

  for (let i = 0; i < temps.length; i++) {
    ops++;
    while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
      ops++;
      const topIdx = stack[stack.length - 1];
      const prediction =
        !askedCascadePrediction && stack.length >= 2
          ? {
              question: `Day ${i} (${temps[i]}°) is warmer than stack top day ${topIdx} (${temps[topIdx]}°). What happens next?`,
              options: [
                `Pop day ${topIdx}, record ans[${topIdx}] = ${i - topIdx}, and keep checking older waiting days`,
                `Push day ${i} on top without popping`,
                `Pop all days and set ans[${i}] = 1`,
              ],
              correctIndex: 0,
              explanation: `Day ${i} resolves every cooler waiting day on top of the stack until the stack is empty or >= ${temps[i]}°.`,
            }
          : undefined;
      if (prediction) askedCascadePrediction = true;

      const prev = stack.pop()!;
      ans[prev] = i - prev;

      builder.push({
        activeLine: 5,
        narration: `Day ${i} (${temps[i]}°) > waiting day ${prev} (${temps[prev]}°)! Pop day ${prev} and set ans[${prev}] = ${i} - ${prev} = ${ans[prev]}.`,
        invariant: 'Each popped day just found its NEXT warmer day.',
        operationCount: ops,
        variables: { i, 'temps[i]': temps[i], poppedDay: prev, wait: ans[prev], stackSize: stack.length },
        prediction,
        state: {
          kind: 'stack-queue',
          inputItems: temps.map((t, idx) => ({
            value: t,
            index: idx,
            state: idx === i ? 'current' : idx === prev ? 'matched' : idx < i ? 'processed' : 'pending',
          })),
          currentIndex: i,
          stackTitle: 'Waiting Days (idx:temp)',
          stack: stack.map((idx, pos) => ({
            value: `${temps[idx]}°`,
            label: `d${idx}`,
            state: pos === stack.length - 1 ? 'top' : 'default',
          })),
          outputItems: ans.map((v, idx) => ({
            index: idx,
            value: v,
            highlight: idx === prev,
          })),
        },
      });
    }

    stack.push(i);
    builder.push({
      activeLine: 7,
      narration: `Push day ${i} (${temps[i]}°) onto stack to wait for a warmer future day.`,
      invariant: 'Stack remains monotonic non-increasing from bottom to top.',
      operationCount: ops,
      variables: { i, 'temps[i]': temps[i], stackSize: stack.length },
      prediction:
        i === 0
          ? {
              question: `Day 0 (${temps[0]}°) goes on the stack. Why push the INDEX (${i}) instead of just ${temps[0]}°?`,
              options: [
                'So when a warmer day j arrives, we can compute the wait distance j - i and write ans[i]',
                'Because stacks cannot store numbers larger than 50',
                'To sort the temperatures array in place',
              ],
              correctIndex: 0,
              explanation: 'Storing the index i gives us BOTH temps[i] for comparison AND the exact position to fill ans[i] = j - i.',
            }
          : undefined,
      state: {
        kind: 'stack-queue',
        inputItems: temps.map((t, idx) => ({
          value: t,
          index: idx,
          state: idx === i ? 'current' : idx < i ? 'processed' : 'pending',
        })),
        currentIndex: i,
        stackTitle: 'Waiting Days (idx:temp)',
        stack: stack.map((idx, pos) => ({
          value: `${temps[idx]}°`,
          label: `d${idx}`,
          state: pos === stack.length - 1 ? 'pushing' : 'default',
        })),
        outputItems: ans.map((v, idx) => ({ index: idx, value: v })),
      },
    });
  }

  builder.push({
    activeLine: 9,
    narration: `Done! Any days still on stack have no warmer future day so their answer stays 0. Output: [${ans.join(', ')}].`,
    operationCount: ops,
    variables: { i: temps.length, stackSize: stack.length },
    state: {
      kind: 'stack-queue',
      inputItems: temps.map((t, idx) => ({ value: t, index: idx, state: 'processed' })),
      currentIndex: temps.length,
      stackTitle: 'Unresolved Days',
      stack: stack.map((idx) => ({ value: `${temps[idx]}°`, label: `d${idx}`, state: 'default' })),
      outputItems: ans.map((v, idx) => ({ index: idx, value: v, highlight: v > 0 })),
      resultBanner: `Output: [${ans.join(', ')}]`,
    },
  });

  return builder.build('daily-temperatures', 'optimal', summary, `[${ans.join(', ')}]`);
}

export const DAILY_TEMPS_TRACE: TraceRegistration = {
  generate: generateDailyTemperatures,
  formatInput: (input) => ((input['temperatures'] as number[]) ?? []).join(', '),
  parseInput: (raw) => parseArrayOnly(raw, 'temperatures', 1, 12, true),
  inputHint: 'Format: "73, 74, 75, 71, 69, 72, 76, 73" (1–12 temperatures)',
};
