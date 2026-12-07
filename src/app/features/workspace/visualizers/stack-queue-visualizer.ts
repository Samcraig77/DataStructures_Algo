import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { StackQueueState } from '../../../core/models/trace.model';

@Component({
  selector: 'app-stack-queue-visualizer',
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
          <!-- Input Stream Row -->
          <text
            x="24"
            y="22"
            fill="currentColor"
            class="text-ink-muted"
            font-size="11"
            font-weight="700"
          >
            INPUT STREAM
          </text>

          @for (item of state().inputItems; track item.index) {
            <g>
              <rect
                [attr.x]="inputX($index)"
                y="32"
                [attr.width]="inputBoxW()"
                height="40"
                rx="8"
                [attr.fill]="inputFill(item.state)"
                [attr.stroke]="inputStroke(item.state)"
                [attr.stroke-width]="item.state === 'current' ? 2.5 : 1.5"
              />
              <text
                [attr.x]="inputX($index) + inputBoxW() / 2"
                y="56"
                text-anchor="middle"
                fill="var(--ink)"
                [attr.font-size]="inputBoxW() > 60 ? 11 : 14"
                font-weight="700"
              >
                {{ item.value }}
              </text>
              <text
                [attr.x]="inputX($index) + inputBoxW() / 2"
                y="86"
                text-anchor="middle"
                fill="var(--ink-muted)"
                font-size="10"
              >
                [{{ item.index }}]
              </text>
            </g>
          }

          <!-- Primary Stack -->
          <g transform="translate(0, 106)">
            <text
              [attr.x]="primaryStackX() + stackW / 2"
              y="14"
              text-anchor="middle"
              fill="var(--ink-muted)"
              font-size="11"
              font-weight="700"
            >
              {{ state().stackTitle ?? 'STACK' }}
            </text>
            <rect
              [attr.x]="primaryStackX()"
              y="24"
              [attr.width]="stackW"
              [attr.height]="stackWellH"
              rx="12"
              fill="var(--surface)"
              stroke="var(--border-strong)"
              stroke-width="1.5"
            />
            @if (state().stack.length === 0) {
              <text
                [attr.x]="primaryStackX() + stackW / 2"
                [attr.y]="24 + stackWellH / 2 + 4"
                text-anchor="middle"
                fill="var(--ink-muted)"
                font-size="12"
              >
                empty
              </text>
            } @else {
              @for (el of visiblePrimaryStack(); track $index) {
                <g>
                  <rect
                    [attr.x]="primaryStackX() + 12"
                    [attr.y]="stackSlotY($index, visiblePrimaryStack().length)"
                    [attr.width]="stackW - 24"
                    height="24"
                    rx="6"
                    [attr.fill]="stackItemFill(el.state)"
                    [attr.stroke]="stackItemStroke(el.state)"
                    stroke-width="1.5"
                  />
                  <text
                    [attr.x]="primaryStackX() + stackW / 2"
                    [attr.y]="stackSlotY($index, visiblePrimaryStack().length) + 16"
                    text-anchor="middle"
                    fill="var(--ink)"
                    font-size="12"
                    font-weight="700"
                  >
                    {{ el.label ? el.label + ': ' + el.value : el.value }}
                  </text>
                </g>
              }
            }
          </g>

          <!-- Optional Secondary Stack -->
          @if (state().secondaryStack; as sec) {
            <g transform="translate(0, 106)">
              <text
                [attr.x]="secondaryStackX() + stackW / 2"
                y="14"
                text-anchor="middle"
                fill="var(--ink-muted)"
                font-size="11"
                font-weight="700"
              >
                {{ sec.title }}
              </text>
              <rect
                [attr.x]="secondaryStackX()"
                y="24"
                [attr.width]="stackW"
                [attr.height]="stackWellH"
                rx="12"
                fill="var(--surface)"
                stroke="var(--border-strong)"
                stroke-width="1.5"
              />
              @if (sec.items.length === 0) {
                <text
                  [attr.x]="secondaryStackX() + stackW / 2"
                  [attr.y]="24 + stackWellH / 2 + 4"
                  text-anchor="middle"
                  fill="var(--ink-muted)"
                  font-size="12"
                >
                  empty
                </text>
              } @else {
                @for (el of visibleSecondaryStack(); track $index) {
                  <g>
                    <rect
                      [attr.x]="secondaryStackX() + 12"
                      [attr.y]="stackSlotY($index, visibleSecondaryStack().length)"
                      [attr.width]="stackW - 24"
                      height="24"
                      rx="6"
                      [attr.fill]="stackItemFill(el.state ?? 'default')"
                      [attr.stroke]="stackItemStroke(el.state ?? 'default')"
                      stroke-width="1.5"
                    />
                    <text
                      [attr.x]="secondaryStackX() + stackW / 2"
                      [attr.y]="stackSlotY($index, visibleSecondaryStack().length) + 16"
                      text-anchor="middle"
                      fill="var(--ink)"
                      font-size="12"
                      font-weight="700"
                    >
                      {{ el.label ? el.label + ': ' + el.value : el.value }}
                    </text>
                  </g>
                }
              }
            </g>
          }

          <!-- Optional Output Array (e.g., Daily Temperatures) -->
          @if (state().outputItems; as outs) {
            <g transform="translate(0, 106)">
              <text
                [attr.x]="outputAreaX()"
                y="14"
                fill="var(--ink-muted)"
                font-size="11"
                font-weight="700"
              >
                OUTPUT ARRAY (DAYS TO WAIT)
              </text>
              @for (o of outs; track o.index) {
                <g>
                  <rect
                    [attr.x]="outputAreaX() + $index * 48"
                    y="28"
                    width="42"
                    height="42"
                    rx="8"
                    [attr.fill]="o.highlight ? 'rgba(5, 150, 105, 0.18)' : 'var(--surface)'"
                    [attr.stroke]="o.highlight ? '#059669' : 'var(--border-strong)'"
                    [attr.stroke-width]="o.highlight ? 2.25 : 1.5"
                  />
                  <text
                    [attr.x]="outputAreaX() + $index * 48 + 21"
                    y="54"
                    text-anchor="middle"
                    fill="var(--ink)"
                    font-size="14"
                    font-weight="700"
                  >
                    {{ o.value }}
                  </text>
                  <text
                    [attr.x]="outputAreaX() + $index * 48 + 21"
                    y="84"
                    text-anchor="middle"
                    fill="var(--ink-muted)"
                    font-size="10"
                  >
                    [{{ o.index }}]
                  </text>
                </g>
              }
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

      @if (state().auxMetrics; as metrics) {
        <div class="rounded-xl border border-border-subtle bg-surface p-3">
          <div class="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Outputs & Metrics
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
    </div>
  `,
})
export class StackQueueVisualizerComponent {
  readonly state = input.required<StackQueueState>();

  protected readonly stackW = 190;
  protected readonly stackWellH = 196;

  protected readonly inputBoxW = computed(() => {
    const maxLen = this.state().inputItems.reduce(
      (acc, item) => Math.max(acc, String(item.value).length),
      1
    );
    return maxLen > 3 ? 82 : 46;
  });

  protected readonly svgWidth = computed(() => {
    const inputCount = Math.max(1, this.state().inputItems.length);
    const inputRowW = 48 + inputCount * (this.inputBoxW() + 8);
    const outCount = this.state().outputItems?.length ?? 0;
    const stackPlusOutW = outCount > 0 ? 48 + this.stackW + 32 + outCount * 48 : 540;
    return Math.max(640, inputRowW, stackPlusOutW);
  });

  protected readonly svgHeight = computed(() => 340);

  protected inputX(idx: number): number {
    return 24 + idx * (this.inputBoxW() + 8);
  }

  protected primaryStackX(): number {
    if (this.state().outputItems) return 24;
    if (this.state().secondaryStack) return this.svgWidth() / 2 - this.stackW - 18;
    return (this.svgWidth() - this.stackW) / 2;
  }

  protected secondaryStackX(): number {
    return this.svgWidth() / 2 + 18;
  }

  protected outputAreaX(): number {
    return 24 + this.stackW + 32;
  }

  protected readonly visiblePrimaryStack = computed(() => this.state().stack.slice(-6));
  protected readonly visibleSecondaryStack = computed(
    () => this.state().secondaryStack?.items.slice(-6) ?? []
  );

  protected stackSlotY(idx: number, _total: number): number {
    // Index 0 is bottom of stack; draw upward from bottom of stack well.
    return 24 + this.stackWellH - 12 - (idx + 1) * 28;
  }

  protected readonly ariaSummary = computed(() => {
    const s = this.state();
    const stackVals = s.stack.map((el) => (el.label ? `${el.label}:${el.value}` : el.value)).join(', ');
    return `Stack visualization. Stack (${s.stackTitle ?? 'Stack'}): [${stackVals || 'empty'}].`;
  });

  protected inputFill(st: string): string {
    switch (st) {
      case 'current':
        return 'rgba(79, 70, 229, 0.18)';
      case 'matched':
        return 'rgba(5, 150, 105, 0.18)';
      case 'error':
        return 'rgba(220, 38, 38, 0.18)';
      case 'processed':
        return 'rgba(148, 163, 184, 0.12)';
      default:
        return 'var(--surface)';
    }
  }

  protected inputStroke(st: string): string {
    switch (st) {
      case 'current':
        return '#4f46e5';
      case 'matched':
        return '#059669';
      case 'error':
        return '#dc2626';
      case 'processed':
        return 'var(--border-subtle)';
      default:
        return 'var(--border-strong)';
    }
  }

  protected stackItemFill(st: string): string {
    switch (st) {
      case 'pushing':
        return 'rgba(79, 70, 229, 0.18)';
      case 'matched':
        return 'rgba(5, 150, 105, 0.18)';
      case 'top':
        return 'rgba(217, 119, 6, 0.16)';
      default:
        return 'var(--elevated)';
    }
  }

  protected stackItemStroke(st: string): string {
    switch (st) {
      case 'pushing':
        return '#4f46e5';
      case 'matched':
        return '#059669';
      case 'top':
        return '#d97706';
      default:
        return 'var(--border-strong)';
    }
  }
}
