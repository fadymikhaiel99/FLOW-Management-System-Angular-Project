import { Component, inject, OnInit } from '@angular/core';
import { TasksService } from '../../../../core/services/tasks-service';
import { ProjectsService } from '../../../../core/services/projects-service';
import { AsyncPipe } from '@angular/common';
import { DashboardService } from '../../../../core/services/dashboard-service';
import { RouterLink } from '@angular/router';
import { combineLatest, map } from 'rxjs';
import { buildProjectStats } from '../../../../core/utils/project-utils';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType, Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-dashboard-page',
  imports: [AsyncPipe, RouterLink, BaseChartDirective],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
})
export class DashboardPage implements OnInit {
  public pieChartType: ChartType = 'pie';
  private _ProjectsService = inject(ProjectsService);
  private _DashboardService = inject(DashboardService);
  private _TasksService = inject(TasksService);
  constructor() {
    Chart.register(...registerables);
  }
  dashboardStats$ = this._DashboardService.dashboardStats$;
  recentProjects$ = combineLatest([
    this._ProjectsService.projects$,
    this._TasksService.tasks$,
  ]).pipe(
    map(([projects, tasks]) => {
      const projectWithStats = buildProjectStats(projects, tasks);
      const recentProjects = projectWithStats.slice(-3);
      return recentProjects;
    }),
  );
  todaysTasks$ = this._DashboardService.todayTasks$;
  ngOnInit(): void {
    this._ProjectsService.fetchProjects();
    this._TasksService.fetchTasks();
  }
  public pieChartData = this._DashboardService.taskStatusChartData$;
}
