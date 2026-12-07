import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { getTraceRegistration } from '../../algorithms/trace-registry';
import { MASTERY_LABELS, MasteryLevel } from '../../core/models/progress.model';
import { AlgorithmApproach } from '../../core/models/trace.model';
import { ProblemBankService } from '../../core/services/problem-bank.service';
import { ProgressService } from '../../core/services/progress.service';
import { TracePlayerService } from '../../core/services/trace-player.service';
import {
  CompanyBadgeComponent,
  DifficultyBadgeComponent,
  MasteryBadgeComponent,
} from '../../shared/badges';
import { CodeStatePanelComponent } from './inspector/code-state-panel';
import { UnderstandingJournalComponent } from './journal/understanding-journal';
import { PlaybackBarComponent } from './playback-bar/playback-bar';
import { CodePracticeComponent } from './practice/code-practice';
import { ProblemBriefComponent } from './problem-brief/problem-brief';
import { ArrayPointersVisualizerComponent } from './visualizers/array-pointers-visualizer';
import { DpTableVisualizerComponent } from './visualizers/dp-table-visualizer';
import { GridGraphVisualizerComponent } from './visualizers/grid-graph-visualizer';
import { LinkedListVisualizerComponent } from './visualizers/linked-list-visualizer';
import { StackQueueVisualizerComponent } from './visualizers/stack-queue-visualizer';
import { TreeHeapVisualizerComponent } from './visualizers/tree-heap-visualizer';

type WorkspaceTab = 'visualizer' | 'practice' | 'journal';

