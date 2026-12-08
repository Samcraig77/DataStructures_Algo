import { Injectable, computed, signal, untracked } from '@angular/core';
import {
  BehavioralQuestionProgress,
  BehavioralTheme,
  STAR_THEMES,
  StarStory,
} from '../models/behavioral.model';
import { SystemDesignMastery, SystemDesignProgress } from '../models/system-design.model';

export const BEHAVIORAL_TOTAL = 18;
export const SYSTEM_DESIGN_TOTAL = 8;

const PREP_STORAGE_KEY = 'algopane-prep-v1';
const LEGACY_PREP_STORAGE_KEY = 'algolens-prep-v1';

export interface PrepPersistedState {
  stories: StarStory[];
  behavioralProgress: Record<string, BehavioralQuestionProgress>;
  systemDesignProgress: Record<string, SystemDesignProgress>;
}

const SAMPLE_STORIES: StarStory[] = [
  {
    id: 'sample-api-latency',
    title: 'Cut Checkout Endpoint p95 Latency by 62%',
    projectContext: 'Summer Internship — E-Commerce Backend',
    themes: ['Dive Deep', 'Ownership', 'Customer Obsession'],
    situation:
      'During peak traffic tests, our order summary API timed out for ~4% of cart loads, frustrating beta users.',
    task: 'I volunteered to profile the endpoint and bring p95 response time below 250ms before launch week.',
    action:
      'I traced the request path using query logs, discovered an N+1 SQL query loop fetching product tax rules per cart item, replaced it with a single batched IN-query plus a 5-minute in-memory cache, and added an integration benchmark test.',
    result:
      'p95 latency dropped from 640ms to 240ms (62% faster) and timeouts fell to 0% in load testing.',
    learning:
      'Next time I will enable query-count assertions in CI early so N+1 regressions get caught in PR review rather than load testing.',
    isSample: true,
    updatedAt: '2026-12-01T12:00:00.000Z',
  },
  {
    id: 'sample-capstone-scope',
    title: 'Aligned Capstone Team on MVP Cut After Late Spec Change',
    projectContext: 'Senior Capstone — Study Planner App',
    themes: ['Ambiguity', 'Disagreement & Feedback', 'Delivery & Prioritization'],
    situation:
      'Two weeks before demo day, our faculty sponsor asked for calendar sync while two teammates wanted to build a custom notification engine first.',
    task: 'As the frontend lead, I needed to resolve the disagreement without missing our hard demo deadline.',
    action:
      'I listed both features with effort estimates and sponsor impact in a shared doc, proposed shipping Google Calendar export + browser reminders for v1 while deferring email workers, and paired with the backend teammate to ship the API contract first.',
    result:
      'We delivered 100% of core sponsor requirements two days early and earned top marks for reliability.',
    learning:
      'Writing trade-offs down with concrete hour estimates turns subjective debates into quick objective decisions.',
    isSample: true,
    updatedAt: '2026-12-01T12:00:00.000Z',
  },
];

export function createDefaultBehavioralProgress(questionId: string): BehavioralQuestionProgress {
  return {
    questionId,
    linkedStoryId: null,
    status: 'not-started',
    checkedRubric: [],
    lastPracticedAt: null,
  };
}

export function createDefaultSystemDesignProgress(topicId: string): SystemDesignProgress {
  return {
    topicId,
    mastery: 'unseen',
    notes: '',
    checkedItems: [],
    predictionsCorrect: 0,
    predictionsTotal: 0,
    lastStudiedAt: null,
  };
}

@Injectable({ providedIn: 'root' })
export class PrepProgressService {
  private readonly state = signal<PrepPersistedState>(this.loadFromStorage());

  readonly stories = computed<StarStory[]>(() => this.state().stories);

  readonly themeCoverage = computed(() => {
    const storyList = this.state().stories;
    return STAR_THEMES.map((theme) => ({
      theme,
      count: storyList.filter((s) => s.themes.includes(theme)).length,
    }));
  });

