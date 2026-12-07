import { BEHAVIORAL_QUESTIONS, COMPANY_BEHAVIORAL_PLAYBOOKS } from '../behavioral/behavioral.data';
import { SYSTEM_BUILDING_BLOCKS, SYSTEM_DESIGN_TOPICS } from './system-design.data';

describe('Behavioral & System Design Curated Datasets', () => {
  it('provides 18 behavioral questions (6 per company) and 3 company playbooks', () => {
    expect(BEHAVIORAL_QUESTIONS.length).toBe(18);
    expect(COMPANY_BEHAVIORAL_PLAYBOOKS.length).toBe(3);

    const ids = new Set(BEHAVIORAL_QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(18);

    expect(BEHAVIORAL_QUESTIONS.filter((q) => q.company === 'Amazon').length).toBe(6);
    expect(BEHAVIORAL_QUESTIONS.filter((q) => q.company === 'Google').length).toBe(6);
    expect(BEHAVIORAL_QUESTIONS.filter((q) => q.company === 'Microsoft').length).toBe(6);

    for (const q of BEHAVIORAL_QUESTIONS) {
      expect(q.followUps.length).toBeGreaterThanOrEqual(3);
      expect(q.strongSignals.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('provides 8 valid multi-stage System Design topics and 6 building blocks', () => {
    expect(SYSTEM_DESIGN_TOPICS.length).toBe(8);
    expect(SYSTEM_BUILDING_BLOCKS.length).toBe(6);

    for (const topic of SYSTEM_DESIGN_TOPICS) {
      expect(topic.stages.length).toBe(3);
      expect(topic.stages.map((s) => s.id)).toEqual(['mvp', 'growth', 'scale']);
      expect(topic.apiEndpoints.length).toBeGreaterThan(0);
      expect(topic.dataModel.length).toBeGreaterThan(0);
      expect(topic.tradeOffs.length).toBeGreaterThan(0);
      expect(topic.checklist.length).toBeGreaterThanOrEqual(4);

      let predictionCount = 0;

      for (const stage of topic.stages) {
        const nodeIds = new Set(stage.nodes.map((n) => n.id));
        const edgeIds = new Set(stage.edges.map((e) => e.id));

        expect(stage.nodes.length).toBeGreaterThan(0);
        expect(stage.flowSteps.length).toBeGreaterThan(0);

        for (const edge of stage.edges) {
          expect(nodeIds.has(edge.from)).toBe(true);
          expect(nodeIds.has(edge.to)).toBe(true);
        }

        for (const step of stage.flowSteps) {
          for (const nid of step.activeNodeIds) {
            expect(nodeIds.has(nid)).toBe(true);
          }
          for (const eid of step.activeEdgeIds) {
            expect(edgeIds.has(eid)).toBe(true);
          }
          if (step.prediction) {
            predictionCount++;
            expect(step.prediction.options.length).toBeGreaterThanOrEqual(2);
            expect(step.prediction.correctIndex).toBeGreaterThanOrEqual(0);
            expect(step.prediction.correctIndex).toBeLessThan(step.prediction.options.length);
          }
        }
      }

      expect(predictionCount).toBeGreaterThanOrEqual(2);
    }
  });
});
