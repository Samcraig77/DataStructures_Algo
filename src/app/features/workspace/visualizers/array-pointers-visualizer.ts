import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ArrayCellState, ArrayPointersState, PointerColor } from '../../../core/models/trace.model';

interface PositionedPointer {
  name: string;
  x: number;
  y: number;
  color: string;
}

const POINTER_COLORS: Record<PointerColor, string> = {
  indigo: '#4f46e5',
  emerald: '#059669',
  amber: '#d97706',
  rose: '#e11d48',
  sky: '#0284c7',
};

@Component({
  selector: 'app-array-pointers-visualizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <div class="overflow-x-auto rounded-xl border border-border-subtle bg-code-bg p-3">
        <svg
          role="img"
          [attr.aria-label]="ariaSummary()"
          [attr.viewBox]="'0 0 ' + svgWidth() + ' ' + svgHeight()"
          class="mx-auto block h-auto w-full max-w-[780px]"
        >
          @if (windowRect(); as win) {
            <rect
              [attr.x]="win.x"
              y="62"
              [attr.width]="win.width"
              height="68"
              rx="14"
              fill="rgba(79, 70, 229, 0.08)"
              stroke="#6366f1"
              stroke-width="1.75"
              stroke-dasharray="5 3"
            />
            @if (win.label) {
              <rect
                [attr.x]="win.x + win.width / 2 - 46"
                y="138"
                width="92"
                height="20"
                rx="10"
                fill="#4f46e5"
              />
              <text
                [attr.x]="win.x + win.width / 2"
                y="152"
                text-anchor="middle"
                fill="#ffffff"
                font-size="11"
                font-weight="600"
              >
                {{ win.label }}
              </text>
            }
          }

          @for (ptr of positionedPointers(); track ptr.name + '-' + $index) {
            <line
              [attr.x1]="ptr.x"
              [attr.y1]="ptr.y + 18"
              [attr.x2]="ptr.x"
              y2="66"
              [attr.stroke]="ptr.color"
              stroke-width="2"
            />
            <rect
              [attr.x]="ptr.x - 28"
              [attr.y]="ptr.y"
              width="56"
              height="20"
              rx="6"
              [attr.fill]="ptr.color"
            />
            <text
              [attr.x]="ptr.x"
              [attr.y]="ptr.y + 13.5"
              text-anchor="middle"
              fill="#ffffff"
              font-size="11"
              font-weight="700"
            >
              {{ ptr.name }}
            </text>
          }

          @for (item of state().items; track $index) {
            <g>
              <rect
                [attr.x]="cellX($index)"
                y="70"
                [attr.width]="cellW"
                height="52"
                rx="10"
                [attr.fill]="cellFill(item.state)"
                [attr.stroke]="cellStroke(item.state)"
                [attr.stroke-width]="item.state === 'default' ? 1.5 : 2.5"
              />
              <text
                [attr.x]="cellX($index) + cellW / 2"
                y="101"
                text-anchor="middle"
                [attr.fill]="cellTextColor(item.state)"
                font-size="16"
                font-weight="700"
              >
                {{ item.value }}
              </text>
              <text
                [attr.x]="cellX($index) + cellW / 2"
                y="180"
                text-anchor="middle"
                fill="currentColor"
                class="text-ink-muted"
                font-size="11"
              >
                [{{ $index }}]
              </text>
            </g>
          }
        </svg>
      </div>

      @if (state().resultBanner; as banner) {
        <div
          class="rounded-lg border border-success/40 bg-success-soft px-4 py-2.5 text-sm font-semibold text-success"
        >
          {{ banner }}
        </div>
      }

      @if (state().auxMetrics?.length || state().auxMap) {
        <div class="grid gap-3 md:grid-cols-2">
          @if (state().auxMetrics; as metrics) {
            <div class="rounded-xl border border-border-subtle bg-surface p-3">
              <div class="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Live Metrics
              </div>
              <div class="flex flex-wrap gap-2">
                @for (m of metrics; track m.label) {
                  <div
                    class="rounded-lg border px-3 py-1.5 text-sm"
                    [class]="
                      m.changed
                        ? 'border-accent bg-accent-soft text-accent-ink font-semibold'
                        : 'border-border-subtle bg-muted text-ink'
                    "
                  >
                    <span class="text-xs text-ink-muted">{{ m.label }}: </span>
                    <span class="font-mono font-semibold">{{ m.value }}</span>
                  </div>
                }
              </div>
            </div>
          }

          @if (state().auxMap; as map) {
            <div class="rounded-xl border border-border-subtle bg-surface p-3">
              <div class="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {{ map.title }}
              </div>
              @if (map.entries.length === 0) {
                <p class="text-sm text-ink-muted italic">Empty map</p>
              } @else {
                <div class="flex flex-wrap gap-2">
                  @for (entry of map.entries; track entry.key) {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold"
                      [class]="
                        entry.highlight
                          ? 'border-success bg-success-soft text-success'
                          : 'border-border-subtle bg-muted text-ink'
                      "
                    >
                      <span>{{ entry.key }}</span>
                      <span aria-hidden="true">→</span>
                      <span>{{ entry.value }}</span>
                    </span>
                  }
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ArrayPointersVisualizerComponent {
  readonly state = input.required<ArrayPointersState>();

  protected readonly cellW = 56;
  protected readonly gap = 10;
  protected readonly padX = 28;

  protected readonly svgWidth = computed(() => {
    const n = Math.max(1, this.state().items.length);
    return Math.max(460, this.padX * 2 + n * this.cellW + (n - 1) * this.gap);
  });

  protected readonly svgHeight = computed(() => 196);

  protected cellX(index: number): number {
    const n = this.state().items.length;
    const totalW = n * this.cellW + Math.max(0, n - 1) * this.gap;
    const startX = (this.svgWidth() - totalW) / 2;
    return startX + index * (this.cellW + this.gap);
  }

  protected readonly positionedPointers = computed<PositionedPointer[]>(() => {
    const grouped = new Map<number, number>();
    const itemsLen = this.state().items.length;
    const result: PositionedPointer[] = [];

    for (const ptr of this.state().pointers) {
      if (ptr.index < 0 || ptr.index >= itemsLen) continue;
      const slot = grouped.get(ptr.index) ?? 0;
      grouped.set(ptr.index, slot + 1);
      result.push({
        name: ptr.name,
        x: this.cellX(ptr.index) + this.cellW / 2,
        y: Math.max(4, 34 - slot * 24),
        color: POINTER_COLORS[ptr.color],
      });
    }
    return result;
  });

  protected readonly windowRect = computed(() => {
    const win = this.state().window;
    const len = this.state().items.length;
    if (!win || win.start < 0 || win.end >= len || win.start > win.end) return null;
    const x1 = this.cellX(win.start) - 5;
    const x2 = this.cellX(win.end) + this.cellW + 5;
    return { x: x1, width: x2 - x1, label: win.label };
  });

  protected readonly ariaSummary = computed(() => {
    const s = this.state();
    const vals = s.items.map((item, i) => `[${i}]=${item.value}`).join(', ');
    const ptrs = s.pointers.map((p) => `${p.name} at index ${p.index}`).join(', ');
    return `Array visualization: ${vals}. ${ptrs ? `Pointers: ${ptrs}.` : ''}`;
  });

  protected cellFill(state: ArrayCellState): string {
    switch (state) {
      case 'found':
        return 'rgba(5, 150, 105, 0.16)';
      case 'best':
        return 'rgba(16, 185, 129, 0.16)';
      case 'active':
        return 'rgba(79, 70, 229, 0.16)';
      case 'comparing':
        return 'rgba(217, 119, 6, 0.16)';
      case 'in-window':
        return 'rgba(99, 102, 241, 0.12)';
      case 'discarded':
        return 'rgba(148, 163, 184, 0.12)';
      default:
        return 'var(--surface)';
    }
  }

  protected cellStroke(state: ArrayCellState): string {
    switch (state) {
      case 'found':
      case 'best':
        return '#059669';
      case 'active':
        return '#4f46e5';
      case 'comparing':
        return '#d97706';
      case 'in-window':
        return '#6366f1';
      case 'discarded':
        return 'var(--border-subtle)';
      default:
        return 'var(--border-strong)';
    }
  }

  protected cellTextColor(state: ArrayCellState): string {
    return state === 'discarded' ? 'var(--ink-muted)' : 'var(--ink)';
  }
}
