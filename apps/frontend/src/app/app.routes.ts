import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'students',
    loadComponent: () =>
      import('./pages/students/students.page').then((m) => m.StudentsPage),
  },
  {
    path: 'teachers',
    loadComponent: () =>
      import('./pages/teachers/teachers.page').then((m) => m.TeachersPage),
  },
  {
    path: 'assignments',
    loadComponent: () =>
      import('./pages/assignments/assignments.page').then(
        (m) => m.AssignmentsPage
      ),
  },
  {
    path: 'lessons',
    loadComponent: () =>
      import('./pages/lessons/lessons.page').then((m) => m.LessonsPage),
  },
];
