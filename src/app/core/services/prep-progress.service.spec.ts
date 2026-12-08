import { TestBed } from '@angular/core/testing';
import { PrepProgressService } from './prep-progress.service';

describe('PrepProgressService (Behavioral & System Design)', () => {
  let service: PrepProgressService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(PrepProgressService);
    service.resetAll(true);
  });

  it('seeds 2 sample STAR-L stories and supports saving, linking, and deleting stories', () => {
    expect(service.stories().length).toBe(2);

    const added = service.saveStory({
      id: 'story-custom',
      title: 'Resolved Flaky CI Integration Suite',
      projectContext: 'Internship',
      themes: ['Ownership', 'Dive Deep'],
      situation: 'CI failed randomly on 15% of PRs.',
      task: 'Find root cause and stabilize pipeline.',
      action: 'I isolated shared port conflicts and gave each test worker an ephemeral port.',
      result: 'CI flake rate dropped from 15% to 0%.',
      learning: 'Always isolate test state.',
    });

    expect(service.stories().length).toBe(3);
    service.updateBehavioralProgress('amz-ownership', {
      linkedStoryId: added.id,
      status: 'practiced',
    });
    expect(service.getBehavioralProgress('amz-ownership').status).toBe('practiced');
    expect(service.behavioralStats().practicedCount).toBe(1);

    service.deleteStory(added.id);
    expect(service.stories().length).toBe(2);
    expect(service.getBehavioralProgress('amz-ownership').linkedStoryId).toBeNull();
  });

  it('marks system design topics explored idempotently and tracks predictions & export/import', () => {
    service.markSystemDesignExplored('url-shortener');
    expect(service.getSystemDesignProgress('url-shortener').mastery).toBe('explored');

    service.saveSystemDesignProgress('url-shortener', 'interview-ready', 'Use 302 + Redis', [
      'Estimated read/write QPS and Base62 keyspace (62^7)',
    ]);
    service.markSystemDesignExplored('url-shortener');
    expect(service.getSystemDesignProgress('url-shortener').mastery).toBe('interview-ready');

    service.recordSystemDesignPrediction('url-shortener', true);
    service.recordSystemDesignPrediction('url-shortener', false);
    expect(service.systemDesignStats().predictionsCorrect).toBe(1);
    expect(service.systemDesignStats().predictionsTotal).toBe(2);
    expect(service.systemDesignStats().readyCount).toBe(1);

    const exported = service.exportState();
    service.resetAll(false);
    expect(service.stories().length).toBe(0);
    expect(service.getSystemDesignProgress('url-shortener').mastery).toBe('unseen');

    expect(service.importState(exported)).toBe(true);
    expect(service.stories().length).toBe(2);
    expect(service.getSystemDesignProgress('url-shortener').mastery).toBe('interview-ready');
  });

  it('migrates legacy algolens-prep-v1 storage into algopane-prep-v1', () => {
    localStorage.clear();
    localStorage.setItem(
      'algolens-prep-v1',
      JSON.stringify({
        stories: [],
        behavioralProgress: {
          'amz-ownership': {
            questionId: 'amz-ownership',
            linkedStoryId: null,
            status: 'ready',
            notes: 'Migrated',
            lastPracticedAt: null,
          },
        },
        systemDesignProgress: {},
      })
    );

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const migrated = TestBed.inject(PrepProgressService);
    expect(migrated.getBehavioralProgress('amz-ownership').status).toBe('ready');
    expect(localStorage.getItem('algopane-prep-v1')).toContain('Migrated');
  });
});
