import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { AlgorithmStep, AlgorithmTrace, PredictionPrompt } from '../models/trace.model';
import { ProgressService } from './progress.service';

export interface PredictionFeedback {
  selectedIndex: number;
  isCorrect: boolean;
  explanation: string;
}

@Injectable({ providedIn: 'root' })
export class TracePlayerService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly progress = inject(ProgressService);

  private timerId: ReturnType<typeof setInterval> | null = null;

  readonly trace = signal<AlgorithmTrace | null>(null);
  readonly currentStepIndex = signal<number>(0);
  readonly isPlaying = signal<boolean>(false);
  readonly speedMs = signal<number>(900);
  readonly predictMode = signal<boolean>(false);

  private readonly answeredStepIndices = signal<Set<number>>(new Set());
  readonly predictionFeedback = signal<PredictionFeedback | null>(null);

  readonly steps = computed<AlgorithmStep[]>(() => this.trace()?.steps ?? []);
  readonly totalSteps = computed(() => this.steps().length);

  readonly currentStep = computed<AlgorithmStep | null>(() => {
    const list = this.steps();
    const idx = this.currentStepIndex();
    return list[idx] ?? null;
  });

  readonly isAtStart = computed(() => this.currentStepIndex() <= 0);
  readonly isAtEnd = computed(() => {
    const total = this.totalSteps();
    return total === 0 || this.currentStepIndex() >= total - 1;
  });

  readonly activePrediction = computed<PredictionPrompt | null>(() => {
    if (!this.predictMode()) return null;
    const step = this.currentStep();
    if (!step?.prediction) return null;
    if (this.answeredStepIndices().has(step.index)) return null;
    return step.prediction;
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTimer());
  }

  loadTrace(trace: AlgorithmTrace): void {
    this.pause();
    this.trace.set(trace);
    this.currentStepIndex.set(0);
    this.answeredStepIndices.set(new Set());
    this.predictionFeedback.set(null);
  }

  play(): void {
    if (this.totalSteps() <= 1) return;
    if (this.isAtEnd()) {
      this.currentStepIndex.set(0);
      this.predictionFeedback.set(null);
    }
    if (this.activePrediction()) {
      this.pause();
      return;
    }

    this.stopTimer();
    this.isPlaying.set(true);
    this.timerId = setInterval(() => {
      if (this.activePrediction() || this.isAtEnd()) {
        this.pause();
        return;
      }
      this.stepForward();
    }, this.speedMs());
  }

  pause(): void {
    this.stopTimer();
    this.isPlaying.set(false);
  }

  togglePlay(): void {
    if (this.isPlaying()) this.pause();
    else this.play();
  }

  stepForward(): void {
    if (this.isAtEnd()) {
      this.pause();
      return;
    }
    const nextIdx = this.currentStepIndex() + 1;
    this.currentStepIndex.set(nextIdx);
    this.predictionFeedback.set(null);
    if (this.activePrediction()) {
      this.pause();
    }
  }

  stepBackward(): void {
    this.pause();
    if (this.currentStepIndex() > 0) {
      this.currentStepIndex.update((i) => i - 1);
      this.predictionFeedback.set(null);
    }
  }

  seek(index: number): void {
    this.pause();
    const clamped = Math.max(0, Math.min(index, Math.max(0, this.totalSteps() - 1)));
    this.currentStepIndex.set(clamped);
    this.predictionFeedback.set(null);
  }

  reset(): void {
    this.pause();
    this.currentStepIndex.set(0);
    this.answeredStepIndices.set(new Set());
    this.predictionFeedback.set(null);
  }

  setSpeed(ms: number): void {
    this.speedMs.set(ms);
    if (this.isPlaying()) {
      this.play();
    }
  }

  togglePredictMode(): void {
    const next = !this.predictMode();
    this.predictMode.set(next);
    this.predictionFeedback.set(null);
    if (next && this.activePrediction()) {
      this.pause();
    }
  }

  submitPrediction(optionIndex: number): void {
    const step = this.currentStep();
    const prompt = step?.prediction;
    const activeTrace = this.trace();
    if (!step || !prompt || !activeTrace) return;

    const isCorrect = optionIndex === prompt.correctIndex;
    this.predictionFeedback.set({
      selectedIndex: optionIndex,
      isCorrect,
      explanation: prompt.explanation,
    });

    const nextSet = new Set(this.answeredStepIndices());
    nextSet.add(step.index);
    this.answeredStepIndices.set(nextSet);

    this.progress.recordPrediction(activeTrace.problemId, isCorrect);
  }

  dismissPrediction(): void {
    const step = this.currentStep();
    if (!step) return;
    const nextSet = new Set(this.answeredStepIndices());
    nextSet.add(step.index);
    this.answeredStepIndices.set(nextSet);
    this.predictionFeedback.set(null);
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