  readonly behavioralStats = computed(() => {
    const current = this.state();
    const entries = Object.values(current.behavioralProgress);
    const linkedCount = entries.filter((e) => e.status === 'story-linked' || e.status === 'practiced').length;
    const practicedCount = entries.filter((e) => e.status === 'practiced').length;
    const coveredThemes = new Set<BehavioralTheme>();
    for (const story of current.stories) {
      for (const theme of story.themes) coveredThemes.add(theme);
    }
    return {
      total: BEHAVIORAL_TOTAL,
      linkedCount,
      practicedCount,
      storyCount: current.stories.length,
      coveredThemesCount: coveredThemes.size,
      totalThemesCount: STAR_THEMES.length,
    };
  });

  readonly systemDesignStats = computed(() => {
    const entries = Object.values(this.state().systemDesignProgress);
    let exploredCount = 0;
    let readyCount = 0;
    let predictionsCorrect = 0;
    let predictionsTotal = 0;

    for (const item of entries) {
      if (item.mastery !== 'unseen') exploredCount++;
      if (item.mastery === 'can-sketch' || item.mastery === 'interview-ready') readyCount++;
      predictionsCorrect += item.predictionsCorrect;
      predictionsTotal += item.predictionsTotal;
    }

    return {
      total: SYSTEM_DESIGN_TOTAL,
      exploredCount,
      readyCount,
      predictionsCorrect,
      predictionsTotal,
    };
  });

  saveStory(story: Omit<StarStory, 'updatedAt'> & { updatedAt?: string }): StarStory {
    const current = untracked(() => this.state());
    const saved: StarStory = {
      ...story,
      themes: [...story.themes],
      updatedAt: new Date().toISOString(),
    };
    const exists = current.stories.some((s) => s.id === saved.id);
    const stories = exists
      ? current.stories.map((s) => (s.id === saved.id ? saved : s))
      : [saved, ...current.stories];

    this.commit({ ...current, stories });
    return saved;
  }

  deleteStory(storyId: string): void {
    const current = untracked(() => this.state());
    const stories = current.stories.filter((s) => s.id !== storyId);
    const behavioralProgress: Record<string, BehavioralQuestionProgress> = {};
    for (const [qId, prog] of Object.entries(current.behavioralProgress)) {
      if (prog.linkedStoryId === storyId) {
        behavioralProgress[qId] = {
          ...prog,
          linkedStoryId: null,
          status: prog.status === 'story-linked' ? 'not-started' : prog.status,
        };
      } else {
        behavioralProgress[qId] = prog;
      }
    }
    this.commit({ ...current, stories, behavioralProgress });
  }

  getBehavioralProgress(questionId: string): BehavioralQuestionProgress {
    return this.state().behavioralProgress[questionId] ?? createDefaultBehavioralProgress(questionId);
  }

  updateBehavioralProgress(
    questionId: string,
    patch: Partial<Omit<BehavioralQuestionProgress, 'questionId'>>
  ): void {
    const current = untracked(() => this.state());
    const prev = current.behavioralProgress[questionId] ?? createDefaultBehavioralProgress(questionId);
    const nextEntry: BehavioralQuestionProgress = {
      ...prev,
      ...patch,
      questionId,
      checkedRubric: patch.checkedRubric ? [...patch.checkedRubric] : [...prev.checkedRubric],
    };
    this.commit({
      ...current,
      behavioralProgress: {
        ...current.behavioralProgress,
        [questionId]: nextEntry,
      },
    });
  }

  getSystemDesignProgress(topicId: string): SystemDesignProgress {
    return this.state().systemDesignProgress[topicId] ?? createDefaultSystemDesignProgress(topicId);
  }

  markSystemDesignExplored(topicId: string): void {
    const current = untracked(() => this.state());
    const prev = current.systemDesignProgress[topicId] ?? createDefaultSystemDesignProgress(topicId);
    if (prev.mastery !== 'unseen') {
      return;
    }
    this.commit({
      ...current,
      systemDesignProgress: {
        ...current.systemDesignProgress,
        [topicId]: {
          ...prev,
          mastery: 'explored',
          lastStudiedAt: new Date().toISOString(),
        },
      },
    });
  }

