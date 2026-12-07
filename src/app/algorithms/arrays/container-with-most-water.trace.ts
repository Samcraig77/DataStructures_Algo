import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayOnly } from '../trace-helpers';

function generateContainerWater(input: Record<string, unknown>, approach: AlgorithmApproach): AlgorithmTrace {
  const h = (input['height'] as number[]) ?? [1, 8, 6, 2, 5, 4, 8, 3, 7];
  const builder = new TraceBuilder();
  const summary = `height = [${h.join(', ')}]`;

  if (approach === 'brute') {
    let best = 0;
    let ops = 0;
    for (let i = 0; i < h.length; i++) {
      for (let j = i + 1; j < h.length; j++) {
        ops++;
        const area = Math.min(h[i], h[j]) * (j - i);
        if (area > best) best = area;
        builder.push({
          activeLine: 5,
          narration: `Pair (${i}, ${j}): min(${h[i]}, ${h[j]}) * ${j - i} = ${area}. Best = ${best}.`,
          invariant: 'Evaluates every possible pair of vertical lines.',
          operationCount: ops,
          variables: { i, j, area, best },
          state: {
            kind: 'array-pointers',
            items: h.map((v, idx) => ({
              value: v,
              state: idx === i || idx === j ? 'comparing' : 'default',
            })),
            pointers: [
              { name: 'i', index: i, color: 'indigo' },
              { name: 'j', index: j, color: 'amber' },
            ],
            window: { start: i, end: j, label: `area=${area}` },
            auxMetrics: [
              { label: 'Current Area', value: String(area), changed: true },
              { label: 'Best Area', value: String(best) },
            ],
          },
        });
      }
    }
    return builder.build('container-with-most-water', 'brute', summary, String(best));
  }

  let l = 0;
  let r = h.length - 1;
  let best = 0;
  let bestL = 0;
  let bestR = r;
  let ops = 0;

  builder.push({
    activeLine: 1,
    narration: `Start with the widest possible container: L = 0, R = ${r}.`,
    invariant: 'Moving the taller wall can only shrink width without raising height.',
    operationCount: ops,
    variables: { l, r, best },
    state: {
      kind: 'array-pointers',
      items: h.map((v, idx) => ({ value: v, state: idx === l || idx === r ? 'active' : 'default' })),
      pointers: [
        { name: 'L', index: l, color: 'indigo' },
        { name: 'R', index: r, color: 'amber' },
      ],
      auxMetrics: [{ label: 'Best Area', value: '0' }],
    },
  });

  while (l < r) {
    ops++;
    const width = r - l;
    const minH = Math.min(h[l], h[r]);
    const area = minH * width;
    const improved = area > best;
    if (improved) {
      best = area;
      bestL = l;
      bestR = r;
    }

    const moveLeft = h[l] <= h[r];
    const prediction =
      ops === 1
        ? {
            question: `h[L]=${h[l]} and h[R]=${h[r]}. Which pointer should move inward next?`,
            options: [
              moveLeft ? `Move L++ because h[L] (${h[l]}) is the bottleneck` : `Move R-- because h[R] (${h[r]}) is the bottleneck`,
              moveLeft ? 'Move R-- because it is taller' : 'Move L++ because it is taller',
              'Move both pointers together',
            ],
            correctIndex: 0,
            explanation:
              'The shorter wall caps the water height. Keeping it while narrowing width can never beat the current area.',
          }
        : ops === 2
          ? {
              question: `We computed area = ${area} (best = ${best}). Why do we keep moving the shorter pointer even if area improved?`,
              options: [
                'An even narrower pair with much taller walls could beat the current best',
                'Because the first improved area is always wrong',
                'Because we only care about the center pair',
              ],
              correctIndex: 0,
              explanation: 'Width decreases by 1, but a much taller inner wall can still produce a larger area — so we scan until L meets R.',
            }
          : undefined;

    builder.push({
      activeLine: moveLeft ? 6 : 8,
      narration: `Container [${l}..${r}]: min(${h[l]}, ${h[r]}) * ${width} = ${area}${improved ? ' (NEW BEST!)' : ''}. Move ${moveLeft ? `L++ (h[L]=${h[l]} <= h[R]=${h[r]})` : `R-- (h[R]=${h[r]} < h[L]=${h[l]})`}.`,
      invariant: 'Discard the shorter wall since it cannot form a larger container with any inner wall.',
      operationCount: ops,
      variables: { l, r, 'h[l]': h[l], 'h[r]': h[r], area, best },
      prediction,
      state: {
        kind: 'array-pointers',
        items: h.map((v, idx) => ({
          value: v,
          state:
            idx === l || idx === r
              ? improved
                ? 'best'
                : 'comparing'
              : idx > l && idx < r
                ? 'default'
                : 'discarded',
        })),
        pointers: [
          { name: 'L', index: l, color: 'indigo' },
          { name: 'R', index: r, color: 'amber' },
        ],
        window: { start: l, end: r, label: `${minH} x ${width} = ${area}` },
        auxMetrics: [
          { label: 'Current Area', value: String(area), changed: true },
          { label: 'Best Area', value: String(best), changed: improved },
        ],
      },
    });

    if (moveLeft) l++;
    else r--;
  }

  builder.push({
    activeLine: 9,
    narration: `Pointers met! Maximum container area is ${best} between indices ${bestL} and ${bestR}.`,
    operationCount: ops,
    variables: { l, r, best },
    state: {
      kind: 'array-pointers',
      items: h.map((v, idx) => ({
        value: v,
        state: idx === bestL || idx === bestR ? 'found' : 'discarded',
      })),
      pointers: [
        { name: 'bestL', index: bestL, color: 'emerald' },
        { name: 'bestR', index: bestR, color: 'emerald' },
      ],
      window: { start: bestL, end: bestR, label: `best = ${best}` },
      auxMetrics: [{ label: 'Best Area', value: String(best) }],
      resultBanner: `Output: ${best}`,
    },
  });

  return builder.build('container-with-most-water', 'optimal', summary, String(best));
}

export const CONTAINER_WATER_TRACE: TraceRegistration = {
  generate: generateContainerWater,
  formatInput: (input) => ((input['height'] as number[]) ?? []).join(', '),
  parseInput: (raw) => parseArrayOnly(raw, 'height', 2, 14, true),
  inputHint: 'Format: "1, 8, 6, 2, 5, 4, 8, 3, 7" (2–14 non-negative integers)',
};
