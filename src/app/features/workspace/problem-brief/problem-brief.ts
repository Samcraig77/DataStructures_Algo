import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { Problem } from '../../../core/models/problem.model';

@Component({
  selector: 'app-problem-brief',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="rounded-xl border border-border-subtle bg-surface p-4 lg:p-6 mb-5">
      <div class="flex flex-wrap items-center justify-between">
        <h2 class="text-base font-bold text-ink">Problem Brief</h2>

        @if (collapsible()) {
          <button
            type="button"
            (click)="expanded.set(!expanded())"
            [attr.aria-expanded]="expanded()"
            class="rounded-lg border border-border-subtle bg-muted px-2.5 py-1 text-xs font-semibold text-ink-secondary transition hover:border-border-strong hover:text-ink"
          >
            {{ expanded() ? 'Hide Brief' : 'Show Brief' }}
          </button>
        }
      </div>

      @if (!collapsible() || expanded()) {
        <div [class]="collapsible() ? 'mt-3 grid gap-4 lg:grid-cols-12' : 'mt-2 space-y-4'">
          <div [class]="collapsible() ? 'space-y-3 lg:col-span-7' : 'space-y-3'">
            <p class="text-sm leading-relaxed text-ink-secondary">{{ problem().summary }}</p>

            <div>
              <h3 class="text-xs font-bold uppercase tracking-wider text-ink-muted">Constraints</h3>
              <ul class="mt-1.5 list-disc space-y-1 pl-5 text-sm text-ink-secondary">
                @for (c of problem().constraints; track $index) {
                  <li class="font-mono text-xs">{{ c }}</li>
                }
              </ul>
            </div>
          </div>

          <div
            [class]="
              collapsible()
                ? 'rounded-lg border border-accent/25 bg-accent-soft/60 p-3 lg:col-span-5'
                : 'rounded-lg border border-accent/25 bg-accent-soft/60 p-3'
            "
          >
            <h3 class="text-xs font-bold uppercase tracking-wider text-accent-ink">
              Why Google / Microsoft / Amazon Ask This
            </h3>
            <p class="mt-1 text-sm text-ink-secondary">{{ problem().whyCompaniesAsk }}</p>
          </div>
        </div>
      }
    </section>
  `,
})
export class ProblemBriefComponent {
  readonly problem = input.required<Problem>();
  readonly collapsible = input<boolean>(false);

  protected readonly expanded = signal(true);
}
