import { Component, OnInit } from '@angular/core';
import { ProjectsService } from '../../../../core/services/projects-service';
import { Observable } from 'rxjs';
import { Project, ProjectCard } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { getProjectProgress } from '../../../../core/utils/project-utils';
import { TasksService } from '../../../../core/services/tasks-service';
import { AddProjectModal } from '../../../components/add-project-modal/add-project-modal';
import { EditProjectModal } from '../../../components/edit-project-modal/edit-project-modal';
import { DashboardService } from '../../../../core/services/dashboard-service';

@Component({
  selector: 'app-projects-page',
  imports: [AsyncPipe, RouterLink, AddProjectModal, EditProjectModal],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.css',
})
export class ProjectsPage implements OnInit {
  isAddProjectModalOpen: boolean = false;
  isEditProjectModalOpen: boolean = false;
  selectedProject: Project | null = null;
  projectsWithStats$!: Observable<ProjectCard[]>;

  constructor(
    private _ProjectsService: ProjectsService,
    private _TasksService: TasksService,
    private _DashboardService: DashboardService,
  ) {
    this.projectsWithStats$ = this._DashboardService.projectsWithStats$;
  }
  ngOnInit(): void {
    this._ProjectsService.fetchProjects();
    this._TasksService.fetchTasks();
  }
  getProgress = getProjectProgress;
  openAddProjectModal() {
    this.isAddProjectModalOpen = true;
  }
  closeAddProjectModal() {
    this.isAddProjectModalOpen = false;
  }
  openEditProjectModal(project: Project) {
    this.selectedProject = project;
    this.isEditProjectModalOpen = true;
  }
  closeEditProjectModal() {
    this.isEditProjectModalOpen = false;
  }
  deleteProject(projectId: string) {
    const isConfirmed = confirm('Are you sure you want to delete this Project?');
    if (!isConfirmed) return;
    this._ProjectsService.deleteProjectWithTasks(projectId).subscribe();
  }
}
