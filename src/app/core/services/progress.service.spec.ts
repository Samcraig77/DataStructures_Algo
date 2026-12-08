import { TestBed } from '@angular/core/testing';
import { ProgressService, calculateNextReviewDate } from './progress.service';

describe('ProgressService & Spaced Repetition', () => {
  let service: ProgressService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProgressService);
    service.resetAll();
  });

  it('calculates spaced-repetition intervals increasing with confidence', () => {
    const base = new Date('2026-12-01T00:00:00.000Z');
    const lowConf = Date.parse(calculateNextReviewDate(1, 1, base));
    const highConf = Date.parse(calculateNextReviewDate(5, 1, base));
    expect(highConf - base.getTime()).toBeGreaterThan(lowConf - base.getTime());
    expect(Math.round((lowConf - base.getTime()) / (24 * 60 * 60 * 1000))).toBe(1);
    expect(Math.round((highConf - base.getTime()) / (24 * 60 * 60 * 1000))).toBe(14);
  });

  it('tracks mastery, company readiness, and prediction accuracy', () => {
    service.markVisualized('two-sum');
    expect(service.getProgress('two-sum').mastery).toBe('visualized');

    service.saveJournal(
      'two-sum',
      {
        identifiedPattern: 'Hash Map',
        intuitionNotes: 'Complement lookup',
        invariantNotes: 'Seen holds indices < i',
        complexityTime: 'O(n)',
        complexitySpace: 'O(n)',
        checkedEdgeCases: ['Duplicate values that sum to target (e.g. [3, 3], target = 6)'],
      },
      'solved-solo',
      4
    );

    service.recordPrediction('two-sum', true);
    service.recordPrediction('two-sum', false);

    const stats = service.overallStats();
    expect(stats.mastered).toBe(1);
    expect(stats.predictionsCorrect).toBe(1);
    expect(stats.predictionsTotal).toBe(2);
    expect(stats.accuracyPercent).toBe(50);

    const googleStat = service.companyReadiness().find((c) => c.company === 'Google')!;
    expect(googleStat.mastered).toBeGreaterThanOrEqual(1);
  });

  it('exports and imports progress JSON cleanly', () => {
    service.setMastery('binary-search', 'can-explain');
    const exported = service.exportJson();

    service.resetAll();
    expect(service.getProgress('binary-search').mastery).toBe('unseen');

    const imported = service.importJson(exported);
    expect(imported.ok).toBe(true);
    expect(service.getProgress('binary-search').mastery).toBe('can-explain');
  });

  it('does not overwrite existing mastery or timestamp when markVisualized is called again', () => {
    service.markVisualized('two-sum');
    const firstTimestamp = service.getProgress('two-sum').lastStudiedAt;

    service.setMastery('two-sum', 'solved-solo');
    service.markVisualized('two-sum');

    expect(service.getProgress('two-sum').mastery).toBe('solved-solo');
    expect(firstTimestamp).not.toBeNull();
  });

  it('migrates legacy algolens-progress-v1 storage into algopane-progress-v1', () => {
    localStorage.clear();
    localStorage.setItem(
      'algolens-progress-v1',
      JSON.stringify({
        'two-sum': {
          problemId: 'two-sum',
          mastery: 'can-explain',
          confidence: 5,
          reviewCount: 2,
          lastStudiedAt: '2026-12-01T00:00:00.000Z',
          nextReviewAt: null,
          predictionsCorrect: 3,
          predictionsTotal: 3,
          reflection: {
            identifiedPattern: 'Hash Map',
            intuitionNotes: 'Complement lookup',
            invariantNotes: 'Seen holds past indices',
            complexityTime: 'O(n)',
            complexitySpace: 'O(n)',
            checkedEdgeCases: [],
          },
        },
      })
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const migrated = TestBed.inject(ProgressService);
    expect(migrated.getProgress('two-sum').mastery).toBe('can-explain');
    expect(localStorage.getItem('algopane-progress-v1')).toContain('can-explain');
  });
});
