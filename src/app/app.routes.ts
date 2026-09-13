import { Routes } from '@angular/router';
import { AuthLayout } from './features/authentication-feature/pages/auth-layout/auth-layout';
import { MainLayout } from './layouts/main-layout/main-layout';
import { NotFound } from './layouts/not-found/not-found';
import { LoginComponent } from './features/authentication-feature/pages/login/login-component';
import { RegistrComponent } from './features/authentication-feature/pages/register/registr-component';
import { ProjectsPage } from './features/projects-feature/pages/projects-page/projects-page';
import { DashboardPage } from './features/dashboard-feature/pages/dashboard-page/dashboard-page';
import { TasksPage } from './features/tasks-feature/pages/tasks-page/tasks-page';
import { authenticationGuard } from './core/guards/Authentication/authentication-guard';
import { guestGuard } from './core/guards/Authentication/guest-guard';
import { ProjectDetails } from './features/projects-feature/pages/project-details/project-details';

// Note: Home and Today were removed from routing/nav for now -- both were
// still unfinished Angular CLI placeholders. The components themselves
// (features/components/home-component, features/today-feature) are kept
// on disk, unused, in case they're picked back up for a real design pass.

export const routes: Routes = [
  {
    path: '',
    component: AuthLayout,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', canActivate: [guestGuard], component: LoginComponent },
      { path: 'register', canActivate: [guestGuard], component: RegistrComponent },
    ],
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authenticationGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardPage },
      { path: 'projects', component: ProjectsPage },
      { path: 'project/:id', component: ProjectDetails },
      { path: 'tasks', component: TasksPage },
    ],
  },
  { path: '**', component: NotFound },
];
