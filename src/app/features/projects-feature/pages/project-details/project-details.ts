import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProjectsService } from '../../../../core/services/projects-service';
import { Project, Task } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { map, Observable } from 'rxjs';
import { TasksService } from '../../../../core/services/tasks-service';
import { AddTaskModal } from '../../../components/task-modal/add-task-modal';
import { ConfirmModal } from '../../../components/confirm-modal/confirm-modal';
import { AuthenticationService } from '../../../../core/services/authentication-service';

@Component({
  selector: 'app-project-details',
  imports: [RouterLink, AsyncPipe, AddTaskModal, ConfirmModal],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css',
})
export class ProjectDetails implements OnInit {
  projectId: string = '';
  project$!: Observable<Project | undefined>;
  tasks$!: Observable<Task[]>;
  isAddTaskModalOpen: boolean = false;
  // Zoneless app: signal so the view re-renders on subscribe callbacks.
  taskActionError = signal<string | null>(null);
  // Id of the task pending delete confirmation, replacing the native
  // confirm() dialog with a styled modal consistent with the rest of the app.
  taskPendingDeleteId: string | null = null;
  // Ownership is enforced server-side (600 permission), so any project
  // reachable here already belongs to the current user -- just show them.
  ownerUsername: string = '';

  constructor(
    private _ProjectsService: ProjectsService,
    private _ActivatedRoute: ActivatedRoute,
    private _TasksService: TasksService,
    private _AuthenticationService: AuthenticationService,
  ) {}

  ngOnInit(): void {
    this.projectId = this._ActivatedRoute.snapshot.params['id'];
    this.ownerUsername = this._AuthenticationService.getCurrentUser()?.username ?? '';

    // Previously this page only read the existing projects$/tasks$ streams,
    // relying on the Projects list page having already populated them.
    // Navigating here directly (deep link, bookmark, refresh) rendered
    // nothing. Fetch our own data on init instead.
    this._ProjectsService.fetchProjects();
    this._TasksService.fetchTasks();

    this.project$ = this._ProjectsService.projects$.pipe(
      map((projects) => projects.find((project) => project.id === this.projectId)),
    );
    this.tasks$ = this._TasksService.tasks$.pipe(
      map((tasks) => tasks.filter((task) => task.projectId === this.projectId)),
    );
  }

  onTaskAdded() {
    this.closeAddTaskModal();
  }

  openAddTaskModal() {
    this.isAddTaskModalOpen = true;
  }
  closeAddTaskModal() {
    this.isAddTaskModalOpen = false;
  }
  getCompletedTasks(tasks: Task[]): number {
    return tasks.filter((task) => task.status === 'done').length;
  }
  getTotalTasks(tasks: Task[]): number {
    return tasks.length;
  }
  getRemainingTasks(tasks: Task[]): number {
    return this.getTotalTasks(tasks) - this.getCompletedTasks(tasks);
  }
  getProjectProgress(tasks: Task[]): number {
    const total = this.getTotalTasks(tasks);
    if (!total) {
      return 0;
    }
    return Math.round((this.getCompletedTasks(tasks) / total) * 100);
  }

  updateTaskStatus(task: Task, event: Event): void {
    const newStatus = (event.target as HTMLSelectElement).value;
    this.taskActionError.set(null);
    this._TasksService.PatchTaskStatus(task.id, { status: newStatus }).subscribe({
      error: () => this.taskActionError.set('Could not update task status. Please try again.'),
    });
  }

  updateTaskPriority(task: Task, event: Event): void {
    const newPriority = (event.target as HTMLSelectElement).value;
    this.taskActionError.set(null);
    this._TasksService.patchTaskPriority(task.id, { priority: newPriority }).subscribe({
      error: () => this.taskActionError.set('Could not update task priority. Please try again.'),
    });
  }

  requestDeleteTask(taskId: string): void {
    this.taskPendingDeleteId = taskId;
  }

  cancelDeleteTask(): void {
    this.taskPendingDeleteId = null;
  }

  confirmDeleteTask(): void {
    const taskId = this.taskPendingDeleteId;
    if (!taskId) return;

    this.taskPendingDeleteId = null;
    this.taskActionError.set(null);
    this._TasksService.deleteTaskById(taskId).subscribe({
      error: () => this.taskActionError.set('Could not delete the task. Please try again.'),
    });
  }
}
