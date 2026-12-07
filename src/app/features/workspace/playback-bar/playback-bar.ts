import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TracePlayerService } from '../../../core/services/trace-player.service';

@Component({
  selector: 'app-playback-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3"
    >
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          (click)="player.reset()"
          [disabled]="player.isAtStart() && !player.isPlaying()"
          aria-label="Reset trace to start"
          class="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-subtle bg-muted px-2.5 text-sm font-medium text-ink transition hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-45"
        >
          ↺
        </button>

        <button
          type="button"
          (click)="player.stepBackward()"
          [disabled]="player.isAtStart()"
          aria-label="Previous step (Left Arrow)"
          class="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-subtle bg-muted px-3 text-sm font-semibold text-ink transition hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-45"
        >
          ← Back
        </button>

        <button
          type="button"
          (click)="player.togglePlay()"
          [disabled]="player.totalSteps() <= 1 || !!player.activePrediction()"
          [attr.aria-label]="player.isPlaying() ? 'Pause playback (Space)' : 'Play trace (Space)'"
          class="inline-flex min-h-[36px] min-w-[84px] items-center justify-center rounded-lg bg-accent px-3.5 text-sm font-semibold text-white transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50"
        >
          {{ player.isPlaying() ? 'Pause' : player.isAtEnd() ? 'Replay' : 'Play' }}
        </button>

        <button
          type="button"
          (click)="player.stepForward()"
          [disabled]="player.isAtEnd() || !!player.activePrediction()"
          aria-label="Next step (Right Arrow)"
          class="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-subtle bg-muted px-3 text-sm font-semibold text-ink transition hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-45"
        >
          Step →
        </button>
      </div>

      <div class="flex min-w-[180px] flex-1 items-center gap-3 px-1">
        <label for="step-scrubber" class="visually-hidden">Trace step timeline</label>
        <input
          id="step-scrubber"
          type="range"
          min="0"
          [max]="Math.max(0, player.totalSteps() - 1)"
          [value]="player.currentStepIndex()"
          (input)="onSeek($event)"
          class="h-2 w-full cursor-pointer accent-accent"
        />
        <span class="shrink-0 font-mono text-xs font-semibold text-ink-secondary">
          Step {{ player.totalSteps() === 0 ? 0 : player.currentStepIndex() + 1 }} /
          {{ player.totalSteps() }}
        </span>
      </div>

      <div class="flex items-center gap-2">
        <label for="playback-speed" class="text-xs font-medium text-ink-muted">Speed</label>
        <select
          id="playback-speed"
          [value]="player.speedMs()"
          (change)="onSpeedChange($event)"
          class="min-h-[36px] rounded-lg border border-border-subtle bg-muted px-2.5 text-xs font-semibold text-ink"
        >
          <option [value]="1400">0.6x</option>
          <option [value]="900">1x</option>
          <option [value]="500">1.8x</option>
          <option [value]="250">3x</option>
        </select>

        <button
          type="button"
          (click)="player.togglePredictMode()"
          [attr.aria-pressed]="player.predictMode()"
          class="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition"
          [class]="
            player.predictMode()
              ? 'border-accent bg-accent-soft text-accent-ink'
              : 'border-border-subtle bg-muted text-ink-secondary hover:border-border-strong'
          "
        >
          <span>Predict Mode:</span>
          <span>{{ player.predictMode() ? 'ON' : 'OFF' }}</span>
        </button>
      </div>
    </div>
  `,
})
export class PlaybackBarComponent {
  protected readonly player = inject(TracePlayerService);
  protected readonly Math = Math;

  protected onSeek(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(val)) {
      this.player.seek(val);
    }
  }

  protected onSpeedChange(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(val)) {
      this.player.setSpeed(val);
    }
  }
}
