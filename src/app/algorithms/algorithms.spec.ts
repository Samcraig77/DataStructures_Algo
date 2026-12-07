import { CURATED_PROBLEMS } from '../core/data/problems.data';
import { getTraceRegistration } from './trace-registry';

const EXPECTED_STANDARD_OUTPUTS: Record<string, string> = {
  // Phase 3
  'two-sum': '[0, 1]',
  'best-time-to-buy-sell-stock': '5',
  'valid-palindrome': 'true',
  'container-with-most-water': '49',
  'longest-substring-without-repeating': '3',
  'binary-search': '4',
  'search-rotated-sorted-array': '4',
  'maximum-subarray': '6',
  'valid-parentheses': 'true',
  'daily-temperatures': '[1, 1, 4, 2, 1, 1, 0, 0]',
  'min-stack': 'min=-3, top=0, min=-2',
  'implement-queue-using-stacks': 'peek=1, pop=1, pop=2, empty=false',
  // Phase 4
  'reverse-linked-list': '[5, 4, 3, 2, 1]',
  'merge-two-sorted-lists': '[1, 1, 2, 3, 4, 4]',
  'linked-list-cycle': 'true',
  'remove-nth-node-from-end': '[1, 2, 3, 5]',
  'invert-binary-tree': '[4, 7, 2, 9, 6, 3, 1]',
  'max-depth-binary-tree': '3',
  'binary-tree-level-order': '[[3],[9,20],[15,7]]',
  'validate-bst': 'true',
  'lca-of-bst': '6',
  'kth-largest-element': '5',
  'top-k-frequent-elements': '[1, 2]',
  'number-of-islands': '3',
  'flood-fill': '[[2,2,2],[2,2,0],[2,0,1]]',
  'rotting-oranges': '4',
  'course-schedule': 'true',
  'clone-graph': '[[2,4],[1,3],[2,4],[1,3]]',
  'word-search': 'true',
  'climbing-stairs': '8',
  'house-robber': '12',
  'coin-change': '3',
  'unique-paths': '10',
  'longest-common-subsequence': '3',
  'merge-intervals': '[[1,6],[8,10],[15,18]]',
  'insert-interval': '[[1,2],[3,10],[12,16]]',
};

describe('All 36 Trace Generators, Python Alignment & Predictions', () => {
  it('marks all 36 curated problems as visualizerReady and registered', () => {
    expect(CURATED_PROBLEMS.length).toBe(36);
    for (const problem of CURATED_PROBLEMS) {
      expect(problem.visualizerReady).toBe(true);
      expect(problem.presets.length).toBeGreaterThanOrEqual(3);
      expect(getTraceRegistration(problem.id)).toBeDefined();
    }
  });

  for (const problem of CURATED_PROBLEMS) {
    describe(problem.id, () => {
      const reg = getTraceRegistration(problem.id)!;

      it('has aligned line counts across pseudocode, typescript, javascript, and python', () => {
        const pseudoOpt = problem.code.pseudocode?.optimal.length ?? 0;
        const tsOpt = problem.code.typescript?.optimal.length ?? 0;
        const jsOpt = problem.code.javascript?.optimal.length ?? 0;
        const pyOpt = problem.code.python?.optimal.length ?? 0;

        expect(pseudoOpt).toBeGreaterThan(0);
        expect(tsOpt).toBe(pseudoOpt);
        expect(jsOpt).toBe(pseudoOpt);
        expect(pyOpt).toBe(pseudoOpt);

        if (problem.hasBruteTrace) {
          const pseudoBrute = problem.code.pseudocode?.brute?.length ?? 0;
          const tsBrute = problem.code.typescript?.brute?.length ?? 0;
          const jsBrute = problem.code.javascript?.brute?.length ?? 0;
          const pyBrute = problem.code.python?.brute?.length ?? 0;
          expect(pseudoBrute).toBeGreaterThan(0);
          expect(tsBrute).toBe(pseudoBrute);
          expect(jsBrute).toBe(pseudoBrute);
          expect(pyBrute).toBe(pseudoBrute);
        }
      });

      it('generates valid optimal traces and >= 2 predictions on the standard preset', () => {
        const maxLines = problem.code.pseudocode!.optimal.length;

        problem.presets.forEach((preset, idx) => {
          const trace = reg.generate(preset.input, 'optimal');
          expect(trace.steps.length).toBeGreaterThan(0);

          if (idx === 0 && EXPECTED_STANDARD_OUTPUTS[problem.id]) {
            expect(trace.finalOutput).toBe(EXPECTED_STANDARD_OUTPUTS[problem.id]);
          }

          let predictionCount = 0;
          for (const step of trace.steps) {
            expect(step.activeLine).toBeGreaterThanOrEqual(1);
            expect(step.activeLine).toBeLessThanOrEqual(maxLines);

            if (step.prediction) {
              predictionCount++;
              expect(step.prediction.options.length).toBeGreaterThanOrEqual(2);
              expect(step.prediction.correctIndex).toBeGreaterThanOrEqual(0);
              expect(step.prediction.correctIndex).toBeLessThan(step.prediction.options.length);
            }
          }

          if (idx === 0) {
            expect(predictionCount).toBeGreaterThanOrEqual(2);
          }
        });
      });

      if (problem.hasBruteTrace) {
        it('produces matching finalOutput between brute and optimal across all presets', () => {
          const maxBruteLines = problem.code.pseudocode!.brute!.length;
          for (const preset of problem.presets) {
            const optTrace = reg.generate(preset.input, 'optimal');
            const bruteTrace = reg.generate(preset.input, 'brute');
            expect(bruteTrace.steps.length).toBeGreaterThan(0);
            expect(bruteTrace.finalOutput).toBe(optTrace.finalOutput);

            for (const step of bruteTrace.steps) {
              expect(step.activeLine).toBeGreaterThanOrEqual(1);
              expect(step.activeLine).toBeLessThanOrEqual(maxBruteLines);
            }
          }
        });
      }

      it('round-trips preset inputs via formatInput and parseInput and rejects empty input', () => {
        const formatted = reg.formatInput(problem.presets[0].input);
        const parsed = reg.parseInput(formatted);
        expect(parsed.ok).toBe(true);

        const emptyResult = reg.parseInput('');
        expect(emptyResult.ok).toBe(false);
      });
    });
  }
});
