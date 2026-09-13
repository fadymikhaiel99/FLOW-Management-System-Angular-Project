import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, of, tap } from 'rxjs';
import { CreateTask, Task } from '../modals/projects-interface';
import { AuthenticationService } from './authentication-service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubject.asObservable();
  private baseUrl = environment.apiUrl;

  constructor(
    private _HttpClient: HttpClient,
    private _AuthenticationService: AuthenticationService,
  ) {}

  fetchTasks(): void {
    this.getTasks().subscribe({
      next: (tasks) => this.tasksSubject.next(tasks),
    });
  }

  getTasks(): Observable<Task[]> {
    const userId = this._AuthenticationService.getCurrentUserId();
    return this._HttpClient
      .get<Task[]>(`${this.baseUrl}/tasks`, { params: { userId: userId ?? '' } })
      .pipe(catchError((err: HttpErrorResponse) => this.handleEmptyOwnedList(err)));
  }

  getTasksByProjectId(projectId: string): Observable<Task[]> {
    const userId = this._AuthenticationService.getCurrentUserId();
    return this._HttpClient
      .get<Task[]>(`${this.baseUrl}/tasks`, { params: { projectId, userId: userId ?? '' } })
      .pipe(catchError((err: HttpErrorResponse) => this.handleEmptyOwnedList(err)));
  }

  addTask(task: CreateTask): Observable<Task> {
    const userId = this._AuthenticationService.getCurrentUserId();
    return this._HttpClient
      .post<Task>(`${this.baseUrl}/tasks`, { ...task, userId })
      .pipe(tap(() => this.fetchTasks()));
  }

  PatchTaskStatus(taskId: string, body: Partial<Task>) {
    return this._HttpClient
      .patch<Task>(`${this.baseUrl}/tasks/${taskId}`, body)
      .pipe(tap(() => this.fetchTasks()));
  }

  patchTaskPriority(taskId: string, body: Partial<Task>) {
    return this._HttpClient
      .patch<Task>(`${this.baseUrl}/tasks/${taskId}`, body)
      .pipe(tap(() => this.fetchTasks()));
  }

  deleteTaskById(taskId: string) {
    return this._HttpClient.delete(`${this.baseUrl}/tasks/${taskId}`).pipe(tap(() => this.fetchTasks()));
  }

  // See ProjectsService for an explanation of this quirk.
  private handleEmptyOwnedList(err: HttpErrorResponse): Observable<Task[]> {
    if (err.status === 403) {
      return of([]);
    }
    throw err;
  }
}
