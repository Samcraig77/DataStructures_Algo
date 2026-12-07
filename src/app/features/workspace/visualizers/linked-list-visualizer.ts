import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  LinkedListNodeItem,
  LinkedListState,
  PointerColor,
} from '../../../core/models/trace.model';

interface PositionedNode {
  item: LinkedListNodeItem;
  x: number;
  y: number;
}

interface PositionedEdge {
  path: string;
  isCycleOrBack: boolean;
  isReversedAdj: boolean;
}

interface PositionedPointer {
  name: string;
  x: number;
  y: number;
  targetY: number;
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
  selector: 'app-linked-list-visualizer',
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
          <defs>
            <marker
              id="ll-arrow-normal"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0,1 L7,4 L0,7 Z" fill="#64748b" />
            </marker>
            <marker
              id="ll-arrow-back"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0,1 L7,4 L0,7 Z" fill="#4f46e5" />
            </marker>
          </defs>

          @if (state().rowLabels; as labels) {
            <text x="16" y="76" fill="var(--ink-muted)" font-size="11" font-weight="700">
              {{ labels[0] }}
            </text>
            @if (labels[1]) {
              <text x="16" y="196" fill="var(--ink-muted)" font-size="11" font-weight="700">
                {{ labels[1] }}
              </text>
            }
          }

          <!-- Edges -->
          @for (edge of edges(); track $index) {
            <path
              [attr.d]="edge.path"
              fill="none"
              [attr.stroke]="edge.isCycleOrBack || edge.isReversedAdj ? '#4f46e5' : '#64748b'"
              stroke-width="2"
              [attr.stroke-dasharray]="edge.isCycleOrBack ? '5 3' : null"
              [attr.marker-end]="
                edge.isCycleOrBack || edge.isReversedAdj
                  ? 'url(#ll-arrow-back)'
                  : 'url(#ll-arrow-normal)'
              "
            />
          }

          <!-- Pointer Badges -->
          @for (ptr of positionedPointers(); track ptr.name + '-' + $index) {
            <g>
              <line
                [attr.x1]="ptr.x"
                [attr.y1]="ptr.y + 18"
                [attr.x2]="ptr.x"
                [attr.y2]="ptr.targetY"
                [attr.stroke]="ptr.color"
                stroke-width="1.75"
              />
              <rect
                [attr.x]="ptr.x - 28"
                [attr.y]="ptr.y"
                width="56"
                height="18"
                rx="6"
                [attr.fill]="ptr.color"
              />
              <text
                [attr.x]="ptr.x"
                [attr.y]="ptr.y + 12.5"
                text-anchor="middle"
                fill="#ffffff"
                font-size="10.5"
                font-weight="700"
              >
                {{ ptr.name }}
              </text>
            </g>
          }

          <!-- Nodes -->
          @for (node of positionedNodes(); track node.item.id) {
            <g>
              <rect
                [attr.x]="node.x"
                [attr.y]="node.y"
                [attr.width]="nodeW"
                [attr.height]="nodeH"
                rx="10"
                [attr.fill]="nodeFill(node.item.state)"
                [attr.stroke]="nodeStroke(node.item.state)"
                [attr.stroke-width]="node.item.state === 'default' ? 1.5 : 2.25"
              />
              <line
                [attr.x1]="node.x + nodeW - 20"
                [attr.y1]="node.y"
                [attr.x2]="node.x + nodeW - 20"
                [attr.y2]="node.y + nodeH"
                stroke="var(--border-subtle)"
                stroke-width="1"
              />
              <text
                [attr.x]="node.x + (nodeW - 20) / 2"
                [attr.y]="node.y + 27"
                text-anchor="middle"
                [attr.fill]="node.item.state === 'removed' ? 'var(--ink-muted)' : 'var(--ink)'"
                font-size="14"
                font-weight="700"
              >
                {{ node.item.value }}
              </text>
              @if (node.item.nextId === null) {
                <text
                  [attr.x]="node.x + nodeW - 10"
                  [attr.y]="node.y + 26"
                  text-anchor="middle"
                  fill="var(--ink-muted)"
                  font-size="11"
                  font-weight="700"
                >
                  ∅
                </text>
              } @else {
                <circle
                  [attr.cx]="node.x + nodeW - 10"
                  [attr.cy]="node.y + nodeH / 2"
                  r="3.5"
                  fill="var(--ink-secondary)"
                />
              }
            </g>
          }
        </svg>

        @if (nullPointers().length > 0) {
          <div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span class="font-semibold">Null pointers:</span>
            @for (name of nullPointers(); track name) {
              <span class="rounded border border-border-subtle bg-muted px-2 py-0.5 font-mono">
                {{ name }} = null
              </span>
            }
          </div>
        }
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
export class LinkedListVisualizerComponent {
  readonly state = input.required<LinkedListState>();

  protected readonly nodeW = 70;
  protected readonly nodeH = 42;
  protected readonly stepX = 108;

  private readonly hasSecondRow = computed(() =>
    this.state().nodes.some((n) => (n.row ?? 0) === 1)
  );

