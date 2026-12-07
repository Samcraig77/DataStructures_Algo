import { TestBed } from '@angular/core/testing';
import { CURATED_PROBLEMS } from '../../../core/data/problems.data';
import { ALGORITHM_GUIDES } from '../../foundations/foundations-algo.data';
import { DATA_STRUCTURE_GUIDES } from '../../foundations/foundations-ds.data';
import { CodeRunnerService } from './code-runner.service';
import { getPracticeChallenge, PRACTICE_CHALLENGES } from './practice-challenges.data';

describe('Practice Lab & CodeRunnerService', () => {
  let runner: CodeRunnerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    runner = TestBed.inject(CodeRunnerService);
  });

  it('provides a complete practice challenge for all 36 curated problems', () => {
    expect(PRACTICE_CHALLENGES.length).toBe(CURATED_PROBLEMS.length);

    const dsIds = new Set(DATA_STRUCTURE_GUIDES.map((g) => g.id));
    const algoIds = new Set(ALGORITHM_GUIDES.map((g) => g.id));

    for (const problem of CURATED_PROBLEMS) {
      const ch = getPracticeChallenge(problem.id);
      expect(ch, `Missing PracticeChallenge for ${problem.id}`).toBeDefined();
      expect(ch!.entryName.length).toBeGreaterThan(0);
      expect(ch!.testCases.length).toBeGreaterThanOrEqual(3);
      expect(dsIds.has(ch!.relatedDsGuideId), `Invalid DS guide ID on ${problem.id}`).toBe(true);
      expect(algoIds.has(ch!.relatedAlgoGuideId), `Invalid Algo guide ID on ${problem.id}`).toBe(
        true
      );

      for (const lang of ['javascript', 'typescript', 'python'] as const) {
        expect(ch!.starterBlank[lang].trim().length, `Empty starterBlank.${lang} on ${problem.id}`).toBeGreaterThan(0);
        expect(ch!.starterGuided[lang].trim().length, `Empty starterGuided.${lang} on ${problem.id}`).toBeGreaterThan(0);
        expect(ch!.referenceSolution[lang].trim().length, `Empty referenceSolution.${lang} on ${problem.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('passes 100% of test cases for every single JavaScript reference solution across all 36 problems', async () => {
    for (const challenge of PRACTICE_CHALLENGES) {
      const result = await runner.runJavaScript(
        challenge.referenceSolution.javascript,
        challenge,
        { forceSync: true }
      );
      expect(
        result.compileError,
        `Compile error in ${challenge.problemId}: ${result.compileError}`
      ).toBeUndefined();
      expect(
        result.ok,
        `Failed ${challenge.problemId}: ${JSON.stringify(result.results.filter((r) => !r.passed))}`
      ).toBe(true);
      expect(result.passedCount).toBe(result.totalCount);
    }
  });

  it('reports compile errors, wrong answers, missing entries, deep-clone violations, and cycles safely', async () => {
    const twoSum = getPracticeChallenge('two-sum')!;

    const syntaxErr = await runner.runJavaScript('function twoSum( { broken', twoSum, {
      forceSync: true,
    });
    expect(syntaxErr.ok).toBe(false);
    expect(syntaxErr.compileError).toBeTruthy();

    const missingFn = await runner.runJavaScript('function wrongName() { return []; }', twoSum, {
      forceSync: true,
    });
    expect(missingFn.ok).toBe(false);
    expect(missingFn.compileError).toContain('twoSum');

    const wrongAns = await runner.runJavaScript(
      'function twoSum() { console.log("debug"); return [-1, -1]; }',
      twoSum,
      { forceSync: true }
    );
    expect(wrongAns.ok).toBe(false);
    expect(wrongAns.passedCount).toBe(0);
    expect(wrongAns.logs).toContain('"debug"');

    const cloneGraph = getPracticeChallenge('clone-graph')!;
    const shallowGraph = await runner.runJavaScript(
      'function cloneGraph(node) { return node; }',
      cloneGraph,
      { forceSync: true }
    );
    expect(shallowGraph.ok).toBe(false);
    expect(shallowGraph.results[0].error).toContain('shares original GraphNode references');

    const reverseList = getPracticeChallenge('reverse-linked-list')!;
    const cyclicReturn = await runner.runJavaScript(
      'function reverseList(head) { const a = new ListNode(1); a.next = a; return a; }',
      reverseList,
      { forceSync: true }
    );
    expect(cyclicReturn.ok).toBe(false);
    expect(cyclicReturn.results[0].error).toContain('cycle');
  });
});
