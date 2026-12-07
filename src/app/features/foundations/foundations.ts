import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ProblemBankService } from '../../core/services/problem-bank.service';
import { ALGORITHM_GUIDES } from './foundations-algo.data';
import { DATA_STRUCTURE_GUIDES } from './foundations-ds.data';
import { FoundationLanguage } from './foundations.model';

type FoundationsTab = 'ds' | 'algo';

const LANGUAGE_LABELS: Record<FoundationLanguage, string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  python: 'Python',
};

@Component({
  selector: 'app-foundations',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="foundations-page space-y-6">
      <!-- Header -->
      <section class="rounded-2xl border border-border-subtle bg-surface p-6">
        <div class="max-w-3xl space-y-2">
          <h1 id="main-content" tabindex="-1" class="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Data Structures &amp; Algorithms Foundations
          </h1>
          <p class="text-sm leading-relaxed text-ink-secondary">
            Learn plain-English definitions, Big-O trade-offs, and step-by-step code showing how each data structure is built from scratch and wired inside interview algorithms.
          </p>
        </div>
      </section>

      <!-- Pinned Language Selector Bar -->
      <div class="foundations-lang-sticky">
        <div
          class="foundations-lang-bar flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle px-4 py-2.5"
        >
          <span class="text-xs font-semibold text-ink-secondary">
            Code Language
            <span class="hidden text-ink-muted sm:inline">
              · Applies to all {{
                activeTab() === 'ds'
                  ? dsGuides.length + ' data structures'
                  : algoGuides.length + ' algorithms'
              }}
            </span>
          </span>

          <div
            role="group"
            aria-label="Reference code language"
            class="inline-flex rounded-xl border border-border-subtle bg-muted p-1"
          >
            @for (lang of languages; track lang) {
              <button
                type="button"
                (click)="language.set(lang)"
                [attr.aria-pressed]="language() === lang"
                class="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                [class]="
                  language() === lang
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                "
              >
                {{ languageLabels[lang] }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Tabs + Search + Topic Jump Bar -->
      <section class="space-y-3 rounded-xl border border-border-subtle bg-surface p-4" aria-label="Foundations filters">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Reference section"
            class="inline-flex rounded-xl border border-border-subtle bg-muted p-1"
          >
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'ds'"
              (click)="switchTab('ds')"
              class="rounded-lg px-4 py-1.5 text-xs font-semibold transition"
              [class]="
                activeTab() === 'ds'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              "
            >
              Data Structures From Scratch ({{ dsGuides.length }})
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'algo'"
              (click)="switchTab('algo')"
              class="rounded-lg px-4 py-1.5 text-xs font-semibold transition"
              [class]="
                activeTab() === 'algo'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-secondary hover:text-ink'
              "
            >
              Algorithms &amp; Patterns ({{ algoGuides.length }})
            </button>
          </div>

          <div class="min-w-[220px] flex-1 max-w-sm">
            <label for="foundations-search" class="visually-hidden">Search data structures and algorithms</label>
            <input
              id="foundations-search"
              type="search"
              [value]="searchQuery()"
              (input)="onSearchInput($event)"
              placeholder="Filter by structure, pattern, or cue..."
              class="min-h-[38px] w-full rounded-lg border border-border-subtle bg-muted px-3 text-xs text-ink placeholder:text-ink-muted"
            />
          </div>
        </div>

        <!-- Topic Jump Pills -->
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            (click)="selectedTopicId.set('')"
            [attr.aria-pressed]="selectedTopicId() === ''"
            class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition"
            [class]="
              selectedTopicId() === ''
                ? 'border-accent bg-accent-soft text-accent-ink'
                : 'border-border-subtle bg-muted text-ink-secondary hover:border-border-strong'
            "
          >
            Show All
          </button>
          @if (activeTab() === 'ds') {
            @for (ds of dsGuides; track ds.id) {
              <button
                type="button"
                (click)="selectTopic(ds.id)"
                [attr.aria-pressed]="selectedTopicId() === ds.id"
                class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition"
                [class]="
                  selectedTopicId() === ds.id
                    ? 'border-accent bg-accent-soft text-accent-ink'
                    : 'border-border-subtle bg-muted text-ink-secondary hover:border-border-strong'
                "
              >
                {{ ds.name }}
              </button>
            }
          } @else {
            @for (algo of algoGuides; track algo.id) {
              <button
                type="button"
                (click)="selectTopic(algo.id)"
                [attr.aria-pressed]="selectedTopicId() === algo.id"
                class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition"
                [class]="
                  selectedTopicId() === algo.id
                    ? 'border-accent bg-accent-soft text-accent-ink'
                    : 'border-border-subtle bg-muted text-ink-secondary hover:border-border-strong'
                "
              >
                {{ algo.pattern }}
              </button>
            }
          }
        </div>
      </section>

      <div aria-live="polite" class="visually-hidden">{{ copyAnnouncement() }}</div>

      <!-- Data Structures Tab -->
      @if (activeTab() === 'ds') {
        @if (filteredDsGuides().length === 0) {
          <div class="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-ink-secondary">
            No data structures match "{{ searchQuery() }}". Clear the search or select Show All.
          </div>
        } @else {
          <div class="space-y-5">
            @for (ds of filteredDsGuides(); track ds.id) {
              <article
                class="rounded-2xl border bg-surface p-5 space-y-4 transition"
                [class]="
                  selectedTopicId() === ds.id
                    ? 'border-accent ring-1 ring-accent/30'
                    : 'border-border-subtle'
                "
              >
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 class="text-lg font-extrabold text-ink">{{ ds.name }}</h2>
                    <p class="text-xs font-semibold text-accent">{{ ds.tagline }}</p>
                  </div>

                  <button
                    type="button"
                    (click)="copySnippet(ds.id, ds.code[language()])"
                    class="min-h-[32px] rounded-lg border border-border-strong bg-muted px-3 text-xs font-semibold text-ink hover:bg-elevated"
                  >
                    {{ copiedId() === ds.id ? 'Copied!' : 'Copy ' + languageLabels[language()] }}
                  </button>
                </div>

                <p class="text-sm leading-relaxed text-ink-secondary">{{ ds.definition }}</p>

                <div class="rounded-xl border border-border-subtle bg-elevated/60 p-3 text-xs text-ink-secondary">
                  <strong class="text-ink">Mental Model:</strong> {{ ds.mentalModel }}
                </div>

                <!-- Complexity Table -->
                <dl class="grid grid-cols-2 gap-2 rounded-xl border border-border-subtle bg-muted p-3 text-xs sm:grid-cols-5">
                  <div>
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Access</dt>
                    <dd class="mt-0.5 font-mono font-semibold text-ink">{{ ds.complexity.access }}</dd>
                  </div>
                  <div>
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Search</dt>
                    <dd class="mt-0.5 font-mono font-semibold text-ink">{{ ds.complexity.search }}</dd>
                  </div>
                  <div>
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Insert</dt>
                    <dd class="mt-0.5 font-mono font-semibold text-ink">{{ ds.complexity.insert }}</dd>
                  </div>
                  <div>
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Delete</dt>
                    <dd class="mt-0.5 font-mono font-semibold text-ink">{{ ds.complexity.delete }}</dd>
                  </div>
                  <div>
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-ink-muted">Space</dt>
                    <dd class="mt-0.5 font-mono font-semibold text-ink">{{ ds.complexity.space }}</dd>
                  </div>
                </dl>

                <div class="grid gap-4 lg:grid-cols-12">
                  <div class="space-y-3 lg:col-span-5">
                    <div>
                      <h3 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                        How to Create It From Scratch
                      </h3>
                      <ol class="mt-1.5 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-ink-secondary">
                        @for (step of ds.howToCreateSteps; track $index) {
                          <li>{{ step }}</li>
                        }
                      </ol>
                    </div>

                    <div>
                      <h3 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                        When Interviews Expect It
                      </h3>
                      <ul class="mt-1.5 list-disc space-y-1 pl-4 text-xs text-ink-secondary">
                        @for (useCase of ds.whenToUse; track $index) {
                          <li>{{ useCase }}</li>
                        }
                      </ul>
                    </div>
                  </div>

                  <div class="lg:col-span-7">
                    <pre
                      class="max-h-[380px] overflow-auto rounded-xl border border-border-subtle bg-code-bg p-3.5 font-mono text-xs leading-relaxed text-ink"
                    ><code>{{ ds.code[language()] }}</code></pre>
                  </div>
                </div>

                @if (ds.relatedProblemIds.length > 0) {
                  <div class="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
                    <span class="text-xs font-semibold text-ink-muted">Practice with:</span>
                    @for (pid of ds.relatedProblemIds; track pid) {
                      @if (problemTitle(pid); as title) {
                        <a
                          [routerLink]="['/problem', pid]"
                          class="rounded-lg border border-border-subtle bg-muted px-2.5 py-1 text-xs font-semibold text-accent hover:border-accent hover:underline"
                        >
                          {{ title }} →
                        </a>
                      }
                    }
                  </div>
                }
              </article>
            }
          </div>
        }
      } @else {
        <!-- Algorithms Tab -->
        @if (filteredAlgoGuides().length === 0) {
          <div class="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-ink-secondary">
            No algorithms match "{{ searchQuery() }}". Clear the search or select Show All.
          </div>
        } @else {
          <div class="space-y-5">
            @for (algo of filteredAlgoGuides(); track algo.id) {
              <article
                class="rounded-2xl border bg-surface p-5 space-y-4 transition"
                [class]="
                  selectedTopicId() === algo.id
                    ? 'border-accent ring-1 ring-accent/30'
                    : 'border-border-subtle'
                "
              >
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <h2 class="text-lg font-extrabold text-ink">{{ algo.name }}</h2>
                      <span
                        class="rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-ink"
                      >
                        {{ algo.pattern }}
                      </span>
                    </div>
                    <div class="flex flex-wrap gap-3 font-mono text-xs text-ink-muted">
                      <span>Time: <strong class="text-ink">{{ algo.complexity.time }}</strong></span>
                      <span>Space: <strong class="text-ink">{{ algo.complexity.space }}</strong></span>
                    </div>
                  </div>

                  <button
                    type="button"
                    (click)="copySnippet(algo.id, algo.code[language()])"
                    class="min-h-[32px] rounded-lg border border-border-strong bg-muted px-3 text-xs font-semibold text-ink hover:bg-elevated"
                  >
                    {{ copiedId() === algo.id ? 'Copied!' : 'Copy ' + languageLabels[language()] }}
                  </button>
                </div>

                <p class="text-sm leading-relaxed text-ink-secondary">{{ algo.definition }}</p>

                <div class="grid gap-3 md:grid-cols-2">
                  <div class="rounded-xl border border-border-subtle bg-elevated/60 p-3 text-xs text-ink-secondary">
                    <strong class="text-ink">How It Creates &amp; Uses the Data Structure:</strong>
                    <p class="mt-1 leading-relaxed">{{ algo.dataStructureCreation }}</p>
                  </div>
                  <div class="rounded-xl border border-border-subtle bg-muted p-3 text-xs text-ink-secondary">
                    <strong class="text-ink">Key Invariant:</strong>
                    <p class="mt-1 leading-relaxed">{{ algo.invariant }}</p>
                  </div>
                </div>

                <div class="grid gap-4 lg:grid-cols-12">
                  <div class="space-y-2 lg:col-span-4">
                    <h3 class="text-xs font-bold uppercase tracking-wider text-ink-muted">
                      Recognition Cues
                    </h3>
                    <ul class="list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink-secondary">
                      @for (cue of algo.recognitionCues; track $index) {
                        <li>{{ cue }}</li>
                      }
                    </ul>
                  </div>

                  <div class="lg:col-span-8">
                    <pre
                      class="max-h-[360px] overflow-auto rounded-xl border border-border-subtle bg-code-bg p-3.5 font-mono text-xs leading-relaxed text-ink"
                    ><code>{{ algo.code[language()] }}</code></pre>
                  </div>
                </div>

                @if (algo.relatedProblemIds.length > 0) {
                  <div class="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
                    <span class="text-xs font-semibold text-ink-muted">Practice problems:</span>
                    @for (pid of algo.relatedProblemIds; track pid) {
                      @if (problemTitle(pid); as title) {
                        <a
                          [routerLink]="['/problem', pid]"
                          class="rounded-lg border border-border-subtle bg-muted px-2.5 py-1 text-xs font-semibold text-accent hover:border-accent hover:underline"
                        >
                          {{ title }} →
                        </a>
                      }
                    }
                  </div>
                }
              </article>
            }
          </div>
        }
      }
    </div>
  `,
})
export class FoundationsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly bank = inject(ProblemBankService);

  protected readonly dsGuides = DATA_STRUCTURE_GUIDES;
  protected readonly algoGuides = ALGORITHM_GUIDES;
  protected readonly languages: FoundationLanguage[] = ['typescript', 'javascript', 'python'];
  protected readonly languageLabels = LANGUAGE_LABELS;

  protected readonly activeTab = signal<FoundationsTab>('ds');
  protected readonly language = signal<FoundationLanguage>('typescript');
  protected readonly searchQuery = signal('');
  protected readonly selectedTopicId = signal('');
  protected readonly copiedId = signal('');
  protected readonly copyAnnouncement = signal('');

  private readonly routeParams = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => ({
        tab: params.get('tab'),
        topic: params.get('topic') ?? '',
      }))
    ),
    { initialValue: { tab: null as string | null, topic: '' } }
  );

  constructor() {
    effect(() => {
      const { tab, topic } = this.routeParams();
      untracked(() => {
        if (tab === 'ds' || tab === 'algo') {
          this.activeTab.set(tab);
        }
        if (topic) {
          const isDs = this.dsGuides.some((d) => d.id === topic);
          const isAlgo = this.algoGuides.some((a) => a.id === topic);
          if (isDs) {
            this.activeTab.set('ds');
            this.selectedTopicId.set(topic);
            this.searchQuery.set('');
          } else if (isAlgo) {
            this.activeTab.set('algo');
            this.selectedTopicId.set(topic);
            this.searchQuery.set('');
          }
        }
      });
    });
  }

  protected readonly filteredDsGuides = computed(() => {
    const topic = this.selectedTopicId();
    if (topic && this.activeTab() === 'ds') {
      return this.dsGuides.filter((g) => g.id === topic);
    }
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.dsGuides;
    return this.dsGuides.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        g.whenToUse.some((u) => u.toLowerCase().includes(q))
    );
  });

  protected readonly filteredAlgoGuides = computed(() => {
    const topic = this.selectedTopicId();
    if (topic && this.activeTab() === 'algo') {
      return this.algoGuides.filter((g) => g.id === topic);
    }
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.algoGuides;
    return this.algoGuides.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.pattern.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        g.dataStructureCreation.toLowerCase().includes(q) ||
        g.recognitionCues.some((c) => c.toLowerCase().includes(q))
    );
  });

  protected switchTab(tab: FoundationsTab): void {
    this.activeTab.set(tab);
    this.selectedTopicId.set('');
  }

  protected selectTopic(id: string): void {
    this.selectedTopicId.set(this.selectedTopicId() === id ? '' : id);
    this.searchQuery.set('');
  }

  protected onSearchInput(event: Event): void {
    this.selectedTopicId.set('');
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected problemTitle(problemId: string): string | undefined {
    return this.bank.getById(problemId)?.title;
  }

  protected copySnippet(id: string, code: string): void {
    this.copiedId.set(id);
    this.copyAnnouncement.set(`Copied ${this.languageLabels[this.language()]} code snippet.`);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {
        // Clipboard permission unavailable in restricted environments; visual state still updates.
      });
    }
  }
}