@Component({
  selector: 'app-workspace',
  imports: [
    RouterLink,
    CompanyBadgeComponent,
    DifficultyBadgeComponent,
    MasteryBadgeComponent,
    ArrayPointersVisualizerComponent,
    StackQueueVisualizerComponent,
    LinkedListVisualizerComponent,
    TreeHeapVisualizerComponent,
    GridGraphVisualizerComponent,
    DpTableVisualizerComponent,
    PlaybackBarComponent,
    CodeStatePanelComponent,
    ProblemBriefComponent,
    CodePracticeComponent,
    UnderstandingJournalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (problem(); as p) {
      <div class="space-y-5">
        <!-- Breadcrumb & Header -->
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="space-y-2">
            <a
              routerLink="/problems"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              ← Back to Problem Explorer
            </a>

            <div class="flex flex-wrap items-center gap-2.5">
              <h1 id="main-content" tabindex="-1" class="text-2xl font-extrabold tracking-tight text-ink">
                {{ p.title }}
              </h1>
              <app-difficulty-badge [difficulty]="p.difficulty" />
              @if (!progress.interviewMode() || patternRevealed()) {
                <span
                  class="inline-flex items-center rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-ink"
                >
                  {{ p.pattern }}
                </span>
              } @else {
                <button
                  type="button"
                  (click)="patternRevealed.set(true)"
                  class="inline-flex items-center rounded-full border border-dashed border-border-strong bg-muted px-2.5 py-0.5 text-xs font-semibold text-ink-secondary hover:border-accent"
                >
                  Pattern Hidden (Reveal)
                </button>
              }
            </div>

            <div class="flex flex-wrap items-center gap-1.5">
              @for (c of p.companies; track $index) {
                <app-company-badge [company]="c" />
              }
              <span class="mx-1 text-border-strong" aria-hidden="true">·</span>
              <app-mastery-badge [mastery]="problemProgress().mastery" />
            </div>
          </div>

          <!-- Quick Mastery Control & Workspace Tabs -->
          <div class="flex flex-wrap items-center gap-3">
            <div>
              <label for="quick-mastery" class="visually-hidden">Mastery level</label>
              <select
                id="quick-mastery"
                [value]="problemProgress().mastery"
                (change)="onMasteryChange($event)"
                class="min-h-[38px] rounded-lg border border-border-subtle bg-surface px-3 text-xs font-semibold text-ink"
              >
                @for (lvl of masteryLevels; track lvl) {
                  <option [value]="lvl">Mastery: {{ masteryLabels[lvl] }}</option>
                }
              </select>
            </div>

            <div
              role="tablist"
              aria-label="Workspace mode"
              class="inline-flex rounded-xl border border-border-subtle bg-muted p-1"
            >
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeTab() === 'visualizer'"
                (click)="activeTab.set('visualizer')"
                class="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition"
                [class]="
                  activeTab() === 'visualizer'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                "
              >
                Visualizer Studio
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeTab() === 'practice'"
                (click)="activeTab.set('practice')"
                class="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition"
                [class]="
                  activeTab() === 'practice'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                "
              >
                Practice Code
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeTab() === 'journal'"
                (click)="activeTab.set('journal')"
                class="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition"
                [class]="
                  activeTab() === 'journal'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                "
              >
                Understanding Journal
              </button>
            </div>
          </div>
        </div>

        @if (activeTab() === 'visualizer') {
          <app-problem-brief [problem]="p" [collapsible]="true" />

          @if (p.visualizerReady && traceReg()) {
            <!-- Controls Strip: Presets, Approach Toggle, Custom Input -->
            <section
              class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3"
              aria-label="Trace input controls"
            >
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Presets:
                </span>
                @for (preset of p.presets; track preset.id) {
                  <button
                    type="button"
                    (click)="selectPreset(preset.id)"
                    [attr.aria-pressed]="selectedPresetId() === preset.id && !usingCustomInput()"
                    class="min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition"
                    [class]="
                      selectedPresetId() === preset.id && !usingCustomInput()
                        ? 'border-accent bg-accent-soft text-accent-ink'
                        : 'border-border-subtle bg-muted text-ink-secondary hover:border-border-strong'
                    "
                  >
                    {{ preset.label }}
                  </button>
                }
              </div>

              @if (p.hasBruteTrace) {
                <div
                  role="group"
                  aria-label="Algorithm approach"
                  class="inline-flex rounded-lg border border-border-subtle bg-muted p-0.5"
                >
                  <button
                    type="button"
                    (click)="setApproach('optimal')"
                    [attr.aria-pressed]="approach() === 'optimal'"
                    class="rounded-md px-3 py-1 text-xs font-semibold transition"
                    [class]="
                      approach() === 'optimal'
                        ? 'bg-success text-white'
                        : 'text-ink-secondary hover:text-ink'
                    "
                  >
                    Optimal ({{ p.complexity.optimal.time }})
                  </button>
                  <button
                    type="button"
                    (click)="setApproach('brute')"
                    [attr.aria-pressed]="approach() === 'brute'"
                    class="rounded-md px-3 py-1 text-xs font-semibold transition"
                    [class]="
                      approach() === 'brute'
                        ? 'bg-warning text-white'
                        : 'text-ink-secondary hover:text-ink'
                    "
                  >
                    Brute Force ({{ p.complexity.brute?.time }})
                  </button>
                </div>
              }
            </section>

            <!-- Custom Input Bar -->
            <form
              (submit)="applyCustomInput($event)"
              class="flex flex-wrap items-end gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-2.5"
            >
              <div class="min-w-[220px] flex-1">
                <label for="custom-input" class="block text-[11px] font-semibold text-ink-muted">
                  Custom Input — {{ traceReg()!.inputHint }}
                </label>
                <input
                  id="custom-input"
                  type="text"
                  [value]="customInputText()"
                  (input)="customInputText.set($any($event.target).value)"
                  class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-3 py-1.5 font-mono text-xs text-ink"
                />
              </div>
              <button
                type="submit"
                class="min-h-[34px] rounded-lg border border-border-strong bg-muted px-3.5 text-xs font-semibold text-ink hover:bg-elevated"
              >
                Run Custom Input
              </button>
              @if (customInputError(); as err) {
                <p role="alert" class="w-full text-xs font-semibold text-danger">{{ err }}</p>
              }
            </form>

            <!-- Split Studio: Visualization Canvas + Code & Variable Watcher -->
            <div class="grid gap-5 xl:grid-cols-12">
              <div class="min-w-0 space-y-4 xl:col-span-7">
                <app-playback-bar />

                <!-- Step Narration Banner (polite live region) -->
                @if (player.currentStep(); as step) {
                  <div
                    aria-live="polite"
                    class="rounded-xl border border-border-subtle bg-surface p-4"
                  >
                    <p class="text-sm font-semibold text-ink">{{ step.narration }}</p>
                    @if (step.invariant) {
                      <p class="mt-1 text-xs text-ink-muted">
                        <strong class="text-accent">Invariant:</strong> {{ step.invariant }}
                      </p>
                    }
                  </div>
                }

                <!-- Active Predict Mode Prompt -->
                @if (player.activePrediction(); as pred) {
                  <section
                    aria-label="Predict the next step"
                    class="rounded-xl border-2 border-accent bg-accent-soft/70 p-4 space-y-3"
                  >
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-bold uppercase tracking-wider text-accent-ink">
                        Predict Before Stepping
                      </span>
                      <button
                        type="button"
                        (click)="player.dismissPrediction()"
                        class="text-xs font-semibold text-ink-secondary underline"
                      >
                        Skip prompt
                      </button>
                    </div>
                    <p class="text-sm font-semibold text-ink">{{ pred.question }}</p>
                    <div class="grid gap-2">
                      @for (opt of pred.options; track $index) {
                        <button
                          type="button"
                          (click)="player.submitPrediction($index)"
                          class="rounded-lg border border-border-strong bg-surface px-3 py-2 text-left text-xs font-medium text-ink transition hover:border-accent"
                        >
                          {{ opt }}
                        </button>
                      }
                    </div>
                  </section>
                }

                @if (player.predictionFeedback(); as fb) {
                  <div
                    class="rounded-xl border p-3.5 text-xs"
                    [class]="
                      fb.isCorrect
                        ? 'border-success bg-success-soft text-success'
                        : 'border-warning bg-warning-soft text-warning'
                    "
                  >
                    <div class="font-bold">
                      {{ fb.isCorrect ? 'Correct intuition!' : 'Not quite — see why:' }}
                    </div>
                    <p class="mt-1 text-ink-secondary">{{ fb.explanation }}</p>
                  </div>
                }

                <!-- Visualizer Canvas -->
                @if (player.currentStep(); as step) {
                  @switch (step.state.kind) {
                    @case ('array-pointers') {
                      <app-array-pointers-visualizer [state]="step.state" />
                    }
                    @case ('stack-queue') {
                      <app-stack-queue-visualizer [state]="step.state" />
                    }
                    @case ('linked-list') {
                      <app-linked-list-visualizer [state]="step.state" />
                    }
                    @case ('tree-heap') {
                      <app-tree-heap-visualizer [state]="step.state" />
                    }
                    @case ('grid-graph') {
                      <app-grid-graph-visualizer [state]="step.state" />
                    }
                    @case ('dp-table') {
                      <app-dp-table-visualizer [state]="step.state" />
                    }
                  }
                }

                <p class="text-[11px] text-ink-muted">
                  Shortcuts: <kbd class="rounded border border-border-subtle px-1">Space</kbd> play/pause ·
                  <kbd class="rounded border border-border-subtle px-1">←</kbd> /
                  <kbd class="rounded border border-border-subtle px-1">→</kbd> step
                </p>
              </div>

              <div class="min-w-0 xl:col-span-5">
                <app-code-state-panel
                  [problem]="p"
                  [approach]="approach()"
                  [currentStep]="player.currentStep()"
                />
              </div>
            </div>
          } @else {
            <div class="rounded-xl border border-border-subtle bg-surface p-6 space-y-3">
              <h2 class="text-lg font-bold text-ink">
                Phase 4 Interactive Visualizer Planned ({{ p.visualizer }})
              </h2>
              <p class="text-sm text-ink-secondary">
                Phases 1–3 include full interactive step-by-step visualization for Array/Pointer and Stack/Queue problems.
                You can study this problem’s progressive hints, complexity breakdown, aligned TypeScript/JavaScript reference code, and track spaced-repetition mastery right now.
              </p>
              <div class="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  (click)="activeTab.set('journal')"
                  class="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong"
                >
                  Open Understanding Journal
                </button>
              </div>

              <div class="pt-4">
                <app-code-state-panel [problem]="p" approach="optimal" [currentStep]="null" />
              </div>
            </div>
          }
        } @else if (activeTab() === 'practice') {
          <app-problem-brief [problem]="p" [collapsible]="true" />
          <app-code-practice [problem]="p" />
        } @else {
          <app-understanding-journal [problem]="p" />
        }
      </div>
    } @else {
      <div class="rounded-xl border border-border-subtle bg-surface p-8 text-center space-y-3">
        <h1 id="main-content" tabindex="-1" class="text-xl font-bold text-ink">Problem not found</h1>
        <p class="text-sm text-ink-secondary">That problem ID is not in the curated catalog.</p>
        <a
          routerLink="/problems"
          class="inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          Return to Problem Explorer
        </a>
      </div>
    }
  `,
})
export class WorkspaceComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly titleService = inject(Title);
  private readonly bank = inject(ProblemBankService);
  protected readonly progress = inject(ProgressService);
  protected readonly player = inject(TracePlayerService);

  private readonly problemId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' }
  );

  protected readonly problem = computed(() => this.bank.getById(this.problemId()));
  protected readonly traceReg = computed(() => {
    const p = this.problem();
    return p ? getTraceRegistration(p.id) : undefined;
  });

  protected readonly problemProgress = computed(() =>
    this.progress.getProgress(this.problemId())
  );

  protected readonly masteryLevels: MasteryLevel[] = [
    'unseen',
    'visualized',
    'guided',
    'solved-solo',
    'can-explain',
  ];
  protected readonly masteryLabels = MASTERY_LABELS;

  protected readonly activeTab = signal<WorkspaceTab>('visualizer');
  protected readonly approach = signal<AlgorithmApproach>('optimal');
  protected readonly selectedPresetId = signal<string>('');
  protected readonly usingCustomInput = signal(false);
  protected readonly customInputText = signal('');
  protected readonly customInputError = signal('');
  protected readonly activeInput = signal<Record<string, unknown>>({});
  protected readonly patternRevealed = signal(false);

  constructor() {
    this.destroyRef.onDestroy(() => this.player.pause());

    effect(() => {
      const p = this.problem();
      untracked(() => {
        if (!p) {
          this.titleService.setTitle('Problem Not Found | AlgoLens');
          return;
        }

        this.titleService.setTitle(`${p.title} | AlgoLens`);
        this.patternRevealed.set(false);
        this.approach.set('optimal');
        this.customInputError.set('');
        this.usingCustomInput.set(false);

        if (p.visualizerReady && p.presets.length > 0) {
          this.activeTab.set('visualizer');
          const first = p.presets[0];
          this.selectedPresetId.set(first.id);
          this.activeInput.set(first.input);
          const reg = getTraceRegistration(p.id);
          this.customInputText.set(reg ? reg.formatInput(first.input) : '');
          this.progress.markVisualized(p.id);
        } else {
          this.activeTab.set('journal');
        }
      });
    });

    effect(() => {
      const p = this.problem();
      const reg = this.traceReg();
      const inputData = this.activeInput();
      const mode = this.approach();
      if (!p || !p.visualizerReady || !reg || Object.keys(inputData).length === 0) {
        return;
      }
      untracked(() => {
        const trace = reg.generate(inputData, p.hasBruteTrace ? mode : 'optimal');
        this.player.loadTrace(trace);
      });
    });
  }

  @HostListener('window:keydown', ['$event'])
  onWindowKeydown(event: KeyboardEvent): void {
    if (this.activeTab() !== 'visualizer') return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    if (event.code === 'Space') {
      event.preventDefault();
      this.player.togglePlay();
    } else if (event.code === 'ArrowRight') {
      event.preventDefault();
      this.player.stepForward();
    } else if (event.code === 'ArrowLeft') {
      event.preventDefault();
      this.player.stepBackward();
    }
  }

  protected selectPreset(presetId: string): void {
    const p = this.problem();
    const preset = p?.presets.find((item) => item.id === presetId);
    const reg = this.traceReg();
    if (!preset || !reg) return;
    this.selectedPresetId.set(preset.id);
    this.usingCustomInput.set(false);
    this.customInputError.set('');
    this.customInputText.set(reg.formatInput(preset.input));
    this.activeInput.set(preset.input);
  }

  protected setApproach(mode: AlgorithmApproach): void {
    this.approach.set(mode);
  }

  protected applyCustomInput(event: Event): void {
    event.preventDefault();
    const reg = this.traceReg();
    if (!reg) return;
    const parsed = reg.parseInput(this.customInputText());
    if (!parsed.ok) {
      this.customInputError.set(parsed.error);
      return;
    }
    this.customInputError.set('');
    this.usingCustomInput.set(true);
    this.activeInput.set(parsed.input);
  }

  protected onMasteryChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value as MasteryLevel;
    this.progress.setMastery(this.problemId(), val);
  }
}
