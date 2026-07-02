import { Routes } from '@angular/router';
import { AuthLayout } from './features/authentication-feature/pages/auth-layout/auth-layout';
import { MainLayout } from './layouts/main-layout/main-layout';
import { NotFound } from './layouts/not-found/not-found';
import { LoginComponent } from './features/authentication-feature/pages/login/login-component';
import { RegistrComponent } from './features/authentication-feature/pages/register/registr-component';
import { ProjectsPage } from './features/projects-feature/pages/projects-page/projects-page';
import { DashboardPage } from './features/dashboard-feature/pages/dashboard-page/dashboard-page';
import { TasksPage } from './features/tasks-feature/pages/tasks-page/tasks-page';
import { HomeComponent } from './features/components/home-component/home-component';
import { authenticationGuard } from './core/guards/Authentication/authentication-guard';
import { guestGuard } from './core/guards/Authentication/guest-guard';
import { TodayTasksComponent } from './features/today-feature/today-tasks';
import { ProjectDetails } from './features/projects-feature/pages/project-details/project-details';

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

    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', canActivate: [authenticationGuard], component: DashboardPage },
      {
        path: 'projects',
        canActivate: [authenticationGuard],
        component: ProjectsPage,
      },
      { path: 'project/:id', component: ProjectDetails },

      { path: 'tasks', component: TasksPage },
      { path: 'home', component: HomeComponent },
      { path: 'today', component: TodayTasksComponent },
    ],
  },
  { path: '**', component: NotFound },
];
