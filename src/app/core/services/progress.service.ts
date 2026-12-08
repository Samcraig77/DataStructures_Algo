import { Injectable, computed, inject, signal, untracked } from '@angular/core';
import { Company, DsaPattern, Problem } from '../models/problem.model';
import {
  MasteryLevel,
  ProblemProgress,
  StudyExportPayload,
  UnderstandingReflection,
} from '../models/progress.model';
import { ProblemBankService } from './problem-bank.service';

const PROGRESS_STORAGE_KEY = 'algopane-progress-v1';
const LEGACY_PROGRESS_STORAGE_KEY = 'algolens-progress-v1';

const EMPTY_REFLECTION: UnderstandingReflection = {
  identifiedPattern: '',
  intuitionNotes: '',
  invariantNotes: '',
  complexityTime: '',
  complexitySpace: '',
  checkedEdgeCases: [],
};

export function createDefaultProgress(problemId: string): ProblemProgress {
  return {
    problemId,
    mastery: 'unseen',
    confidence: null,
    reviewCount: 0,
    lastStudiedAt: null,
    nextReviewAt: null,
    predictionsCorrect: 0,
    predictionsTotal: 0,
    reflection: { ...EMPTY_REFLECTION, checkedEdgeCases: [] },
  };
}

export function calculateNextReviewDate(
  confidence: 1 | 2 | 3 | 4 | 5,
  reviewCount: number,
  fromDate: Date = new Date()
): string {
  const baseDays: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 1,
    2: 2,
    3: 4,
    4: 7,
    5: 14,
  };
  const multiplier = Math.min(2, 1 + Math.max(0, reviewCount - 1) * 0.25);
  const days = Math.min(30, Math.round(baseDays[confidence] * multiplier));
  const next = new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

export interface CompanyReadinessStat {
  company: Company;
  total: number;
  started: number;
  mastered: number;
  percentStarted: number;
  percentMastered: number;
}

export interface PatternStat {
  pattern: DsaPattern;
  total: number;
  started: number;
  mastered: number;
}

