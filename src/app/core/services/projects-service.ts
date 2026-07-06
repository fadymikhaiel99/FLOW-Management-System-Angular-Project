import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, Observable, of, switchMap } from 'rxjs';
import { CreateProject, Project } from '../modals/projects-interface';
import { TasksService } from './tasks-service';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  baseUrl: string = 'http://localhost:3000';
  constructor(
    private _HttpClient: HttpClient,
    private _TasksService: TasksService,
  ) {}

  getProjects(): Observable<Project[]> {
    return this._HttpClient.get<Project[]>(`http://localhost:3000/projects`);
  }
  getSpecificProject(projectId: string): Observable<Project> {
    return this._HttpClient.get<Project>(`http://localhost:3000/projects/${projectId}`);
  }
  addProject(project: CreateProject): Observable<Project> {
    return this._HttpClient.post<Project>(`${this.baseUrl}/projects`, project);
  }
  deleteProjectById(projectId: string) {
    return this._HttpClient.delete(`${this.baseUrl}/projects/${projectId}`);
  }
  deleteProjectWithTasks(projectId: string): Observable<unknown> {
    return this._TasksService.getTasksByProjectId(projectId).pipe(
      switchMap((tasks) => {
        const deleteRequests = tasks.map((task) => this._TasksService.deleteTaskById(task.id));

        return deleteRequests.length ? forkJoin(deleteRequests) : of([]);
      }),
      switchMap(() => this.deleteProjectById(projectId)),
    );
  }
  editProject(project: Project) {
    return this._HttpClient.patch<Project>(`${this.baseUrl}/projects/${project.id}`, project);
  }
}
