import { Component, OnInit, signal } from '@angular/core';
import { ProjectsService } from '../../../../core/services/projects-service';
import { Observable } from 'rxjs';
import { Project, ProjectCard } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { getProjectProgress } from '../../../../core/utils/project-utils';
import { TasksService } from '../../../../core/services/tasks-service';
import { AddProjectModal } from '../../../components/add-project-modal/add-project-modal';
import { EditProjectModal } from '../../../components/edit-project-modal/edit-project-modal';
import { ConfirmModal } from '../../../components/confirm-modal/confirm-modal';
import { DashboardService } from '../../../../core/services/dashboard-service';

@Component({
  selector: 'app-projects-page',
  imports: [AsyncPipe, RouterLink, AddProjectModal, EditProjectModal, ConfirmModal],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.css',
})
export class ProjectsPage implements OnInit {
  isAddProjectModalOpen: boolean = false;
  isEditProjectModalOpen: boolean = false;
  selectedProject: Project | null = null;
  projectsWithStats$!: Observable<ProjectCard[]>;

  // Id of the project pending delete confirmation, or null if the confirm
  // modal is closed. Replaces the native confirm() dialog with something
  // styled consistently with the rest of the app (and actually testable).
  projectPendingDeleteId: string | null = null;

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
  // Zoneless app: signal so the view re-renders on subscribe callbacks.
  deleteError = signal<string | null>(null);

  requestDeleteProject(projectId: string) {
    this.projectPendingDeleteId = projectId;
  }

  cancelDeleteProject() {
    this.projectPendingDeleteId = null;
  }

  confirmDeleteProject() {
    const projectId = this.projectPendingDeleteId;
    if (!projectId) return;

    this.projectPendingDeleteId = null;
    this.deleteError.set(null);
    this._ProjectsService.deleteProjectWithTasks(projectId).subscribe({
      error: () => this.deleteError.set('Could not delete the project. Please try again.'),
    });
  }
}
