import { Injectable } from '@angular/core';
import { JS_RUNTIME_PRELUDE } from './ds-runtime-harness';
import { CodeRunResult, PracticeChallenge, TestCaseResult } from './practice.model';

const JS_RUNNER_KERNEL = `
${JS_RUNTIME_PRELUDE}

function __runChallenge(userCode, challenge) {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const logs = [];
  const __console = {
    log: (...parts) => {
      if (logs.length < 50) logs.push(parts.map((p) => __formatValue(p)).join(' '));
    },
    warn: (...parts) => {
      if (logs.length < 50) logs.push('[warn] ' + parts.map((p) => __formatValue(p)).join(' '));
    },
    error: (...parts) => {
      if (logs.length < 50) logs.push('[error] ' + parts.map((p) => __formatValue(p)).join(' '));
    },
  };

  let entryFnOrClass;
  try {
    const factory = new Function(
      'console',
      'ListNode',
      'TreeNode',
      'GraphNode',
      'MinHeap',
      '"use strict";\\n' +
        userCode +
        '\\nreturn typeof ' +
        challenge.entryName +
        ' !== "undefined" ? ' +
        challenge.entryName +
        ' : undefined;'
    );
    entryFnOrClass = factory(__console, ListNode, TreeNode, GraphNode, MinHeap);
  } catch (err) {
    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      ok: false,
      passedCount: 0,
      totalCount: challenge.testCases.length,
      compileError: err && err.message ? String(err.message) : String(err),
      durationMs: Math.max(0, Math.round(endedAt - startedAt)),
      logs,
      results: [],
    };
  }

  if (typeof entryFnOrClass !== 'function') {
    const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      ok: false,
      passedCount: 0,
      totalCount: challenge.testCases.length,
      compileError:
        "Could not find function or class '" +
        challenge.entryName +
        "'. Keep that exact name.",
      durationMs: Math.max(0, Math.round(endedAt - startedAt)),
      logs,
      results: [],
    };
  }

  const results = [];
  let passedCount = 0;

  for (const tc of challenge.testCases) {
    try {
      const clonedArgs = __deepClone(tc.args);
      let actual;
      let originalGraphRefs = [];

      if (challenge.runnerKind === 'class-ops') {
        const [ops, opArgs] = clonedArgs;
        const instance = new entryFnOrClass();
        const outputs = [];
        for (let i = 0; i < ops.length; i++) {
          const method = ops[i];
          const params = opArgs[i] || [];
          if (typeof instance[method] !== 'function') {
            throw new Error("Missing method '" + method + "' on " + challenge.entryName);
          }
          const res = instance[method](...params);
          outputs.push(res === undefined ? null : res);
        }
        actual = outputs;
      } else {
        const adapters = challenge.argAdapters || [];
        const preparedArgs = clonedArgs.map((arg, idx) => {
          const adapter = adapters[idx] || 'json';
          if (adapter === 'list') return __buildList(arg, -1);
          if (adapter === 'cyclic-list') return __buildList(arg.values, arg.pos);
          if (adapter === 'tree') return __buildTree(arg);
          if (adapter === 'tree-find-in-arg0') return null;
          if (adapter === 'graph') return __buildGraph(arg);
          return arg;
        });

        for (let idx = 0; idx < adapters.length; idx++) {
          if (adapters[idx] === 'tree-find-in-arg0') {
            preparedArgs[idx] = __findTreeNode(preparedArgs[0], clonedArgs[idx]);
          } else if (adapters[idx] === 'graph' && idx === 0) {
            originalGraphRefs = __collectGraphRefs(preparedArgs[0]);
          }
        }

        actual = entryFnOrClass(...preparedArgs);
      }

      const resultAdapter = challenge.resultAdapter || 'json';
      let normalizedActual = actual;
      let passed = false;

      if (resultAdapter === 'list') {
        normalizedActual = __listToArray(actual);
        passed = __deepEqual(normalizedActual, tc.expected);
      } else if (resultAdapter === 'tree') {
        normalizedActual = __treeToArray(actual);
        passed = __deepEqual(normalizedActual, tc.expected);
      } else if (resultAdapter === 'tree-val') {
        normalizedActual =
          actual && typeof actual === 'object' && 'val' in actual ? actual.val : actual;
        passed = __deepEqual(normalizedActual, tc.expected);
      } else if (resultAdapter === 'unordered-array') {
        passed = __unorderedEqual(actual, tc.expected);
      } else if (resultAdapter === 'graph-clone') {
        const clonedRefs = __collectGraphRefs(actual);
        const reusedOriginal = originalGraphRefs.some((ref) => clonedRefs.includes(ref));
        normalizedActual = __graphToAdjList(actual);
        if (reusedOriginal) {
          throw new Error('Returned graph shares original GraphNode references instead of cloning.');
        }
        passed = __deepEqual(normalizedActual, tc.expected);
      } else {
        passed = __deepEqual(normalizedActual, tc.expected);
      }

      if (passed) passedCount++;
      results.push({
        name: tc.name,
        passed,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: __formatValue(normalizedActual),
      });
    } catch (err) {
      results.push({
        name: tc.name,
        passed: false,
        inputDisplay: tc.inputDisplay,
        expectedDisplay: tc.expectedDisplay,
        actualDisplay: 'Error',
        error: err && err.message ? String(err.message) : String(err),
      });
    }
  }

  const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    ok: passedCount === challenge.testCases.length,
    passedCount,
    totalCount: challenge.testCases.length,
    durationMs: Math.max(0, Math.round(endedAt - startedAt)),
    logs,
    results,
  };
}
`;

