import { AlgorithmApproach, AlgorithmTrace, TraceRegistration } from '../../core/models/trace.model';
import { TraceBuilder, parseArrayOnly } from '../trace-helpers';

function generateStock(input: Record<string, unknown>, approach: AlgorithmApproach): AlgorithmTrace {
  const prices = (input['prices'] as number[]) ?? [7, 1, 5, 3, 6, 4];
  const builder = new TraceBuilder();
  const summary = `prices = [${prices.join(', ')}]`;

  if (approach === 'brute') {
    let best = 0;
    let ops = 0;
    for (let i = 0; i < prices.length; i++) {
      for (let j = i + 1; j < prices.length; j++) {
        ops++;
        const profit = prices[j] - prices[i];
        if (profit > best) best = profit;
        builder.push({
          activeLine: profit > best ? 5 : 4,
          narration: `Buy day ${i} (${prices[i]}), sell day ${j} (${prices[j]}) -> profit = ${profit}. Best so far = ${best}.`,
          invariant: 'Tests every pair (buy i, sell j) with j > i.',
          operationCount: ops,
          variables: { i, j, profit, best },
          state: {
            kind: 'array-pointers',
            items: prices.map((v, idx) => ({
              value: v,
              state: idx === i || idx === j ? 'comparing' : 'default',
            })),
            pointers: [
              { name: 'buy', index: i, color: 'emerald' },
              { name: 'sell', index: j, color: 'amber' },
            ],
            auxMetrics: [
              { label: 'Current Profit', value: String(profit), changed: true },
              { label: 'Best Profit', value: String(best) },
            ],
          },
        });
      }
    }
    return builder.build('best-time-to-buy-sell-stock', 'brute', summary, String(best));
  }

  let buy = 0;
  let best = 0;
  let bestBuy = 0;
  let bestSell = 0;
  let ops = 0;
  let askedDropPrediction = false;
  let askedProfitPrediction = false;

  builder.push({
    activeLine: 1,
    narration: `Start with buy = day 0 (price ${prices[0]}) and best profit = 0.`,
    invariant: 'buy always tracks the lowest price seen strictly before sell.',
    operationCount: ops,
    variables: { buy, sell: 0, best },
    prediction: {
      question: 'We start with buy = day 0 and best = 0. Why initialize best to 0 instead of -Infinity?',
      options: [
        'Because if prices only fall, the best legal action is doing 0 transactions (profit 0)',
        'Because stock prices can never be negative',
        'Because buy and sell must happen on the same day',
      ],
      correctIndex: 0,
      explanation: 'You are never forced to make a losing trade — doing no transaction guarantees at least 0 profit.',
    },
    state: {
      kind: 'array-pointers',
      items: prices.map((v, idx) => ({ value: v, state: idx === 0 ? 'active' : 'default' })),
      pointers: [{ name: 'buy', index: 0, color: 'emerald' }],
      auxMetrics: [{ label: 'Best Profit', value: '0' }],
    },
  });

  for (let sell = 1; sell < prices.length; sell++) {
    ops++;
    const lowerFound = prices[sell] < prices[buy];
    const profit = prices[sell] - prices[buy];

    let prediction;
    if (lowerFound && !askedDropPrediction) {
      askedDropPrediction = true;
      prediction = {
        question: `prices[${sell}] = ${prices[sell]} is cheaper than current buy price ${prices[buy]}. What should happen to buy?`,
        options: [
          `Move buy = ${sell} because ${prices[sell]} beats ${prices[buy]} for all future sells`,
          'Keep buy at the old index in case it drops later',
          'Reset best profit back to 0',
        ],
        correctIndex: 0,
        explanation: `Any future sell day gets strictly higher profit by buying at ${prices[sell]} instead of ${prices[buy]}.`,
      };
    } else if (!lowerFound && !askedProfitPrediction) {
      askedProfitPrediction = true;
      prediction = {
        question: `prices[${sell}] = ${prices[sell]} >= buy price ${prices[buy]}. What do we update?`,
        options: [
          `Evaluate profit (${profit}) and update best = max(best, ${profit}) while keeping buy = ${buy}`,
          `Move buy = ${sell} anyway`,
          'Stop scanning because we found a profitable day',
        ],
        correctIndex: 0,
        explanation: `Keeping the cheaper buy day ${buy} lets us compare today's profit (${profit}) and still check even higher future peaks.`,
      };
    }

    if (lowerFound) {
      const oldBuy = buy;
      buy = sell;
      builder.push({
        activeLine: 4,
        narration: `Day ${sell} price ${prices[sell]} < day ${oldBuy} price ${prices[oldBuy]}. Update buy = ${sell}!`,
        invariant: 'New minimum price becomes the optimal buy candidate going forward.',
        operationCount: ops,
        variables: { buy, sell, 'prices[buy]': prices[buy], 'prices[sell]': prices[sell], best },
        prediction,
        state: {
          kind: 'array-pointers',
          items: prices.map((v, idx) => ({
            value: v,
            state: idx === buy ? 'active' : idx < buy ? 'discarded' : 'default',
          })),
          pointers: [{ name: 'buy=sell', index: sell, color: 'emerald' }],
          auxMetrics: [
            { label: 'Lowest Buy', value: String(prices[buy]), changed: true },
            { label: 'Best Profit', value: String(best) },
          ],
        },
      });
    } else {
      const improved = profit > best;
      if (improved) {
        best = profit;
        bestBuy = buy;
        bestSell = sell;
      }
      builder.push({
        activeLine: 6,
        narration: improved
          ? `Sell on day ${sell} (${prices[sell]}) vs buy day ${buy} (${prices[buy]}) gives profit ${profit} — NEW BEST!`
          : `Sell on day ${sell} (${prices[sell]}) vs buy day ${buy} (${prices[buy]}) gives profit ${profit} (best stays ${best}).`,
        invariant: 'Window [buy..sell] evaluates max profit ending at sell.',
        operationCount: ops,
        variables: { buy, sell, profit, best },
        prediction,
        state: {
          kind: 'array-pointers',
          items: prices.map((v, idx) => ({
            value: v,
            state:
              idx >= buy && idx <= sell
                ? improved && (idx === buy || idx === sell)
                  ? 'best'
                  : 'in-window'
                : 'default',
          })),
          pointers: [
            { name: 'buy', index: buy, color: 'emerald' },
            { name: 'sell', index: sell, color: 'indigo' },
          ],
          window: { start: buy, end: sell, label: `profit = ${profit}` },
          auxMetrics: [
            { label: 'Lowest Buy', value: String(prices[buy]) },
            { label: 'Current Profit', value: String(profit), changed: true },
            { label: 'Best Profit', value: String(best), changed: improved },
          ],
        },
      });
    }
  }

  builder.push({
    activeLine: 8,
    narration: best > 0
      ? `Finished scan! Maximum profit is ${best} (buy day ${bestBuy} at ${prices[bestBuy]}, sell day ${bestSell} at ${prices[bestSell]}).`
      : 'Finished scan! Prices never rose after any buy day, so maximum profit is 0.',
    operationCount: ops,
    variables: { buy, sell: prices.length, best },
    state: {
      kind: 'array-pointers',
      items: prices.map((v, idx) => ({
        value: v,
        state: best > 0 && (idx === bestBuy || idx === bestSell) ? 'found' : 'default',
      })),
      pointers: best > 0
        ? [
            { name: 'bestBuy', index: bestBuy, color: 'emerald' },
            { name: 'bestSell', index: bestSell, color: 'indigo' },
          ]
        : [],
      auxMetrics: [{ label: 'Best Profit', value: String(best) }],
      resultBanner: `Output: ${best}`,
    },
  });

  return builder.build('best-time-to-buy-sell-stock', 'optimal', summary, String(best));
}

export const BEST_TIME_STOCK_TRACE: TraceRegistration = {
  generate: generateStock,
  formatInput: (input) => ((input['prices'] as number[]) ?? []).join(', '),
  parseInput: (raw) => parseArrayOnly(raw, 'prices', 1, 14, true),
  inputHint: 'Format: "7, 1, 5, 3, 6, 4" (1–14 non-negative integers)',
};
