import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import {
  BehavioralPracticeStatus,
  BehavioralTheme,
  STAR_THEMES,
} from '../../core/models/behavioral.model';
import { Company } from '../../core/models/problem.model';
import { PrepProgressService } from '../../core/services/prep-progress.service';
import { ProgressService } from '../../core/services/progress.service';
import { CompanyBadgeComponent } from '../../shared/badges';
import {
  BEHAVIORAL_QUESTIONS,
  BEHAVIORAL_RUBRIC_CHECKS,
  COMPANY_BEHAVIORAL_PLAYBOOKS,
} from './behavioral.data';
import { StarStoryBankComponent } from './star-story-bank';

type BehavioralTab = 'drill' | 'stories' | 'playbooks';

@Component({
  selector: 'app-behavioral-studio',
  imports: [FormsModule, CompanyBadgeComponent, StarStoryBankComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 id="main-content" tabindex="-1" class="text-2xl font-extrabold tracking-tight text-ink">
            Behavioral Interview Studio
          </h1>
          <p class="mt-1 text-sm text-ink-secondary">
            Practice Amazon Leadership Principles, Google Googleyness & Leadership, and Microsoft Growth Mindset with a 2-minute STAR-L timer and story bank.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Behavioral studio sections"
          class="inline-flex flex-wrap rounded-xl border border-border-subtle bg-muted p-1"
        >
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="activeTab() === 'drill'"
            (click)="activeTab.set('drill')"
            class="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
            [class]="
              activeTab() === 'drill'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-secondary hover:text-ink'
            "
          >
            Question Bank & Drill ({{ questions.length }})
          </button>
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="activeTab() === 'stories'"
            (click)="activeTab.set('stories')"
            class="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
            [class]="
              activeTab() === 'stories'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-secondary hover:text-ink'
            "
          >
            STAR-L Story Bank ({{ prep.stories().length }})
          </button>
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="activeTab() === 'playbooks'"
            (click)="activeTab.set('playbooks')"
            class="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
            [class]="
              activeTab() === 'playbooks'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-secondary hover:text-ink'
            "
          >
            Company Playbooks
          </button>
        </div>
      </div>

      @if (activeTab() === 'drill') {
        <!-- Filters & Random Mock Prompt -->
        <section
          aria-label="Behavioral question filters"
          class="grid gap-3 rounded-xl border border-border-subtle bg-surface p-4 md:grid-cols-2 lg:grid-cols-5"
        >
          <div>
            <label for="beh-search" class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Search
            </label>
            <input
              id="beh-search"
              type="search"
              [ngModel]="searchText()"
              (ngModelChange)="searchText.set($event)"
              placeholder="e.g. bug, ambiguity, conflict..."
              class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-3 py-1.5 text-sm text-ink"
            />
          </div>

          <div>
            <span class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">Company</span>
            <div class="mt-1 flex flex-wrap gap-1" role="group" aria-label="Company filter">
              @for (comp of companyOptions; track comp) {
                <button
                  type="button"
                  (click)="selectedCompany.set(comp)"
                  [attr.aria-pressed]="selectedCompany() === comp"
                  class="rounded-lg border px-2 py-1 text-xs font-semibold"
                  [class]="
                    selectedCompany() === comp
                      ? 'border-accent bg-accent text-white'
                      : 'border-border-subtle bg-muted text-ink-secondary'
                  "
                >
                  {{ comp === 'ALL' ? 'All' : comp }}
                </button>
              }
            </div>
          </div>

          <div>
            <label for="beh-theme" class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Theme
            </label>
            <select
              id="beh-theme"
              [ngModel]="selectedTheme()"
              (ngModelChange)="selectedTheme.set($event)"
              class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="ALL">All Themes</option>
              @for (t of themesList; track t) {
                <option [value]="t">{{ t }}</option>
              }
            </select>
          </div>

          <div>
            <label for="beh-status" class="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Status
            </label>
            <select
              id="beh-status"
              [ngModel]="selectedStatus()"
              (ngModelChange)="selectedStatus.set($event)"
              class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-2.5 py-1.5 text-sm text-ink"
            >
              <option value="ALL">All Statuses</option>
              <option value="not-started">Not Started</option>
              <option value="story-linked">Story Linked</option>
              <option value="practiced">Practiced</option>
            </select>
          </div>

          <div class="flex items-end">
            <button
              type="button"
              (click)="pickRandomQuestion()"
              class="min-h-[38px] w-full rounded-lg bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-strong"
            >
              Random Mock Question
            </button>
          </div>
        </section>

        <div class="grid gap-6 lg:grid-cols-12">
          <!-- Question List -->
          <section class="space-y-2.5 lg:col-span-5" aria-label="Filtered questions">
            @if (filteredQuestions().length === 0) {
              <div class="rounded-xl border border-border-subtle bg-surface p-6 text-center text-sm text-ink-muted">
                No questions match those filters.
              </div>
            } @else {
              <ul class="space-y-2">
                @for (q of filteredQuestions(); track q.id) {
                  <li>
                    <button
                      type="button"
                      (click)="selectQuestion(q.id)"
                      [attr.aria-pressed]="activeQuestion()?.id === q.id"
                      class="w-full rounded-xl border p-3.5 text-left transition"
                      [class]="
                        activeQuestion()?.id === q.id
                          ? 'border-accent bg-accent-soft/50'
                          : 'border-border-subtle bg-surface hover:border-border-strong'
                      "
                    >
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-1.5">
                          <app-company-badge [company]="q.company" />
                          <span class="text-xs font-bold text-ink-secondary">{{ q.principle }}</span>
                        </div>
                        <span
                          class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                          [class]="statusPillClass(getProgress(q.id).status)"
                        >
                          {{ statusLabel(getProgress(q.id).status) }}
                        </span>
                      </div>
                      <p class="mt-2 text-sm font-semibold text-ink">{{ q.prompt }}</p>
                    </button>
                  </li>
                }
              </ul>
            }
          </section>

          <!-- Active Mock Drill Workspace -->
          @if (activeQuestion(); as q) {
            <section
              aria-label="Practice drill"
              class="space-y-5 rounded-xl border border-border-subtle bg-surface p-5 lg:col-span-7"
            >
              <div class="space-y-2 border-b border-border-subtle pb-4">
                <div class="flex flex-wrap items-center gap-2">
                  <app-company-badge [company]="q.company" />
                  <span class="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                    {{ q.principle }}
                  </span>
                  <span class="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-ink-secondary">
                    {{ q.theme }}
                  </span>
                </div>
                <h2 class="text-lg font-extrabold text-ink">{{ q.prompt }}</h2>
              </div>

              <!-- 2-Minute STAR-L Pacing Timer -->
              <div class="rounded-xl border border-border-subtle bg-muted/60 p-4 space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                      2-Minute Spoken Delivery Timer
                    </div>
                    <div class="mt-0.5 flex items-baseline gap-2">
                      <span class="font-mono text-2xl font-extrabold text-ink">
                        {{ formattedTime() }}
                      </span>
                      <span class="text-xs font-semibold text-accent">
                        / 2:00 target · {{ timerPhase() }}
                      </span>
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      (click)="toggleTimer()"
                      class="min-h-[36px] rounded-lg bg-accent px-3.5 text-xs font-semibold text-white hover:bg-accent-strong"
                    >
                      {{ timerRunning() ? 'Pause' : elapsedSeconds() > 0 ? 'Resume' : 'Start Timer' }}
                    </button>
                    <button
                      type="button"
                      (click)="resetTimer()"
                      class="min-h-[36px] rounded-lg border border-border-strong bg-surface px-3 text-xs font-semibold text-ink"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div class="h-2 overflow-hidden rounded-full bg-surface">
                  <div
                    class="h-full transition-all"
                    [class]="elapsedSeconds() > 120 ? 'bg-warning' : 'bg-accent'"
                    [style.width.%]="Math.min(100, (elapsedSeconds() / 120) * 100)"
                  ></div>
                </div>
              </div>

              <!-- Link a STAR-L Story -->
              <div class="space-y-3">
                <div>
                  <label for="link-story" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                    Link Story from Your STAR-L Bank
                  </label>
                  <select
                    id="link-story"
                    [ngModel]="activeProgress().linkedStoryId ?? ''"
                    (ngModelChange)="onLinkStory(q.id, $event)"
                    class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
                  >
                    <option value="">— No story linked yet —</option>
                    @for (story of prep.stories(); track story.id) {
                      <option [value]="story.id">{{ story.title }} ({{ story.themes.join(', ') }})</option>
                    }
                  </select>
                </div>

                @if (linkedStory(); as story) {
                  <div class="rounded-xl border border-accent/30 bg-accent-soft/40 p-3.5 text-xs space-y-1.5">
                    <div class="font-bold text-ink">Cue Sheet: {{ story.title }}</div>
                    <p><strong class="text-ink">S:</strong> {{ story.situation || '—' }}</p>
                    <p><strong class="text-ink">T:</strong> {{ story.task || '—' }}</p>
                    <p><strong class="text-ink">A:</strong> {{ story.action || '—' }}</p>
                    <p><strong class="text-ink">R:</strong> {{ story.result || '—' }}</p>
                    <p><strong class="text-ink">L:</strong> {{ story.learning || '—' }}</p>
                  </div>
                }
              </div>

              <!-- Interviewer Intent & Probes (Masked in Interview Mode) -->
              @if (!progress.interviewMode() || cuesRevealed()) {
                <div class="rounded-lg border border-border-subtle bg-muted/50 p-3 text-sm">
                  <div class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    What {{ q.company }} Is Evaluating
                  </div>
                  <p class="mt-1 text-ink-secondary">{{ q.whatTheyTest }}</p>
                </div>

                <div class="hint-accordion space-y-2">
                  <details>
                    <summary>Likely Follow-Up Probes ({{ q.followUps.length }})</summary>
                    <ul class="list-disc space-y-1 border-t border-border-subtle px-7 py-3 text-sm text-ink-secondary">
                      @for (f of q.followUps; track f) {
                        <li>{{ f }}</li>
                      }
                    </ul>
                  </details>

                  <details>
                    <summary>Strong Junior Engineer Signals</summary>
                    <ul class="list-disc space-y-1 border-t border-border-subtle px-7 py-3 text-sm text-ink-secondary">
                      @for (s of q.strongSignals; track s) {
                        <li>{{ s }}</li>
                      }
                    </ul>
                  </details>
                </div>
              } @else {
                <div class="rounded-xl border border-dashed border-border-strong bg-muted/40 p-4 flex items-center justify-between gap-3">
                  <span class="text-xs font-medium text-ink-secondary">
                    Interview Mode is ON — evaluation cues and follow-ups are hidden while you practice cold.
                  </span>
                  <button
                    type="button"
                    (click)="cuesRevealed.set(true)"
                    class="shrink-0 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
                  >
                    Reveal Cues
                  </button>
                </div>
              }

              <!-- 4-Item Self-Check Rubric -->
              <fieldset class="rounded-xl border border-border-subtle bg-muted/40 p-3.5">
                <legend class="px-1 text-xs font-bold uppercase tracking-wide text-ink-secondary">
                  Post-Answer Self-Check Rubric
                </legend>
                <div class="mt-2 space-y-2">
                  @for (item of rubricChecks; track item; let i = $index) {
                    <label [for]="'rubric-' + i" class="flex cursor-pointer items-center gap-2.5 text-sm text-ink-secondary">
                      <input
                        [id]="'rubric-' + i"
                        type="checkbox"
                        [checked]="activeProgress().checkedRubric.includes(item)"
                        (change)="toggleRubricItem(q.id, item)"
                        class="h-4 w-4 rounded accent-accent"
                      />
                      <span>{{ item }}</span>
                    </label>
                  }
                </div>
              </fieldset>

              <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
                <span class="text-xs text-ink-muted">
                  Status: <strong class="text-ink">{{ statusLabel(activeProgress().status) }}</strong>
                </span>
                <button
                  type="button"
                  (click)="markPracticed(q.id)"
                  class="min-h-[38px] rounded-lg bg-success px-4 text-xs font-semibold text-white hover:opacity-95"
                >
                  Mark Question Practiced
                </button>
              </div>
            </section>
          }
        </div>
      } @else if (activeTab() === 'stories') {
        <app-star-story-bank />
      } @else {
        <!-- Company Playbooks -->
        <div class="grid gap-5 md:grid-cols-3">
          @for (pb of playbooks; track pb.company) {
            <article class="flex flex-col gap-4 rounded-xl border border-border-subtle bg-surface p-5">
              <div>
                <app-company-badge [company]="pb.company" />
                <h2 class="mt-2 text-lg font-extrabold text-ink">{{ pb.pillarName }}</h2>
                <p class="mt-1.5 text-sm text-ink-secondary">{{ pb.focus }}</p>
              </div>

              <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-success">
                  Junior Candidate Tips
                </h3>
                <ul class="mt-1.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
                  @for (tip of pb.juniorTips; track tip) {
                    <li>{{ tip }}</li>
                  }
                </ul>
              </div>

              <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-danger">
                  Common Red Flags
                </h3>
                <ul class="mt-1.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
                  @for (flag of pb.redFlags; track flag) {
                    <li>{{ flag }}</li>
                  }
                </ul>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
})
export class BehavioralStudioComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly prep = inject(PrepProgressService);
  protected readonly progress = inject(ProgressService);
  protected readonly Math = Math;

  protected readonly questions = BEHAVIORAL_QUESTIONS;
  protected readonly playbooks = COMPANY_BEHAVIORAL_PLAYBOOKS;
  protected readonly rubricChecks = BEHAVIORAL_RUBRIC_CHECKS;
  protected readonly themesList = STAR_THEMES;
  protected readonly companyOptions: ('ALL' | Company)[] = ['ALL', 'Google', 'Microsoft', 'Amazon'];

  private readonly initialCompany = toSignal(
    this.route.queryParamMap.pipe(map((q) => q.get('company'))),
    { initialValue: null }
  );

  protected readonly activeTab = signal<BehavioralTab>('drill');
  protected readonly searchText = signal('');
  protected readonly selectedCompany = signal<'ALL' | Company>('ALL');
  protected readonly selectedTheme = signal<'ALL' | BehavioralTheme>('ALL');
  protected readonly selectedStatus = signal<'ALL' | BehavioralPracticeStatus>('ALL');
  protected readonly selectedQuestionId = signal<string>(BEHAVIORAL_QUESTIONS[0].id);
  protected readonly cuesRevealed = signal(false);

  // 2-minute spoken timer
  private timerHandle: ReturnType<typeof setInterval> | null = null;
  protected readonly elapsedSeconds = signal(0);
  protected readonly timerRunning = signal(false);

  protected readonly filteredQuestions = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    const company = this.selectedCompany();
    const theme = this.selectedTheme();
    const status = this.selectedStatus();

    return this.questions.filter((item) => {
      if (company !== 'ALL' && item.company !== company) return false;
      if (theme !== 'ALL' && item.theme !== theme) return false;
      if (status !== 'ALL' && this.getProgress(item.id).status !== status) return false;
      if (
        q &&
        !item.prompt.toLowerCase().includes(q) &&
        !item.principle.toLowerCase().includes(q) &&
        !item.theme.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  });

  protected readonly activeQuestion = computed(() => {
    const list = this.filteredQuestions();
    const found = list.find((item) => item.id === this.selectedQuestionId());
    return found ?? list[0] ?? null;
  });

  protected readonly activeProgress = computed(() => {
    const q = this.activeQuestion();
    return q ? this.getProgress(q.id) : this.getProgress(this.questions[0].id);
  });

  protected readonly linkedStory = computed(() => {
    const storyId = this.activeProgress().linkedStoryId;
    if (!storyId) return null;
    return this.prep.stories().find((s) => s.id === storyId) ?? null;
  });

  protected readonly formattedTime = computed(() => {
    const s = this.elapsedSeconds();
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  });

  protected readonly timerPhase = computed(() => {
    const s = this.elapsedSeconds();
    if (s <= 25) return 'Situation & Task';
    if (s <= 90) return 'Action ("I")';
    if (s <= 120) return 'Result & Learning';
    return 'Over 2:00 — wrap up!';
  });

  constructor() {
    const comp = this.initialCompany();
    if (comp === 'Google' || comp === 'Microsoft' || comp === 'Amazon') {
      this.selectedCompany.set(comp);
    }
    this.destroyRef.onDestroy(() => this.stopTimer());
  }

  protected getProgress(questionId: string) {
    return this.prep.getBehavioralProgress(questionId);
  }

  protected selectQuestion(id: string): void {
    this.selectedQuestionId.set(id);
    this.cuesRevealed.set(false);
    this.resetTimer();
  }

  protected pickRandomQuestion(): void {
    const pool = this.filteredQuestions();
    if (pool.length === 0) return;
    const idx = Math.floor(Math.random() * pool.length);
    this.selectQuestion(pool[idx].id);
  }

  protected toggleTimer(): void {
    if (this.timerRunning()) {
      this.stopTimer();
    } else {
      this.timerRunning.set(true);
      this.timerHandle = setInterval(() => {
        this.elapsedSeconds.update((v) => v + 1);
      }, 1000);
    }
  }

  protected resetTimer(): void {
    this.stopTimer();
    this.elapsedSeconds.set(0);
  }

  private stopTimer(): void {
    if (this.timerHandle !== null) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
    this.timerRunning.set(false);
  }

  protected onLinkStory(questionId: string, storyId: string): void {
    const current = this.getProgress(questionId);
    const nextStoryId = storyId || null;
    const nextStatus: BehavioralPracticeStatus =
      current.status === 'practiced'
        ? 'practiced'
        : nextStoryId
          ? 'story-linked'
          : 'not-started';
    this.prep.updateBehavioralProgress(questionId, {
      linkedStoryId: nextStoryId,
      status: nextStatus,
    });
  }

  protected toggleRubricItem(questionId: string, item: string): void {
    const current = this.getProgress(questionId);
    const checked = current.checkedRubric.includes(item)
      ? current.checkedRubric.filter((x) => x !== item)
      : [...current.checkedRubric, item];
    this.prep.updateBehavioralProgress(questionId, { checkedRubric: checked });
  }

  protected markPracticed(questionId: string): void {
    this.prep.updateBehavioralProgress(questionId, {
      status: 'practiced',
      lastPracticedAt: new Date().toISOString(),
    });
  }

  protected statusLabel(status: BehavioralPracticeStatus): string {
    switch (status) {
      case 'practiced':
        return 'Practiced';
      case 'story-linked':
        return 'Story Linked';
      default:
        return 'Not Started';
    }
  }

  protected statusPillClass(status: BehavioralPracticeStatus): string {
    switch (status) {
      case 'practiced':
        return 'bg-success-soft text-success';
      case 'story-linked':
        return 'bg-accent-soft text-accent-ink';
      default:
        return 'bg-muted text-ink-muted';
    }
  }
}
