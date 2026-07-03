import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProjectsService } from '../../../../core/services/projects-service';
import { Project, Task } from '../../../../core/modals/projects-interface';
import { AsyncPipe } from '@angular/common';
import { BehaviorSubject, Observable, switchMap } from 'rxjs';
import { TasksService } from '../../../../core/services/tasks-service';
import { AddTaskModal } from '../../../components/task-modal/add-task-modal';

@Component({
  selector: 'app-project-details',
  imports: [RouterLink, AsyncPipe, AddTaskModal],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css',
})
export class ProjectDetails implements OnInit {
  private refresh$ = new BehaviorSubject<void>(undefined);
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
    this.projectId = this._ActivatedRoute.snapshot.params['id'];
    this.project$ = this._ProjectsService.getSpecificProject(this.projectId);
    this.tasks$ = this.refresh$.pipe(
      switchMap(() => this._TasksService.getTasksByProjectId(this.projectId)),
    );
  }
  onTaskAdded() {
    this.closeAddTaskModal();
    this.refresh$.next();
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
        this.refresh$.next();
        console.log(res);
      },
    });
    console.log(task.id);
    console.log(newStatus);
  }
}
