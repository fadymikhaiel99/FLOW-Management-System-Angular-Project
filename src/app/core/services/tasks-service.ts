import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from '../modals/projects-interface';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private baseUrl: string = 'http://localhost:3000';
  constructor(private _HttpClient: HttpClient) {}
  getTasks(): Observable<Task[]> {
    return this._HttpClient.get<Task[]>(`${this.baseUrl}/tasks/`);
  }
  getTasksByProjectId(projectId: string): Observable<Task[]> {
    return this._HttpClient.get<Task[]>(`${this.baseUrl}/tasks?projectId=${projectId}`);
  }
  addTask(task: Task): Observable<Task> {
    return this._HttpClient.post<Task>(`${this.baseUrl}/tasks`, task);
  }
  PatchTaskStatus(taskId: string, body: Partial<Task>) {
    return this._HttpClient.patch<Task>(`${this.baseUrl}/tasks/${taskId}`, body);
  }
  patchTaskPriority(taskId: string, body: Partial<Task>) {
    return this._HttpClient.patch<Task>(`${this.baseUrl}/tasks/${taskId}`, body);
  }
  deleteTaskById(taskId: string) {
    return this._HttpClient.delete(`${this.baseUrl}/tasks/${taskId}`);
  }
}
