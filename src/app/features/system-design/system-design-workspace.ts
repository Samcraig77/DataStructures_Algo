import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import {
  SD_MASTERY_LABELS,
  SystemDesignMastery,
} from '../../core/models/system-design.model';
import { PrepProgressService } from '../../core/services/prep-progress.service';
import { CompanyBadgeComponent } from '../../shared/badges';
import { SystemDiagramVisualizerComponent } from './system-diagram-visualizer';
import { SYSTEM_DESIGN_TOPICS } from './system-design.data';

type SdTab = 'architecture' | 'specs' | 'notes';

@Component({
  selector: 'app-system-design-workspace',
  imports: [RouterLink, FormsModule, CompanyBadgeComponent, SystemDiagramVisualizerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (topic(); as t) {
      <div class="space-y-5">
        <!-- Header -->
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="space-y-2">
            <a
              routerLink="/system-design"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              ← Back to System Design Hub
            </a>
            <div class="flex flex-wrap items-center gap-2.5">
              <h1 id="main-content" tabindex="-1" class="text-2xl font-extrabold tracking-tight text-ink">
                {{ t.title }}
              </h1>
              <span class="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-ink-secondary">
                {{ t.tier }}
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              @for (c of t.companies; track $index) {
                <app-company-badge [company]="c" />
              }
            </div>
          </div>

          <div
            role="tablist"
            aria-label="System design workspace tabs"
            class="inline-flex flex-wrap rounded-xl border border-border-subtle bg-muted p-1"
          >
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'architecture'"
              (click)="activeTab.set('architecture')"
              class="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
              [class]="
                activeTab() === 'architecture'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              "
            >
              Interactive Architecture
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'specs'"
              (click)="activeTab.set('specs')"
              class="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
              [class]="
                activeTab() === 'specs'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              "
            >
              API, Schema & Trade-offs
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'notes'"
              (click)="activeTab.set('notes')"
              class="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
              [class]="
                activeTab() === 'notes'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              "
            >
              Design Notes & Self-Check
            </button>
          </div>
        </div>

        @if (activeTab() === 'architecture') {
          <!-- Scale Stage Evolution Switcher -->
          <section class="grid gap-3 md:grid-cols-3" aria-label="Scale evolution stages">
            @for (stage of t.stages; track stage.id; let idx = $index) {
              <button
                type="button"
                (click)="selectStage(idx)"
                [attr.aria-pressed]="stageIndex() === idx"
                class="rounded-xl border p-3.5 text-left transition"
                [class]="
                  stageIndex() === idx
                    ? 'border-accent bg-accent-soft/60'
                    : 'border-border-subtle bg-surface hover:border-border-strong'
                "
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-extrabold text-ink">{{ stage.label }}</span>
                  <span class="rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] font-bold text-ink-secondary">
                    {{ stage.trafficBadge }}
                  </span>
                </div>
                <p class="mt-1.5 text-xs text-ink-secondary">{{ stage.bottleneckSolved }}</p>
              </button>
            }
          </section>

          @if (activeStage(); as stage) {
            <!-- Playback Controls -->
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3">
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  (click)="resetFlow()"
                  class="min-h-[36px] rounded-lg border border-border-subtle bg-muted px-2.5 text-xs font-semibold text-ink"
                >
                  ↺
                </button>
                <button
                  type="button"
                  (click)="stepBack()"
                  [disabled]="flowStepIndex() <= 0"
                  class="min-h-[36px] rounded-lg border border-border-subtle bg-muted px-3 text-xs font-semibold text-ink disabled:opacity-45"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  (click)="togglePlay()"
                  [disabled]="stage.flowSteps.length <= 1 || !!activePrediction()"
                  class="min-h-[36px] min-w-[78px] rounded-lg bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-strong disabled:opacity-50"
                >
                  {{ isPlaying() ? 'Pause' : 'Play' }}
                </button>
                <button
                  type="button"
                  (click)="stepNext()"
                  [disabled]="flowStepIndex() >= stage.flowSteps.length - 1 || !!activePrediction()"
                  class="min-h-[36px] rounded-lg border border-border-subtle bg-muted px-3 text-xs font-semibold text-ink disabled:opacity-45"
                >
                  Step →
                </button>
              </div>

              <div class="flex items-center gap-3">
                <span class="font-mono text-xs font-semibold text-ink-secondary">
                  Step {{ flowStepIndex() + 1 }} / {{ stage.flowSteps.length }}
                </span>
                <button
                  type="button"
                  (click)="togglePredictMode()"
                  [attr.aria-pressed]="predictMode()"
                  class="min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition"
                  [class]="
                    predictMode()
                      ? 'border-accent bg-accent-soft text-accent-ink'
                      : 'border-border-subtle bg-muted text-ink-secondary'
                  "
                >
                  Predict Trade-offs: {{ predictMode() ? 'ON' : 'OFF' }}
                </button>
              </div>
            </div>

            <!-- Interactive SVG Architecture Diagram -->
            <app-system-diagram-visualizer
              [stage]="stage"
              [activeNodeIds]="activeFlowStep()?.activeNodeIds ?? []"
              [activeEdgeIds]="activeFlowStep()?.activeEdgeIds ?? []"
            />

            <!-- Step Narration + Trade-off Quiz -->
            @if (activeFlowStep(); as step) {
              <div aria-live="polite" class="rounded-xl border border-border-subtle bg-surface p-4 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h2 class="text-sm font-bold text-ink">{{ step.title }}</h2>
                  @if (step.latencyNote) {
                    <span class="rounded-full bg-success-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-success">
                      {{ step.latencyNote }}
                    </span>
                  }
                </div>
                <p class="text-sm text-ink-secondary">{{ step.narration }}</p>
                @if (step.bottleneckNote) {
                  <p class="rounded-lg border border-warning/35 bg-warning-soft px-3 py-2 text-xs font-semibold text-warning">
                    Bottleneck Alert: {{ step.bottleneckNote }}
                  </p>
                }
              </div>
            }

            @if (activePrediction(); as pred) {
              <section
                aria-label="Architecture trade-off prediction"
                class="rounded-xl border-2 border-accent bg-accent-soft/70 p-4 space-y-3"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold uppercase tracking-wider text-accent-ink">
                    Predict the Architecture Choice
                  </span>
                  <button
                    type="button"
                    (click)="dismissPrediction()"
                    class="text-xs font-semibold text-ink-secondary underline"
                  >
                    Skip
                  </button>
                </div>
                <p class="text-sm font-semibold text-ink">{{ pred.question }}</p>
                <div class="grid gap-2">
                  @for (opt of pred.options; track $index) {
                    <button
                      type="button"
                      (click)="submitPrediction($index)"
                      class="rounded-lg border border-border-strong bg-surface px-3 py-2 text-left text-xs font-medium text-ink hover:border-accent"
                    >
                      {{ opt }}
                    </button>
                  }
                </div>
              </section>
            }

            @if (predictionFeedback(); as fb) {
              <div
                class="rounded-xl border p-3.5 text-xs"
                [class]="
                  fb.isCorrect
                    ? 'border-success bg-success-soft text-success'
                    : 'border-warning bg-warning-soft text-warning'
                "
              >
                <div class="font-bold">
                  {{ fb.isCorrect ? 'Great systems instinct!' : 'Review this trade-off:' }}
                </div>
                <p class="mt-1 text-ink-secondary">{{ fb.explanation }}</p>
              </div>
            }

            <!-- Scope & Back-of-the-Envelope Math -->
            <div class="grid gap-4 lg:grid-cols-3">
              <section class="rounded-xl border border-border-subtle bg-surface p-4">
                <h2 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Functional Requirements
                </h2>
                <ul class="mt-2 list-disc space-y-1 pl-4 text-xs text-ink-secondary">
                  @for (req of t.functionalRequirements; track $index) {
                    <li>{{ req }}</li>
                  }
                </ul>
              </section>

              <section class="rounded-xl border border-border-subtle bg-surface p-4">
                <h2 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Non-Functional Goals
                </h2>
                <ul class="mt-2 list-disc space-y-1 pl-4 text-xs text-ink-secondary">
                  @for (nfr of t.nonFunctionalRequirements; track $index) {
                    <li>{{ nfr }}</li>
                  }
                </ul>
              </section>

              <section class="rounded-xl border border-border-subtle bg-surface p-4">
                <h2 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Back-of-the-Envelope Math
                </h2>
                <ul class="mt-2 list-disc space-y-1 pl-4 font-mono text-[11px] text-ink-secondary">
                  @for (cap of t.capacityEstimate; track $index) {
                    <li>{{ cap }}</li>
                  }
                </ul>
              </section>
            </div>
          }
        } @else if (activeTab() === 'specs') {
          <div class="space-y-6">
            <div class="grid gap-5 lg:grid-cols-2">
              <section class="rounded-xl border border-border-subtle bg-surface p-4 space-y-3">
                <h2 class="text-base font-bold text-ink">Core APIs</h2>
                <div class="space-y-2">
                  @for (ep of t.apiEndpoints; track ep.path) {
                    <div class="rounded-lg border border-border-subtle bg-muted p-3">
                      <div class="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                        <span class="rounded bg-accent px-2 py-0.5 text-[10px] text-white">
                          {{ ep.method }}
                        </span>
                        <span class="text-ink">{{ ep.path }}</span>
                      </div>
                      <p class="mt-1 text-xs text-ink-secondary">{{ ep.purpose }}</p>
                    </div>
                  }
                </div>
              </section>

              <section class="rounded-xl border border-border-subtle bg-surface p-4 space-y-3">
                <h2 class="text-base font-bold text-ink">Data Model & Storage</h2>
                <div class="space-y-2">
                  @for (dm of t.dataModel; track dm.entity) {
                    <div class="rounded-lg border border-border-subtle bg-muted p-3">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="font-mono text-xs font-bold text-ink">{{ dm.entity }}</span>
                        <span class="rounded bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-ink">
                          {{ dm.storeType }}
                        </span>
                      </div>
                      <p class="mt-1 font-mono text-[11px] text-ink-secondary">{{ dm.fields }}</p>
                    </div>
                  }
                </div>
              </section>
            </div>

            <section class="space-y-3">
              <h2 class="text-base font-bold text-ink">Key Design Trade-offs</h2>
              <div class="grid gap-4 lg:grid-cols-2">
                @for (tr of t.tradeOffs; track tr.topic) {
                  <article class="rounded-xl border border-border-subtle bg-surface p-4 space-y-3">
                    <h3 class="text-sm font-bold text-ink">{{ tr.topic }}</h3>
                    <div class="grid gap-3 sm:grid-cols-2 text-xs">
                      <div class="rounded-lg border border-border-subtle bg-muted p-3 space-y-1">
                        <div class="font-bold text-ink">{{ tr.optionA.name }}</div>
                        <p class="text-success"><strong>Pros:</strong> {{ tr.optionA.pros }}</p>
                        <p class="text-danger"><strong>Cons:</strong> {{ tr.optionA.cons }}</p>
                      </div>
                      <div class="rounded-lg border border-border-subtle bg-muted p-3 space-y-1">
                        <div class="font-bold text-ink">{{ tr.optionB.name }}</div>
                        <p class="text-success"><strong>Pros:</strong> {{ tr.optionB.pros }}</p>
                        <p class="text-danger"><strong>Cons:</strong> {{ tr.optionB.cons }}</p>
                      </div>
                    </div>
                    <p class="rounded-lg border border-accent/25 bg-accent-soft/60 px-3 py-2 text-xs font-medium text-accent-ink">
                      <strong>Junior Rule of Thumb:</strong> {{ tr.juniorRuleOfThumb }}
                    </p>
                  </article>
                }
              </div>
            </section>

            <section class="hint-accordion space-y-2.5" aria-labelledby="probes-heading">
              <h2 id="probes-heading" class="text-base font-bold text-ink">
                Interviewer Follow-Up Probes
              </h2>
              @for (probe of t.followUpProbes; track probe.title) {
                <details>
                  <summary>{{ probe.title }}</summary>
                  <div class="border-t border-border-subtle px-4 py-3 text-sm text-ink-secondary">
                    {{ probe.body }}
                  </div>
                </details>
              }
            </section>
          </div>
        } @else {
          <!-- Design Notes & Self-Check -->
          <form
            (ngSubmit)="onSaveNotes()"
            class="max-w-3xl space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
          >
            <div>
              <h2 class="text-base font-bold text-ink">Whiteboard Notes & Self-Check</h2>
              <p class="text-xs text-ink-secondary">{{ t.whyCompaniesAsk }}</p>
            </div>

            <fieldset class="rounded-xl border border-border-subtle bg-muted/40 p-3.5">
              <legend class="px-1 text-xs font-bold uppercase tracking-wide text-ink-secondary">
                Can You Explain All 4 Core Decisions?
              </legend>
              <div class="mt-2 space-y-2">
                @for (item of t.checklist; track item; let i = $index) {
                  <label [for]="'sd-chk-' + i" class="flex cursor-pointer items-center gap-2.5 text-sm text-ink-secondary">
                    <input
                      [id]="'sd-chk-' + i"
                      type="checkbox"
                      [checked]="checkedItems().includes(item)"
                      (change)="toggleChecklistItem(item)"
                      class="h-4 w-4 rounded accent-accent"
                    />
                    <span>{{ item }}</span>
                  </label>
                }
              </div>
            </fieldset>

            <div>
              <label for="sd-notes" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Your Architecture Notes (bottlenecks, schema, trade-offs in your own words)
              </label>
              <textarea
                id="sd-notes"
                name="sdNotes"
                rows="4"
                [ngModel]="notesText()"
                (ngModelChange)="notesText.set($event)"
                class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              ></textarea>
            </div>

            <div>
              <label for="sd-mastery" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Readiness Level
              </label>
              <select
                id="sd-mastery"
                name="sdMastery"
                [ngModel]="mastery()"
                (ngModelChange)="mastery.set($event)"
                class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              >
                @for (lvl of masteryLevels; track lvl) {
                  <option [value]="lvl">{{ masteryLabels[lvl] }}</option>
                }
              </select>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
              <div aria-live="polite" class="text-xs font-semibold text-success">
                {{ saveBanner() }}
              </div>
              <button
                type="submit"
                class="min-h-[38px] rounded-lg bg-accent px-5 text-xs font-semibold text-white hover:bg-accent-strong"
              >
                Save Design Notes
              </button>
            </div>
          </form>
        }
      </div>
    } @else {
      <div class="rounded-xl border border-border-subtle bg-surface p-8 text-center space-y-3">
        <h1 id="main-content" tabindex="-1" class="text-xl font-bold text-ink">
          System Design Topic Not Found
        </h1>
        <a
          routerLink="/system-design"
          class="inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Back to System Design Hub
        </a>
      </div>
    }
  `,
})
export class SystemDesignWorkspaceComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly titleService = inject(Title);
  protected readonly prep = inject(PrepProgressService);

  private readonly topicId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' }
  );

  protected readonly topic = computed(() =>
    SYSTEM_DESIGN_TOPICS.find((item) => item.id === this.topicId())
  );

  protected readonly masteryLevels: SystemDesignMastery[] = [
    'explored',
    'can-sketch',
    'interview-ready',
  ];
  protected readonly masteryLabels = SD_MASTERY_LABELS;

  protected readonly activeTab = signal<SdTab>('architecture');
  protected readonly stageIndex = signal(0);
  protected readonly flowStepIndex = signal(0);
  protected readonly predictMode = signal(true);
  protected readonly isPlaying = signal(false);
  protected readonly answeredStepKeys = signal<Set<string>>(new Set());
  protected readonly predictionFeedback = signal<{
    isCorrect: boolean;
    explanation: string;
  } | null>(null);

  protected readonly notesText = signal('');
  protected readonly checkedItems = signal<string[]>([]);
  protected readonly mastery = signal<SystemDesignMastery>('explored');
  protected readonly saveBanner = signal('');

  private timerId: ReturnType<typeof setInterval> | null = null;

  protected readonly activeStage = computed(() => {
    const t = this.topic();
    if (!t) return null;
    return t.stages[this.stageIndex()] ?? t.stages[0];
  });

  protected readonly activeFlowStep = computed(() => {
    const s = this.activeStage();
    if (!s) return null;
    return s.flowSteps[this.flowStepIndex()] ?? s.flowSteps[0];
  });

  protected readonly activePrediction = computed(() => {
    if (!this.predictMode()) return null;
    const step = this.activeFlowStep();
    const stage = this.activeStage();
    if (!step?.prediction || !stage) return null;
    const key = `${stage.id}:${this.flowStepIndex()}`;
    if (this.answeredStepKeys().has(key)) return null;
    return step.prediction;
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTimer());

    effect(() => {
      const t = this.topic();
      untracked(() => {
        this.stopTimer();
        if (!t) {
          this.titleService.setTitle('Topic Not Found | AlgoLens');
          return;
        }
        this.titleService.setTitle(`${t.title} | System Design | AlgoLens`);
        this.activeTab.set('architecture');
        this.stageIndex.set(0);
        this.flowStepIndex.set(0);
        this.answeredStepKeys.set(new Set());
        this.predictionFeedback.set(null);

        this.prep.markSystemDesignExplored(t.id);
        const saved = this.prep.getSystemDesignProgress(t.id);
        this.notesText.set(saved.notes);
        this.checkedItems.set([...saved.checkedItems]);
        this.mastery.set(saved.mastery === 'unseen' ? 'explored' : saved.mastery);
        this.saveBanner.set('');
      });
    });
  }

  protected selectStage(idx: number): void {
    this.stopTimer();
    this.stageIndex.set(idx);
    this.flowStepIndex.set(0);
    this.predictionFeedback.set(null);
  }

  protected resetFlow(): void {
    this.stopTimer();
    this.flowStepIndex.set(0);
    this.predictionFeedback.set(null);
  }

  protected stepBack(): void {
    this.stopTimer();
    if (this.flowStepIndex() > 0) {
      this.flowStepIndex.update((v) => v - 1);
      this.predictionFeedback.set(null);
    }
  }

  protected stepNext(): void {
    const stage = this.activeStage();
    if (!stage) return;
    if (this.flowStepIndex() < stage.flowSteps.length - 1) {
      this.flowStepIndex.update((v) => v + 1);
      this.predictionFeedback.set(null);
      if (this.activePrediction()) {
        this.stopTimer();
      }
    } else {
      this.stopTimer();
    }
  }

  protected togglePlay(): void {
    if (this.isPlaying()) {
      this.stopTimer();
      return;
    }
    const stage = this.activeStage();
    if (!stage || stage.flowSteps.length <= 1) return;
    if (this.flowStepIndex() >= stage.flowSteps.length - 1) {
      this.flowStepIndex.set(0);
    }
    if (this.activePrediction()) return;

    this.isPlaying.set(true);
    this.timerId = setInterval(() => {
      const s = this.activeStage();
      if (!s || this.activePrediction() || this.flowStepIndex() >= s.flowSteps.length - 1) {
        this.stopTimer();
        return;
      }
      this.stepNext();
    }, 1800);
  }

  protected togglePredictMode(): void {
    this.predictMode.update((v) => !v);
    this.predictionFeedback.set(null);
    if (this.predictMode() && this.activePrediction()) {
      this.stopTimer();
    }
  }

  protected submitPrediction(optionIndex: number): void {
    const pred = this.activePrediction();
    const stage = this.activeStage();
    const t = this.topic();
    if (!pred || !stage || !t) return;

    const isCorrect = optionIndex === pred.correctIndex;
    this.predictionFeedback.set({ isCorrect, explanation: pred.explanation });

    const next = new Set(this.answeredStepKeys());
    next.add(`${stage.id}:${this.flowStepIndex()}`);
    this.answeredStepKeys.set(next);

    this.prep.recordSystemDesignPrediction(t.id, isCorrect);
  }

  protected dismissPrediction(): void {
    const stage = this.activeStage();
    if (!stage) return;
    const next = new Set(this.answeredStepKeys());
    next.add(`${stage.id}:${this.flowStepIndex()}`);
    this.answeredStepKeys.set(next);
    this.predictionFeedback.set(null);
  }

  protected toggleChecklistItem(item: string): void {
    const curr = this.checkedItems();
    if (curr.includes(item)) {
      this.checkedItems.set(curr.filter((x) => x !== item));
    } else {
      this.checkedItems.set([...curr, item]);
    }
  }

  protected onSaveNotes(): void {
    const t = this.topic();
    if (!t) return;
    this.prep.saveSystemDesignProgress(t.id, this.mastery(), this.notesText(), this.checkedItems());
    this.saveBanner.set('Saved design notes & readiness status!');
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.isPlaying.set(false);
  }
}
