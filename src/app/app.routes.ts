import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Dashboard | AlgoPane',
    loadComponent: () =>
      import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
  },
  {
    path: 'problems',
    title: 'Problem Explorer | AlgoPane',
    loadComponent: () =>
      import('./features/problem-explorer/problem-explorer').then(
        (m) => m.ProblemExplorerComponent
      ),
  },
  {
    path: 'foundations',
    title: 'DS & Algorithm Foundations | AlgoPane',
    loadComponent: () =>
      import('./features/foundations/foundations').then((m) => m.FoundationsComponent),
  },
  {
    path: 'problem/:id',
    title: 'Problem Studio | AlgoPane',
    loadComponent: () =>
      import('./features/workspace/workspace').then((m) => m.WorkspaceComponent),
  },
  {
    path: 'behavioral',
    title: 'Behavioral Prep | AlgoPane',
    loadComponent: () =>
      import('./features/behavioral/behavioral-studio').then((m) => m.BehavioralStudioComponent),
  },
  {
    path: 'system-design',
    title: 'System Design | AlgoPane',
    loadComponent: () =>
      import('./features/system-design/system-design-hub').then(
        (m) => m.SystemDesignHubComponent
      ),
  },
  {
    path: 'system-design/:id',
    title: 'System Design Studio | AlgoPane',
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
