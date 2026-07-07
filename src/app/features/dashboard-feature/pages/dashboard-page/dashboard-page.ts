import { Component, OnInit } from '@angular/core';
import { TasksService } from '../../../../core/services/tasks-service';
import { ProjectsService } from '../../../../core/services/projects-service';
import { combineLatest, map, Observable } from 'rxjs';
import { DashboardStats } from '../../../../core/modals/dashboard-stats';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-dashboard-page',
  imports: [AsyncPipe],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
})
export class DashboardPage implements OnInit {
  dashboardStats$: Observable<DashboardStats> | undefined;
  constructor(
    private _TasksService: TasksService,
    private _ProjectsService: ProjectsService,
  ) {}
  ngOnInit(): void {
    this.dashboardStats$ = combineLatest([
      this._ProjectsService.projects$,
      this._TasksService.tasks$,
    ]).pipe(
      map(([projects, tasks]) => {
        const totalProjects = projects.length;
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter((task) => task.status === 'done').length;
        const inProgressTasks = tasks.filter((task) => task.status === 'in-progress').length;
        const pendingTasks = tasks.filter((task) => task.status === 'todo').length;
        return {
          totalProjects,
          totalTasks,
          completedTasks,
          inProgressTasks,
          pendingTasks,
        };
      }),
    );
  }
}
