import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  ArchEdge,
  ArchNode,
  ArchNodeKind,
  ScaleStage,
} from '../../core/models/system-design.model';

interface PositionedEdge {
  edge: ArchEdge;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  midX: number;
  midY: number;
  active: boolean;
}

const NODE_W = 124;
const NODE_H = 54;

const KIND_TAG: Record<ArchNodeKind, string> = {
  client: 'CLIENT',
  cdn: 'CDN',
  lb: 'GATEWAY / LB',
  service: 'SERVICE',
  cache: 'CACHE',
  db: 'DATABASE',
  queue: 'QUEUE / BUS',
  worker: 'WORKER',
  storage: 'OBJECT STORE',
};

const KIND_ACCENT: Record<ArchNodeKind, string> = {
  client: '#0284c7',
  cdn: '#0d9488',
  lb: '#7c3aed',
  service: '#4f46e5',
  cache: '#d97706',
  db: '#059669',
  queue: '#db2777',
  worker: '#9333ea',
  storage: '#2563eb',
};

@Component({
  selector: 'app-system-diagram-visualizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto rounded-xl border border-border-subtle bg-code-bg p-3">
      <svg
        role="img"
        [attr.aria-label]="ariaSummary()"
        viewBox="0 0 740 300"
        class="mx-auto block h-auto w-full max-w-[820px]"
      >
        <defs>
          <marker id="sd-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,1 L7,4 L0,7 Z" fill="#64748b" />
          </marker>
          <marker
            id="sd-arrow-active"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path d="M0,1 L7,4 L0,7 Z" fill="#4f46e5" />
          </marker>
        </defs>

        <!-- Edges -->
        @for (e of positionedEdges(); track e.edge.id) {
          <g>
            <line
              [attr.x1]="e.x1"
              [attr.y1]="e.y1"
              [attr.x2]="e.x2"
              [attr.y2]="e.y2"
              [attr.stroke]="e.active ? '#4f46e5' : '#64748b'"
              [attr.stroke-width]="e.active ? 2.75 : 1.5"
              [attr.stroke-dasharray]="e.edge.dashed ? '5 4' : null"
              [attr.marker-end]="e.active ? 'url(#sd-arrow-active)' : 'url(#sd-arrow)'"
            />
            @if (e.edge.label) {
              <rect
                [attr.x]="e.midX - 42"
                [attr.y]="e.midY - 9"
                width="84"
                height="18"
                rx="6"
                [attr.fill]="e.active ? '#4f46e5' : 'var(--surface)'"
                [attr.stroke]="e.active ? '#4f46e5' : 'var(--border-subtle)'"
                stroke-width="1"
              />
              <text
                [attr.x]="e.midX"
                [attr.y]="e.midY + 3.5"
                text-anchor="middle"
                [attr.fill]="e.active ? '#ffffff' : 'var(--ink-secondary)'"
                font-size="9.5"
                font-weight="600"
              >
                {{ e.edge.label }}
              </text>
            }
          </g>
        }

        <!-- Nodes -->
        @for (n of stage().nodes; track n.id) {
          <g>
            <rect
              [attr.x]="n.x - nodeW / 2"
              [attr.y]="n.y - nodeH / 2"
              [attr.width]="nodeW"
              [attr.height]="nodeH"
              rx="10"
              [attr.fill]="isActiveNode(n.id) ? 'var(--elevated)' : 'var(--surface)'"
              [attr.stroke]="isActiveNode(n.id) ? '#4f46e5' : kindColor(n.kind)"
              [attr.stroke-width]="isActiveNode(n.id) ? 3 : 1.75"
            />
            <rect
              [attr.x]="n.x - 42"
              [attr.y]="n.y - nodeH / 2 - 8"
              width="84"
              height="15"
              rx="5"
              [attr.fill]="kindColor(n.kind)"
            />
            <text
              [attr.x]="n.x"
              [attr.y]="n.y - nodeH / 2 + 2.5"
              text-anchor="middle"
              fill="#ffffff"
              font-size="8.5"
              font-weight="700"
            >
              {{ kindLabel(n.kind) }}
            </text>
            <text
              [attr.x]="n.x"
              [attr.y]="n.sublabel ? n.y + 1 : n.y + 6"
              text-anchor="middle"
              fill="var(--ink)"
              font-size="11.5"
              font-weight="700"
            >
              {{ n.label }}
            </text>
            @if (n.sublabel) {
              <text
                [attr.x]="n.x"
                [attr.y]="n.y + 16"
                text-anchor="middle"
                fill="var(--ink-muted)"
                font-size="9.5"
                font-weight="600"
              >
                {{ n.sublabel }}
              </text>
            }
          </g>
        }
      </svg>
    </div>
  `,
})
export class SystemDiagramVisualizerComponent {
  readonly stage = input.required<ScaleStage>();
  readonly activeNodeIds = input<string[]>([]);
  readonly activeEdgeIds = input<string[]>([]);

  protected readonly nodeW = NODE_W;
  protected readonly nodeH = NODE_H;

  protected readonly positionedEdges = computed<PositionedEdge[]>(() => {
    const s = this.stage();
    const activeSet = new Set(this.activeEdgeIds());
    const byId = new Map<string, ArchNode>(s.nodes.map((n) => [n.id, n]));
    const out: PositionedEdge[] = [];

    for (const edge of s.edges) {
      const a = byId.get(edge.from);
      const b = byId.get(edge.to);
      if (!a || !b) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const halfW = NODE_W / 2 + 3;
      const halfH = NODE_H / 2 + 4;
      const tA = Math.min(
        dx !== 0 ? halfW / Math.abs(dx) : Infinity,
        dy !== 0 ? halfH / Math.abs(dy) : Infinity
      );
      const tB = tA;
      const x1 = a.x + dx * Math.min(0.45, tA);
      const y1 = a.y + dy * Math.min(0.45, tA);
      const x2 = b.x - dx * Math.min(0.45, tB);
      const y2 = b.y - dy * Math.min(0.45, tB);

      out.push({
        edge,
        x1,
        y1,
        x2,
        y2,
        midX: (x1 + x2) / 2,
        midY: (y1 + y2) / 2,
        active: activeSet.has(edge.id),
      });
    }
    return out;
  });

  protected readonly ariaSummary = computed(() => {
    const s = this.stage();
    const names = s.nodes.map((n) => n.label).join(', ');
    return `${s.label} architecture diagram (${s.trafficBadge}) containing: ${names}.`;
  });

  protected isActiveNode(id: string): boolean {
    return this.activeNodeIds().includes(id);
  }

  protected kindLabel(kind: ArchNodeKind): string {
    return KIND_TAG[kind];
  }

  protected kindColor(kind: ArchNodeKind): string {
    return KIND_ACCENT[kind];
  }
}
