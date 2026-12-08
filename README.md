<p align="center">
  <img src="public/algopane-logo.svg" alt="AlgoPane — Visual SWE Interview Studio" width="280" />
</p>

# AlgoPane

**Visual DSA, Live Code Practice, Behavioral & System Design Studio** built for Junior Software Engineer interview preparation (targeting Google, Microsoft, and Amazon).

AlgoPane focuses on **visualizing algorithm state changes**, **predicting transitions before stepping**, and **building data structures from scratch** rather than memorizing and copy-pasting solutions.

## Key Features

- **36 Interactive Algorithm Visualizers**: Step-by-step playback across Arrays/Pointers, Stacks/Queues, Linked Lists, Binary Trees/Heaps, Graphs/Grids, Dynamic Programming, and Intervals with Predict Mode prompts, Brute vs. Optimal comparisons, and synced Pseudocode, TypeScript, JavaScript, and Python line highlighting.
- **In-Browser Code Practice Lab**: Guided Scaffolds vs. Blank Interview Mode templates for all 36 problems, `localStorage` draft saving, pre-injected runtime helpers (`ListNode`, `TreeNode`, `GraphNode`, `MinHeap`), and a Blob Web Worker JavaScript test runner with infinite-loop protection.
- **DS & Algorithms Foundations Guide (`/foundations`)**: Plain-English definitions, Big-O trade-offs, and from-scratch creation code in TypeScript, JavaScript, and Python for 8 core data structures and 10 core patterns.
- **Understanding Journal & Spaced Repetition**: Track pattern recognition, core invariants, time/space analysis, edge cases, and review intervals locally with JSON backup/restore.
- **Behavioral Interview Studio (`/behavioral`)**: 18 Google, Microsoft, and Amazon questions, 2-minute spoken pacing timer, and a STAR-L Story Bank with an 8-theme coverage matrix.
- **System Design Studio (`/system-design`)**: 8 interactive multi-stage (MVP → Growth → Scale) architectures with request-flow playback, trade-off predictions, API/schema breakdowns, and building-block cheat sheets.

## Tech Stack

- **Angular 22** (zoneless standalone components + Signals)
- **Tailwind CSS v4** (`light-dark()` semantic theming)
- **Vitest** + `@angular/build`

## Getting Started

### Prerequisites

- **Node.js**: `^22.22.3`, `^24.15.0`, or `>=26.0.0` (Node `24` is pinned in `.node-version`)
- **npm**: `>=8.0.0` (`npm@11.11.1` specified via `packageManager` in `package.json`)

```bash
npm install
npm start
```

Open `http://localhost:4200/` in your browser.

### Scripts

- `npm start` — Start local dev server (`ng serve`)
- `npm test` — Run unit & integration tests (`ng test`)
- `npm run build` — Build production bundle to `dist/algopane` (`ng build`)

## Contributing

Contributions are welcome—whether adding new trace visualizers, refining edge-case test suites, improving accessibility, or expanding Foundations examples. Please run `npm test -- --watch=false` and `npm run build` before opening a pull request.