export interface DueReviewItem {
  problem: Problem;
  progress: ProblemProgress;
}

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly bank = inject(ProblemBankService);

  private readonly progressMap = signal<Record<string, ProblemProgress>>(this.loadFromStorage());

  readonly interviewMode = signal<boolean>(false);

  readonly companyReadiness = computed<CompanyReadinessStat[]>(() => {
    const problems = this.bank.problems();
    const map = this.progressMap();

    return this.bank.companies.map((company) => {
      const matching = problems.filter((p) => p.companies.includes(company));
      let started = 0;
      let mastered = 0;
      for (const p of matching) {
        const m = map[p.id]?.mastery ?? 'unseen';
        if (m !== 'unseen') started++;
        if (m === 'solved-solo' || m === 'can-explain') mastered++;
      }
      const total = matching.length;
      return {
        company,
        total,
        started,
        mastered,
        percentStarted: total > 0 ? Math.round((started / total) * 100) : 0,
        percentMastered: total > 0 ? Math.round((mastered / total) * 100) : 0,
      };
    });
  });

  readonly patternStats = computed<PatternStat[]>(() => {
    const problems = this.bank.problems();
    const map = this.progressMap();
    return this.bank.patterns.map((pattern) => {
      const matching = problems.filter((p) => p.pattern === pattern);
      let started = 0;
      let mastered = 0;
      for (const p of matching) {
        const m = map[p.id]?.mastery ?? 'unseen';
        if (m !== 'unseen') started++;
        if (m === 'solved-solo' || m === 'can-explain') mastered++;
      }
      return { pattern, total: matching.length, started, mastered };
    });
  });

  readonly dueForReview = computed<DueReviewItem[]>(() => {
    const problems = this.bank.problems();
    const map = this.progressMap();
    const nowMs = Date.now();
    const items: DueReviewItem[] = [];

    for (const problem of problems) {
      const progress = map[problem.id];
      if (!progress?.nextReviewAt) continue;
      const dueMs = Date.parse(progress.nextReviewAt);
      if (!Number.isNaN(dueMs) && dueMs <= nowMs) {
        items.push({ problem, progress });
      }
    }

    return items.sort(
      (a, b) => Date.parse(a.progress.nextReviewAt!) - Date.parse(b.progress.nextReviewAt!)
    );
  });

  readonly overallStats = computed(() => {
    const problems = this.bank.problems();
    const map = this.progressMap();
    let visualized = 0;
    let mastered = 0;
    let predictionsCorrect = 0;
    let predictionsTotal = 0;

    for (const problem of problems) {
      const p = map[problem.id];
      if (!p) continue;
      if (p.mastery !== 'unseen') visualized++;
      if (p.mastery === 'solved-solo' || p.mastery === 'can-explain') mastered++;
      predictionsCorrect += p.predictionsCorrect;
      predictionsTotal += p.predictionsTotal;
    }

    return {
      total: problems.length,
      visualized,
      mastered,
      predictionsCorrect,
      predictionsTotal,
      accuracyPercent:
        predictionsTotal > 0 ? Math.round((predictionsCorrect / predictionsTotal) * 100) : null,
      dueCount: this.dueForReview().length,
    };
  });

  getProgress(problemId: string): ProblemProgress {
    return this.progressMap()[problemId] ?? createDefaultProgress(problemId);
  }

  toggleInterviewMode(): void {
    this.interviewMode.update((v) => !v);
  }

  markVisualized(problemId: string): void {
    const current = this.getSnapshot(problemId);
    if (current.mastery !== 'unseen') {
      return;
    }
    const now = new Date().toISOString();
    this.upsert(problemId, {
      ...current,
      mastery: 'visualized',
      lastStudiedAt: now,
    });
  }

  setMastery(problemId: string, mastery: MasteryLevel): void {
    const current = this.getSnapshot(problemId);
    const now = new Date().toISOString();
    this.upsert(problemId, {
      ...current,
      mastery,
      lastStudiedAt: now,
    });
  }

  saveJournal(
    problemId: string,
    reflection: UnderstandingReflection,
    mastery: MasteryLevel,
    confidence: 1 | 2 | 3 | 4 | 5 | null,
    now: Date = new Date()
  ): ProblemProgress {
    const current = this.getSnapshot(problemId);
    const nextReviewCount = current.reviewCount + 1;
    const nextReviewAt = confidence
      ? calculateNextReviewDate(confidence, nextReviewCount, now)
      : current.nextReviewAt;

    const updated: ProblemProgress = {
      ...current,
      mastery: mastery === 'unseen' ? 'guided' : mastery,
      confidence,
      reviewCount: nextReviewCount,
      lastStudiedAt: now.toISOString(),
      nextReviewAt,
      reflection: {
        ...reflection,
        checkedEdgeCases: [...reflection.checkedEdgeCases],
      },
    };
    this.upsert(problemId, updated);
    return updated;
  }

  recordPrediction(problemId: string, isCorrect: boolean): void {
    const current = this.getSnapshot(problemId);
    this.upsert(problemId, {
      ...current,
      predictionsCorrect: current.predictionsCorrect + (isCorrect ? 1 : 0),
      predictionsTotal: current.predictionsTotal + 1,
    });
  }

  exportJson(): string {
    const payload: StudyExportPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      progress: this.progressMap(),
    };
    return JSON.stringify(payload, null, 2);
  }

  importJson(raw: string): { ok: true; count: number } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(raw) as Partial<StudyExportPayload>;
      if (parsed.version !== 1 || !parsed.progress || typeof parsed.progress !== 'object') {
        return { ok: false, error: 'Invalid backup format. Expected AlgoPane v1 JSON export.' };
      }

      const next: Record<string, ProblemProgress> = {};
      let count = 0;
      for (const [id, entry] of Object.entries(parsed.progress)) {
        if (!this.bank.getById(id) || !entry || typeof entry !== 'object') continue;
        const base = createDefaultProgress(id);
        next[id] = {
          ...base,
          ...entry,
          problemId: id,
          reflection: {
            ...base.reflection,
            ...(entry.reflection ?? {}),
            checkedEdgeCases: Array.isArray(entry.reflection?.checkedEdgeCases)
              ? [...entry.reflection.checkedEdgeCases]
              : [],
          },
        };
        count++;
      }

      this.progressMap.set(next);
      this.saveToStorage(next);
      return { ok: true, count };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  }

  resetAll(): void {
    this.progressMap.set({});
    this.saveToStorage({});
  }

  private getSnapshot(problemId: string): ProblemProgress {
    return untracked(() => this.progressMap()[problemId]) ?? createDefaultProgress(problemId);
  }

  private upsert(problemId: string, entry: ProblemProgress): void {
    const updated = { ...untracked(() => this.progressMap()), [problemId]: entry };
    this.progressMap.set(updated);
    this.saveToStorage(updated);
  }

  private loadFromStorage(): Record<string, ProblemProgress> {
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, ProblemProgress>;
        return parsed && typeof parsed === 'object' ? parsed : {};
      }
      const legacyRaw = localStorage.getItem(LEGACY_PROGRESS_STORAGE_KEY);
      if (!legacyRaw) return {};
      const parsedLegacy = JSON.parse(legacyRaw) as Record<string, ProblemProgress>;
      if (parsedLegacy && typeof parsedLegacy === 'object') {
        this.saveToStorage(parsedLegacy);
        return parsedLegacy;
      }
      return {};
    } catch {
      return {};
    }
  }

  private saveToStorage(data: Record<string, ProblemProgress>): void {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota/private-mode storage restrictions gracefully.
    }
  }
}
