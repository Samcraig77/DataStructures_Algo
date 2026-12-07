import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DsaPattern, Problem } from '../../../core/models/problem.model';
import { MASTERY_LABELS, MasteryLevel } from '../../../core/models/progress.model';
import { ProblemBankService } from '../../../core/services/problem-bank.service';
import { ProgressService, calculateNextReviewDate } from '../../../core/services/progress.service';
import { ProblemBriefComponent } from '../problem-brief/problem-brief';

@Component({
  selector: 'app-understanding-journal',
  imports: [FormsModule, ProblemBriefComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-6 lg:grid-cols-12">
      <!-- Left Column: Context, Constraints & Progressive Hints -->
      <div class="space-y-5 lg:col-span-5">
        <app-problem-brief [problem]="problem()" />

        <section class="hint-accordion space-y-2.5" aria-labelledby="hints-heading">
          <h2 id="hints-heading" class="text-base font-bold text-ink">
            Progressive Hints (Click to Reveal)
          </h2>
          @for (hint of problem().hints; track hint.title) {
            <details>
              <summary>{{ hint.title }}</summary>
              <div class="border-t border-border-subtle px-4 py-3 text-sm leading-relaxed text-ink-secondary">
                {{ hint.body }}
              </div>
            </details>
          }
        </section>

        <section class="rounded-xl border border-border-subtle bg-surface p-4">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-bold text-ink">Complexity Reference</h2>
            <button
              type="button"
              (click)="showComplexityAnswer.set(!showComplexityAnswer())"
              [attr.aria-expanded]="showComplexityAnswer()"
              class="rounded-lg border border-border-subtle bg-muted px-3 py-1.5 text-xs font-semibold text-ink hover:border-border-strong"
            >
              {{ showComplexityAnswer() ? 'Hide Answer' : 'Compare Complexity' }}
            </button>
          </div>

          @if (showComplexityAnswer()) {
            <div class="mt-3 space-y-2.5 text-sm">
              @if (problem().complexity.brute; as brute) {
                <div class="rounded-lg border border-border-subtle bg-muted p-3">
                  <div class="font-semibold text-ink">
                    Brute Force: <code class="font-mono">{{ brute.time }}</code> time ·
                    <code class="font-mono">{{ brute.space }}</code> space
                  </div>
                  <p class="mt-1 text-xs text-ink-secondary">{{ brute.explanation }}</p>
                </div>
              }
              <div class="rounded-lg border border-success/35 bg-success-soft p-3">
                <div class="font-semibold text-success">
                  Optimal: <code class="font-mono">{{ problem().complexity.optimal.time }}</code> time ·
                  <code class="font-mono">{{ problem().complexity.optimal.space }}</code> space
                </div>
                <p class="mt-1 text-xs text-ink-secondary">
                  {{ problem().complexity.optimal.explanation }}
                </p>
              </div>
            </div>
          } @else {
            <p class="mt-2 text-xs text-ink-muted">
              Try estimating Time & Space complexity in the reflection form first, then reveal to check.
            </p>
          }
        </section>
      </div>

      <!-- Right Column: Feynman Understanding Form -->
      <form
        (ngSubmit)="onSave()"
        class="space-y-4 rounded-xl border border-border-subtle bg-surface p-5 lg:col-span-7"
      >
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <div>
            <h2 class="text-base font-bold text-ink">Feynman Understanding Journal</h2>
            <p class="text-xs text-ink-muted">
              Explain the pattern & invariant in your own words to lock in retention.
            </p>
          </div>
          @if (savedProgress().nextReviewAt; as nextIso) {
            <span class="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-ink-secondary">
              Next review: {{ formatDate(nextIso) }}
            </span>
          }
        </div>

        <div>
          <label for="journal-pattern" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            1. Identify the Core Pattern
          </label>
          <select
            id="journal-pattern"
            name="identifiedPattern"
            [ngModel]="identifiedPattern()"
            (ngModelChange)="identifiedPattern.set($event)"
            class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
          >
            <option value="">— Choose the pattern you think fits best —</option>
            @for (pat of bank.patterns; track pat) {
              <option [value]="pat">{{ pat }}</option>
            }
          </select>
          @if (identifiedPattern(); as guess) {
            <p
              class="mt-1.5 text-xs font-semibold"
              [class]="guess === problem().pattern ? 'text-success' : 'text-warning'"
            >
              {{
                guess === problem().pattern
                  ? 'Spot on! ' + problem().pattern + ' is the primary pattern.'
                  : 'Close — this problem primarily uses ' + problem().pattern + '.'
              }}
            </p>
          }
        </div>

        <div>
          <label for="journal-intuition" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            2. Why does the optimal approach work? (No code — plain English)
          </label>
          <textarea
            id="journal-intuition"
            name="intuitionNotes"
            rows="3"
            [ngModel]="intuitionNotes()"
            (ngModelChange)="intuitionNotes.set($event)"
            placeholder="e.g., Instead of checking every future element, store seen complements in a map so each lookup is O(1)..."
            class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
          ></textarea>
        </div>

        <div>
          <label for="journal-invariant" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            3. Key Invariant (What stays true on every loop step?)
          </label>
          <textarea
            id="journal-invariant"
            name="invariantNotes"
            rows="2"
            [ngModel]="invariantNotes()"
            (ngModelChange)="invariantNotes.set($event)"
            placeholder="e.g., Every character inside window [L..R] is unique; L never moves backward..."
            class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
          ></textarea>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="journal-time" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              Your Time Complexity
            </label>
            <input
              id="journal-time"
              name="complexityTime"
              type="text"
              [ngModel]="complexityTime()"
              (ngModelChange)="complexityTime.set($event)"
              placeholder="e.g., O(n)"
              class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 font-mono text-sm text-ink"
            />
          </div>
          <div>
            <label for="journal-space" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              Your Space Complexity
            </label>
            <input
              id="journal-space"
              name="complexitySpace"
              type="text"
              [ngModel]="complexitySpace()"
              (ngModelChange)="complexitySpace.set($event)"
              placeholder="e.g., O(1)"
              class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 font-mono text-sm text-ink"
            />
          </div>
        </div>

        <fieldset class="rounded-lg border border-border-subtle bg-muted/50 p-3">
          <legend class="px-1 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            4. Edge Cases Verified
          </legend>
          <div class="mt-1.5 space-y-2">
            @for (edge of problem().edgeCasesChecklist; track edge; let i = $index) {
              <label [for]="'edge-' + i" class="flex cursor-pointer items-start gap-2.5 text-sm text-ink-secondary">
                <input
                  [id]="'edge-' + i"
                  type="checkbox"
                  [checked]="checkedEdgeCases().includes(edge)"
                  (change)="toggleEdgeCase(edge)"
                  class="mt-1 h-4 w-4 rounded accent-accent"
                />
                <span>{{ edge }}</span>
              </label>
            }
          </div>
        </fieldset>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="journal-mastery" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              Mastery Stage
            </label>
            <select
              id="journal-mastery"
              name="mastery"
              [ngModel]="mastery()"
              (ngModelChange)="mastery.set($event)"
              class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
            >
              @for (level of masteryLevels; track level) {
                <option [value]="level">{{ masteryLabels[level] }}</option>
              }
            </select>
          </div>

          <div>
            <span class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              Confidence (Schedules Spaced Review)
            </span>
            <div class="mt-1.5 flex items-center gap-1.5" role="group" aria-label="Confidence rating 1 to 5">
              @for (rating of ratings; track rating) {
                <button
                  type="button"
                  (click)="confidence.set(rating)"
                  [attr.aria-pressed]="confidence() === rating"
                  class="min-h-[38px] flex-1 rounded-lg border text-sm font-bold transition"
                  [class]="
                    confidence() === rating
                      ? 'border-accent bg-accent text-white'
                      : 'border-border-subtle bg-muted text-ink hover:border-border-strong'
                  "
                >
                  {{ rating }}
                </button>
              }
            </div>
            @if (previewNextReview(); as preview) {
              <p class="mt-1 text-[11px] text-ink-muted">
                Saving schedules next review for {{ preview }}
              </p>
            }
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <div aria-live="polite" class="text-sm font-semibold text-success">
            {{ saveBanner() }}
          </div>
          <button
            type="submit"
            class="min-h-[40px] rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white transition hover:bg-accent-strong"
          >
            Save Understanding & Schedule Review
          </button>
        </div>
      </form>
    </div>
  `,
})
export class UnderstandingJournalComponent {
  readonly problem = input.required<Problem>();

  protected readonly bank = inject(ProblemBankService);
  private readonly progress = inject(ProgressService);

  protected readonly masteryLevels: MasteryLevel[] = [
    'visualized',
    'guided',
    'solved-solo',
    'can-explain',
  ];
  protected readonly masteryLabels = MASTERY_LABELS;
  protected readonly ratings: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];

  protected readonly showComplexityAnswer = signal(false);
  protected readonly saveBanner = signal('');

  protected readonly identifiedPattern = signal<DsaPattern | ''>('');
  protected readonly intuitionNotes = signal('');
  protected readonly invariantNotes = signal('');
  protected readonly complexityTime = signal('');
  protected readonly complexitySpace = signal('');
  protected readonly checkedEdgeCases = signal<string[]>([]);
  protected readonly mastery = signal<MasteryLevel>('visualized');
  protected readonly confidence = signal<1 | 2 | 3 | 4 | 5 | null>(3);

  protected readonly savedProgress = computed(() =>
    this.progress.getProgress(this.problem().id)
  );

  protected readonly previewNextReview = computed(() => {
    const c = this.confidence();
    if (!c) return null;
    const count = this.savedProgress().reviewCount + 1;
    return this.formatDate(calculateNextReviewDate(c, count));
  });

  constructor() {
    effect(() => {
      const p = this.problem();
      untracked(() => {
        const saved = this.progress.getProgress(p.id);
        this.identifiedPattern.set(saved.reflection.identifiedPattern);
        this.intuitionNotes.set(saved.reflection.intuitionNotes);
        this.invariantNotes.set(saved.reflection.invariantNotes);
        this.complexityTime.set(saved.reflection.complexityTime);
        this.complexitySpace.set(saved.reflection.complexitySpace);
        this.checkedEdgeCases.set([...saved.reflection.checkedEdgeCases]);
        this.mastery.set(saved.mastery === 'unseen' ? 'visualized' : saved.mastery);
        this.confidence.set(saved.confidence ?? 3);
        this.showComplexityAnswer.set(false);
        this.saveBanner.set('');
      });
    });
  }

  protected toggleEdgeCase(edge: string): void {
    const current = this.checkedEdgeCases();
    if (current.includes(edge)) {
      this.checkedEdgeCases.set(current.filter((item) => item !== edge));
    } else {
      this.checkedEdgeCases.set([...current, edge]);
    }
  }

  protected onSave(): void {
    const updated = this.progress.saveJournal(
      this.problem().id,
      {
        identifiedPattern: this.identifiedPattern(),
        intuitionNotes: this.intuitionNotes(),
        invariantNotes: this.invariantNotes(),
        complexityTime: this.complexityTime(),
        complexitySpace: this.complexitySpace(),
        checkedEdgeCases: this.checkedEdgeCases(),
      },
      this.mastery(),
      this.confidence()
    );
    const reviewMsg = updated.nextReviewAt
      ? ` Next review scheduled for ${this.formatDate(updated.nextReviewAt)}.`
      : '';
    this.saveBanner.set(`Saved!${reviewMsg}`);
  }

  protected formatDate(iso: string): string {
    try {
      return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
        new Date(iso)
      );
    } catch {
      return iso.slice(0, 10);
    }
  }
}
