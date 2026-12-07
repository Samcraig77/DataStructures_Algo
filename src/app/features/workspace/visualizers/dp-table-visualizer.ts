import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DpCellState, DpTableState } from '../../../core/models/trace.model';

@Component({
  selector: 'app-dp-table-visualizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (state().formula; as formula) {
        <div
          class="rounded-xl border border-accent/35 bg-accent-soft/60 px-4 py-2.5 font-mono text-xs font-semibold text-accent-ink"
        >
          {{ formula }}
        </div>
      }

      <div
        tabindex="0"
        role="region"
        aria-label="Dynamic programming table"
        class="overflow-x-auto rounded-xl border border-border-subtle bg-code-bg p-3"
      >
        <table class="mx-auto border-separate border-spacing-1.5 text-center font-mono text-xs">
          <caption class="visually-hidden">
            Dynamic programming recurrence table
          </caption>
          <thead>
            <tr>
              @if (hasRowLabels()) {
                <th scope="col" class="px-2 py-1 text-[11px] font-semibold text-ink-muted"></th>
              }
              @for (col of state().colHeaders; track $index) {
                <th scope="col" class="px-2 py-1 text-[11px] font-bold text-ink-muted">
                  {{ col }}
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of state().rows; track $index) {
              <tr>
                @if (hasRowLabels()) {
                  <th
                    scope="row"
                    class="px-2 py-1.5 text-right text-[11px] font-bold text-ink-secondary"
                  >
                    {{ row.label ?? '' }}
                  </th>
                }
                @for (cell of row.cells; track $index) {
                  <td
                    class="min-w-[46px] rounded-lg border px-2.5 py-2 font-bold transition-colors"
                    [class]="cellClass(cell.state)"
                  >
                    {{ cell.value }}
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (state().resultBanner; as banner) {
        <div
          class="rounded-lg border border-success/40 bg-success-soft px-4 py-2.5 text-sm font-semibold text-success"
        >
          {{ banner }}
        </div>
      }

      @if (state().auxMetrics; as metrics) {
        <div class="flex flex-wrap gap-2">
          @for (m of metrics; track m.label) {
            <div
              class="rounded-lg border px-3 py-1.5 text-sm"
              [class]="
                m.changed
                  ? 'border-accent bg-accent-soft text-accent-ink font-semibold'
                  : 'border-border-subtle bg-surface text-ink'
              "
            >
              <span class="text-xs text-ink-muted">{{ m.label }}: </span>
              <span class="font-mono font-semibold">{{ m.value }}</span>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DpTableVisualizerComponent {
  readonly state = input.required<DpTableState>();

  protected hasRowLabels(): boolean {
    return this.state().rows.some((r) => Boolean(r.label));
  }

  protected cellClass(st: DpCellState): string {
    switch (st) {
      case 'active':
        return 'border-accent bg-accent-soft text-accent-ink ring-2 ring-accent/35';
      case 'dependency':
        return 'border-warning bg-warning-soft text-warning ring-1 ring-warning/40';
      case 'found':
        return 'border-success bg-success-soft text-success';
      case 'computed':
        return 'border-border-strong bg-surface text-ink';
      default:
        return 'border-border-subtle bg-muted text-ink-muted';
    }
  }
}
