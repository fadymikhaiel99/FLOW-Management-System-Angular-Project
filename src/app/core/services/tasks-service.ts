import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Task } from '../modals/projects-interface';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable();
  private baseUrl: string = 'http://localhost:3000';
  constructor(private _HttpClient: HttpClient) {}
  loadTasks(): void {
    this.getTasks().subscribe({
      next: (tasks) => {
        this.tasksSubject.next(tasks);
      },
    });
  }
  getTasks(): Observable<Task[]> {
    return this._HttpClient.get<Task[]>(`${this.baseUrl}/tasks/`);
  }
  getTasksByProjectId(projectId: string): Observable<Task[]> {
    return this._HttpClient.get<Task[]>(`${this.baseUrl}/tasks?projectId=${projectId}`);
  }
  addTask(task: Task): Observable<Task> {
    return this._HttpClient.post<Task>(`${this.baseUrl}/tasks`, task).pipe(
      tap(() => {
        this.loadTasks();
      }),
    );
  }
  PatchTaskStatus(taskId: string, body: Partial<Task>) {
    return this._HttpClient.patch<Task>(`${this.baseUrl}/tasks/${taskId}`, body).pipe(
      tap(() => {
        this.loadTasks();
      }),
    );
  }
  patchTaskPriority(taskId: string, body: Partial<Task>) {
    return this._HttpClient.patch<Task>(`${this.baseUrl}/tasks/${taskId}`, body).pipe(
      tap(() => {
        this.loadTasks();
      }),
    );
  }
  deleteTaskById(taskId: string) {
    return this._HttpClient.delete(`${this.baseUrl}/tasks/${taskId}`).pipe(
      tap(() => {
        this.loadTasks();
      }),
    );
  }
}
