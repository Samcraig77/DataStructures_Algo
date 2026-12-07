import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Company, Difficulty, DsaPattern } from '../../core/models/problem.model';
import { MASTERY_LABELS, MasteryLevel } from '../../core/models/progress.model';
import { ProblemBankService } from '../../core/services/problem-bank.service';
import { ProgressService } from '../../core/services/progress.service';
import {
  CompanyBadgeComponent,
  DifficultyBadgeComponent,
  MasteryBadgeComponent,
} from '../../shared/badges';

@Component({
  selector: 'app-problem-explorer',
  imports: [
    FormsModule,
    RouterLink,
    CompanyBadgeComponent,
    DifficultyBadgeComponent,
    MasteryBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="main-content" tabindex="-1" class="text-2xl font-extrabold tracking-tight text-ink">
            Problem Explorer
          </h1>
          <p class="mt-1 text-sm text-ink-secondary">
            {{ bank.totalCount() }} curated Google, Microsoft & Amazon problems ({{ bank.visualizerReadyCount() }} with live interactive trace visualizers).
          </p>
        </div>

        <button
          type="button"
          (click)="clearFilters()"
          class="rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:border-border-strong hover:text-ink"
        >
          Reset Filters
        </button>
      </div>

      <!-- Filters -->
      <section
        aria-label="Filter problems"
        class="grid gap-4 rounded-xl border border-border-subtle bg-surface p-4 md:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <label for="filter-search" class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Search
          </label>
          <input
            id="filter-search"
            type="search"
            [ngModel]="searchText()"
            (ngModelChange)="searchText.set($event)"
            placeholder="e.g., Two Sum, Window, Stack..."
            class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
          />
        </div>

        <div>
          <label for="filter-pattern" class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Pattern
          </label>
          <select
            id="filter-pattern"
            [ngModel]="selectedPattern()"
            (ngModelChange)="selectedPattern.set($event)"
            class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
          >
            <option value="ALL">All Patterns</option>
            @for (pat of bank.patterns; track pat) {
              <option [value]="pat">{{ pat }}</option>
            }
          </select>
        </div>

        <div>
          <label for="filter-mastery" class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Mastery
          </label>
          <select
            id="filter-mastery"
            [ngModel]="selectedMastery()"
            (ngModelChange)="selectedMastery.set($event)"
            class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
          >
            <option value="ALL">All Mastery Stages</option>
            @for (lvl of masteryLevels; track lvl) {
              <option [value]="lvl">{{ masteryLabels[lvl] }}</option>
            }
          </select>
        </div>

        <div class="flex flex-col justify-between gap-2">
          <div>
            <span class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Company
            </span>
            <div class="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Company filter">
              @for (comp of companyOptions; track comp) {
                <button
                  type="button"
                  (click)="selectedCompany.set(comp)"
                  [attr.aria-pressed]="selectedCompany() === comp"
                  class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition"
                  [class]="
                    selectedCompany() === comp
                      ? 'border-accent bg-accent text-white'
                      : 'border-border-subtle bg-muted text-ink-secondary hover:border-border-strong'
                  "
                >
                  {{ comp === 'ALL' ? 'All' : comp }}
                </button>
              }
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1" role="group" aria-label="Difficulty filter">
              @for (diff of difficultyOptions; track diff) {
                <button
                  type="button"
                  (click)="selectedDifficulty.set(diff)"
                  [attr.aria-pressed]="selectedDifficulty() === diff"
                  class="rounded-md border px-2 py-0.5 text-xs font-semibold"
                  [class]="
                    selectedDifficulty() === diff
                      ? 'border-accent bg-accent-soft text-accent-ink'
                      : 'border-border-subtle bg-muted text-ink-muted'
                  "
                >
                  {{ diff === 'ALL' ? 'Any Diff' : diff }}
                </button>
              }
            </div>

            <label for="filter-viz-only" class="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-secondary">
              <input
                id="filter-viz-only"
                type="checkbox"
                [checked]="visualizerOnly()"
                (change)="visualizerOnly.set($any($event.target).checked)"
                class="h-4 w-4 rounded accent-accent"
              />
              <span>Visualizer Ready</span>
            </label>
          </div>
        </div>
      </section>

      <!-- Responsive Accessible Problems Table -->
      <div
        tabindex="0"
        role="region"
        aria-labelledby="problems-table-caption"
        class="table-wrapper"
      >
        <table
          class="responsive-problems-table"
          style="--col-2: 'Companies'; --col-3: 'Pattern'; --col-4: 'Difficulty'; --col-5: 'Mastery'; --col-6: 'Next Review'; --col-7: 'Action';"
        >
          <caption id="problems-table-caption" class="visually-hidden">
            Curated DSA problems for Google, Microsoft, and Amazon junior developer prep
          </caption>
          <thead>
            <tr>
              <th scope="col" class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Problem ({{ filteredProblems().length }})
              </th>
              <th scope="col" class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Companies
              </th>
              <th scope="col" class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Pattern
              </th>
              <th scope="col" class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Difficulty
              </th>
              <th scope="col" class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Mastery
              </th>
              <th scope="col" class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Next Review
              </th>
              <th scope="col" class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            @if (filteredProblems().length === 0) {
              <tr>
                <td colspan="7" class="py-10 text-center text-sm text-ink-muted">
                  No problems match your active filters.
                </td>
              </tr>
            } @else {
              @for (item of filteredProblems(); track item.id) {
                <tr class="transition hover:bg-muted/40">
                  <th scope="row">
                    <div class="flex flex-wrap items-center gap-2">
                      <a
                        [routerLink]="['/problem', item.id]"
                        class="font-semibold text-ink hover:text-accent hover:underline"
                      >
                        {{ item.title }}
                      </a>
                      @if (item.visualizerReady) {
                        <span
                          class="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-ink"
                        >
                          Interactive
                        </span>
                      } @else {
                        <span
                          class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-ink-muted"
                        >
                          Phase 4 Viz
                        </span>
                      }
                    </div>
                  </th>
                  <td>
                    <div class="flex flex-wrap gap-1">
                      @for (c of item.companies; track c) {
                        <app-company-badge [company]="c" />
                      }
                    </div>
                  </td>
                  <td class="text-xs font-medium text-ink-secondary">
                    {{ progress.interviewMode() ? 'Hidden (Interview Mode)' : item.pattern }}
                  </td>
                  <td>
                    <app-difficulty-badge [difficulty]="item.difficulty" />
                  </td>
                  <td>
                    <app-mastery-badge [mastery]="getMastery(item.id)" />
                  </td>
                  <td class="font-mono text-xs text-ink-muted">
                    {{ formatNextReview(item.id) }}
                  </td>
                  <td>
                    <a
                      [routerLink]="['/problem', item.id]"
                      class="inline-flex min-h-[32px] items-center rounded-lg px-3 py-1 text-xs font-semibold transition"
                      [class]="
                        item.visualizerReady
                          ? 'bg-accent text-white hover:bg-accent-strong'
                          : 'border border-border-subtle bg-muted text-ink hover:border-border-strong'
                      "
                    >
                      {{ item.visualizerReady ? 'Visualize' : 'Study' }}
                    </a>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class ProblemExplorerComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly bank = inject(ProblemBankService);
  protected readonly progress = inject(ProgressService);

  protected readonly companyOptions: ('ALL' | Company)[] = ['ALL', 'Google', 'Microsoft', 'Amazon'];
  protected readonly difficultyOptions: ('ALL' | Difficulty)[] = ['ALL', 'Easy', 'Medium'];
  protected readonly masteryLevels: MasteryLevel[] = [
    'unseen',
    'visualized',
    'guided',
    'solved-solo',
    'can-explain',
  ];
  protected readonly masteryLabels = MASTERY_LABELS;

  private readonly initialCompany = toSignal(
    this.route.queryParamMap.pipe(map((q) => q.get('company'))),
    { initialValue: null }
  );

  protected readonly searchText = signal('');
  protected readonly selectedCompany = signal<'ALL' | Company>('ALL');
  protected readonly selectedPattern = signal<'ALL' | DsaPattern>('ALL');
  protected readonly selectedDifficulty = signal<'ALL' | Difficulty>('ALL');
  protected readonly selectedMastery = signal<'ALL' | MasteryLevel>('ALL');
  protected readonly visualizerOnly = signal(false);

  constructor() {
    const comp = this.initialCompany();
    if (comp === 'Google' || comp === 'Microsoft' || comp === 'Amazon') {
      this.selectedCompany.set(comp);
    }
  }

  protected readonly filteredProblems = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    const company = this.selectedCompany();
    const pattern = this.selectedPattern();
    const diff = this.selectedDifficulty();
    const mastery = this.selectedMastery();
    const vizOnly = this.visualizerOnly();

    return this.bank.problems().filter((p) => {
      if (vizOnly && !p.visualizerReady) return false;
      if (company !== 'ALL' && !p.companies.includes(company)) return false;
      if (pattern !== 'ALL' && p.pattern !== pattern) return false;
      if (diff !== 'ALL' && p.difficulty !== diff) return false;
      if (mastery !== 'ALL' && this.getMastery(p.id) !== mastery) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.pattern.toLowerCase().includes(q) &&
        !p.summary.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  });

  protected getMastery(problemId: string): MasteryLevel {
    return this.progress.getProgress(problemId).mastery;
  }

  protected formatNextReview(problemId: string): string {
    const iso = this.progress.getProgress(problemId).nextReviewAt;
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
        new Date(iso)
      );
    } catch {
      return '—';
    }
  }

  protected clearFilters(): void {
    this.searchText.set('');
    this.selectedCompany.set('ALL');
    this.selectedPattern.set('ALL');
    this.selectedDifficulty.set('ALL');
    this.selectedMastery.set('ALL');
    this.visualizerOnly.set(false);
  }
}
