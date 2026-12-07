import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrepProgressService } from '../../core/services/prep-progress.service';
import { ProblemBankService } from '../../core/services/problem-bank.service';
import { ProgressService } from '../../core/services/progress.service';
import { CompanyBadgeComponent, DifficultyBadgeComponent } from '../../shared/badges';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, CompanyBadgeComponent, DifficultyBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <!-- Hero Banner -->
      <section
        class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-6"
      >
        <div class="max-w-2xl space-y-2">
          <h1 id="main-content" tabindex="-1" class="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Junior SWE Interview Readiness
          </h1>
          <p class="text-sm leading-relaxed text-ink-secondary">
            Build pattern intuition for Google, Microsoft, and Amazon by stepping through live state changes,
            predicting transitions before they happen, and explaining invariants in your own words.
          </p>
        </div>

        <div class="flex flex-wrap gap-2.5">
          <a
            routerLink="/problem/two-sum"
            class="inline-flex min-h-[40px] items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-strong"
          >
            Visualize Two Sum
          </a>
          <a
            routerLink="/problems"
            class="inline-flex min-h-[40px] items-center rounded-xl border border-border-strong bg-muted px-4 py-2 text-sm font-semibold text-ink transition hover:bg-elevated"
          >
            Browse All {{ bank.totalCount() }} Problems
          </a>
        </div>
      </section>

      <!-- KPI Summary -->
      <section aria-label="Study metrics" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-border-subtle bg-surface p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-ink-muted">Mastered</div>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-ink">{{ progress.overallStats().mastered }}</span>
            <span class="text-xs text-ink-muted">/ {{ progress.overallStats().total }}</span>
          </div>
          <p class="mt-1 text-xs text-ink-secondary">Solved Solo or Can Explain</p>
        </div>

        <div class="rounded-xl border border-border-subtle bg-surface p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-ink-muted">Started / Visualized</div>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-3xl font-extrabold text-ink">{{ progress.overallStats().visualized }}</span>
            <span class="text-xs text-ink-muted">/ {{ progress.overallStats().total }}</span>
          </div>
          <p class="mt-1 text-xs text-ink-secondary">Interactive + journal activity</p>
        </div>

        <div class="rounded-xl border border-border-subtle bg-surface p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-ink-muted">Predict Accuracy</div>
          <div class="mt-2 text-3xl font-extrabold text-ink">
            {{
              progress.overallStats().accuracyPercent !== null
                ? progress.overallStats().accuracyPercent + '%'
                : '—'
            }}
          </div>
          <p class="mt-1 text-xs text-ink-secondary">
            {{ progress.overallStats().predictionsCorrect }} /
            {{ progress.overallStats().predictionsTotal }} predictions right
          </p>
        </div>

        <div class="rounded-xl border border-border-subtle bg-surface p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-ink-muted">Due for Review</div>
          <div class="mt-2 text-3xl font-extrabold text-ink">{{ progress.overallStats().dueCount }}</div>
          <p class="mt-1 text-xs text-ink-secondary">Spaced-repetition queue</p>
        </div>
      </section>

      <!-- 3 Interview Prep Pillars -->
      <section aria-labelledby="pillars-heading" class="space-y-3">
        <h2 id="pillars-heading" class="text-lg font-bold text-ink">3 Interview Prep Pillars</h2>
        <div class="grid gap-4 md:grid-cols-3">
          <article class="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-5">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-accent">Pillar 1 · Coding</div>
              <h3 class="mt-1 text-base font-extrabold text-ink">DSA & Algorithms</h3>
              <p class="mt-1 text-xs text-ink-secondary">
                {{ progress.overallStats().mastered }} / {{ progress.overallStats().total }} mastered ·
                Visualizers, Live Code Tests &amp; DS Guides
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <a
                routerLink="/problems"
                class="inline-flex min-h-[36px] flex-1 items-center justify-center rounded-lg bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-strong"
              >
                Open DSA Explorer →
              </a>
              <a
                routerLink="/foundations"
                class="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-border-strong bg-muted px-3 text-xs font-semibold text-ink hover:bg-elevated"
              >
                DS &amp; Algo Guide
              </a>
            </div>
          </article>

          <article class="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-5">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-success">Pillar 2 · Behavioral</div>
              <h3 class="mt-1 text-base font-extrabold text-ink">STAR-L & Leadership</h3>
              <p class="mt-1 text-xs text-ink-secondary">
                {{ prep.behavioralStats().storyCount }} stories ·
                {{ prep.behavioralStats().coveredThemesCount }}/{{ prep.behavioralStats().totalThemesCount }} themes ·
                {{ prep.behavioralStats().practicedCount }}/{{ prep.behavioralStats().total }} practiced
              </p>
            </div>
            <a
              routerLink="/behavioral"
              class="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-border-strong bg-muted px-3 text-xs font-semibold text-ink hover:bg-elevated"
            >
              Practice Behavioral →
            </a>
          </article>

          <article class="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-5">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-warning">Pillar 3 · Architecture</div>
              <h3 class="mt-1 text-base font-extrabold text-ink">System Design</h3>
              <p class="mt-1 text-xs text-ink-secondary">
                {{ prep.systemDesignStats().readyCount }} / {{ prep.systemDesignStats().total }} ready ·
                {{ prep.systemDesignStats().exploredCount }} explored
              </p>
            </div>
            <a
              routerLink="/system-design"
              class="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-border-strong bg-muted px-3 text-xs font-semibold text-ink hover:bg-elevated"
            >
              Open System Design →
            </a>
          </article>
        </div>
      </section>

      <!-- Company Readiness -->
      <section aria-labelledby="company-heading" class="space-y-3">
        <h2 id="company-heading" class="text-lg font-bold text-ink">Company Readiness Breakdown</h2>
        <div class="grid gap-4 md:grid-cols-3">
          @for (stat of progress.companyReadiness(); track stat.company) {
            <article class="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-5">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <app-company-badge [company]="stat.company" />
                  <span class="font-mono text-xs font-semibold text-ink-muted">
                    {{ stat.mastered }} / {{ stat.total }} mastered
                  </span>
                </div>

                <div class="mt-4 space-y-1.5">
                  <div class="flex justify-between text-xs text-ink-secondary">
                    <span>Mastery</span>
                    <span class="font-mono font-semibold">{{ stat.percentMastered }}%</span>
                  </div>
                  <div class="h-2.5 overflow-hidden rounded-full bg-muted">
                    <div
                      class="h-full rounded-full bg-success transition-all"
                      [style.width.%]="stat.percentMastered"
                    ></div>
                  </div>
                  <div class="flex justify-between text-[11px] text-ink-muted">
                    <span>Started: {{ stat.started }} / {{ stat.total }}</span>
                    <span>{{ stat.percentStarted }}%</span>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap gap-1.5">
                <a
                  [routerLink]="['/problems']"
                  [queryParams]="{ company: stat.company }"
                  class="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-lg border border-border-subtle bg-muted px-2.5 text-xs font-semibold text-ink hover:border-border-strong"
                >
                  DSA
                </a>
                <a
                  [routerLink]="['/behavioral']"
                  [queryParams]="{ company: stat.company }"
                  class="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-lg border border-border-subtle bg-muted px-2.5 text-xs font-semibold text-ink hover:border-border-strong"
                >
                  Behavioral
                </a>
                <a
                  [routerLink]="['/system-design']"
                  [queryParams]="{ company: stat.company }"
                  class="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-lg border border-border-subtle bg-muted px-2.5 text-xs font-semibold text-ink hover:border-border-strong"
                >
                  Sys Design
                </a>
              </div>
            </article>
          }
        </div>
      </section>

      <!-- Due for Review + Recommended Interactive Visualizers -->
      <div class="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="due-heading" class="rounded-xl border border-border-subtle bg-surface p-5 space-y-3">
          <h2 id="due-heading" class="text-base font-bold text-ink">Due for Spaced Review</h2>
          @if (progress.dueForReview().length === 0) {
            <p class="text-sm text-ink-secondary">
              Nothing overdue right now! Complete a problem’s Understanding Journal and choose a confidence score (1–5) to schedule spaced reviews.
            </p>
          } @else {
            <ul class="space-y-2">
              @for (item of progress.dueForReview().slice(0, 5); track item.problem.id) {
                <li
                  class="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-muted p-3"
                >
                  <div>
                    <a
                      [routerLink]="['/problem', item.problem.id]"
                      class="text-sm font-semibold text-ink hover:text-accent hover:underline"
                    >
                      {{ item.problem.title }}
                    </a>
                    <div class="mt-0.5 text-xs text-ink-muted">
                      Confidence: {{ item.progress.confidence ?? '—' }}/5
                    </div>
                  </div>
                  <a
                    [routerLink]="['/problem', item.problem.id]"
                    class="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Review
                  </a>
                </li>
              }
            </ul>
          }
        </section>

        <section aria-labelledby="recommended-heading" class="rounded-xl border border-border-subtle bg-surface p-5 space-y-3">
          <h2 id="recommended-heading" class="text-base font-bold text-ink">
            Interactive Visualizers Ready Now
          </h2>
          <ul class="space-y-2">
            @for (item of recommendedVisualizers(); track item.id) {
              <li
                class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-muted p-3"
              >
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <a
                      [routerLink]="['/problem', item.id]"
                      class="text-sm font-semibold text-ink hover:text-accent hover:underline"
                    >
                      {{ item.title }}
                    </a>
                    <app-difficulty-badge [difficulty]="item.difficulty" />
                  </div>
                  <div class="text-xs text-ink-muted">
                    {{ progress.interviewMode() ? 'Pattern hidden' : item.pattern }} ·
                    {{ item.companies.join(', ') }}
                  </div>
                </div>
                <a
                  [routerLink]="['/problem', item.id]"
                  class="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-strong"
                >
                  Open Studio
                </a>
              </li>
            }
          </ul>
        </section>
      </div>

      <!-- Pattern Coverage -->
      <section aria-labelledby="pattern-heading" class="space-y-3">
        <h2 id="pattern-heading" class="text-lg font-bold text-ink">Pattern Coverage</h2>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          @for (pat of progress.patternStats(); track pat.pattern) {
            <div class="rounded-xl border border-border-subtle bg-surface p-3.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-ink">{{ pat.pattern }}</span>
                <span class="font-mono text-xs text-ink-muted">{{ pat.mastered }}/{{ pat.total }}</span>
              </div>
              <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  class="h-full rounded-full bg-accent"
                  [style.width.%]="pat.total ? (pat.mastered / pat.total) * 100 : 0"
                ></div>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Backup / Export Portability -->
      <section
        aria-labelledby="backup-heading"
        class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-4"
      >
        <div>
          <h2 id="backup-heading" class="text-sm font-bold text-ink">Progress Portability</h2>
          <p class="text-xs text-ink-secondary">
            Stored locally in your browser. Export JSON anytime to back up your journal notes and review dates.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            (click)="downloadBackup()"
            class="min-h-[36px] rounded-lg border border-border-strong bg-muted px-3.5 text-xs font-semibold text-ink hover:bg-elevated"
          >
            Export JSON Backup
          </button>

          <label
            for="import-json"
            class="inline-flex min-h-[36px] cursor-pointer items-center rounded-lg border border-border-subtle bg-muted px-3.5 text-xs font-semibold text-ink hover:border-border-strong"
          >
            Import JSON
            <input
              id="import-json"
              type="file"
              accept="application/json,.json"
              (change)="onImportFile($event)"
              class="visually-hidden"
            />
          </label>
        </div>

        <div aria-live="polite" class="w-full text-xs font-semibold text-accent">
          {{ backupStatus() }}
        </div>
      </section>
    </div>
  `,
})
export class DashboardComponent {
  protected readonly bank = inject(ProblemBankService);
  protected readonly progress = inject(ProgressService);
  protected readonly prep = inject(PrepProgressService);

  protected readonly backupStatus = signal('');

  protected readonly recommendedVisualizers = computed(() =>
    this.bank
      .problems()
      .filter((p) => p.visualizerReady)
      .slice(0, 5)
  );

  protected downloadBackup(): void {
    const dsaPayload = JSON.parse(this.progress.exportJson()) as Record<string, unknown>;
    const unified = JSON.stringify(
      {
        ...dsaPayload,
        prep: this.prep.exportState(),
      },
      null,
      2
    );
    const blob = new Blob([unified], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algolens-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.backupStatus.set('Exported DSA, Behavioral, and System Design backup JSON.');
  }

  protected onImportFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result ?? '');
      const result = this.progress.importJson(raw);
      let prepImported = false;
      try {
        const parsed = JSON.parse(raw) as { prep?: Parameters<PrepProgressService['importState']>[0] };
        if (parsed.prep) {
          prepImported = this.prep.importState(parsed.prep);
        }
      } catch {
        // Handled by result.ok check below.
      }
      this.backupStatus.set(
        result.ok
          ? `Imported ${result.count} DSA problem(s)${prepImported ? ' + Behavioral & System Design progress' : ''}.`
          : result.error
      );
      input.value = '';
    };
    reader.readAsText(file);
  }
}
