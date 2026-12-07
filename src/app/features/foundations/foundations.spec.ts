import { CURATED_PROBLEMS } from '../../core/data/problems.data';
import { ALGORITHM_GUIDES } from './foundations-algo.data';
import { DATA_STRUCTURE_GUIDES } from './foundations-ds.data';

describe('Foundations Data Integrity', () => {
  it('defines 8 unique Data Structure guides with TS, JS, Python code and valid problem links', () => {
    expect(DATA_STRUCTURE_GUIDES.length).toBe(8);
    const ids = new Set(DATA_STRUCTURE_GUIDES.map((d) => d.id));
    expect(ids.size).toBe(8);

    const problemIds = new Set(CURATED_PROBLEMS.map((p) => p.id));

    for (const guide of DATA_STRUCTURE_GUIDES) {
      expect(guide.definition.trim().length).toBeGreaterThan(20);
      expect(guide.howToCreateSteps.length).toBeGreaterThanOrEqual(3);
      expect(guide.whenToUse.length).toBeGreaterThanOrEqual(2);
      expect(guide.code.typescript.trim().length).toBeGreaterThan(20);
      expect(guide.code.javascript.trim().length).toBeGreaterThan(20);
      expect(guide.code.python.trim().length).toBeGreaterThan(20);

      for (const pid of guide.relatedProblemIds) {
        expect(problemIds.has(pid), `Unknown problem ID ${pid} in DS guide ${guide.id}`).toBe(true);
      }
    }
  });

  it('defines 10 unique Algorithm guides with DS creation explanations and valid problem links', () => {
    expect(ALGORITHM_GUIDES.length).toBe(10);
    const ids = new Set(ALGORITHM_GUIDES.map((a) => a.id));
    expect(ids.size).toBe(10);

    const problemIds = new Set(CURATED_PROBLEMS.map((p) => p.id));

    for (const algo of ALGORITHM_GUIDES) {
      expect(algo.definition.trim().length).toBeGreaterThan(20);
      expect(algo.dataStructureCreation.trim().length).toBeGreaterThan(20);
      expect(algo.recognitionCues.length).toBeGreaterThanOrEqual(2);
      expect(algo.code.typescript.trim().length).toBeGreaterThan(20);
      expect(algo.code.javascript.trim().length).toBeGreaterThan(20);
      expect(algo.code.python.trim().length).toBeGreaterThan(20);

      for (const pid of algo.relatedProblemIds) {
        expect(problemIds.has(pid), `Unknown problem ID ${pid} in Algo guide ${algo.id}`).toBe(
          true
        );
      }
    }
  });
});
