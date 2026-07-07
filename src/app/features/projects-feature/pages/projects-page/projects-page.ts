import { Component, Input, OnInit, Output } from '@angular/core';
import { ProjectsService } from '../../../../core/services/projects-service';
import { BehaviorSubject, combineLatest, map, Observable, switchMap } from 'rxjs';
import { Project, ProjectCard } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { getProjectProgress } from '../../../../core/utils/project-utils';
import { TasksService } from '../../../../core/services/tasks-service';
import { AddProjectModal } from '../../../components/add-project-modal/add-project-modal';
import { EditProjectModal } from '../../../components/edit-project-modal/edit-project-modal';

@Component({
  selector: 'app-projects-page',
  imports: [AsyncPipe, RouterLink, AddProjectModal, EditProjectModal],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.css',
})
export class ProjectsPage implements OnInit {
  refresh$ = new BehaviorSubject<void>(undefined);
  isAddProjectModalOpen: boolean = false;
  isEditProjectModalOpen: boolean = false;
  selectedProject: Project | null = null;
  projectsWithStats$!: Observable<ProjectCard[]>;

  constructor(
    private _ProjectsService: ProjectsService,
    private _TasksService: TasksService,
  ) {}
  ngOnInit(): void {
    this._ProjectsService.loadProjects();
    this._TasksService.loadTasks();
    this.projectsWithStats$ = combineLatest([
      this._ProjectsService.projects$,
      this._TasksService.tasks$,
    ]).pipe(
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
  }

  getProgress = getProjectProgress;
  loadProjectsCards() {}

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
      next: () => {},
      error: (err) => {
        console.error(err);
      },
    });
  }
  openEditProjectModal(project: Project) {
    this.selectedProject = project;
    this.isEditProjectModalOpen = true;
  }
  closeEditProjectModal() {
    this.isEditProjectModalOpen = false;
  }
}
