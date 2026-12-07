import { Injectable, computed, signal } from '@angular/core';
import { CURATED_PROBLEMS } from '../data/problems.data';
import { Company, DsaPattern, Problem } from '../models/problem.model';

@Injectable({ providedIn: 'root' })
export class ProblemBankService {
  readonly problems = signal<Problem[]>(CURATED_PROBLEMS).asReadonly();

  readonly companies: Company[] = ['Google', 'Microsoft', 'Amazon'];

  readonly patterns: DsaPattern[] = Array.from(
    new Set(CURATED_PROBLEMS.map((p) => p.pattern))
  );

  readonly totalCount = computed(() => this.problems().length);
  readonly visualizerReadyCount = computed(
    () => this.problems().filter((p) => p.visualizerReady).length
  );

  private readonly byIdMap = new Map(CURATED_PROBLEMS.map((p) => [p.id, p]));

  getById(id: string): Problem | undefined {
    return this.byIdMap.get(id);
  }
}
