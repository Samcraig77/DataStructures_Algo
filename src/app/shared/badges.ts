import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Company, Difficulty } from '../core/models/problem.model';
import { MASTERY_LABELS, MasteryLevel } from '../core/models/progress.model';

@Component({
  selector: 'app-company-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="badgeClass()">
      {{ company() }}
    </span>
  `,
})
export class CompanyBadgeComponent {
  readonly company = input.required<Company>();

  protected badgeClass(): string {
    const base =
      'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold border';
    switch (this.company()) {
      case 'Google':
        return `${base} bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25`;
      case 'Microsoft':
        return `${base} bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25`;
      case 'Amazon':
        return `${base} bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30`;
    }
  }
}

@Component({
  selector: 'app-difficulty-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
      [class]="
        difficulty() === 'Easy'
          ? 'bg-success-soft text-success'
          : 'bg-warning-soft text-warning'
      "
    >
      {{ difficulty() }}
    </span>
  `,
})
export class DifficultyBadgeComponent {
  readonly difficulty = input.required<Difficulty>();
}

@Component({
  selector: 'app-mastery-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="badgeClass()">
      {{ label() }}
    </span>
  `,
})
export class MasteryBadgeComponent {
  readonly mastery = input.required<MasteryLevel>();

  protected label(): string {
    return MASTERY_LABELS[this.mastery()];
  }

  protected badgeClass(): string {
    const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border';
    switch (this.mastery()) {
      case 'unseen':
        return `${base} bg-muted text-ink-muted border-border-subtle`;
      case 'visualized':
        return `${base} bg-accent-soft text-accent-ink border-accent/25`;
      case 'guided':
        return `${base} bg-warning-soft text-warning border-warning/30`;
      case 'solved-solo':
        return `${base} bg-success-soft text-success border-success/30`;
      case 'can-explain':
        return `${base} bg-emerald-600 text-white border-emerald-700`;
    }
  }
}
