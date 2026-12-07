import {
  AlgorithmApproach,
  AlgorithmStep,
  AlgorithmTrace,
  ParseInputResult,
  PredictionPrompt,
  TraceState,
} from '../core/models/trace.model';

export class TraceBuilder {
  private readonly steps: AlgorithmStep[] = [];
  private prevVars: Record<string, string | number | boolean | null> = {};

  push(params: {
    activeLine: number;
    narration: string;
    invariant?: string;
    operationCount: number;
    variables: Record<string, string | number | boolean | null>;
    state: TraceState;
    prediction?: PredictionPrompt;
  }): void {
    const changedVariables: string[] = [];
    for (const [k, v] of Object.entries(params.variables)) {
      if (this.steps.length === 0 || this.prevVars[k] !== v) {
        changedVariables.push(k);
      }
    }
    this.prevVars = { ...params.variables };

    this.steps.push({
      index: this.steps.length,
      activeLine: params.activeLine,
      narration: params.narration,
      invariant: params.invariant,
      operationCount: params.operationCount,
      variables: { ...params.variables },
      changedVariables,
      state: params.state,
      prediction: params.prediction,
    });
  }

  build(
    problemId: string,
    approach: AlgorithmApproach,
    inputSummary: string,
    finalOutput: string
  ): AlgorithmTrace {
    return {
      problemId,
      approach,
      inputSummary,
      steps: this.steps,
      finalOutput,
    };
  }
}

export function parseIntList(text: string, minLen = 1, maxLen = 14): number[] | string {
  const cleaned = text.trim().replace(/^\[|\]$/g, '');
  if (!cleaned) {
    return 'Provide a comma-separated list of integers.';
  }
  const parts = cleaned.split(',').map((s) => s.trim());
  if (parts.length < minLen || parts.length > maxLen) {
    return `Enter between ${minLen} and ${maxLen} numbers so the visual fits cleanly.`;
  }
  const nums: number[] = [];
  for (const p of parts) {
    const n = Number(p);
    if (!Number.isInteger(n) || Math.abs(n) > 9999) {
      return `Invalid integer "${p}". Use integers between -9999 and 9999.`;
    }
    nums.push(n);
  }
  return nums;
}

export function parseArrayOnly(
  raw: string,
  key: string,
  minLen = 1,
  maxLen = 14,
  nonNegative = false
): ParseInputResult {
  const parsed = parseIntList(raw, minLen, maxLen);
  if (typeof parsed === 'string') {
    return { ok: false, error: parsed };
  }
  if (nonNegative && parsed.some((n) => n < 0)) {
    return { ok: false, error: 'Values must be 0 or greater.' };
  }
  return { ok: true, input: { [key]: parsed } };
}

export function parseArrayAndTarget(
  raw: string,
  arrayKey: string,
  targetKey: string,
  minLen = 2,
  maxLen = 14
): ParseInputResult {
  const segments = raw.split('|').map((s) => s.trim());
  if (segments.length !== 2) {
    return {
      ok: false,
      error: `Use format: "2, 7, 11, 15 | 9" (array | ${targetKey}).`,
    };
  }
  const nums = parseIntList(segments[0], minLen, maxLen);
  if (typeof nums === 'string') {
    return { ok: false, error: nums };
  }
  const target = Number(segments[1]);
  if (!Number.isInteger(target) || Math.abs(target) > 99999) {
    return { ok: false, error: `Invalid ${targetKey} "${segments[1]}".` };
  }
  return { ok: true, input: { [arrayKey]: nums, [targetKey]: target } };
}

export function parseBoundedString(raw: string, minLen = 1, maxLen = 16): ParseInputResult {
  const val = raw.trim();
  if (val.length < minLen || val.length > maxLen) {
    return {
      ok: false,
      error: `Enter a string between ${minLen} and ${maxLen} characters.`,
    };
  }
  return { ok: true, input: { s: val } };
}
