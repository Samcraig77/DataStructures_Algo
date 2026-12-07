import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TreeHeapNode, TreeHeapState } from '../../../core/models/trace.model';

interface TreeEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

@Component({
  selector: 'app-tree-heap-visualizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <div class="overflow-x-auto rounded-xl border border-border-subtle bg-code-bg p-3">
        @if (state().nodes.length === 0) {
          <p class="py-10 text-center text-sm text-ink-muted">Tree / Heap is empty.</p>
        } @else {
          <svg
            role="img"
            [attr.aria-label]="ariaSummary()"
            viewBox="0 0 680 310"
            class="mx-auto block h-auto w-full max-w-[740px]"
          >
            @for (edge of edges(); track $index) {
              <line
                [attr.x1]="edge.x1"
                [attr.y1]="edge.y1"
                [attr.x2]="edge.x2"
                [attr.y2]="edge.y2"
                stroke="var(--border-strong)"
                stroke-width="2"
              />
            }

            @for (node of state().nodes; track node.id) {
              <g>
                <circle
                  [attr.cx]="node.x"
                  [attr.cy]="node.y"
                  r="22"
                  [attr.fill]="nodeFill(node.state)"
                  [attr.stroke]="nodeStroke(node.state)"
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
                  {{ node.value }}
                </text>
                @if (node.sublabel) {
                  <text
                    [attr.x]="node.x"
                    [attr.y]="node.y + 36"
                    text-anchor="middle"
                    fill="var(--ink-muted)"
                    font-size="10.5"
                    font-weight="600"
                  >
                    {{ node.sublabel }}
                  </text>
                }
              </g>
            }
          </svg>
        }
      </div>

      @if (state().resultBanner; as banner) {
        <div
          class="rounded-lg border border-success/40 bg-success-soft px-4 py-2.5 text-sm font-semibold text-success"
        >
          {{ banner }}
        </div>
      }

      @if (state().panel || state().auxMap || state().auxMetrics?.length) {
        <div class="grid gap-3 md:grid-cols-2">
          @if (state().panel; as p) {
            <div class="rounded-xl border border-border-subtle bg-surface p-3">
              <div class="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {{ p.title }}
              </div>
              @if (p.items.length === 0) {
                <p class="text-xs italic text-ink-muted">Empty</p>
              } @else {
                <div class="flex flex-wrap gap-1.5">
                  @for (item of p.items; track $index) {
                    <span
                      class="rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold"
                      [class]="
                        item.highlight
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-border-subtle bg-muted text-ink'
                      "
                    >
                      {{ item.value }}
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
                        ? 'border-success bg-success-soft text-success'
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
export class TreeHeapVisualizerComponent {
  readonly state = input.required<TreeHeapState>();

  protected readonly edges = computed<TreeEdge[]>(() => {
    const nodes = this.state().nodes;
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const result: TreeEdge[] = [];

    for (const parent of nodes) {
      if (parent.leftId) {
        const left = byId.get(parent.leftId);
        if (left) {
          result.push({ x1: parent.x, y1: parent.y, x2: left.x, y2: left.y });
        }
      }
      if (parent.rightId) {
        const right = byId.get(parent.rightId);
        if (right) {
          result.push({ x1: parent.x, y1: parent.y, x2: right.x, y2: right.y });
        }
      }
    }
    return result;
  });

  protected readonly ariaSummary = computed(() => {
    const vals = this.state()
      .nodes.map((n) => `${n.value}`)
      .join(', ');
    return `Tree or heap visualization with nodes: ${vals || 'empty'}.`;
  });

  protected nodeFill(state: TreeHeapNode['state']): string {
    switch (state) {
      case 'found':
        return 'rgba(5, 150, 105, 0.18)';
      case 'active':
        return 'rgba(79, 70, 229, 0.20)';
      case 'swapped':
        return 'rgba(217, 119, 6, 0.20)';
      case 'error':
        return 'rgba(220, 38, 38, 0.20)';
      case 'visited':
        return 'rgba(99, 102, 241, 0.12)';
      default:
        return 'var(--surface)';
    }
  }

  protected nodeStroke(state: TreeHeapNode['state']): string {
    switch (state) {
      case 'found':
        return '#059669';
      case 'active':
        return '#4f46e5';
      case 'swapped':
        return '#d97706';
      case 'error':
        return '#dc2626';
      case 'visited':
        return '#6366f1';
      default:
        return 'var(--border-strong)';
    }
  }
}