  saveSystemDesignProgress(
    topicId: string,
    mastery: SystemDesignMastery,
    notes: string,
    checkedItems: string[]
  ): SystemDesignProgress {
    const current = untracked(() => this.state());
    const prev = current.systemDesignProgress[topicId] ?? createDefaultSystemDesignProgress(topicId);
    const updated: SystemDesignProgress = {
      ...prev,
      mastery: mastery === 'unseen' ? 'explored' : mastery,
      notes,
      checkedItems: [...checkedItems],
      lastStudiedAt: new Date().toISOString(),
    };
    this.commit({
      ...current,
      systemDesignProgress: {
        ...current.systemDesignProgress,
        [topicId]: updated,
      },
    });
    return updated;
  }

  recordSystemDesignPrediction(topicId: string, isCorrect: boolean): void {
    const current = untracked(() => this.state());
    const prev = current.systemDesignProgress[topicId] ?? createDefaultSystemDesignProgress(topicId);
    this.commit({
      ...current,
      systemDesignProgress: {
        ...current.systemDesignProgress,
        [topicId]: {
          ...prev,
          predictionsCorrect: prev.predictionsCorrect + (isCorrect ? 1 : 0),
          predictionsTotal: prev.predictionsTotal + 1,
        },
      },
    });
  }

  exportState(): PrepPersistedState {
    const current = untracked(() => this.state());
    return {
      stories: current.stories.map((s) => ({ ...s, themes: [...s.themes] })),
      behavioralProgress: { ...current.behavioralProgress },
      systemDesignProgress: { ...current.systemDesignProgress },
    };
  }

  importState(data: Partial<PrepPersistedState> | undefined): boolean {
    if (!data || typeof data !== 'object') return false;
    const stories = Array.isArray(data.stories)
      ? data.stories.map((s) => ({
          ...s,
          themes: Array.isArray(s.themes) ? [...s.themes] : [],
        }))
      : [];
    const behavioralProgress =
      data.behavioralProgress && typeof data.behavioralProgress === 'object'
        ? { ...data.behavioralProgress }
        : {};
    const systemDesignProgress =
      data.systemDesignProgress && typeof data.systemDesignProgress === 'object'
        ? { ...data.systemDesignProgress }
        : {};

    this.commit({ stories, behavioralProgress, systemDesignProgress });
    return true;
  }

  resetAll(withSamples = false): void {
    this.commit({
      stories: withSamples ? SAMPLE_STORIES.map((s) => ({ ...s, themes: [...s.themes] })) : [],
      behavioralProgress: {},
      systemDesignProgress: {},
    });
  }

  private commit(next: PrepPersistedState): void {
    this.state.set(next);
    this.saveToStorage(next);
  }

  private loadFromStorage(): PrepPersistedState {
    try {
      let raw = localStorage.getItem(PREP_STORAGE_KEY);
      let migrated = false;
      if (!raw) {
        raw = localStorage.getItem(LEGACY_PREP_STORAGE_KEY);
        migrated = Boolean(raw);
      }
      if (!raw) {
        return {
          stories: SAMPLE_STORIES.map((s) => ({ ...s, themes: [...s.themes] })),
          behavioralProgress: {},
          systemDesignProgress: {},
        };
      }
      const parsed = JSON.parse(raw) as Partial<PrepPersistedState>;
      const next: PrepPersistedState = {
        stories: Array.isArray(parsed.stories) ? parsed.stories : [],
        behavioralProgress:
          parsed.behavioralProgress && typeof parsed.behavioralProgress === 'object'
            ? parsed.behavioralProgress
            : {},
        systemDesignProgress:
          parsed.systemDesignProgress && typeof parsed.systemDesignProgress === 'object'
            ? parsed.systemDesignProgress
            : {},
      };
      if (migrated) {
        this.saveToStorage(next);
      }
      return next;
    } catch {
      return {
        stories: SAMPLE_STORIES.map((s) => ({ ...s, themes: [...s.themes] })),
        behavioralProgress: {},
        systemDesignProgress: {},
      };
    }
  }

  private saveToStorage(data: PrepPersistedState): void {
    try {
      localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage restrictions gracefully.
    }
  }
}
