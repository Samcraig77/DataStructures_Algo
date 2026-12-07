import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { GridCellState, GridGraphState } from '../../../core/models/trace.model';

@Component({
  selector: 'app-grid-graph-visualizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (state().grid; as g) {
        <div class="overflow-x-auto rounded-xl border border-border-subtle bg-code-bg p-3">
          <svg
            role="img"
            [attr.aria-label]="ariaSummary()"
            [attr.viewBox]="'0 0 ' + gridSvgW() + ' ' + gridSvgH()"
            class="mx-auto block h-auto w-full max-w-[540px]"
          >
            @for (row of g.cells; track $index; let r = $index) {
              @for (cell of row; track $index; let c = $index) {
                <g>
                  <rect
                    [attr.x]="gridStartX() + c * (cellSize + cellGap)"
                    [attr.y]="24 + r * (cellSize + cellGap)"
                    [attr.width]="cellSize"
                    [attr.height]="cellSize"
                    rx="8"
                    [attr.fill]="gridFill(cell.state)"
                    [attr.stroke]="gridStroke(cell.state)"
                    [attr.stroke-width]="cell.state === 'active' || cell.state === 'path' ? 2.5 : 1.5"
                  />
                  <text
                    [attr.x]="gridStartX() + c * (cellSize + cellGap) + cellSize / 2"
                    [attr.y]="24 + r * (cellSize + cellGap) + cellSize / 2 + 5"
                    text-anchor="middle"
                    fill="var(--ink)"
                    font-size="14"
                    font-weight="700"
                  >
                    {{ cell.value }}
                  </text>
                </g>
              }
            }
          </svg>
        </div>
      }

      @if (state().graph; as gr) {
        <div class="overflow-x-auto rounded-xl border border-border-subtle bg-code-bg p-3">
          <svg
            role="img"
            [attr.aria-label]="ariaSummary()"
            viewBox="0 0 600 280"
            class="mx-auto block h-auto w-full max-w-[680px]"
          >
            <defs>
              <marker
                id="graph-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#64748b" />
              </marker>
              <marker
                id="graph-arrow-active"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#4f46e5" />
              </marker>
            </defs>

            @for (edge of graphEdges(); track $index) {
              <line
                [attr.x1]="edge.x1"
                [attr.y1]="edge.y1"
                [attr.x2]="edge.x2"
                [attr.y2]="edge.y2"
                [attr.stroke]="
                  edge.state === 'active'
                    ? '#4f46e5'
                    : edge.state === 'traversed'
                      ? '#059669'
                      : 'var(--border-strong)'
                "
                [attr.stroke-width]="edge.state === 'active' ? 2.5 : 1.75"
                [attr.marker-end]="
                  gr.directed
                    ? edge.state === 'active'
                      ? 'url(#graph-arrow-active)'
                      : 'url(#graph-arrow)'
                    : null
                "
              />
            }

            @for (node of gr.nodes; track node.id) {
              <g>
                <circle
                  [attr.cx]="node.x"
                  [attr.cy]="node.y"
                  r="24"
                  [attr.fill]="graphNodeFill(node.state)"
                  [attr.stroke]="graphNodeStroke(node.state)"
                  [attr.stroke-width]="node.state === 'default' ? 1.75 : 2.75"
                />
                <text
                  [attr.x]="node.x"
                  [attr.y]="node.y + 5"
                  text-anchor="middle"
                  fill="var(--ink)"
                  font-size="14"
                  font-weight="700"
                >
                  {{ node.label }}
                </text>
                @if (node.badge) {
                  <text
                    [attr.x]="node.x"
                    [attr.y]="node.y + 39"
                    text-anchor="middle"
                    fill="var(--ink-muted)"
                    font-size="10.5"
                    font-weight="600"
                  >
                    {{ node.badge }}
                  </text>
                }
              </g>
            }
          </svg>
        </div>
      }

      @if (state().resultBanner; as banner) {
        <div
          class="rounded-lg border border-success/40 bg-success-soft px-4 py-2.5 text-sm font-semibold text-success"
        >
          {{ banner }}
        </div>
      }

      @if (state().frontier || state().auxMap || state().auxMetrics?.length) {
        <div class="grid gap-3 md:grid-cols-2">
          @if (state().frontier; as f) {
            <div class="rounded-xl border border-border-subtle bg-surface p-3">
              <div class="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {{ f.title }}
              </div>
              @if (f.items.length === 0) {
                <p class="text-xs italic text-ink-muted">Empty</p>
              } @else {
                <div class="flex flex-wrap gap-1.5">
                  @for (item of f.items; track $index) {
                    <span
                      class="rounded-lg border border-border-subtle bg-muted px-2.5 py-1 font-mono text-xs font-semibold text-ink"
                    >
                      {{ item }}
                    </span>
                  }
                </div>
              }
            </div>
          }

          @if (state().auxMap; as map) {
            <div class="rounded-xl border border-border-subtle bg-surface p-3">
              <div class="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {{ map.title }}
              </div>
              <div class="flex flex-wrap gap-1.5">
                @for (entry of map.entries; track entry.key) {
                  <span
                    class="rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold"
                    [class]="
                      entry.highlight
                        ? 'border-accent bg-accent-soft text-accent-ink'
                        : 'border-border-subtle bg-muted text-ink'
                    "
                  >
                    {{ entry.key }} → {{ entry.value }}
                  </span>
                }
              </div>
            </div>
          }

          @if (state().auxMetrics; as metrics) {
            <div class="flex flex-wrap gap-2 md:col-span-2">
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
      }
    </div>
  `,
})
export class GridGraphVisualizerComponent {
  readonly state = input.required<GridGraphState>();

  protected readonly cellSize = 48;
  protected readonly cellGap = 6;

  protected readonly gridSvgW = computed(() => {
    const cols = this.state().grid?.cells[0]?.length ?? 1;
    return Math.max(340, cols * (this.cellSize + this.cellGap) + 48);
  });

  protected readonly gridSvgH = computed(() => {
    const rows = this.state().grid?.cells.length ?? 1;
    return Math.max(150, rows * (this.cellSize + this.cellGap) + 48);
  });

  protected gridStartX(): number {
    const cols = this.state().grid?.cells[0]?.length ?? 1;
    const total = cols * this.cellSize + Math.max(0, cols - 1) * this.cellGap;
    return (this.gridSvgW() - total) / 2;
  }

  protected readonly graphEdges = computed(() => {
    const gr = this.state().graph;
    if (!gr) return [];
    const map = new Map(gr.nodes.map((n) => [n.id, n]));
    const radius = 25;

    return gr.edges
      .map((e) => {
        const a = map.get(e.from);
        const b = map.get(e.to);
        if (!a || !b) return null;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const offsetX = (dx / dist) * radius;
        const offsetY = (dy / dist) * radius;
        return {
          x1: a.x + offsetX,
          y1: a.y + offsetY,
          x2: b.x - offsetX,
          y2: b.y - offsetY,
          state: e.state ?? 'default',
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  });

  protected readonly ariaSummary = computed(() => {
    if (this.state().grid) {
      const rows = this.state().grid!.cells.length;
      const cols = this.state().grid!.cells[0]?.length ?? 0;
      return `2D grid visualization (${rows} by ${cols}).`;
    }
    const nodes = this.state().graph?.nodes.length ?? 0;
    return `Graph visualization with ${nodes} nodes.`;
  });

  protected gridFill(st: GridCellState): string {
    switch (st) {
      case 'land':
        return 'rgba(16, 185, 129, 0.22)';
      case 'water':
        return 'rgba(56, 189, 248, 0.14)';
      case 'active':
        return 'rgba(79, 70, 229, 0.24)';
      case 'visited':
        return 'rgba(148, 163, 184, 0.22)';
      case 'found':
      case 'path':
        return 'rgba(5, 150, 105, 0.28)';
      case 'rotten':
        return 'rgba(217, 119, 6, 0.25)';
      case 'fresh':
        return 'rgba(34, 197, 94, 0.18)';
      case 'blocked':
        return 'rgba(220, 38, 38, 0.18)';
      default:
        return 'var(--surface)';
    }
  }

  protected gridStroke(st: GridCellState): string {
    switch (st) {
      case 'active':
        return '#4f46e5';
      case 'found':
      case 'path':
      case 'land':
        return '#059669';
      case 'rotten':
        return '#d97706';
      case 'blocked':
        return '#dc2626';
      default:
        return 'var(--border-strong)';
    }
  }

  protected graphNodeFill(st: string): string {
    switch (st) {
      case 'active':
        return 'rgba(79, 70, 229, 0.22)';
      case 'queued':
        return 'rgba(217, 119, 6, 0.20)';
      case 'visited':
      case 'found':
        return 'rgba(5, 150, 105, 0.20)';
      case 'cycle':
        return 'rgba(220, 38, 38, 0.22)';
      default:
        return 'var(--surface)';
    }
  }

  protected graphNodeStroke(st: string): string {
    switch (st) {
      case 'active':
        return '#4f46e5';
      case 'queued':
        return '#d97706';
      case 'visited':
      case 'found':
        return '#059669';
      case 'cycle':
        return '#dc2626';
      default:
        return 'var(--border-strong)';
    }
  }
}
