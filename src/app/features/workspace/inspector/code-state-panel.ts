import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CodeLanguage, Problem } from '../../../core/models/problem.model';
import { AlgorithmApproach, AlgorithmStep } from '../../../core/models/trace.model';

interface VariableRow {
  name: string;
  value: string;
  changed: boolean;
}

@Component({
  selector: 'app-code-state-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-w-0 flex-col gap-4">
      <!-- Code Viewer -->
      <section class="overflow-hidden rounded-xl border border-border-subtle bg-surface">
        <div
          class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-muted px-3 py-2"
        >
          <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Code language">
            @for (lang of languageTabs; track lang.id) {
              @if (hasLanguage(lang.id)) {
                <button
                  type="button"
                  (click)="selectedLang.set(lang.id)"
                  [attr.aria-pressed]="activeLanguage() === lang.id"
                  class="rounded-md px-2.5 py-1 text-xs font-semibold transition"
                  [class]="
                    activeLanguage() === lang.id
                      ? 'bg-accent text-white'
                      : 'text-ink-secondary hover:bg-surface'
                  "
                >
                  {{ lang.label }}
                </button>
              } @else {
                <span
                  class="rounded-md border border-dashed border-border-subtle px-2 py-1 text-[11px] font-medium text-ink-muted"
                  title="Python snippets can be added to problem.code.python"
                >
                  {{ lang.label }} (soon)
                </span>
              }
            }
          </div>

          <span class="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            {{ approach() === 'brute' ? 'Brute Force' : 'Optimal' }}
          </span>
        </div>

        <div class="bg-code-bg p-2">
          <ol class="m-0 list-none space-y-0.5 p-0 font-mono text-xs leading-6">
            @for (line of codeLines(); track $index) {
              <li
                class="flex min-w-0 items-baseline gap-3 rounded-md px-2 py-0.5 transition-colors"
                [class]="
                  currentStep()?.activeLine === $index + 1
                    ? 'bg-code-line-active font-semibold text-ink ring-1 ring-accent/40'
                    : 'text-ink-secondary'
                "
              >
                <span
                  class="w-5 shrink-0 select-none text-right text-[11px]"
                  [class]="
                    currentStep()?.activeLine === $index + 1 ? 'text-accent font-bold' : 'text-ink-muted'
                  "
                >
                  {{ $index + 1 }}
                </span>
                <pre class="m-0 min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere] font-mono">{{
                  line || ' '
                }}</pre>
              </li>
            }
          </ol>
        </div>
      </section>

      <!-- Variable Watcher -->
      @if (currentStep(); as step) {
        <section class="rounded-xl border border-border-subtle bg-surface p-3">
          <div class="mb-2 flex items-center justify-between gap-2">
            <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Variable State Inspector
            </h3>
            <span class="font-mono text-xs text-ink-muted">
              Ops: <strong class="text-ink">{{ step.operationCount }}</strong>
            </span>
          </div>

          @if (variableRows().length === 0) {
            <p class="text-xs text-ink-muted">No variables tracked on this step.</p>
          } @else {
            <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
              @for (row of variableRows(); track row.name) {
                <div
                  class="min-w-0 rounded-lg border px-2.5 py-1.5"
                  [class]="
                    row.changed
                      ? 'border-accent bg-accent-soft text-accent-ink'
                      : 'border-border-subtle bg-muted text-ink'
                  "
                >
                  <div class="truncate text-[11px] font-medium text-ink-muted">{{ row.name }}</div>
                  <div class="truncate font-mono text-xs font-bold">{{ row.value }}</div>
                </div>
              }
            </div>
          }
        </section>
      }
    </div>
  `,
})
export class CodeStatePanelComponent {
  readonly problem = input.required<Problem>();
  readonly approach = input.required<AlgorithmApproach>();
  readonly currentStep = input<AlgorithmStep | null>(null);

  protected readonly selectedLang = signal<CodeLanguage>('pseudocode');

  protected readonly languageTabs: { id: CodeLanguage; label: string }[] = [
    { id: 'pseudocode', label: 'Pseudocode' },
    { id: 'typescript', label: 'TypeScript' },
    { id: 'javascript', label: 'JavaScript' },
    { id: 'python', label: 'Python' },
  ];

  protected hasLanguage(lang: CodeLanguage): boolean {
    const code = this.problem().code[lang];
    if (!code) return false;
    return this.approach() === 'brute' ? Boolean(code.brute?.length) : code.optimal.length > 0;
  }

  protected readonly activeLanguage = computed<CodeLanguage>(() => {
    const chosen = this.selectedLang();
    if (this.hasLanguage(chosen)) return chosen;
    return 'pseudocode';
  });

  protected readonly codeLines = computed<string[]>(() => {
    const code = this.problem().code[this.activeLanguage()] ?? this.problem().code.pseudocode;
    if (!code) return [];
    if (this.approach() === 'brute' && code.brute) return code.brute;
    return code.optimal;
  });

  protected readonly variableRows = computed<VariableRow[]>(() => {
    const step = this.currentStep();
    if (!step) return [];
    const changed = new Set(step.changedVariables ?? []);
    return Object.entries(step.variables).map(([name, val]) => ({
      name,
      value: val === null ? '—' : String(val),
      changed: changed.has(name),
    }));
  });
}
