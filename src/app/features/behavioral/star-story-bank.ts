import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BehavioralTheme,
  STAR_THEMES,
  StarStory,
} from '../../core/models/behavioral.model';
import { PrepProgressService } from '../../core/services/prep-progress.service';

function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

@Component({
  selector: 'app-star-story-bank',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Theme Coverage Matrix -->
      <section class="rounded-xl border border-border-subtle bg-surface p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-base font-bold text-ink">8-Theme Story Coverage Matrix</h2>
            <p class="text-xs text-ink-secondary">
              Prepare 5–6 versatile stories tagged across these themes so you can answer almost any Google, Microsoft, or Amazon prompt.
            </p>
          </div>
          <span class="font-mono text-xs font-semibold text-ink-muted">
            {{ prep.behavioralStats().coveredThemesCount }} / {{ prep.behavioralStats().totalThemesCount }} themes covered
          </span>
        </div>

        <div class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          @for (item of prep.themeCoverage(); track item.theme) {
            <div
              class="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
              [class]="
                item.count > 0
                  ? 'border-success/35 bg-success-soft text-success'
                  : 'border-warning/40 bg-warning-soft text-warning'
              "
            >
              <span class="font-semibold">{{ item.theme }}</span>
              <span class="font-mono font-bold">
                {{ item.count > 0 ? item.count + ' story' + (item.count > 1 ? 's' : '') : 'Gap' }}
              </span>
            </div>
          }
        </div>
      </section>

      <div class="grid gap-6 lg:grid-cols-12">
        <!-- Saved Stories Sidebar -->
        <section class="space-y-3 lg:col-span-5" aria-labelledby="saved-stories-heading">
          <div class="flex items-center justify-between gap-2">
            <h2 id="saved-stories-heading" class="text-base font-bold text-ink">
              Your STAR-L Stories ({{ prep.stories().length }})
            </h2>
            <button
              type="button"
              (click)="startNewStory()"
              class="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-strong"
            >
              + New Story
            </button>
          </div>

          @if (prep.stories().length === 0) {
            <div class="rounded-xl border border-border-subtle bg-surface p-5 text-sm text-ink-secondary">
              No stories saved yet. Use the editor to draft your first STAR-L story.
            </div>
          } @else {
            <ul class="space-y-2.5">
              @for (story of prep.stories(); track story.id) {
                <li
                  class="rounded-xl border p-3.5 transition"
                  [class]="
                    editingId() === story.id
                      ? 'border-accent bg-accent-soft/40'
                      : 'border-border-subtle bg-surface'
                  "
                >
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="text-sm font-bold text-ink">{{ story.title }}</span>
                        @if (story.isSample) {
                          <span class="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                            Sample
                          </span>
                        }
                      </div>
                      <p class="text-xs text-ink-muted">{{ story.projectContext }}</p>
                    </div>
                  </div>

                  <div class="mt-2 flex flex-wrap gap-1">
                    @for (t of story.themes; track t) {
                      <span class="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                        {{ t }}
                      </span>
                    }
                  </div>

                  <div class="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      (click)="editStory(story)"
                      class="rounded-lg border border-border-subtle bg-muted px-2.5 py-1 text-xs font-semibold text-ink hover:border-border-strong"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      (click)="deleteStory(story.id)"
                      class="rounded-lg border border-danger/30 bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              }
            </ul>
          }
        </section>

        <!-- STAR-L Story Editor + Live Balance Bar -->
        <form
          (ngSubmit)="onSaveStory()"
          class="space-y-4 rounded-xl border border-border-subtle bg-surface p-5 lg:col-span-7"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <div>
              <h2 class="text-base font-bold text-ink">
                {{ editingId() ? 'Edit STAR-L Story' : 'Draft New STAR-L Story' }}
              </h2>
              <p class="text-xs text-ink-muted">
                Aim for ~15% Situation/Task, ~55% Action ("I"), and ~30% Result + Learning.
              </p>
            </div>
            <span class="font-mono text-xs font-semibold text-ink-secondary">
              {{ balance().totalWords }} words (~{{ estimatedSeconds() }}s spoken)
            </span>
          </div>

          <!-- Live STAR-L Balance Bar -->
          <div class="space-y-2 rounded-lg border border-border-subtle bg-muted/60 p-3">
            <div class="flex h-3 overflow-hidden rounded-full bg-surface">
              <div
                class="bg-sky-500 transition-all"
                [style.width.%]="balance().stPct"
                title="Situation + Task"
              ></div>
              <div
                class="bg-indigo-600 transition-all"
                [style.width.%]="balance().aPct"
                title="Action"
              ></div>
              <div
                class="bg-emerald-600 transition-all"
                [style.width.%]="balance().rlPct"
                title="Result + Learning"
              ></div>
            </div>
            <div class="flex flex-wrap justify-between gap-2 text-[11px] font-semibold">
              <span class="text-sky-700 dark:text-sky-300">S+T: {{ balance().stPct }}%</span>
              <span class="text-accent-ink">Action ("I"): {{ balance().aPct }}%</span>
              <span class="text-success">Result + Learning: {{ balance().rlPct }}%</span>
            </div>
            <p class="text-xs text-ink-secondary">{{ coachingHint() }}</p>
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label for="story-title" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Story Title
              </label>
              <input
                id="story-title"
                name="title"
                type="text"
                required
                [ngModel]="title()"
                (ngModelChange)="title.set($event)"
                placeholder="e.g., Fixed Race Condition in Auth Flow"
                class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label for="story-context" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Project / Role Context
              </label>
              <input
                id="story-context"
                name="context"
                type="text"
                [ngModel]="projectContext()"
                (ngModelChange)="projectContext.set($event)"
                placeholder="e.g., Summer Internship / Capstone"
                class="mt-1.5 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              />
            </div>
          </div>

          <fieldset class="rounded-lg border border-border-subtle bg-muted/40 p-3">
            <legend class="px-1 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              Applicable Themes (Pick 1–3)
            </legend>
            <div class="mt-1.5 grid gap-2 sm:grid-cols-2">
              @for (theme of themesList; track theme; let i = $index) {
                <label [for]="'theme-chk-' + i" class="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-secondary">
                  <input
                    [id]="'theme-chk-' + i"
                    type="checkbox"
                    [checked]="selectedThemes().includes(theme)"
                    (change)="toggleTheme(theme)"
                    class="h-4 w-4 rounded accent-accent"
                  />
                  <span>{{ theme }}</span>
                </label>
              }
            </div>
          </fieldset>

          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label for="story-situation" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Situation (1–2 sentences)
              </label>
              <textarea
                id="story-situation"
                name="situation"
                rows="3"
                [ngModel]="situation()"
                (ngModelChange)="situation.set($event)"
                class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              ></textarea>
            </div>
            <div>
              <label for="story-task" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Task (Your specific goal)
              </label>
              <textarea
                id="story-task"
                name="task"
                rows="3"
                [ngModel]="task()"
                (ngModelChange)="task.set($event)"
                class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              ></textarea>
            </div>
          </div>

          <div>
            <label for="story-action" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              Action (Use "I" — technical steps, trade-offs, communication)
            </label>
            <textarea
              id="story-action"
              name="action"
              rows="4"
              [ngModel]="action()"
              (ngModelChange)="action.set($event)"
              class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
            ></textarea>
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label for="story-result" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Result (Metrics, reliability, user impact)
              </label>
              <textarea
                id="story-result"
                name="result"
                rows="3"
                [ngModel]="result()"
                (ngModelChange)="result.set($event)"
                class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              ></textarea>
            </div>
            <div>
              <label for="story-learning" class="block text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                Learning (What changed going forward?)
              </label>
              <textarea
                id="story-learning"
                name="learning"
                rows="3"
                [ngModel]="learning()"
                (ngModelChange)="learning.set($event)"
                class="mt-1 w-full rounded-lg border border-border-subtle bg-muted px-3 py-2 text-sm text-ink"
              ></textarea>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
            <div aria-live="polite" class="text-xs font-semibold text-success">
              {{ statusMsg() }}
            </div>
            <div class="flex items-center gap-2">
              @if (editingId()) {
                <button
                  type="button"
                  (click)="startNewStory()"
                  class="min-h-[38px] rounded-lg border border-border-subtle bg-muted px-3.5 text-xs font-semibold text-ink"
                >
                  Cancel Edit
                </button>
              }
              <button
                type="submit"
                class="min-h-[38px] rounded-lg bg-accent px-4 text-xs font-semibold text-white hover:bg-accent-strong"
              >
                Save STAR-L Story
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class StarStoryBankComponent {
  protected readonly prep = inject(PrepProgressService);
  protected readonly themesList = STAR_THEMES;

  protected readonly editingId = signal<string | null>(null);
  protected readonly title = signal('');
  protected readonly projectContext = signal('');
  protected readonly selectedThemes = signal<BehavioralTheme[]>(['Ownership']);
  protected readonly situation = signal('');
  protected readonly task = signal('');
  protected readonly action = signal('');
  protected readonly result = signal('');
  protected readonly learning = signal('');
  protected readonly statusMsg = signal('');

  protected readonly balance = computed(() => {
    const sWords = wordCount(this.situation());
    const tWords = wordCount(this.task());
    const aWords = wordCount(this.action());
    const rWords = wordCount(this.result());
    const lWords = wordCount(this.learning());
    const total = sWords + tWords + aWords + rWords + lWords;

    if (total === 0) {
      return { totalWords: 0, stPct: 0, aPct: 0, rlPct: 0 };
    }
    const stPct = Math.round(((sWords + tWords) / total) * 100);
    const aPct = Math.round((aWords / total) * 100);
    const rlPct = Math.max(0, 100 - stPct - aPct);
    return { totalWords: total, stPct, aPct, rlPct };
  });

  protected readonly estimatedSeconds = computed(() =>
    Math.round((this.balance().totalWords / 140) * 60)
  );

  protected readonly coachingHint = computed(() => {
    const b = this.balance();
    if (b.totalWords === 0) {
      return 'Start typing your STAR-L fields to see live pacing and focus feedback.';
    }
    if (b.stPct > 35) {
      return 'Situation + Task is over 35% — trim setup details so you spend most of your time on Action.';
    }
    if (b.aPct < 40) {
      return 'Expand your Action section with specific "I" steps, trade-offs, and debugging/collaboration choices.';
    }
    if (!/\d/.test(this.result())) {
      return 'Strong Action balance! Consider adding a number (%, ms, hours, users) in Result for extra impact.';
    }
    if (this.estimatedSeconds() > 150) {
      return 'Great detail — trim a few words so your spoken delivery stays crisp under ~2 minutes.';
    }
    return 'Well-balanced STAR-L structure (~2 minutes spoken, Action-centered, measurable result)!';
  });

  protected startNewStory(): void {
    this.editingId.set(null);
    this.title.set('');
    this.projectContext.set('');
    this.selectedThemes.set(['Ownership']);
    this.situation.set('');
    this.task.set('');
    this.action.set('');
    this.result.set('');
    this.learning.set('');
    this.statusMsg.set('');
  }

  protected editStory(story: StarStory): void {
    this.editingId.set(story.id);
    this.title.set(story.title);
    this.projectContext.set(story.projectContext);
    this.selectedThemes.set([...story.themes]);
    this.situation.set(story.situation);
    this.task.set(story.task);
    this.action.set(story.action);
    this.result.set(story.result);
    this.learning.set(story.learning);
    this.statusMsg.set('');
  }

  protected deleteStory(storyId: string): void {
    this.prep.deleteStory(storyId);
    if (this.editingId() === storyId) {
      this.startNewStory();
    }
    this.statusMsg.set('Story removed.');
  }

  protected toggleTheme(theme: BehavioralTheme): void {
    const curr = this.selectedThemes();
    if (curr.includes(theme)) {
      this.selectedThemes.set(curr.filter((t) => t !== theme));
    } else {
      this.selectedThemes.set([...curr, theme]);
    }
  }

  protected onSaveStory(): void {
    const cleanTitle = this.title().trim();
    if (!cleanTitle) {
      this.statusMsg.set('Please add a short story title.');
      return;
    }

    const id = this.editingId() ?? `story-${Date.now()}`;
    const saved = this.prep.saveStory({
      id,
      title: cleanTitle,
      projectContext: this.projectContext().trim() || 'Personal / Team Project',
      themes: this.selectedThemes().length ? this.selectedThemes() : ['Ownership'],
      situation: this.situation().trim(),
      task: this.task().trim(),
      action: this.action().trim(),
      result: this.result().trim(),
      learning: this.learning().trim(),
      isSample: false,
    });
    this.editingId.set(saved.id);
    this.statusMsg.set(`Saved "${saved.title}" to your STAR-L Story Bank.`);
  }
}