  protected readonly svgWidth = computed(() => {
    const row0Count = this.state().nodes.filter((n) => (n.row ?? 0) === 0).length;
    const row1Count = this.state().nodes.filter((n) => (n.row ?? 0) === 1).length;
    const maxCols = Math.max(1, row0Count, row1Count);
    const labelOffset = this.state().rowLabels ? 64 : 28;
    return Math.max(520, labelOffset + maxCols * this.stepX + 20);
  });

  protected readonly svgHeight = computed(() => (this.hasSecondRow() ? 275 : 190));

  protected readonly positionedNodes = computed<PositionedNode[]>(() => {
    const nodes = this.state().nodes;
    const startX = this.state().rowLabels ? 72 : 34;
    let col0 = 0;
    let col1 = 0;

    return nodes.map((item) => {
      const row = item.row ?? 0;
      const col = row === 0 ? col0++ : col1++;
      return {
        item,
        x: startX + col * this.stepX,
        y: row === 0 ? 58 : 178,
      };
    });
  });

  private readonly nodeById = computed(
    () => new Map(this.positionedNodes().map((n) => [n.item.id, n]))
  );

  protected readonly edges = computed<PositionedEdge[]>(() => {
    const map = this.nodeById();
    const list: PositionedEdge[] = [];

    for (const src of this.positionedNodes()) {
      if (!src.item.nextId) continue;
      const dst = map.get(src.item.nextId);
      if (!dst) continue;

      if (src.y === dst.y) {
        if (dst.x > src.x && dst.x - src.x <= this.stepX + 4) {
          const sx = src.x + this.nodeW;
          const sy = src.y + this.nodeH / 2;
          const dx = dst.x - 2;
          list.push({ path: `M ${sx} ${sy} L ${dx} ${sy}`, isCycleOrBack: false, isReversedAdj: false });
        } else if (src.x > dst.x && src.x - dst.x <= this.stepX + 4) {
          const sx = src.x;
          const sy = src.y + this.nodeH / 2 + 8;
          const dx = dst.x + this.nodeW + 2;
          list.push({ path: `M ${sx} ${sy} L ${dx} ${sy}`, isCycleOrBack: false, isReversedAdj: true });
        } else {
          // Cycle back-edge or forward skip arc underneath the row
          const sx = src.x + this.nodeW / 2;
          const sy = src.y + this.nodeH;
          const dx = dst.x + this.nodeW / 2;
          const dy = dst.y + this.nodeH + 2;
          const curveY = src.y + this.nodeH + 46;
          list.push({
            path: `M ${sx} ${sy} Q ${(sx + dx) / 2} ${curveY} ${dx} ${dy}`,
            isCycleOrBack: true,
            isReversedAdj: false,
          });
        }
      } else {
        // Cross-row splice arrow (e.g., Merge Two Sorted Lists)
        const sx = src.x + this.nodeW / 2;
        const sy = src.y < dst.y ? src.y + this.nodeH : src.y;
        const dx = dst.x + this.nodeW / 2;
        const dy = src.y < dst.y ? dst.y - 2 : dst.y + this.nodeH + 2;
        list.push({
          path: `M ${sx} ${sy} L ${dx} ${dy}`,
          isCycleOrBack: false,
          isReversedAdj: true,
        });
      }
    }

    return list;
  });

  protected readonly positionedPointers = computed<PositionedPointer[]>(() => {
    const map = this.nodeById();
    const counts = new Map<string, number>();
    const out: PositionedPointer[] = [];

    for (const ptr of this.state().pointers) {
      if (!ptr.nodeId) continue;
      const target = map.get(ptr.nodeId);
      if (!target) continue;
      const slot = counts.get(ptr.nodeId) ?? 0;
      counts.set(ptr.nodeId, slot + 1);
      const baseY = target.y - 26;
      out.push({
        name: ptr.name,
        x: target.x + this.nodeW / 2,
        y: Math.max(4, baseY - slot * 22),
        targetY: target.y - 2,
        color: POINTER_COLORS[ptr.color],
      });
    }
    return out;
  });

  protected readonly nullPointers = computed(() =>
    this.state()
      .pointers.filter((p) => p.nodeId === null)
      .map((p) => p.name)
  );

  protected readonly ariaSummary = computed(() => {
    const nodes = this.state()
      .nodes.map((n) => `${n.value}`)
      .join(' -> ');
    const ptrs = this.state()
      .pointers.map((p) => `${p.name}=${p.nodeId ?? 'null'}`)
      .join(', ');
    return `Linked list visualization: ${nodes}. Pointers: ${ptrs}.`;
  });

  protected nodeFill(state: LinkedListNodeItem['state']): string {
    switch (state) {
      case 'found':
        return 'rgba(5, 150, 105, 0.16)';
      case 'active':
        return 'rgba(79, 70, 229, 0.16)';
      case 'visited':
        return 'rgba(99, 102, 241, 0.10)';
      case 'dummy':
        return 'rgba(217, 119, 6, 0.14)';
      case 'removed':
        return 'rgba(148, 163, 184, 0.12)';
      default:
        return 'var(--surface)';
    }
  }

  protected nodeStroke(state: LinkedListNodeItem['state']): string {
    switch (state) {
      case 'found':
        return '#059669';
      case 'active':
        return '#4f46e5';
      case 'visited':
        return '#6366f1';
      case 'dummy':
        return '#d97706';
      case 'removed':
        return 'var(--border-subtle)';
      default:
        return 'var(--border-strong)';
    }
  }
}
