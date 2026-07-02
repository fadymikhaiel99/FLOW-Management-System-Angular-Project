import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProjectsService } from '../../../../core/services/projects-service';
import { Project, Task } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { Observable, switchMap } from 'rxjs';
import { TasksService } from '../../../../core/services/tasks-service';
import { AddTaskModal } from '../../../components/task-modal/add-task-modal';

@Component({
  selector: 'app-project-details',
  imports: [RouterLink, AsyncPipe, AddTaskModal],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css',
})
export class ProjectDetails implements OnInit {
  projectId: string = '';
  project$!: Observable<Project>;
  tasks$!: Observable<Task[]>;
  isAddTaskModalOpen: boolean = false;

  constructor(
    private _ProjectsService: ProjectsService,
    private _ActivatedRoute: ActivatedRoute,
    private _TasksService: TasksService,
  ) {}
  ngOnInit(): void {
    this.project$ = this._ActivatedRoute.params.pipe(
      switchMap((params) => {
        this.projectId = params['id'];
        return this._ProjectsService.getSpecificProject(params['id']);
      }),
    );
    this.loadTasks();
  }
  onTaskAdded() {
    this.closeAddTaskModal();
    this.loadTasks();
  }
  loadTasks() {
    console.log('loadTasks called');

    this.tasks$ = this._ActivatedRoute.params.pipe(
      switchMap((params) => {
        console.log('params emitted', params['id']);
        return this._TasksService.getTasksByProjectId(params['id']);
      }),
    );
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
    console.log('Before PATCH');
    this._TasksService.PatchTaskStatus(task.id, { status: newStatus }).subscribe({
      next: (res) => {
        console.log('PATCH Success');
        console.log('Reloading...');

        this.loadTasks();
        console.log(res);
      },
    });
    console.log(task.id);
    console.log(newStatus);
  }
}
