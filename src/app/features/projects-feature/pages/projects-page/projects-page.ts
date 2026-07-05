import { Component, Input, Output } from '@angular/core';
import { ProjectsService } from '../../../../core/services/projects-service';
import { BehaviorSubject, combineLatest, map, Observable, switchMap } from 'rxjs';
import { ProjectCard } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { getProjectProgress } from '../../../../core/utils/project-utils';
import { TasksService } from '../../../../core/services/tasks-service';
import { AddProjectModal } from '../../../components/add-project-modal/add-project-modal';

@Component({
  selector: 'app-projects-page',
  imports: [AsyncPipe, RouterLink, AddProjectModal],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.css',
})
export class ProjectsPage {
  refresh$ = new BehaviorSubject<void>(undefined);
  isAddProjectModalOpen: boolean = false;
  projectsWithStats$: Observable<ProjectCard[]> = this.refresh$.pipe(
    switchMap(() =>
      combineLatest([this._ProjectsService.getProjects(), this._TasksService.getTasks()]),
    ),
    map(([projects, tasks]) => {
      return projects.map((project) => {
        const projectTasks = tasks.filter((task) => task.projectId === project.id);

        const totalTasks = projectTasks.length;

        const completedTasks = projectTasks.filter((task) => task.status === 'done').length;

        const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
          ...project,
          totalTasks,
          completedTasks,
          progress,
        };
      });
    }),
  );

  constructor(
    private _ProjectsService: ProjectsService,
    private _TasksService: TasksService,
  ) {}

  getProgress = getProjectProgress;
  loadProjectsCards() {
    this.refresh$.next();
  }

  openAddProjectModal() {
    this.isAddProjectModalOpen = true;
  }
  closeAddProjectModal() {
    this.isAddProjectModalOpen = false;
  }
  deleteProject(projectId: string) {
    const isConfirmed = confirm('Are you sure you want to delete this Project?');

    if (!isConfirmed) return;

    this._ProjectsService.deleteProjectWithTasks(projectId).subscribe({
      next: () => {
        this.refresh$.next();
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
}
