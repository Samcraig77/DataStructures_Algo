import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Dashboard | AlgoLens',
    loadComponent: () =>
      import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
  },
  {
    path: 'problems',
    title: 'Problem Explorer | AlgoLens',
    loadComponent: () =>
      import('./features/problem-explorer/problem-explorer').then(
        (m) => m.ProblemExplorerComponent
      ),
  },
  {
    path: 'foundations',
    title: 'DS & Algorithm Foundations | AlgoLens',
    loadComponent: () =>
      import('./features/foundations/foundations').then((m) => m.FoundationsComponent),
  },
  {
    path: 'problem/:id',
    title: 'Problem Studio | AlgoLens',
    loadComponent: () =>
      import('./features/workspace/workspace').then((m) => m.WorkspaceComponent),
  },
  {
    path: 'behavioral',
    title: 'Behavioral Prep | AlgoLens',
    loadComponent: () =>
      import('./features/behavioral/behavioral-studio').then((m) => m.BehavioralStudioComponent),
  },
  {
    path: 'system-design',
    title: 'System Design | AlgoLens',
    loadComponent: () =>
      import('./features/system-design/system-design-hub').then(
        (m) => m.SystemDesignHubComponent
      ),
  },
  {
    path: 'system-design/:id',
    title: 'System Design Studio | AlgoLens',
    loadComponent: () =>
      import('./features/system-design/system-design-workspace').then(
        (m) => m.SystemDesignWorkspaceComponent
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
