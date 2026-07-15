import { Injectable, inject } from '@angular/core';
import { ProjectsService } from './projects-service';
import { TasksService } from './tasks-service';
import { combineLatest, map } from 'rxjs';
import { buildProjectStats, buildStatsCards } from '../utils/project-utils';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private _ProjectsService = inject(ProjectsService);
  private _TasksService = inject(TasksService);

  private data$ = combineLatest([this._ProjectsService.projects$, this._TasksService.tasks$]);

  dashboardStats$ = this.data$.pipe(map(([projects, tasks]) => buildStatsCards(projects, tasks)));

  projectsWithStats$ = this.data$.pipe(
    map(([projects, tasks]) => buildProjectStats(projects, tasks)),
  );

  recentProjects$ = this.projectsWithStats$.pipe(
    map((projects) => {
      return [...projects]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3);
    }),
  );
  todayTasks$ = this._TasksService.tasks$.pipe(
    map((tasks) => {
      const today = new Date().toISOString().split('T')[0];
      const todaysTasks = tasks.filter((task) => task.dueDate === today);
      return todaysTasks.slice(0, 5);
    }),
  );
  taskStatusChartData$ = this._TasksService.tasks$.pipe(
    map((tasks) => {
      const todoCount = tasks.filter((task) => task.status === 'todo').length;

      const inProgressCount = tasks.filter((task) => task.status === 'in-progress').length;

      const doneCount = tasks.filter((task) => task.status === 'done').length;
      return {
        labels: ['Todo', 'In Progress', 'Done'],
        datasets: [
          {
            data: [todoCount, inProgressCount, doneCount],
          },
        ],
      };
    }),
  );
}