const WORKER_SCRIPT = `
${JS_RUNNER_KERNEL}

self.onmessage = function (event) {
  const payload = event.data;
  const result = __runChallenge(payload.userCode, payload.challenge);
  self.postMessage(result);
};
`;

@Injectable({ providedIn: 'root' })
export class CodeRunnerService {
  private activeWorker: Worker | null = null;
  private activeTimer: ReturnType<typeof setTimeout> | null = null;
  private activeUrl: string | null = null;

  cancelActiveRun(): void {
    if (this.activeTimer !== null) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.activeWorker) {
      this.activeWorker.terminate();
      this.activeWorker = null;
    }
    if (this.activeUrl && typeof URL?.revokeObjectURL === 'function') {
      URL.revokeObjectURL(this.activeUrl);
      this.activeUrl = null;
    }
  }

  async runJavaScript(
    userCode: string,
    challenge: PracticeChallenge,
    options?: { timeoutMs?: number; forceSync?: boolean }
  ): Promise<CodeRunResult> {
    this.cancelActiveRun();
    const timeoutMs = options?.timeoutMs ?? 1500;

    if (
      options?.forceSync ||
      typeof Worker === 'undefined' ||
      typeof Blob === 'undefined' ||
      typeof URL?.createObjectURL !== 'function'
    ) {
      return this.runSync(userCode, challenge);
    }

    try {
      const blob = new Blob([WORKER_SCRIPT], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      this.activeUrl = url;
      this.activeWorker = worker;

      return await new Promise<CodeRunResult>((resolve) => {
        let settled = false;
        const finish = (res: CodeRunResult) => {
          if (settled) return;
          settled = true;
          this.cancelActiveRun();
          resolve(res);
        };

        this.activeTimer = setTimeout(() => {
          finish({
            ok: false,
            passedCount: 0,
            totalCount: challenge.testCases.length,
            timedOut: true,
            compileError: `Execution timed out (${timeoutMs}ms) — check for an infinite loop or missing pointer advancement.`,
            durationMs: timeoutMs,
            logs: [],
            results: [],
          });
        }, timeoutMs);

        worker.onmessage = (event: MessageEvent<CodeRunResult>) => {
          finish(event.data);
        };

        worker.onerror = (err) => {
          finish({
            ok: false,
            passedCount: 0,
            totalCount: challenge.testCases.length,
            compileError: err.message || 'Worker execution failed.',
            durationMs: 0,
            logs: [],
            results: [],
          });
        };

        worker.postMessage({ userCode, challenge });
      });
    } catch {
      this.cancelActiveRun();
      return this.runSync(userCode, challenge);
    }
  }

  private runSync(userCode: string, challenge: PracticeChallenge): CodeRunResult {
    try {
      const invoke = new Function(
        'userCode',
        'challenge',
        `${JS_RUNNER_KERNEL}\nreturn __runChallenge(userCode, challenge);`
      ) as (code: string, ch: PracticeChallenge) => CodeRunResult;
      return invoke(userCode, challenge);
    } catch (err) {
      return {
        ok: false,
        passedCount: 0,
        totalCount: challenge.testCases.length,
        compileError: err instanceof Error ? err.message : String(err),
        durationMs: 0,
        logs: [],
        results: [] as TestCaseResult[],
      };
    }
  }
}
