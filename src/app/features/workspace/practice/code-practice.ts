import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Problem } from '../../../core/models/problem.model';
import { ProgressService } from '../../../core/services/progress.service';
import { CodeRunnerService } from './code-runner.service';
import { DS_CREATION_SNIPPETS } from './ds-runtime-harness';
import { getPracticeChallenge } from './practice-challenges.data';
import { CodeRunResult, PracticeLanguage } from './practice.model';

const CODE_DRAFTS_STORAGE_KEY = 'algopane-code-drafts-v1';
const LEGACY_CODE_DRAFTS_STORAGE_KEY = 'algolens-code-drafts-v1';

const PRACTICE_LANG_LABELS: Record<PracticeLanguage, string> = {
  javascript: 'JavaScript (Live Tests)',
  typescript: 'TypeScript',
  python: 'Python',
};

@Component({
  selector: 'app-code-practice',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (challenge(); as ch) {
      <div class="space-y-4">
        <!-- Toolbar -->
        <section
          aria-label="Code practice controls"
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3.5"
        >
          <div class="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Practice language"
              class="inline-flex rounded-lg border border-border-subtle bg-muted p-0.5"
            >
              @for (lang of languages; track lang) {
                <button
                  type="button"
                  (click)="language.set(lang)"
                  [attr.aria-pressed]="language() === lang"
                  class="rounded-md px-3 py-1.5 text-xs font-semibold transition"
                  [class]="
                    language() === lang
                      ? 'bg-accent text-white'
                      : 'text-ink-secondary hover:text-ink'
                  "
                >
                  {{ langLabels[lang] }}
                </button>
              }
            </div>

            <div
              role="group"
              aria-label="Starter scaffold mode"
              class="inline-flex rounded-lg border border-border-subtle bg-muted p-0.5"
            >
              <button
                type="button"
                (click)="loadScaffold('guided')"
                class="rounded-md px-2.5 py-1.5 text-xs font-semibold transition"
                [class]="
                  scaffoldMode() === 'guided'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                "
              >
                Guided Scaffold
              </button>
              <button
                type="button"
                (click)="loadScaffold('blank')"
                class="rounded-md px-2.5 py-1.5 text-xs font-semibold transition"
                [class]="
                  scaffoldMode() === 'blank'
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                "
              >
                Blank Interview Mode
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            @if (draftStatus()) {
              <span class="text-[11px] font-medium text-ink-muted">{{ draftStatus() }}</span>
            }
            <button
              type="button"
              (click)="resetCurrentDraft()"
              class="min-h-[34px] rounded-lg border border-border-subtle bg-muted px-3 text-xs font-semibold text-ink-secondary hover:border-border-strong hover:text-ink"
            >
              Reset Starter
            </button>
            @if (language() === 'javascript') {
              <button
                type="button"
                (click)="runTests()"
                [disabled]="isRunning()"
                class="min-h-[34px] rounded-lg bg-success px-4 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {{ isRunning() ? 'Running...' : 'Run Tests' }}
              </button>
            }
          </div>
        </section>

        @if (language() !== 'javascript') {
          <div class="rounded-xl border border-border-subtle bg-elevated/60 px-4 py-2.5 text-xs text-ink-secondary">
            Live automated test execution runs in <strong class="text-ink">JavaScript</strong>. Use
            {{ langLabels[language()] }} here to practice language-specific syntax and compare against the Reference Solution drawer on the right.
          </div>
        }

        <!-- Split Workspace: Editor (7) + Tests / DS Creation Helper / Guarded Reference (5) -->
        <div class="grid gap-5 xl:grid-cols-12">
          <!-- Editor Pane -->
          <div class="space-y-3 xl:col-span-7">
            <div class="overflow-hidden rounded-xl border border-border-subtle bg-surface">
              <div class="flex items-center justify-between border-b border-border-subtle bg-muted px-3.5 py-2">
                <span class="font-mono text-xs font-semibold text-ink">
                  Entry: {{ ch.entryName }} ({{ ch.runnerKind === 'class-ops' ? 'Class' : 'Function' }})
                </span>
                <span class="text-[11px] text-ink-muted">Tab inserts 2 spaces · Auto-saved</span>
              </div>

              <label for="practice-code-editor" class="visually-hidden">
                Write your {{ problem().title }} code in {{ langLabels[language()] }}
              </label>
              <textarea
                id="practice-code-editor"
                [value]="code()"
                (input)="onCodeInput($event)"
                (keydown)="onEditorKeydown($event)"
                spellcheck="false"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="off"
                rows="16"
                class="min-h-[340px] w-full resize-y border-0 bg-code-bg p-4 font-mono text-xs leading-relaxed text-ink focus:outline-none"
              ></textarea>
            </div>

            <!-- Collapsible DS Creation Helper -->
            <div class="hint-accordion">
              <details>
                <summary>
                  <span>How to Create the Data Structure — {{ dsSnippet().title }}</span>
                </summary>
                <div class="space-y-3 border-t border-border-subtle p-4">
                  <p class="text-xs leading-relaxed text-ink-secondary">
                    <strong class="text-ink">Why &amp; How:</strong> {{ ch.dataStructureCreationNote }}
                  </p>
                  <p class="text-[11px] text-ink-muted">{{ dsSnippet().summary }}</p>
                  <pre
                    class="overflow-auto rounded-lg border border-border-subtle bg-code-bg p-3 font-mono text-xs leading-relaxed text-ink"
                  ><code>{{ dsSnippet().code[language()] }}</code></pre>

                  <div class="flex flex-wrap gap-2 pt-1">
                    <a
                      [routerLink]="['/foundations']"
                      [queryParams]="{ tab: 'ds', topic: ch.relatedDsGuideId }"
                      class="rounded-lg border border-accent/40 bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-ink hover:underline"
                    >
                      Open Data Structure Guide →
                    </a>
                    <a
                      [routerLink]="['/foundations']"
                      [queryParams]="{ tab: 'algo', topic: ch.relatedAlgoGuideId }"
                      class="rounded-lg border border-border-strong bg-muted px-3 py-1.5 text-xs font-semibold text-ink hover:bg-elevated"
                    >
                      Open Algorithm Template →
                    </a>
                  </div>
                </div>
              </details>
            </div>
          </div>

          <!-- Results & Reference Pane -->
          <div class="space-y-4 xl:col-span-5">
            <section
              aria-label="Test case results"
              aria-live="polite"
              class="rounded-xl border border-border-subtle bg-surface p-4 space-y-3"
            >
              <div class="flex items-center justify-between gap-2">
                <h2 class="text-sm font-bold text-ink">Test Suite ({{ ch.testCases.length }} Cases)</h2>
                @if (runResult(); as res) {
                  <span class="font-mono text-xs text-ink-muted">{{ res.durationMs }} ms</span>
                }
              </div>

              @if (runResult(); as res) {
                @if (res.compileError) {
                  <div
                    role="alert"
                    class="rounded-lg border border-danger bg-danger-soft p-3 text-xs text-danger"
                  >
                    <div class="font-bold">{{ res.timedOut ? 'Timeout' : 'Syntax / Setup Error' }}</div>
                    <p class="mt-1 font-mono whitespace-pre-wrap">{{ res.compileError }}</p>
                  </div>
                } @else {
                  <div
                    class="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs"
                    [class]="
                      res.ok
                        ? 'border-success bg-success-soft text-success'
                        : 'border-warning bg-warning-soft text-warning'
                    "
                  >
                    <span class="font-bold">
                      {{ res.passedCount }} / {{ res.totalCount }} tests passed
                    </span>

                    @if (res.ok && !markedSolo()) {
                      <button
                        type="button"
                        (click)="markSolvedSolo()"
                        class="rounded-md bg-success px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
                      >
                        Mark Mastery: Solved Solo
                      </button>
                    } @else if (markedSolo()) {
                      <span class="text-[11px] font-bold">Mastery updated: Solved Solo!</span>
                    }
                  </div>

                  <div class="space-y-2">
                    @for (tc of res.results; track $index) {
                      <div class="rounded-lg border border-border-subtle bg-muted p-2.5 text-xs space-y-1">
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-semibold text-ink">{{ tc.name }}</span>
                          <span
                            class="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                            [class]="
                              tc.passed
                                ? 'bg-success-soft text-success'
                                : 'bg-danger-soft text-danger'
                            "
                          >
                            {{ tc.passed ? 'PASS' : 'FAIL' }}
                          </span>
                        </div>
                        <div class="font-mono text-[11px] text-ink-secondary">
                          In: {{ tc.inputDisplay }}
                        </div>
                        <div class="font-mono text-[11px] text-ink-secondary">
                          Expected: {{ tc.expectedDisplay }}
                        </div>
                        @if (!tc.passed) {
                          <div class="font-mono text-[11px] text-danger">
                            Actual: {{ tc.error ? 'Error: ' + tc.error : tc.actualDisplay }}
                          </div>
                        }
                      </div>
                    }
                  </div>
                }

                @if (res.logs.length > 0) {
                  <div class="rounded-lg border border-border-subtle bg-code-bg p-2.5 space-y-1">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                      Console Output
                    </div>
                    <pre class="font-mono text-[11px] text-ink-secondary whitespace-pre-wrap">{{
                      res.logs.join('\n')
                    }}</pre>
                  </div>
                }
              } @else {
                <p class="text-xs text-ink-secondary">
                  Click <strong class="text-ink">Run Tests</strong> to verify your JavaScript implementation against edge cases and invariants.
                </p>
                <div class="space-y-1.5">
                  @for (tc of ch.testCases; track $index) {
                    <div class="rounded-lg border border-border-subtle bg-muted px-3 py-2 text-xs">
                      <div class="font-semibold text-ink">{{ tc.name }}</div>
                      <div class="mt-0.5 font-mono text-[11px] text-ink-muted">
                        {{ tc.inputDisplay }} → {{ tc.expectedDisplay }}
                      </div>
                    </div>
                  }
                </div>
              }
            </section>

            <!-- Anti-Copy-Paste Guarded Reference Solution -->
            <section class="rounded-xl border border-border-subtle bg-surface p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 class="text-sm font-bold text-ink">Reference Solution</h2>
                  <p class="text-[11px] text-ink-muted">
                    Try writing or running your attempt first—revealing too soon skips active recall.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="showReference.set(!showReference())"
                  [attr.aria-expanded]="showReference()"
                  class="min-h-[32px] rounded-lg border border-border-strong bg-muted px-3 text-xs font-semibold text-ink hover:bg-elevated"
                >
                  {{ showReference() ? 'Hide Solution' : 'Reveal Reference Solution' }}
                </button>
              </div>

              @if (showReference()) {
                <pre
                  class="max-h-[320px] overflow-auto rounded-lg border border-border-subtle bg-code-bg p-3 font-mono text-xs leading-relaxed text-ink"
                ><code>{{ ch.referenceSolution[language()] }}</code></pre>
              }
            </section>
          </div>
        </div>
      </div>
    } @else {
      <div class="rounded-xl border border-border-subtle bg-surface p-6 text-sm text-ink-secondary">
        Practice challenge metadata not found for this problem.
      </div>
    }
  `,
})
export class CodePracticeComponent {
  readonly problem = input.required<Problem>();

  private readonly destroyRef = inject(DestroyRef);
  private readonly runner = inject(CodeRunnerService);
  private readonly progress = inject(ProgressService);

  protected readonly languages: PracticeLanguage[] = ['javascript', 'typescript', 'python'];
  protected readonly langLabels = PRACTICE_LANG_LABELS;

  protected readonly language = signal<PracticeLanguage>('javascript');
  protected readonly scaffoldMode = signal<'guided' | 'blank'>('guided');
  protected readonly code = signal('');
  protected readonly isRunning = signal(false);
  protected readonly runResult = signal<CodeRunResult | null>(null);
  protected readonly showReference = signal(false);
  protected readonly draftStatus = signal('');
  protected readonly markedSolo = signal(false);

  protected readonly challenge = computed(() => getPracticeChallenge(this.problem().id));
  protected readonly dsSnippet = computed(() => {
    const key = this.challenge()?.dsHelperKey ?? 'none';
    return DS_CREATION_SNIPPETS[key];
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.runner.cancelActiveRun());

    effect(() => {
      const p = this.problem();
      const lang = this.language();
      untracked(() => {
        const ch = getPracticeChallenge(p.id);
        this.runResult.set(null);
        this.showReference.set(false);
        this.markedSolo.set(false);
        this.draftStatus.set('');
        this.runner.cancelActiveRun();
        this.isRunning.set(false);

        if (!ch) {
          this.code.set('');
          return;
        }
        const saved = this.readDraft(p.id, lang);
        if (saved !== null) {
          this.code.set(saved);
          this.draftStatus.set('Loaded saved draft');
        } else {
          const mode = this.scaffoldMode();
          this.code.set(mode === 'blank' ? ch.starterBlank[lang] : ch.starterGuided[lang]);
        }
      });
    });
  }

  protected onCodeInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.code.set(value);
    this.saveDraft(this.problem().id, this.language(), value);
    this.draftStatus.set('Saved locally');
  }

  protected onEditorKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;
    event.preventDefault();
    const textarea = event.target as HTMLTextAreaElement;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const current = this.code();
    const next = current.slice(0, start) + '  ' + current.slice(end);
    this.code.set(next);
    textarea.value = next;
    textarea.selectionStart = start + 2;
    textarea.selectionEnd = start + 2;
    this.saveDraft(this.problem().id, this.language(), next);
    this.draftStatus.set('Saved locally');
  }

  protected loadScaffold(mode: 'guided' | 'blank'): void {
    const ch = this.challenge();
    if (!ch) return;
    this.scaffoldMode.set(mode);
    const starter = mode === 'blank' ? ch.starterBlank[this.language()] : ch.starterGuided[this.language()];
    this.code.set(starter);
    this.saveDraft(this.problem().id, this.language(), starter);
    this.runResult.set(null);
    this.draftStatus.set(mode === 'blank' ? 'Blank template loaded' : 'Guided scaffold loaded');
  }

  protected resetCurrentDraft(): void {
    const ch = this.challenge();
    if (!ch) return;
    this.removeDraft(this.problem().id, this.language());
    const mode = this.scaffoldMode();
    this.code.set(mode === 'blank' ? ch.starterBlank[this.language()] : ch.starterGuided[this.language()]);
    this.runResult.set(null);
    this.draftStatus.set('Reset to starter');
  }

  protected async runTests(): Promise<void> {
    const ch = this.challenge();
    if (!ch || this.language() !== 'javascript') return;
    this.isRunning.set(true);
    this.markedSolo.set(false);
    try {
      const res = await this.runner.runJavaScript(this.code(), ch);
      this.runResult.set(res);
    } finally {
      this.isRunning.set(false);
    }
  }

  protected markSolvedSolo(): void {
    this.progress.setMastery(this.problem().id, 'solved-solo');
    this.markedSolo.set(true);
  }

  private readAllDrafts(): Record<string, string> {
    try {
      const raw = localStorage.getItem(CODE_DRAFTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string>;
        return parsed && typeof parsed === 'object' ? parsed : {};
      }
      const legacyRaw = localStorage.getItem(LEGACY_CODE_DRAFTS_STORAGE_KEY);
      if (!legacyRaw) return {};
      const parsedLegacy = JSON.parse(legacyRaw) as Record<string, string>;
      if (parsedLegacy && typeof parsedLegacy === 'object') {
        localStorage.setItem(CODE_DRAFTS_STORAGE_KEY, JSON.stringify(parsedLegacy));
        return parsedLegacy;
      }
      return {};
    } catch {
      return {};
    }
  }

  private readDraft(problemId: string, lang: PracticeLanguage): string | null {
    const parsed = this.readAllDrafts();
    const val = parsed[`${problemId}::${lang}`];
    return typeof val === 'string' ? val : null;
  }

  private saveDraft(problemId: string, lang: PracticeLanguage, value: string): void {
    try {
      const parsed = this.readAllDrafts();
      parsed[`${problemId}::${lang}`] = value;
      localStorage.setItem(CODE_DRAFTS_STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // Ignore storage quota / restricted mode errors.
    }
  }

  private removeDraft(problemId: string, lang: PracticeLanguage): void {
    try {
      const parsed = this.readAllDrafts();
      delete parsed[`${problemId}::${lang}`];
      localStorage.setItem(CODE_DRAFTS_STORAGE_KEY, JSON.stringify(parsed));
    } catch {
      // Ignore storage errors cleanly.
    }
  }
}
